# LICKS duel design: arsenal balance, armour and limb wounds (close-range PvP)

Research notes, 2026-12-17. Scope: weapon balance, armour/head protection, locational damage, downed states for small
friend-lobby 1v1 / 2v2 duels (best of 3/5, match budget). Not esports.

**Method caveat (read first).** Web search worked; WebFetch was blocked for every gaming host tried (rainbowsix.fandom.com,
playvalorant.com, bo3.gg, ubisoft.com, technology.riotgames.com: "ENOTFOUND", outside the session's allowed network domains).
So every cited finding below comes from search-result summaries of the named page, not from reading the full page. Figures
should be re-checked against the pages before they are relied on. Where I add numbers from general genre knowledge without a
source, they sit under Inferences and are marked ESTIMATE. The game's own current numbers are cited from the repo (CLAUDE.md /
`src/config/tuning.js` notes) as the starting point the team already has.

## 1. Time-to-kill in close-quarters PvP; how one-hit games stay fair

### Takeaway
Tactical shooters with very low TTK (one well-placed shot can kill) are consciously designed around peek fairness and
readability; at that lethality, a few milliseconds of network delay decide corner fights. For LICKS, "one to three hits"
is firmly in the tactical-shooter band, so fairness must come from readability, predictable first shots and netcode, not
from long TTK.

