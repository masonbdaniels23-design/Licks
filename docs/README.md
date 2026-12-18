# Docs

- `LICKS_BRIEF.md` the decisions · `LICKS_GAMEPLAY.md` the full design · `LICKS_BUILD_ORDER.md` the steps · `LICKS_COVER.md`
  colliders and cover materials · `LICKS_WORKFLOW.md` how we work
- `LICKS_GUN.md` the gun as built · `LICKS_BODY.md` the body as built (`body/` its contact sheets)
- `house1/` the map: Synty's demo house as built, how LICKS takes and loads it, and its side-by-side views (`house1/synty/`) · `PERF_BUDGET.md` · `LESSONS.md`
- `research/` research prompts · `reports/` research reports · `research_notes/` their notes

Copied from drill-city on 2026-12-17 (the brief, build order, cover, workflow and research prompts from `claude/licks-planning`;
the gameplay doc and House 1 docs from `claude/licks-direction`; the bodies report from `claude/licks-research-bodies`). Paths
inside them that start `docs/` now start `docs/`. The tracksuit player models (`claude/licks-player-models`:
`docs/models/PLAYER_MODELS.md`) came over at the body step as the owner's Mixamo upload (`assets/incoming/mixamo/`), baked by
`npm run export:body`; the red look's sheet is read from that branch's `tracksuit-red.zip`.
