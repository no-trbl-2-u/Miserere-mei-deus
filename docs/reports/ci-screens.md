# CI screens: what the screenshot run and the mutation report hang on

Every time CI's screenshot run fails to load a screen, re-stamps a screen that did not change, or the
mutation report cannot run, one row lands here. T reads it to write the rules that keep a screen out of
this table. Rows are added by `node scripts/ci-screens.mjs record --pr <n>`, which the re-stamp job runs
after the `visual-smoke` comment; never add one by hand (the seed rows below are the one exception).
A row is keyed on PR, run and route, so a PR recorded twice adds nothing. Newest first. `-` means the
value was not known when the row was written. For a mutation row the run column is the PR head the
report ran on, because that comment names no run.

Symptoms: `load-failed`, `re-stamped without a change`, `flapping` (a route re-stamped twice with nothing
but re-stamp commits between, or whose captures differ across `SMOKE_RUNS`), `cancelled by re-stamp`,
`mutation over budget`, `mutation dry run failed`. A flapping route is logged and named in the PR
comment ("flapping: <route>, see docs/reports/ci-screens.md"); CI still re-stamps it.

| date | PR | run | route or file | symptom | cause | fix PR |
| --- | --- | --- | --- | --- | --- | --- |
| 2027-01-02 | #2640 | head aacc080a | mobile: CombatEncounterPanel.tsx | mutation over budget | over budget (259s): 3 of 6 tested, 0 survived | - |
| 2027-01-02 | #2622 | head 507f47a5 | mobile: CombatEncounterPanel.tsx | mutation over budget | over budget (157s) | - |
| 2027-01-02 | #2622 | 53213579541 | verify-mobile | cancelled by re-stamp | a visual: re-stamp commit landed mid-run | - |
| 2027-01-01 | #2622 | head 352012c5 | mobile: CombatEncounterPanel.tsx | mutation over budget | over budget (192s) | - |
| 2026-12-30 | #2556 | head 11506fd4 | mobile | mutation over budget | over budget (764s): 17 of 166 tested, 14 survived | - |
| 2026-12-27 | #2442 | head cdefd843 | mobile | mutation dry run failed | failed (exit 1): 01:39:14 (2567) ERROR DryRunExecutor One or more tests failed in the initial test run: 01:39:14 (2567) ERROR Stryker There were failed tests in the initial test run.; failing: the touch table, on a live fight a tap stands the card and plays nothing, the touch table, on a live fight a tap on the standing card stages it, the touch table, on a live fight a second tap before the card has stood does nothing and 272 more | - |
| 2026-12-26 | #2425 | head 17b1ebab | mobile | mutation over budget | over budget (899s): 88 of 382 tested, 15 survived | - |
| 2026-12-26 | #2425 | head 1dbd8d85 | mobile | mutation over budget | over budget (898s): 39 of 313 tested, 6 survived | - |
| 2026-12-26 | #2439 | head 24526d4d | mobile | mutation dry run failed | failed (exit 1): 23:26:55 (3096) ERROR DryRunExecutor One or more tests failed in the initial test run: 23:26:55 (3096) ERROR Stryker There were failed tests in the initial test run.; failing: LevelUpModal: chrome render mounts the modal, LevelUpModal: chrome render renders the eyebrow + level transition in arabic, as SELF prints it, LevelUpModal: chrome render names a three-level grant once: the span and the points banked (LV1 A7) and 31 more | - |
| 2026-12-26 | #2424 | head 7bf209df | mobile | mutation over budget | over budget (898s): 90 of 97 tested, 25 survived | - |
| 2026-12-27 | #2446 | 52039834538 | exploration-boss-door | flapping | captures differ across SMOKE_RUNS | - |
| 2026-12-27 | #2444 | head 4bb725f5 | mobile | mutation dry run failed | failed (exit 1): 00:46:04 (4319) ERROR DryRunExecutor One or more tests failed in the initial test run: 00:46:04 (4319) ERROR Stryker There were failed tests in the initial test run.; failing: the eye lights the way to the first errand a touch lights every step to the camp, and a second puts them out, the eye lights the way to the first errand a touch closes the map's description, which hangs over the lamps, the eye lights the way to the first errand the lamps stay lit behind the travel panel, and go out on arriving at anot... | - |
| 2026-12-27 | #2444 | 52022610839 | verify-mobile | cancelled by re-stamp | a visual: re-stamp commit landed mid-run | - |
| 2026-12-26 | #2444 | head e213ee96 | mobile | mutation dry run failed | failed (exit 1): 23:11:33 (4223) ERROR DryRunExecutor One or more tests failed in the initial test run: 23:11:33 (4223) ERROR Stryker There were failed tests in the initial test run.; failing: the eye lights the way to the first errand a touch lights every step to the camp, and a second puts them out, the eye lights the way to the first errand the lamps stay lit behind the travel panel, and go out on arriving at anot... | - |
| 2026-12-26 | #2405 | head a0d04336 | mobile | mutation over budget | over budget (899s): 85 of 185 tested, 20 survived | - |
| 2026-12-26 | #2405 | head 8e17e0bf | mobile | mutation over budget | over budget (899s): 91 of 185 tested, 21 survived | - |
| 2026-12-26 | #2405 | 51984482748 | devpuzzle-board | load-failed | - | - |
| 2026-12-26 | #2403 | head db754906 | mobile | mutation dry run failed | failed (exit 1): 15:29:32 (2616) ERROR DryRunExecutor One or more tests failed in the initial test run: 15:29:32 (2616) ERROR Stryker There were failed tests in the initial test run.; failing: a touch, a second and a third shows the half on the road, plays it, and takes it back, a touch, a second and a third a double tap only shows the half, a touch, a second and a third a half with no die for it buzzes and plays nothing and 45 more | - |
| 2026-12-26 | #2398 | head 09e13aec | mobile | mutation over budget | over budget (899s): 118 of 372 tested, 56 survived | - |
| 2026-12-26 | #2395 | head 1cb8ba8b | mobile | mutation dry run failed | failed (exit 1): 12:24:11 (2392) ERROR DryRunExecutor One or more tests failed in the initial test run: 12:24:11 (2392) ERROR Stryker There were failed tests in the initial test run.; failing: a touch, a second and a third shows the half on the road, plays it, and takes it back, a touch, a second and a third a double tap only shows the half, a touch, a second and a third a half that did something wears the lock and stays and 19 more | - |
| 2026-12-26 | #2381 | head 15715372 | mobile | mutation dry run failed | failed (exit 1): 07:34:53 (2616) ERROR DryRunExecutor One or more tests failed in the initial test run: 07:34:53 (2616) ERROR Stryker There were failed tests in the initial test run.; failing: the hazard road two goals: a step per FORCE, a lamp per ESCAPE, the rest marked (341 A8), the hazard road one goal for both shows one count, the hazard road the gold half shows its steps and lamps apart from what is earned and 8 more | - |
| 2026-12-25 | #2371 | head 02b0eca1 | mobile | mutation over budget | over budget (899s): 44 of 411 tested, 2 survived | - |
| 2026-12-25 | #2353 | head 5c570c20 | mobile | mutation dry run failed | failed (exit 1): 15:00:11 (4919) ERROR DryRunExecutor One or more tests failed in the initial test run: 15:00:11 (4919) ERROR Stryker There were failed tests in the initial test run. | - |
| 2026-12-25 | #2345 | head 1b1a48b8 | mobile | mutation over budget | over budget (898s): 149 of 157 tested, 59 survived | - |
| 2026-12-25 | #2344 | head 7a0c2e94 | mobile | mutation over budget | over budget (899s): 168 of 267 tested, 90 survived | - |
| 2026-12-20 | #2080 | 50586873619 | verify-mobile | cancelled by re-stamp | a visual: re-stamp commit landed mid-run | - |
| 2026-12-07 | #1874 | head 99e19ae1 | mobile | mutation over budget | over budget (753s): 48 of 246 tested, 17 survived | - |
| 2026-12-04 | #1813 | head 9549a597 | mobile | mutation over budget | over budget (899s): 22 of 24 tested, 5 survived | - |
| 2026-11-12 | #1653 | - | app/quest/index.tsx | mutation dry run failed | first test run failed ("One or more tests failed in the initial test run") on both later heads while the same tests pass in verify-mobile | - |
| 2026-11-12 | #1653 | - | quest-two-lines | re-stamped without a change | the quest card took its height from its own flex parent, so it depended on when fonts and the portrait loaded; re-stamped twice before the fix | #1653 |
| 2026-11-12 | #1652 | - | app/cutscene/index.tsx | mutation over budget | over the 15 minute budget twice, 10 or 12 of 60 mutants tested (the new cutscene-pages presenter) | - |
| 2026-11-12 | #1652 | 43283153598 | cache-goods | load-failed | the fixture apprentice-cw-cache goes through /exploration, where a paged before-scene can play first (since #1647 and #1652) | - |
| 2026-11-12 | #1652 | 43283153598 | cache-card | load-failed | same as cache-goods | - |
| 2026-11-12 | #1652 | 43283153598 | cache | load-failed | same as cache-goods | - |
| 2026-11-12 | #1651 | - | verify-mobile | cancelled by re-stamp | a visual: re-stamp commit landed mid-run; verify-gate read red and #1651 could not merge until it merged main | - |
| 2026-11-12 | #1651 | 43293074326 | cache-card | load-failed | same as the #1652 cache rows | - |
| 2026-11-12 | #1651 | - | quest-two-lines | flapping | re-stamped 5 times with no quest change in the PR, ratio 15.654% every time; same cause as the #1653 row | #1653 |
| 2026-11-12 | #1647 | - | verify-mobile | cancelled by re-stamp | a visual: re-stamp commit landed mid-run; verify-gate read red | - |
