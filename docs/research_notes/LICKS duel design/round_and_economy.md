# LICKS duels: round structure, match length and buy economy

Research notes for the LICKS brief (docs/LICKS_BRIEF.md), 2026-12-17.

**Source caveat (read first).** In this session WebFetch could not reach any page: liquipedia.net,
counterstrike.fandom.com, valorant.fandom.com, prosettings.net and steamanalyst.com all failed DNS, which means they are
outside the session's allowed network. Every finding below comes from web search result summaries, not from pages I
opened. Where the summaries disagreed or came from a single site, I say so. Before anything here is quoted as fact in the
final report, the numbers should be checked against the pages (Liquipedia, the Valve and Riot pages) with those hosts
allowed. The "Inferences" sections are my reasoning and arithmetic, not sourced claims.

## Q1. How do the reference games structure rounds and matches? (round length, rounds per match, Bo3 vs Bo5)

### Takeaway
Every shortened official mode lands on a match of about 5-9 rounds with 1:30-or-shorter rounds and a 10-20 s buy phase.
For LICKS's 30-45 s close-range rounds, best of 3 runs about 2.5-3 minutes and best of 5 about 4-5 minutes. Both are shorter
than the brief's 5-10 minutes, so a lobby can play "first to 3" by default and still rematch often. The arithmetic below
shows that Bo3 gives the weaker friend a better chance to win the match than Bo5 does.

