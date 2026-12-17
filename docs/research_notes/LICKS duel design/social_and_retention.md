# LICKS: the social layer, the friend-lobby loop and keeping players when friends are offline

Research note, 2026-12-17. **Method caveat:** in this session WebFetch could not reach any of the press hosts it tried
(gamesradar.com, gamedeveloper.com, player.one, newsletter.gamediscover.co, gamedevreports.substack.com: DNS refused by
the session's network allowlist). Every finding below therefore comes from search-engine result summaries of the cited
pages, not from reading each page in full. Treat exact figures as "as reported in the search summary", and re-open the
pages before quoting them in a published report. Points from general knowledge that I could not source this session are
kept out of Cited Findings and listed as Inferences or Gaps.

## 1. Friend-lobby browser games that spread by link: what makes invite-and-rematch work, and how sticky is it?

### Takeaway
Link-and-room-code party games sustain large, steady traffic (skribbl.io about 6.7-7.2M visits a month in mid-2025, per
Semrush), and browser shooters reach very large lifetime audiences (Krunker 200M+ lifetime players and about 3M MAU; Shell
Shockers 200M+ lifetime players). I found no published retention or session-length data for any of them. The loop's
stickiness is visible only as stable traffic years after launch.

### Cited Findings
- skribbl.io: about 6.7M visits in August 2025, down from 6.83M in July and 7.21M in June. Its audience also visits gartic.io,
  drawasaurus.org and sketchful.io, so players move between near-identical link games. — [Semrush: skribbl.io](https://sv.semrush.com/website/skribbl.io/overview)
- gartic.io: visits rose from 1.88M in September to 2.52M in October and 2.68M in November 2025. — [Semrush: gartic.io](https://semrush.com/website/gartic.io/overview)
- Streams Charts lists about 127.5K live viewers for Gartic Phone and 45.4K for skribbl.io, but both pages are marked "DEMO
  FAKE DATA". Do not use these numbers. — [Streams Charts: Gartic Phone](https://streamscharts.com/games/gartic-phone); [Streams Charts: skribbl.io](https://streamscharts.com/games/skribblio)
- Know Your Meme has an explainer on why streamers took to Gartic Phone (not opened). — [Know Your Meme](https://knowyourmeme.com/editorials/what-is-gartic-phone-and-why-do-streamers-love-it-the-multiplayer-drawing-game-explained)
- Krunker.io: FRVR bought it on 12 May 2022 for an undisclosed sum. Over 200 million unique players since launch; a later FRVR
  release cites about 3 million monthly active players. It has a player marketplace where thousands of skins and items are
  unlocked, sold and traded. — [Game Developer: FRVR acquires Krunker.io](https://www.gamedeveloper.com/press-release/frvr-acquires-popular-free-to-play-shooter-krunkerio); [GamesBeat](https://gamesbeat.com/frvr-acquires-free-to-play-shooter-krunker-io)
- FRVR added k-ID age verification and parental controls to Krunker, presented as a child-safety standard for web games. This
  shows a browser shooter with a young audience is now expected to handle age assurance. — [Game Developer: FRVR integrates k-ID into Krunker](https://www.gamedeveloper.com/press-release/frvr-integrates-k-id-into-krunker-setting-a-new-standard-for-child-safety-in-web-gaming)
- Shell Shockers: almost 40M players by mid-2019 and more than 200M lifetime players by July 2025; over 35M plays on
  CrazyGames' portals alone by August 2021. — [Wikipedia: Shell Shockers](https://en.wikipedia.org/wiki/Shell_Shockers); [European Gaming](https://europeangaming.eu/portal/latest-news/2021/08/20/98169/shell-shockers-passes-35-million-game-plays-on-crazygames-web-portals/)
- Buckshot Roulette, a small PvP-friendly hit, added a public lobby search to its multiplayer later on. Its friend lobbies alone
  were not enough to fill matches. — [Game*Spark](https://www.gamespark.jp/article/2024/12/11/147662.html)

### Inferences
- The traffic is spread across many clones (skribbl, gartic, drawasaurus, sketchful). That points to a low-friction format that
  players treat as interchangeable. The format holds, not one brand. LICKS must give the link-lobby a reason to be *this* game
  (gun feel, the tape, masks), or the "send a link" habit will go elsewhere.
- The browser hits that lasted (Krunker, Shell Shockers) all also had **public** play and portal distribution (CrazyGames).
  Private-lobby-only is a smaller funnel than these comparables. The "1v1 me" lobby is the core, but a discovery route is
  needed somewhere (a portal listing, a public quick-duel queue later, or clips).
- Design choices that make the room-code loop work in these games, from how they are built (not from a cited study): the host
  owns settings, the next round starts from the same room with one press, nobody re-enters a code, and a new friend can join
  between rounds. This matches the brief's "the lobby stays together across matches" decision.

### Gaps
- No session-length, D1/D7 retention or rematch-rate data found for skribbl.io, Gartic Phone, Jackbox, Codenames Online, 1v1.LOL
  or Krunker private lobbies. None of these developers appear to publish it.
- Nothing found on 1v1.LOL's player numbers or its build-fight loop.
- Jackbox room-code usage data was not found.

## 2. Trash talk, emotes and quick chat in friend PvP; proximity voice in browsers

### Takeaway
Big PvP games keep their preset taunts and quick chat but always let a player turn them off. Supercell first refused to let
players mute Clash Royale's emotes, then reversed and added a mute in September 2016. Rocket League lets players turn Quick
Chat off and penalises abusers by throttling their Quick Chat. Proximity voice in a browser is practical over WebRTC into Web
Audio's PannerNode, and an open-source browser game already ships it peer to peer with a host-authoritative model.

### Cited Findings
- Supercell's original position on Clash Royale emotes: "Adding an option to mute, or delete, emotes is a highly requested
  change. However, we have no plans to implement this feature, and we want to explain why." (quoted secondhand). — [player.one (via search summary)](https://www.player.one/hate-clash-royale-emotes-tough-luck-says-supercell-taunts-are-here-stay-540674); [TouchArcade, June 2016](https://toucharcade.com/2016/06/14/supercell-doubles-down-on-never-muting-emotes-in-clash-royale)
- In the September 2016 update Supercell reversed and added a per-battle emote mute. — [TouchArcade, Sept 2016](https://toucharcade.com/2016/09/19/clash-royale-update-adds-emote-mutenew-tournaments-cards-and-more/); [Pocket Gamer](https://www.pocketgamer.com/clash-royale/supercell-has-pulled-an-about-turn-and-added-a-mute-emotes-option-in-clash-royal)
- The current mute: in battle, tap the Emote icon, then the Mute icon; tap again to un-mute. Support pages don't say whether the
  mute carries over to the next battle. — [Supercell support: Emotes](https://support.clashroyale.com/hc/en-us/articles/49484905071643-Emotes)
- Rocket League: Settings > Chat sets match and party text chat (down to "Nobody") and turns Quick Chat on or off, and each
  Quick Chat button's line can be changed. — [Epic help: protect yourself from online interactions](https://www.epicgames.com/help/rocket-league-c-202300000001622/a202300000016831); [Epic help: Quick Chat settings](https://www.epicgames.com/help/c-37599050/c-32343914/quick-chat-rocket-league-a15335210)
- Psyonix's 2018 Chat Ban system: chat-banned players can still use Quick Chat, but only once every five seconds. — [Rocket League: Tournaments update, chat ban details](https://www.rocketleague.com/news/tournaments-update-chat-ban-system-details?lang=it); [PC Gamer](https://pcgamer.com/rocket-league-is-getting-chat-bans-in-next-months-tournaments-update)
- Players in a Steam thread say they turn Quick Chat off because sarcastic "What a save!" spam is used to taunt; another
  commenter argues it is harmless. Anecdotal. — [Steam community thread](https://steamcommunity.com/app/252950/discussions/0/600767526707726040)
- Lethal Company's proximity chat: voice only reaches nearby players or players linked by walkie-talkie; text chat follows the
  same rule; a voice echoes for the room the speaker stands in. Coverage credits the proximity chat and the horror moments as
  easy to clip and share. — [Wikipedia: Lethal Company](https://en.wikipedia.org/wiki/Lethal_Company); [Dot Esports](https://dotesports.com/indies/news/best-horror-scary-games-proximity-chat)
- Browser spatial voice: Web Audio's PannerNode places a source relative to the listener (MDN), and remote WebRTC streams can be
  piped into a Web Audio context (Smus). — [MDN: Web audio spatialization basics](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Web_audio_spatialization_basics); [Boris Smus: copresence in WebVR](https://smus.com/copresence-webvr/)
- Birdtown (open source) combines WebRTC / PeerJS peer-to-peer netcode, one client acting as host and authority, with
  WebRTC proximity voice through HTML5 spatial audio nodes: the exact stack LICKS plans. — [GitHub: bchoi12/birdtown](https://github.com/bchoi12/birdtown)
- LiveKit's spatial-audio tutorial does the same with an SFU (media server) in place of a pure mesh. — [LiveKit tutorial](https://livekit.com/blog/tutorial-using-webrtc-react-webaudio-to-create-spatial-audio)

### Inferences
- **Mute is cheap insurance, not a betrayal of the trash-talk design.** Supercell's reversal is the clearest case: the studio
  that argued hardest for unmutable taunts added a mute. In friend lobbies toxicity risk is lower, but a 2v2 can include a
  friend-of-a-friend, so give per-player mute (voice, quick chat, emotes apart) in the scoreboard.
- **Preset lines carry tone.** The Rocket League pattern: preset lines are themselves the joke ("What a save!" used
  sarcastically). For LICKS, writing the quick-chat lines in the goofy-burglar voice ("NICE MASK", "WHO TAUGHT YOU TO HOLD
  THAT", "RUN IT BACK") gives trash talk that is funny by construction and cannot contain slurs. It also works for players with
  no mic and is subtitle-able, matching the driver-quip system already built.
- **Put taunts where they don't cost the victim time.** Emotes and taunts between rounds (the brief's plan) and over the
  round-win tape, not mid-fight, keeps them a punchline rather than a griefing tool. Rate-limit spam the way Psyonix does
  (a cooldown per line).
- **Voice: 2v2 = at most 3 peer streams per client.** A full mesh is fine at this size; no SFU needed. The game's existing
  positional voice chain (crewVoice.js: HRTF panner, distance shelves, reverb) can take the remote MediaStream as a source.
  Proximity voice matters less in a 30-second close-range duel than in Lethal Company's exploration; offer team voice as well
  as proximity, and let the *enemy* hear you only within range (the funny part).
- **Moderation in private lobbies:** with no matchmaking with strangers, the platform-level need is mostly mute, block, a host
  kick, and age handling. Krunker's k-ID integration suggests a game marketed to Roblox-age players will be expected to gate
  open voice by age.

### Gaps
- No primary source opened on CoD/Halo teabagging culture, Hunt: Showdown or Valorant voice-comms design, or on how friend
  groups self-moderate. Valorant's and Riot's voice-evaluation programs exist but were not researched this session.
- No published study found on whether quick chat reduces or increases toxicity versus open chat.
- WebRTC mesh bandwidth and NAT/TURN failure rates for voice were not measured; TURN costs belong to the netcode research.

## 3. Kill replays and clip export as spread drivers

### Takeaway
The friendslop hits that spread fastest made their own clips: Content Warning's whole loop is filming friends with an
in-game camera for a fake video site, and Lethal Company's proximity-voice moments were described as easy to clip. Medal.tv
argues friend-to-friend clip sharing is now the strongest discovery engine, but its data is self-reported. I found no
controlled evidence that a built-in replay export by itself drives sales.

### Cited Findings
- Content Warning (Landfall): launched 1 April 2024, free on Steam for 24 hours, then $8; over 6.2M owners and over 200K
  concurrent players in that first day (developer's own post), the game being about filming friends for "SpookTube". It was
  reported to be mostly developed in a single month. — [GameSpot](https://www.gamespot.com/articles/horror-co-op-game-content-warning-is-a-suprise-hit-thanks-to-free-to-keep-promotion/1100-6522318/); [GamesRadar (via search summary)](https://gamesradar.com/a-24-hour-free-giveaway-sent-steams-new-viral-co-op-mega-hit-to-the-moon-with-62-million-owners-after-its-first-day); [Yahoo/PC Gamer syndication: "mostly developed in a single month"](https://www.yahoo.com/tech/mega-viral-co-op-horror-205435610.html)
- Lethal Company's popularity "has been attributed to social media"; press called its proximity chat and horror moments easy to
  clip and share. — [Wikipedia: Lethal Company](https://en.wikipedia.org/wiki/Lethal_Company); [inkl: viral clip piece](https://inkl.com/news/this-viral-lethal-company-clip-perfectly-illustrates-why-this-pc-game-is-blowing-up-right-now)
- Medal executives at GamesBeat Summit 2026 argued friend-to-friend clip sharing, not storefront algorithms or paid
  acquisition, may be the strongest discovery engine; Medal says players make millions of clips a week and its auto-clipping
  catches moments without the player recording. Self-reported; a case study claims a 300% rise in concurrent users for one
  game. — [Medal blog: GamesBeat](https://blog.medal.tv/posts/gamesbeat-medal); [GamesBeat Next 2026 session](https://gamesbeat.com/?p=339215); [Medal: grow](https://medal.tv/grow)
- Fortnite's replay system was pitched to video creators as well as players (studying, sharing, framing shots); early creator
  work made with it was covered by press. — [PC Gamer: Fortnite is getting a replay system](https://pcgamer.com/fortnite-is-getting-a-replay-system); [PC Gamer: nature documentary](https://pcgamer.com/this-fortnite-nature-documentary-uses-the-games-new-replay-system-to-great-effect); [Epic docs: replays](https://dev.epicgames.com/documentation/en-us/fortnite-creative/replays-feature-in-fortnite-creative)

### Inferences
- **The clips that spread are of people, not of shots.** Content Warning's camera and Lethal Company's voice are both about
  friends reacting. A LICKS round-win tape should record the *audio* of the lobby (quick-chat lines, emote, and, with consent,
  voice) along with the kill, and the caption system already planned ("captions on the tape") is the shareable layer.
- **Export must be one press and the right format.** For TikTok/Shorts that means a vertical or croppable, sub-15 s clip with
  the game's name burned in (the camcorder overlay can carry a "LICKS" timestamp-style watermark that reads as in-fiction).
  In a browser, MediaRecorder on the canvas plus a WebAudio destination stream can produce a WebM without a server (general
  knowledge; not sourced this session).
- Fortnite and Rocket League replays target the player who wants to study or edit. For LICKS the auto-made 6-10 s tape is the
  product; a full replay editor is not needed.

### Gaps
- No primary data found linking a built-in clip export to install growth for any specific game (Rocket League goal replays,
  Fortnite replays). Medal's figures are vendor marketing.
- No source confirmed TikTok specifically as Lethal Company's driver; the Wikipedia summary says "social media" only.

## 4. PvP games that died for lack of players vs those kept alive by solo/bot/PvE modes; what bots need

### Takeaway
Online-only PvP with no offline value can collapse completely: LawBreakers peaked at about 3K players at launch and hit zero
on PC before its servers closed in September 2018; Battleborn's shutdown removed even its single-player. Brawlhalla, a long-
lived small-team PvP game, ships configurable bots (difficulty up to "Extreme" and "Chosen", handicaps, map pick) for practice
and offline play. For LICKS the lesson is to make bot duels and raids work fully without anyone else online.

### Cited Findings
- LawBreakers: about 3K concurrent at launch against Battleborn's 12K; reported at zero active players on PC in 2018; servers shut
  down in September 2018, about four months after Boss Key closed. — [Gamepressure](https://www.gamepressure.com/editorials/8-online-games-that-lost-players-in-an-instant/lawbreakers/z93a5); [MP1st](https://mp1st.com/news/lawbreakers-player-count-finally-dropped-to-zero-on-pc); [Massively OP](https://massivelyop.com/?p=185967)
- Battleborn: servers shut on 31 January 2021; owners lost access to online *and* single-player modes. — [PC Gamer](https://www.pcgamer.com/battleborn-servers-shut-down-for-good); [Gamepressure newsroom](https://www.gamepressure.com/newsroom/battleborn-servers-shut-down-not-even-single-player-remains/z22c7f)
- Brawlhalla's bot matches: pick Legends, difficulty and optional handicaps for bots, then a map; patch 4.04 raised bot
  difficulty to Extreme and Chosen in custom lobbies "for advanced practice in offline play". A 2026 guide claims an internet
  connection is still needed beyond Training mode, which conflicts with the official notes. — [Brawlhalla: bot matches and bubble tag](https://www.brawlhalla.com/news/bot-matches-and-bubble-tag); [Brawlhalla patch 4.04](https://www.brawlhalla.com/news/new-cosmetic-items-and-advanced-ai-patch-4-04/); [cyberpost (conflicting)](https://cyberpost.co/?p=190170)
- Players of Battlefield 6 and 2042 keep asking EA for local bot / offline modes on the official forums, showing demand for bot
  play even in big PvP games. — [EA forums: BF6 bots](https://forums.ea.com/discussions/battlefield-6-general-discussion-en/local-mode-against-botsai-in-battlefield-6/12501058); [EA forums: BF2042](https://forums.ea.com/discussions/battlefield-2042-general-discussion-en/its-confirmed-that-bots-are-not-coming-for-offline-modes/6821115/replies/6821132)

### Inferences
- LICKS's failure mode is different from LawBreakers': private lobbies never need a population to *match*. The risk is the
  individual player opening the game when their friend is offline and finding nothing. Bot duels and raids answer that; they
  should be reachable from the title in one press (no lobby needed).
- **Bots worth playing**, drawing on Brawlhalla's settings and the repo's existing skill bots (novice / regular / veteran with
  reaction, aim error, head share): named skill tiers, a handicap toggle (bot HP or player HP), and bots that *use the
  economy* (save rounds, force-buys) so a bot match tests the same decisions as a friend match. Bots that play the buy phase
  badly make the economy pointless solo.
- **Filling a 2v2 slot:** keep it fair by mirroring (if one side has a bot, offer a bot of the same tier to the other side, or
  give the bot-side a price discount on the hire, the brief's "buy a hired shooter"). The hire should be visibly worse than a
  good human, never better, or a duo will prefer bots.
- Bot opponents must not be readable as bots through perfect aim: the repo's skill bots already model aim error and
  reaction time, which is the right basis.

### Gaps
- Titanfall 1/2 player-count history, Hunt: Showdown's solo play and Rocket League's offline bot use returned nothing this
  session. Their usual narratives (Titanfall's population split; Hunt's PvPvE AI as filler) are not sourced here.
- No data found on what share of a PvP game's playtime is bot or offline play.

## 5. "Friendslop" hits 2022-2026: mechanic, team size, dev time, player numbers

### Takeaway
Friendslop was the defining Steam trend of 2025: R.E.P.O. and PEAK were the top two new releases by copies sold on Steam in
2025 (GameDiscoverCo), R.E.P.O. passed 20M copies in 2026, PEAK about 15M, Schedule I about 9M. Each is a cheap game built
around a social, clip-making mechanic (proximity voice, physics fumbling, filming friends) and most were made by tiny teams in
short times. Only Buckshot Roulette among them is a duel, and it found 8M sales before multiplayer mattered much.

### Cited Findings
- 2025 Steam: GameDiscoverCo's data (1 Jan to mid-December 2025) ranks R.E.P.O., PEAK and Battlefield 6 top three by copies
  sold; GameDiscoverCo called friendslop "one of the most notable trends of the year". — [Kotaku](https://kotaku.com/steam-top-selling-2025-friendslop-rpgs-sales-2000654157); [GameDiscoverCo via gamedevreports](https://gamedevreports.substack.com/p/gamediscoverco-most-successful-new)
- AppMagic's 2025 estimates: R.E.P.O. 18.5M copies, PEAK 15.4M, Schedule I 9.1M, RV There Yet? 5.7M (estimates). — [AppMagic blog](https://appmagic.rocks/blog/friendslop-steam-games-2025); [AppMagic: friendslop retention (gamedevreports)](https://gamedevreports.substack.com/p/appmagic-friendslop-games-in-2025)
- R.E.P.O. broke 20M copies sold in 2026. — [Gamereactor](https://www.gamereactor.eu/arc-raiders-friendslop-games-continue-to-sell-huge-numbers-in-2026-1670383/)
- A Japanese report citing Newzoo: a typical friendslop title earns about 60% of its lifetime sales in its first three months;
  58% of PEAK's Steam players had also played R.E.P.O. (as of August 2026). — [Automaton](https://automaton-media.com/articles/newsjp/20261207-483141/)
- PEAK sold 3.7M units in August 2025 alone (GameDiscoverCo data). PEAK came out of a bet between Landfall (Content Warning)
  and Aggro Crab (Another Crab's Treasure), and the collaboration outsold both studios' games combined. — [Notebookcheck](https://www.notebookcheck.net/Viral-indie-hit-game-Peaks-in-August-tops-Steam-sales-charts-with-massive-margin.1114932.0.html); [GamesRadar (search summary)](https://www.gamesradar.com/games/co-op/whoever-sells-more-copies-pays-for-the-others-therapy-peak-came-about-after-a-bet-between-content-warning-and-another-crabs-treasure-leads-and-ironically-the-friendslop-collab-that-followed-sold-more-than-both-games-combined/); [GameDiscoverCo: how PEAK sold 4.5M copies](https://newsletter.gamediscover.co/p/how-peak-sold-45m-copies-in-less)
- Lethal Company: solo developer Zeekerss; early access 23 October 2023; Push To Talk's estimate (Boxleiter method) of over 10M
  copies and about $113.9M gross by January 2024. Estimate, not official. — [Game Developer](https://gamedeveloper.com/business/lethal-company-sold-an-estimated-10-million-copies); [Wikipedia: Lethal Company](https://en.wikipedia.org/wiki/Lethal_Company)
- Content Warning: see section 3 (6.2M owners in 24 hours free; mostly made in a month).
- Buckshot Roulette (Mike Klubnika, Critical Reflex): 1M sold by 17 April 2024, 2M by July 2024, 4M by December 2024, 8M by
  23 December 2025; a $3 game; multiplayer was added later with up to 4 players and public lobby search; sales doubled in its
  second year without a subscription deal. — [Statista timeline](https://statista.com/statistics/1546866/buckshot-roulette-global-unit-sales); [KitGuru: 8 million](https://www.kitguru.net/gaming/joao-silva/buckshot-roulette-hits-8-million-sales-console-port-gets-delayed/); [Game*Spark: 2M and 4-player mode](https://www.gamespark.jp/article/2024/07/06/143007.html); [GamesRadar: $3 must-play](https://www.gamesradar.com/the-latest-unexpected-steam-hit-is-a-dollar3-must-play-and-it-may-still-hit-greater-heights-after-nearly-7000-glowing-reviews-as-the-dev-looks-to-add-multiplayer/)

### Inferences
- The shared mechanic is **a moment your friends react to that is easy to clip** (voice in the dark, a physics fumble, a
  filmed scare, a shotgun to your own head). LICKS's equivalents are the round-win tape, the ragdoll flyback and the
  quick-chat trash talk. That favours making the tape and the flyback excellent before adding modes.
- All of these are **co-op or chance**, not skill PvP. Skill duels lose the "everybody's bad, it's funny" leveller that makes
  friendslop work across skill gaps. LICKS's goofy flyback, budgets ("broke pistols only") and handicaps must do that job;
  otherwise the better friend wins every match and the worse one stops accepting links.
- Front-loaded sales (60% in three months) mean these games spread fast and fade; a free browser game with cosmetics has a
  different curve and depends on long retention, which is why the solo modes matter.
- 58% overlap between PEAK and R.E.P.O. players shows the audience is one friend-group crowd hopping between games; a LICKS
  pitch to them should say "the game you play with the same friends".

### Gaps
- R.E.P.O.'s team size and dev time, and Schedule I's, were not confirmed this session (semiwork is widely reported as a very
  small team; not sourced here).
- Peak's dev time (reported as about a month-long jam) is in the unopened GamesRadar / GameDiscoverCo pages; not confirmed.
- No retention data for friendslop games was read (the AppMagic retention piece could not be opened).

## 6. Cosmetic monetisation that fits: masks/outfits in small and browser games; what this audience spends on

### Takeaway
Browser shooters earn mostly from ads, with cosmetics secondary: Shell Shockers' founder put it at roughly 80-90% ads, with
cosmetics bought with "Eggs" earned from kills or bought. Krunker runs a player marketplace for skins. Roblox-age players
spend on avatar status items, often driven by limited-time drops and social pressure; parent guides report $20-50 a month.

### Cited Findings
- Shell Shockers: founder Jason Kapalka says the model is roughly 80-90% ad-driven; most skins and cosmetics are bought with
  Eggs, earned from kills or bought in the shop. — [GameDiscoverCo deep dive (search summary)](https://newsletter.gamediscover.co/p/deep-dive-shell-shockers-multi-million); [Wikipedia: Shell Shockers](https://en.wikipedia.org/wiki/Shell_Shockers)
- Blue Wizard targets the about ten percent of users who pay for game currency (a OneSignal case study; a segment description,
  not a revenue figure). — [OneSignal: Blue Wizard case study](https://onesignal.com/case-studies/blue-wizard-case-study)
- Krunker has a market where players trade thousands of skins and items. — [Game Developer: FRVR acquires Krunker.io](https://www.gamedeveloper.com/press-release/frvr-acquires-popular-free-to-play-shooter-krunkerio)
- Roblox: Common Sense Media says Roblox encourages Robux spending through limited-time events, exclusive items and social
  pressure; ScreenWise reports many parents spend $20-50 a month on Robux and calls it buying social status (an advocacy
  source). A University of Sydney study (May 2026) calls Roblox "paymium" with spending embedded in play and gambling-like
  mechanics. — [Common Sense Media](https://www.commonsensemedia.org/articles/parents-ultimate-guide-to-roblox); [ScreenWise](https://screenwiseapp.com/guides/roblox-robux-and-real-money-spending); [University of Sydney](https://www.sydney.edu.au/news-opinion/news/2026/05/17/inside-the-pay-to-play-world-of-roblox-targeting-children-.html)
- Roblox has come under scrutiny for real-money-tradable limited collectibles. — [Game Developer](https://www.gamedeveloper.com/game-platforms/roblox-is-being-scrutinized-for-real-money-collectibles-shady-moderation)

### Inferences
- **Masks are the right thing to sell**: the face is what the opponent sees in a close-range duel and on the tape, so the
  cosmetic is seen in exactly the moments that spread. Sell masks directly (no loot boxes; given the scrutiny on Roblox's
  gambling-like mechanics and a young audience, randomised paid items are a reputational and regulatory risk).
- Earn some masks from feats (the brief already plans it): Shell Shockers' kill-earned currency shows the mix of earned and
  bought currency works for a browser shooter.
- If the game is free in the browser, ads (between matches, rewarded) are likely the main revenue as in Shell Shockers;
  cosmetics alone in a private-lobby game with a small audience are an estimate-level bet.
- A player-to-player market like Krunker's is out of scope (fraud, trading moderation, age issues).

### Gaps
- No data found on Da Hood's or other Roblox hood games' spending, or ski-mask item sales specifically.
- No public cosmetic revenue for Krunker or Shell Shockers.
- No ARPPU figures for browser shooters found.
