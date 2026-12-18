# Bot aim and tells: human-looking aim under a turn cap, and beatable on purpose (12-18)

Short web research for LICKS Bot v1. Scope: close-range (2-15 m) duels in House 1, bots on the player's controls only, look
turned no faster than a hand on a mouse, same guns and damage, tiers differ in how many rounds land and how well they play.
The bot brain writes absolute yaw/pitch every 1/60 s step. Numbers marked **(est.)** are my engineering estimates, not
measured; everything else cites a source. The best primary source turned out to be Valve's own CS bot code (via the
ReGameDLL_CS reimplementation of CS 1.6, which carries Valve's original comments) plus CS:GO's `botprofile.db`.

Not reachable from this session (network allowlist): developer.valvesoftware.com, unrealarchive.org, research.nvidia.com,
pmc.ncbi.nlm.nih.gov, news.ubisoft.com, the Aim-and-Shoot preprint on cloudfront. Their content below is from search
snippets only, and says so.

## 1. What the shipped bots actually do

**Counter-Strike (Valve, CS 1.6 / CS:S / CS:GO lineage)** - read in source:
- *Reaction is a delay line, not a timer.* Each think the bot pushes "the most dangerous enemy I see" into a ring buffer and
  attends to the entry `ReactionTime` ago, so it literally acts on the past (cs_bot_vision.cpp, `UpdateReactionQueue`,
  ~l.1060-1095). It also knows "enemy is reloading" only through the same delayed entry. Copy this: it gives reaction delay,
  tracking lag and fair reads in one mechanism.
- *The view is a spring-damper with an acceleration cap*, never a snap: `accel = stiffness*angleDiff - damping*vel`,
  clamped to `maxAccel`; attacking: stiffness 300, damping 30, maxAccel 3000 deg/s^2; idle: 200 / 25 / 3000; pitch uses
  double stiffness (cs_bot_vision.cpp l.57-215). With these, omega_n = sqrt(300) = 17 rad/s, damping ratio 30/(2*17) = 0.87:
  slightly underdamped, so it overshoots a few percent and settles in ~0.25 s. The comment admits the constants are not
  timestep-invariant.
- *Aim error is a wandering offset, re-rolled 0.25-1.0 s apart, eased in at 10 %/think* (`SetAimOffset`/`UpdateAimOffset`,
  cs_bot_weapon.cpp l.178-234): goal = uniform(+-error) per axis, error = range*0.1*(1-accuracy) (so a constant angle,
  ~5.7 deg*(1-accuracy) at default FOV). "Focus": accuracy rises linearly while the view is *not* moving (>100 deg/s resets it)
  over focusTime = max(5*(1-skill), 2) s, capped at 0.75 - aim improves the longer a bot holds still on you.
- *Fires when the crosshair is inside the target's angular half-size* (`aimTolerance = cos(atan(halfSize/range))`, l.68-77).
  Low skill (<0.5) sprays; better bots burst (0.15-0.5 s gaps) at mid range; skill >0.75 taps pistols fast (l.120-175).
- *Habits by skill:* hit from an unseen attacker -> "panic" (turn toward the attacker blind) with chance (1-skill)^2*50 %
  (cs_bot.cpp l.140-160) plus a 0.1-0.2 s surprise stun (l.497); hide to reload with chance 25+100*skill % (l.734-745);
  skill >0.5 switches to pistol instead of reloading mid-fight (l.700-720). Noises are heard only after the reaction delay
  (cs_bot.h `IsNoiseHeard`) and drive an InvestigateNoise state.
- *Noticing* is a dice roll per 0.25 s "quantum" weighted by visible body parts (chest 40, sides 20+20, head 10, feet 10),
  range (300-1000 units), crouching (harder) and moving fast (always easy) (cs_bot_vision.cpp `IsNoticable` l.1158+).
- *CS:GO botprofile.db* per template (ReactionTime s / AimFocusInitial deg / AimFocusDecay = fraction left after 1 s /
  OffsetScale "tracking accuracy, 0 = perfect" / AimFocusInterval s "smaller = better movement tracking"):
  Easy .70/20/.80/.30/.80 - Fair .65/15/.70/.28/.70 - Normal .50/6/.60/.25/.60 - Tough .35/5/.65/.12/.35 -
  Hard .30/2.2/.18/.10/.30 - VeryHard .25/1.8/.15/.08/.20 - Expert .20/1.2/.10/.04/.08 - Elite .10/.5/-/0/0. Every tier
  inherits the same look spring (LookAngleMaxAccel 20000, Stiffness 1000, Damping 100): tiers differ in reaction and error,
  not turn speed. Elite at 0.1 s is below human simple reaction: that is the "aimbot" tier players hate.