### Cited Findings
- **CS2 Wingman (2v2):** 1:30 round, $800 start, 10 s freeze and 20 s buy, 40 s bomb timer. Best of 16 rounds (first to 9),
  sides swap after round 8, no overtime (8-8 is a draw). One guide gives an $8,000 money cap (half of Competitive's $16,000);
  no other source confirmed it — [steamanalyst.com, CS2 Wingman](https://www.steamanalyst.com/guides/cs2-wingman);
  [gamertagmythras.com](https://gamertagmythras.com/blog/counter-strike-2/cs2-wingman-mode-explained);
  [esports.gg](https://esports.gg/guides/counter-strike-2/what-is-wingman-in-cs2) (search summaries).
- **Valorant Swiftplay:** first to 5 rounds, halves of 4, sudden-death overtime. Riot's stated aim was a shorter playtime,
  about 15 minutes a match. It launched as a beta in December 2022 and was made permanent because players kept playing
  it — [Engadget](https://www.engadget.com/valorant-swiftplay-shorter-game-mode-145436893.html);
  [GosuGamers](https://www.gosugamers.net/valorant/news/65083-riot-games-is-making-swiftplay-a-permanent-valorant-game-mode);
  [Esports Inquirer](https://esports.inquirer.net/32609/riot-games-is-adding-long-requested-valorant-game-mode).
- **Valorant Spike Rush:** best of 7 (first to 4) with shorter pre-round and round times, sides swap after 3. No buy phase:
  everyone gets the same random weapon each round, and 3-5 random power-up orbs spawn per round —
  [Riot support, Spike Rush](https://support-valorant.riotgames.com/hc/en-us/articles/360049340613-VALORANT-Game-Mode-Spike-Rush);
  [playvalorant.com](https://playvalorant.com/en-us/news/game-updates/spike-rush-new-game-modes/).
- **Rainbow Six Siege (launch-era guide):** 6 regulation rounds, sides alternate, a 3-3 tie goes to a best-of-3 overtime
  with sides randomised. Each round has a Preparation Phase (defenders fortify, attackers drone) and an Action Phase. The
  phase durations I searched for were not in these results — [Ubisoft, launch game guide](https://www.ubisoft.com/en-us/game/rainbow-six/siege/news-updates/2YagcXYDLVw3niBT2z5ZG7/launch-game-guide-part-1).
- **Small duel modes elsewhere:** Quake Champions' Duel is best of 3. Brawl Stars' Duels is "win 3 rounds" —
  [Red Bull, Quake Champions duels](https://www.redbull.com/al-sq/quake-champions-duels-tips);
  [metaforge.app](https://metaforge.app/brawlstars/modes/duels).
- **Buckshot Roulette:** a game is three rounds, and the item count rises each round (no items in round 1, 2 in round 2,
  4 in round 3, per one guide). Double or Nothing makes it endless, offering to double the winnings every three rounds —
  [Wikipedia](https://www.wikipedia.org/wiki/Buckshot_Roulette);
  [casino.org guide](https://www.casino.org/blog/how-to-play-buckshot-roulette-rules-items-strategy/);
  [PC Invasion](https://www.pcinvasion.com/buckshot-roulette-new-double-or-nothing-items-explained/).
- **Hunt: Showdown:** I found no "Duels" mode in its mode lists (Bounty Hunt, Bounty Clash, Soul Survivor, Tutorial,
  Shooting Range) — [Hunt: Showdown wiki](https://huntshowdown.fandom.com/wiki/Game_Modes). The brief's reference may mean
  something else.
- **Krunker / 1v1.LOL:** Krunker's ranked mode is 4v4 Hardpoint in best-of-3 series. 1v1 duel servers exist as custom
  games, with no documented round structure. I found no round format for 1v1.LOL — [Krunker game modes guide](https://krunker.io/guides/game-modes);
  [dinogame.gg](https://dinogame.gg/blog/krunker-vs-1v1-lol/).

### Inferences
- **Win chance, treating rounds as independent.** If the better player wins each round with probability p, they win a Bo3
  with p²(3−2p) and a Bo5 with p³(10−15p+6p²):
  - p = 0.6: Bo1 60%, Bo3 64.8%, Bo5 68.3%.
  - p = 0.7: Bo1 70%, Bo3 78.4%, Bo5 83.7%.
  So for friends of mixed skill, Bo3 keeps the weaker player in it more; Bo5 makes the result track skill. I recommend
  Bo3 as the default and Bo5 as the lobby's "settle it" option, which the brief already offers. An economy that snowballs
  makes rounds dependent, which moves both numbers toward the favourite.
- **Rounds played (estimate).** The expected number of rounds at p = 0.5 is 2.5 for Bo3 and 4.125 for Bo5. With a 45 s cap
  (most close-range rounds end sooner), a 15 s buy and about 5 s for the round-end replay (estimate), that is about 1:05
  a round: about 2:40 for Bo3 and 4:30 for Bo5, under the brief's 5-10 minutes. Short matches suit "one more", as Swiftplay
  suggests, and leave room for a lobby to play Bo5 by default if Bo3 feels too short in the fun test.
- **Round timer.** Every reference sets a cap of at least 1:30, on maps much larger than a house. For a house, a yard or a
  corner I suggest a 45 s cap with a sudden-death squeeze after it (estimate): for example, the lights cut or a siren and
  a shrinking safe area. This stops camping from stalling a duel among friends. Tune it in the fun test.
- **Overtime.** Wingman allows draws. In a 1v1 or 2v2 Bo3 among friends there is no tie unless a round can be drawn, so
  rule that a timeout goes to whoever dealt more damage, or to a sudden-death decider.

### Gaps
- Siege's current prep and action timers, and the current Wingman money cap, could not be confirmed (pages not reachable).
- No documented format for Krunker 1v1 servers, 1v1.LOL or Hunt duels.

## Q2. How do the economies work? What makes buy decisions interesting? Per-match vs per-round money

### Takeaway
CS and Valorant run outcome-driven, persistent economies built for 13-24 rounds. When Riot cut the match to first to 5
(Swiftplay), it replaced that with a fixed, rising credit schedule plus kill rewards. Valve's short Retakes mode drops
money altogether and deals loadout cards by round type. The evidence points to a hybrid for LICKS: one wallet across the
match, so saving is a real decision, filled each round by a fixed stipend that grows, with only small outcome-based
income on top.

### Cited Findings
- **CS2 loss bonus.** $1,400 after one loss, rising $500 a loss to a $3,400 cap (one guide lists 1,400 / 1,900 / 2,400 /
  2,900). Since the 2019 CS:GO update a win steps the bonus down one tier instead of resetting it. A team at the cap that
  wins one round and then loses gets $2,900, not $1,400 — [win.gg](https://win.gg/news/cs-go-patch-changes-economy-bonuses-aug-and-shotgun-costs/);
  [navi.gg](https://navi.gg/en/publications/3844-csgo-update-loss-bonus-limit);
  [switchbladegaming.com](https://www.switchbladegaming.com/cs2/economy-guide/);
  [steamanalyst.com, CS2 economy](https://www.steamanalyst.com/guides/cs2-economy). One glossary says a win resets the
  streak; it conflicts with the others — [eloking.com](https://eloking.com/glossary/csgo/loss-bonus).
- **CS2 kill rewards by weapon class** (one source only, not checked against Valve's config): $300 for rifles, pistols and
  LMGs; $600 for SMGs; $900 for shotguns; $100 for the AWP — [switchbladegaming.com](https://www.switchbladegaming.com/cs2/economy-guide/).
  The design point is that cheap close-range guns pay more per kill, which keeps them a real buy.
- **CS2 prices.** Flashbang $200, Kevlar $650, Kevlar plus helmet $1,000, Desert Eagle $700, Glock-18 $200 —
  [esports.gg](https://esports.gg/guides/counter-strike-2/cs2-economy-guide-best-weapons-when-to-buy-and-more);
  [farmskins](https://farmskins.github.io/posts/QFqJMUJhnZQ5b3So). The AK-47 ($2,700) and Nova prices were not confirmed
  in the results.
- **Valorant.** Each half starts on 800 credits. Kills pay 200 whatever the weapon. A win pays 3,000. A loss pays 1,900,
  2,400 after the second loss and 2,900 after three or more; a win resets it to 1,900. Credits cap at 9,000. One guide
  says a player who survives a lost round gets only 1,000 —
  [Dignitas](https://dignitas.gg/articles/blogs/valorant/14562/a-detailed-valorant-economy-guide);
  [Mobalytics](https://mobalytics.gg/blog/valorant/ultimate-economy-guide/);
  [afkgaming](https://afkgaming.com/esports/guide/swiftplay-game-mode-in-valorant-what-you-need-to-know).
  Sportskeeda frames the streak as increments (+500 / +1,000), which conflicts in form —
  [Sportskeeda](https://www.sportskeeda.com/valorant/how-manage-economy-valorant).
- **Valorant Swiftplay (the short format).** Fixed credits at the start of each round of a half: 800, 2,400, 4,250, 4,250.
  Kills still pay 200 and a plant 300. Two ultimate points at the start of each half. A guide summarises it as "more
  credits each round, making the economy simpler" —
  [afkgaming](https://afkgaming.com/esports/guide/swiftplay-game-mode-in-valorant-what-you-need-to-know);
  [EarlyGame](https://earlygame.com/guides/valorant/valorant-economy-guide-when-to-buy-save).
  Treat the schedule as a guide's report; the official patch notes were not reachable.
- **CS Retakes (fresh loadout each round).** No money: before each round players are dealt loadout cards from a deck set
  by the round type. Round 1 is a pistol round, round 2 an upgraded pistol round, round 3 a light buy, and round 4 on
  full buys. Valve restored it as an official CS2 mode on 22 October 2025 —
  [Valve Developer Community](https://developer.valvesoftware.com/wiki/CS:GO_Game_Modes/Retakes);
  [gamertagmythras.com](https://gamertagmythras.com/blog/counter-strike-2/cs2-retakes-mode-explained).
- **Spike Rush (no economy).** The same random weapon for everyone each round —
  [Riot support](https://support-valorant.riotgames.com/hc/en-us/articles/360049340613-VALORANT-Game-Mode-Spike-Rush).
- **Buckshot Roulette.** Escalation comes from more items each round, not from money —
  [casino.org](https://www.casino.org/blog/how-to-play-buckshot-roulette-rules-items-strategy/).
- **Player guidance on what makes a buy a decision.** Winners usually "buy up". A light buy spends what you can while
  keeping enough to full buy next round. Full buy, light buy and save are the vocabulary —
  [Epic Games Store Valorant guide](https://store.epicgames.com/news/a-valorant-guide-to-optimizing-your-economy).
  This is a community guide; I found no Riot developer post on economy design.

### Inferences
- **Why a CS-style economy does not shrink to Bo3.** The loss bonus needs several rounds to ramp up, and the win reward
  above the loss bonus snowballs. In a 2-3 round match the round 1 loser would face a full-buy opponent with an eco budget,
  and the match would end before the bonus pays back. Riot's own short mode removed outcome-driven income for this reason,
  as far as the schedule shows.
- **Per-match wallet vs per-round budget.**
  - A fresh budget each round (Retakes, Siege-like) is simple and fair, but "save for round 3 or go loud on round 1" stops
    being a decision.
  - A persistent wallet keeps that decision, the one the brief wants and the owner leans toward.
  - The hybrid keeps the decision without the snowball: one wallet that carries over, a guaranteed per-round stipend that
    rises (as Swiftplay's does), small kill rewards, a loss bonus at least as large as the win reward, and a cap.
  - Recommendation: keep the persistent wallet, the brief's default, but make most of the income the fixed stipend rather
    than outcomes.
- **Starting table to test.** These are estimates, in "bucks", with the free pistol worth 0.
  - Start of match: the lobby's budget B, either random from a few presets (BROKE 300, STREET 900, LOADED 2,000) or set by
    the host.
  - Each later round: stipend +40% of B in round 2, +60% of B in round 3 and later (Swiftplay rises 800 → 2,400 → 4,250).
  - Round loser: +25% of B. Round winner: +0 (an inverted win bonus: the comeback lever).
  - Per kill: +10% of B for a pistol kill, +5% for anything else (CS's cheap-gun bonus, scaled down).
  - Leftover cash carries over. Cap: 2.5 × B.
  - In a Bo3 at STREET (B = 900) both sides can buy a Draco-tier gun by round 2, and the round 1 loser has the larger wallet
    entering round 2.
- **Make the buy cards readable.** Like CS's "full / light / save", the buy menu could show three suggested baskets (SAVE,
  FORCE, FULL) so a new friend makes a sensible choice in under 15 s.

### Gaps
- No primary Valve or Riot designer statement on economy philosophy was found or opened. A GDC talk on CS or Valorant
  economy design was not located in these searches.
- The kill reward table and AK price are single-source or unconfirmed.

## Q3. Comeback mechanics and snowball control in 2-5 round matches

### Takeaway
Design sources agree that positive feedback loops end games early and negative loops lengthen them. Good comebacks come
from opportunity rather than handouts, and blunt rubber bands (Mario Kart's blue shell) devalue good play. For Bo3 the
cheapest lever is the economy: give the round loser the better wallet and let a round winner carry no material advantage
beyond their gear surviving.

### Cited Findings
- Positive loops destabilise a game ("one player gets further and further ahead"); negative loops pull players toward the
  middle and make the game take longer — [Chemeketa course reader, feedback loops](https://computerscience.chemeketa.edu/cis125greader/MechanicsDynamics/FeedbackLoops.html).
- A losing player should keep a realistic, if small, path to victory at every point —
  [Envato Tuts+, the snowball effect](https://code.tutsplus.com/the-snowball-effect-and-how-to-avoid-it-in-game-design--cms-21892a).
- Comebacks through opportunity and skill preserve the value of good play; rubber bands done wrong make good play
  meaningless — [Game Developer, comebacks and marginal advantages](https://gamedeveloper.com/design/gameflow-some-pseudomathematics-about-comebacks-marginal-advantages-and-increasing-entropy-in-competitive-games);
  [Law of Game Design, rubber bands](https://lawofgamedesign.com/tag/mario-kart/).
- CS softened its own snowball in 2019: a win now steps the loss bonus down one tier rather than resetting it —
  [win.gg](https://win.gg/news/cs-go-patch-changes-economy-bonuses-aug-and-shotgun-costs/).
- **Churn evidence.** A 2024 study of about six million matches in a casual competitive game found that wins and win
  streaks lower churn, that large skill gaps between opponents raise it, and that the effect of loss streaks depends on the
  player's level — [Heliyon 2024, via DOAJ](https://doaj.org/article/2c3b45519be74b72972980c47ee096d9).

### Inferences
- **Comeback tools in order of preference:**
  1. **Economic.** The loser gets a bigger stipend; there is no win bonus.
  2. **Gear doesn't carry automatically.** A survivor keeps their gun, as in CS. A dead player loses what they bought,
     which already costs the loser, so the stipend has to make up for it.
  3. **Opportunity.** The loser picks their spawn side or buys last, seeing the winner's buy (estimate; cheap to build and
     test).
  4. **Optional lobby handicap toggles** for mixed skill: a starting-cash handicap or extra Health for the trailing player.
     The host sets these, never automatically: the friends agree on them, so they don't feel like a blue shell.
- **Keep losses within friend tolerance.** Given the Heliyon finding on skill gaps, the lobby should make it easy to
  rebalance: a cash handicap, swapping 2v2 partners between matches, or giving the weaker player the hired shooter.
- **Avoid** comeback items that only the losing side can buy and that beat skill (blue-shell style), such as a gadget that
  auto-kills.

### Gaps
- No quantitative study of comeback mechanics in round-based shooters with 2-5 rounds was found.

## Q4. Pricing gimmick gear so it is fun but never the only right buy

### Takeaway
In CS a flashbang costs about 7% of a rifle (estimate; AK price unconfirmed) and armour about a quarter to a third, and
Valorant ties kill reward to nothing but the kill. Gear that counters something should cost about what it counters, and
every hard counter should have a cheap counter of its own.

### Cited Findings
- Flashbang $200; Kevlar $650; Kevlar plus helmet $1,000; Desert Eagle $700; Glock $200 —
  [esports.gg](https://esports.gg/guides/counter-strike-2/cs2-economy-guide-best-weapons-when-to-buy-and-more).
- Valorant kill rewards are flat (200) whatever the weapon —
  [Dexerto](https://www.dexerto.com/valorant/ultimate-valorant-economy-guide-how-to-manage-your-creds-1370612);
  [Dignitas](https://dignitas.gg/articles/blogs/valorant/14562/a-detailed-valorant-economy-guide).
- CS pays more per kill for SMGs and shotguns than for rifles (single source) —
  [switchbladegaming.com](https://www.switchbladegaming.com/cs2/economy-guide/).
- Riot's dev posts on balance cover philosophy and data, not buy prices —
  [How we balance VALORANT](https://playvalorant.com/en-us/news/dev/how-we-balance-valorant/).
- Spike Rush's random orbs show a gimmick layer that needs no pricing at all —
  [Riot support](https://support-valorant.riotgames.com/hc/en-us/articles/360049340613-VALORANT-Game-Mode-Spike-Rush).

### Inferences
These are all estimates, as a share of the STREET budget B = 900, to tune in the fun test.

| Item | Price | Counter |
| --- | --- | --- |
| Free pistol | 0 | |
| Better pistol | 15-20% | |
| Glock + switch | 35% (or +15% as an upgrade on the Glock) | |
| Draco | 60-70% | |
| Pump shotgun | 50% | |
| Body armour | 35% | |
| Welder's face shield (stops one headshot, flies off) | 25% | A second shot; a flashbang |
| Flashbang | 10% | Turning away; the face shield doesn't help |
| Night vision | 30% | Your lights shot out are the buyer's edge; a flashbang whites it out (big penalty while worn) |
| Breaching charge | 20% | |
| Hired shooter (2v2 empty slot only) | 50-100% by skill | |

- Rule of thumb: an item that negates something costs about what that thing costs. The face shield negates one headshot,
  so it costs about a helmet's share of a rifle (CS: helmet $350 over Kevlar, roughly 13% of an AK).
- Cap each team at one of any "map-changing" item per round, such as night vision or a breach.
- **Random gimmick round** option: as in Spike Rush, the lobby can add a free random gimmick to each player each round,
  so gimmicks show up without anyone being forced to buy them.

### Gaps
- No designer source on pricing counter-gear was found; the shares above are reasoning, not evidence.

## Q5. Round and match lengths that keep friends rematching

### Takeaway
Riot made its short ~15-minute mode permanent because players kept choosing it. Wins and fair matches lower churn, and
large skill gaps raise it. A 3-5 minute match with an instant REMATCH inside the same lobby is the target (estimate).

### Cited Findings
- Swiftplay: about 15 minutes, made permanent because of demand —
  [GosuGamers](https://www.gosugamers.net/valorant/news/65083-riot-games-is-making-swiftplay-a-permanent-valorant-game-mode);
  [Upcomer](https://upcomer.com/swiftplay-to-become-a-permanent-game-mode-in-valorant).
- TechRadar argued every multiplayer shooter needs a "taster" mode like Swiftplay —
  [TechRadar](https://techradar.com/news/every-multiplayer-shooter-needs-a-taster-option-like-valorants-new-swiftplay-mode).
- Wins and streaks lower churn; large skill differences raise it —
  [Heliyon 2024](https://doaj.org/article/2c3b45519be74b72972980c47ee096d9).
- A study of a casual online game ties the probability of quitting to performance relative to the player's own previous
  games (abstract only) — [arXiv 1703.04696](https://arxiv.org/abs/1703.04696).
- Achievement and social activity both matter for retention, and their weight varies by player level —
  [arXiv 1702.08005](https://arxiv.org/pdf/1702.08005).

### Inferences
- Keep a match at 3-5 minutes (Bo3 with 45 s rounds) so that a "rematch" costs less than an argument about who won.
- Make the round-end beat short: the tape replay of the winning kill should take at most 5 s and be skippable by the
  winner's opponent (estimate).
- The lobby should land on a results screen with REMATCH (same settings), RUN IT BACK BIGGER (budget up one tier) and
  SWITCH ARENA, each one press, which is the lobby continuity the brief decides on.
- A visible series score across matches in the lobby ("Tay 4 – Dre 3 tonight") gives "one more" a reason beyond the single
  match (estimate; consistent with the social-retention finding).

### Gaps
- No direct experimental evidence on optimal PvP match length for friend groups was found.

## Starting numbers (summary of estimates, for the fun test)
- **Format:** Bo3 by default, Bo5 as an option. 45 s round cap, then a sudden-death squeeze. 15 s buy, skippable when
  everyone is ready. Replay at most 5 s.
- **Budget presets:** BROKE 300, STREET 900, LOADED 2,000, or set by the host.
- **Income:** the round-2 stipend is +40% of B, round 3 and later +60% of B. Loser +25% of B, winner +0. Pistol kill +10%
  of B, other kills +5% of B. Cap 2.5 × B. Unspent cash carries over.
- **Survivors keep their gear;** the dead lose theirs.
- **Item shares of B:** see the table in Q4.
- **To test:** with the economy off (a fresh B each round) against on, does the round 1 loser win round 2 at close to 50%?
  If the round 1 winner takes round 2 more than 65% of the time (estimate threshold), raise the loser's stipend.
