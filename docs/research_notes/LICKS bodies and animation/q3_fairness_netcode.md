# Fairness between first-person view and third-person hitboxes, and lag compensation, for LICKS (2-4 player WebRTC listen-server browser shooter)

Research notes, 2026-12-17. Method note: page fetches from this session were blocked (developer.valvesoftware.com and
technology.riotgames.com did not resolve: the session's network allowlist), so every finding below comes from search-result
summaries of the named pages, not from reading them in full. Exact numbers are only given where a summary quoted them. The
reader should re-check quotes against the primary pages before treating them as final.

LICKS context (from docs/LICKS_BRIEF.md and LICKS_GAMEPLAY.md section 13, in-repo): the brief already proposes "one
player's browser hosts over WebRTC; each client owns its own movement and decides its own hits (the host checks loosely);
others drawn ~2 snapshots behind from 30 Hz updates; same-tick trades both count", and section 13 says "The shooter decides
hits within reason (the host checks loosely)", "Host advantage: the host's own view runs through the same interpolation delay
as everyone's", ping shown in the lobby with a warning over 150 ms. The week-2 pass test: at 100 ms of simulated lag neither
player can point to a kill lag decided; log every disputed kill at 50 / 100 / 150 ms.

## Do pros hit against animated bones or simple hitboxes; what does Valorant/CS2 do? (and the first-person eye vs third-person head mismatch)

### Takeaway
The big competitive shooters test shots against hit volumes that follow the animated pose, and their servers rewind the
animation pose as well as position (Valorant confirms this explicitly). It is also their largest source of "bad hitreg"
reports: when the pose a client saw and the pose the server rewound disagree, headshots miss. For LICKS (host checks loosely,
shooter decides), the cheap, robust choice is a small fixed set of capsules/boxes (head, chest, belly, legs) driven by a few
bones of the pose that is actually broadcast (position, yaw, pitch, crouch/stance), not the full animated skeleton.

### Cited Findings
- Riot's "The State of Hit Registration" (Kevin Lee): when the server evaluates a shot it rewinds the simulation to the
  client's timestamp, and that rewind covers player positions **and animation poses**; the client waits for the server's
  verdict before showing a hit confirm (so confirm = round trip + processing). — [Riot: The State of Hit Registration](https://playvalorant.com/en-us/news/dev/the-state-of-hit-registration/)
- Same post: Riot splits "correctness" (was the outcome right) from "clarity" (can the player tell what happened), and says
  that in investigations of bad-hitreg reports the most common cause is hit registration working as designed but looking
  wrong; blood/spark effects were changed to follow the body part hit. — [Riot: The State of Hit Registration](https://playvalorant.com/en-us/news/dev/the-state-of-hit-registration/); [PC Gamer on reading Valorant's hit effects](https://www.pcgamer.com/heres-how-to-read-valorants-hit-effects-following-the-latest-patch)
- Valorant animation/hitbox desync bugs (2020-21): ability animation poses "aren't timed up correctly on the server rewind",
  so headshots failed to register after equipping abilities; Brimstone's head hitbox vanished during certain animations,
  including the defuse. — [Dexerto: Brimstone hitbox](https://dexerto.com/valorant/riot-devs-respond-to-major-valorant-brimstone-hitbox-issue-1362642); [Dot Esports: headshot hitbox bug](https://dotesports.com/valorant/news/hitbox-bug-prevents-headshots-from-registering-in-latest-valorant-update)
- Further Valorant hitbox mismatches reported: the headshot splatter volume kept an old size after the head hitbox changed;
  a hitbox covering Raze's chin/neck; crouch shifting hitboxes. — [Win.gg](https://win.gg/news/explaining-the-hit-registration-and-latency-problems-in-valorant/) (secondary)
- Valorant server principle: it never trusts a client's view of the world; client hit effects are cosmetic. — [Peeking into VALORANT's Netcode](https://technology.riotgames.com/node/111) (via search summary)
- CS2: community reports that shot registration happens at sub-tick time while the animation waits for the next tick, which
  reads as delayed kills; Valve reportedly shipped a fix aligning hitboxes with character models. Valve's wiki lists Source 2
  at 64 tick with sub-tick. These are community/news claims, not a Valve technical post. — [bo3.gg on sub-tick](https://bo3.gg/news/the-reason-why-shooting-in-cs2-seems-unusual-has-been-found-its-all-due-to-the-work-of-the-subtik); [Dexerto: sub-tick explained](https://dexerto.com/counter-strike-2/counter-strike-2-sub-tick-updates-explained-2094004); [Valve wiki: Tick](https://developer.valvesoftware.com/wiki/Tick)
- Source engine lag compensation rewinds player hitboxes to the moment of the shot (the general mechanism; see the next
  question). — [Valve wiki: Lag Compensation](https://developer.valvesoftware.com/wiki/Lag_Compensation)
- Third-person peeking: a third-person camera lets a player see around cover the body is still behind ("hide behind cover to
  see your enemy"), which forum players call unfair; Unity's Cinemachine third-person follow has a shoulder offset that for a
  first-person camera is set to 0. — [EA forums: third-person mode thread](https://forums.ea.com/discussions/apex-legends-general-discussion-en/third-person-mode-discussion-thread/5266684/replies/5266704); [Unity Cinemachine 3rd Person Follow](https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/CinemachineThirdPersonFollow.html)
- A patented "anti-peek" system for first-person games hides another character's third-person model when that character is
  outside the viewer's field of view, to protect competitive integrity. — [USPTO patent 11623145](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/11623145)

### Inferences
- LICKS is first-person only, so the "third-person camera peek" problem does not exist; the real mismatch is between the
  shooter's **eye** (camera) and the **head hitbox** others see. Rule: the eye point used for every sight and shot test must
  be the same point the head capsule is built around (eye a few cm in front of / below the head capsule centre), on every
  client and on the host. If the rendered third-person body leans or bobs its head away from that point (animation head bob,
  lean, crouch clip timing), the body is lying about where the eye is. Keep the head capsule pinned to the networked eye
  position, not to the animated head bone, or the defender sees a head that the shooter's eye is not actually behind.
- Corollary for peeking: with the eye and the head capsule at the same point, "I could see him but he couldn't see me"
  only happens from latency (peeker's advantage), not geometry. A cheap check: the camera's near-plane and the gun muzzle
  must not poke through a wall the head capsule is behind (clamp the first-person rig back from walls, as the current game
  already keeps the gun out of the car body).
- Hitbox recommendation for a team new to netcode: drive 6-8 capsules/boxes from the networked state (position, yaw, pitch,
  stance, plus maybe a lean value) with a fixed procedural layout, and make the rendered third-person body match them as
  closely as possible, rather than reading bone matrices off a three.js SkinnedMesh at a rewound time. Rewinding a skeleton
  means storing or re-evaluating animation state per tick per player (exactly where Valorant's bugs came from). The existing
  drill-city code already uses separate head/torso hit boxes for opps (combat.js torsoZone, hit zones head/chest/body), which
  maps onto this.
- Whatever the hitbox model, follow Riot's "clarity" lesson: the hit spark/blood should appear on the body part the
  authoritative check hit, and the death replay / disputed-kill log should show the shooter's view at fire time.

### Gaps
- Could not read Riot's tech blog in full to confirm whether Valorant's hit volumes are simple shapes parented to animated
  bones (widely assumed) or something else; the assignment's premise "Valorant's hitboxes not following animation" was not
  confirmed by any source found: Riot says the opposite (it rewinds animation poses), and the bugs were cases where the
  rewound pose was wrong.
- No official Valve document on CS2's hitbox shapes or how sub-tick interacts with animation was found.
- No source gave recommended eye-height vs head-centre offsets.

## How does rewind lag compensation work and how much code is it?

### Takeaway
The host keeps a short ring buffer (≤1 s) of every player's hit volumes per tick; when a shot arrives, it reconstructs the
world as the shooter saw it (shot time = now - shooter latency - shooter's interpolation delay), raycasts against those
rewound volumes, then restores. For a 2-4 player game with capsule hitboxes it is a small piece of code (a history array per
player, an interpolation lookup, a raycast), probably a few hundred lines, the hard part being consistent clocks and
timestamps rather than the rewind itself.

### Cited Findings
- Source: `sv_maxunlag` is how many seconds of player position history the server keeps, default (and maximum) 1 s;
  `sv_unlag` turns lag compensation on/off. A third-party SDK page cites 0.4 s for the default (unverified, conflicts). — [Valve wiki: Lag Compensation](https://developer.valvesoftware.com/wiki/Lag_Compensation); conflicting [mintlify hw-sdk page](https://www.mintlify.com/yuriassaf1337/hw-sdk/features/lagcomp)
- Source defaults to a 100 ms interpolation period (`cl_interp 0.1`), so that even if one snapshot is lost there are always two
  valid snapshots to interpolate between; effective lerp = min(max(cl_interp, cl_interp_ratio / cl_updaterate), 0.25 s). — [Valve wiki: Interpolation](https://developer.valvesoftware.com/wiki/Interpolation); [Valve wiki: Source Multiplayer Networking](https://developer.valvesoftware.com/wiki/Source_Multiplayer_Networking?ref=blog.hathora.dev)
- Source's lag compensation "knows about client entity interpolation and corrects this error", so players don't have to lead
  targets. — [Valve wiki: Source Multiplayer Networking](https://developer.valvesoftware.com/wiki/Source_Multiplayer_Networking?ref=blog.hathora.dev)
- Gambetta, Part IV: because of delay "you were aiming at where the enemy's head was 100ms before you shot"; the fix is for
  the client to send the exact timestamp of the shot and the exact aim, and the server reconstructs the world at that time.
  — [Gambetta: Lag Compensation](https://gabrielgambetta.com/lag-compensation.html)
- Gambetta, Parts II-III: the client predicts its own movement immediately and reconciles with the server's authoritative
  state plus its unacknowledged inputs; other players are drawn by entity interpolation (no prediction, only real server
  data, slightly in the past). Sample code and a live demo exist. — [Gambetta Part II](https://gabrielgambetta.com/client-side-prediction-server-reconciliation.html); [Part III](https://gabrielgambetta.com/entity-interpolation.html); [live demo](https://www.gabrielgambetta.com/client-side-prediction-live-demo.html)
- Overwatch (Tim Ford, GDC 2017; 2016 developer update with Philip Orwig) describes its netcode's goal to "favour the shooter";
  PCGamesN's summary: the netcode basically always favours the shooter in laggy situations. Prediction and rollback are covered
  in the GDC talk (Vault video members-only). — [GDC Vault: Overwatch Gameplay Architecture and Netcode](https://gdcvault.com/play/1024001); [PCGamesN](https://www.pcgamesn.com/overwatch/cute-stickers-and-little-cups-help-explain-the-overwatch-netcode); [Edgegap deep dive (secondary)](https://edgegap.com/blog/game-backend-deep-dive-overwatch-2016-netcode-architecture-rollback)
- Favor-the-shooter's cost ("shot around a corner"): players with high latency can be hit after reaching cover; Apex players
  ask for client-side hit registration to be capped at ~200 ms of rewind (forum, not official). — [EA forums thread](https://forums.ea.com/discussions/apex-legends-feedback-en/re-stop-rewarding-laggers-limit-client-side-hit-registration-to-200ms-in-the-pas/8435747)
- Unlagged (Quake 3 mod) is an early open documentation of the same "lag compensation" technique. — [Unlagged 2.01 docs](https://forum.fpsclassico.com/unlagged-2.01-doc/intro.html)

### Inferences
- Algorithm for LICKS's host (per tick, e.g. 30-60 Hz): push each player's {tick, time, position, yaw, pitch, stance} into a
  ring buffer of ~0.5 s. On a shot message {shooterId, clientTime or the tick of the two snapshots it was rendering between +
  the lerp fraction, origin, direction, weapon}: find the two history entries bracketing the time the shooter was looking at,
  lerp each target's capsules there, raycast (walls from the static map first, then capsules), apply damage, broadcast.
  Clamp rewind to e.g. 200-250 ms so a 400 ms player cannot shoot people well behind cover.
- The simplest robust timestamp: have each client send, with every shot, the server tick IDs of the two snapshots it was
  interpolating between and the fraction. Then the host never needs clock sync for hit validation: it rewinds to exactly what
  the client drew. This sidesteps the most common bug class.
- "Shooter decides, host checks loosely" (the brief's model) is a form of favour-the-shooter with client authority: the client
  sends "I hit player B in the head at snapshot T+f", and the host replays the ray at that rewound time with a tolerance
  (slightly inflated capsules, e.g. +10-15 cm) and rejects only clear misses or line-of-sight through walls. That is the same
  rewind code, used as a validator. It costs the same to build and closes off trivial cheating among friends.

### Gaps
- No exact line count for a reference rewind implementation was found; "a few hundred lines" is an estimate.
- Overwatch's exact rewind limits and how it resolves "shot after reaching cover" were not retrievable (GDC Vault video gated).

## Listen-server host advantage: how bad at 2-4 players, mitigations? (peeker's advantage, interpolation delay)

### Takeaway
The host plays at zero latency to the authority, so in a duel it is the largest unfairness in the system, comparable to the
other player's whole round-trip. Peeker's advantage (latency + interpolation + frame/buffer time) adds on top. Mitigations that
fit LICKS: render the host's view of others through the same interpolation delay as clients, run the host's own inputs
through the same input path (optionally with an artificial delay equal to a fraction of the guest's latency), validate the
host's hits with the same rewind rules, and show ping. Accept the remainder; at 2-4 friends with sub-100 ms pings it is small
next to the kill-time window.

### Cited Findings
- Listen servers give the hosting player "a large latency advantage over other players" and end when the host leaves;
  dedicated servers remove this. Hosts also hold all world state and can cheat more easily. — [Wikipedia: Game server](https://www.wikipedia.com/wiki/Gameserver); [Liquid Web: dedicated vs listen servers](https://www.liquidweb.com/help-docs/dedicated-vs-listen-server/)
- Research proposes adding a fixed delay to equalise latency between players, at the cost of the lower-latency player's
  responsiveness. — [WPI (Claypool) paper, adaptive delay](https://web.cs.wpi.edu/~claypool/papers/adaptive-fdg-24/paper.pdf)
- Riot: all online shooters, Valorant included, have some peeker's advantage; to give defenders time to react Riot decided it
  needed 128-tick servers; the server update interval is 1/128 s = 7.8125 ms; testing found 128 Hz tick and ≤35 ms latency
  best; pros found an ~80 ms window felt "fair"; reduced client-side buffering cut nearly a third of the window; Riot Direct
  routes traffic on its own network. — [Riot: VALORANT's 128-Tick Servers](https://technology.riotgames.com/node/112); [Riot: Peeking into VALORANT's Netcode](https://technology.riotgames.com/node/111); [PC Gamer interview](https://www.pcgamer.com/valorant-peekers-advantage-interview); [GameSpot](https://www.gamespot.com/articles/riot-details-valorant-netcode-128-tick-servers-and/1100-6475960/)
- Source's default 100 ms interpolation buffer (above) is part of every remote player's delay. — [Valve wiki: Interpolation](https://developer.valvesoftware.com/wiki/Interpolation)

### Inferences
- Peeker's advantage ≈ peeker's one-way latency to host + host tick wait + defender's one-way latency from host +
  defender's interpolation buffer + render frames. At 30 Hz snapshots with ~2 snapshots of buffer (LICKS brief), the buffer
  alone is ~67 ms, larger than Valorant's whole target window. Cheapest single fairness win: 60 Hz snapshots with a
  1.5-snapshot buffer (~25 ms), feasible at 2-4 players (bandwidth is trivial: a few hundred bytes per snapshot).
- Host-advantage mitigations, cheapest first:
  1. The host's game runs as a client of its own simulation: its view of others goes through the same interpolation delay
     (the brief already says this), its shots go through the same shot message and rewind validation.
  2. Optionally delay the host's own inputs by half the average guest RTT (the WPI "equalise" idea); playtest it, as it can
     feel sluggish.
  3. Let the losing side host the next match / rotate host on REMATCH, and show both pings.
  4. If the week-2 test shows lag deciding kills, the brief's fallback (move the host code to a small server, e.g. a headless
     Node process using geckos.io) removes host advantage entirely; keeping the simulation code free of DOM/three.js rendering
     makes that move cheap.
- Same-tick trades both counting (LICKS rule) is the right fairness rule under favour-the-shooter: a shot validated at rewound
  time should count even if the shooter died on the host between firing and arrival, within the rewind cap.

### Gaps
- No measured numbers for host advantage in a 2-4 player browser listen server were found; the size depends on the guests'
  RTT to the host (peer-to-peer, possibly through TURN).
- Riot's exact peeker's-advantage formula and ms breakdown could not be read from the primary page.

## What do Krunker/Shell Shockers/Venge (and 1v1.lol, Bullet Force) use (WebSocket vs WebRTC, authority model)?

### Takeaway
The big commercial browser shooters run dedicated, authoritative servers, and the evidence that is public points to WebSocket
(TCP) with binary packets, not WebRTC. None documents its lag compensation. Peer-hosted WebRTC is the indie/friends-lobby
path (NetplayJS, geckos.io-style data channels, PeerJS), which fits LICKS's private lobbies.

### Cited Findings
- Krunker's official developer docs describe a game server that handles authoritative game state, scoring and player
  management. — [Krunker docs: Multiplayer & Networking](https://docs.krunker.io/guides/multiplayer-networking)
- Community reverse engineering: Krunker uses WebSocket with msgpack-encoded packets and an origin check (confirmed for its
  social service socket; gameplay transport not confirmed). — [hitthemoney gist (unofficial)](https://gist.github.com/hitthemoney/a5b7707417c2ba2b2f3303f35135bf3e)
- Shell Shockers (Blue Wizard Digital, Babylon.js, 2017): community libraries build binary packets and send them over a
  WebSocket to the game server; no official netcode documentation found. — [Wikipedia: Shell Shockers](https://en.wikipedia.org/wiki/Shell_Shockers); [yolkbot docs (unofficial)](https://yolkbot-xyz-v2.pages.dev/docs/internal/comm)
- Venge.io: built in PlayCanvas with a client-server setup, details undocumented; PlayCanvas's own tutorials use a Node.js
  Socket.IO server or Colyseus; some PlayCanvas games ran the engine headless on the server to validate. — [PlayCanvas forum](https://forum.playcanvas.com/t/is-the-engine-viable-for-multiplayer/5935/5); [PlayCanvas real-time multiplayer tutorial](https://developer.playcanvas.com/tutorials/real-time-multiplayer/); [PlayCanvas + Colyseus tutorial](https://developer.playcanvas.com/tutorials/real-time-multiplayer-colyseus/)
- 1v1.lol and Bullet Force: no source found on their networking. Photon (common in Unity WebGL shooters) forum advice for
  shooters is owner-side hit detection: the shooter's client detects the hit and sends damage; routing hit detection through
  the master client added noticeable delay. — [Photon forum](https://forum.photonengine.com/discussion/19824/whats-the-best-way-to-check-if-a-projectile-has-hit-another-player); [Photon forum: sync mechanism](https://forum.photonengine.com/discussion/15549/which-bullet-shooting-sync-mechanism-to-use)
- geckos.io: client/server real-time over WebRTC data channels (UDP-like) from Node.js for lower latency than WebSockets; v3 on
  node-datachannel; needs UDP ports open; a companion `@geckos.io/snapshot-interpolation` library does server snapshots +
  client interpolation. — [geckos.io GitHub](https://github.com/geckosio/geckos.io); [@geckos.io/snapshot-interpolation](https://www.npmjs.com/package/@geckos.io/snapshot-interpolation)
- NetplayJS: P2P WebRTC browser multiplayer with rollback (needs serialisable, deterministic state) or lockstep; its server only
  does matchmaking/signalling. — [netplayjs on npm](https://www.npmjs.com/package/netplayjs)
- Colyseus: authoritative Node.js room server for browser games, with its own netcode docs. — [Colyseus netcode docs](https://docs.colyseus.io/netcode)
- Snapshot interpolation background. — [Gaffer On Games: Snapshot Interpolation](https://gafferongames.com/post/snapshot_interpolation)

### Inferences
- Rollback (NetplayJS/GGPO style) is a poor fit for LICKS: it needs deterministic, cheaply serialisable whole-game state,
  which three.js scenes with animation mixers, physics-ish movement and Math.random-driven effects are not.
- WebRTC data channels in unreliable/unordered mode for snapshots and inputs, plus a reliable channel for buys, round state and
  chat, give LICKS UDP-like behaviour without a server. PeerJS covers signalling; the brief's Cloudflare TURN covers peers that
  can't connect directly.

### Gaps
- No primary source on Krunker's, Venge's or Shell Shockers' tick rates, interpolation or lag compensation.
- No source confirms 1v1.lol's or Bullet Force's stack (Photon is assumed by some players, unverified here).

## Recommended minimal approach for LICKS

### Takeaway
Host-authoritative simulation in the host's browser (separate from its rendering), clients predicting only their own movement,
everyone else drawn by snapshot interpolation, shots sent as "fire events with the snapshot pair + fraction the shooter saw",
validated by the host with a capped rewind against capsule hitboxes. This is the Valve/Gambetta model shrunk to 2-4 players.

### Cited Findings
- The model being recommended is the standard one described by Valve (snapshots, interpolation, lag compensation) and Gambetta
  (client-server architecture, prediction + reconciliation, entity interpolation, lag compensation). — [Valve wiki: Source Multiplayer Networking](https://developer.valvesoftware.com/wiki/Source_Multiplayer_Networking?ref=blog.hathora.dev); [Gambetta Part I](https://www.gabrielgambetta.com/client-server-game-architecture.html); [Gambetta Part IV](https://gabrielgambetta.com/lag-compensation.html)
- Ready-made pieces: geckos.io's snapshot-interpolation library (usable over any transport); Gambetta's sample code. — [@geckos.io/snapshot-interpolation](https://www.npmjs.com/package/@geckos.io/snapshot-interpolation); [Gambetta live demo](https://www.gabrielgambetta.com/client-side-prediction-live-demo.html)
- Riot's clarity lesson: hit feedback should come from the authoritative result and point at the body part hit. — [Riot: The State of Hit Registration](https://playvalorant.com/en-us/news/dev/the-state-of-hit-registration/)

### Inferences (the plan)
1. **Split before networking** (the brief's own top risk): a `players[]` array of plain state {pos, vel, yaw, pitch, stance,
   hp, armour, weapon, ammo, reloading}; a pure `step(state, inputs, dt)` with no three.js; rendering reads state.
2. **Transport**: WebRTC via PeerJS (signalling) + Cloudflare TURN fallback; two data channels: unreliable/unordered for
   inputs and snapshots, reliable/ordered for events (kills, buys, round state, chat).
3. **Rates**: host sim 60 Hz; snapshots 30 Hz to start, 60 Hz if the 30 Hz build shows disputed kills (2-4 players make it
   cheap). Inputs from each client every frame or 60 Hz, batched with the last 2-3 inputs for loss tolerance.
4. **Own movement**: client-side prediction with input sequence numbers; reconcile on each snapshot (rewind to the acked
   input, replay the rest; snap if error >~0.5 m, else smooth). Since the brief has "each client owns its own movement", a
   simpler first version is client-authoritative movement with host sanity checks (speed cap, no wall clipping via the shared
   collision code), which needs no reconciliation at all; upgrade later if needed.
5. **Others**: snapshot interpolation, buffer = 1.5-2 snapshot intervals (≈25-35 ms at 60 Hz, ≈50-67 ms at 30 Hz); extrapolate
   at most 1 interval on a gap.
6. **Hitboxes**: 6-8 capsules/boxes per player built procedurally from {pos, yaw, pitch, stance}, the head capsule pinned to
   the networked eye; the third-person model is drawn to match them; zones head/chest/belly/legs feed the existing damage code.
7. **Shots**: the client fires locally (sound, flash, tracer, optimistic hitmarker), sends {weapon, origin, dir(s) or pellet seed,
   snapA, snapB, frac, claimedHit}. The host rewinds each target to that point (history ring buffer of ~0.5 s per player, cap
   250 ms behind its present), raycasts walls then capsules (+10-15 cm tolerance when checking a claimed hit), applies damage
   and broadcasts the authoritative hit/kill; the client's final hit/kill feedback comes from that. Same-tick trades count.
8. **Host fairness**: the host's local player uses the same input → step path, the same interpolated view of others and the
   same shot validation; rotate host on REMATCH; show ping; warn over 150 ms; log disputed kills with both timestamps (the
   brief's fun-test log).
9. **Test harness**: simulated latency/jitter/loss on the data channels (50/100/150 ms) from day one, plus a bot client, so the
   disputed-kill metric can be measured before friends play.
10. **Escape hatch**: keep the host sim DOM-free so it can run in a Worker (the brief's hidden-tab rule) or, if lag decides
    kills, in a small Node server over geckos.io with no gameplay rewrite.

### Gaps
- No public source benchmarks WebRTC data-channel latency/jitter against WebSocket for browser shooters in 2026; the
  recommendation of unreliable data channels rests on geckos.io's claim of lower latency than TCP WebSockets.
- No source found on how much host-side input delay players tolerate before it feels sluggish; needs playtesting.