### Cited Findings
- Riot says VALORANT's time-to-kill is "extremely low" and most weapons can kill with a single well-placed shot; they tie
  that lethality directly to peeking fairness, since a few ms of network delay can decide a corner fight — [Riot: Peeking into VALORANT's Netcode](https://technology.riotgames.com/node/111) (search summary; also [riotgames.com mirror](https://www.riotgames.com/en/news/peeking-valorants-netcode))
- Riot balances against "bounds" built from game data, sentiment data and design philosophy, and notes weapons are complex
  in context, so data alone doesn't tell the full story — [How we balance VALORANT](https://playvalorant.com/en-us/news/dev/how-we-balance-valorant/) (search summary)
- Riot built its arsenal to "meet genre expectations" for weapons and gameplay — [How the VALORANT Arsenal was built](https://playvalorant.com/en-us/news/dev/how-the-valorant-arsenal-was-built/) (search summary)
- LICKS' existing game: 150 HP; at 150 HP only the Desert Eagle one-taps a head (within 28 yd); the .357, AK and Draco take
  two to the head; the AR, 9 mm pistols and SMGs three; past each gun's falloff range (20 m pistols/SMGs, 30 m rifles) every
  kill takes one more shot — repo `CLAUDE.md` "Fixed bugs" item 9 and `TUNING.falloff` (/home/user/drill-city/CLAUDE.md)

### Inferences
- The brief's "one to three hits" matches CS/Valorant lethality (heads) rather than CoD core or Halo. Friends of mixed skill
  will feel a skill gap mostly as "who saw whom first". Recommended fairness levers (ESTIMATE, genre practice, not sourced):
  (a) clear audio for footsteps/doors/reloads in a small house; (b) first-shot accuracy near-perfect on every gun so the
  first trigger pull is skill, not dice; (c) no aim punch so strong that the first hit decides the duel; (d) the netcode
  question (peeker's advantage) is part of weapon balance at this TTK — coordinate with the netcode researcher.
- Suggested TTK targets for LICKS at 100 HP (ESTIMATE): body TTK 0.25-0.6 s for the strong buys, 0.6-1.0 s for the free
  pistol; head = 1 shot for Deagle/revolver/shotgun-at-contact/Draco-at-close, 2 for 9 mm. That keeps "1-3 hits" for heavy
  guns while letting a well-aimed free pistol still win (CS's pistol-round logic).
- Hotline-Miami-style one-hit-for-everything is fun solo but in PvP turns every round into "first to see"; LICKS' face shield
  and armour already move it off pure one-hit, which is good.

### Gaps
- No primary source was opened on measured TTK ranges that "feel good" vs "frustrating" (no GDC talk or survey found).
- Hotline Miami, Insurgency, Ready or Not PvP and CoD Hardcore TTK design notes not found in this pass.

## 2. Balancing full-auto spray vs precise pistols vs shotguns at very close range

### Takeaway
Shooters keep shotguns and sprays in check with spread, movement inaccuracy and falloff rather than raw damage; Valorant
needed repeated shotgun nerfs (most recently May 2026) because close-range one-shots, especially while moving, crowd out
other buys. LICKS' small arenas make every fight close, so close-range weapons need movement and range penalties to leave
the free pistol and Glock a role.

### Cited Findings
- VALORANT Patch 12.09 (May 2026) nerfed the Bucky's 0-8 m pellet damage (head 40→34, body 20→17, legs 17→14), raised
  minimum spread 2.6→3.0, raised run/walk spread (jump/run spread more than doubled), and standardised shotgun crouch
  accuracy at 15% (Judge and Shorty down from 25%); Judge minimum spread 2.25→2.5 — [Tracker.gg patch 12.09 summary](https://tracker.gg/valorant/articles/valorant-patch-notes-12-09-neon-and-shotguns-nerfs); [VALORANT Patch Notes 12.09](https://playvalorant.com/en-us/news/game-updates/valorant-patch-notes-12-09) (search summaries)
- Earlier, VALORANT Patch 3.0 cut the Judge's falloff at 10 m and 15 m (13→10 and 10→7 per pellet) — [VALORANT Patch Notes 3.0](https://playvalorant.com/en-sg/news/game-updates/valorant-patch-notes-3-0/) (search summary)
- Patch 2.06 changed the Bucky's right-click to five pellets instead of 15 — [GINX patch 2.06 coverage](https://www.ginx.tv/en/valorant/valorant-v2-06-patch-notes-viper-yoru-killjoy-buffs-bucky-buff-and-more) (search summary)
- LICKS' current shotguns already follow this pattern: the 870's 9 pellets x 17 (34 head), full damage to 6 m, down to a
  tenth at 24 m, after the owner judged an earlier 8 m / 40 m version "too much range" — repo `CLAUDE.md`, THE 870 EXPRESS (/home/user/drill-city/CLAUDE.md)

### Inferences
- Levers in priority order for LICKS (ESTIMATE, genre practice): (1) movement inaccuracy (strongest tool against
  run-and-gun shotguns and switch-Glocks in a house); (2) falloff (shotguns lethal to 5-6 m, Uzi/MAC/switch-Glock body
  damage dropping past ~10 m); (3) first-shot accuracy (pistols near-perfect; full-auto bloom fast after shot 3);
  (4) magazine and reload (a switch-Glock's 17/33 empties in ~1.5-2 s, so a miss means a long reload — the natural punish);
  (5) price.
- Suggested range bands for a house/yard/corner arena (ESTIMATE): 0-4 m shotgun owns; 4-12 m SMG/switch spray owns;
  12-25 m pistols, revolver, Deagle, SKS, Draco semi taps win. Design each arena to contain all three bands so no single buy
  is "the only right buy".
- Switch (auto) Glock: make it a paid upgrade (not the free pistol), keep its body damage per round low (e.g. ~70% of the
  semi Glock's, ESTIMATE), recoil climbing steeply, wide hip spread on the move. It should beat a pistol inside 5 m and lose
  at 15 m. The Draco: high per-shot damage, brutal auto recoil, so it rewards taps/bursts.
- Shotgun crouch/still bonus is a good "anti run-and-gun" lever (Valorant uses 15%).

### Gaps
- CS2 per-weapon range bands for pistols vs SMGs vs shotguns were not retrieved (fetch blocked).
- Siege SMG/shotgun balance and CoD shotgun one-shot range data not retrieved.

## 3. Armour in buy-economy games; one-time head protection

### Takeaway
Buy-economy games price armour at roughly 40-65% of a rifle's price and split body and head protection: in CS the vest alone
does nothing for headshots, the helmet is the head upgrade. Valorant added a cheap regenerating shield for low-economy
rounds. Tarkov face shields are zone-based (eyes/jaw/ears can be exposed) and transfer blunt damage. LICKS' "face shield
stops one headshot then flies off" is a clean, readable version of the CS helmet that turns a one-tap into a two-tap.

### Cited Findings
- CS2: Kevlar vest $650, vest + helmet $1000; helmet-only $350 reported by one guide, disputed by another — [bo3.gg: How armour and helmets work in CS2](https://bo3.gg/articles/how-armour-and-helmets-work-in-cs2); [Liquipedia: Kevlar Vest](https://liquipedia.net/counterstrike/Kevlar_Vest) (search summaries; sources conflict on helmet-only)
- CS2: kevlar alone doesn't protect the head; example P250 headshot 152 unhelmeted vs 97 through a helmet (so 2 shots) — [bo3.gg Kevlar + Helmet](https://bo3.gg/wiki/kevlar-helmet) (search summary)
- CS2: armour does not block all damage; penetration varies per weapon; some (SG 553, incendiary) ignore armour — [cs.money: CS2 armor](https://cs.money/blog/news/how-armor-works-in-csgo); [counterstrike.fandom: Armor](https://counterstrike.fandom.com/wiki/Armor) (search summaries)
- VALORANT shields: Light 400 credits, Heavy 1,000; Regen Shield (Patch 9.10, 19 Nov 2024) 650 credits, 25 HP absorption plus a
  50 HP regeneration pool that refills the shield after a delay, absorbing 100% of damage before health — [VALORANT Patch Notes 9.10](https://playvalorant.com/en-us/news/game-updates/valorant-patch-notes-9-10/); [Tracker.gg 9.10](https://tracker.gg/valorant/articles/valorant-patch-notes-9-10-regen-shield-agent-changes-and-more) (search summaries). One source says standard shields absorb only 66% of damage vs 100% for Regen — [Dot Esports explainer](https://dotesports.com/valorant/news/valorant-regen-shield-explained) (unconfirmed)
- Guides say the Heavy Shield is generally the better buy if affordable; Regen suits low economy — [Digital Trends](https://digitaltrends.com/gaming/how-does-regen-shield-work-valorant); [Talkesport](https://www.talkesport.com/editorials/valorant-regen-shield/) (search summaries)
- Tarkov: face-shield headshot deaths are by design; coverage is per zone (e.g. some shields leave eyes, jaw or ears open);
  before the zoned head, one big head box made face shields useless — [guided.news](https://guided.news/en/special/tarkov-face-shield-one-hit-not-a-bug-but-a-feature/) (search summary)
- Tarkov: a non-penetrating hit still transfers blunt damage; Aug 2021 raised blunt throughput 20% for helmets/vests and 40%
  for armoured rigs — [NME](https://www.nme.com/news/escape-from-tarkov-makes-significant-changes-to-armour-effectiveness-3023592); [ConsolePCGaming](https://consolepcgaming.com/?p=60012) (search summaries)
- Tarkov helmets carry per-item ricochet ratings (e.g. EXFIL "High", Rys-T "Medium") and blunt throughput (Rys-T 14.3%) — [TarkovForge Rys-T](https://tarkovforge.com/helmets/rys-t-bulletproof-helmet-black); [TarkovForge EXFIL](https://tarkovforge.com/helmets/team-wendy-exfil-ballistic-helmet-black) (search summaries)
- Insurgency Sandstorm: Light Armour (plate carrier) 1 supply point, Heavy Armour (plus crotch guard) 3 — [Insurgency wiki: Game Mechanics](https://insurgency.fandom.com/wiki/Game_Mechanics) (search summary)
- Siege had armour classes tied to speed (operator armour/speed ratings) — [Tom Clancy wiki: Armor and Speed](https://tomclancy.wiki.gg/wiki/Rainbow_Six:Armor_and_Speed) (search result title only)
- LICKS already has a welder's mask that stops the first headshot and swings off (`maskStagger`, the Jackals' head armour), and
  vests that soak body shots until they break with a yellow armour hitmarker — repo `CLAUDE.md` (/home/user/drill-city/CLAUDE.md)

### Inferences
- Body armour price as a share of the strongest gun: CS vest $650 vs a $2,700-3,100 rifle (rifle prices from general
  knowledge, ESTIMATE) ≈ 20-25%; vest+helmet ≈ 33-37%. Valorant Heavy 1,000 vs Vandal/Phantom 2,900 (ESTIMATE) ≈ 34%. A
  LICKS starting table (ESTIMATE, on a $100 unit): free pistol $0; switch $25 (upgrade to a pistol); Glock $20; revolver $35;
  Deagle $50; Uzi/MAC $55; pump $60; double-barrel $45; semi shotgun $75; SKS $60; Draco $85; body armour $40 (soaks e.g.
  50% of body damage until 50 points absorbed); face shield $30; flashbang $15; NVG $35; breaching charge $30.
- The face shield should mirror CS's helmet math: it converts any "one-tap head" into "two-tap", and does nothing for bodies.
  Make the pop-off big and loud (it is a telegraph: the opponent now knows the next head hit kills). Keep it to one stop,
  cheaper than body armour, and give it a cost (narrowed vision/vignette, or slight sway) so it isn't an auto-buy.
- Avoid Tarkov-style zone coverage and blunt transfer: too opaque for a quick friend match. One readable rule each: vest =
  body damage reduced until it breaks; face shield = first head hit stopped.
- Shotguns vs armour: decide explicitly. Suggest buckshot is stopped well by the vest at range (rewards armour vs shotgun
  pokes) but not at contact (ESTIMATE).
- Consider a Valorant-style cheap "regen"/partial armour for broke rounds if comeback is needed (see the economy researcher).

### Gaps
- Exact CS2 armour ratio formula and per-weapon armour penetration values not retrieved (fetch blocked).
- Siege's armour-to-HP numbers and current values not confirmed.
- No source found on night vision or flashbang pricing in comparable buy-economy games (Valorant/CS flash prices not retrieved).

## 4. Locational / limb damage and downed states in PvP

### Takeaway
Games that do limb effects in PvP keep them mild and readable (a slower walk, a bit more sway/recoil) and avoid removing
control; the heavy Tarkov-style systems (fractures, blacked limbs, bleeds) suit long extraction raids, not 30-second rounds.
Downed/revive states add tension and comebacks in team play, but need a short bleed-out, slow crawl, and a weaker revive to
avoid "resetting" loops (Siege nerfed revive HP for exactly that). In 1v1, a downed state is pointless; in 2v2 it is a
clutch lever.

### Cited Findings
- Ready or Not: a developer said the game already has limb effects but weaker than SWAT 4; players report moving slower after
  leg hits and only a slight recoil penalty from arm hits — [devtrackers: Ready or Not limbs question](https://devtrackers.gg/ready-or-not/p/52585111-devs-limbs-question) (search summary; older forum post, current values unconfirmed)
- Ready or Not players in a 2024 thread asked for stronger limb reactions (weapon drop after arm hits), noting suspects showed
  little reaction to arm/leg hits — [Steam discussion](https://steamcommunity.com/app/1144200/discussions/0/4036980542630939481) (search summary; player opinion)
- Siege DBNO: a downed operator bleeds out regardless of damage; bleed rate same for all armour; crawling bleeds faster and
  leaves a trail; applying pressure slows bleeding but stops movement; Rook's plates halve the bleed rate — [Rainbow Six wiki: Down But Not Out](https://rainbowsix.fandom.com/wiki/Down_But_Not_Out) (search summary)
- Siege Burnt Horizon (2019) cut revive health from 50 to 20 to end "resetting" (shooting a near-dead teammate into DBNO so a
  revive gives them more HP) — [PC Gamer](https://pcgamer.com/rainbow-six-sieges-operation-burnt-horizon-deploying-this-week) (search summary)
- Siege has a dev blog on a "limb penetration system" (contents not retrieved) — [Ubisoft dev blog](https://www.ubisoft.com/en-us/game/rainbow-six/siege/news-updates/3JoP5bWperGVXX3N0nNHlM/dev-blog-limb-penetration-system) (title only)
- Hunt: Showdown Update 1.4 (2020) tiered burning and bleeding: burning light/medium/intense, intense can destroy a small
  health chunk instantly; bleeding lasts until stopped, medium bleed takes 4 s to stop; scorched chunks regen 2x faster —
  [PC Gamer 1.4](https://www.pcgamer.com/hunt-showdown-overhauls-damage-systems-and-adds-new-toys-in-its-14-update); [Player.One](https://www.player.one/hunt-showdown-patch-notes-update-14-reworks-damage-effect-134965) (search summaries)
- Hunt 1.6.2: regeneration paused while burning, poisoned or bleeding; 1.7.2: bounty-carriers can revive "redskulled" teammates
  at a cost of 50 HP drained over the revive — [Hunt wiki Update 1.6.2](https://huntshowdown.fandom.com/wiki/Update_1.6.2); [PC Gamer 1.6.2](https://pcgamer.com/hunt-showdown-update-162) (search summaries)
- A Hunt player worried that repeated revives "up to the HP chunk value" would hurt team play — [Steam discussion](https://steamcommunity.com/app/594650/discussions/8/3544924290414518606) (opinion)
- Tarkov: non-penetrating hits transfer blunt damage to the area and limbs; body armour does not protect arms or legs unless
  specified — [ConsolePCGaming](https://consolepcgaming.com/?p=60012); [IBTimes beginner guide](https://ibtimes.com/escape-tarkov-beginners-guide-3365090) (search summaries). Fracture/blacked-limb details not retrieved.
- Insurgency applies damage multipliers by caliber, ammo and hit placement, reduced by armour (no per-zone numbers found) —
  [Insurgency wiki](https://insurgency.fandom.com/wiki/Game_Mechanics) (search summary)

### Inferences
- Fair vs frustrating (ESTIMATE, from the above plus genre practice):
  - Fair: leg hit → walk speed -15-25% and no sprint for the round; limp animation (readable to the opponent). Body hit →
    small speed loss only if heavy. Off-arm hit → no ADS steadiness bonus / one-handed hold (more sway, slower sight raise,
    e.g. +30% ADS time). Blood trail (good for 2v2 hunting, cosmetic in 1v1).
  - Frustrating, avoid in rounds: losing the weapon, being unable to shoot, screen blackout, random sway that moves the
    shot after the click, long bleed that kills you after a won fight (the winner should feel the win).
  - Trigger-arm "worst": cap it (e.g. +50% sway amplitude, +20% recoil recovery time); never stop fire. Ready or Not's
    "slight recoil penalty" level is the safer reference.
- Wounds compound snowballing: the first hit already wins most duels at a 1-3 hit TTK; a wound that also slows aim doubles
  the first-hit advantage. Mitigation: wounds only apply to arm/leg hits (body/head do damage only), effects are modest, and
  any wound gives the wounded player something (e.g. adrenaline: no flinch for 1 s, ESTIMATE) or none at all. Playtest with
  wounds on/off as a lobby toggle — cheap A/B.
- Limb damage multipliers (ESTIMATE): head 2.5-4x by gun, chest 1x, stomach 1x, arms 0.75x, legs 0.75x (CS/Valorant pattern of
  legs taking less). This rewards aim while making limb hits a consolation that leaves a wound.
- Downed state: 1v1 none (death ends the round). 2v2: down on lethal non-head damage only (heads kill outright), 10-15 s
  bleed-out, crawl at ~0.6 m/s, pistol usable or not (decide; Siege allows only some), revive 3-4 s by the teammate, revived
  at 20-25 HP with the wounds kept (Siege's anti-reset lesson), one down per player per round (second down = dead). Finishing
  a downed player should be quick (one shot) so the round doesn't stall. All ESTIMATE.
- Since wounds reset each round, they don't carry the snowball across rounds, which suits best-of-3/5.

### Gaps
- Siege's current DBNO bleed-out seconds and revive time not confirmed (fetch blocked).
- Apex knockdown pacing, SOF2, Red Orchestra, Ground Branch, Arma limb data not found in this pass.
- No player research found measuring whether limb effects make quick PvP rounds more or less fun; the recommendation to
  A/B it in the fun test is an inference.

## 5. Switches / auto sears in games: balance framing

### Takeaway
No documented game-balance controversy about including "switches"/auto sears was found. The question is mostly about how
the item reads, which other researchers handle under platform policy.

### Cited Findings
- A search for Glock switch / auto sear controversy in CoD or Roblox games returned nothing relevant; the only nearby item is
  a Roblox dev-forum thread saying developers without firearm-model rights sometimes use a Glock model and rename it — [Roblox DevForum](https://devforum.roblox.com/t/gun-games-in-roblox-and-the-rules-behind-them/2393634) (search summary)
- LICKS' arsenal already ships the Glock 18C as a full-auto Glock and the MAC-10 at 1,200 rpm — repo `CLAUDE.md` (/home/user/drill-city/CLAUDE.md)

### Inferences
- Balance framing: treat the switch as a paid conversion (a buy-menu attachment on the pistol) that trades accuracy and
  ammo for close-range DPS. Its fun is the dump; its balance lever is that it empties the magazine in about a second and a
  half and misses at range. Keep the free pistol semi-only so the switch is a visible choice.

### Gaps
- No sources on how existing games named or framed auto sears; no evidence either way on whether players see them as
  overpowered in games.
