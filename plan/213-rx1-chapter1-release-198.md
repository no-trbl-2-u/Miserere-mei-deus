# 213 — Chapter 1 ships as v1.9.8: the run proven end to end, three screen fixes, and one version everywhere

> A full Breakwater run, from a new game through the Saint Beneath, the bridge and Chapter Complete, is proven by one test at the engine's front door, so its numbers are true. Three small screen faults a playtest found are fixed. Every package and the app say 1.9.8, and the release is tagged. Chapter 1's unwritten lines and art are not in this spec: they wait for 2.0.0.

## Why

### Sources

- **T, 2026-12-19, in session:** asked for an independent assessment of what is left to release Chapter 1, without reading the plan. Two code audits, a browser playtest (seed 4242) and the gates ran at `60ccc07f7`. T then said: "Plot all the fixes as one spec, open a PR, merge it when green, then heads down that spec using as many parallel agents as you can", and "Once that's done, update all versions to 1.9.8 (and tag and release). We'll wait for v2.0.0 until I get content filled in everywhere."
- **T's answers, same session:** the dev menu stays in the beta and preview builds; the production profile keeps building an APK; Settings keeps STORY MODE as "coming soon" ("STORY MODE will be a difficulty setting"); the `[content]` text, all art, the relic names and icons, the hazard pick and the iOS App Store ID stay out of this spec.
- **D88, D99:** content (text, art, relics, maps, events) is built only from what T wrote or approved, so this spec writes none.
- **Spec 177** (NV1c to NV1g) already plans every `[content]` line; it is linked, not replanned. **146.7** (T picks node plates) owns how map nodes read.

### What exists today (verified 2026-12-19 on `origin/main` at 60ccc07f7)

- **Gates are green.** The mechanics World suite (93 files, 1,539 tests) and `npm run verify -w axiomancer-mobile` (565 suites, 5,599 tests) pass.
- **The chapter wires up.** 42 Breakwater nodes resolve; four quest steps, two gates (`gatesPast`), the boss at `bw-k2`, the step-4 turn-in at `bw-b1` opening `bw-b1` to `bw-b2`, and `bw-b2` travelling into the Charcoal Wood behind `/chapter-complete` (`axiomancer-mobile/app/chapter-complete/index.tsx`, `state/presenters/chapter-complete.engine.ts`).
- **What no test proves.** No single test drives one run from a new game through the boss win, the bridge, the travel and the Chapter Complete summary. The playtest could not settle it by hand: it skipped the boss and jumped nodes with `/dev`, then saw no victory panel, Tolliver still refusing the bridge, and a summary of LEVEL 1, QUEST STEPS 0/4, FIGHTS WON 1. Each may be an artefact of the jumps; none is proven either way.
- **Three real faults.**
  - The loot cache's outcome shows one chip per item, so two of the same potion read as `+ GREATER HEALING POTION` twice (`state/presenters/cache.copy.ts` `cacheOutcomeItemChip`).
  - At `bw-h4` the stakes card names the place, "The wreck" (`World/MapEvents/content.ts:226`), while the board names its puzzle, "CRACKED CLIFF PATH" (`World/Hazard/hazard.content.ts:157`).
  - Tooltips say "hp" where the game says VITAE (`state/presenters/tooltip.engine.ts:74,75,186,275`).
- **Versions disagree.** `axiomancer-mobile/app.json` says 1.0.0, `axiomancer-mobile/package.json` 1.9.0, `axiomancer-mechanics/package.json` 0.37.0, the root and `backend` 0.0.0. The last tag and GitHub release is `v0.8.0` (2026-11-11).
- **Playtest findings that are not faults.**
  - Serjeant Dunmore's repeated "None to pass without the key." is in the approved `bw-k1` scene (`content.ts:656`), so it stays.
  - The flee toast is lower-case by design (`state/actions.ts` `announceFlee`: "the lowercase ritual register"), and retreat is free.
  - `bw-w2` is a fight with a scene before it (spec 178), so its BATTLE label is right.
  - The Breakwater quest row on the Charcoal Wood map followed a `/dev` jump past an unfinished quest.
- **Already closed in code, still open on GitHub:** #337 (launch redirect), #338 (save on exit), #339 (map camera re-fit), #340 (legend count, legend removed), #147 (drag-to-play hint), #468 (pip pass clamp).

## Design

