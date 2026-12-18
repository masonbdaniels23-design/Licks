# Research prompt: bots for LICKS (2026-12-18)

The owner asked for research before the bots are built (docs/LICKS_BUILD_ORDER.md step 5, "Bot v1: a duellist"). Read
docs/LICKS_BRIEF.md and docs/LICKS_GAMEPLAY.md first (sections 3, 5, 8 and 10). LICKS: goofy ski-masked burglars in 1v1 / 2v2
duels inside one furnished two-storey house (House 1), CAPTURE THE BAG, best of 3. Fights are 2-15 m, around doorways, a
staircase and furniture turned into cover. The skill is handling a heavy gun: raising it late, recoil, the reload rhythm with
an active-reload window, counting shots.

## Constraints the answer must fit
- **Bots only have the player's controls** (the owner, 12-18): move and strafe, sprint, crouch, mouse look, sights, fire,
  reload, swap, open a door slowly, kick it. No lean or side-peek, no blind fire, no lock-on, nothing a player can't do. A
  bot's brain writes the same command a keyboard does, into one simulation that runs every player the same way (headless JS).
- **Bots never cheat**: only what a player could see (line of sight through the drawn geometry, field of view) and hear (door
  creaks within 5 m, kicks within 40 m, shots, steps), with reaction delays. No wallhacks, no perfect aim.
- **Same bullets as players**: same guns, damage, recoil and spread. Tiers (LOOKOUT / CREW / OG) differ only in how many shots
  land and how well they play; each bot of a tier should vary a little. They must be easy enough to outsmart.
- One owner directing AI coding sessions on a weekly budget: data and simple systems are cheap; a big AI framework is not.
- What exists: SLIDE CITY '04's enemy AI and skill bots (a read-through: docs/research_notes/LICKS bots/
  drill_city_readthrough.md); House 1's walking boxes and a walkable grid (the collider audit's), its cover pieces listed in
  tools/house1/source/markers.json.

## Questions
1. **Human-looking aim with the player's mouse.** How shooters fake human aim: reaction time, an aim error that shrinks while
   the target stays in view, first-shot misses, overshoot and correction, tracking a strafing target, recoil control. What
   reads as robotic (snapping, perfect tracking, always the head). CS bots, Valorant's practice bots, Siege's Terrorist Hunt,
   Insurgency, Ready or Not, and published work on human-like aiming. Give an error model a small team can implement and tune.
2. **Close-quarters tactics within those controls.** Peeking with strafes (shoulder peeks, wide vs tight swings), crouch-peeks
   over low cover, holding an angle and raising late on sound, pre-aiming common spots, falling back to reload, pushing a
   reload or a fumble, using doors (slow open vs kick), checking corners, not re-peeking the same angle. Which of these matter
   most to feeling like a real opponent in a house, and which can be cut.
3. **Beatable on purpose.** The tells and exploitable habits that make bots fun to outplay instead of frustrating (committing to
   a last-known position, chasing a sound, predictable timings, overreacting to a fake), and how games expose them per tier.
   What made bot opponents feel cheap or boring (aimbot spikes, wallhack-like reads, braindead pathing).
4. **Structure.** Finite state machine vs behaviour tree vs utility scoring vs GOAP for one to three bots in one house, built
   and tuned by AI coding sessions. Cover-spot selection from level data (generated, not hand-placed), sharing knowledge in 2v2,
   memory of where the enemy was. Show a minimal design.
5. **Tuning and measuring difficulty.** How to set tiers by numbers (hit rate at range, time to kill, time to first shot, win
   rate against a scripted player) with headless bot-vs-bot and bot-vs-script runs; per-bot variation within a tier without
   making some bots unfair. Starting numbers for close range.

## What to deliver
A report (docs/reports/LICKS bots.md, about 2,000-3,000 words) with a recommendation per question, the numbers to start from,
what to build first, and sources; notes per question in docs/research_notes/LICKS bots/.
