# LICKS: how we work (PROPOSED, 2026-12-17)

Light guidance, not locks. Change any of it when it stops helping. Moves to the LICKS repo with the rest.

## Sessions
- **One planning session** (the owner's sounding board): decisions, the brief, starting and closing the others. It does not
  build.
- **Build sessions, one lane each:** a lane owns its own folders, works on its own branch, and never edits another lane's files.
  Title `LICKS: <lane>` and tag `licks`, so they're easy to find.
- **Each build session's prompt points at files, not retyped context:** the brief, the doc for its lane, the folders it owns,
  what "done" means, and how to report.
- **Done means pushed, checked, and one short message to the planning session** (what changed, where, what's open). The planner
  merges, updates the brief, and archives the session.
- **Research sessions** write a report to `reports/` and report back in five lines; archived once read.

## Context
- **CLAUDE.md is one page:** what LICKS is, how to run and check it, where things live, the five principles. Nothing else.
- **The brief holds decisions;** any of them can change, and none are marked LOCKED.
- **A lessons file** (`docs/LESSONS.md`): one line per thing that bit a session, so the next doesn't repeat it. Kept short:
  merged or deleted when it stops being true.
- **Docs describe what is, not its history.** History lives in git.

## Research loops
- **Quick questions:** a research session here (Claude deep research), a report back the same day.
- **Big questions:** a prompt written here (`docs/research/`), run by the owner in Gemini Deep Research; its report goes
  in `reports/`, the planner compares it with the plan and brings the owner the calls.
- **Every research ends in a decision** recorded in the brief, or it wasn't worth running.

## Taking in knowledge
- References (games, clips, screenshots, PS2/PSX examples) go in `docs/refs/` with a line each on what to take from it.
- The owner's playtest notes go straight to the planner, which turns them into lane tasks.

## Checks
- **Headless sim tests** (no browser, seconds): damage, cover, the economy, bot decisions, the round's rules.
- **One browser smoke test:** it boots, you can walk and shoot.
- **One performance budget run** on a weak-laptop profile.
- The whole set under a minute. A check is added when a rule is built, not before.

## Looks later
The PS2/PSX look stays (low-res picture, per-vertex light, CRT), but shadows, lighting and effects wait until the gameplay is
fun. Until then: flat, readable, fast.
