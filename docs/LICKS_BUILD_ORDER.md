# LICKS: build order to a playable duel (PROPOSED, revised 2026-12-17)

**Bots before netcode** (the owner, 12-17): the first playable is you against AI burglars in House 1, and those bots become the
hired shooters (2v2's empty slot) and the bot duels. Nobody else has to be online to build or test it, and the server work waits.

**The rule that keeps netcode cheap later:** a player is state plus commands. Your keyboard writes commands for yours; a bot's
brain writes the same commands for its; one simulation step runs every player the same way. Bots never read anything a player
couldn't (no wallhacks, no perfect aim): they see, hear and react with delays. Netcode later is one more source of commands (the
remote player), not a rewrite.

The world is House 1's lot only. Gameplay first, looks later. Reuse SLIDE CITY '04 where it works (`src/foot/`, the arms rig,
the four guns, damage, penetration, ui/interactPrompt.js; the old crew AI's sense, cover and peek code as a starting point).
Day counts are rough AI-session estimates.

| # | Step | You can play | Rough days |
| --- | --- | --- | --- |
| 1 | **The sandbox.** House 1 loaded with colliders, the lot's edge walled; walk, crouch, doors (tap to open, hold to kick; **Overridden by the brief (12-17):** hold E opens slowly, F kicks, nobody closes them) | Walk the house, kick doors | 2-3 |
| 2 | **The gun.** The C9 and Draco on foot in their own view pass: the raise, gentle free aim and its dot, recoil, reload, sights fatigue; 100 HP, zones, falloff | Shoot a target | 2-4 |
| 3 | **The body.** The tracksuit rigged through Mixamo; legs from walk clips, upper body LOWERED / RAISED, the spine following aim; capsule hit boxes from state; the spring hit kick; death clips | Shoot a dummy that reads as a person | 4-6 |
| 4 | **Players as state + commands.** One simulation step for every player; your input as commands; a dummy driven by scripted commands | Same as 3, built for bots and netcode | 1-2 |
| 5 | **Bot v1: a duellist.** (**Built 12-18:** `?duel`, `docs/LICKS_BOTS.md`; tiers are the duel's easy / regular / hard; tiredness and the duel's doors open: see that doc) House 1's walk grid as its map; sight and hearing with reaction delays; it raises, aims with error, recoils, reloads, gets tired, takes cover, pushes and retreats; LOOKOUT / CREW / OG tiers | A 1v1 deathmatch against a bot | 5-8 |
| 6 | **THE LICK vs bots.** (**Built 12-18 as THE LICK v1:** `?lick`, `?lick&mode=2v2`, `docs/LICKS_LICK.md`; it replaces capture the bag: loot, the bag, two vans and their wheelmen, respawns, first to 3. The row as first planned:) **CAPTURE THE BAG vs bots.** Spawns, the bag at its spots, grab / carry / out the door, timer, lights cut, side swap, best of 3, THE SCRAMBLE. Bot roles: attackers pick an entrance, fake, push, grab and run; defenders hold by the bag, listen, rotate | **The solo fun test:** a match against a bot, then 2v2 with a hired shooter against two | 5-8 |
| 7 | **The clip layer, offline parts.** Ragdolls (Rapier), SAVE CLIP (the canvas, last 15 s), the round tape | Matches that make clips | 10-15 |
| 8 | **The buy.** The wallet, the buy phase, the Glock and switch, revolver, vest, flashbang, breaching charge, locked door (**Overridden by the brief (12-17):** no locks or breaching charge in House 1); bots buy too | The full round | 4-6 |
| 9 | **Netcode.** One player hosts over WebRTC; the guest is another command source; snapshots 20-30 a second; the host checks shots; proximity voice and the mask mouth | **The friends fun test** | 10-15 |
| 10 | **Wounds and looks.** The limp and one-handed hold; baked light, masks, comedy, the lobby room | Ready to show | later |

**To a solo playable match (steps 1-6): about 19-31 days**, much of it in parallel sessions (the body and the bot can be built
side by side once step 4 exists).

**The risk in this order:** fun against bots isn't proof of fun against a friend, and the viral part (voice, a friend's reaction)
only arrives at step 9. Keep step 9 from slipping past the buy: once a bot match is fun, network it.