- **One run, one test (A1, A2).** A mechanics e2e at the highest public entry point plays a seeded new game through the Breakwater on the engine's own actions (no `/dev` jump, no skip hook): every quest step, the boss fight won, the step-4 turn-in, the bridge opened, the travel at `bw-b2`. It asserts what a player is owed at each beat: the boss's victory result, the bridge road open after the turn-in and closed before, and the chapter summary's level, quest steps (4/4) and fights won equal to the fights the run fought. The mobile side feeds that run's final state to `selectChapterCompleteSummary` and renders the boss's victory panel from a real (not skipped) boss win. A fault the test finds is fixed in the same chunk.
- **Three screen fixes (A3, A4, A5).**
  - The cache outcome folds identical items into one chip with a count, `+ GREATER HEALING POTION ×2`; one item keeps today's chip.
  - The hazard board's header shows the node's place, the same name as the stakes card, with the puzzle's own title as a smaller line under it. `[T to confirm #1]`
  - Tooltips say VITAE where they said hp, keeping the lexicon's casing.
- **One version (A6, A7).** Every `package.json` in the repo (root, `axiomancer-mechanics`, `axiomancer-mobile`, `backend`) and `axiomancer-mobile/app.json` say `1.9.8`, the lockfile follows, and a test fails when `app.json` and the mobile `package.json` disagree. After the PR merges, the session tags `v1.9.8` on the merge commit and publishes a GitHub release in the style of `v0.8.0` (T's word, 2026-12-19). The six stale issues are closed with their evidence.

## Acceptance

- **A1** A mechanics e2e plays one seeded Breakwater run from a new game to the Charcoal Wood using only the engine's public actions, and asserts the boss victory, the bridge closed before the step-4 turn-in and open after, and the travel at `bw-b2` reaching the Charcoal Wood.
- **A2** The chapter summary built from that run reports the run's real level, 4/4 quest steps and the fights won, checked in the mobile presenter test from the e2e's final state; the boss's victory panel renders from a real boss win in a mobile test.
- **A3** Two identical items in a cache outcome render as one chip with `×2`; a single item renders as today.
- **A4** The hazard stakes card and the board header show the same place name for every Breakwater hazard node; the puzzle title is still shown on the board.
- **A5** No tooltip line says "hp"; each says VITAE.
- **A6** Root, `axiomancer-mechanics`, `axiomancer-mobile` and `backend` `package.json` and `axiomancer-mobile/app.json` all say `1.9.8`, and a test fails when the app and mobile package versions differ.
- **A7** Tag `v1.9.8` is on `main` and a GitHub release `v1.9.8` names what shipped since `v0.8.0`; issues #337, #338, #339, #340, #147 and #468 are closed with a comment naming the code that fixed each.

## Open questions

1. `[T to confirm #1]` The hazard header. Default: the board shows the node's place ("The wreck"), with the puzzle title ("Cracked cliff path") as a smaller line under it. Or: the stakes card shows the puzzle title instead; or both screens show only the puzzle title.

## Chunks

Measure: 7 open · 0 closed · next A8

- [ ] **213.1** Chapter 1 proven end to end: new game, boss, bridge, Chapter Complete · M · closes A1, A2 · needs — · alias: RX1a
  - New e2e under `axiomancer-mechanics/src/World/e2e/` (beside `act1-walk`), seeded; a mobile presenter test for `selectChapterCompleteSummary` and the victory panel. A fault the test finds is fixed here, with the fix named in the PR.
  - Touches `src/World/**`: run `npm run verify -w axiomancer-mobile` too (AGENTS.md cross-package checklist).
  - Measure: the e2e passes on `main`'s engine with no `/dev` path; today no test walks the whole chapter to its summary.
- [ ] **213.2** Three screen fixes: cache chips, hazard header, VITAE in tooltips · S · closes A3, A4, A5 · needs — · alias: RX1b
  - `state/presenters/cache.copy.ts` and its caller; the hazard board presenter that reads `hazard.content.ts`'s `title`; `state/presenters/tooltip.engine.ts`. Each with a presenter test; `node scripts/check-lexicon.mjs` passes.
  - Measure: the three tests pass; a phone-width screenshot of the cache outcome and the `bw-h4` board is in the PR.
- [ ] **213.3** One version: 1.9.8 everywhere, tagged and released · S · closes A6, A7 · needs 213.1, 213.2 · alias: RX1c
  - The four `package.json` files, `axiomancer-mobile/app.json`, `package-lock.json` (`npm install --package-lock-only`), and a version-agreement test in the mobile `verify`.
  - After the merge: `git tag -a v1.9.8` on the merge commit, push the tag, and `gh api repos/{owner}/{repo}/releases` with a title and body in the style of `v0.8.0`; close the six issues with the generated footer.
  - Measure: `git describe --tags` on `main` says `v1.9.8`; today the newest tag is `v0.8.0` and the app says 1.0.0.
