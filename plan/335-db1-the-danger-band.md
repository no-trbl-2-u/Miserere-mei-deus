# 335 — The danger band: arrive at the Saint at level 8 to 10, and win about seven times in ten

> Chapter 1 pays out less experience so a full run reaches the Saint Beneath at level 8 to 10, and the Saint is tuned until bots that reach it win about 70% of the time.

## Why

### Sources

- **T's calls, 2026-12-24** (attended session on the "Chapter 1 gap map" of 2026-12-23, gap 3):
  - **Arrival level:** measure where the experience comes from, then cut Chapter 1's payouts until bots arrive at level 8 to 10.
  - **Danger:** tune the Saint Beneath so the full-run bots that reach it win about 70%. T plays it before merging.
- **Candidate promoted:** "Chapter 1 is too easy" (`plan/CANDIDATES.md`, 2026-11-14).
- **T's standing want:** the comment on `BW_DOOR_LEVEL` (`World/MapEvents/content.ts`) says the player should be level 8 to 10 on arrival.
- **Decisions:** D57 (a measurement is briefing, never a gate); D58 (engine constants move only inside a ratified phase: this spec is that phase); D119 (a rules change is merged only by T).

### What is measured (truth sources, named by stamp)

- `docs/reports/sim/latest.md` (7be1e2d4, 2026-12-23, 5 runs per persona): 20 of 20 runs clear Chapter 1; mean level on arrival at the boss 13.8 to 16.6, range 11 to 19.
- `docs/reports/measured/latest.md` (e1cca02, 2026-12-24, 300 runs, seed 1): a level 8 player beats the Saint Beneath at level 8 in 92% to 100% of fights, by deck.
- Not measured: how often a full-run bot that reaches the Saint wins, and which sources the experience comes from.

### What exists (read in code, 2026-12-24, at d20315b)

- **The level curve:** `EXPERIENCE_BASE = 70`, growth 1.1 per level to level 20 (`Game/game-mechanics.constants.ts`, `Character/experience.ts`).
- **Where experience is paid:** fights by difficulty (`Enemy/index.ts`, `DEFAULT_XP_BY_DIFFICULTY`; `World/encounter-tier.ts`; `World/encounter.ts`), questline steps (`World/breakwater-chapter.questline.ts`, `STEP_XP`), map events (`World/MapEvents/content.ts`), fight grants (`Game/combat-grants.ts`).
- **The boss door** asks for level 8 (`BW_DOOR_LEVEL`). An open critique row notes the door is free at the levels bots arrive with.
- **The sim:** `scripts/sim-run.mjs` plays whole runs with four personas; `scripts/sim-report.mjs` (`npm run sim:report`) writes the report. `Game/act1-progression.test.ts` pins progression numbers.

## Design

### Measure first (335.1)

- The sim report gains two tables: **experience by source** for Chapter 1 (fights by difficulty, questline steps, events, grants; mean per run and share), and **the Saint Beneath** (runs that reached it, wins, win rate, per persona and overall).
- Run at 50 runs per persona (200 runs), with seed offsets that do not overlap between personas.
- Report only. No constant moves in this chunk.

### Cut the payouts (335.2)

- Target: over 200 full runs, the mean arrival level per persona is between 8 and 10, and at least 80% of runs that reach the boss arrive at level 8, 9 or 10.
- Levers, in this order, smallest change that reaches the target: Chapter 1's questline step payouts and event payouts first (they are Chapter 1's own), then Chapter 1's fight payouts by difficulty. The level curve itself and other chapters' payouts are not touched.
- The door stays at level 8. A run that arrives below 8 must have a way to reach it: the report shows how many runs arrived under the door and how they got in.
- The cut's numbers come from 335.1's table and are written in the PR with the before and after report.
- `act1-progression.test.ts` and any pinned level in fixtures move with it. No save field changes.

### Tune the Saint (335.3)

- Target: among full runs that reach the Saint, the overall win rate is 65% to 75% over at least 200 runs, and no persona is under 50% or over 90%.
- Levers: the Saint Beneath's own numbers only (VITAE, the weight and size of its moves, its level), in `Enemy/enemy.library.ts` and its move data. No card, relic or player rule changes.
- The measured report's level 8 against level 8 row is re-run and quoted beside it.
- **T plays it before merging**: the PR links the boss fixture, and `/combat-playtest` records T's verdict (winnable, dangerous).

### Later chapters (335.4)

- After the cut, re-run the sim through the later chapters and report each chapter lord's arrival level and win rate before and after. Measurement only; a chapter left too hard or too easy becomes a candidate.

### Decisions made upfront (do not ask)

- "About 70%" is built as 65% to 75% over at least 200 runs.
- "Bots" are the four full-run sim personas with the real character deck and the rewards they pick, not the preset test decks.
- The bands are targets for these chunks, not CI gates (D57).

## Acceptance

- **A1** The sim report shows Chapter 1's experience by source and the Saint Beneath's reached and won counts, from at least 200 runs.
- **A2** After 335.2, mean arrival level per persona is 8 to 10 and at least 80% of arrivals are level 8, 9 or 10, over at least 200 runs; the report is committed.
- **A3** No run is locked out by the door: every run that finishes the chapter's other work can enter.
- **A4** After 335.3, full-run bots that reach the Saint win 65% to 75% overall, each persona between 50% and 90%, over at least 200 runs; the report is committed.
- **A5** T's played verdict on the Saint is recorded in the combat-playtest report before the merge.
- **A6** A report shows each later chapter lord's arrival level and win rate before and after the cut.

## Open questions

Calls T left open, each with the default this spec builds. Merging the plot PR accepts them.

1. `[T to confirm #1]` How wide "about 70%" is. **Default:** 65% to 75% over at least 200 runs.

## Chunks

Measure: 6 open · 0 closed · next A7

- [ ] **335.1** Report where Chapter 1's experience comes from and how often bots beat the Saint · S · closes A1 · needs — · alias: DB1a
  - Owns: `scripts/sim-report.mjs`, `scripts/sim-run.mjs` (what a run records), their tests, `docs/reports/sim/`.
  - Read footguns `sim-seed-overlap`, `two-run-end-state` and `sync-test-starves-vitest` first.
- [ ] **335.2** Cut Chapter 1's experience until a run arrives at level 8 to 10 · M · closes A2, A3 · needs 335.1, 332.1 · alias: DB1b
  - Owns: `World/breakwater-chapter.questline.ts` (`STEP_XP`), `World/MapEvents/content.ts` (event payouts), `Enemy/index.ts`, `World/encounter-tier.ts`, `World/encounter.ts`, `Game/combat-grants.ts`, `Game/act1-progression.test.ts`, `docs/reports/sim/`, `docs/game-model.md`.
  - Rules change: label `review:rules-change`; T merges. Run the mobile gate (cross-package checklist).
  - Needs 332.1 only because both edit `World/MapEvents/content.ts`.
- [ ] **335.3** Tune the Saint Beneath to about 70% for bots that reach it · M · closes A4, A5 · needs 335.2 · alias: DB1c
  - Owns: `Enemy/enemy.library.ts` (the Saint's entry and moves), its tests, `docs/reports/sim/`, `docs/reports/measured/`, `docs/game-model.md`.
  - Rules change: label `review:rules-change`; T merges after playing it (`/combat-playtest`).
- [ ] **335.4** Report the later chapters' lords after the cut · S · closes A6 · needs 335.2 · alias: DB1d
  - Owns: `docs/reports/sim/` (one dated report). No source change.
