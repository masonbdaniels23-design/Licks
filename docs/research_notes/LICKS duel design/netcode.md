# Netcode for LICKS: close-range 1v1 / 2v2 browser FPS (private friend lobbies)

Research run 2026-12-17. Several primary hosts (developer.valvesoftware.com, gabrielgambetta.com, developers.cloudflare.com,
gamedeveloper.com) could not be fetched from this session (DNS blocked by the session's network allowlist); their content below
comes from search-result extracts of those exact pages, cited by URL. Anything marked **(estimate)** or **(inference)** is the
researcher's own reasoning, not a sourced fact.

## 1. Architecture: P2P host-authoritative over WebRTC vs a small authoritative server vs a relay

### Takeaway
For 2-4 friends in private lobbies with no anti-cheat, a **listen-server over WebRTC data channels** (one player's browser is
host and authority; peers connect through a tiny signalling service, with a TURN relay as fallback) is the cheapest and simplest
option and avoids running game servers. Its costs are the host's zero-ping edge, the host's tab/connection being a single point
of failure, and roughly 1 in 5 connections needing a TURN relay. The fallback, if P2P testing feels bad, is the *same* host code
moved into a server room (Cloudflare Durable Object or a $15/mo Colyseus box), so the architecture should be written so the
authority can move.

### Cited Findings
- A player hosting a match on their own machine gets an edge "because they have zero lag"; this client-hosted model is often
  mislabelled peer-to-peer but is really a listen server — [PC Gamer, netcode explained](https://www.pcgamer.com/netcode-explained/); [PC Gamer, Destiny 2 netcode](https://www.pcgamer.com/the-strange-science-of-destiny-2s-uniquely-complicated-netcode)
- WebRTC data channels can send unordered, unreliable messages (SCTP over UDP), which is what makes UDP-like game traffic
  possible in the browser — [Babylon.js forum, geckos.io thread](https://forum.babylonjs.com/t/html5-multiplayer-games-over-udp-client-server-using-geckos-io/11436)
- **NAT traversal / TURN need:** callstats data (2015-16) reported 22% of conferences needed a TURN relay —
  [webrtcHacks usage stats](https://webrtchacks.com/usage-stats/); vendors anecdotally report ~20% TURN relay traffic and say it
  depends heavily on where users are and how they connect — [discuss-webrtc thread](https://groups.google.com/g/discuss-webrtc/c/5d_EJwM6iJM). No recent large dataset was found; the figures are dated.
- To know whether a live connection is relayed, read the selected candidate pair from `getStats`: `host` = direct, `srflx` =
  via STUN, `relay` = TURN — [Telnyx docs](https://developers.telnyx.com/docs/development/webrtc/js-sdk/how-to/monitor-call-quality.md); measuring at "connected" can be wrong because the active pair may still change — [Philipp Hancke](https://medium.com/@fippo/what-kind-of-turn-server-is-being-used-d67dbfc2ff5d)
- **WebTransport (server option, not P2P):** Safari 26.4 (March 2026) is the first Safari with WebTransport on by default; MDN
  marks the API Baseline since March 2026 — [webrtc.ventures](https://webrtc.ventures/2026/04/webtransport-is-now-baseline-what-it-means-for-real-time-media/); [MDN](https://developer.mozilla.org/docs/Web/API/WebTransport_API); [caniuse](https://caniuse.com/webtransport). The OS version also matters (older OS + newer Safari may lack it) — [echo.semantic-ui.com compat](https://echo.semantic-ui.com/compat). Server side is the gap: Node.js and Deno have no built-in WebTransport — [codercops 2026](https://blog.codercops.com/blog/webtransport-explained-websocket-alternative-2026). A VideoSDK page claims Safari 17 support; caniuse contradicts it — [videosdk](https://www.videosdk.live/developer-hub/webtransport/safari-webtransport).
- **geckos.io:** client/server real-time over UDP using WebRTC with a Node server (`@geckos.io/server`, default port 9208), listed
  for "real-time multiplayer game (with authoritative server)"; deployment is hard mainly because of UDP port configuration, and
  its README advises first-timers to start with socket.io — [geckos.io GitHub](https://github.com/geckosio/geckos.io); [GitNation talk](https://gitnation.com/contents/harnessing-geckosio-for-real-time-client-server-communication)
- **Colyseus:** framework MIT/open source, self-hostable free; Colyseus Cloud from $15/mo per location, no CCU/DAU limits,
  unlimited bandwidth, no free tier, no autoscaling yet — [Colyseus pricing](https://colyseus.io/pricing); [Colyseus Cloud docs](https://docs.colyseus.io/cloud/pricing-billing)
- **Hosted orchestrators are a vendor risk:** Hathora was acquired by Fireworks AI and exited game hosting (shutdown end of
  April / May 5 2026, sources differ), moving customers to Nitrado GameFabric; Stormgate lost online modes as a result —
  [GamesBeat](https://gamesbeat.com/hathora-acquired-will-exit-game-infrastructure-biz-and-hand-over-customers-to-nitrado/); [Edgegap migration page](https://docs.edgegap.com/docs/tools-and-integrations/switch-from-hathora); [TechSpot](https://www.techspot.com/news/111969-stormgate-servers-go-dark-following-ai-focused-hosting.html). Unity Multiplay hosting is also being wound down (through March 31 2026) — [Notebookcheck](https://notebookcheck.net/after-hardware-games-are-now-affected-too-the-ai-boom-shows-new-side-effects.1268812.0.html)
- **Cloudflare Durable Objects:** billed by requests ($0.15/M, first 1M/month included; requests include WebSocket messages) and
  duration ($12.50/M GB-s, 400k GB-s included); the WebSocket Hibernation API cuts duration charges; requires Workers Paid,
  $5/month minimum — [Cloudflare DO pricing](https://developers.cloudflare.com/durable-objects/platform/pricing) (from search extract; page not fetchable here)
- Photon is free up to 20 CCU (PlayCanvas tutorial) — [PlayCanvas Photon tutorial](https://developer.playcanvas.com/tutorials/real-time-multiplayer-photon/)

### Inferences
- **Recommended:** host-authoritative listen server over WebRTC. Unreliable+unordered channel (`ordered:false,
  maxRetransmits:0`) for movement/aim snapshots; a second reliable ordered channel for events (shot fired, hit, death, round
  state, buy phase, chat). Inference from the WebRTC capabilities above.
- Durable Objects are the most attractive "small authoritative server" if P2P fails: one object per lobby, runs JavaScript (the
  game's own sim modules could run there), WebSocket (TCP, so head-of-line blocking on loss). Cost for a 4-player, 10-minute
  match at 30 msgs/s/player in and out is on the order of ~150k messages ≈ a few cents per 1,000 matches beyond the free
  allowance **(estimate; Cloudflare's WebSocket message billing ratio could not be confirmed here)**. TCP hitches under packet
  loss are the main downside vs WebRTC.
- Avoid building on a hosted game-server orchestrator startup (Hathora's exit shows the risk); self-hostable open source
  (Colyseus, PeerJS server) or a big platform (Cloudflare) are safer.
- WebTransport is now in every major browser but needs a non-Node server (Go/Rust/Python aioquic) and a server you run, so it is
  not worth it for a P2P-first plan; revisit only if a server becomes necessary.

### Gaps
- No current (2024-2026) large-scale TURN-need statistic found; 20% is a dated industry figure. Measure it in your own lobbies via getStats.
- Cloudflare's exact WebSocket message billing ratio and whether TURN free usage is available without the paid plan were not verified (developers.cloudflare.com not reachable from this session).

## 2. What successful browser shooters use

### Takeaway
Almost nothing is published by the developers. The evidence that exists points to **dedicated client-server over WebSockets**
for the big public-matchmaking .io shooters (Krunker, Shell Shockers), which is driven by public matchmaking and cheating — two
things LICKS explicitly doesn't have. There is no public evidence that any of them use P2P.

### Cited Findings
- Krunker's creator platform describes a client-server model ("each client is connected to the server") with global servers
  provided — [Krunker docs, Multiplayer & Networking](https://docs.krunker.io/guides/multiplayer-networking); this is the creator platform, not necessarily the main game's internals.
- Community reverse-engineering says Krunker uses msgpack-encoded packets over WebSocket (unofficial) — [gist](https://gist.github.com/hitthemoney)
- Shell Shockers: a fan reimplementation (LegacyShell) models separate backend and multi-region game-server components — [LegacyShell](https://gh.r-mj.com/onlypuppy7/LegacyShell) (not the developer's account)
- Venge.io: browser FPS by OnRush Studio; its stack is not documented; its developer wrote a PlayCanvas multiplayer FPS guide — [itch.io](https://onrush.itch.io/vengeio); [PlayCanvas forum](https://forum.playcanvas.com/t/the-journey-of-multiplayer-fps-game-with-playcanvas/10122)
- Overwatch (not browser, but the canonical favor-the-shooter design): 20.8 Hz tick at launch, favors the shooter; Ford: "you will be shot around corners less and you'll be able to predict escape moves better" (about its later changes) — [Kotaku](https://kotaku.com/overwatchs-low-tick-rate-can-be-a-problem-1778708854); [GDC Vault, Overwatch Gameplay Architecture and Netcode](https://gdcvault.com/play/1024001); [PCGamesN](https://www.pcgamesn.com/overwatch/cute-stickers-and-little-cups-help-explain-the-overwatch-netcode)
- Valorant adds a short delay window to curb peeker's advantage ("80 milliseconds feels like a 'fair' window") — [PC Gamer, Valorant peeker's advantage](https://www.pcgamer.com/valorant-peekers-advantage-interview)

### Inferences
- Public .io shooters run servers because strangers cheat and matchmake; private friend lobbies remove both reasons, which is
  why P2P is defensible here even though the famous examples don't use it.
- Overwatch's 20.8 Hz shows a low tick rate is playable with good interpolation and favor-the-shooter; a 20-30 Hz host snapshot rate is a reasonable start for LICKS (inference).

### Gaps
- No developer statements found for Venge.io, Smash Karts, 1v1.LOL, Bullet Force web or Zombs Royale. 1v1.LOL and Bullet Force are Unity WebGL builds and are widely believed to use Photon, but no source confirming this was found.

## 3. Minimum netcode for a twitchy close-range FPS

### Takeaway
The four classic pieces are: **client-side prediction + reconciliation** (your own movement responds instantly), **entity
interpolation** (others rendered ~100 ms in the past from snapshots), **lag compensation** (shots judged against where the target
was on the shooter's screen) and a fixed **tick**. For a friends-only game, the cheapest way to get the two that matter most
(instant own movement and "what I hit is what I hit") is **client-authoritative movement + shooter-side hit detection**, which
skips reconciliation and server rewind entirely. Skipping lag compensation (making the host judge hits against present
positions) is what makes lag "decide kills" at close range.

### Cited Findings
- Gambetta's series: (I) authoritative server, delays of 100-500 ms "not unheard of"; (II) client-side prediction with server
  reconciliation, re-applying unacknowledged inputs on each server state; (III) entity interpolation shows other entities "slightly
  delayed in time" using only real server data; (IV) lag compensation — [Part I](https://www.gabrielgambetta.com/client-server-game-architecture.html); [Part II](https://gabrielgambetta.com/client-side-prediction-server-reconciliation.html); [Part III](https://gabrielgambetta.com/entity-interpolation.html); [Part IV](https://gabrielgambetta.com/lag-compensation.html); [live demo](https://www.gabrielgambetta.com/client-side-prediction-live-demo.html)
- Source engine: tickrate 66 (CS:S, TF2); default interpolation 100 ms (two update intervals at cl_updaterate 20); effective lerp
  `min(max(cl_interp, cl_interp_ratio/cl_updaterate), 0.25)`; server lag compensation accounts for the client's interpolation
  delay so players don't lead; only players are rewound, one second of history kept — [Valve: Source Multiplayer Networking](https://developer.valvesoftware.com/wiki/Source_Multiplayer_Networking); [Valve: Lag Compensation](https://developer.valvesoftware.com/wiki/Lag_Compensation); [Valve: TF2 Network Graph](https://developer.valvesoftware.com/wiki/TF2_Network_Graph); [Valve: Tickrate](https://developer.valvesoftware.com/wiki/Tickrate)
- Lag compensation's known cost is the "shot around the corner" (victim already behind cover gets hit) — [WPI Time Warp project](https://digital.wpi.edu/downloads/tm70mz68b) (unreviewed student report); Overwatch's later work aimed to reduce this — [Kotaku](https://kotaku.com/overwatchs-low-tick-rate-can-be-a-problem-1778708854)
- Snapshot interpolation tolerates lost packets ("skip past a lost snapshot and interpolate toward a more recent one") and needs no determinism — [Fiedler, Snapshot Interpolation](https://gafferongames.com/post/snapshot_interpolation)

### Inferences
- **Build-first set for LICKS (inference):**
  1. Fixed-step sim (e.g. 60 Hz) separate from rendering; inputs and state as plain serialisable data.
  2. Each client is authoritative over **its own movement** (no prediction error, no reconciliation code) and sends pose + aim at
     30 Hz on the unreliable channel. Host does sanity clamps only (speed, teleport) since there is no anti-cheat requirement.
  3. Remote players rendered by **snapshot interpolation**, ~2 snapshots behind (~66-100 ms at 30 Hz), with a short extrapolation cap.
  4. **Shooter-side hit detection**: the shooter's client raycasts against the interpolated bodies it is drawing (its existing
     hitbox code) and sends "shot at t, hit player X zone Y, damage D" on the reliable channel; the host applies it if the target
     was alive at t (a loose validation window). This *is* favor-the-shooter, implemented without any rewind buffer.
  5. Host owns everything else: round clock, buy phase, money, deaths, round result, AI bots.
- **What can wait:** server reconciliation, host-side rewind (only needed once the host stops trusting clients), delta
  compression, bandwidth optimisation, jitter-adaptive interpolation, region selection.
- **What must not be skipped:** interpolation of remotes (raw latest positions jitter badly), lag-compensated hits in some form
  (either shooter-side or host rewind). A host that raycasts shots against *current* positions makes every close-range strafe
  fight decided by ping.
- Close range makes favor-the-shooter's downside (dying just after reaching cover) more frequent but shorter-distance; at friend
  pings (20-80 ms RTT) the window is a few frames. Same-tick trades (both shots land) should be allowed as trades, since in a
  best-of-3 a "who registered first" loss feels like the netcode decided it.

### Gaps
- No measured data found on how much RTT players tolerate in close-range browser duels specifically; plan to playtest at 50/100/150 ms with simulated latency.

## 4. Limiting the host's advantage in P2P host-authoritative games

### Takeaway
The host's edge comes from zero latency to the authority. Shooter-side hit detection removes most of it for *hit registration*
(everyone hits what they see); the remaining edge is that the host sees others' movement sooner relative to theirs. Options: add
artificial interpolation delay to the host's view of remotes so everyone sees others equally old, rotate the host between rounds
or pick the lowest-average-ping player, and show ping in the lobby.

### Cited Findings
- Host has "zero lag" and therefore an advantage — [PC Gamer](https://www.pcgamer.com/netcode-explained/)
- Valorant deliberately adds a delay window (~80 ms felt fair) to cut peeker's advantage, accepting extra input delay as a cost — [PC Gamer, Valorant](https://www.pcgamer.com/valorant-peekers-advantage-interview)
- A dedicated server removes host advantage and host-drop ends the game issues — forum opinion only — [EA forums](https://forums.ea.com/discussions/nhl-26-general-discussion-en/dedicated-server-vs-peer-to-peer/13463819/replies/13468372)

### Inferences
- With client-authoritative movement and shooter-side hits, the host's simulation doesn't privilege their own aim; equalise
  presentation by rendering remotes on the host at the same interpolation delay clients use (host treats itself as a client of
  its own authority, a "loopback" connection with simulated RTT/2) **(inference)**.
- Host migration is out of scope for v1: if the host leaves, end the match and return everyone to the lobby link; keep the lobby
  record in the signalling service so the group can re-form with a new host.
- **Background-tab pitfall (inference from known browser behaviour; not sourced here):** browsers throttle timers and stop
  requestAnimationFrame in hidden tabs; if the host alt-tabs, the authority stalls. Run the host tick from a Worker or a
  MessageChannel/audio-clock timer, and pause the round visibly if the host is hidden.

### Gaps
- No published measurement of host advantage in browser P2P shooters was found.

## 5. Invite-link flow, signalling and costs

### Takeaway
"Open lobby, copy link, friend clicks": the link carries a lobby code; both browsers connect to a signalling endpoint that swaps
WebRTC offers/answers/ICE candidates, then talk directly (or via TURN). PeerJS gives this almost free (cloud broker or a
one-line Docker server); a tiny Cloudflare Worker + Durable Object does the same and can also hold the lobby list. Cloudflare TURN
at $0.05/GB with 1 TB/month free covers small scale for effectively $0.

### Cited Findings
- PeerJS: the default client uses a free shared cloud broker (port 443); IDs may collide; high-traffic apps should self-host;
  the server only carries signalling, data is not proxied; the cloud service provides a free TURN server; self-host with
  `docker run -p 9000:9000 -d peerjs/peerjs-server`; SSL recommended — [PeerJS server](https://peerjs.com/peerserver.html); [PeerJS FAQ](https://peerjs.com/client/faq); [PeerJS cloud](https://peerjs.com/server/cloud); [Docker Hub](https://hub.docker.com/r/peerjs/peerjs-server). A competitor's 2026 article calls the cloud broker donation-funded with no SLA (unverified) — [dev.to](https://dev.to/alakkadshaw/peerjs-alternatives-in-2026-free-turn-auto-reconnect-and-which-webrtc-library-to-actually-pick-14ad)
- PeerJS docs: peers behind symmetric NATs still need TURN — [PeerJS FAQ](https://peerjs.com/client/faq)
- Cloudflare Realtime TURN: $0.05/GB (edge-to-client egress), 1,000 GB/month free shared between SFU and TURN — [Cloudflare Realtime pricing](https://developers.cloudflare.com/realtime/pricing/); [TURN FAQ](https://developers.cloudflare.com/realtime/turn/faq/)
- Durable Objects require Workers Paid ($5/month minimum) — [Cloudflare DO pricing](https://developers.cloudflare.com/durable-objects/platform/pricing)

### Inferences
- **Bandwidth (estimate):** 4 players × ~100-byte pose snapshot × 30 Hz ≈ 12 kB/s per peer from host, plus events; a relayed
  10-minute match ≈ 10-20 MB per relayed peer. At ~20% relayed peers, 1 TB free ≈ tens of thousands of matches/month before any
  TURN charge. Small-scale monthly cost: **$0-5** (PeerJS cloud + Cloudflare TURN free tier) or **$5** (Workers Paid for a
  DO signaller). If P2P is abandoned: Colyseus Cloud $15+/mo per region.
- Don't rely on the PeerJS public broker for launch (no SLA, collisions); self-host its server or write ~100 lines of Worker
  signalling. TURN credentials should be short-lived and minted by the Worker, not embedded in the client.
- Flow: host clicks NEW LOBBY → signaller creates room code → URL `…/#lobby=CODE` copied → friend opens link → page loads game,
  joins room, WebRTC connects → host's lobby screen shows connection type (direct/relayed) and ping.

### Gaps
- Firebase Realtime Database as signalling (another common free option) was not researched in this pass.

## 6. Determinism vs state sync: ragdolls and shotgun pellets

### Takeaway
Do **not** attempt deterministic lockstep (JS floats, existing physics and ragdolls aren't deterministic and lockstep stalls on
loss). Use state/snapshot sync for players, and make ragdolls and impact effects **cosmetic and local**, driven by a synced death
event (hit point, direction, impulse, gun). Shotgun pellets: send one seed per shot so every peer draws the same spread; damage is
decided once (by the shooter's hit report).

### Cited Findings
- Lockstep sends only inputs and needs exact determinism; most physics isn't deterministic and floating point differs across
  platforms; the receiver must stall for missing input; Fiedler suggests it only for 2-4 players — [Fiedler, Deterministic Lockstep](https://gafferongames.com/post/deterministic_lockstep/)
- State sync tolerates non-determinism but is approximate/lossy; devs spend time chasing divergence and pops — [Fiedler, State Synchronization](https://gafferongames.com/post/state_synchronization/)
- Snapshot interpolation needs no determinism — [Fiedler, Snapshot Interpolation](https://gafferongames.com/post/snapshot_interpolation)

### Inferences
- Ragdolls may diverge slightly between screens (a body over the couch on one screen, beside it on another); acceptable because
  the round's result never depends on them. If a body blocks a doorway in gameplay terms, make corpses non-colliding for players.
- The repo's existing seeded RNG discipline (per-system random sequences) maps well to per-shot seeds: `seed = hash(shooterId, shotIndex)`.

### Gaps
- None critical.

## 7. Effort estimates and pitfalls for a team new to netcode

### Takeaway
**(estimate)** With the existing gun/hit code reused: a rough WebRTC 1v1 (two browsers, positions, shooting, deaths, rounds) in
~1-2 weeks of AI-assisted work *if* the player is first pulled out of shared globals into an entity the code can instantiate twice;
a solid 2v2 with buy phase, bots on host, reconnect-to-lobby and a latency test harness ~4-6 weeks. The global-state refactor, not
the networking, is the likely biggest cost.

### Cited Findings
- geckos.io's README advises people who have never built a multiplayer game to start with simpler libraries — [geckos.io](https://github.com/geckosio/geckos.io)
- Packet-loss and latency of 100-500 ms happen on the internet — [Gambetta Part I](https://www.gabrielgambetta.com/client-server-game-architecture.html)

### Inferences (pitfalls)
- Shared globals (`core/state.js`, single `state.playerHealth`, the camera on the car) assume one player: introduce a `players[]`
  model with local/remote/bot flags first.
- Mixing render-frame time and sim time; use a fixed tick and timestamps from a synced clock (simple ping-pong offset estimate).
- Sending everything reliable (head-of-line stalls) or everything unreliable (lost deaths/round ends).
- Testing only on localhost: add a built-in latency/loss simulator (delay queue on send) from day one, and test across real NATs
  and a phone hotspot (forces TURN).
- Hidden host tab stalling the match (see section 4).
- Safari WebRTC differences and iOS; desktop-only first is fine given the target hardware.
- Not exposing connection type and ping in the lobby, so "laggy" reports can't be diagnosed.
- **Pass/fail for the fun test (inference):** two players at ~100 ms simulated RTT should not be able to point to a death where
  they were clearly behind cover or a hit that visibly didn't register; log every disputed kill with both clients' timestamps.

### Gaps
- No public postmortem of a small team building a browser shooter's netcode could be opened (gamedeveloper.com "Online
  multiplayer the hard way" was found but not fetchable from this session).