**Unreal Tournament** (fan wikis, snippets only): eight skills Novice-Godlike; aim error from up to ~30 deg (Novice) to <1 deg
(top); FOV and turn speed scale with skill; top tiers react instantly to projectiles. UT2004 per-bot knobs: Accuracy (-1..1),
StrafingAbility, CombatStyle (snipe vs charge), Jumpiness, Tactics, ReactionTime. UT3 re-rolls aim error every 0.45 s.
UT^2 (BotPrize 2012, judged human 52 %) tied shooting accuracy to its own speed and target distance to stop evolution of
inhuman aim, and capped all behaviours below superhuman.

**Others (anecdotal, forums/press):** Insurgency: Sandstorm difficulty (0-1) mostly shortens time-to-acquire; players report
bots that start offset and walk the aim on (good) but fire before facing them and react faster in CQB (bad). Ready or Not:
devs admitted "inhumanly fast" hostile reactions and added hesitation; modders raise unalerted visual reaction to 300-800 ms;
players complain of instant headshots and through-wall awareness. Siege Terrorist Hunt Realistic: "aimbotting, no recoil,
instant headshots"; Ubisoft's later Siege bots were rebuilt "to behave as real players do". Valorant's Range bots are scripted
strafers, not opponents. Linear-story shooters cheat the other way: Uncharted's first shots on leaving cover miss, Spec Ops
starts accuracy near zero and ramps it, and "whole bursts miss together" reads better than a cone (Game Developer).

## 2. What human aim looks like (the target to imitate)

- **Reaction:** simple visual RT ~200-250 ms for alert young adults (general knowledge, not fetched); recognising "enemy,
  where" adds 50-150 ms (est.). Pros react faster and hit more than amateurs in gameplay data (White Rose paper, snippet).
- **Flicks obey Fitts's law** in FPS tasks (Looser et al. 2005, cited in the PMC/Frontiers papers): MT = a + b*log2(D/W + 1).
  Movement is a ballistic primary submovement plus 0-2 corrective ones (Crossman-Goodeve; Meyer's optimised submovements;
  Hoffmann 2016 asks whether Fitts holds with <=2 submovements). Primaries usually *undershoot* slightly and overshoots are the
  minority (Woodworth two-component tradition; not re-checked here). Noise is signal-dependent: error grows with the move.
- **Pursuit:** tracking a newly moving target starts ~100 ms late; when the eye/hand falls behind it catches up with a small
  corrective jump ~200 ms after motion onset; targets above ~30 deg/s need catch-ups. At close range a strafer is fast:
  4 m/s across at 5 m is ~46 deg/s, at 2 m ~115 deg/s, so a human lags and re-flicks on every direction change.
- **The 2025 Aim-and-Shoot model** (IJHCS 103503, NVIDIA/Aalto) reproduces 20 players (10 pros) with perception, decision
  and a point-and-click motor model (Do et al. 2021) whose parameters set skill. Not readable here; worth a later read.

## 3. The model for LICKS (implementable, per 1/60 s step)

State per bot: `yaw, pitch` (what it writes), `vYaw, vPitch` (deg/s), `seenBuf` (ring buffer of what its eyes saw, 1 s at
60 Hz), `phase` in {idle, react, flick, settle, track}, `move` (current submovement: start, end, T, t), `err` (dx, dy deg),
`errGoal`, `errTimer`, `focusT` (s on target without a fast turn), `aimPart` (chest|head), `recoil` comp state.

1. **Perceive late.** The brain reads target angle and angular velocity from `seenBuf` at `now - trackLag` (not the live
   enemy). Everything below steers at that delayed point, so lag on strafes and on reversals falls out for free (CS's queue).
2. **React.** On first notice (CS-style dice per 0.25 s, weighted by visible parts / crouch / speed / angle off centre), draw
   `RT = base + |N(0, sd)|`, plus +150-300 ms if the target is >60 deg off its view centre or behind (est.). Until RT
   elapses: no aim change toward it (it may keep walking). A hit from an unseen shooter: surprise 0.1-0.25 s, then turn
   toward the *sound/direction*, not the hidden body.
3. **Flick (ballistic).** Angle A to the perceived point + err. W = target angular width (chest ~0.4 m). Duration
   `T = a + b*log2(A/W + 1)`, minimum-jerk profile s(tau) = 10tau^3 - 15tau^4 + 6tau^5 (peak speed 1.875*A/T). If the peak
   would exceed the tier's `turnCap`, stretch T. Endpoint = start + A*g along the line + A*N(0, 0.03) across it, with gain
   g ~ N(gMean, gSd). Yaw and pitch move together on one profile (a straight-ish, slightly curved path, not yaw-then-pitch).
4. **Settle (corrective).** After the primary, dwell 40-80 ms, then one corrective submovement to the *newly perceived* point,
   T 90-160 ms, its own gain noise sd ~8 % (est.). Repeat while residual > 0.5*W; at most 2 corrections, then track.
5. **Track.** Commanded rate = kp*angleErr + kv*perceivedRate, with kv < 1 (the bot under-matches speed) and the accel cap
   (a hand can't reverse instantly). If |angleErr| > catchUp, launch a small flick (step 3) - the human "catch-up".
6. **Aim error drifts, it doesn't vibrate.** `err` eases toward `errGoal` (~10 %/step at 60 Hz is too fast; use time
   constant 150-250 ms, est.); new `errGoal` ~ N(0, sigma) every 0.25-1.0 s. sigma = max(eFloor, e0 * decay^focusT); focusT
   resets when the bot turns faster than ~100 deg/s or loses sight (CS). Gaussian, low-frequency: per-frame random jitter
   reads as a shaky robot.
7. **Recoil.** The gun kicks the bot's view exactly as the player's. The bot pulls back a fraction `rc` of each kick after a
   lag `rcLag` (reactive) - never the exact inverse. Lower tiers also over-hold the trigger past the point where kick wins.
8. **Fire rule.** Fire when the *real* crosshair is within `fireTol * W/2` of the perceived point (CS rule). Lower tiers have
   fireTol > 1 (they fire while still settling, which is where misses should come from), plus a "first shot after on-target"
   delay. No dice: rounds go through `world.castRound` from where the bot points.

**Per-tier starting values, close range (all est., tune with a headless harness that measures hit %, TTK and time-to-first-shot
against a scripted strafer at 3, 6, 10 m):**

| knob | easy | normal | hard |
|---|---|---|---|
| reaction base + sd (ms) | 380 + 120 | 300 + 80 | 230 + 50 |
| trackLag (ms) | 180 | 130 | 90 |
| turnCap peak (deg/s) | 360 | 540 | 720 |
| accel cap (deg/s^2) | 4000 | 7000 | 10000 |
| Fitts a / b (s, s/bit) | .12 / .10 | .10 / .08 | .08 / .065 |
| flick gain mean / sd | .88 / .12 | .93 / .08 | .97 / .05 |
| overshoot share (g > 1) | ~16 % | ~20 % | ~27 % |
| corrective T (ms), dwell (ms) | 160, 80 | 120, 60 | 90, 40 |
| tracking kv / catchUp (deg) | .6 / 4 | .75 / 3 | .9 / 2 |
| e0 / floor (deg), decay per s | 7 / 1.6, .5 | 4.5 / 1.0, .4 | 3 / .5, .3 |
| errGoal interval (s) | .7-1.0 | .5-.8 | .3-.5 |
| recoil comp rc / rcLag (ms) | .3 / 200 | .6 / 140 | .85 / 90 |
| fireTol (x W/2), head share | 2.0, 5 % | 1.4, 15 % | 1.0, 30 % |
| hit-rate target in harness | 20-30 % | 35-45 % | 50-60 % |

For scale: chest half-width ~0.2 m is 2.3 deg at 5 m and 1.1 deg at 10 m; head half-width ~0.1 m is 1.1 / 0.6 deg. So at 10 m
even hard's floor misses the head often; at 3 m easy's floor still lands chest rounds - close fights stay lethal for all.
Never go under ~180 ms reaction for any tier (CS Elite's 100 ms is the complaint).

**What reads as robotic (avoid):** constant-speed turns; stopping dead on target with no overshoot or settle; zero lag on
strafe reversals; identical reaction every time; the first round fired the frame the crosshair arrives; perfect recoil;
pitch glued to exact head height, or pre-aimed at a head behind a wall; turning to an unseen enemy; per-frame jitter; yaw
then pitch in separate moves; aim that does not get worse while the bot itself runs (UT^2's fix: accuracy tied to own speed).

## 4. Beatable on purpose: tells and habits

Players accept losing to bots that are fast but fair; they quit over **reads they couldn't earn** (through-wall awareness,
instant reactions, perfect tracking, no recoil, instant headshots - every forum complaint above). They enjoy bots that have
*patterns* they can learn and punish (Shamus Young, Game Developer "Intelligent Mistakes"). Shared rules for all tiers:
bots act only on delayed senses; they commit to a belief (last-known position) and act on it; they make the mistake the
tier allows, visibly, so the player can learn it.

**Easy - "the nervous burglar"**
- Slow to notice anything outside ~60 deg of centre; from behind only by sound. Crouch-walking past him often works.
- Chases every sound to its source, straight down the hall (no slicing); a thrown noise/door kick pulls him out.
- Commits to last-known position for 4-6 s and pre-aims it at chest height; you win by being elsewhere.
- Re-peeks the same angle the same way, at the same tempo, after ~1.5 s; never crouch-peeks.
- Reloads where he stands when empty, even in the open; sprays the whole mag on first contact (kick wins).
- Panics when hit from an unseen spot (turns toward the sound, ~0.25 s stun), and strafes in one direction only.
- Overreacts to fakes: a shoulder peek triggers his full flick and a burst at air.

**Normal - "the rehearsed one"**
- Notices within ~90 deg; hears footsteps and doors with a plausible location error (1-2 m).
- Investigates sound carefully (walks, then stops at the corner) but takes the *shortest* path, so it can be predicted.
- Holds last-known for 2-4 s, then re-peeks the same angle once, then rotates; 50 % chance to crouch-peek.
- Bursts at mid range, sprays close; hides to reload ~75 % of the time, but walks backwards in a straight line to do it.
- Tracks one strafe direction well but lags ~150 ms on a reversal (ADAD beats him at 3-5 m).
- Takes one fake in two; after being faked twice in a round, holds instead (learns, briefly).

**Hard - "the burglar who's done this before"**
- Full player senses; still needs reaction time; still cannot know where you are without seeing or hearing you.
- Slices corners slowly, crouch-peeks sometimes, varies re-peek timing (0.5-3 s) and angle.
- Commits less (1-2 s) and pre-aims likely angles, not your true position: an off-angle or a swing from a new door beats him.
- Always hides to reload or swaps when a fight is close; counts your shots (heard) and pushes when you reload.
- Exploitable habits kept on purpose: tunnels on his current target (a 2v2 crossfire beats him), over-trusts his last
  footstep read (fake a walk, then stop), and refuses to retreat once he has committed to a push.
- Hard is meant to beat average players in a fair fight and lose to smart ones; it never exceeds human limits.

## Sources
- ReGameDLL_CS (CS 1.6 bot, Valve's code and comments): https://github.com/s1lentq/ReGameDLL_CS/blob/master/regamedll/dlls/bot/cs_bot_vision.cpp ,
  .../cs_bot_weapon.cpp , .../cs_bot.cpp , .../cs_bot.h (same folder)
- CS:GO botprofile.db with Valve's field comments: https://gist.github.com/Jezternz/5a99a343914fcc3418b5bf5b08e882b8
- botprofile notes (Steam group): https://steamcommunity.com/groups/p_nm/discussions/0/522730075468755846
- CS:GO behaviour trees (not reachable here): https://developer.valvesoftware.com/wiki/Counter-Strike:_Global_Offensive/Bot_Behavior_Trees
- UT bot skills (snippets): https://liandri.beyondunreal.com/Bot , https://wiki.beyondunreal.com/UE2:Bot_internal_variables_(UT2004) ,
  https://wiki.beyondunreal.com/UE3:UTBot_internal_variables_(UT3)
- BotPrize / UT^2: https://people.southwestern.edu/~schrum2/AAAI-BotPrizePoster.pdf ,
  https://www.cs.utexas.edu/ftp/neural-nets/slides/schrum.wcci12-humanlike.pdf , https://en.wikipedia.org/wiki/Computer_game_bot_Turing_test
- Handicapped traditional bots (reaction delay or aim perturbation): https://arxiv.org/abs/1806.05554
- Aim-and-Shoot model (snippet): https://research.nvidia.com/publication/2025-04_modeling-visually-guided-aim-and-shoot-behavior-first-person-shoters
- FPS aiming studies (snippets): https://pmc.ncbi.nlm.nih.gov/articles/PMC10411933 , https://www.frontiersin.org/journals/human-neuroscience/articles/10.3389/fnhum.2022.979293/full ,
  https://eprints.whiterose.ac.uk/202461/1/pgad249_published.pdf
- Pursuit latency / catch-up saccades (snippets): https://pmc.ncbi.nlm.nih.gov/articles/PMC2277072 , https://en.wikipedia.org/wiki/Smooth_pursuit
- Designed misses: https://www.pcgamer.com/enemies-in-spec-ops-the-line-never-actually-throw-grenades-and-other-game-design-secrets ,
  https://electronics.howstuffworks.com/14-hidden-video-game-design-tricks-that-will-blow-your-mind.htm ,
  https://www.shamusyoung.com/twentysidedtale/?p=4113 , https://gamedeveloper.com/design/7-ways-to-make-your-ai-smarter ,
  https://www.gamedeveloper.com/programming/intelligent-mistakes-how-to-incorporate-stupidity-into-your-ai-code
- Complaints: Insurgency https://steamcommunity.com/app/581320/discussions/0/2263565217507828940 ; Ready or Not
  https://steamcommunity.com/app/1144200/discussions/0/3417685271690074504 , https://player.one/ready-or-not-suspects-now-more-reactive-patch-21677-149018 ;
  Siege https://steamcommunity.com/app/359550/discussions/0/350542145689449401 ; Valorant Range https://www.strafe.com/articles/read/valorant-range-map-all-you-need-to-know-guide/
