# Audit

> Findings queue for `/iterate`. Each row is scored
> `impact x ease / 10` (see `skills/iterate.md` §4). The Pending
> section is the loop's drain target; `/iterate` picks the
> highest score, ships one fix, moves the row to Done. Categories:
> see `plan/bearings.md` § "AUDIT category taxonomy".
>
> Seeded 2026-07-03 from the retired per-package harness
> (`/archive`) during nexus re-onboarding — stale/pre-monorepo
> findings were dropped; these were re-validated as still
> plausibly live. Verify each against current code before
> shipping; re-file or drain as reality dictates.

> Pass narrative through the eleventh pass (2026-09-24) and resolved rows
> moved verbatim to `archive-pre-revamp:plan/archive/AUDIT_2026.md` (TRIM THE FAT T4, 2026-09-25).

### [x] [MED] The "no dangers for a foe without phases" case could not fail on the Creditor change (review of #2137, 321.8)
- category: review-finding
- impact: 3
- ease: 7
- next: `axiomancer-mobile/state/presenters/__tests__/telegraph-kind.engine.test.ts:119` holds on the old code: the Death Beholder had no phases before too. Pair it with a case on a phased foe at the same node (the Creditor at ld-16) that lists its dangers once seen, so the readout is tested on both sides.
- closed 2026-12-24: already fixed on main: the next case lists the live Quay-Crab's DANGER, unnamed and then named, so the readout is tested on both sides.

### [x] [MED] The draft screen's lane line has no test from the store to the screen (review of #2122, 320.2)
- category: review-finding
- impact: 4
- ease: 7
- next: `axiomancer-mobile/state/presenters/__tests__/lane-set.engine.test.tsx:155` gives `laneLine` straight to `CombatRewardsOverlay`, and the store test checks `combatReward.laneLine` on its own. Nothing tests the step between them: `CombatEncounterPanel` reads `combatReward.laneLine` and passes it to `VictoryScreen`, which forwards it to the overlay. Add a render test that runs that whole path.
- closed 2026-12-25: fixed: Render test from the store combatReward.laneLine through the panel to the victory screen offer.

### [x] [MED] The Act 1 door tests and the door report still use the Death Beholder at cw-17 (review of #2125, 321.4)
- category: review-finding
- impact: 5
- ease: 8
- next: `doorBossSlug` in `axiomancer-mechanics/src/Game/act1-progression.test.ts:11` and `doorBoss()` in `src/CLI/act1-progression.cli.ts:28` return `death-beholder` for every door not on `bw-`. The Collier now holds cw-17, and the Beaconward and the Creditor take bc-15 and ld-16. Map each door to the foe the fight ledger pins there. Closed 2026-12-24: not reproduced, `doorBoss()` already reads the ledger and the test names no Death Beholder.

### [x] [MED] The Pledge's PAID face reads "utility" at non-neutral stats (review of #2115, 321.1)
- category: review-finding
- impact: 6
- ease: 7
- next: the Pledge's PAID line lives only in `paidSummary`, and `scaleCardForStats` (`Combat/stat-scaling.ts`) deletes it at non-neutral stats, so `paidText` falls back to 'utility' (`combat.cards.ts:264`). Keep the summary through scaling, or give the Pledge a paid effect. Add a test that prints the Pledge at non-neutral stats. File: `axiomancer-mechanics/src/Cards/library/enemy-curses.cards.ts:41`. Closed 2026-12-24: `scaleCardForStats` keeps `paidSummary` when the card has no mechanics or effects to scale; pinned in `stat-scaling.engine.test.ts`.

### [x] [MED] No test plays the Pledge under TANGLE or the curfew; the FREE test does not pin GUARD 6 / DEAL 6 (review of #2115, 321.1)
- category: review-finding
- impact: 5
- ease: 8
- next: in `axiomancer-mechanics/src/Enemy/e2e/act-boss.engine.test.ts` (around line 177), play a Pledge under TANGLE and under the curfew and assert it is refused, and assert the FREE line's exact GUARD 6 and DEAL 6.
- closed 2026-12-24: ticked in 017529dc4.

### [x] [MED] act1-elites' table-row case cannot fail (review of #2118, 321.2)
- category: review-finding
- impact: 3
- ease: 7
- next: in `axiomancer-mechanics/src/World/e2e/act1-elites.engine.test.ts:84`, the CW/BC/LD row maps fall back to Float-Eye when empty, so the case passes at the merge base. `benched-foes-home.engine.test.ts` pins the mapping, so this is redundancy. Make the rows fail on the parent, or drop them.
- closed 2026-12-24: fixed: every ordinary fight on every map must have its own table row; the Float-Eye fallback is gone from the test.

### [x] [user-issue #2081] [HIGH] pr-resolve red 3 runs: settle of 14 pending files fails plan-check (Held lane names closed chunk 177.3)
- category: external-issue
- impact: 8
- ease: 5
- next: /iterate picks up; reference #2081 in commit body. pr-settle's tidy drops lane entries it recognises (213.3) but left the Held line `177.3 · attended: T reviews ...` (plan/README.md, `since:`/`max_age:` form), so plan-check fails "the Held lane names 177.3, which no spec lists"; also plan/pending/196.4.md is held back (no `absorb:` key, would leave spec 196 chunkless). Every push to main re-fails, pending files pile up. Fix settle's lane tidy for Held lines, add a pr-settle test, add `absorb:` to 196.4.

# Site audit — 2026-10-25

## Top 5 findings (scored)

## Pending

### [ ] [tests] `PR body:18`: Acceptance A4 is ticked [x] but names no test or command: the claim that BACK and CHOOSE THIS sit… (PR #2473 review, 2026-12-28)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2473 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2473#issuecomment-8138228924). `PR body:18`: [tests] Acceptance A4 is ticked [x] but names no test or command: the claim that BACK and CHOOSE THIS sit outside the preview's scroll view could be pinned by a jest check that they are not descendants of `combat-reward-preview-scroll`; the `previewPanel` paddingTop change (16 to 4) is also uncovered.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `CombatBoard.grey-card.test.tsx:214`: The new test covers only `diceRolled: false`; the `diceLanded === false` half of the guard (a drop… (PR #2468 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2468 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2468#issuecomment-8130922117). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.grey-card.test.tsx:214`: [tests][control] The new test covers only `diceRolled: false`; the `diceLanded === false` half of the guard (a drop during the tumble) is not exercised, so reverting to `!vm.diceRolled` leaves every test green.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-27: fixed: a drop while the dice tumble now stands nothing and stands once they land; the case fails when the guard reads `!vm.diceRolled`.

### [x] [tests] `CombatBoard.program-cards.test.tsx:1`: could-not-fail: the new case "- and + fit side by side across the narrowest staged card" passes on… (PR #2451 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2451 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2451#issuecomment-8111336041). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.program-cards.test.tsx:1`: [tests] could-not-fail: the new case "- and + fit side by side across the narrowest staged card" passes on the merge base. It comes from the stacked plan 342-344 builds, not this PR's grey-card fix.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-28: closed: not reproduced: on main the case fails when the code it pins is broken (X_STEP_MIN_W set to 60 fails it at `Expected: <= 92, Received: 124`); it passed on #2451's merge base only because the stacked plan 342-344 builds had already landed there.

### [x] [tests] `CombatEncounterPanel.endcombat-routing.test.ts:1`: could-not-fail: the new case "saves the shillings the fight paid with the relic that is owed"… (PR #2451 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2451 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2451#issuecomment-8111336041). `axiomancer-mobile/components/combat/encounter/__tests__/CombatEncounterPanel.endcombat-routing.test.ts:1`: [tests] could-not-fail: the new case "saves the shillings the fight paid with the relic that is owed" passes on the merge base.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-28: closed: not reproduced: skipping the relic-owed `save()` in `applyHazardOutcome` fails the case; it passed on #2451's merge base only because the fix it pins had already landed there.

### [x] [tests] `unfinished-place.PB1c.engine.test.ts:1`: could-not-fail: the new A8 cases (an errand the arrival completes is logged in the run log) all… (PR #2451 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2451 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2451#issuecomment-8111336041). `axiomancer-mobile/state/persistence/e2e/unfinished-place.PB1c.engine.test.ts:1`: [tests] could-not-fail: the new A8 cases (an errand the arrival completes is logged in the run log) all pass on the merge base.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-28: closed: not reproduced: dropping the `errand` run-log append in `questline.ts` fails all four A8 runs (`Expected {kind: 'errand', ...}, Received []`).

### [x] [tests] `combat-cards.test.ts:1`: could-not-fail: the new case "every description is the engine card description verbatim" passes on… (PR #2451 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2451 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2451#issuecomment-8111336041). `axiomancer-mobile/state/selectors/__tests__/combat-cards.test.ts:1`: [tests] could-not-fail: the new case "every description is the engine card description verbatim" passes on the merge base.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-28: closed: not reproduced: lower-casing the description in `combat-cards.ts` fails the verbatim case.

### [x] [tests] `combat-round-looks.test.mjs:1`: could-not-fail: all the new cases (measureBossCard, foe watch, waitForFoeRow) pass on the merge… (PR #2451 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2451 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2451#issuecomment-8111336041). `axiomancer-mobile/scripts/combat-round-looks.test.mjs:1`: [tests] could-not-fail: all the new cases (measureBossCard, foe watch, waitForFoeRow) pass on the merge base.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-28: closed: not reproduced: five mutations of `boss-card-fit.mjs` and `foe-cells.mjs` (figure selector, window height, cell opacity read, row range, take-empties) each fail a named case; a sixth (the ancestor-opacity `if`) is an equivalent mutant, since the cell read multiplies the same factor.

### [x] [tests] `WayLamps.test.tsx:61`: The reduced-motion branch ("every lamp is lit at once and the camera jumps") is never asserted in… (PR #2444 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2444 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2444#issuecomment-8111345651). `axiomancer-mobile/components/exploration/__tests__/WayLamps.test.tsx:61`: [tests] The reduced-motion branch ("every lamp is lit at once and the camera jumps") is never asserted in jest. MapCanvas.way.test.tsx runs with reduced motion on but does not check lamp strength, so a regression that staggered lamps under reduced motion would pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-27: fixed: `MapCanvas.way.test.tsx` now freezes timings and asserts every lamp is whole under reduced motion and dark while motion is on.

### [x] [tests] `VictoryScreen.test.tsx:47`: This file and four others (DefeatScreen.test.tsx:165, VictoryScreen.boss-win.test.tsx:44… (PR #2432 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2432 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2432#issuecomment-8111292634). `axiomancer-mobile/components/combat/encounter/__tests__/VictoryScreen.test.tsx:47`: [tests] This file and four others (DefeatScreen.test.tsx:165, VictoryScreen.boss-win.test.tsx:44, fewer-taps.TQ1.test.tsx:53, lane-set.engine.test.tsx:233) are `could-not-fail`: each diff is only a new `deck: []` prop, so none checks that the deck it is given is drawn.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-28: fixed: `VictoryScreen.test.tsx` now mounts a lane deck and checks each offered card's seal counts that lane in it; passing `deck={[]}` on to the overlay fails it. The other four files mount no offer (`offers={[]}` or a harness), so their `deck: []` has nothing to draw; the panel's own deck wiring is in `fight-won.FE1a.test.tsx` below.

### [x] [tests] `quest.screen.test.tsx:1`: No screen test mounts the quest offer, the post-fight victory offer or the elite upgrade… (PR #2430 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2430 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2430#issuecomment-8110396343). `axiomancer-mobile/state/e2e/quest.screen.test.tsx:1`: [tests] No screen test mounts the quest offer, the post-fight victory offer or the elite upgrade (`CombatEncounterPanel.tsx`) with worn gear and checks the printed numbers. Only `card-reward.PB1d.screen.test.tsx` does. The A20 engine test and the source guard prove `cardVMsFor`, not that each call site passes the saved player.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-28: fixed: `quest.screen.test.tsx` (the quest card-pick), `fight-won.FE1a.test.tsx` (the victory offer, normal and elite; the elite upgrade row) now wear a +5 Body relic and check the printed numbers; calling `cardVMsFor(null, ...)` / `cardUpgradeRowsVM(null, ...)` at each site fails them.

### [x] [tests] `spare-reward.engine.test.ts:48`: The spare-gift case builds the player with default (empty) equipment, so it passes if the presenter… (PR #2430 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2430 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2430#issuecomment-8110396343). `axiomancer-mobile/state/presenters/__tests__/spare-reward.engine.test.ts:48`: [tests] The spare-gift case builds the player with default (empty) equipment, so it passes if the presenter ignored worn gear.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-28: fixed: the spare-gift case now wears a +5 Body relic and expects the worn numbers; dropping the worn relics in `giftPicture` fails both kinds.

### [x] [finding] `DiceShelf.tsx:51`: `shelfRows` budgets the board width as if centred, but the board is offset (15 left, 31 right of… (PR #2447 review, 2026-12-27)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2447 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2447#issuecomment-8110532096). `axiomancer-mobile/components/combat/encounter/DiceShelf.tsx:51`: [a3:logic] `shelfRows` budgets the board width as if centred, but the board is offset (15 left, 31 right of the dice row); with squeezed gaps (5 dice at 390) its right edge lands on the screen edge, a 0 margin against the intended 8.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-28: fixed: `shelfReach` budgets the row with the board's wider (right) overhang kept clear on both sides, so the 8-point margin holds each side; `CombatBoard.dice-shelf.test.tsx` checks both edges for 1-8 dice at 360 and 390 and fails on the old budget (4 to 8 dice). Four dice at 360 now stand closer than 14 apart to hold the margin.

### [x] [process] `CombatEncounterPanel.tsx:1470`: The drag ghost greys on `diceRolled && cardStuck` without waiting for `diceLanded`, so it can… (PR #2447 review, 2026-12-27)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2447 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2447#issuecomment-8110532096). `axiomancer-mobile/components/combat/encounter/CombatEncounterPanel.tsx:1470`: [control] The drag ghost greys on `diceRolled && cardStuck` without waiting for `diceLanded`, so it can disagree with the hand card (`stuckOf`) during the roll.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-27: fixed: the board tells the panel when the dice land (`onDiceLanded`), and the drag ghost greys only then; a test in `CombatEncounterPanel.drag-commits.test.tsx` fails without it. The ghost tag still reads `cardStuck`, so a stuck ghost names its reason.

### [x] [tests] `play-hints.engine.test.tsx:55`: Hint test only feeds hand-set facts; the `signReads` wiring at `CombatBoard.tsx:1743` is not… (PR #2447 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2447 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2447#issuecomment-8110532096). `axiomancer-mobile/state/e2e/play-hints.engine.test.tsx:55`: [tests] Hint test only feeds hand-set facts; the `signReads` wiring at `CombatBoard.tsx:1743` is not covered.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-28: fixed: two board cases read the end-turn hint off a tappable sign and off the older badge; pinning `signReads` to true or false at the board fails one each.

### [x] [tests] `CombatBoard.intent-slip.test.tsx:83`: Slip label plus `announceForAccessibility` and the sign label are not asserted against double… (PR #2447 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2447 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2447#issuecomment-8110532096). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.intent-slip.test.tsx:83`: [tests] Slip label plus `announceForAccessibility` and the sign label are not asserted against double speech; no test for the sign `accessibilityHint` or `expanded` state.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-28: fixed: new cases assert the sign's label, `accessibilityHint` and `expanded` state, and that the slip is announced once and not repeated in the sign's label; dropping the hint or expanded state, announcing twice, or adding the slip's words to the sign label each fail.

### [ ] [process] `useSkillHold.ts:92`: The 200 ms JS timer and the native Tap `maxDuration(200)` use different clocks; a tap released at… (PR #2448 review, 2026-12-27)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2448 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2448#issuecomment-8110358543). `axiomancer-mobile/components/combat/encounter/useSkillHold.ts:92`: [control] The 200 ms JS timer and the native Tap `maxDuration(200)` use different clocks; a tap released at about 150-200 ms can lose the race, flash "Let go early", then have `onTap` close the details. No test covers this order.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `CombatBoard.signature-hold.test.tsx:131`: A6 "full hold spends once" calls the gesture handlers by hand; the real `LongPress` config… (PR #2448 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2448 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2448#issuecomment-8110358543). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.signature-hold.test.tsx:131`: [tests] A6 "full hold spends once" calls the gesture handlers by hand; the real `LongPress` config (`minDuration`, `maxDistance` / `SKILL_HOLD_DRIFT`) is never rendered or tested.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `CombatBoard.signature-hold.test.tsx:150`: The "slides off" case only calls `onFinalize`; no finger moves, so sliding off and the 22-point… (PR #2448 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2448 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2448#issuecomment-8110358543). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.signature-hold.test.tsx:150`: [tests] The "slides off" case only calls `onFinalize`; no finger moves, so sliding off and the 22-point drift are not exercised.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [finding] `CombatBoard.tsx:1360`: `stageFromHand` decides 'stand' from `cardStuck` alone, but the grey face and tag (`stuckOf`, line… (PR #2442 review, 2026-12-27)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2442 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2442#issuecomment-8109763982). `axiomancer-mobile/components/combat/encounter/CombatBoard.tsx:1360`: [a1:logic][control] `stageFromHand` decides 'stand' from `cardStuck` alone, but the grey face and tag (`stuckOf`, line 1665) wait for `vm.diceRolled && diceLanded`. Before the roll and during the tumble a refused card is not grey and has no tag, so a second tap returns silently and a drop stands it with no reason shown.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `CombatBoard.S1-board.test.tsx:148`: The edit only deletes the `combat-dead-tray` assertions, so the remaining cases pass on the old… (PR #2442 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2442 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2442#issuecomment-8109763982). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.S1-board.test.tsx:148`: [tests] The edit only deletes the `combat-dead-tray` assertions, so the remaining cases pass on the old code. A21 is pinned only by a text regex in `CombatBoard.dice-shelf.test.tsx`. Not the only A21 test, so MED.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `CombatBoard.dice-shelf.test.tsx:52`: The five-dice claim (closer together from 390, a second shelf below) is not pinned. (PR #2442 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2442 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2442#issuecomment-8109763982). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.dice-shelf.test.tsx:52`: [tests] The five-dice claim (closer together from 390, a second shelf below) is not pinned. The tests check four dice at gap 14, and five dice only for presence and width.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [finding] `CombatEncounterPanel.tsx:1469`: Drag ghost greys without the `diceLanded` gate the hand fan uses, so it can go grey mid-tumble; its… (PR #2441 review, 2026-12-27)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2441 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2441#issuecomment-8109713461). `axiomancer-mobile/components/combat/encounter/CombatEncounterPanel.tsx:1469`: [a3:logic][a3:seams][control] Drag ghost greys without the `diceLanded` gate the hand fan uses, so it can go grey mid-tumble; its tag reads `cardTagText`, not `cardStuck`, so a TANGLE, limit or cost-stuck ghost has no reason.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-27: fixed: the board tells the panel when the dice land (`onDiceLanded`), and the drag ghost greys only then; a test in `CombatEncounterPanel.drag-commits.test.tsx` fails without it. The ghost tag still reads `cardStuck`, so a stuck ghost names its reason.

### [ ] [tests] `CombatBoard.grey-card.test.tsx:72`: The engine sweep never sets a foe card-limit; the `shutBy: 'limit'` branch and its tag are checked… (PR #2441 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2441 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2441#issuecomment-8109713461). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.grey-card.test.tsx:72`: [tests] The engine sweep never sets a foe card-limit; the `shutBy: 'limit'` branch and its tag are checked only on a hand-built `play` object.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `CombatBoard.nothing-to-discard.test.tsx:122`: The dragged-card ghost path in `CombatEncounterPanel.tsx` is untested, though the PR body and A19… (PR #2440 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2440 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2440#issuecomment-8108226503). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.nothing-to-discard.test.tsx:122`: [tests] The dragged-card ghost path in `CombatEncounterPanel.tsx` is untested, though the PR body and A19 claim it. The test mounts `<CardTag>` alone and never renders the ghost block, so removing `<CardTag>` or the `struck` prop from the ghost would still pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `CombatBoard.nothing-to-discard.test.tsx:109`: A19's "only when" is checked on the board path only. (PR #2440 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2440 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2440#issuecomment-8108226503). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.nothing-to-discard.test.tsx:109`: [tests] A19's "only when" is checked on the board path only. The three negative cases override `play.paidDiscard` by hand, so they prove the board hides the mark for that input, not the engine's decision. No negative case covers the ghost.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `givers.test.ts:21`: The only file check is `fs.existsSync`, so the old copy of `host.webp` would still pass. (PR #2335 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2335 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2335#issuecomment-8058044930). `axiomancer-mobile/assets/images/givers/__tests__/givers.test.ts:21`: [tests] The only file check is `fs.existsSync`, so the old copy of `host.webp` would still pass. Nothing asserts the new `lighthouse-keeper.webp` is 640x640, has alpha, or differs from `keepers/host.webp`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `givers.test.ts:30`: The provenance check only does `covers` contains `<id>.webp`, so a stale or wrong lighthouse-keeper… (PR #2335 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2335 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2335#issuecomment-8058044930). `axiomancer-mobile/assets/images/givers/__tests__/givers.test.ts:30`: [tests] The provenance check only does `covers` contains `<id>.webp`, so a stale or wrong lighthouse-keeper entry passes. Nothing checks the new `source` and sha256 against the file.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `altarpiece.test.ts:62`: A10 is ticked for "it scrolls when there are more effects than fit", but the named tests only cover… (PR #2439 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2439 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2439#issuecomment-8107625565). `axiomancer-mobile/components/character/__tests__/altarpiece.test.ts:62`: [tests] A10 is ticked for "it scrolls when there are more effects than fit", but the named tests only cover a 300-high page with one chip row and one chip row at the phone sizes. No test passes more effects than fit, and `levelup-fit-e2e.mjs` runs with no effects.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `run-driver.test.ts:258`: `parent-tests` reports `could-not-fail`: the new "works a die to its caps and pays exactly what… (PR #2426 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2426 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2426#issuecomment-8103851555). `axiomancer-mobile/sim/run-driver.test.ts:258`: [tests] `parent-tests` reports `could-not-fail`: the new "works a die to its caps and pays exactly what that came to, once" case passes on the merge base too, and it is one of the two things A16 names.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `PR body:37`: A16 is ticked ("48 bot runs on the same seeds spent the same before and after") but no test or… (PR #2426 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2426 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2426#issuecomment-8103851555). `PR body:37`: [tests] A16 is ticked ("48 bot runs on the same seeds spent the same before and after") but no test or command in the diff runs that 48-run comparison; the single-seed case passes on the old code and the Act 1 walk is a browser script no `verify-*` gate runs.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `settings.screen.test.tsx:68`: The largest-text-size test is could-not-fail (the old lines also had no `numberOfLines`) and jest… (PR #2434 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2434 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2434#issuecomment-8105522950). `axiomancer-mobile/state/e2e/settings.screen.test.tsx:68`: [tests][control] The largest-text-size test is could-not-fail (the old lines also had no `numberOfLines`) and jest cannot measure clipping; it is the only proof of the ticked "neither line is cut" half of the acceptance line.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `settings.engine.test.ts:32`: The ticked "neither old sentence is left in the app or its docs" names a test that only asserts the… (PR #2434 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2434 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2434#issuecomment-8105522950). `axiomancer-mobile/state/presenters/__tests__/settings.engine.test.ts:32`: [tests] The ticked "neither old sentence is left in the app or its docs" names a test that only asserts the new strings; nothing searches for the old ones. True today by grep, unproven by the test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [finding] `combat-round-e2e.mjs:391`: stageByTwoTaps throws tap-no-stage when the card stays in the hand after the second tap, which also… (PR #2438 review, 2026-12-27)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2438 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2438#issuecomment-8106929130). `axiomancer-mobile/scripts/combat-round-e2e.mjs:391`: [a2:logic][control] stageByTwoTaps throws tap-no-stage when the card stays in the hand after the second tap, which also happens on the refuse verdict that the old drag path skipped quietly; a refused round-1 card fails the run as a crash
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [process] `CombatBoard.tsx:573`: standingFanLayout clamps shown to STAND_MIN_SLIVER, so at 375 wide with 8 or more cards the parted… (PR #2438 review, 2026-12-27)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2438 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2438#issuecomment-8106929130). `axiomancer-mobile/components/combat/encounter/CombatBoard.tsx:573`: [control] standingFanLayout clamps shown to STAND_MIN_SLIVER, so at 375 wide with 8 or more cards the parted fan overhangs or sits inside STAND_EDGE, and the dock no longer clips it
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [debt] `store-actions.ts:82`: `acceptQuestStepAction` writes back only `quests` and `world`, but `acceptQuestStep` now reaches… (PR #2433 review, 2026-12-26)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2433 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2433#issuecomment-8105550960). `axiomancer-mobile/state/quest/store-actions.ts:82`: [a2:seams][a3:seams][control] `acceptQuestStepAction` writes back only `quests` and `world`, but `acceptQuestStep` now reaches `settleQuestLog`, which logs an errand `runLog` entry. A step that completes at accept (a carry objective already met) loses its Chronicle line; `turnInQuestStepAction` copies `runLog`, this path does not.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-27: fixed: the accept write carries `runLog`, shown by accept-run-log.test.ts.

### [x] [tests] `hosted-place.ts:26`: The new `runLog` carried by `settledPlace` and the hazard claim write… (PR #2433 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2433 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2433#issuecomment-8105550960). `axiomancer-mobile/state/hosted-place.ts:26`: [tests] The new `runLog` carried by `settledPlace` and the hazard claim write (`hazard/store-actions.ts:394`) is driven by no test in the diff; the memoir test calls `settleQuestLog` directly, so dropping `runLog` from those patches would pass every changed test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-27: fixed: case A8 of the unfinished-place test finishes each place with an errand due and reads the Chronicle line.

### [x] [finding] `LevelUpModal.tsx:142`: The sheet pads its bottom by `insets.bottom` and the layout subtracts `insetBottom`, but it covers… (PR #2427 review, 2026-12-26)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2427 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2427#issuecomment-8103897195). `axiomancer-mobile/components/levelup/LevelUpModal.tsx:142`: [a1:logic][control] The sheet pads its bottom by `insets.bottom` and the layout subtracts `insetBottom`, but it covers only the Character page, which ends above the tab dock (already `DOCK_HEIGHT + bottomInset` tall). On a notched phone the inset is counted twice, so the foot floats about 34pt above the dock and the quote and summary drop earlier than needed. Not verified with a non-zero inset; the tests and baseline screenshot use zero.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-27: the modal reads only `insets.top`; the bottom inset is the dock's, and the existing test "pads by the one at the top and leaves no gap for the one at the bottom" holds it (1056cc826).

### [x] [finding] `hand.geometry.ts:123`: ROAD_LEAST=230 lets roadShown fall well under the road's drawn height; the road is clipped from the… (PR #2422 review, 2026-12-26)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2422 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2422#issuecomment-8103367058). `axiomancer-mobile/components/hazard/hand/hand.geometry.ts:123`: [a1:logic] ROAD_LEAST=230 lets roadShown fall well under the road's drawn height; the road is clipped from the top, so the "N short" sign can be mostly or fully clipped on short screens once he has walked past about 65%
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-27: fixed: the road keeps the whole "N short" sign below the cut the screen makes, tested in HazardRoad.test.tsx.

### [ ] [tests] `ci-e2e-scope.test.mjs:8`: could-not-fail: asserts only `hazard === true`, which main already gives via the full fallback… (PR #2422 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2422 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2422#issuecomment-8103367058). `scripts/ci-e2e-scope.test.mjs:8`: [tests] could-not-fail: asserts only `hazard === true`, which main already gives via the full fallback; never asserts `full`, `encounters` or `combat` false
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [process] `hazard-fit.mjs:21`: The 360 by 692 viewport is unproven. (PR #2421 review, 2026-12-26)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2421 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2421#issuecomment-8103014717). `axiomancer-mobile/scripts/lib/hazard-fit.mjs:21`: [control] The 360 by 692 viewport is unproven. The layout sums from the constants leave the story strip 87 px down to 2, and the 36 px node line (when `hazard.line` is set) could push the total about 30 px past 692, cutting off the dock and PLAY disc. This is arithmetic, not a browser run; the PR's own `hazard-e2e` run is the first real check.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-27: looked at and left open: layout arithmetic that only a browser run (hazard-e2e at 360 by 692) can prove.

### [x] [tests] `hazard-fit.mjs:73`: `readBoard` (the DOM reader behind the "no APPLY under PLAY" check) has no test… (PR #2421 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2421 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2421#issuecomment-8103014717). `axiomancer-mobile/scripts/lib/hazard-fit.mjs:73`: [tests] `readBoard` (the DOM reader behind the "no APPLY under PLAY" check) has no test; `scripts/hazard-fit.test.mjs` is unchanged. Only the browser e2e exercises it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-27: fixed: two readBoard tests on a stub page in scripts/hazard-fit.test.mjs.

### [ ] [tests] `HazardBoard.test.tsx:175`: The test checks only style flags (dock `flexShrink` 0, strip `flexShrink` 1). (PR #2421 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2421 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2421#issuecomment-8103014717). `axiomancer-mobile/components/hazard/__tests__/HazardBoard.test.tsx:175`: [tests] The test checks only style flags (dock `flexShrink` 0, strip `flexShrink` 1). Nothing asserts the hint keeps its two lines, and the no-overlap claim at 360x740 and 390x844 rests on the CI-only browser check.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-27: looked at and left open: the hint has no `numberOfLines` to assert; the no-overlap claim rests on the browser check.

### [ ] [tests] `PR body:14`: The ticked A1 acceptance line names no test or command ("no test: the broken-then-restored runs are… (PR #2411 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2411 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2411#issuecomment-8095644370). `PR body:14`: [tests] The ticked A1 acceptance line names no test or command ("no test: the broken-then-restored runs are the proof"); the break-and-restore runs leave nothing a reviewer can re-run.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `audit-sweep-due.test.mjs:134`: Nothing asserts that `pick()` returns `landArea`, or `landArea: null` for an empty pick; the test… (PR #2411 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2411 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2411#issuecomment-8095644370). `scripts/lanes/audit-sweep-due.test.mjs:134`: [tests] Nothing asserts that `pick()` returns `landArea`, or `landArea: null` for an empty pick; the test checks only the `LAND_AREA` map against `AREAS` and greps lane prose.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `pr-resolve.test.mjs:965`: `RESOLVE_PR_FIELDS` is compared with a literal copy of itself; no test drives `listResolvable` to… (PR #2411 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2411 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2411#issuecomment-8095644370). `scripts/pr-resolve.test.mjs:965`: [tests] `RESOLVE_PR_FIELDS` is compared with a literal copy of itself; no test drives `listResolvable` to check its `gh pr list --json` call passes the constant.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `hazard-puzzle-node.screen.test.tsx:118`: A18 names the three new lines, but only line 1's text is asserted; lines 2 and 3 are checked only… (PR #2404 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2404 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2404#issuecomment-8098800207). `axiomancer-mobile/state/e2e/hazard-puzzle-node.screen.test.tsx:118`: [tests] A18 names the three new lines, but only line 1's text is asserted; lines 2 and 3 are checked only by pre-existing testIDs, so rewording them would pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: the three lines' own words are asserted.

### [x] [tests] `hazard-puzzle-node.screen.test.tsx:120`: The unlock line now lives on the card, but no test with real store state sees it there (the card… (PR #2404 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2404 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2404#issuecomment-8098800207). `axiomancer-mobile/state/e2e/hazard-puzzle-node.screen.test.tsx:120`: [tests] The unlock line now lives on the card, but no test with real store state sees it there (the card test hand-builds it, the engine test has no `storyLine`/`unlockLine` case); a presenter that dropped `play.unlocks` would pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: the card is mounted from the store with and without an unlock.

### [x] [finding] `hazardBoardFit.ts:57`: ABOVE_PLAY (311) is an estimate below what the siblings render (tray about 97 not 86, meters and… (PR #2414 review, 2026-12-26)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2414 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2414#issuecomment-8098469001). `axiomancer-mobile/components/hazard/hazardBoardFit.ts:57`: [a1:logic][a1:seams][control] ABOVE_PLAY (311) is an estimate below what the siblings render (tray about 97 not 86, meters and ladder 95 to 135) and omits host chrome (node line in app/hazard/index.tsx, puzzle strip in HazardPuzzleDemo.tsx), so at 360x740 with 4 staged the strip is fitted too tall and the play area minHeight still pushes the dock and CONFIRM disc down.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: the estimate is gone with its file. The play area is as tall as what stands in it and never shrinks, and the story strip takes what is left, so the host's own chrome counts too.

### [x] [tests] `hazardBoardFit.test.ts:28`: The A21 proof checks a model built from the same constants it asserts on; the disc sits far below… (PR #2414 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2414 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2414#issuecomment-8098469001). `axiomancer-mobile/components/hazard/__tests__/hazardBoardFit.test.ts:28`: [tests][control] The A21 proof checks a model built from the same constants it asserts on; the disc sits far below the APPLY rects so no-intersect cannot fail, and nothing ties the model to the real styles or to HazardBoard's wiring.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: the model and its test are gone. `scripts/hazard-e2e.mjs` stages four cards and reads the real boxes at 360 by 740, 390 by 844 and 360 by 692, and presses the middle of each APPLY.

### [x] [tests] `PR body:Acceptance`: The [x] A21 line names only hazardBoardFit.test.ts; reverting the HazardBoard.tsx wiring… (PR #2414 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2414 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2414#issuecomment-8098469001). `PR body:Acceptance`: [tests] The [x] A21 line names only hazardBoardFit.test.ts; reverting the HazardBoard.tsx wiring (sceneHeight, minHeight, numberOfLines) leaves every test green, and the body admits no device or screenshot check.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: `HazardBoard.test.tsx` goes red when the board's own layout is reverted, and the browser journey measures it.

### [x] [tests] `hazard-puzzle-node.screen.test.tsx:218`: The reduced-motion case claims he stands at the end with the sign, but only checks the panel is… (PR #2403 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2403 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2403#issuecomment-8097394587). `axiomancer-mobile/state/e2e/hazard-puzzle-node.screen.test.tsx:218`: [tests] The reduced-motion case claims he stands at the end with the sign, but only checks the panel is absent after 1 ms and present after ROAD_STAND_MS; it never reads the `hazard-road-short-*` sign or the figure position.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: the reduced-motion case reads the sign and where he stands.

### [x] [finding] `hand.geometry.ts:115`: `roadShown` is floored at `ROAD_SHOWN * s`, which scales with width only. (PR #2398 review, 2026-12-26)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2398 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2398#issuecomment-8095405813). `axiomancer-mobile/components/hazard/hand/hand.geometry.ts:115`: [a1:logic][control] `roadShown` is floored at `ROAD_SHOWN * s`, which scales with width only. In a short, wide window (1280x720, 1280x800) the post and card area collapses: 4-row written hazards scroll, and stacked dice get a `dieSize` near 2pt. Below that the post height goes negative. The old `handFit` cut the road to fit the cards. The geometry test and `HAND_VIEWPORTS` only render phone sizes plus 1280x800, and the test exempts `width < 520`. At 375x667 written hazards also scroll about 12px; the test skips that size as `small`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: a wide window is drawn no wider than its height allows, the road gives way to four cards to a side, and two always show; tested at 375x667, 320x568, 1280x720 and down to 1280x360.

### [x] [tests] `hazard-hand.engine.test.ts:270`: 'past eight cards a side is full at half of them' passes on the merge base. (PR #2398 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2398 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2398#issuecomment-8095405813). `axiomancer-mobile/state/presenters/__tests__/hazard-hand.engine.test.ts:270`: [tests] 'past eight cards a side is full at half of them' passes on the merge base. It uses all-red `haul` cards, which the old fixed `COLUMN_FULL=4` rule also alternates to the same counts. Reverting `most = max(4, ceil(n/2))` would not fail it. Use mixed kinds so one side reaches 4 while the other is shorter.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: a mixed ten-card hand, which the old fixed four would split otherwise.

### [ ] [content] measured drift: 32 cells moved, e9bf5e302 to 9e9fe8ad9
- issue: #2412
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run of 2026-12-26 moved 32 cells past the thresholds, all of them at the Saint Beneath's door (bw-k2). The table of before and after is in issue #2412; the numbers are in `docs/reports/measured/history.jsonl` and `latest.md`.
- commits: in `e9bf5e302..9e9fe8ad9`, these touched `axiomancer-mechanics/src/`:
  - 67cfbce22 feat: the Saint's late attacks hit harder, now a Barnacle can be paid off (339.1)
  - 21e7dba9f feat: a Barnacle can be paid off for 15 VITAE (339.1)
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits above and add what it finds here, nothing more.

### [x] [process] `combat.engine.ts:2360`: `payOffBarnacle` guards only `phase-play` and `finalOutcome`, not `mercyCheckOpen`; the paid… (PR #2393 review, 2026-12-26)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2393 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2393#issuecomment-8095485801). `axiomancer-mechanics/src/Combat/combat.engine.ts:2360`: [control] `payOffBarnacle` guards only `phase-play` and `finalOutcome`, not `mercyCheckOpen`; the paid SACRIFICE can open a mercy check, and the sim, CLI and panel loops then keep paying while it is pending.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-27: fixed: `payOffBarnacle` and `payTheToll` now refuse while a mercy check is open; a test pins the Barnacle case.

### [ ] [process] `enemy.library.ts:1886`: The Saint's Tithe (3 to 14 per card) and Pull Under (16/24 to 32/48) get harder, but mobile cannot… (PR #2386 review, 2026-12-26)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2386 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2386#issuecomment-8093114135). `axiomancer-mechanics/src/Enemy/enemy.library.ts:1886`: [control] The Saint's Tithe (3 to 14 per card) and Pull Under (16/24 to 32/48) get harder, but mobile cannot pay a Barnacle until 339.6, so app players get the harder Saint with no counterplay. The 69% figure comes from bots that can pay.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [finding] `combat.cli.ts:321`: `rankedAutoCards` still ranks the Barnacle, so the `--auto` paid-play loop (about line 287) can… (PR #2386 review, 2026-12-26)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2386 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2386#issuecomment-8093114135). `axiomancer-mechanics/src/CLI/combat.cli.ts:321`: [a3:logic][a3:seams] `rankedAutoCards` still ranks the Barnacle, so the `--auto` paid-play loop (about line 287) can pick it. The engine refuses it, state does not change, and the loop spins until `safety` runs out. Only the wind-down drain was filtered.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [process] `combat.engine.ts:2336`: `BARNACLE_PLAY_REFUSAL` tells the player to SACRIFICE 15, but the app has no control to do so until… (PR #2386 review, 2026-12-26)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2386 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2386#issuecomment-8093114135). `axiomancer-mechanics/src/Combat/combat.engine.ts:2336`: [control] `BARNACLE_PLAY_REFUSAL` tells the player to SACRIFICE 15, but the app has no control to do so until 339.6.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [debt] `index.ts:105`: `payOffBarnacle` and `barnaclePayCost` have no mobile consumer, so only the CLI and sim can pay a… (PR #2386 review, 2026-12-26)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2386 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2386#issuecomment-8093114135). `axiomancer-mechanics/src/index.ts:105`: [a1:seams] `payOffBarnacle` and `barnaclePayCost` have no mobile consumer, so only the CLI and sim can pay a Barnacle.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `combat.cli.ts:310`: No test covers the CLI `pay:<uid>` branch, the `payOff` dispatch, the `--auto` pay-off loop or the… (PR #2386 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2386 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2386#issuecomment-8093114135). `axiomancer-mechanics/src/CLI/combat.cli.ts:310`: [tests] No test covers the CLI `pay:<uid>` branch, the `payOff` dispatch, the `--auto` pay-off loop or the wind-down filter.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `combat-cards.test.ts:23`: `parent-tests` reports could-not-fail: the edit only drops the description-length assertion, so the… (PR #2383 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2383 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2383#issuecomment-8088429374). `axiomancer-mobile/state/selectors/__tests__/combat-cards.test.ts:23`: [tests] `parent-tests` reports could-not-fail: the edit only drops the description-length assertion, so the remaining test passes without the change.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-27: fixed: a test pins each card's description to the engine's, red when the mapper blanks it.

### [ ] [finding] `pr-resolve.mjs:534`: `headAge` is the head commit's committer time, not push or PR-open time, so a fresh PR whose commit… (PR #2407 review, 2026-12-26)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2407 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2407#issuecomment-8089580479). `scripts/pr-resolve.mjs:534`: [a1:logic][a1:seams][control] `headAge` is the head commit's committer time, not push or PR-open time, so a fresh PR whose commit predates a long local verify passes the ten-minute guard and gets a premature merge-of-main that restarts its checks.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `pr-resolve.test.mjs:947`: The scan test stubs `headAge` as a constant, so the real `git log %ct` minutes conversion and the… (PR #2407 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2407 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2407#issuecomment-8089580479). `scripts/pr-resolve.test.mjs:947`: [tests] The scan test stubs `headAge` as a constant, so the real `git log %ct` minutes conversion and the new `baseRefName` query field are never exercised.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: `minutesSince` and `RESOLVE_PR_FIELDS` are exported from `pr-resolve.mjs` and tested (the %ct minutes conversion, a real git commit time, the `baseRefName` query field).

### [x] [tests] `loop-pr.test.mjs:395`: The stand-in `gh` test covers only the "unstable" refusal; the `is in clean status` branch and a… (PR #2407 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2407 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2407#issuecomment-8089580479). `scripts/loop-pr.test.mjs:395`: [tests] The stand-in `gh` test covers only the "unstable" refusal; the `is in clean status` branch and a failing plain retry are untested.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: the stand-in `gh` test now drives the `is in clean status` refusal and a failing plain retry (the step exits 1).

### [x] [finding] `combat-playtest.mjs:138`: The built-deck caveat is printed only on the sheet; `renderReport` (line 176) never reads `built`… (PR #2408 review, 2026-12-26)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2408 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2408#issuecomment-8092638006). `scripts/combat-playtest.mjs:138`: [a2:logic][a2:seams] The built-deck caveat is printed only on the sheet; `renderReport` (line 176) never reads `built`, so the committed report shows T's verdict on the Saint row beside the opening-deck new-run number with no note.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: `renderReport` prints the built-deck lines under the chapter line, tested with and without a built row.

### [x] [tests] `CombatBoard.program-cards.test.tsx:147`: The fit check asserts `2 * X_STEP_MIN_W + 4 <= 92` against a hard-coded 92, never the rendered card… (PR #2387 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2387 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2387#issuecomment-8088460614). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.program-cards.test.tsx:147`: [tests] The fit check asserts `2 * X_STEP_MIN_W + 4 <= 92` against a hard-coded 92, never the rendered card width, so it cannot fail if the card or buttons change.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-27: fixed: the fit check reads the rendered ribbon width, not a hard-coded 92.

### [x] [tests] `hazard-hand.engine.test.ts:189`: A6 branches on `preview.locks`, which the source defines as `effects.length > 0`, so the… (PR #2388 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2388 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2388#issuecomment-8092798045). `axiomancer-mobile/state/presenters/__tests__/hazard-hand.engine.test.ts:189`: [tests] A6 branches on `preview.locks`, which the source defines as `effects.length > 0`, so the expectation comes from the code under test; nothing asserts that a half which draws a card or changes a die is locked, or that both branches run.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: which River meadow halves lock is written out, and a draw or a roll must lock.

### [ ] [process] `HazardOverlays.tsx:313`: The detail card now grows with its effect sentences (`HazardCard.tsx:263` uses `minHeight` where it… (PR #2372 review, 2026-12-26)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2372 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2372#issuecomment-8081364735). `axiomancer-mobile/components/hazard/HazardOverlays.tsx:313`: [control] The detail card now grows with its effect sentences (`HazardCard.tsx:263` uses `minHeight` where it was a fixed `height`), but `H` at `HazardCard.tsx:256` still counts only two effect lines. In the flex:1 centred box above `HazardStatKey`, a two-effect card (for example RE-CAST plus a die, with a draw) can exceed the box at 375x667 and clip. The PR has no 375 screenshot and no test measures it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-27: looked at and left open: whether the detail card overflows depends on real text layout, which only a browser run measures.

### [ ] [tests] `audit-flow.test.mjs:158`: A14's "the digest's entry carries the AUDIT line" is not proven by a test of an entry: the test… (PR #2396 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2396 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2396#issuecomment-8088367996). `scripts/audit-flow.test.mjs:158`: [tests] A14's "the digest's entry carries the AUDIT line" is not proven by a test of an entry: the test builds the entry from `flowLine()` itself and parses it, so it checks the parser and its own template.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-26: looked at and left open: no code writes a digest entry (the digest agent writes it from `skills/digest.md`), so a test of a real entry has nothing to run; the parser test is the closest proof.

### [ ] [tests] `audit-flow.test.mjs:155`: The skill-text regexes pin exact prose in `skills/digest.md`; they prove the wording exists, not… (PR #2396 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2396 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2396#issuecomment-8088367996). `scripts/audit-flow.test.mjs:155`: [tests] The skill-text regexes pin exact prose in `skills/digest.md`; they prove the wording exists, not that the line is first in `Needs you` of a real entry.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-26: looked at and left open: same as the :158 row, the entry is agent prose; the wording pin is the only check that can run.

### [x] [tests] `iterate.lanes.md:463`: The Sweep-mode branch-date edit (UTC day) is a prose change on a path no `verify-*` workflow… (PR #2396 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2396 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2396#issuecomment-8088367996). `skills/iterate.lanes.md:463`: [tests] The Sweep-mode branch-date edit (UTC day) is a prose change on a path no `verify-*` workflow covers, with no test in the diff. Low risk.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: `audit-sweep-due.test.mjs` pins the lane's branch template and UTC-date wording against `sweepBranch`.

### [ ] [finding] `pr-file-meds.mjs:152`: The echo match is a bare substring of the test path, base name and tested file name against all… (PR #2375 review, 2026-12-26)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2375 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2375#issuecomment-8084776626). `scripts/pr-file-meds.mjs:152`: [a1:logic][a1:seams][control] The echo match is a bare substring of the test path, base name and tested file name against all ticked-row text, with no tie to a backfill and no word boundary. A genuine "could-not-fail" MED on a new test is dropped whenever the PR ticks any row naming the tested file, and a `pass` verdict is final. `a.ts` matches inside `data.ts`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `pr-file-meds.test.mjs:455`: The git-reading `ticked()` is imported by no test; `run` tests inject a fake. (PR #2375 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2375 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2375#issuecomment-8084776626). `scripts/pr-file-meds.test.mjs:455`: [tests] The git-reading `ticked()` is imported by no test; `run` tests inject a fake. A wrong merge-subject regex or a swallowed git error disables the feature with every test green.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: a test runs the real `ticked()` over a scratch git repo (squash subject, unknown PR, git error).

### [x] [tests] `CombatEncounterPanel.tsx:300`: The new `if (relicOnly) save()` in `applyHazardOutcome` has no test that fails without it; the… (PR #2380 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2380 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2380#issuecomment-8090679670). `axiomancer-mobile/components/combat/encounter/CombatEncounterPanel.tsx:300`: [tests] The new `if (relicOnly) save()` in `applyHazardOutcome` has no test that fails without it; the elite-relic test calls `settleEliteRelicAction` directly, so XP and shillings saved with the owed relic are unpinned.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-27: fixed: the endcombat-routing test saves a relic-only hazard win and reads the saved state.

### [ ] [tests] `combat-round-looks.test.mjs:55`: The node test covers only the pure judges and a stub-page `bossCardFits`. (PR #2401 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2401 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2401#issuecomment-8089194210). `axiomancer-mobile/scripts/combat-round-looks.test.mjs:55`: [tests] The node test covers only the pure judges and a stub-page `bossCardFits`. The browser-side reads (`measureBossCard`, `watchFoeCells`, the `foe.hits/struck/ends/acted` wiring, the new `bossCards.length` fail) are untested here, and the PR says the two browser checks were never run. A wrong selector or counter would show only as a red or false-green CI run after merge.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-28: looked at and left open: `measureBossCard`, `watchFoeCells`, `takeFoeCells` and `waitForFoeRow` are now covered by stub-page cases in `combat-round-looks.test.mjs`; what stays is the wiring inside `combat-round-e2e.mjs` (`foe.hits/struck/ends/acted`) and `act1-walk-e2e.mjs` (`bossCards.length` fail), which are top-level browser scripts with no importable seam, so it needs a refactor or a browser run.

### [x] [debt] `iterate.lanes.md:467`: The lane passes the pick's area to `loop-land.mjs open --area`, but the script returns `engine`… (PR #2376 review, 2026-12-26)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2376 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2376#issuecomment-8087284343). `skills/iterate.lanes.md:467`: [a1:seams][control] The lane passes the pick's area to `loop-land.mjs open --area`, but the script returns `engine`, `mobile`, `loop` or `other` and `AREAS` accepts only `combat, cards, ui, mobile, ci, loop`; an `engine` or `other` sweep fails at land time with no mapping given.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: `pick` now returns `landArea` (engine to combat, mobile to ui, loop and other to loop), the lane passes it to `--area`, and a test checks every value is in loop-land's AREAS.

### [x] [tests] `game.cli.ts:763`: The CLI Save and Load tab change has no test beside it; reverting it leaves every test in the diff… (PR #2374 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2374 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2374#issuecomment-8084836689). `axiomancer-mechanics/src/CLI/game.cli.ts:763`: [tests] The CLI Save and Load tab change has no test beside it; reverting it leaves every test in the diff green.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: `game.cli.save-load.engine.test.ts` drives the Save and Load tabs through `runGameCli`: the held random state is written while a place is owed, the live one otherwise, and the hold is neither saved nor kept by a load.

### [x] [tests] `store-actions.ts:231`: No test enters a labyrinth room and reloads; dropping the `holdArrivalRng` call leaves every test… (PR #2374 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2374 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2374#issuecomment-8084836689). `axiomancer-mobile/state/labyrinth/store-actions.ts:231`: [tests] No test enters a labyrinth room and reloads; dropping the `holdArrivalRng` call leaves every test green.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: `labyrinth.flow.engine.test.ts` now enters a room through `labyrinthMoveAction` and checks `arrivalRng` holds the pre-move random state and `savedRngState` returns it; dropping the `holdArrivalRng` call fails it.

### [x] [tests] `walk-back.FW1a.test.tsx:216`: A6 is ticked but cannot exercise its claim: on the Breakwater every acts-again place is a dead end… (PR #2373 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2373 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2373#issuecomment-8083370616). `axiomancer-mobile/state/e2e/walk-back.FW1a.test.tsx:216`: [tests] A6 is ticked but cannot exercise its claim: on the Breakwater every acts-again place is a dead end (the PR body says so), so no walk crosses a village, door or errand. The loop only re-checks the engine's `roadRouteTo`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-26: looked at and left open: still true, and the fix is not in the test. On the Breakwater no acting place is crossed, so the loop proves nothing; a probe over every non-labyrinth map showed routes that do cross an acting place on beacon-crags and lantern-deep (`roadRouteTo` steps through any spent node), so a real A6 test needs the map-engine route rule settled first (World/**, mechanics).
- closed 2026-12-26: fixed: spec 338 settles the rule ("On the way, nothing opens"), and A6 now walks every route on the Beacon Crags and the Lantern Deep that crosses the village in the middle of the road: the walk passes it, opens nothing and leaves it acting.

### [x] [finding] `defeat-screen.engine.ts:112`: `moveHit` sums `amount + blocked`, but the turn record caps each loss at the VITAE left, so an… (PR #2371 review, 2026-12-26)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2371 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2371#issuecomment-8079344696). `axiomancer-mobile/state/presenters/defeat-screen.engine.ts:112`: [a1:logic][a1:seams][control] `moveHit` sums `amount + blocked`, but the turn record caps each loss at the VITAE left, so an overkilling last blow reads low and `eachOf` prints a wrong "N each" and "x N" (5 Curses at 16 with 50 VITAE left prints 10 each), or drops "each" when the capped figure does not divide evenly.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-26: looked at and left open: still true, but the turn record keeps only the capped loss, so the presenter cannot recover the swing; the fix is a record field for the uncapped hit in `combat.turn-records.ts` (mechanics), and hiding "each" on every fatal blow in the presenter would drop the feature the screen is for.
- closed 2026-12-26: fixed: a loss keeps what it swung for past the last VITAE (`CombatTurnLoss.overkill`), and `moveHit` counts it, so five Curses at 16 with 50 VITAE left read 16 each.

### [x] [finding] `defeat-screen.engine.ts:117`: `eachOf` divides the whole swing by the Curses counted, but for the `assess` and `garnish` riders… (PR #2371 review, 2026-12-26)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2371 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2371#issuecomment-8079344696). `axiomancer-mobile/state/presenters/defeat-screen.engine.ts:117`: [a1:logic] `eachOf` divides the whole swing by the Curses counted, but for the `assess` and `garnish` riders the counted Barnacles are Liens in hand and the hit is base + perScrap + perLien x Liens, so "3 Barnacles, 4 each" prints where each added 2.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-26: looked at and left open: still true, but the record's `cursesCounted` ids cannot tell a `curse-count-hit` count from the Barnacles of an `assess` or `garnish` rider (both read as `barnacle`); the fix is the rider kind or the per-Curse hit on the turn record (mechanics), not the presenter.
- closed 2026-12-26: fixed: the turn record says when the counted Curses only added to the move's own hit (`cursesAddOn`, for `assess` and `garnish`), and the screen then names the count with no "each".

### [x] [tests] `CombatSummaryModal.test.tsx:137`: `parent-tests` reports `could-not-fail` for A14 (this is the only test it names), but A14 claims… (PR #2371 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2371 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2371#issuecomment-8079344696). `axiomancer-mobile/components/combat/encounter/__tests__/CombatSummaryModal.test.tsx:137`: [tests] `parent-tests` reports `could-not-fail` for A14 (this is the only test it names), but A14 claims the spared ending is unchanged, so passing before and after is expected, hence MED, not HIGH. Nothing here pins the new panel routing that keeps a spared foe off `DefeatScreen`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: the Spare case in `CombatEncounterPanel.aftermath-line.test.tsx` now asserts the summary shows and `defeat-screen` is absent; routing a spared foe to `DefeatScreen` fails it.

### [x] [tests] `turn-records.engine.test.ts:105`: A7 asserts `healed >= 0` only; nothing requires that any turn in the 200 fights healed, so the… (PR #2370 review, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2370 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2370#issuecomment-8076760110). `axiomancer-mechanics/src/Combat/e2e/turn-records.engine.test.ts:105`: [tests] A7 asserts `healed >= 0` only; nothing requires that any turn in the 200 fights healed, so the "plus healing" half of the invariant may never be exercised.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: A7 now requires that more than 50 turns of the 200 fights healed (274 of 807 do), so the healing half of the sum is exercised.

### [x] [tests] `telemetry.test.mjs:480`: The new half-written-state test passes on the merge base and the PR does not change telemetry.mjs… (PR #2366 review, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2366 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2366#issuecomment-8074621481). `.claude/hooks/telemetry.test.mjs:480`: [tests] The new half-written-state test passes on the merge base and the PR does not change telemetry.mjs, so it pins existing behaviour and cannot catch a regression in this change.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: backfill echo of the rows #2366 ticked; the filer now leaves these alone (340.1)

### [x] [tests] `plan-check.test.mjs:1`: could-not-fail: the new footgun-cap cases pass on the base because no plan-check source is in the… (PR #2366 review, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2366 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2366#issuecomment-8074621481). `scripts/__tests__/plan-check.test.mjs:1`: [tests] could-not-fail: the new footgun-cap cases pass on the base because no plan-check source is in the diff.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: backfill echo of the rows #2366 ticked; the filer now leaves these alone (340.1)

### [x] [tests] `narrative-extract.test.mjs:1`: could-not-fail: the new --check exit 0/1 case passes on the base; narrative-extract.mjs is… (PR #2366 review, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2366 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2366#issuecomment-8074621481). `scripts/narrative-extract.test.mjs:1`: [tests] could-not-fail: the new --check exit 0/1 case passes on the base; narrative-extract.mjs is unchanged.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: backfill echo of the rows #2366 ticked; the filer now leaves these alone (340.1)

### [x] [tests] `retro-report.test.mjs:1`: could-not-fail: the merged-PR count cases pass on the base because retro-report.mjs is not in the… (PR #2366 review, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2366 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2366#issuecomment-8074621481). `scripts/plan/retro-report.test.mjs:1`: [tests] could-not-fail: the merged-PR count cases pass on the base because retro-report.mjs is not in the diff; scripts/pr-retro.test.mjs (--dry-run) and scripts/skill-tune/card-reserve.test.mjs (shuffled A/B ballots) have the same result.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: backfill echo of the rows #2366 ticked; the filer now leaves these alone (340.1)

### [x] [process] `index.tsx:151`: The shadow guard `picture !== null && !wholePicture` also draws it under the goods moment's gold… (PR #2356 review, 2026-12-25)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2356 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2356#issuecomment-8072120484). `axiomancer-mobile/app/cache/index.tsx:151`: [control][tests] The shadow guard `picture !== null && !wholePicture` also draws it under the goods moment's gold hoard, and `cache-goods.png` was not re-stamped; the `cache-shadow` view and its condition also have no test. Gate on `vm.moment === 'choice'` or re-stamp, and pin it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-25: left open. The cache screen was redrawn on main after this row was filed (the chest and the hoard now stand in the place the cache was found), and the goods screenshot was re-stamped with the shadow under the hoard. Tests now pin the shadow present on the choice moment and absent on the card moment. Whether the hoard keeps the shadow is T's call on the look.
- closed 2026-12-27: T's ruling: the hoard keeps the shadow under it. The chest screen stays as it is.

### [x] [finding] `inventory.engine.ts:665`: The set row still offers sets whose pieces are all worn (`ownedSets` counts worn), but… (PR #2352 review, 2026-12-25)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2352 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2352#issuecomment-8068997660). `axiomancer-mobile/state/presenters/inventory.engine.ts:665`: [a2:logic][a2:seams] The set row still offers sets whose pieces are all worn (`ownedSets` counts worn), but `carriedRows` drops worn rows, so picking such a set shows a blank grid with no empty message.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed in 336.8: the grid says "every piece of this set is worn." for such a set; the set's button stays.

### [x] [tests] The satchel's reviews: ten MEDs in one row (PR #2344, #2345, #2349, #2352 and #2353 reviews, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MEDs from five `pass` verdicts, word for word: `scripts/pr-file-meds.mjs` files a finding again unless its `file:line` and text both stand here, so do not reword them while those merges are recent. From #2344 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2344#issuecomment-8065916590): (1) `axiomancer-mobile/components/inventory/__tests__/SatchelWindow.test.tsx:94`: [tests] A5 (no piece name cut off) is only checked by pane-width arithmetic and a constant `numberOfLines`; nothing measures a name against the pane or the 12pt to 8pt step-down. The browser e2e that does is run by no `verify-*` workflow. (2) `axiomancer-mobile/components/inventory/__tests__/SatchelWindow.test.tsx:63`: [tests] The pane accessibility label and the set-line `a11yLabel` are rendered but never asserted; a wording change or duplicated labels would pass. From #2345 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2345#issuecomment-8067442937): (3) `axiomancer-mobile/state/presenters/inventory.engine.ts:667`: [control] `isEmpty` is still `rows.length === 0` over all tabs, but the satchel now opens on Gear. A player holding only phials, sealed things or stuff, or a set filter that matches nothing, gets empty `items` with `isEmpty` false, so `ItemGrid.tsx:60` draws a blank panel with no empty-sack message. No test or baseline covers it. (4) `axiomancer-mobile/scripts/act1-walk-e2e.mjs:357`: [tests] The new `tab-consumable` tap has no test beside it, and the PR body says the walk never drank, so the added lines never ran. Two readers confirmed the testID matches `InventoryTabs` on reading. From #2349 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2349#issuecomment-8068328991): (5) `axiomancer-mobile/components/inventory/ItemGrid.tsx:100`: [a1:logic][control] The open ItemCard renders above the scroll box as an unconstrained non-scrolling sibling; a tall card at 360/375 can squeeze the grid or push USE/DISCARD under the dock. Untested at small viewports. (6) `axiomancer-mobile/components/inventory/ItemGrid.tsx:90`: [control] The empty line is driven only by the presenter `isEmpty` (all tabs); a tab or set filter with no carried pieces (all gear worn, only phials carried; a set chip whose pieces are all worn) renders a blank panel with no message. (7) `axiomancer-mobile/components/inventory/__tests__/ItemGrid.test.tsx:170`: [tests] A10 "three full rows at 360 by 740" is not derived (panel height hand-set to 3*57), and "36 pieces scroll" is not asserted (RN renders every child). (8) `axiomancer-mobile/components/inventory/__tests__/ItemGrid.test.tsx:140`: [tests] A9 "six across" is checked only via container and cell width; no test shows a seventh cell wrapping to a second row. From #2352 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2352#issuecomment-8068997660): (9) `axiomancer-mobile/components/inventory/__tests__/ItemGrid.test.tsx:1`: [tests] `parent-tests` reports `could-not-fail`: the diff only drops removed props, so the test passes on the old code and pins nothing new. From #2353 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2353#issuecomment-8072939095): (10) `PR body:Acceptance A14`: [tests] The named test (`state-fixture.engine.test.ts`) checks only the two fixtures' contents in the registry. It does not check that `fixture-gallery.mjs`, `smoke-screens.mjs` or `smoke-routes-for.mjs` list them, so dropping either from the gallery or the visual set would still pass. "No file imports a deleted component" is proven only by the typecheck, not by that test.
- next: `/iterate`: verify each finding on `main` (336.5 removed the card in 5; #2352's review found 6 again for a set worn whole), then fix it or close it as not reproduced.
- note 2026-12-25: partly fixed: (1) both verify workflows now run `e2e:dock-drag`; (2) the pane and set-line labels are asserted; (8) the seventh-cell wrap is asserted; (10) both satchel fixtures are pinned in the visual set, the gallery and the route picker; (7) the pieces are asserted to sit in a scroll view with scrolling on. Still open: (3) and (6) wait on the planned panel work and its wording; (4) `mendIfLow` sits in a walk script that runs on import, so a test needs that script split or a browser walk; (7) three full rows at 360 by 740 needs real layout; (5) was already fixed and (9) is not actionable.
- closed 2026-12-26: fixed, the four that were left: (3) and (6) by #2362 (`isEmpty` reads the rows on show and each empty filter says why); (4) the walk's potion stop is `scripts/mend-if-low.mjs`, tested without a browser, and the satchel screen's test drinks a stack by the same taps; (7) `e2e:dock-drag` measures three full rows of six at 360x740 in a real browser. (9) asked for nothing.

### [x] [tests] `CombatEncounterPanel.boss-card.test.tsx:69`: Expected level and VITAE are read from the card's own accessibilityLabel, so the test never checks… (PR #2347 review, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2347 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2347#issuecomment-8068052386). `axiomancer-mobile/components/combat/encounter/__tests__/CombatEncounterPanel.boss-card.test.tsx:69`: [tests] Expected level and VITAE are read from the card's own accessibilityLabel, so the test never checks them against the enemy's real values; `toContain` on single digits is loose.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Level and VITAE are now asserted against the staged enemy's own level and health, exactly, in both label and body.

### [x] [tests] `CombatEncounterPanel.boss-card.test.tsx:79`: A2 is pinned only by style and child-order props; nothing renders or measures at 360x740 or 390x844. (PR #2347 review, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2347 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2347#issuecomment-8068052386). `axiomancer-mobile/components/combat/encounter/__tests__/CombatEncounterPanel.boss-card.test.tsx:79`: [tests] A2 is pinned only by style and child-order props; nothing renders or measures at 360x740 or 390x844.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-26: looked at and left open: a measure at 360x740 and 390x844 needs a rendered layout (a browser or a visual baseline); jest's renderer has no layout engine, so a test here can only repeat the style and child-order props it already pins.
- closed 2026-12-26: fixed: the Act 1 browser walk measures the boss's title card at 360x740 and 390x844 (`scripts/boss-card-fit.mjs`) and fails when the hint starts above the foot of the figure's box or the card runs off the screen.

### [x] [finding] `release-apk.mjs:64`: `eas build:list` has no `--limit`, so only about 10 builds are listed; a tag whose production build… (PR #2334 review, 2026-12-25) (shipped: `--limit 100`, pinned by `buildListArgs`)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2334 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2334#issuecomment-8056140939). `scripts/release-apk.mjs:64`: [a1:logic][a1:seams][control] `eas build:list` has no `--limit`, so only about 10 builds are listed; a tag whose production build is older is refused with "no finished Android production build" (fails closed, but refuses older releases).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `release-apk.test.mjs:20`: Only the pure helpers are tested; `main()`'s refuse-and-exit-1 path and the upload path are… (PR #2334 review, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2334 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2334#issuecomment-8056140939). `scripts/release-apk.test.mjs:20`: [tests] Only the pure helpers are tested; `main()`'s refuse-and-exit-1 path and the upload path are unpinned.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: main() exported with injectable exec/fetch/log/error and returns the exit code (the CLI sets process.exitCode); refusal, upload, failed download and usage paths are tested.

### [ ] [tests] `PR body:15`: A7 is ticked `[x]` as "attaches its APK" but the named test never runs `main()`, and the PR body… (PR #2334 review, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2334 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2334#issuecomment-8056140939). `PR body:15`: [tests] A7 is ticked `[x]` as "attaches its APK" but the named test never runs `main()`, and the PR body says the v0.7.0 run did not happen.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-25: partly fixed: `main()` in `scripts/release-apk.mjs` runs under test now (refusal, upload, failed download, usage). Still open: The merged PR body cannot be edited into truth (not actionable), and the real v0.7.0 run needs EXPO_TOKEN and the network: not run; nothing records that it ever was.

### [x] [finding] `FeedbackSheet.tsx:57`: An in-flight send is not cancelled when the sheet closes: it resolves after the close reset and… (PR #2332 review, 2026-12-25)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2332 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2332#issuecomment-8054913903). `axiomancer-mobile/components/menu/FeedbackSheet.tsx:57`: [a1:logic][control] An in-flight send is not cancelled when the sheet closes: it resolves after the close reset and sets `failed` on the closed sheet (a reopened empty form shows "Not sent"), and a late `true` closes and thanks a reopened sheet.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: A send that resolves after the sheet was closed is ignored: no status on the reopened sheet, no close or thanks. Consequence: a cancelled send that does succeed shows no thanks.

### [x] [process] `SettingsBody.tsx:218`: `FEEDBACK_ENABLED` is always true but `sendFeedback` returns false with no request when… (PR #2332 review, 2026-12-25)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2332 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2332#issuecomment-8054913903). `axiomancer-mobile/components/settings/SettingsBody.tsx:218`: [control] `FEEDBACK_ENABLED` is always true but `sendFeedback` returns false with no request when `puzzleApiConfig()` is null (dev, web, builds before 163.2's token), so the row shows and every submit says "Not sent".
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-25: looked at and left open: a product choice for T. Hiding the row where no API is configured removes feedback from the TestFlight beta, which by design never gets the token; the other way is to give beta the token.
- closed 2026-12-27: T's ruling: hide it where it can't send. SETTINGS shows the FEEDBACK section only when the build carries the API's address and token (`canSendFeedback()`); dev, web and TestFlight builds don't show it.

### [x] [tests] `settings.screen.test.tsx:200`: The sending line and the disabled-while-sending double-post guard are never asserted; the mock… (PR #2332 review, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2332 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2332#issuecomment-8054913903). `axiomancer-mobile/state/e2e/settings.screen.test.tsx:200`: [tests] The sending line and the disabled-while-sending double-post guard are never asserted; the mock resolves at once.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Deferred-promise test: sending line shown, SUBMIT disabled, one post after a second press.

### [x] [tests] `settings.screen.test.tsx:209`: The rejected-promise path of `FeedbackSheet.submit` has no test, and there is no FeedbackSheet unit… (PR #2332 review, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2332 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2332#issuecomment-8054913903). `axiomancer-mobile/state/e2e/settings.screen.test.tsx:209`: [tests] The rejected-promise path of `FeedbackSheet.submit` has no test, and there is no FeedbackSheet unit test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Rejecting-post test: failed line, draft kept, SUBMIT re-armed.

### [x] [tests] `pressable-names.test.tsx:119`: `parent-tests` reports could-not-fail; the edit is a type-only adaptation that asserts nothing… (PR #2332 review, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2332 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2332#issuecomment-8054913903). `axiomancer-mobile/components/__tests__/pressable-names.test.tsx:119`: [tests] `parent-tests` reports could-not-fail; the edit is a type-only adaptation that asserts nothing about the change.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: no change needed: the edit is a type cast; the assertions still check the role and label of the kit pressable.

### [x] [debt] `digest.md:79`: The /digest recipe calls `compare()` without `splitExpected` or `expected-drift.json`, so… (PR #2327 review, 2026-12-24)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2327 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2327#issuecomment-8045776346). `skills/digest.md:79`: [a1:seams][control] The /digest recipe calls `compare()` without `splitExpected` or `expected-drift.json`, so `renderDigestSection` (`scripts/measured-compare.mjs:459`) still lists a brief-named drift as "each filed as a `[content]` AUDIT row" when the run filed none. The DevLog is published. Latent while the file is `[]`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: the `/digest` recipe reads `expected-drift.json` and renders only the drifts `splitExpected` leaves to file.

### [x] [tests] `measured-compare.test.mjs:337`: The wiring in `scripts/measured-truth.mjs` (read of `expected-drift.json`, the… (PR #2327 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2327 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2327#issuecomment-8045776346). `scripts/measured-compare.test.mjs:337`: [tests] The wiring in `scripts/measured-truth.mjs` (read of `expected-drift.json`, the `expectedEntryProblem` throw, the `splitExpected` call) is untested; `measured-land.test.mjs` fails in this sandbox before and after.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Tests cover reading expected-drift.json, the bad-entry throw (nothing written) and splitExpected keeping a named drift out of AUDIT.

### [x] [tests] `telemetry.mjs:240`: The temp-file-plus-rename change to `writeState` has no test, and `.claude/hooks/` is covered by no… (PR #2321 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2321 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2321#issuecomment-8045096118). `.claude/hooks/telemetry.mjs:240`: [tests][a3:logic] The temp-file-plus-rename change to `writeState` has no test, and `.claude/hooks/` is covered by no `verify-*` workflow.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: A preload makes the state write die half way; asserts the old state is unchanged and no .tmp is left.

### [x] [tests] `measured-truth.mjs:132`: `openDriftIssues` now lists by `--label loop:opened` and no test in the diff reaches it. (PR #2321 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2321 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2321#issuecomment-8045096118). `scripts/measured-truth.mjs:132`: [tests] `openDriftIssues` now lists by `--label loop:opened` and no test in the diff reaches it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: The gh stub asserts the exact 'issue list ... --label loop:opened' arguments.

### [x] [tests] `check-e2e-script-paths.test.mjs:24`: `parent-tests` reports `could-not-fail`: the new case passes on the merge base because the PR… (PR #2321 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2321 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2321#issuecomment-8045096118). `scripts/check-e2e-script-paths.test.mjs:24`: [tests] `parent-tests` reports `could-not-fail`: the new case passes on the merge base because the PR changes no source in the script.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: no change needed: the case is a real assertion over `run()`; it passes on the merge base only because it adds coverage for unchanged source.

### [x] [tests] `stat-scaling.engine.test.ts:247`: New Pledge case is `could-not-fail`: it passes at the merge base, and the case at line 233 already… (PR #2320 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2320 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2320#issuecomment-8044488630). `axiomancer-mechanics/src/Combat/e2e/stat-scaling.engine.test.ts:247`: [tests][control] New Pledge case is `could-not-fail`: it passes at the merge base, and the case at line 233 already pins the same `paidSummary`; only the `paidFaceLine` assertion is new.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Folded the paidFaceLine assertion into the earlier Pledge case, deleted the duplicate case and its now unused import.

### [x] [process] `stat-scaling.ts:183`: The diff changes only a comment, but the PR body and AUDIT note say `scaleCardForStats` "now keeps"… (PR #2320 review, 2026-12-24)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2320 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2320#issuecomment-8044488630). `axiomancer-mechanics/src/Combat/stat-scaling.ts:183`: [control] The diff changes only a comment, but the PR body and AUDIT note say `scaleCardForStats` "now keeps" the sentence; the guard was already on main.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: not actionable: the finding is about #2320's PR body, which cannot change; the guard it describes is on the tree in `scaleCardForStats`.

### [x] [content] measured drift: bw-k2/saint-beneath grey winRate 100% -> 7% (even, 2026-12-24)
- issue: #2289
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for bw-k2/saint-beneath with the grey deck (even spread) from 100% at a45f47c9f to 7% at bd100a8 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 100% -> 18% at bd100a8
- evidence 2026-12-24: body 99% -> 30% at bd100a8
- closed 2026-12-25: explained, not an unplanned drift: the Saint Beneath was rebuilt in 6fba5670 (three Barnacles), and 0f7b4d3c holds his door to a drafted deck; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-k2/saint-beneath grey lowestVitaeFractionP10 0.54 -> 0.00 (even, 2026-12-24)
- issue: #2290
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-k2/saint-beneath with the grey deck (even spread) from 0.54 at a45f47c9f to 0.00 at bd100a8 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 0.55 -> 0.00 at bd100a8
- evidence 2026-12-24: body 0.55 -> 0.00 at bd100a8
- closed 2026-12-25: explained, not an unplanned drift: the Saint Beneath was rebuilt in 6fba5670 (three Barnacles), and 0f7b4d3c holds his door to a drafted deck; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-k2/saint-beneath blood-price winRate 93% -> 19% (even, 2026-12-24)
- issue: #2291
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for bw-k2/saint-beneath with the blood-price deck (even spread) from 93% at a45f47c9f to 19% at bd100a8 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 94% -> 18% at bd100a8
- evidence 2026-12-24: body 93% -> 20% at bd100a8
- closed 2026-12-25: explained, not an unplanned drift: the Saint Beneath was rebuilt in 6fba5670 (three Barnacles), and 0f7b4d3c holds his door to a drafted deck; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-k2/saint-beneath blood-price lowestVitaeFractionP10 0.21 -> 0.00 (even, 2026-12-24)
- issue: #2292
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-k2/saint-beneath with the blood-price deck (even spread) from 0.21 at a45f47c9f to 0.00 at bd100a8 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 0.30 -> 0.00 at bd100a8
- evidence 2026-12-24: body 0.27 -> 0.00 at bd100a8
- closed 2026-12-25: explained, not an unplanned drift: the Saint Beneath was rebuilt in 6fba5670 (three Barnacles), and 0f7b4d3c holds his door to a drafted deck; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-k2/saint-beneath elementalist lowestVitaeFractionP10 0.80 -> 0.36 (even, 2026-12-24)
- issue: #2293
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-k2/saint-beneath with the elementalist deck (even spread) from 0.80 at a45f47c9f to 0.36 at bd100a8 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 0.83 -> 0.33 at bd100a8
- evidence 2026-12-24: body 0.84 -> 0.42 at bd100a8
- closed 2026-12-25: explained, not an unplanned drift: the Saint Beneath was rebuilt in 6fba5670 (three Barnacles), and 0f7b4d3c holds his door to a drafted deck; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-k2/saint-beneath defender winRate 100% -> 83% (even, 2026-12-24)
- issue: #2294
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for bw-k2/saint-beneath with the defender deck (even spread) from 100% at a45f47c9f to 83% at bd100a8 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 100% -> 83% at bd100a8
- evidence 2026-12-24: body 100% -> 81% at bd100a8
- closed 2026-12-25: explained, not an unplanned drift: the Saint Beneath was rebuilt in 6fba5670 (three Barnacles), and 0f7b4d3c holds his door to a drafted deck; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-k2/saint-beneath defender lowestVitaeFractionP10 0.79 -> 0.00 (even, 2026-12-24)
- issue: #2295
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-k2/saint-beneath with the defender deck (even spread) from 0.79 at a45f47c9f to 0.00 at bd100a8 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 0.76 -> 0.00 at bd100a8
- evidence 2026-12-24: body 0.74 -> 0.00 at bd100a8
- closed 2026-12-25: explained, not an unplanned drift: the Saint Beneath was rebuilt in 6fba5670 (three Barnacles), and 0f7b4d3c holds his door to a drafted deck; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-k2/saint-beneath merciful winRate 95% -> 48% (even, 2026-12-24)
- issue: #2296
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for bw-k2/saint-beneath with the merciful deck (even spread) from 95% at a45f47c9f to 48% at bd100a8 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 96% -> 46% at bd100a8
- evidence 2026-12-24: body 95% -> 46% at bd100a8
- closed 2026-12-25: explained, not an unplanned drift: the Saint Beneath was rebuilt in 6fba5670 (three Barnacles), and 0f7b4d3c holds his door to a drafted deck; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-k2/saint-beneath merciful lowestVitaeFractionP10 0.58 -> 0.00 (even, 2026-12-24)
- issue: #2297
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-k2/saint-beneath with the merciful deck (even spread) from 0.58 at a45f47c9f to 0.00 at bd100a8 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 0.61 -> 0.00 at bd100a8
- evidence 2026-12-24: body 0.56 -> 0.00 at bd100a8
- closed 2026-12-25: explained, not an unplanned drift: the Saint Beneath was rebuilt in 6fba5670 (three Barnacles), and 0f7b4d3c holds his door to a drafted deck; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-k2/saint-beneath blood-price+half winRate 94% -> 20% (even, 2026-12-24)
- issue: #2298
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for bw-k2/saint-beneath with the blood-price+half deck (even spread) from 94% at a45f47c9f to 20% at bd100a8 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 93% -> 24% at bd100a8
- evidence 2026-12-24: body 92% -> 25% at bd100a8
- closed 2026-12-25: explained, not an unplanned drift: the Saint Beneath was rebuilt in 6fba5670 (three Barnacles), and 0f7b4d3c holds his door to a drafted deck; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-k2/saint-beneath blood-price+half lowestVitaeFractionP10 0.33 -> 0.00 (even, 2026-12-24)
- issue: #2299
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-k2/saint-beneath with the blood-price+half deck (even spread) from 0.33 at a45f47c9f to 0.00 at bd100a8 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 0.36 -> 0.00 at bd100a8
- evidence 2026-12-24: body 0.32 -> 0.00 at bd100a8
- closed 2026-12-25: explained, not an unplanned drift: the Saint Beneath was rebuilt in 6fba5670 (three Barnacles), and 0f7b4d3c holds his door to a drafted deck; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-k2/saint-beneath grey+bare winRate 100% -> 0% (even, 2026-12-24)
- issue: #2300
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for bw-k2/saint-beneath with the grey+bare deck (even spread) from 100% at a45f47c9f to 0% at bd100a8 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 100% -> 5% at bd100a8
- evidence 2026-12-24: body 100% -> 14% at bd100a8
- closed 2026-12-25: explained, not an unplanned drift: the Saint Beneath was rebuilt in 6fba5670 (three Barnacles), and 0f7b4d3c holds his door to a drafted deck; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-k2/saint-beneath grey+bare lowestVitaeFractionP10 0.49 -> 0.00 (even, 2026-12-24)
- issue: #2301
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-k2/saint-beneath with the grey+bare deck (even spread) from 0.49 at a45f47c9f to 0.00 at bd100a8 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 0.51 -> 0.00 at bd100a8
- evidence 2026-12-24: body 0.54 -> 0.00 at bd100a8
- closed 2026-12-25: explained, not an unplanned drift: the Saint Beneath was rebuilt in 6fba5670 (three Barnacles), and 0f7b4d3c holds his door to a drafted deck; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-k2/saint-beneath grey+bare meanRounds 32.6 -> 26.3 (even, 2026-12-24)
- issue: #2302
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-k2/saint-beneath with the grey+bare deck (even spread) from 32.6 at a45f47c9f to 26.3 at bd100a8 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 25.8 -> 22.7 at bd100a8
- closed 2026-12-25: explained, not an unplanned drift: the Saint Beneath was rebuilt in 6fba5670 (three Barnacles), and 0f7b4d3c holds his door to a drafted deck; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-k2/saint-beneath elementalist~20of30 winRate 100% -> 86% (even, 2026-12-24)
- issue: #2303
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for bw-k2/saint-beneath with the elementalist~20of30 deck (even spread) from 100% at a45f47c9f to 86% at bd100a8 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 100% -> 85% at bd100a8
- evidence 2026-12-24: body 100% -> 85% at bd100a8
- closed 2026-12-25: explained, not an unplanned drift: the Saint Beneath was rebuilt in 6fba5670 (three Barnacles), and 0f7b4d3c holds his door to a drafted deck; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-k2/saint-beneath elementalist~20of30 lowestVitaeFractionP10 0.82 -> 0.00 (even, 2026-12-24)
- issue: #2304
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-k2/saint-beneath with the elementalist~20of30 deck (even spread) from 0.82 at a45f47c9f to 0.00 at bd100a8 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 0.81 -> 0.00 at bd100a8
- evidence 2026-12-24: body 0.81 -> 0.00 at bd100a8
- closed 2026-12-25: explained, not an unplanned drift: the Saint Beneath was rebuilt in 6fba5670 (three Barnacles), and 0f7b4d3c holds his door to a drafted deck; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-k2/saint-beneath elementalist~20of30 meanRounds 7.9 -> 10.2 (even, 2026-12-24)
- issue: #2305
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-k2/saint-beneath with the elementalist~20of30 deck (even spread) from 7.9 at a45f47c9f to 10.2 at bd100a8 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 7.6 -> 9.8 at bd100a8
- evidence 2026-12-24: body 7.4 -> 9.8 at bd100a8
- closed 2026-12-25: explained, not an unplanned drift: the Saint Beneath was rebuilt in 6fba5670 (three Barnacles), and 0f7b4d3c holds his door to a drafted deck; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-k2/saint-beneath defender~20of30 winRate 100% -> 83% (even, 2026-12-24)
- issue: #2306
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for bw-k2/saint-beneath with the defender~20of30 deck (even spread) from 100% at a45f47c9f to 83% at bd100a8 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 100% -> 82% at bd100a8
- evidence 2026-12-24: body 100% -> 81% at bd100a8
- closed 2026-12-25: explained, not an unplanned drift: the Saint Beneath was rebuilt in 6fba5670 (three Barnacles), and 0f7b4d3c holds his door to a drafted deck; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-k2/saint-beneath defender~20of30 lowestVitaeFractionP10 0.77 -> 0.00 (even, 2026-12-24)
- issue: #2307
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-k2/saint-beneath with the defender~20of30 deck (even spread) from 0.77 at a45f47c9f to 0.00 at bd100a8 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 0.77 -> 0.00 at bd100a8
- evidence 2026-12-24: body 0.74 -> 0.00 at bd100a8
- closed 2026-12-25: explained, not an unplanned drift: the Saint Beneath was rebuilt in 6fba5670 (three Barnacles), and 0f7b4d3c holds his door to a drafted deck; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-k2/saint-beneath merciful~20of30 winRate 100% -> 48% (even, 2026-12-24)
- issue: #2308
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for bw-k2/saint-beneath with the merciful~20of30 deck (even spread) from 100% at a45f47c9f to 48% at bd100a8 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 99% -> 51% at bd100a8
- evidence 2026-12-24: body 99% -> 50% at bd100a8
- closed 2026-12-25: explained, not an unplanned drift: the Saint Beneath was rebuilt in 6fba5670 (three Barnacles), and 0f7b4d3c holds his door to a drafted deck; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-k2/saint-beneath merciful~20of30 lowestVitaeFractionP10 0.78 -> 0.00 (even, 2026-12-24)
- issue: #2309
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-k2/saint-beneath with the merciful~20of30 deck (even spread) from 0.78 at a45f47c9f to 0.00 at bd100a8 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 0.79 -> 0.00 at bd100a8
- evidence 2026-12-24: body 0.77 -> 0.00 at bd100a8
- closed 2026-12-25: explained, not an unplanned drift: the Saint Beneath was rebuilt in 6fba5670 (three Barnacles), and 0f7b4d3c holds his door to a drafted deck; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-k2/saint-beneath mixed~20of60 winRate 96% -> 35% (even, 2026-12-24)
- issue: #2310
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for bw-k2/saint-beneath with the mixed~20of60 deck (even spread) from 96% at a45f47c9f to 35% at bd100a8 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 95% -> 34% at bd100a8
- evidence 2026-12-24: body 96% -> 35% at bd100a8
- closed 2026-12-25: explained, not an unplanned drift: the Saint Beneath was rebuilt in 6fba5670 (three Barnacles), and 0f7b4d3c holds his door to a drafted deck; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-k2/saint-beneath mixed~20of60 lowestVitaeFractionP10 0.50 -> 0.00 (even, 2026-12-24)
- issue: #2311
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-k2/saint-beneath with the mixed~20of60 deck (even spread) from 0.50 at a45f47c9f to 0.00 at bd100a8 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 0.51 -> 0.00 at bd100a8
- evidence 2026-12-24: body 0.51 -> 0.00 at bd100a8
- closed 2026-12-25: explained, not an unplanned drift: the Saint Beneath was rebuilt in 6fba5670 (three Barnacles), and 0f7b4d3c holds his door to a drafted deck; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-k2/saint-beneath mixed~20of60 meanRounds 10.3 -> 12.4 (body-mind, 2026-12-24)
- issue: #2312
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-k2/saint-beneath with the mixed~20of60 deck (body-mind spread) from 10.3 at a45f47c9f to 12.4 at bd100a8 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body 10.0 -> 12.1 at bd100a8
- closed 2026-12-25: explained, not an unplanned drift: the Saint Beneath was rebuilt in 6fba5670 (three Barnacles), and 0f7b4d3c holds his door to a drafted deck; a deliberate change. T, 2026-12-25: close.

### [x] [process] `335.3.md:2`: `close: 335.3` closes the chunk, which closes A4 and A5 in spec 335; the PR body leaves A5 (T's… (PR #2266 review, 2026-12-24)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2266 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2266#issuecomment-8033035367). `plan/pending/335.3.md:2`: [control] `close: 335.3` closes the chunk, which closes A4 and A5 in spec 335; the PR body leaves A5 (T's played Saint verdict) open, so settle archives it with A5 unmet.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: not actionable in the plan any more: settle archived 335 and T's played verdict on the Saint is kept open as `saint-played-verdict` in `plan/NEEDS_T.md`.

### [x] [content] measured drift: bw-t1/coralback grey+bare meanRounds 5.0 -> 7.1 (body-mind, 2026-12-24)
- issue: #2274
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-t1/coralback with the grey+bare deck (body-mind spread) from 5.0 at af22bf232 to 7.1 at a45f47c9f (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body 4.5 -> 7.1 at a45f47c9f
- closed 2026-12-25: explained, not a balance drift: Chapter 1 pays less experience since d2125b8d, so this fight is met at player level 3, not 6; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-t3/brine-widow grey+bare meanRounds 3.2 -> 5.9 (even, 2026-12-24)
- issue: #2275
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-t3/brine-widow with the grey+bare deck (even spread) from 3.2 at af22bf232 to 5.9 at a45f47c9f (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 2.8 -> 5.6 at a45f47c9f
- evidence 2026-12-24: body 2.4 -> 4.7 at a45f47c9f
- closed 2026-12-25: explained, not a balance drift: Chapter 1 pays less experience since d2125b8d, so this fight is met at player level 4, not 15; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-t3/brine-widow grey meanRounds 2.5 -> 4.6 (body-mind, 2026-12-24)
- issue: #2276
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-t3/brine-widow with the grey deck (body-mind spread) from 2.5 at af22bf232 to 4.6 at a45f47c9f (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- closed 2026-12-25: explained, not a balance drift: Chapter 1 pays less experience since d2125b8d, so this fight is met at player level 4, not 15; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-h7/brine-widow grey+bare meanRounds 3.0 -> 5.0 (even, 2026-12-24)
- issue: #2277
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-h7/brine-widow with the grey+bare deck (even spread) from 3.0 at af22bf232 to 5.0 at a45f47c9f (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- closed 2026-12-25: explained, not a balance drift: Chapter 1 pays less experience since d2125b8d, so this fight is met at player level 5, not 15; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-t6/coralback grey meanRounds 3.2 -> 5.6 (even, 2026-12-24)
- issue: #2278
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-t6/coralback with the grey deck (even spread) from 3.2 at af22bf232 to 5.6 at a45f47c9f (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 2.7 -> 5.0 at a45f47c9f
- evidence 2026-12-24: body 2.3 -> 4.7 at a45f47c9f
- closed 2026-12-25: explained, not a balance drift: Chapter 1 pays less experience since d2125b8d, so this fight is met at player level 5, not 15; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-t6/coralback grey+bare meanRounds 3.8 -> 8.2 (even, 2026-12-24)
- issue: #2279
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-t6/coralback with the grey+bare deck (even spread) from 3.8 at af22bf232 to 8.2 at a45f47c9f (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 3.2 -> 6.7 at a45f47c9f
- evidence 2026-12-24: body 2.6 -> 6.0 at a45f47c9f
- closed 2026-12-25: explained, not a balance drift: Chapter 1 pays less experience since d2125b8d, so this fight is met at player level 5, not 15; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-l1/bilge-stalker grey+bare meanRounds 3.7 -> 6.3 (even, 2026-12-24)
- issue: #2280
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-l1/bilge-stalker with the grey+bare deck (even spread) from 3.7 at af22bf232 to 6.3 at a45f47c9f (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 3.2 -> 5.4 at a45f47c9f
- evidence 2026-12-24: body 2.6 -> 5.0 at a45f47c9f
- closed 2026-12-25: explained, not a balance drift: Chapter 1 pays less experience since d2125b8d, so this fight is met at player level 5, not 15; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-c1/cave-choir grey meanRounds 3.9 -> 6.5 (even, 2026-12-24)
- issue: #2281
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-c1/cave-choir with the grey deck (even spread) from 3.9 at af22bf232 to 6.5 at a45f47c9f (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 3.4 -> 5.4 at a45f47c9f
- evidence 2026-12-24: body 2.7 -> 4.8 at a45f47c9f
- closed 2026-12-25: explained, not a balance drift: Chapter 1 pays less experience since d2125b8d, so this fight is met at player level 6, not 16; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-c1/cave-choir grey+bare meanRounds 4.5 -> 8.4 (even, 2026-12-24)
- issue: #2282
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-c1/cave-choir with the grey+bare deck (even spread) from 4.5 at af22bf232 to 8.4 at a45f47c9f (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 3.8 -> 6.4 at a45f47c9f
- evidence 2026-12-24: body 3.0 -> 5.6 at a45f47c9f
- closed 2026-12-25: explained, not a balance drift: Chapter 1 pays less experience since d2125b8d, so this fight is met at player level 6, not 16; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-d1/net-mender grey meanRounds 3.1 -> 5.3 (even, 2026-12-24)
- issue: #2283
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-d1/net-mender with the grey deck (even spread) from 3.1 at af22bf232 to 5.3 at a45f47c9f (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- closed 2026-12-25: explained, not a balance drift: Chapter 1 pays less experience since d2125b8d, so this fight is met at player level 7, not 16; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-d1/net-mender grey+bare meanRounds 3.6 -> 6.9 (even, 2026-12-24)
- issue: #2284
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-d1/net-mender with the grey+bare deck (even spread) from 3.6 at af22bf232 to 6.9 at a45f47c9f (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 3.1 -> 5.5 at a45f47c9f
- closed 2026-12-25: explained, not a balance drift: Chapter 1 pays less experience since d2125b8d, so this fight is met at player level 7, not 16; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-l4/lamplighter grey meanRounds 4.6 -> 7.4 (even, 2026-12-24)
- issue: #2285
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-l4/lamplighter with the grey deck (even spread) from 4.6 at af22bf232 to 7.4 at a45f47c9f (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 4.3 -> 6.6 at a45f47c9f
- evidence 2026-12-24: body 3.3 -> 5.7 at a45f47c9f
- closed 2026-12-25: explained, not a balance drift: Chapter 1 pays less experience since d2125b8d, so this fight is met at player level 7, not 17; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: bw-l4/lamplighter grey+bare meanRounds 5.2 -> 9.3 (even, 2026-12-24)
- issue: #2286
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-l4/lamplighter with the grey+bare deck (even spread) from 5.2 at af22bf232 to 9.3 at a45f47c9f (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 4.9 -> 7.8 at a45f47c9f
- evidence 2026-12-24: body 3.7 -> 6.6 at a45f47c9f
- closed 2026-12-25: explained, not a balance drift: Chapter 1 pays less experience since d2125b8d, so this fight is met at player level 7, not 17; a deliberate change. T, 2026-12-25: close.

### [x] [content] measured drift: cw-17/collier blood-price lowestVitaeFractionP10 0.49 -> 0.33 (body, 2026-12-24)
- issue: #2287
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for cw-17/collier with the blood-price deck (body spread) from 0.49 at af22bf232 to 0.33 at a45f47c9f (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- closed 2026-12-25: explained, not a balance drift: Chapter 1 pays less experience since d2125b8d, so this fight is met at player level 19, not 21; a deliberate change. T, 2026-12-25: close.

### [x] [debt] `CombatBoard.tsx:1544`: `intentShown: !!vm.enemy.intent` is always true: `CombatEncounterVM.intent` is non-optional and… (PR #2268 review, 2026-12-24)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2268 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2268#issuecomment-8029074154). `axiomancer-mobile/components/combat/encounter/CombatBoard.tsx:1544`: [a2:seams][control] `intentShown: !!vm.enemy.intent` is always true: `CombatEncounterVM.intent` is non-optional and `intentVM` always returns an object. Hint 3 ("the foe shows its next move") therefore never gates on an intent and still shows when the Lamplighter's Dark makes every intent read UNKNOWN. It needs a check such as `intent.type !== 'unknown'`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the hint reads `intent.type !== 'unknown'`; `CombatBoard.handfan.test.tsx` covers both sides.

### [x] [tests] `CombatBoard.handfan.test.tsx:77`: parent-tests reports could-not-fail: the only change is passing the new `hintFlags` prop through… (PR #2268 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2268 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2268#issuecomment-8029074154). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.handfan.test.tsx:77`: [tests] parent-tests reports could-not-fail: the only change is passing the new `hintFlags` prop through the fixture. The new behaviour is covered by `play-hints.engine.test.tsx` and `CombatEncounterPanel.play-hint.test.tsx`, and no `[x]` acceptance line names this file.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: no change needed: the row says it, the behaviour is covered by the two hint suites.

### [x] [debt] `chapter2-4-enemies.cli.ts:606`: The report text still says each lord sits at "the level a full clear brings to his door" (also… (PR #2260 review, 2026-12-24)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2260 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2260#issuecomment-8028851192). `axiomancer-mechanics/src/CLI/chapter2-4-enemies.cli.ts:606`: [a5:seams][control] The report text still says each lord sits at "the level a full clear brings to his door" (also lines 574 and 17-19), but the search sections now set the player at `foe.level` (21/27/31) while `chapterRows` and this line's data use 19/26/30. One report prints two player levels under one caption, and the committed generated report was not regenerated.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the caption says which level the doors use and which the searches use, in the generator and the committed report.

### [x] [debt] `build-credits.mjs:114`: `docs/licences/*.md` feeds the generator and `assets:check`, but `verify-mobile.yml` does not… (PR #2257 review, 2026-12-24)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2257 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2257#issuecomment-8027491946). `axiomancer-mobile/scripts/build-credits.mjs:114`: [a1:seams] `docs/licences/*.md` feeds the generator and `assets:check`, but `verify-mobile.yml` does not trigger on that path, so a licences-only change leaves `credits.generated.ts` stale with no red check.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: `docs/licences/**` triggers `verify-mobile.yml`.

### [x] [tests] `build-credits.test.mjs:46`: The "no line is caught" test only exercises its own `uncredited` helper; acceptance A3 rests on a… (PR #2257 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2257 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2257#issuecomment-8027491946). `axiomancer-mobile/scripts/build-credits.test.mjs:46`: [tests] The "no line is caught" test only exercises its own `uncredited` helper; acceptance A3 rests on a self-referential test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: no change needed: "the committed data module matches the records in the tree" in the same file runs over the real tree, so a dropped credit is caught.

### [x] [tests] `hazard-puzzle.pick.engine.test.ts:104`: The new rank-19 pin case passes on the merge base (could-not-fail) and is the only test acceptance… (PR #2256 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2256 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2256#issuecomment-8025862825). `axiomancer-mechanics/src/World/Hazard/puzzle/e2e/hazard-puzzle.pick.engine.test.ts:104`: [tests] The new rank-19 pin case passes on the merge base (could-not-fail) and is the only test acceptance line A5 names. That is expected for a pin meant to stay unchanged, but the other half of A5, that the chapel's comment no longer says placeholder, has no test. The Tests lens rated this HIGH under the sole-test rule. I rated it MED because the pin is meant to be unchanged.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: no change needed: the rank-19 pin is a real assertion and the row expects it to pass on the merge base; the other half is comment text, which no test should assert.

### [x] [finding] `CombatBoard.tsx:1696`: The restart notice has no `stagedCards.length === 0` guard, unlike the play hint it replaces. (PR #2252 review, 2026-12-24)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2252 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2252#issuecomment-8024666196). `axiomancer-mobile/components/combat/encounter/CombatBoard.tsx:1696`: [a2:logic][a2:seams][control] The restart notice has no `stagedCards.length === 0` guard, unlike the play hint it replaces. On turn 1 it can stack (up to 2 lines) with the "drag a die onto your card" and second-die hints in the bottom-anchored play region, which the board clips at 375 wide. The reused `stageHint` style has no centred text or padding for a wrapped second line. The spec's "Owns" list for 334.1 also omits `CombatBoard.tsx` and says "above the board".
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the notice leaves once a card is staged, and its text is centred when it wraps; `play-hints.engine.test.tsx` pins it.

### [x] [finding] `check-sync-test-yield.mjs:48`: Two issues. (PR #2267 review, 2026-12-24)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2267 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2267#issuecomment-8026969500). `scripts/check-sync-test-yield.mjs:48`: [a1:logic][a1:seams] Two issues. (1) Line 49: `slice(root.length + 1)` yields backslash paths on Windows, so the forward-slash EXEMPT list never matches and the three exempt files fail there. (2) The guard runs only in root `npm test`, and `verify-root.yml` has no `axiomancer-mechanics/src/**` path filter, so a PR that adds only a mechanics test never runs it in CI.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: paths compare with forward slashes on every platform, and `verify-mechanics.yml` runs the guard.

### [x] [tests] `check-sync-test-yield.test.mjs:28`: The failure path of `run()` is untested; the only `run()` test asserts `[]` on the real tree. (PR #2267 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2267 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2267#issuecomment-8026969500). `scripts/check-sync-test-yield.test.mjs:28`: [tests] The failure path of `run()` is untested; the only `run()` test asserts `[]` on the real tree.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: a scratch tree with a starving test drives `run()`'s failure path.

### [x] [tests] `check-sync-test-yield.test.mjs:24`: The EXEMPT ratchet is only checked for file existence: no test pins the list size, shows an exempt… (PR #2267 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2267 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2267#issuecomment-8026969500). `scripts/check-sync-test-yield.test.mjs:24`: [tests] The EXEMPT ratchet is only checked for file existence: no test pins the list size, shows an exempt file is skipped, or catches a stale entry.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the test caps the list at three, shows an exempt file skipped and fails on a stale entry.

### [x] [tests] `audio.play-effect.test.ts:91`: The rewritten "silent for an id with no file" case is could-not-fail: it forces `card` to null and… (PR #2259 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2259 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2259#issuecomment-8026390755). `axiomancer-mobile/lib/platform/__tests__/audio.play-effect.test.ts:91`: [tests] The rewritten "silent for an id with no file" case is could-not-fail: it forces `card` to null and passes on the parent too. The A2 acceptance line is carried by `asset-provenance.test.mjs`, which fails on the parent.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: no change needed: the case guards the silent path, and `asset-provenance.test.mjs` carries the acceptance line.

### [x] [process] `store-actions.ts:126`: The app's turn-in copies only player, quests and world out of `turnInQuestStep`'s result, so the… (PR #2258 review, 2026-12-24)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2258 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2258#issuecomment-8025882158). `axiomancer-mobile/state/quest/store-actions.ts:126`: [control] The app's turn-in copies only player, quests and world out of `turnInQuestStep`'s result, so the errand entry appended in `questline.ts` is dropped in the app and no errand is logged there. The PR body and its plan edit state this and defer it to 329.3; the file is not in this diff.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: already fixed on main: the turn-in copies `runLog` too.

### [x] [process] `index.tsx:281`: The description line is a full-width absolute Pressable with no height cap, over the top of the map. (PR #2249 review, 2026-12-24)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2249 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2249#issuecomment-8024619995). `axiomancer-mobile/app/(tabs)/exploration/index.tsx:281`: [control] The description line is a full-width absolute Pressable with no height cap, over the top of the map. Map nodes under it cannot be tapped until it is dismissed, and a long description may overlap the foot on a short screen. No test renders the layout.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-25: looked at and left open: the line is tap-to-dismiss by design, so it covers nodes while it is open. The longest shipped map description is 194 characters, so reaching the foot is unlikely (judged from length, not rendered). A height cap means clipping or scrolling, which is a layout choice for T.
- closed 2026-12-27: T's ruling: the description line stays as it is, shown until tapped away.

### [x] [tests] `character-select.test.ts:75`: The stated decision that "Every square is locked." stays after a tap in the all-locked state is not… (PR #2248 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2248 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2248#issuecomment-8024448356). `axiomancer-mobile/state/presenters/__tests__/character-select.test.ts:75`: [tests] The stated decision that "Every square is locked." stays after a tap in the all-locked state is not pinned: the test checks only the initial all-locked VM, and no case passes a `locked-N` pickedId with an empty roster or forceLocked.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: a tapped locked square keeps the all-locked line, for an empty roster and the forced state.

### [x] [tests] `elementalist.engine.test.ts:299`: The P-05 PAID case passes on the base commit (10 damage, STORM left at 5, EXILE). (PR #2240 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2240 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2240#issuecomment-8018523657). `axiomancer-mechanics/src/Cards/e2e/elementalist.engine.test.ts:299`: [tests] The P-05 PAID case passes on the base commit (10 damage, STORM left at 5, EXILE). No test sets WARD or VULNERABLE on the foe, so the stated change (WARD soaks it, VULNERABLE raises it) is unasserted.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: P-05 PAID is played into WARD and into VULNERABLE.

### [x] [tests] `elementalist.engine.test.ts:280`: The new FREE lines for P-05, P-08, P-09 and M-04 are checked only as printed text; no test plays… (PR #2240 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2240 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2240#issuecomment-8018523657). `axiomancer-mechanics/src/Cards/e2e/elementalist.engine.test.ts:280`: [tests] The new FREE lines for P-05, P-08, P-09 and M-04 are checked only as printed text; no test plays them and checks the resulting weather, so a FREE line whose text and program disagree would pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the four FREE lines are played and their weather checked.

### [x] [tests] `PR body:A1`: The A1 line says "from at least 200 runs, proven by" the two test files. (PR #2245 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2245 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2245#issuecomment-8023700172). `PR body:A1`: [tests] The A1 line says "from at least 200 runs, proven by" the two test files. They cover a 5-line fixture ledger and one real run; the 200-run count comes only from the dated report file, which no test reads.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: not actionable: a merged PR's body cannot change, and the 200-run count is a dated measurement.

### [x] [debt] `ADR-0001-api-routes-auth-cors.md:21`: The route table has no `/v1/feedback` rows, and the Auth section (line 44) still lists "the six"… (PR #2244 review, 2026-12-24)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2244 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2244#issuecomment-8023636196). `backend/docs/adr/ADR-0001-api-routes-auth-cors.md:21`: [a1:seams] The route table has no `/v1/feedback` rows, and the Auth section (line 44) still lists "the six" tester-token POST paths without feedback. The PR adds the route with `tester: true` but leaves this ADR stale (the file is outside the diff, so no inline comment).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `card-art.test.ts:77`: the facing sweep passes if `artMirrored` always returns the same answer (spec 328 residue, 2026-12-24)
- category: tests
- impact: 3
- ease: 9
- detail: the sweep compares `artMirrored(id)` with `artMirrored(base)` only, so a version that never flips a painting passes. A Stryker run on `components/combat/encounter/card-art-facing.ts` alone left 9 of 10 mutants alive. The shipped function is right; nothing holds it there.
- next: `/iterate`: in the same test, assert that some base cards are mirrored and some are not, and pin one id of each.

### [ ] [process] `mutation-pr.mjs`: the mutation report gives no score on a PR that touches `CombatBoard.tsx` (PR #2198, 2026-12-24)
- category: process
- impact: 4
- ease: 5
- detail: all three CI runs on #2198 ended with no score: two said "One or more tests failed in the initial test run" with no test named, the third and a local run said "Initial test run timed out!" at 5 minutes. The four small files alone (`upgrade-sign.engine.ts`, `useUpgradeClock.ts`, `card-art-facing.ts`, `card-upgrade.copy.ts`) scored in 227 s, so the likely cause is the board's related suites being too slow once instrumented; which test failed in CI is not known. Report only, so nothing is blocked.
- next: `/iterate`: print the failing test's name in the report, then narrow the related set for the board or mutate file by file, so one heavy file does not cost the others their score.
- note 2026-12-25: partly fixed: A run with no report now names the tests that failed the initial test run (first three, then a count), via failureOutcome/failedTestNames. Output shape taken from the installed Stryker's dry-run executor. Still open: Mutating mobile file by file (or narrowing the board's set) is not done: it needs a per-file budget choice and a real run to confirm. The 'Initial test run timed out' case on CombatBoard.tsx therefore still gives no score.

### [ ] [tests] `smoke-screens.mjs`: no baseline shot shows a card upgraded two or three times, or the foil (spec 328 residue, 2026-12-24)
- category: tests
- impact: 4
- ease: 6
- detail: `rest-upgrade` shows one corner on one card. The second and third corners and the foil were looked at by hand on #2198 and no shot holds them, so a change could lose the foil with every visual check green.
- next: `/iterate`: add one route on a fixture whose deck holds a rare at two and at three upgrades, shot with motion stilled.

### [x] [content] measured drift: cw-17/collier grey winRate 55% -> 87% (even, 2026-12-24)
- issue: #2208
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for cw-17/collier with the grey deck (even spread) from 55% at 00b81fc to 87% at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 21, foe level 19 became player level 21, foe level 21), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: cw-17/collier grey meanRounds 12.8 -> 9.2 (even, 2026-12-24)
- issue: #2209
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for cw-17/collier with the grey deck (even spread) from 12.8 at 00b81fc to 9.2 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 12.5 -> 8.3 at e1cca02
- evidence 2026-12-24: body 9.9 -> 6.7 at e1cca02
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 21, foe level 19 became player level 21, foe level 21), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: cw-17/collier blood-price+half lowestVitaeFractionP10 0.40 -> 0.25 (even, 2026-12-24)
- issue: #2210
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for cw-17/collier with the blood-price+half deck (even spread) from 0.40 at 00b81fc to 0.25 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body 0.37 -> 0.62 at e1cca02
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 21, foe level 19 became player level 21, foe level 21), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: cw-17/collier grey+bare winRate 29% -> 66% (even, 2026-12-24)
- issue: #2211
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for cw-17/collier with the grey+bare deck (even spread) from 29% at 00b81fc to 66% at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 69% -> 96% at e1cca02
- evidence 2026-12-24: body-mind 96% -> 75% at a45f47c9f
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 21, foe level 19 became player level 21, foe level 21), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: cw-17/collier grey+bare meanRounds 13.7 -> 10.3 (even, 2026-12-24)
- issue: #2212
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for cw-17/collier with the grey+bare deck (even spread) from 13.7 at 00b81fc to 10.3 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 13.7 -> 9.5 at e1cca02
- evidence 2026-12-24: body 10.8 -> 7.2 at e1cca02
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 21, foe level 19 became player level 21, foe level 21), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: cw-17/collier mixed~20of60 meanRounds 10.0 -> 7.5 (even, 2026-12-24)
- issue: #2213
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for cw-17/collier with the mixed~20of60 deck (even spread) from 10.0 at 00b81fc to 7.5 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 9.0 -> 6.7 at e1cca02
- evidence 2026-12-24: body 8.0 -> 5.8 at e1cca02
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 21, foe level 19 became player level 21, foe level 21), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: cw-17/collier grey lowestVitaeFractionP10 0.00 -> 0.19 (body-mind, 2026-12-24)
- issue: #2214
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for cw-17/collier with the grey deck (body-mind spread) from 0.00 at 00b81fc to 0.19 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body 0.20 -> 0.42 at e1cca02
- evidence 2026-12-24: body-mind 0.19 -> 0.00 at a45f47c9f
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 21, foe level 19 became player level 21, foe level 21), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: cw-17/collier grey+bare lowestVitaeFractionP10 0.13 -> 0.30 (body, 2026-12-24)
- issue: #2215
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for cw-17/collier with the grey+bare deck (body spread) from 0.13 at 00b81fc to 0.30 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 21, foe level 19 became player level 21, foe level 21), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: bc-15/beaconward grey+bare lowestVitaeFractionP10 0.19 -> 0.04 (even, 2026-12-24)
- issue: #2216
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bc-15/beaconward with the grey+bare deck (even spread) from 0.19 at 00b81fc to 0.04 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 27, foe level 20 became player level 27, foe level 27), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: bc-15/beaconward grey+bare meanRounds 7.9 -> 5.7 (even, 2026-12-24)
- issue: #2217
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bc-15/beaconward with the grey+bare deck (even spread) from 7.9 at 00b81fc to 5.7 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 7.4 -> 5.4 at e1cca02
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 27, foe level 20 became player level 27, foe level 27), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: bc-15/beaconward elementalist~20of30 lowestVitaeFractionP10 0.62 -> 0.39 (even, 2026-12-24)
- issue: #2218
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bc-15/beaconward with the elementalist~20of30 deck (even spread) from 0.62 at 00b81fc to 0.39 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 27, foe level 20 became player level 27, foe level 27), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: bc-15/beaconward mixed~20of60 lowestVitaeFractionP10 0.35 -> 0.15 (even, 2026-12-24)
- issue: #2219
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bc-15/beaconward with the mixed~20of60 deck (even spread) from 0.35 at 00b81fc to 0.15 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 27, foe level 20 became player level 27, foe level 27), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: ld-16/creditor grey meanRounds 8.2 -> 5.7 (even, 2026-12-24)
- issue: #2220
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for ld-16/creditor with the grey deck (even spread) from 8.2 at 00b81fc to 5.7 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 8.5 -> 6.2 at e1cca02
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 30, foe level 67 became player level 31, foe level 31), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: ld-16/creditor blood-price winRate 29% -> 83% (even, 2026-12-24)
- issue: #2221
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for ld-16/creditor with the blood-price deck (even spread) from 29% at 00b81fc to 83% at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 44% -> 93% at e1cca02
- evidence 2026-12-24: body 55% -> 99% at e1cca02
- evidence 2026-12-24: even 83% -> 68% at a45f47c9f
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 30, foe level 67 became player level 31, foe level 31), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: ld-16/creditor blood-price meanRounds 18.6 -> 7.5 (even, 2026-12-24)
- issue: #2222
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for ld-16/creditor with the blood-price deck (even spread) from 18.6 at 00b81fc to 7.5 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 15.9 -> 6.7 at e1cca02
- evidence 2026-12-24: body 13.5 -> 5.5 at e1cca02
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 30, foe level 67 became player level 31, foe level 31), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: ld-16/creditor elementalist winRate 86% -> 47% (even, 2026-12-24)
- issue: #2223
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for ld-16/creditor with the elementalist deck (even spread) from 86% at 00b81fc to 47% at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 89% -> 73% at e1cca02
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 30, foe level 67 became player level 31, foe level 31), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: ld-16/creditor elementalist meanRounds 18.2 -> 9.1 (even, 2026-12-24)
- issue: #2224
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for ld-16/creditor with the elementalist deck (even spread) from 18.2 at 00b81fc to 9.1 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 16.9 -> 8.9 at e1cca02
- evidence 2026-12-24: body 15.6 -> 8.2 at e1cca02
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 30, foe level 67 became player level 31, foe level 31), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: ld-16/creditor blood-price+half winRate 54% -> 93% (even, 2026-12-24)
- issue: #2225
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for ld-16/creditor with the blood-price+half deck (even spread) from 54% at 00b81fc to 93% at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 64% -> 97% at e1cca02
- evidence 2026-12-24: body 70% -> 99% at e1cca02
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 30, foe level 67 became player level 31, foe level 31), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: ld-16/creditor blood-price+half meanRounds 16.0 -> 6.5 (even, 2026-12-24)
- issue: #2226
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for ld-16/creditor with the blood-price+half deck (even spread) from 16.0 at 00b81fc to 6.5 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 14.0 -> 5.9 at e1cca02
- evidence 2026-12-24: body 11.8 -> 4.9 at e1cca02
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 30, foe level 67 became player level 31, foe level 31), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: ld-16/creditor grey+bare meanRounds 8.1 -> 5.3 (even, 2026-12-24)
- issue: #2227
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for ld-16/creditor with the grey+bare deck (even spread) from 8.1 at 00b81fc to 5.3 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 8.4 -> 5.9 at e1cca02
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 30, foe level 67 became player level 31, foe level 31), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: ld-16/creditor elementalist~20of30 winRate 81% -> 50% (even, 2026-12-24)
- issue: #2228
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for ld-16/creditor with the elementalist~20of30 deck (even spread) from 81% at 00b81fc to 50% at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 85% -> 62% at e1cca02
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 30, foe level 67 became player level 31, foe level 31), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: ld-16/creditor elementalist~20of30 meanRounds 17.1 -> 8.6 (even, 2026-12-24)
- issue: #2229
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for ld-16/creditor with the elementalist~20of30 deck (even spread) from 17.1 at 00b81fc to 8.6 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 16.8 -> 8.9 at e1cca02
- evidence 2026-12-24: body 15.5 -> 8.1 at e1cca02
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 30, foe level 67 became player level 31, foe level 31), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: ld-16/creditor mixed~20of60 winRate 23% -> 37% (even, 2026-12-24)
- issue: #2230
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for ld-16/creditor with the mixed~20of60 deck (even spread) from 23% at 00b81fc to 37% at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 20% -> 46% at e1cca02
- evidence 2026-12-24: body 20% -> 66% at e1cca02
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 30, foe level 67 became player level 31, foe level 31), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: ld-16/creditor mixed~20of60 meanRounds 17.7 -> 8.5 (even, 2026-12-24)
- issue: #2231
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for ld-16/creditor with the mixed~20of60 deck (even spread) from 17.7 at 00b81fc to 8.5 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 17.8 -> 8.9 at e1cca02
- evidence 2026-12-24: body 16.5 -> 8.1 at e1cca02
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 30, foe level 67 became player level 31, foe level 31), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: ld-16/creditor blood-price+half lowestVitaeFractionP10 0.00 -> 0.34 (body-mind, 2026-12-24)
- issue: #2232
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for ld-16/creditor with the blood-price+half deck (body-mind spread) from 0.00 at 00b81fc to 0.34 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body 0.00 -> 0.56 at e1cca02
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 30, foe level 67 became player level 31, foe level 31), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: ld-16/creditor grey winRate 0% -> 41% (body, 2026-12-24)
- issue: #2233
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for ld-16/creditor with the grey deck (body spread) from 0% at 00b81fc to 41% at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 30, foe level 67 became player level 31, foe level 31), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: ld-16/creditor blood-price lowestVitaeFractionP10 0.00 -> 0.41 (body, 2026-12-24)
- issue: #2234
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for ld-16/creditor with the blood-price deck (body spread) from 0.00 at 00b81fc to 0.41 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 30, foe level 67 became player level 31, foe level 31), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [content] measured drift: ld-16/creditor grey+bare winRate 0% -> 33% (body, 2026-12-24)
- issue: #2235
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for ld-16/creditor with the grey+bare deck (body spread) from 0% at 00b81fc to 33% at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body 33% -> 22% at a45f47c9f
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 30, foe level 67 became player level 31, foe level 31), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

### [x] [debt] `measured-truth.mjs:135`: `gh issue list --search` uses the lagging text-search index (loop-issue.mjs lists by `--label` for… (PR #2236 review, 2026-12-24)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2236 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2236#issuecomment-8015895611). `scripts/measured-truth.mjs:135`: [a1:seams] `gh issue list --search` uses the lagging text-search index (loop-issue.mjs lists by `--label` for that reason), so a retry 2 to 16 s later can miss the issue opened on attempt 1 and file a duplicate
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the lookup lists by the `loop:opened` label.

### [x] [tests] `measured-land.test.mjs:52`: stub `npm` ignores its arguments, so the `--commit=${GITHUB_SHA}` / `--from` flags the workflow… (PR #2236 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2236 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2236#issuecomment-8015895611). `scripts/measured-land.test.mjs:52`: [tests] stub `npm` ignores its arguments, so the `--commit=${GITHUB_SHA}` / `--from` flags the workflow passes are untested
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: The stub npm now records its argv; the test asserts --from=measured-shards and --commit=<sha> on every report call.

### [x] [tests] `measured-compare.test.mjs:329`: only the pure matcher is tested; `openDriftIssues()` and the reuse wiring in `main()` run in no test (PR #2236 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2236 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2236#issuecomment-8015895611). `scripts/measured-compare.test.mjs:329`: [tests] only the pure matcher is tested; `openDriftIssues()` and the reuse wiring in `main()` run in no test
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: measured-truth.mjs is now importable (main guard, main() takes argv/root/spawn/spawnSync/env); tests run main() on a temp repo and check an open drift issue is reused, not reopened.

### [x] [process] `provenance.json:53`: Stale backing_qa after the 2026-12-24 rebuild: backingBytes is 18964 but the 24 backings on disk… (PR #2200 review, 2026-12-24)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2200 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2200#issuecomment-8015775458). `axiomancer-mobile/assets/images/enemies/anim/lightless-brother/provenance.json:53`: [control] Stale backing_qa after the 2026-12-24 rebuild: backingBytes is 18964 but the 24 backings on disk total 19128 B (the other eight foes match disk); minCoverage and the overshoot figures on lines 49-52 likely come from the old bake. No test checks them.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Updated backingBytes to 19128, minCoverage to 0.9980527261833433 and meanOvershoot to 0.0002992678256359695 (maxOvershoot and beyond were already right); added a test that backingBytes matches disk. The QA tool is not in the repo; the formulas were reconstructed and reproduce collier, tallyman, beaconward and creditor minCoverage, and collier's overshoot, before being applied here.

### [x] [tests] `frame-cells.test.mjs:77`: The new sets are only checked for presence, count, naming and the byte ceiling. (PR #2200 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2200 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2200#issuecomment-8015775458). `axiomancer-mobile/scripts/frame-cells.test.mjs:77`: [tests] The new sets are only checked for presence, count, naming and the byte ceiling. The claim that cells 00, 15 and 23 are identical (one-shots return to the first idle cell) and the Lightless Brother noise removal are covered by no test in the diff.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Added byte equality of cells 00/15/23 for the nine newer sets, and a haze check on lightless-brother (share of alpha 1-10 pixels under 5% per cell; about 2% now, about half before the cleanup).

### [x] [tests] `PR body:Validation "Real fights at phone size (390 x 844)"`: Ticked line names no test or command and has no screenshots, so nothing re-runnable backs the… (PR #2200 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2200 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2200#issuecomment-8015775458). `PR body:Validation "Real fights at phone size (390 x 844)"`: [tests] Ticked line names no test or command and has no screenshots, so nothing re-runnable backs the per-frame observation.
- next: write the check as a script, since the PR body can no longer change. How it was done by hand: boot a fixture with `arrive: true` on the foe's node, enter the fight, and on every animation frame record the `<foe>-NN` image whose opacity, multiplied up through its ancestors, is above 0.5 (all 24 cells stay mounted, so "is in the DOM" proves nothing). Idle must show only 00 to 07, a played Blow must add 08 to 15, and END must add 16 to 23. Sibling scripts: `scripts/fixture-e2e.mjs`, `scripts/combat-round-e2e.mjs`.
- closed 2026-12-26: fixed: `npm run e2e:combat-round` now watches the foe's 24 cells in each fight at 390x844 (`scripts/foe-cells.mjs`) and fails when a resting foe leaves its first row or holds still, a hit shows no struck cell, or the foe never acts.

### [x] [tests] `PR body:Validation "Visual check of all nine full 8x3 generated sheets"`: Ticked line names no test or command; it is a manual judgement nothing in the diff encodes. (PR #2200 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2200 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2200#issuecomment-8015775458). `PR body:Validation "Visual check of all nine full 8x3 generated sheets"`: [tests] Ticked line names no test or command; it is a manual judgement nothing in the diff encodes.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: not actionable: a merged PR's body cannot change, and the check was a one-time look at the art.

### [x] [finding] `UpgradeSign.tsx:240`: FoilBand gradient ids ("axmFoilArt", "axmFoilTop", "axmFoilBottom", "axmFoilLeft", "axmFoilRight")… (PR #2198 review, 2026-12-24)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2198 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2198#issuecomment-8015239579). `axiomancer-mobile/components/combat/encounter/UpgradeSign.tsx:240`: [a1:logic][a1:seams][a3:logic][control] FoilBand gradient ids ("axmFoilArt", "axmFoilTop", "axmFoilBottom", "axmFoilLeft", "axmFoilRight") are fixed strings, but each gradient geometry depends on that card width, height and top. On web, SVG ids are document-global, so a second foil card of a different size on screen (hand card beside the large face or a Spoils tile) resolves url(#id) to the first card's gradient and its band is mis-sized or mis-leaned. Suffix the id per instance (useId, as AxmIcon does).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `CombatCardFace.upgrade-sign.test.tsx:68`: A3 "a screen reader says how many" is asserted only on the rarity a11y node; the card button label… (PR #2198 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2198 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2198#issuecomment-8015239579). `axiomancer-mobile/components/combat/encounter/__tests__/CombatCardFace.upgrade-sign.test.tsx:68`: [tests] A3 "a screen reader says how many" is asserted only on the rarity a11y node; the card button label, staged-card labels, Spoils tile, deck row label and `spokenCardName` in the picker have no test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Added upgraded-card assertions for the hand card label, staged label (unarmed and with a die), Spoils tile, deck row label and picker pair labels. The two die-ineligible staged label branches are still not asserted (the upgraded grey card takes any die).

### [x] [process] `measured-truth.yml:145`: The commit step still fails the rebase on any `plan/AUDIT.md` conflict (`*) return 1`). (PR #2204 review, 2026-12-24)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2204 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2204#issuecomment-8015113416). `.github/workflows/measured-truth.yml:145`: [control] The commit step still fails the rebase on any `plan/AUDIT.md` conflict (`*) return 1`). The job left the `nexus-loop` group, so a loop push to `main` can land during the run, and the same AUDIT-append conflict can repeat on all four retries and lose the whole matrix run.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: already fixed on main: the land step makes the report again when another push lands first, and `measured-land.test.mjs` drives that race.

### [x] [tests] `measured-truth.yml:1`: The four-job matrix, the `report` join, the new concurrency group, the artifact handoff and the… (PR #2204 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2204 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2204#issuecomment-8015113416). `.github/workflows/measured-truth.yml:1`: [tests] The four-job matrix, the `report` join, the new concurrency group, the artifact handoff and the `sim-runs.yml` edit have no test or lint beside them; the shard arithmetic is only checked by the join refusing on `main`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Added a text-shape test of measured-truth.yml: concurrency group, matrix against --part=N/of, shard places via the real shardPlan, needs: measure, and the artifact upload/download names and paths. The sim-runs.yml part was comment-only and needs nothing.

### [x] [finding] `measured-truth.mjs:1`: The sharding driver changed (`--shards`, `--part`, `--out-dir`, `--from`, spawn and join) with no… (PR #2204 review, 2026-12-24)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2204 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2204#issuecomment-8015113416). `scripts/measured-truth.mjs:1`: [a2:logic][tests] The sharding driver changed (`--shards`, `--part`, `--out-dir`, `--from`, spawn and join) with no test beside it, and `scripts/` is on no `verify-*` path.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Exported parseFlags, shardPlan and failedShard; tests cover the flags, the --out-dir spawn args and the --from join/--commit path.

### [x] [tests] `measured-truth.cli.ts:67`: The new `--shard=i/n`, `--out` and `--merge` parsing (the `place - 1` conversion) has no test; the… (PR #2204 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2204 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2204#issuecomment-8015113416). `axiomancer-mechanics/src/CLI/measured-truth.cli.ts:67`: [tests] The new `--shard=i/n`, `--out` and `--merge` parsing (the `place - 1` conversion) has no test; the engine test calls `measuredTruthPart` and `mergeMeasuredTruth` directly, so an off-by-one would pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Exported parseShard from the CLI and added a test of the 1-based to 0-based conversion and the default. --out/--merge file IO is not covered; the finding named the place - 1 conversion.

### [x] [tests] `enemy-backings.test.mjs:93`: File is `could-not-fail`: the changed cell-count assertion keys off a hardcoded `stills` set that… (PR #2196 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2196 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2196#issuecomment-8011742415). `axiomancer-mobile/scripts/enemy-backings.test.mjs:93`: [tests] File is `could-not-fail`: the changed cell-count assertion keys off a hardcoded `stills` set that matches no foe on the parent, so it passes without the change.
- since: PR #2200 left `stills` as an empty Set, so its `? 1 : 24` branch is dead. Remove the Set and assert 24 for every foe.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the empty `stills` Set is gone and every foe must draw 24 cells.

### [x] [tests] `enemy-backings.test.mjs:278`: No direct test for the new `provenanceEntry` covers-lookup and "Missing provenance" throw, or for… (PR #2196 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2196 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2196#issuecomment-8011742415). `axiomancer-mobile/scripts/enemy-backings.test.mjs:278`: [tests] No direct test for the new `provenanceEntry` covers-lookup and "Missing provenance" throw, or for `bakeAlpha` skipping the close step on planes over 256px.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Added tests for provenanceEntry (covers lookup and throw) and for bakeAlpha skipping the close over 256px.

### [x] [tests] `PR body:35`: The ticked "Phone captures" acceptance line names no test or command, and the body says screenshots… (PR #2196 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2196 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2196#issuecomment-8011742415). `PR body:35`: [tests] The ticked "Phone captures" acceptance line names no test or command, and the body says screenshots were not attached.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: not actionable: a merged PR's body cannot change.

### [x] [tests] `chapter2-4-enemies.engine.test.ts:84`: The test is marked could-not-fail: the three changed Creditor cases pass on the base. (PR #2195 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2195 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2195#issuecomment-8010885331). `axiomancer-mechanics/src/CLI/chapter2-4-enemies.engine.test.ts:84`: [tests] The test is marked could-not-fail: the three changed Creditor cases pass on the base. The pick-equals-search assertion is now `worstShortfall(held) < 0.05` plus a trivially true `nearestBandSetting <= held`. Nothing here fails if the new FREE lines push the held setting up to 5 points out of its band.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Held boss setting pinned to worst shortfall < 0.044 (recorded 0.0433) instead of < 0.05; trivially true nearest-band line deleted; test title updated.

### [x] [tests] `iron-report.engine.test.ts:62`: The sim's `biggestPlay` has no assertion against a real run; `bigPlayRuns` is never asserted, and… (PR #2178 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2178 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2178#issuecomment-7986675218). `axiomancer-mechanics/src/Combat/e2e/iron-report.engine.test.ts:62`: [tests] The sim's `biggestPlay` has no assertion against a real run; `bigPlayRuns` is never asserted, and the Hammer's "over" verdict rests on it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Added a real-run assertion that biggestPlay equals a Strike's DEAL, and that bigPlayRuns on a real level-1 fight is 0 for grey and strictly between 0 and runs for blood-price.

### [x] [tests] `iron-report.engine.test.ts:72`: The markdown test never checks the inside/over mark on a heading, the firings columns or the limits… (PR #2178 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2178 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2178#issuecomment-7986675218). `axiomancer-mechanics/src/Combat/e2e/iron-report.engine.test.ts:72`: [tests] The markdown test never checks the inside/over mark on a heading, the firings columns or the limits section that A16 names.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: a heading's inside and over, a marked figure, the firings and the limits are asserted.

### [x] [tests] `iron-trade.engine.test.ts:253`: The armor-counter tests assert a bare `toBe(40)` for `shop.price` (and for `bought.spent` at line… (PR #2174 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2174 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2174#issuecomment-7983846695). `axiomancer-mechanics/src/Items/e2e/iron-trade.engine.test.ts:253`: [tests] The armor-counter tests assert a bare `toBe(40)` for `shop.price` (and for `bought.spent` at line 267) instead of `IRON_PRICE`, so the shillings price is a unit-less magic number.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: both assertions read `IRON_PRICE`.

### [x] [tests] `PR body:Acceptance A13`: A13 (grey wins 25% to 35% against each lord, seeds 1 and 1001) is ticked with no test or command… (PR #2169 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2169 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2169#issuecomment-7982209086). `PR body:Acceptance A13`: [tests] A13 (grey wins 25% to 35% against each lord, seeds 1 and 1001) is ticked with no test or command that re-measures it. The Act Boss gets a recorded-search test plus a live re-measure of its pick; the lords have neither, so a later sim or engine change could leave them out of band with every test still green.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Added a live re-measure (600 runs, seeds 1 and 1001) that each lord's shipped pick keeps the grey deck in the band, yielding between seeds; extracted lordGreyRates from lordSearch so the test skips the lane decks (about 8s total instead of 64s). Measured now: collier 25.3%/26.8%, beaconward 26.8%/27.2%.

### [x] [tests] `PR body:Acceptance (third [x])`: The "byte-identical to main over 180 seeded fights" line names no test ("a one-time comparison of… (PR #2168 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2168 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2168#issuecomment-7980003157). `PR body:Acceptance (third [x])`: [tests] The "byte-identical to main over 180 seeded fights" line names no test ("a one-time comparison of two trees"); it is the only guard for the combat.engine.ts refactor with no iron worn, and the A2 test asserts only that `iron` is absent.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: not actionable: a one-time comparison of two trees, both now history.

### [x] [tests] `iron-seams.engine.test.ts:31`: No test makes a rule act at any of the new seams (scrap, bank, ripen, Surge, levy-before-bank… (PR #2168 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2168 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2168#issuecomment-7980003157). `axiomancer-mechanics/src/Combat/e2e/iron-seams.engine.test.ts:31`: [tests] No test makes a rule act at any of the new seams (scrap, bank, ripen, Surge, levy-before-bank, turn-start gate); only setup, flag clearing and the absent case are tested.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: already fixed on main: `src/Combat/iron/turn-rules.test.ts` drives scrap, bank, ripening and the Surge chain through the engine; `iron-hand-rules.engine.test.ts` pins levy-before-bank and `iron-plays.engine.test.ts` the startTurn gate.

### [x] [tests] `iron-seams.engine.test.ts:65`: The older-save case round-trips `createNewGameState()`, which wears none of the six pieces, and the… (PR #2168 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2168 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2168#issuecomment-7980003157). `axiomancer-mechanics/src/Combat/e2e/iron-seams.engine.test.ts:65`: [tests] The older-save case round-trips `createNewGameState()`, which wears none of the six pieces, and the version case asserts only the constant 41; neither proves a save carrying its pieces loads unchanged.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: not reproduced: the same file's "keeps the rule on a carried piece" case round-trips a save carrying the Boat-Breaker's Hook and asserts it loads unchanged.

### [x] [tests] `PR body:A7`: Ticked, but the one test renders the legend only for Salve (tile) and Siphon (none); the hexagon… (PR #2160 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2160 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2160#issuecomment-7976404700). `PR body:A7`: [tests] Ticked, but the one test renders the legend only for Salve (tile) and Siphon (none); the hexagon, `n\|m`, two-hexagon and boxed-number entries, and the legend mounts in the opened card and reward preview, are never asserted.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Plain HEXAGON legend cases (Brimming, Full Tally); legend mount asserted in the opened card and reward preview (two-hexagon, n|m were already covered).

### [x] [tests] `PR body:A4`: Names `free-face.engine.test.ts`, which classifies faces but never renders a card; the component… (PR #2160 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2160 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2160#issuecomment-7976404700). `PR body:A4`: [tests] Names `free-face.engine.test.ts`, which classifies faces but never renders a card; the component test draws only three cards by name and its all-cards loop checks boxed text and the label, not that the right mark is present.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: All-lane-cards loop now checks the drawn mark (tile halves, hexagon count, multiplier glyph) against face.mark.

### [x] [tests] `run-driver.test.ts:228`: parent-tests reports the rewritten anvil test `could-not-fail` (it passes on the merge base); it… (PR #2114 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2114 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2114#issuecomment-7973525059). `axiomancer-mobile/sim/run-driver.test.ts:228`: [tests] parent-tests reports the rewritten anvil test `could-not-fail` (it passes on the merge base); it repairs a flaky cross-run comparison rather than guarding the change, and no acceptance line names it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: no change needed: the test repaired a flaky comparison and guards no change.

### [x] [process] `measured-truth.yml:49`: `timeout-minutes: 40` is unchanged while the PR adds 2 decks and 2 sampled families; the PR body… (PR #2114 review, 2026-12-23)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2114 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2114#issuecomment-7973525059). `.github/workflows/measured-truth.yml:49`: [control] `timeout-minutes: 40` is unchanged while the PR adds 2 decks and 2 sampled families; the PR body says a local run already exceeds 25 minutes. No CI wall-clock was checked, so a cancelled run would write no history line or `latest.md`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: no longer applies: the run is split over a matrix with its own limits, and the last five runs succeeded.

### [x] [tests] `narrate-tune.test.mjs:67`: A7 (the proposal holds diff, scores, agreement, three drafts) is proven only on `renderProposal`… (PR #2155 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2155 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2155#issuecomment-7972473103). `scripts/skill-tune/narrate-tune.test.mjs:67`: [tests] A7 (the proposal holds diff, scores, agreement, three drafts) is proven only on `renderProposal` output from a fake model; no test reads the committed `plan/ballots/tuning/narrate-2026-12-22.md` or `docs/reports/skill-tune/narrate-round.md`, so a malformed or missing staged file would pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Reads every committed narrate-*.md proposal (headings, Result line, three drafts) and checks narrate-round.md names an existing one.

### [x] [tests] `narrate-tune.test.mjs:39`: The only test of the real change set skips when `origin/main` is absent and returns with no… (PR #2155 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2155 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2155#issuecomment-7972473103). `scripts/skill-tune/narrate-tune.test.mjs:39`: [tests] The only test of the real change set skips when `origin/main` is absent and returns with no assertion when no narrate proposal is in the diff; `main()` (the refusal and the file writes) has no test, so A8 is enforced only by the pure `checkChangeSet` unit tests.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: main()'s write step is now writeRound(root, ...); tested in a scratch dir for the skill-changed refusal and for writing exactly the two files.

### [x] [process] `the-lamp.md:34`: The canon contradicts itself on the boy's shadow. (PR #2136 review, 2026-12-22)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2136 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2136#issuecomment-7944101294). `axiomancer-mechanics/content/story/canon/the-lamp.md:34`: [control] The canon contradicts itself on the boy's shadow. `the-lamp.md` says the shadows the Lamp forbids go to the sea and cites N:153 (the boy lost his shadow), while `people.md:115-117` says his shadow stayed with his father "rather than going to the sea".
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-27: T's ruling: the boy's shadow stayed with his father. `the-lamp.md` now names it as the one shadow known not to have gone to the sea.

### [x] [process] `people.md:41`: The Keeper "has stood under no piece since the fall", but `the-lamp.md:122-125` (Draft A, item 7)… (PR #2136 review, 2026-12-22)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2136 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2136#issuecomment-7944101294). `axiomancer-mechanics/content/story/canon/people.md:41`: [control] The Keeper "has stood under no piece since the fall", but `the-lamp.md:122-125` (Draft A, item 7) keeps him in the Deep with the other lamplighters tending the largest piece's chain, and the largest piece casts no shadow (N:1237). The shadow claim and Draft A cannot both hold.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-27: T's ruling: the Keeper has stood under no piece since the fall. Draft A, item 7, now says he did not keep the largest piece's chain with the others. Draft A itself is still a draft (R2 is open).

### [x] [tests] `story-consistency.test.mjs:1`: Acceptance A1 names this test as proof of the seven canon files, but it never reads… (PR #2136 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2136 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2136#issuecomment-7944101294). `scripts/story-consistency.test.mjs:1`: [tests] Acceptance A1 names this test as proof of the seven canon files, but it never reads `axiomancer-mechanics/content/story/canon/` (it checks only `plan/ballots/story-consistency.md` against game sources). It passes 7 of 7 with the canon folder deleted.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Asserts the seven canon files exist and are non-empty and the canon README has a table row for the other six.

### [x] [tests] `plan-check.mjs:1`: Acceptance A2 names `node scripts/plan-check.mjs` as proof the overview links the canon and… (PR #2136 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2136 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2136#issuecomment-7944101294). `scripts/plan-check.mjs:1`: [tests] Acceptance A2 names `node scripts/plan-check.mjs` as proof the overview links the canon and confirms the defaults. That script checks plan and spec shape and never reads `story-overview.md`, so it would not catch a missing link or an unconfirmed default.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: not actionable: the finding faults the proof named on merged #2136's acceptance line, which cannot change; the overview links the canon and carries T's confirmation.

### [x] [tests] `build-title-assets.test.mjs:15`: The test asserts only the exported `WORDMARK_FONT` constant and that a TTF exists; a wrong… (PR #2145 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2145 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2145#issuecomment-7952188717). `axiomancer-mobile/scripts/build-title-assets.test.mjs:15`: [tests] The test asserts only the exported `WORDMARK_FONT` constant and that a TTF exists; a wrong `fontfile` or font family in `renderWordmark` would still pass, and nothing renders or inspects `splash-icon.png`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Extracted wordmarkTextOptions() (same values) and asserted font family/size and fontfile. splash-icon.png's pixels are still not inspected (a byte comparison would depend on the libvips build).

### [x] [tests] `PR body:Acceptance A1`: A1 is ticked as "the splash wordmark is Uncial Antiqua", but the named test never renders the… (PR #2145 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2145 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2145#issuecomment-7952188717). `PR body:Acceptance A1`: [tests] A1 is ticked as "the splash wordmark is Uncial Antiqua", but the named test never renders the wordmark or checks the shipped PNG.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Exported renderWordmark; new test compares a fresh render with the shipped splash-icon.png; added to assets:check.

### [x] [tests] `chapter2-4-enemies.engine.test.ts:50`: No test links `nearestBandLevel(bossSweep(...))` to the pinned Act Boss level 67; the sweep test… (PR #2141 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2141 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2141#issuecomment-7950092963). `axiomancer-mechanics/src/CLI/chapter2-4-enemies.engine.test.ts:50`: [tests] No test links `nearestBandLevel(bossSweep(...))` to the pinned Act Boss level 67; the sweep test only checks the win rate falls as level rises.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: superseded: the level sweep is gone; the boss is set by a VITAE and digits search, and a test holds the shipped setting against the nearest one.

### [x] [tests] `board-cues.engine.test.ts:103`: could-not-fail: only adds `foe: DECK_BOSS_FOE`, passes at the merge base; guards the fixture swap… (PR #2137 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2137 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2137#issuecomment-7946135708). `axiomancer-mobile/state/presenters/__tests__/board-cues.engine.test.ts:103`: [tests] could-not-fail: only adds `foe: DECK_BOSS_FOE`, passes at the merge base; guards the fixture swap, not the Creditor change
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: already fixed on main: a case asserts the staged foe is the Death Beholder with the `foe` option and is not without it.

### [x] [tests] `telegraph-kind.engine.test.ts:119`: could-not-fail: the Death Beholder had no phases before the change, so the case holds on the old… (PR #2137 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2137 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2137#issuecomment-7946135708). `axiomancer-mobile/state/presenters/__tests__/telegraph-kind.engine.test.ts:119`: [tests] could-not-fail: the Death Beholder had no phases before the change, so the case holds on the old code
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: already fixed on main, with the #2137 row above: the Quay-Crab case is the other side.

### [x] [tests] `act1-progression.test.ts:73`: File is `could-not-fail` (passes on the merge base); the ledger-lookup edit does not assert that… (PR #2129 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2129 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2129#issuecomment-7943877391). `axiomancer-mechanics/src/Game/act1-progression.test.ts:73`: [tests] File is `could-not-fail` (passes on the merge base); the ledger-lookup edit does not assert that bc-15 resolves to beaconward. Not the test A6 names.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the ledger test pins the four door foes, the Beaconward at bc-15 included.

### [x] [process] `lantern-deep.layout.ts:82`: The ld-8 blurb still says a Breakwater man "hangs in the jelly", but the node now draws the Green… (PR #2130 review, 2026-12-22)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2130 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2130#issuecomment-7942225911). `axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:82`: [control] The ld-8 blurb still says a Breakwater man "hangs in the jelly", but the node now draws the Green Jelly or the Lampwright (`LD_ELITE_DRAWS`), so half of runs show a jelly blurb over a Lampwright fight. This file is not in the diff, so no inline comment.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: the blurb says he "hangs in the water", which fits the Green Jelly and the Lampwright both.

### [x] [tests] `lantern-deep.engine.test.ts:120`: The loosened portrait check is true for any registered foe and passes on the merge base… (PR #2130 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2130 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2130#issuecomment-7942225911). `axiomancer-mechanics/src/World/e2e/lantern-deep.engine.test.ts:120`: [tests] The loosened portrait check is true for any registered foe and passes on the merge base (could-not-fail); the new nodes are covered by `lantern-deep-fights.engine.test.ts`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: no change needed: `lantern-deep-fights.engine.test.ts` covers the nodes.

### [x] [process] `act1-progression.test.ts:11`: `doorBossSlug` maps every non-`bw-` door to `death-beholder`, but this PR moves `cw-17` to the… (PR #2125 review, 2026-12-22)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2125 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2125#issuecomment-7928810431). `axiomancer-mechanics/src/Game/act1-progression.test.ts:11`: [control] `doorBossSlug` maps every non-`bw-` door to `death-beholder`, but this PR moves `cw-17` to the Collier; the "winnable, not free" and "still free" door tests (lines 76, 87) simulate the Death Beholder at cw-17 and never exercise the new boss. They pass while testing the wrong foe (the Collier shares the Death Beholder's door numbers, so this is a proxy, not a check).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: already fixed on main: the door tests read the foe from the ledger.

### [x] [process] `act1-progression.cli.ts:28`: `doorBoss()` hardcodes `death-beholder` for every non-`bw-` node, so the door win-rate report and… (PR #2125 review, 2026-12-22)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2125 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2125#issuecomment-7928810431). `axiomancer-mechanics/src/CLI/act1-progression.cli.ts:28`: [control] `doorBoss()` hardcodes `death-beholder` for every non-`bw-` node, so the door win-rate report and `printWalk` label cw-17 as the Death Beholder, not the Collier that `act1FightLedger` now pins there.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: already fixed on main: `doorBoss()` reads the foe from the ledger.

### [x] [tests] `lane-set.engine.test.tsx:155`: The draft-line test hands `laneLine` to `CombatRewardsOverlay` directly, and the store test checks… (PR #2122 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2122 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2122#issuecomment-7927958494). `axiomancer-mobile/state/presenters/__tests__/lane-set.engine.test.tsx:155`: [tests] The draft-line test hands `laneLine` to `CombatRewardsOverlay` directly, and the store test checks the slice separately. The `CombatEncounterPanel` to `VictoryScreen` to overlay hop is untested, so dropping either leaves every test green.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: the same render test, from the store's combatReward.laneLine through the panel to the victory screen offer, covers it.

### [x] [tests] `act1-elites.engine.test.ts:84`: could-not-fail: the reworked "every other fight is its table row" case passes at the merge base… (PR #2118 review, 2026-12-21)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2118 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2118#issuecomment-7927030301). `axiomancer-mechanics/src/World/e2e/act1-elites.engine.test.ts:84`: [tests] could-not-fail: the reworked "every other fight is its table row" case passes at the merge base, because the CW/BC/LD row maps fall back to Float-Eye when empty. `benched-foes-home.engine.test.ts` does pin the node-to-foe mapping and fails on the parent.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed with the other act1-elites row (review of #2118).

### [x] [finding] `combat.reward-lanes.ts:159`: `lanesOfCard` credits every registered lane that lists the card, including lanes outside the… (PR #2120 review, 2026-12-21)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2120 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2120#issuecomment-7926910515). `axiomancer-mechanics/src/Combat/combat.reward-lanes.ts:159`: [a1:logic] `lanesOfCard` credits every registered lane that lists the card, including lanes outside the state's pool (`unlockedLaneIds`), so `shares` can hold a lane that `lanes` omits.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: a card is credited only to lanes of the state's pool, with a test for a locked lane.

### [x] [tests] `character-roster.engine.test.ts:161`: The two-lane deck-check case passes on the parent (could-not-fail). (PR #2120 review, 2026-12-21)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2120 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2120#issuecomment-7926910515). `axiomancer-mechanics/src/Character/e2e/character-roster.engine.test.ts:161`: [tests] The two-lane deck-check case passes on the parent (could-not-fail). It pins existing behaviour. The acceptance line is still covered by the share-crediting test, which does fail on the parent.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: no change needed: it pins existing behaviour, and the share-crediting test fails on the parent.

### [x] [process] `enemy-curses.cards.ts:41`: The Pledge's PAID line is only a `paidSummary`, and `scaleCardForStats` deletes it at non-neutral… (PR #2115 review, 2026-12-21)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2115 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2115#issuecomment-7925097343). `axiomancer-mechanics/src/Cards/library/enemy-curses.cards.ts:41`: [control] The Pledge's PAID line is only a `paidSummary`, and `scaleCardForStats` deletes it at non-neutral stats, so the PAID face falls back to "utility" instead of "Repay: his debt falls 1".
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed with the other Pledge row (review of #2115): `scaleCardForStats` keeps the authored line.

### [x] [tests] `act-boss.engine.test.ts:177`: No test plays a Pledge under TANGLE or the curfew, and the FREE test does not check GUARD 6 and… (PR #2115 review, 2026-12-21)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2115 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2115#issuecomment-7925097343). `axiomancer-mechanics/src/Enemy/e2e/act-boss.engine.test.ts:177`: [tests] No test plays a Pledge under TANGLE or the curfew, and the FREE test does not check GUARD 6 and DEAL 6.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: already fixed on main: `act-boss.engine.test.ts` plays the Pledge under TANGLE and the curfew and pins GUARD 6 and DEAL 6.

### [x] [tests] `cutscene-view.CU1a.engine.test.ts:17`: The 10 new scene ids live in three hand-typed lists (AUTHORED here, SCENES in cutscenes.test.ts… (PR #2094 review, 2026-12-21)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2094 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2094#issuecomment-7923147398). `axiomancer-mobile/state/e2e/cutscene-view.CU1a.engine.test.ts:17`: [tests] The 10 new scene ids live in three hand-typed lists (AUTHORED here, SCENES in cutscenes.test.ts, PICTURES in narrator-verdicts.test.mjs). No test checks that every `scene:` id in content.ts is a key of CUTSCENE_SCENES, and the mechanics test still pins only the original four. An id in content.ts and PICTURES but missing from the registry would show the fallback picture and pass every test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: every `scene:` id in content.ts must be in the bundled list `cutscenes.test.ts` checks against the registry.

### [x] [tests] `item-sprites.test.ts:1`: The two relic sprites moved from the ring placeholder to new PNGs and their labels changed, but no… (PR #2094 review, 2026-12-21)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2094 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2094#issuecomment-7923147398). `axiomancer-mobile/components/icons/__tests__/item-sprites.test.ts:1`: [tests] The two relic sprites moved from the ring placeholder to new PNGs and their labels changed, but no test changed. The existing tests check only that a sprite and a label exist, so they pass with the old relic-disarming-plea.png still wired in.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Pins the two relic labels and that each sprite is its own file.

### [x] [finding] `act1-playtest.ts:60`: The fight key, foe and level name only the first foe of an elite node (`bw-c1`, `bw-l4`, `bw-w5`… (PR #2101 review, 2026-12-21)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2101 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2101#issuecomment-7921424329). `axiomancer-mechanics/src/Game/act1-playtest.ts:60`: [a2:logic] The fight key, foe and level name only the first foe of an elite node (`bw-c1`, `bw-l4`, `bw-w5` draw one of 2 to 3); `arrive` runs the seeded draw, so the sheet can show numbers for a foe that does not open.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: A playtest fixture on a node that draws several foes now stages the ledger foe's payload (stagedEvent), so the fight that opens matches the sheet; new test checks every fight under three draw rolls.

### [x] [finding] `combat-playtest.mjs:220`: `record` rebuilds the rows from the current measured history, not the sheet T played; a refresh in… (PR #2101 review, 2026-12-21)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2101 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2101#issuecomment-7921424329). `scripts/combat-playtest.mjs:220`: [a1:logic] `record` rebuilds the rows from the current measured history, not the sheet T played; a refresh in between can renumber rows and misattribute verdicts.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: `sheet` saves its rows and stamps to node_modules/.cache/combat-playtest-sheet.json; `record` reads that file (never the engine or the history) and refuses without one. Command doc says so.

### [x] [tests] `combat-playtest.test.mjs:1`: `main()` (sheet and record modes, the CLI spawn, the report write, `--dry-run`) has no test; only… (PR #2101 review, 2026-12-21)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2101 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2101#issuecomment-7921424329). `scripts/combat-playtest.test.mjs:1`: [tests] `main()` (sheet and record modes, the CLI spawn, the report write, `--dry-run`) has no test; only pure helpers are covered.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: main() and loadFights() exported with injectable deps; tests cover sheet, record, --dry-run, report write, missing sheet and flag, usage, and the CLI call/failure.

### [x] [tests] `state-fixture.engine.test.ts:122`: No test that an inline JSON fixture returns null with dev tools off; the only off-case uses a… (PR #2101 review, 2026-12-21)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2101 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2101#issuecomment-7921424329). `axiomancer-mobile/state/e2e/state-fixture.engine.test.ts:122`: [tests] No test that an inline JSON fixture returns null with dev tools off; the only off-case uses a registry id.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the inline fixture resolves to null with dev tools off.

### [x] [tests] `DeckScreen.test.tsx:158`: Test is titled "draws the selected one in ivory" but only asserts the selected border differs from… (PR #2099 review, 2026-12-21)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2099 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2099#issuecomment-7921387164). `axiomancer-mobile/app/(tabs)/deck/__tests__/DeckScreen.test.tsx:158`: [tests] Test is titled "draws the selected one in ivory" but only asserts the selected border differs from the idle one; gold or any colour would pass, so the sulfur-to-parchment change is not pinned.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: no longer applies: that test is gone from the deck screen's suite.

### [x] [debt] `status.mjs:52`: The `- Ballots seen: <ids>` line a `## Ruling` must carry is documented only in status.mjs and its… (PR #2102 review, 2026-12-21)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2102 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2102#issuecomment-7921407790). `scripts/skill-tune/status.mjs:52`: [a1:seams] The `- Ballots seen: <ids>` line a `## Ruling` must carry is documented only in status.mjs and its tests (not in the spec, `plan/ballots/README.md`, `docs/lane-creator-drafting.md` or the card-round staging). A ruling written without it makes `lastRuledCardProposal` throw and crashes step 5 of /lane-creator; a ruling on the A/B results that omits the two A/B ballot ids counts those slots as new forever.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: step 5 of `.claude/commands/lane-creator.md` says a tuning round's `## Ruling` carries the `- Ballots seen:` line and why.

### [x] [tests] `card-reserve.test.mjs:24`: `parent-tests` reports could-not-fail: the new loop only copies the pages the live ledgers' `page:`… (PR #2102 review, 2026-12-21)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2102 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2102#issuecomment-7921407790). `scripts/skill-tune/card-reserve.test.mjs:24`: [tests] `parent-tests` reports could-not-fail: the new loop only copies the pages the live ledgers' `page:` keys name, adds no assertion, and passes on the parent. No test pins the new A/B keys or pages (id coverage, shuffle, no leaked "new"/"original" or old ids; the Playwright check is not committed).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: One test over both committed A/B pages and keys: half of each slot new, order shuffled, no new/original in shown card text, only known CARDS fields, why not rendered, no old ids.

### [x] [finding] `2026-12-21_004320ff-cd7a-5c39-8406-77187175466f.md:15`: The diff deletes 24 rows already on main from this shard (the 06:13 to 06:22 pilot, lane-creator… (PR #2112 review, 2026-12-21)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2112 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2112#issuecomment-7921364288). `telemetry/2026-12-21_004320ff-cd7a-5c39-8406-77187175466f.md:15`: The diff deletes 24 rows already on main from this shard (the 06:13 to 06:22 pilot, lane-creator, plot and consolidate rows) and writes 12 new ones in their place, so the append-only log loses the overnight session's rows. The PR body says the shard covers the overnight run and the follow-up, but only the follow-up's rows remain. The new rows should have been appended below the existing ones.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: already fixed on main: 27d56e064 restored the rows.

### [x] [finding] `content.ts:942`: The Beacon Crags stair prompt says "I have counted them" without placing the count before the fall, as its siblings at 829 and 1137 now do (PR #2088 review, 2026-12-21)
- category: content
- impact: 4
- ease: 9
- detail: LOW from the `pass` verdict on #2088 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2088#issuecomment-7899497267). `axiomancer-mechanics/src/World/MapEvents/content.ts:942`: the narrator never left the Deep (spec 317 ruling R1), so a count made on this stair has to be one he made before the Lamp fell. Swaps CH1-07 and CH1-12 reworded the other two stairs to say so; this one was missed.
- next: `/iterate`: reword in the voice of the CH1-07 and CH1-12 swaps, then update `narrative.md` and `narrative-extract.json`.
- closed 2026-12-26: fixed: "I counted them before the Lamp came down", so the count stands before the narrator stayed in the Deep.

### [x] [finding] `hazard.content.ts:174`: The Rising Water now comes "in over the rock", but its safe note, route names and id still describe an interior gallery (PR #2088 review, 2026-12-21)
- category: content
- impact: 4
- ease: 7
- detail: LOW from the `pass` verdict on #2088. `axiomancer-mechanics/src/World/Hazard/hazard.content.ts:174`: swap CH1-35 moved the scenario onto the open reef (SC-36), but `safeBoardNote` "wade the long gallery before it fills", `safeRouteName` "THE LONG GALLERY", `riskRouteName` "THE DROWNED DOOR" and the id `flooded-undercroft` still put it indoors. Keep the id, since saves and tests key on it; reword the three display strings only.
- next: `/iterate`: reword the three strings, re-run check-prose and hazard.engine.test.
- closed 2026-12-26: fixed: THE LONG REEF and THE DROWNED GAP, with their note and the one line that still named a door; the id stays.

### [x] [tests] `CombatCombatantPane.lamplighter.test.tsx:31`: The test cannot fail; the #2088 diff only renamed its fixture and titles (PR #2088 review, 2026-12-21)
- category: tests
- impact: 3
- ease: 8
- detail: LOW from the `pass` verdict on #2088. `axiomancer-mobile/components/combat/encounter/__tests__/CombatCombatantPane.lamplighter.test.tsx:31`: the test passes on the merge base too. The Glass-Boy name is pinned by the Enemy engine tests, so this pane test should pin something of its own: the lamp tooltip in `combat-encounter.engine.ts:2238`, read through the pane, or nothing.
- next: `/iterate`: make it fail on the merge base, or delete it.
- closed 2026-12-25: not reproduced: the test asserts the frame rows for idle, attack, struck and reduced motion, so it can fail; only the #2088 rename could not.

### [x] [process] Content swaps must run the root `npm test`: #2088 merged green, then turned `main` red on the narrator-verdicts ledger (spec 317, 2026-12-21)
- category: process
- impact: 6
- ease: 7
- detail: `scripts/narrator-verdicts.test.mjs` pins `BW_NODE_SCENES` in content.ts to `plan/ballots/narrator-chapter1.md`, character for character. PR #2088 changed six Breakwater panels. Its checks passed and it merged, then the root lane on `main` failed. #2089 fixed it by carrying CH1-01 to 06 into the ledger. Either the PR lanes do not run that test when only content.ts changes, or they ran before the ledger mismatch existed. Find out which. Then make a content.ts change trigger the root test on the PR, and add the ledger step to the content-swap close-out.
- next: `/iterate`: check the verify-root path filter for content.ts; fix it, or add the ledger step to `skills/next/build.md`.
- closed 2026-12-24: fixed: `verify-mechanics.yml` runs `narrator-verdicts.test.mjs`, so a `content.ts` change meets the ledger on its own PR.

### [ ] [finding] Eight story-consistency rows are still open: seven in chapters 2 to 4 (SC-34, 40, 45, 46, 47, 49, 50) and SC-15, held for Act 2 (spec 317 residue, 2026-12-21)
- category: content
- impact: 6
- ease: 5
- detail: Spec 317 covered only chapter 1; these rows are outside its rulings. SC-15 (the labyrinth's second narrator) is held by T's call #12 until Act 2. The other seven are SC-34 (the Collier's daughter has two graves), SC-40 (the Crags toll gate), SC-45 and SC-47 (the Story page), SC-46 (the Crags beat comes too early), SC-49 (the northern stair on the southern cliff) and SC-50 (the East Cave). Each row in `plan/ballots/story-consistency.md` has its Old strings and a proposed Fix.
- next: plot a chapter 2 to 4 tightening pass, the twin of spec 317: rulings first, then swaps.
- note 2026-12-27: T's ruling: fix these after Chapter 1 is finished. Not to be plotted before then.

### [ ] [finding] The blind read after spec 317 lost the ending: the Keeper asks for the four pieces and the scene is terminal, with no choice and no outcome (blind read, 2026-12-21)
- category: content
- impact: 8
- ease: 3
- detail: `docs/reports/narrative/2026-12-20-story-beats.md` § "The ending(s)". The deep stair is the last scene the narrative reaches. A reader cannot tell whether the player hands the pieces over, keeps them or carries them down, or what follows. The only other ending is the failure line, where another traveller is already climbing. T decides whether the ending is unwritten work for Act 1 or a deliberate cut to Act 2.
- next: T call. If it is Act 1 work, plot the deep-stair choice and its outcomes. ([loop-call] for T: not loop-buildable until decided.)
- answered: T, 2026-12-21: the Keeper is revealed as a participant and takes the remade Lamp for his own gain (direction, not locked). Recorded as spec 318 R1; the brief is `canon/act1-ending.md` (318.1). How the Lamp was broken and scattered after its sale is still open (318 R2).

### [ ] [finding] The blind read cannot name the player's sin, or tell whether sparing and killing change anything (blind read, 2026-12-21)
- category: content
- impact: 7
- ease: 4
- detail: `2026-12-20-story-beats.md` § "What I'm unsure of". Death lines, the Death Beholder journal and the deep stair all call the player a penitent come for a witness and a pardon, but no crime is ever named. The mercy prompt says no light is watching; at the deep stair the Keeper says he saw each one. No line shows the tally reaching any outcome. These may be deliberate silences. If they are, the reader still needs one line that marks them as silences, so they do not read as gaps.
- next: T call: name the sin or mark the silence; decide whether the mercy tally reaches the ending. ([loop-call] for T: not loop-buildable until decided.)
- answered: T, 2026-12-21: "I genuinely don't know yet." Still open; recorded in `canon/open.md` (spec 318 R3).

### [x] [finding] Eight smaller gaps the blind read could not close: Abel Corse and the master, the Far Bank, the timeline, the Beaconward's master, the Death Beholder, Dunmore's son, the coastal dead and Ann's brother (blind read, 2026-12-21)
- category: content
- impact: 5
- ease: 5
- detail: `2026-12-20-story-beats.md` § "What I'm unsure of". (1) Abel Corse is named as the master but speaks of the master in the third person (CH1-11 meant him to cover for a living master; the reader did not get it). (2) The Far Bank's black water: homecoming, judgement or salvation? (3) How old the narrator is, and how far the Lamp's fall lies from the harbour sale thirty years ago. (4) Whether the Beaconward serves the giant, the Creditor or the Keeper. (5) Whether the Death Beholder, boss of all three inland chapters, is one creature or three men. (6) What is behind the Keep Gate grate. (7) How the coastal drowned reach the Deep. (8) How Ann's brother came home. The vault door is held for Act 2 and is not counted here.
- next: T marks each as resolve or keep as a mystery; the resolve set goes into the chapter 2 to 4 pass, (1) into a chapter 1 swap.
- answered: T, 2026-12-21: "write whatever keeps everything consistent". Spec 318.1 answers all eight in the canon folder; this row closes when 318.1 merges.
- closed 2026-12-24: done: spec 318.1 merged (#2136) and the canon folder answers all eight.

### [x] [process] `2026-12-20-oracle-diff.md:56`: NC-06 (class A, Half-Taken spared) has no SC row in the ballot and is not listed under "Findings… (PR #2085 review, 2026-12-20)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2085 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2085#issuecomment-7886919143). `docs/reports/narrative/2026-12-20-oracle-diff.md:56`: [control] NC-06 (class A, Half-Taken spared) has no SC row in the ballot and is not listed under "Findings not filed as rows", so the claim that confirmed findings are rows SC-25 to SC-52 drops it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: NC-06 is listed under "Findings not filed as rows", with CH1-24 as what closed it.

### [x] [tests] `narrative-extract.test.mjs:28`: Nothing runs `--check` against the committed narrative.md or the CLI exit path, and the… (PR #2085 review, 2026-12-20)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2085 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2085#issuecomment-7886919143). `scripts/narrative-extract.test.mjs:28`: [tests] Nothing runs `--check` against the committed narrative.md or the CLI exit path, and the missing-line test has no altered-line case; its escape replace is a no-op, so the "1,341 of 1,341" claim is not guarded.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Escape now reaches missingFrom, added an altered-line case and a --check CLI test (exit 0 and 1) against a temp file.

### [x] [tests] `charcoal-wood.engine.test.ts:165`: The `[content]` sweep is the only check on the tower and hermit cache actions, the cw-6 actions and… (PR #2074 review, 2026-12-20)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2074 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2074#issuecomment-7882626018). `axiomancer-mechanics/src/World/e2e/charcoal-wood.engine.test.ts:165`: [tests] The `[content]` sweep is the only check on the tower and hermit cache actions, the cw-6 actions and the camp, hazard and rest lines; they could be empty, duplicated or swapped and it would pass. Nothing names `CW_TOWER_CACHE_ACTIONS`, `CW_HERMIT_CACHE_ACTIONS` or Caleb Sowerby's camp line.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: cw-2 and cw-13 cache actions are now asserted slot by slot with toEqual, replacing the whole-JSON toContain entries.

### [x] [tests] `charcoal-wood.engine.test.ts:149`: The PR says T's cw-6 cave lines are kept word for word and that T's locked passage is the cw-19… (PR #2074 review, 2026-12-20)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2074 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2074#issuecomment-7882626018). `axiomancer-mechanics/src/World/e2e/charcoal-wood.engine.test.ts:149`: [tests] The PR says T's cw-6 cave lines are kept word for word and that T's locked passage is the cw-19 fight line, but the other fights get only a truthy check, so rewording either would pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Added the cw-19 fight line to the word-for-word table.

### [x] [process] `HazardOverlays.tsx:255`: The outcome line is still wrapped in typographic quotes, though the PR rewrote it as Narrator… (PR #2079 review, 2026-12-20)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2079 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2079#issuecomment-7881752099). `axiomancer-mobile/components/hazard/HazardOverlays.tsx:255`: [control] The outcome line is still wrapped in typographic quotes, though the PR rewrote it as Narrator narration (hazard.engine.ts) and dropped the quotes from the village keeper and host lines. The outcome screen now quotes narration.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the quotes are gone; `HazardOverlays.test.tsx` pins the bare line.

### [x] [tests] `village-keepers.test.ts:62`: Per-village lookup is tested only at the selector. (PR #2079 review, 2026-12-20)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2079 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2079#issuecomment-7881752099). `axiomancer-mobile/state/presenters/__tests__/village-keepers.test.ts:62`: [tests] Per-village lookup is tested only at the selector. No screen-level test renders the village counter or blacksmith on a keeper node, so a dropped `world` argument in `useVillageCounter` or the blacksmith screen would pass every test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: already fixed on main: `smiths-iron-trade.SI1f.test.tsx` renders the Shop and Blacksmith screens and asserts each node's own keeper line.

### [x] [tests] `village-keepers.test.ts:100`: `chapterCompleteChapterName` is asserted as a bare function. (PR #2079 review, 2026-12-20)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2079 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2079#issuecomment-7881752099). `axiomancer-mobile/state/presenters/__tests__/village-keepers.test.ts:100`: [tests] `chapterCompleteChapterName` is asserted as a bare function. No test covers the chapter-complete screen calling it with the map being left, so reverting to the fixed constant would pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Screen case with the current map charcoal-wood asserts THE CHARCOAL WOOD.

### [x] [tests] `aftermath-lines.engine.test.ts:52`: The full-roster guard checks only that each A7 field is non-empty; spec A7's clause that no foe's… (PR #2078 review, 2026-12-20)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2078 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2078#issuecomment-7881591644). `axiomancer-mechanics/src/Enemy/e2e/aftermath-lines.engine.test.ts:52`: [tests] The full-roster guard checks only that each A7 field is non-empty; spec A7's clause that no foe's lore names another creature has no test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Added a full-roster case: no foe's lore names another creature, with an exact list of the five existing mentions of the Creditor and the Beaconward.

### [x] [debt] `keyword-atlas.md:67`: The SACRIFICE row still says "Crimson Return" (now Debt Forgiven); the PR updated combat.md and… (PR #2072 review, 2026-12-20)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2072 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2072#issuecomment-7881230559). `axiomancer-mechanics/docs/keyword-atlas.md:67`: [a1:seams][control] The SACRIFICE row still says "Crimson Return" (now Debt Forgiven); the PR updated combat.md and game-model.md but not this file.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the row names Debt Forgiven and Owed in Blood.

### [x] [debt] `keyword-atlas.md:48`: The LEECH row still says "the Ruby Tithe and Open Vein signatures"; they are now Owed in Blood and… (PR #2072 review, 2026-12-20)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2072 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2072#issuecomment-7881230559). `axiomancer-mechanics/docs/keyword-atlas.md:48`: [a1:seams][control] The LEECH row still says "the Ruby Tithe and Open Vein signatures"; they are now Owed in Blood and Settle Up, and "Open Vein" is also a live Blood Price card, so it reads as the card.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the row names Owed in Blood and Settle Up.

### [x] [tests] `combat.signature.test.ts:283`: Nothing pins the six new descriptions or the Lee Shore, Borrowed Light and Stand the Tide names… (PR #2072 review, 2026-12-20)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2072 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2072#issuecomment-7881230559). `axiomancer-mechanics/src/Combat/combat.signature.test.ts:283`: [tests] Nothing pins the six new descriptions or the Lee Shore, Borrowed Light and Stand the Tide names; blood-price.engine.test.ts and CombatEncounterPanel.screen-events.test.tsx pass on the parent (could-not-fail).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Table test pins name and description of the three Blood Price and three Defender signatures as they are today.

### [x] [finding] `hazard-stakes.engine.ts:19`: `selectCurrentNodePlace` is imported but never used; the place is still computed inline at lines… (PR #2063 review, 2026-12-20)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2063 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2063#issuecomment-7873104308). `axiomancer-mobile/state/presenters/hazard-stakes.engine.ts:19`: [a1:logic][a1:seams][control] `selectCurrentNodePlace` is imported but never used; the place is still computed inline at lines 100 and 139, so the stakes card and board header are not tied to one function
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: both stakes selectors read `selectCurrentNodePlace`.

### [x] [tests] `RouteSelect.tsx:217`: The route select subtitle has no test; dropping it would pass every test (PR #2063 review, 2026-12-20)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2063 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2063#issuecomment-7873104308). `axiomancer-mobile/components/hazard/RouteSelect.tsx:217`: [tests] The route select subtitle has no test; dropping it would pass every test
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the subtitle is asserted, and its absence.

### [x] [tests] `tooltip.engine.test.ts:38`: Acceptance A5 (no tooltip says hp) asserts only 3 of the changed strings and has no sweep of… (PR #2063 review, 2026-12-20)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2063 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2063#issuecomment-7873104308). `axiomancer-mobile/state/presenters/__tests__/tooltip.engine.test.ts:38`: [tests] Acceptance A5 (no tooltip says hp) asserts only 3 of the changed strings and has no sweep of tooltip content
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: a sweep over every static, effect, card and hazard-keyword tooltip finds no hp.

### [x] [tests] `hazard-stakes.engine.test.ts:43`: The call-site wiring that passes the place in (`app/hazard/index.tsx`, `HazardPuzzleNodeBoard.tsx`)… (PR #2063 review, 2026-12-20)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2063 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2063#issuecomment-7873104308). `axiomancer-mobile/state/presenters/__tests__/hazard-stakes.engine.test.ts:43`: [tests] The call-site wiring that passes the place in (`app/hazard/index.tsx`, `HazardPuzzleNodeBoard.tsx`) is not covered; reverting either leaves tests green
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Three-round board on bw-h4 asserts the place title and hazard subtitle (puzzle half was already covered).

### [x] [finding] `pr-unstick.mjs:81`: `check-runs?filter=all` keeps old failed attempts; `checksGreen` forgives only a replaced… (PR #2048 review, 2026-12-19)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2048 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2048#issuecomment-7872235141). `scripts/pr-unstick.mjs:81`: [a1:logic][a1:seams][control] `check-runs?filter=all` keeps old failed attempts; `checksGreen` forgives only a replaced `cancelled` run, so a failure re-run green on the same head never unsticks (use `filter=latest`)
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: a red run is forgiven once a newer run of its name succeeded.

### [x] [finding] `pr-unstick.mjs:81`: check-runs is read with `filter=all`, but `checksGreen` forgives only a `cancelled` run replaced by… (PR #2048 review, 2026-12-19)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2048 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2048#issuecomment-7860948403). `scripts/pr-unstick.mjs:81`: [a1:logic][a1:seams] check-runs is read with `filter=all`, but `checksGreen` forgives only a `cancelled` run replaced by a later success. A `failure` or `timed_out` run re-run green on the same head (pr-autofix's own `rerun` job does this after a Retro fix) stays in the list, so the result is `keep` and the label never clears. Use `filter=latest` (as `pr-merge.mjs:438` does) or extend the replaced-by-later-success rule to every red conclusion.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed with the row above it: the replaced-by-later-success rule covers every red conclusion.

### [x] [finding] `pr-autofix.yml:225`: The comment at line 188 says the dispatched pr-review "reuses the head's pass by digest", but… (PR #2048 review, 2026-12-19)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2048 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2048#issuecomment-7860948403). `.github/workflows/pr-autofix.yml:225`: [a1:logic] The comment at line 188 says the dispatched pr-review "reuses the head's pass by digest", but `reviewWanted` returns `go: true` for a dispatch before the head and digest reuse checks and before the pass cap, so every unstick starts a fresh full review and the merge job needs a new verdict on that head. Behaviour runs as written; the stated contract and the cost differ.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the comment says a dispatch runs a full review.

### [x] [tests] `loop-pr.test.mjs:107`: The unstick job is pinned only by regex over the job text. (PR #2048 review, 2026-12-19)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2048 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2048#issuecomment-7860948403). `scripts/loop-pr.test.mjs:107`: [tests] The unstick job is pinned only by regex over the job text. Nothing checks the `case`/`read -r _ pr sha` handoff or the order remove-label, comment, dispatch, so a reordered or broken step still passes.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the test pins the early exit, the handoff and the order label, comment, dispatch.

### [x] [debt] `pr-autofix.yml:197`: The `unstick` job's permissions omit `checks: read`, which the check-runs read needs… (PR #2048 review, 2026-12-19)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2048 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2048#issuecomment-7860948403). `.github/workflows/pr-autofix.yml:197`: [a1:seams] The `unstick` job's permissions omit `checks: read`, which the check-runs read needs; `pr-review.yml:323` declares it for the same call. It may work on a public repo, but nothing pins it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the job declares `checks: read`, and a test pins it.

### [x] [process] `131-sb1-set-bonuses.md:90`: Open chunk's verify gate still runs `node scripts/check-deadlines.mjs`, which this PR deletes… (PR #2056 review, 2026-12-19)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2056 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2056#issuecomment-7870990578). `plan/131-sb1-set-bonuses.md:90`: [control] Open chunk's verify gate still runs `node scripts/check-deadlines.mjs`, which this PR deletes (MODULE_NOT_FOUND for the builder).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: no longer applies: spec 131 has retired with its verify gate.

### [x] [process] `119-bv1-ballot-verdicts.md:96`: Chunk 119.3's verify gate still lists the deleted `node scripts/check-deadlines.mjs`. (PR #2056 review, 2026-12-19)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2056 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2056#issuecomment-7870990578). `plan/119-bv1-ballot-verdicts.md:96`: [control] Chunk 119.3's verify gate still lists the deleted `node scripts/check-deadlines.mjs`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: `plan/pending/audit-stale-paths.md` takes the deleted script out of the gate at settle.

### [ ] [tests] `pr-resolve.test.mjs:466`: new case passes at the merge base (`could-not-fail`): it pins settle's existing hold behaviour but… (PR #2042 review, 2026-12-18)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2042 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2042#issuecomment-7846803073). `scripts/pr-resolve.test.mjs:466`: [tests] new case passes at the merge base (`could-not-fail`): it pins settle's existing hold behaviour but cannot fail if a worker omits `absorb:`, so "guarded by" overstates it
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-25: looked at and left open: The test file cannot see a worker omitting absorb: in a parallel branch. A real guard is a new plan-check rule requiring absorb: on every non-last close (an owner call on process), and the other option edits identity/footguns.md, which is forbidden.

### [x] [finding] `check-gate-latch.mjs:15`: LATCH is any `useRef` in the file and NAV matches only the literal `router.push(` or… (PR #2010 review, 2026-12-18)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2010 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2010#issuecomment-7845430858). `scripts/check-gate-latch.mjs:15`: [a2:logic][control] LATCH is any `useRef` in the file and NAV matches only the literal `router.push(` or `router.replace(`. A gate with an unrelated ref still pushing from a `[x, router]` effect passes, and `routerRef.current.push(`, a destructured `push` or `router?.push(` drop a gate out of the lint. The footgun line claims more than the lint checks.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: a latch is a ref read in an `if` and set, and `routerRef.current.push`, `router?.push` and a destructured `push` count as pushes.

### [x] [debt] `check-gate-latch.mjs:32`: The guard reads `axiomancer-mobile/components` but runs only in root `npm test`, whose… (PR #2010 review, 2026-12-18)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2010 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2010#issuecomment-7845430858). `scripts/check-gate-latch.mjs:32`: [a2:seams] The guard reads `axiomancer-mobile/components` but runs only in root `npm test`, whose `verify-root` lane excludes `axiomancer-mobile/**`. A mobile-only PR adding an unlatched `*Gate.tsx` skips it. `check-walk-testids.mjs` gets its own step in `verify-mobile.yml:134` for this reason.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: `verify-mobile.yml` runs the guard beside the walk-testid one.

### [x] [tests] `CacheGate.test.tsx:35`: CacheGate's router mock is stable, so the fresh-router case the latch fixes is never exercised and… (PR #2010 review, 2026-12-18)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2010 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2010#issuecomment-7845430858). `axiomancer-mobile/components/__tests__/CacheGate.test.tsx:35`: [tests] CacheGate's router mock is stable, so the fresh-router case the latch fixes is never exercised and this suite passes without the change.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: `gate-latch.test.tsx` drives the cache gate with a fresh router each render, and its re-arm.

### [x] [tests] `BlacksmithGate.tsx:1`: The new latch has no gate test in the diff or the tree. (PR #2010 review, 2026-12-18)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2010 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2010#issuecomment-7845430858). `axiomancer-mobile/components/BlacksmithGate.tsx:1`: [tests] The new latch has no gate test in the diff or the tree.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: `gate-latch.test.tsx` covers the blacksmith gate.

### [x] [tests] `ItemRewardGate.tsx:1`: The new latch has no gate test in the diff or the tree. (PR #2010 review, 2026-12-18)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2010 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2010#issuecomment-7845430858). `axiomancer-mobile/components/item-reward/ItemRewardGate.tsx:1`: [tests] The new latch has no gate test in the diff or the tree.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: `gate-latch.test.tsx` covers the item-reward gate.

### [x] [tests] `RestGate.test.tsx:119`: The fresh-router test covers one of four gates, and no test covers the re-arm path (slice empties… (PR #2010 review, 2026-12-18)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2010 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2010#issuecomment-7845430858). `axiomancer-mobile/components/__tests__/RestGate.test.tsx:119`: [tests][control] The fresh-router test covers one of four gates, and no test covers the re-arm path (slice empties, refills, pushes again).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: `gate-latch.test.tsx` covers all four session gates and the re-arm path.

### [x] [finding] `review-fix.md:76`: The text says the retro report reads the `NEEDS_T:` line from the PR's commits. (PR #2033 review, 2026-12-18)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2033 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2033#issuecomment-7830544951). `skills/review-fix.md:76`: The text says the retro report reads the `NEEDS_T:` line from the PR's commits. `scripts/plan/retro-report.mjs` reads only commit subjects and the PR body `Retro:` line, so nothing consumes the line.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: already fixed on main: `needsTLines` reads the line from each PR's commit messages.

### [x] [finding] `retro-text.test.mjs:117`: The assertion was loosened and now passes on the merge base (`could-not-fail`). (PR #2033 review, 2026-12-18)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2033 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2033#issuecomment-7830544951). `scripts/retro-text.test.mjs:117`: The assertion was loosened and now passes on the merge base (`could-not-fail`). It does not add the "commit body" check the PR body claims. `loop-pr.test.mjs` does pin the real wording.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: no change needed: `loop-pr.test.mjs` pins the real wording.

### [x] [finding] `check-plan-queues.mjs:197`: A finished-row heading dated after today or not a real calendar date passes `FINISHED_HEAD` and is… (PR #2035 review, 2026-12-18)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2035 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2035#issuecomment-7832749607). `scripts/check-plan-queues.mjs:197`: [a1:logic][a1:seams][control] A finished-row heading dated after today or not a real calendar date passes `FINISHED_HEAD` and is skipped by `undatedFinished`, but `blockDate` returns null for it, so the prune never moves it and nothing reports it. Hand-edited headings only.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: a finished heading with a future or impossible date is a finding.

### [x] [tests] `plan-marked-scripts.test.mjs:28`: `parent-tests` reports could-not-fail: all three cases pass on the merge base. (PR #2036 review, 2026-12-18)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2036 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2036#issuecomment-7835132140). `scripts/plan-marked-scripts.test.mjs:28`: [tests] `parent-tests` reports could-not-fail: all three cases pass on the merge base. Acceptance A5 (the deviations row for the settled view's footgun check) names only this test, but `settled.mjs` is already named in two other rows, so the test cannot show that the new row exists. A6 is covered in kind by the scratch-copy case, which does fail when a marked script is unlisted.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Asserts the deviations row for the settled view's footgun check exists and names settled.mjs and footgunsRefusal.

### [x] [tests] `report.test.mjs:27`: A28's "a run writes the report" branch in `run.mjs` (full run writes, chosen ids do not) has no… (PR #2030 review, 2026-12-17)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2030 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2030#issuecomment-7823381928). `scripts/probe/report.test.mjs:27`: [tests] A28's "a run writes the report" branch in `run.mjs` (full run writes, chosen ids do not) has no test; inverting the `only.length` guard passes every test
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: The only.length guard moved into finishRun() in report.mjs, used by run.mjs; both branches are tested and run.mjs is pinned to it.

### [ ] [finding] `glue.mjs:41`: `claudeStarts` pin is weaker than claimed: `([^\n]*)` swallows a second same-line `claude` start… (PR #2028 review, 2026-12-17)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2028 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2028#issuecomment-7823108052). `scripts/probe/glue.mjs:41`: [a1:logic][tests] `claudeStarts` pin is weaker than claimed: `([^\n]*)` swallows a second same-line `claude` start into the first start's args (confirmed by running it), `args` is only checked with `startsWith('probeArgs(')` so `probeArgs(...).concat([...])` passes, non-literal `claude` forms are not found, and a `claude` string in a block comment counts as a start.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-25: partly fixed: Block and trailing comments are blanked (strings kept), every quoted claude literal counts including two on a line, and args must be exactly one probeArgs(...) call. Still open: A command built without a `claude...` literal (string concatenation, a full path such as /usr/bin/claude) is still not found; a source-text pin cannot cover that. A literal held in a variable does now fail the pin.

### [x] [tests] `PR body:A5`: The ticked "CANDIDATES.md under 1700 lines" line names `scripts/check-plan-queues.test.mjs`, but no… (PR #2027 review, 2026-12-17)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2027 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2027#issuecomment-7823104965). `PR body:A5`: [tests] The ticked "CANDIDATES.md under 1700 lines" line names `scripts/check-plan-queues.test.mjs`, but no test asserts the live file's line count; the 1900 budget is only checked as a constant in `scripts/plan-prune.test.mjs:141`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: not actionable: a merged PR's body cannot change; the live budget is `BUDGETS`, which `check-plan-queues` holds.

### [x] [tests] `PR body:A4`: The ticked line "eleven rows are Promoted bullets naming their chunk; three pairs folded" cites… (PR #2027 review, 2026-12-17)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2027 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2027#issuecomment-7823104965). `PR body:A4`: [tests] The ticked line "eleven rows are Promoted bullets naming their chunk; three pairs folded" cites `node scripts/check-plan-queues.mjs`, which checks structure only; nothing checks the promotions or the folds.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: not actionable: a merged PR's body cannot change; the promotions were one-time edits.

### [x] [process] `state.mjs:117`: A ticked AUDIT row with no ISO date in its text is now skipped by `compact` and never moved by the… (PR #2021 review, 2026-12-17)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2021 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2021#issuecomment-7822770337). `scripts/plan/state.mjs:117`: [control] A ticked AUDIT row with no ISO date in its text is now skipped by `compact` and never moved by the prune (`blockDate` is null), so it stays forever; `compact` used to delete it by blame date. Two such rows exist today.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: prunesTickedRows now takes the row text and only claims a ticked row that carries an ISO date, so compact drops an undated one by blame date again after 30 days (git keeps it; it is not copied to ARCHIVE-queues.md).

### [x] [tests] `plan-prune.test.mjs:350`: The A6 test calls `compactText` with `file` directly; no test covers `main`'s `file: rel` argument… (PR #2021 review, 2026-12-17)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2021 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2021#issuecomment-7822770337). `scripts/plan-prune.test.mjs:350`: [tests] The A6 test calls `compactText` with `file` directly; no test covers `main`'s `file: rel` argument, so dropping it would leave every test green.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Runs state.mjs main compact --write on a temp tree and asserts the old ticked AUDIT row stays.

### [x] [debt] `telemetry.mjs:238`: `writeState` is a non-atomic `writeFileSync` on one file now shared by every session, and… (PR #2023 review, 2026-12-17)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2023 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2023#issuecomment-7822773155). `.claude/hooks/telemetry.mjs:238`: [a1:seams][a1:logic] `writeState` is a non-atomic `writeFileSync` on one file now shared by every session, and `saveSession` writes back a whole-file read taken earlier; a concurrent hook that reads a truncated file gets an empty state and its next save wipes the other sessions' entries. Write a temp file and rename it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the state is written to a temp file and renamed.

### [x] [finding] `consolidate.md:45`: The text says the prune moves `## Done` rows of CRITIQUE.md and that a ticked row moves "under… (PR #2024 review, 2026-12-17)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2024 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2024#issuecomment-7822756174). `skills/consolidate.md:45`: The text says the prune moves `## Done` rows of CRITIQUE.md and that a ticked row moves "under whatever heading it sits"; `scripts/plan-prune.mjs` moves only CRITIQUE pass banners (`pickCritique`) and ticked rows of AUDIT.md only (`pickAudit`). The 9 ticked CRITIQUE Done rows never move (dry run: 0 rows), and the old delete-by-hand step is gone.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the text says what the prune moves and what `state.mjs compact` drops.

### [x] [finding] `loop-land.mjs:162`: `^\s*Co-Authored-By:` no longer flags a trailer behind a list or quote marker (`- `, `> `), which… (PR #2018 review, 2026-12-17)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2018 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2018#issuecomment-7822622040). `scripts/loop-land.mjs:162`: [a1:logic][a1:seams] `^\s*Co-Authored-By:` no longer flags a trailer behind a list or quote marker (`- `, `> `), which the old unanchored test caught; the "Generated with" pattern allows such prefixes, so the two are inconsistent.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: a trailer behind a list or quote marker is flagged.

### [x] [tests] `loop-pr.test.mjs:1732`: No assertion pins the emoji-led harness footer returning "Generated with" footer; dropping the… (PR #2018 review, 2026-12-17)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2018 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2018#issuecomment-7822622040). `scripts/loop-pr.test.mjs:1732`: [tests] No assertion pins the emoji-led harness footer returning "Generated with" footer; dropping the `^[^\w\n]*` prefix would still pass (the emoji check returns `emoji`).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the emoji-led footer has its own assertion.

### [x] [finding] `loop-land.mjs:187`: The REST fallback runs on any `gh pr create` failure, not only a GraphQL 403, so a non-GraphQL… (PR #1989 review, 2026-12-17)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1989 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1989#issuecomment-7822366869). `scripts/loop-land.mjs:187`: [a1:logic][a1:seams][control] The REST fallback runs on any `gh pr create` failure, not only a GraphQL 403, so a non-GraphQL failure can open a duplicate or 422. If the second labels call throws, the PR exists unlabelled and a rerun never labels or claims it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the fallback first looks for a PR the porcelain already opened, and refused labels are reported while the PR keeps its number.

### [x] [finding] `loop-land.mjs:175`: The REST PR lookup reads only the first 100 open PRs; with more open, the branch's PR is missed and… (PR #1989 review, 2026-12-17)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1989 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1989#issuecomment-7822366869). `scripts/loop-land.mjs:175`: [a1:logic][control] The REST PR lookup reads only the first 100 open PRs; with more open, the branch's PR is missed and a second one is attempted.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the REST lookup asks for the branch's own head, so the page size no longer matters.

### [x] [tests] `loop-pr.test.mjs:1732`: The test is titled `land:` but never calls `land`; the call-site wiring and the `!number` guard are… (PR #1989 review, 2026-12-17)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1989 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1989#issuecomment-7822366869). `scripts/loop-pr.test.mjs:1732`: [tests][control] The test is titled `land:` but never calls `land`; the call-site wiring and the `!number` guard are untested.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: already fixed on main: "land: a REST fallback reply with no PR number throws the intended error" calls `land()` and covers the `!number` guard.

### [x] [tests] `loop-pr.test.mjs:1742`: The "printed no PR URL" rethrow and the porcelain-success path through `createPr` are not asserted… (PR #1989 review, 2026-12-17)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1989 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1989#issuecomment-7822366869). `scripts/loop-pr.test.mjs:1742`: [tests] The "printed no PR URL" rethrow and the porcelain-success path through `createPr` are not asserted, nor is the REST POST payload.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the missing-URL throw, the porcelain answer and the POST payload are asserted.

### [x] [tests] `plan-check.test.mjs:316`: Only one pending file edits the list; the carried-forward `list`, the held-file filter and the… (PR #2013 review, 2026-12-17)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2013 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2013#issuecomment-7822388112). `scripts/__tests__/plan-check.test.mjs:316`: [tests] Only one pending file edits the list; the carried-forward `list`, the held-file filter and the `catch { continue }` path (missing or doubled old text) are not exercised, so a mutation of any of them stays green.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: New test: two footgun edits where only the carried-forward list trips the cap, a held file with an over-cap edit, and missing/doubled old text.

### [x] [tests] `check-e2e-script-paths.test.mjs:13`: The pass case uses `plan-check.mjs` and `nope.mjs`, neither of which matches the `-e2e.mjs` regex… (PR #2000 review, 2026-12-17)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2000 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2000#issuecomment-7813229483). `scripts/check-e2e-script-paths.test.mjs:13`: [tests] The pass case uses `plan-check.mjs` and `nope.mjs`, neither of which matches the `-e2e.mjs` regex, so `!rootHas` and `appHas` are never exercised; dropping either would still pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: both cases now name `-e2e.mjs` files.

### [x] [tests] `check-e2e-script-paths.test.mjs:22`: `run()` and `markdown()` are only tested on the clean real tree; an empty walk or an over-wide SKIP… (PR #2000 review, 2026-12-17)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2000 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2000#issuecomment-7813229483). `scripts/check-e2e-script-paths.test.mjs:22`: [tests] `run()` and `markdown()` are only tested on the clean real tree; an empty walk or an over-wide SKIP would still return `[]` and pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: a scratch tree covers the walk, the line number and the skipped folders.

### [x] [process] `CRITIQUE.md:495`: 495 of 500 lines, with every remaining banner under MIN_AGE; the next pass goes over budget. (PR #1997 review, 2026-12-17)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1997 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1997#issuecomment-7812791196). `plan/CRITIQUE.md:495`: [control] 495 of 500 lines, with every remaining banner under MIN_AGE; the next pass goes over budget. The spec budget for CANDIDATES (900) disagrees with `BUDGETS` (1900).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: already fixed on main: CRITIQUE's budget is 700 lines (`BUDGETS` in `scripts/plan-prune.mjs`) and the file stands at 601.

### [x] [finding] `check-msys-rev-path.mjs:10`: `REV_PATH` misses `HEAD~1:`, `HEAD^:`, `HEAD@{1}:`, quoted refs and `git -C dir show ref:path`… (PR #1987 review, 2026-12-17)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1987 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1987#issuecomment-7800190469). `scripts/check-msys-rev-path.mjs:10`: [a1:logic][a1:seams] `REV_PATH` misses `HEAD~1:`, `HEAD^:`, `HEAD@{1}:`, quoted refs and `git -C dir show ref:path`; green today, misses future writes.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the pattern reads `~1`, `^`, `@{1}`, quoted refs and `git -C`.

### [x] [tests] `check-msys-rev-path.test.mjs:8`: No test pins the `git -C`, `--stat`, `~`/`^` or quoted-ref forms, which the guard misses or only… (PR #1987 review, 2026-12-17)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1987 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1987#issuecomment-7800190469). `scripts/check-msys-rev-path.test.mjs:8`: [tests] No test pins the `git -C`, `--stat`, `~`/`^` or quoted-ref forms, which the guard misses or only passes by accident.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: each form has a case.

### [x] [tests] `check-msys-rev-path.test.mjs:21`: Fence-state toggling is not pinned (no `~~~` or nested-fence case). (PR #1987 review, 2026-12-17)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1987 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1987#issuecomment-7800190469). `scripts/check-msys-rev-path.test.mjs:21`: [tests] Fence-state toggling is not pinned (no `~~~` or nested-fence case).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: a fence closes only on its own marker, with `~~~` and nested cases.

### [x] [debt] `loop-land.mjs:179`: The guard is only in `land()`; skills/plot.md, iterate.lanes.md and march.lanes.md open PRs with a… (PR #1986 review, 2026-12-17)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1986 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1986#issuecomment-7797620793). `scripts/loop-land.mjs:179`: [a1:seams][control] The guard is only in `land()`; skills/plot.md, iterate.lanes.md and march.lanes.md open PRs with a raw `gh pr create`, so the footgun is marked guarded while those paths are not.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: New `loop-land.mjs check` subcommand runs attributionIn on a title and body file; every raw gh pr create block in the three skills runs it first with `|| exit 1`. The check is skill-enforced, not a hook.

### [x] [finding] `check-checks-registered.mjs:16`: `MARK` matches any `verify-gate` text within 8 lines, so the `# exits 1 on a body the verify-gate… (PR #1985 review, 2026-12-17)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1985 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1985#issuecomment-7795254600). `scripts/check-checks-registered.mjs:16`: [a1:logic] `MARK` matches any `verify-gate` text within 8 lines, so the `# exits 1 on a body the verify-gate would fail` comment near `skills/iterate.lanes.md:528` and `skills/march.lanes.md:254` satisfies it. The two unguarded `--required --watch` lines pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: only the wait itself or the lesson name counts, and the three snippets it had passed now wait for `verify-gate`.

### [x] [process] `review-fix.md:64`: A fix round may rewrite the body's `Retro:` token but touches no `plan/` file; from 2026-12-17… (PR #1962 review, 2026-12-16)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1962 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1962#issuecomment-7760420229). `skills/review-fix.md:64`: [control] A fix round may rewrite the body's `Retro:` token but touches no `plan/` file; from 2026-12-17 `pr-retro.mjs` fails a `footgun` body with no pending file in the PR, so a review-fix cannot file a trap and the skill does not say which token to write.
- evidence (`/oversight`, 2026-12-23): 7 PRs since 2026-12-17 said `Retro: clean` and then had a fix round: #1989, #1990, #2032, #2077, #2080, #2129, #2130.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: already fixed on main: the skill names the two cases and says never to write `footgun`.

### [x] [tests] `pr-retro.test.mjs:191`: `dryRun` changed (label filter dropped, `created: RETRO_ALL_FROM`) and no test covers it; restoring… (PR #1957 review, 2026-12-16)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1957 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1957#issuecomment-7752188913). `scripts/pr-retro.test.mjs:191`: [tests] `dryRun` changed (label filter dropped, `created: RETRO_ALL_FROM`) and no test covers it; restoring the filter would pass the suite.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: New --dry-run test with a stubbed gh: an unlabelled merged PR with no Retro line is reported fail.

### [x] [debt] `DebugTriggerEncounter.tsx:81`: The seeded debug village event (typed `unknown`, unchanged by this PR so no inline comment) has no… (PR #1925 review, 2026-12-16)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1925 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1925#issuecomment-7705571567). `axiomancer-mobile/components/DebugTriggerEncounter.tsx:81`: [a3:seams][control] The seeded debug village event (typed `unknown`, unchanged by this PR so no inline comment) has no `description`; `selectVillageVM` now sets `hostLine`/`body` straight from `event.description`, so the DEBUG VILLAGE button shows an undefined host line at `app/village/index.tsx:112`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the seeded village has a description; `DebugTriggerEncounter.test.tsx` pins its host line.

### [x] [tests] `quest.engine.test.ts:58`: The giver-line case asserts the description the fixture already carries, so it passes on the… (PR #1925 review, 2026-12-16)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1925 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1925#issuecomment-7705571567). `axiomancer-mobile/state/presenters/__tests__/quest.engine.test.ts:58`: [tests] The giver-line case asserts the description the fixture already carries, so it passes on the parent; nothing proves the `[content]` fallback is gone.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: no change needed: `QuestPayload.description` is required and `node-lines.test.ts` pins every quest node authoring one; there is no fallback left to test.

### [x] [tests] `village.engine.test.ts:259`: The `hostLine` assertion passes on the parent because the fixture now supplies a description; no… (PR #1925 review, 2026-12-16)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1925 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1925#issuecomment-7705571567). `axiomancer-mobile/state/presenters/__tests__/village.engine.test.ts:259`: [tests] The `hostLine` assertion passes on the parent because the fixture now supplies a description; no village without one is exercised.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: no change needed: `VillagePayload.description` is required and `node-lines.test.ts` pins every village node; the case asserts two different descriptions pass through.

### [x] [tests] `node-lines.test.ts:16`: `could-not-fail` against the merge base (declared guard test); it walks pool payloads only and… (PR #1925 review, 2026-12-16)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1925 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1925#issuecomment-7705571567). `axiomancer-mechanics/src/World/MapEvents/node-lines.test.ts:16`: [tests] `could-not-fail` against the merge base (declared guard test); it walks pool payloads only and never calls the presenters, so a returning presenter fallback would not be caught.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Added presenter assertions that a village or quest node with no authored line produces no fallback text.

### [x] [process] `plot.md:242`: `pr-retro.mjs` reads `lesson:`/`needs-t:` slugs from the checkout holding the script; the snippet… (PR #1955 review, 2026-12-15)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1955 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1955#issuecomment-7748888018). `skills/plot.md:242`: [control] `pr-retro.mjs` reads `lesson:`/`needs-t:` slugs from the checkout holding the script; the snippet creates the branch in a separate worktree with no `cd`, so a new lessons row on the plot branch fails locally while the gate passes it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: the section 7.1 snippet of `skills/plot.md` moves into the worktree before it runs `pr-retro.mjs`.

### [x] [finding] `retro-report.mjs:59`: countPrRetros matches only a bare `^Retro:`; the gate's retroLine (scripts/pr-retro.mjs:30) also… (PR #1954 review, 2026-12-15)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1954 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1954#issuecomment-7745934722). `scripts/plan/retro-report.mjs:59`: [a1:logic][a1:seams] countPrRetros matches only a bare `^Retro:`; the gate's retroLine (scripts/pr-retro.mjs:30) also accepts bullets, bold, any case, so such PRs are counted as none
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: already fixed on main: `countPrRetros` uses the gate's own `retroLine`.

### [x] [tests] `retro-report.test.mjs:93`: No test runs retroReport with prs set or checks describeReport's PR lines or the skipped note (PR #1954 review, 2026-12-15)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1954 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1954#issuecomment-7745934722). `scripts/plan/retro-report.test.mjs:93`: [tests] No test runs retroReport with prs set or checks describeReport's PR lines or the skipped note
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Asserts describeReport's PR lines and the skipped note, and retroReport's prs with and without PRs.

### [x] [tests] `retro-report.mjs:88`: fetchPrs (gh call, parse, null fallback) is untested and no verify-* workflow covers scripts/ (PR #1954 review, 2026-12-15)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1954 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1954#issuecomment-7745934722). `scripts/plan/retro-report.mjs:88`: [tests] fetchPrs (gh call, parse, null fallback) is untested and no verify-* workflow covers scripts/
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: already fixed on main: `fetchPrs` is tested on a stubbed `gh`, and `verify-root` owns `scripts/**`.

### [x] [tests] `foes.entry.screen.test.tsx:106`: `swipeEntryStep` has no direct test and the screen test never drags vertically or diagonally… (PR #1911 review, 2026-12-09)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1911 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1911#issuecomment-7559684468). `axiomancer-mobile/app/__tests__/foes.entry.screen.test.tsx:106`: [tests] `swipeEntryStep` has no direct test and the screen test never drags vertically or diagonally; removing the `dx < dy*SWIPE_DOMINANCE` guard passes every test, though that guard keeps a vertical scroll from stepping the entry.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: `swipeEntryStep` has direct cases for short, vertical and diagonal drags.

### [x] [process] `ballot-kit.js:190`: likedAndReasons reads every `Word: ...` line including the sheet's `general: <text>` line; only… (PR #1916 review, 2026-12-09)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1916 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1916#issuecomment-7558199965). `plan/ballots/ballot-kit.js:190`: [control] likedAndReasons reads every `Word: ...` line including the sheet's `general: <text>` line; only `note:` is guarded, so a general note containing ` | liked: P-01a` or ` | reason: x` makes rowToDraft tick a phantom liked card or write a reason keyed `general`. Accept only slot-id lines.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the parse stops at the sheet's `general:` note, with a case for a note that spans lines.

### [x] [process] `ballot-kit.js:493`: `rowToDraft` carries no liked or reasons and the payload sends none, so applying a newer online row… (PR #1914 review, 2026-12-09)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1914 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1914#issuecomment-7557336837). `plan/ballots/ballot-kit.js:493`: [control] `rowToDraft` carries no liked or reasons and the payload sends none, so applying a newer online row leaves `.like` ticks and reasons as they were. A card can end up with both keep and liked ticked, and a device with no local draft loses them.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: already fixed on main: `rowToDraft` carries the liked ids and the reasons, and a kept card is never also liked.

### [x] [tests] `ballot-kit.test.mjs:432`: The shell's exclusivity `change` handler, the `slotLine` glue and the `mount()` collect and restore… (PR #1914 review, 2026-12-09)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1914 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1914#issuecomment-7557336837). `scripts/ballot-kit.test.mjs:432`: [tests] The shell's exclusivity `change` handler, the `slotLine` glue and the `mount()` collect and restore of liked ticks and reasons have no behavioural test; only `cardVerdictLine` and the draft round trip are covered.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: already fixed on main: `ballot-kit.test.mjs` drives the shell's change handler and `slotLine` on a fake page, and boots `mount()` to assert collect and restore.

### [x] [tests] `bestiary.test.ts:24`: `locked`, region `story`/`mercyStory` and cross-region `Bestiary` totals (the API 204.4 and 204.5… (PR #1907 review, 2026-12-09)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1907 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1907#issuecomment-7552561059). `axiomancer-mechanics/src/Game/bestiary.test.ts:24`: [tests] `locked`, region `story`/`mercyStory` and cross-region `Bestiary` totals (the API 204.4 and 204.5 read) are not asserted beyond region 0 with `locked: false`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: `locked`, both stories and the totals across regions are asserted.

### [x] [tests] `foes-ledger.engine.test.ts:60`: No test starts a new run or round-trips a save to show `codex.foes` survives; only `seedFoesLedger`… (PR #1907 review, 2026-12-09)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1907 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1907#issuecomment-7552561059). `axiomancer-mechanics/src/Game/e2e/foes-ledger.engine.test.ts:60`: [tests] No test starts a new run or round-trips a save to show `codex.foes` survives; only `seedFoesLedger` is tested, not the three load paths that call it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the counts survive a new run with and without the character, and a save round trip.

### [x] [process] `card-round.mjs:146`: keptWins judges a 2-card order with no worked examples, not the judge the 50% floor certified; also… (PR #1890 review, 2026-12-07)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1890 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1890#issuecomment-7492650677). `scripts/skill-tune/card-round.mjs:146`: [control][a1:logic] keptWins judges a 2-card order with no worked examples, not the judge the 50% floor certified; also an unparseable reply (-1) counts as "draft not beaten" and inflates scores.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: keptWins passes pickExamples(records, r.family) to the judge, and an unreadable reply stops the round (nothing kept) instead of counting as 'draft not beaten'. Existing fake judges now read only the judged slot and the fixture has a third family.

### [x] [tests] `status-depth-selectors.engine.test.ts:108`: Only the empty case is pinned; `getActiveDotAmplifications` and the combo path stay but no test… (PR #1861 review, 2026-12-07)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1861 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1861#issuecomment-7464030954). `axiomancer-mechanics/src/Combat/e2e/status-depth-selectors.engine.test.ts:108`: [tests] Only the empty case is pinned; `getActiveDotAmplifications` and the combo path stay but no test drives a live combo.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Added a case that registers a temporary amplify_damage interaction and asserts both getActiveDotAmplifications and getActiveDotTotal; removes it in finally.

### [x] [tests] `PIERCE"`: The line names no test or script that asserts the engine kind, flag or state is gone; only the… (PR #1861 review, 2026-12-07)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1861 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1861#issuecomment-7464030954). `PR body:Acceptance "Engine faces RIPOSTE/FORETELL/PIERCE"`: [tests] The line names no test or script that asserts the engine kind, flag or state is gone; only the glossary half is backed (`keywords.test.ts`). The "no `debuff_bleed`" line is likewise unbacked, and `debuff_bleed` strings remain in `hazard-pattern-combat.engine.test.ts:166` and `tooltip.engine.test.ts:200`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Replaced the stale debuff_bleed strings in the two named tests, added an assertion that debuff_bleed is not in the library, and removed the orphaned FORETELL comment in actions.ts. The engine-kind half was already backed by keywords.test.ts.

### [content] Card-rules fence: 5 atlas words pinned under the carrier rule or the admission bar (Phase CS1, 2026-10-13)
- category: content
- impact: 3
- ease: 7
- source: Phase CS1 (`card-rules.engine.test.ts`, rule `carrier-rule`); pinned in `card-rules.exemptions.json`.
- detail: one item per pinned word:
  - [x] BLEED: an atlas row with no carrier (B4 F1). T ruled it retired (ballot §8, Residue 3); the pin goes when that fix lands. Closed 2026-12-06: the effect, atlas row, mobile gloss and glyph, and pin are deleted.
  - [ ] WAIVE: 1 card (E-04c), the admission bar needs 2 cards or 2 enemies.
  - [x] BOON: 0 cards; carried only by the dice (every die's special face). Closed 2026-12-06: reclassified to a Rule keyword; pin removed.
  - [x] HONE: 0 cards; carried only by the anvil. Closed 2026-12-06: reclassified to a Rule keyword; pin removed.
  - [x] TEMPER: 0 cards; carried only by the anvil. Closed 2026-12-06: reclassified to a Rule keyword; pin removed.
- 2026-12-06: T keeps WAIVE (one carrier, E-04c); discussing why it is used once.
- next: T's next card session (D37). BOON, HONE and TEMPER fail the bar because the atlas files them as Card keywords (the dice section) while no card prints them: T either moves them to Rule keywords or adds them to the bar's system exemptions (CONVICTION, RESERVE, WILD, PIP today). WAIVE needs a second carrier or a cut. Re-seed after.

### [gap] The rest of Act 1 has no people either: the Charcoal Wood, the Beacon Crags, the Lantern Deep [parked: R11 — via /oversight 2026-09-28]
- parked: people, story and art are content (D58). T parked this legacy
  `[needs-user-call]` row via `/oversight` 2026-09-28; it returns with R11
  (people, story) or B8 (art), after RC. `/iterate` skips it.
- category: gap
- impact: 5
- ease: 4
- detail: filed 2026-09-27 by `/adjust-npcs` pass 20. M3b–M3d shipped the
  three maps with `npcs: []`, as D29 requires ("No new enemies, NPCs or
  events in the map PRs … a need the pools can't meet is filed to
  `adjust-npcs`"). Each trips the steward's "map with fewer than 2 staged
  NPCs → CREATE" signal. With the Breakwater row above, that makes all four
  Act 1 maps empty of people. A new game crosses four maps before its first
  conversation (fishing-village). Each map's "What happens here" in
  `content/story/story-overview.md` names the open question as a person:
  "Who the burners are" (Charcoal Wood), "Who keeps the beacon, and who it
  signals" (Beacon Crags), "Who carried the lanterns down" (Lantern Deep).
  These are personhood calls, and hard rule 3 forbids inventing them alone.
  D34 set the precedent for the Breakwater (its own people, from a
  story-spec session, not moved from fishing-village), so this is the same
  shape rather than a loop phase.
- next: fold into the Breakwater's attended `story-spec` session (one Act 1
  people session, not four): answer each map's "who" line, draft 1–2 people
  per map for T's sign-off, then stage them (`npcs:` on the map, dialogue via
  `content-curator`). Or T rules that some Act 1 maps stay deliberately
  unpeopled, and that ruling gets recorded as a D-row so the steward stops
  re-flagging them.

### [content] Story systems the new rulings require that the game does not have (2026-09-24)
- category: content
- impact: 7
- ease: 3
- detail: `story-overview.md` rulings name five things with no representation
  in the build:
  - the opening world-framing (ruling 11: The Covenant occupies nearly the
    whole world; the capital is the last bastion of hope);
  - a **memories** section in the Memoir tab, organized chronologically
    (ruling 12; `axiomancer-mobile/app/(tabs)/memoir/` lists quests only),
    through which the prologue reaches the player;
  - The Covenant itself (rulings 13–14) — no faction, guard enemies or
    Covenant roster exists (`src/Enemy/enemy.library.ts`);
  - X's inherited money debt (ruling 8);
  - the pursuing guards (ruling 7).
- next: the memories section and the opening framing are systems work that
  can be designed now (what triggers a memory, the chronological scheme).
  What each memory *says* waits on the prologue's delivery plan. Route to
  `/expand` as phase candidates. The Covenant roster waits on the Drowned
  Parish session deciding who pressures X.

### kb-query MCP could surface kb/ sync age
- category: gap
- impact: 2
- ease: 8
- detail: kb-sync.mjs now stamps kb/.sync-meta.json (2026-07-17) and
  the session-start hook reports age, but design sessions that go
  straight to the kb-query MCP server / skill never see it. Adding the
  stamp's age to kb_overview output (and a staleness warning >14d)
  would put corpus freshness in front of the consumer that actually
  cites it.
- next: /iterate

### [debt] T2b dice-flag collapse — live content the OFF path was carrying (2026-09-25)
- **Context:** D7 deleted the Upgradeable-Dice OFF path (stance draft, hidden read, STAKE, v1 wheel, fate-X powering). The shipped model already ignored all of these; the items below were already inert in players' builds and are now visibly so.
- **Fate cards — RESOLVED (adjust-cards pass 20, 2026-09-26):** `the-note-falls-due`, `miserere`, `dead-pledge` folded `fate` -> off-colour `dieBonus` (recoil moved into the rider). The `fate` field itself is RESOLVED 2026-12-06: it is gone from `types.ts`, `cards.pricing.ts`, `combat.cards.ts`, `card-upgrades.ts`, `combat.card-complexity.ts`, `card-keywords.ts` and the tests (not reproduced on main). Also `it-gets-up-again` (`float_x_die`) is priced at 4.5 but almost always pays only its +1 Conviction fallback; that is an owner call alongside the `reroll_spent` item below.
- **Advantage buffs:** `buff_haste`, `buff_accuracy_up`, `buff_critical_damage_up` and kin grant advantage through the deleted read, so they do nothing in combat. Retire or re-hook (`/adjust-keywords`).
- **`reroll_spent` relic mechanic** still rerolls from the legacy face bag (`rerollSpentDice`/`COMBAT_DIE_FACES`), so it can mint X or faceless dice. `float_x_die` always pays +1◆ now.
- **Sim:** the `blind` policy now plays identically to `greedy` (kept so the matrix keeps its column); retire or redefine it at the next `/combat-playtest`.
- **Stale copy — RESOLVED (adjust-cards pass 20):** "drafted die" in `the-unpaid-sexton`'s face now reads "rolled dice". *(The FORGE, GHOST and WILD/X atlas rows were synced to `KEYWORD_GLOSS` by adjust-keywords pass 19, 2026-09-26.)*
- **Vestigial params:** `card-played.advantage` is always `'neutral'`; `scalePlayerHit`'s `readMult` is always 1.
- **Card faces print a dead read:** status card faces still show ▲/▼ read numbers, but every play lands at read `'none'`. Mobile froze `READ_ADVANTAGE_INTENSITY_BONUS` / `READ_DISADVANTAGE_DURATION_PENALTY` (both 1) as local constants atop `combat-encounter.engine.ts` so it compiles; delete them with a card-face pass.
- **CLARITY is inert:** its `forceWildOnNextDie` flag was only read on the deleted OFF path.
- **Wrong copy (predates T2b):** the dead-tray END line says unusable dice "are discarded" (`endTurn` banks one unspent die when the Reserve has room); the CONVICTION ◆ glossary says it is banked "from unspent dice" (unspent dice earn nothing); the momentum info popup still describes the v1 wheel ("light all three").
- **Coverage gap:** `upgradeable-dice-e2e.mjs` was the only browser run walking Press Fate, the momentum chip and blacksmith HONE; it was deleted with the flag. The other e2e scripts boot the model but do not walk those steps.
- **`MAX_PERMANENT_WILD_DICE`** (`Combat/combat.dice.ts`) is documented as the cap on `permanentWildDice` but nothing enforces it — missing clamp or dead constant (T3 barrel pass kept it).
- **adjust-keywords pass 19 (2026-09-26) — more trim fallout, filed not shipped:**
  - *Fate re-hook option:* Dawncaster's Blood ("sacrifice your own blood instead of Energy", `kb:dawncaster/keywords/blood.okf.md`) is the design `fate` was reaching for: a dead X die plus `recoilHp` as a substitute payment. It only works if X dice exist in ordinary play, and the Spec 33 tray never rolls one (only `reroll_spent` can mint one). So the card fold (`fate` -> `dieBonus`, `/adjust-cards`) is still the honest small fix.
  - *Nine inert support buffs:* besides the three named above, `buff_critical_rate_up`, `buff_liars_gambit` and `buff_abyssal_presence` (advantage-only, fed to `advantageGrants`, which nothing reads), plus `buff_haste`, `buff_haste_surge`, `buff_all_stats_up` and `buff_status_chance_up` (a positive roll modifier, which is only ever read as a penalty on the enemy). They are unobtainable and pinned for old saves. Stale copy reachable from a legacy save: `tooltip.engine.ts:349-358` and `village.engine.ts:175-176`, and `SUPPORT_KEYWORD` maps them to unrelated glosses.
  - *`debuff_curse` has no live applier* (its only source, the threat-clock enchant, was trimmed). It was also the only negative roll modifier, so the enemy roll-penalty deny path (`combat.engine.ts` ~3415/4913/5057), `isStatDebuff` and mobile's 'weaken' class never see any input. Retire it (about six test fixtures to repoint), or give the path a new feeder. `debuff_nettle_sting` has also been orphaned since `84ef85bd`.
  - *`resistedBy` / `resistDR` are dead data.* They are copied at `card.engine.ts:330`, `Effects/index.ts:81` and `game.reducer.ts:329`, and nothing reads them. Removing them touches exported types and saved state. (The `docs/effects.md` resist-roll prose was fixed in pass 19.)
  - *Tier-1 leftovers:* `MIND_MARK_ID = 'tier1_mind_mark'` / `getStudyMarkIntensity` (`Combat/effects.ts:21-27`, barrel-exported) point at an id in neither library. There is also a matching glyph at `statusGlyphs.ts:117`.
  - *Seven player mechanic kinds have zero carriers:* `strip_random_buff`, `befriend_attempt`, `refresh_die`, `convert_die_color`, `overheat`, `spend_all_pips`, `echo_next_spell`. These are wired but unused, so they are remove candidates. Retiring one touches the union, pricing, engine, mobile, editor and tests, so each is large. `befriend_attempt` sits on the befriend path and needs an owner call.
  - *OMEN's `omenClaim` is never sent by mobile,* so OMEN always falls back to a die-derived stance with a 1-phase window.
- 2026-11-22: deleted the unreferenced `MAX_PERMANENT_WILD_DICE`; the sim `blind` policy still plays identically to `greedy` (left as is, a retire-or-redefine call); the other bullets remain open.

### [x] [process] Closing ticks skip the Retro: ~16 `lessons: retro` commits against ~30 shipped phases (R11 watch, 2026-10-31)
- category: process
- impact: 6
- ease: 6
- detail: R11 watch window 2026-10-28..2026-10-31: `git log --grep='^lessons: retro'` = 16; `plan: phase .* shipped` commits = 30. Other R11 counts in the same window: 3 of 23 march ticks picked nothing; 2 of 70 `loop:pr` PRs went `loop:pr-stuck` (#1148, #1025, both merged); 21 plots, 0 messies; pr-review 196 success / 47 failure / 81 cancelled. T chose "fix the weakest signal now" via /oversight 2026-10-31; the watch itself continues to 2026-11-11.
- next (`/iterate`): find which closing paths end without the Retro (`skills/march.md` §3 "Retro": ship-a-phase via PR merge, review-fix, fix-ci, heads-down) and tighten the verb so the Retro step is mandatory and checked, e.g. a tick-end telemetry field or a lint that a `plan: phase X shipped` commit has a matching retro commit or a recorded "no lesson" line. Ship the guard with a test.
- 2026-11-22: left open, no sound automated guard built. The Retro's outcome is not recorded anywhere a lint can read: a clean retro is the words "retro: clean" in the run report (`skills/next.md` Step 6), a lesson lands as an edit to `plan/lessons.md` or a pending-file footgun, and `skills/march.md` no longer carries a §3 "Retro". The `lessons: retro` commit prefix and `plan: phase X shipped` subject this row counts no longer match the current closers (`plan: close N` / `plan: settle N`, and no `lessons: retro` in the 101-commit shallow history), so a commit-pair lint would fail on every close or pass vacuously, and a clean retro writes no artifact to pair with. A real guard needs the retro outcome recorded first (a `retro:` field on the pending file or on the `tick-end` row, which is hook-owned under `.claude/`), then a lint on that; that is a design call for `/plot`, not an `/iterate` slice.
- plotted: RT1a, RT1b, RT1c, RT1d in spec 203 (2026-12-06, T triage)
- 2026-12-06 baseline (`node scripts/plan/retro-report.mjs --since 2026-11-06`, `origin/main`): 192 settled close lines added to `plan/ARCHIVE.md`, 2 `lessons: retro` commits, 136 pending closes added, 0 carrying a `retro:` line. Box left open: a later `/iterate` ticks it once the report over a fortnight after `retroFrom` shows no close without a `retro:`.
- 2026-12-15 baseline restated from the fixed report (`node scripts/plan/retro-report.mjs --since 2026-12-06 --ref origin/main --no-prs`, full clone, `--full-history` on both walks, so a close a merge resolved away is counted): 36 settled close lines added to `plan/ARCHIVE.md`, 34 pending closes added (18 clean, 3 footgun, 0 lesson, 0 needs-t, 13 with no `retro:` line). The 2026-12-06 line counted from 2026-11-06 and the old report used default history simplification and read `lessons: retro` commits, a number the report no longer prints.
- closed 2026-12-25: already fixed on main: the Retro guard exists (`scripts/plan/retro-local.mjs`, `scripts/pr-retro.mjs`), and `retro-report.mjs --since 2026-12-10` shows 189 closes, none without a `retro:` line.

### [x] [finding] `pr-unstick.mjs`: an orphaned `in_progress` check blocks clearing `loop:pr-stuck` for good (PR #2114, 2026-12-23)
- category: finding
- impact: 5
- ease: 6
- detail: `scripts/pr-unstick.mjs` `checksGreen` reads check runs with `filter=all` and keeps the label while any run is not `completed`, though a newer run of the same name succeeded. On #2114 head `dc027523b`, Cloudflare Pages check run 158155499558 stayed `in_progress` while 158155722979 (same name) concluded `success`. Related to the two open `pr-unstick.mjs:81` rows from the #2048 review (red re-runs); this one is an unfinished run.
- next: treat an unfinished run as replaced when a newer run of the same name succeeded, as `checksGreen` already does for cancelled ones. A review-pipeline change: T's to merge.
- closed 2026-12-24: fixed: an unfinished run is replaced by a newer success of its name.

### [ ] [content] The Merciful is far behind the other three families against the Creditor (session 004320ff, 2026-12-24)
- category: content
- impact: 5
- ease: 3
- detail: the report at e1cca02 (`docs/reports/measured/latest.md`) has its test deck beat him 19% of the time on even stats, and random 20-card draws 2% (0% to 12%). Blood Price is at 83%, the Defender 71%, the Elementalist 47%. Six of its FREE lines changed in #2202, and the family was in no report before that.
- next: T's call, at the Creditor's one look (321.13): retune the family, or accept it. No card, deck or foe changes without a brief T approves.
- note 2026-12-27: T's ruling: this waits for bots that build their own decks as they play. The numbers above come from preset decks, so they are not evidence for a retune.

### [ ] [content] The Creditor is easy for Blood Price at his authored VITAE (session 004320ff, 2026-12-24)
- category: content
- impact: 4
- ease: 3
- detail: the report at e1cca02 has the plain deck beat him 83% to 99% of the time, and the half-upgraded one 93% to 99%. He was set at the app's doubled VITAE, where the plain deck wins 27% on even stats (`docs/reports/chapter2-4-enemies.md`).
- next: T's call, at 321.13. Read the two reports side by side; they use different foe VITAE.
- note 2026-12-27: T's ruling: this waits for bots that build their own decks as they play. The numbers above come from preset decks, so they are not evidence for a retune.

### [x] [docs] The win-rate report does not say its foes have half the VITAE they have in play (session 004320ff, 2026-12-24)
- category: docs
- impact: 4
- ease: 7
- detail: `combat.measured-truth.ts` fights at the authored VITAE, while the app multiplies it by `LIVE_ENCOUNTER_ENEMY_HP_MULTIPLIER` (2), or 1.5 up to level 3. `docs/reports/measured/latest.md` says neither, so its win rates read as what a player meets.
- next: one line in `renderLatest` (`scripts/measured-compare.mjs`) that says so. Measuring at the app's VITAE as well is T's call.
- closed 2026-12-24: fixed: `renderLatest` says it, and a test pins the line; the next measured run prints it.

### [x] [content] An upgrade changes nothing on Scarred Resolve (session 004320ff, 2026-12-24)
- category: content
- impact: 3
- ease: 4
- detail: both its lines read missing VITAE and print no number, since T's vote of 2026-12-23 (#2202). `card-upgrade-law.engine.test.ts` pins it with the other cards an upgrade cannot help, so a player can still spend an upgrade on one.
- next: T's call: give such cards something to grow, or stop offering them an upgrade.
- closed 2026-12-27: T's ruling: stop offering it. `Card.noUpgradeOffer` keeps Scarred Resolve out of the smith, the rest, the elite reward and the spare gift; a `+` copy in a save still plays. Sixteen more cards print the same text after an upgrade and are still offered one, listed as `noPayoff` in `card-upgrade-law.engine.test.ts`: T hasn't ruled on them.

### [x] [finding] `landExtraDeal`: WARD can soak VULNERABLE's extra on the Cradle Hammer's second landing (session 004320ff, 2026-12-24)
- category: finding
- impact: 3
- ease: 6
- detail: `ironSecondLanding` (`Combat/iron/play-rules.ts`) passes the capped `sent` with the uncapped `own.preVuln`, and WARD soaks up to the smaller. With a 20 DEAL, VULNERABLE 50% and a cap of 20, WARD may take all 20, though VULNERABLE's part of a hit is meant to pass it. Found by reading, not reproduced in a fight.
- next: write the failing test, then scale `preVuln` by what the cap left of the hit.
- closed 2026-12-24: fixed: the part WARD can soak shrinks with the cap; `iron-plays.engine.test.ts` failed on the old code (the second landing was soaked whole).

### [ ] [debt] Four card verbs that no card uses now (session 004320ff, 2026-12-24)
- category: debt
- impact: 1
- ease: 7
- detail: `tickMercy`, `healsPlus` and `nextHealRadiance` lost their last card in #2202, and `triggerStorm` loses its last with the Elementalist's voted lines (323). They keep their engine code and tests.
- next: after 321.13 settles the families' lines, delete the ones still unused, with their tests.

### [x] [debt] `plan/README.md` points at `plan/deadlines.md`, which does not exist (session ccfe163b, 2026-12-24)
- category: debt
- impact: 2
- ease: 8
- detail: the lanes section says a deadline's date is kept in `plan/deadlines.md`, and the Layout tree lists the file, but there is no such file on main. Found while plotting specs 329 to 335; not a blocker for them.
- next: either add the file with its header, or take the two mentions out of `plan/README.md` (through a pending file).
- closed 2026-12-24: fixed: `plan/pending/audit-stale-paths.md` takes both mentions out at settle.

### [x] [contract] Two review-pipeline gaps: a merge-job race, and no checks on a stacked PR (session ccfe163b, 2026-12-24)
- category: contract
- impact: 5
- ease: 5
- next: T call, the pipeline is T's. (1) On #2262 `gh pr merge --auto` failed "Pull request is in unstable status" because the PR's checks had already finished; one re-run merged it; a retry or a plain merge on that refusal would close it. (2) A PR stacked on a branch in review (`skills/next/land.md` §4) gets no verify check and no review when GitHub retargets it to `main` (that fires `edited` only); #2260, #2261, #2263 to #2266 and #2268 each needed a merge of `main` and a push. ([loop-call] for T: a pipeline change.)
- closed 2026-12-26: fixed, held for T's merge: (1) a refused `--auto` whose checks have ended asks for the same merge at once, pinned to the reviewed head; (2) `pr-resolve`'s scan merges `main` once into a PR no review check ever ran on, so its checks start.

### [ ] [content] Thirteen calls for T from the Chapter 1 pilot (session ccfe163b, 2026-12-24)
- category: content
- impact: 6
- ease: 4
- next: eleven are settled (spec 343, and the Saint and Barnacle calls by T, 2026-12-26); two are left for T's ears and eyes. (7) The seven fight sounds (#2259) were picked by name, length and pitch, never heard; "win" plays at 0.75 speed, "win" and "reward" overlap on the victory screen, and "hit" plays on a self-sacrifice (#2265): listen and rule. (9) The chapter-complete picture's Relics total went from 0/6 to 0/10 in #2261's re-stamp, with no cause in that diff: look once. ([loop-call] for T.)

### [x] [debt] Three loose ends the Chapter 1 pilot's builders reported (session ccfe163b, 2026-12-24)
- category: debt
- impact: 3
- ease: 6
- next: fix or rule out each. (1) The run log writes a finished errand inside `turnInQuestStep`, so a questline whose last step pays on victory or on arrival would log none (none shipped does; reported by #2258's builder, not checked again). (2) The `/combat-playtest` sheet's link for bw-k2 deals the ten opening cards, which win about 1% against the Saint since #2266, so a verdict from that row misleads: give the row a drafted deck at level 9, as the "Fight the Saint Beneath at level 9" link in #2266's body does. (3) In a cloud session `verify:visual` cannot start (the image lacks `chromium_headless_shell-1228`: the `playtest-chrome-mismatch` trap at a second entry point), and the mobile verify runs past the 600 second foreground limit, so the builders ran its legs one at a time, jest in three shards, and left the pictures to CI.
- note 2026-12-25: partly fixed: (1) ruled out, with a test that every authored questline ends on a turn-in; (3) `smoke-screens` retries once on the image's chromium, with a warning, when the pinned build is missing (the 600 second limit is the session's, untouched). Still open: (2) is T's call: the #2266 link fights the Saint at level 9 but the ledger now meets bw-k2 at level 8, and it would write a deck snapshot into the playtest sheet.
- closed 2026-12-26: fixed, held for T's merge: (2) the sheet's bw-k2 link now deals the 26 cards, stats and gear a simulated run brought to him at level 8, the level the ledger meets him at. The link carries that deck, and the sheet says so.

### [x] [docs] Three texts that the Chapter 1 pilot's merges made stale (session ccfe163b, 2026-12-24)
- category: docs
- impact: 2
- ease: 9
- next: correct them. (1) `axiomancer-mobile/docs/save-slots-and-settings.md` still lists the STORY MODE row that 331.1 removed. (2) `plan/333-sn1-fights-make-sound.md` and the `plan/CANDIDATES.md` row "Sound: combat and hazards have no music" say there is no new music, but #2254 gave fights and hazards a track at T's word. (3) `docs/reports/hazard-puzzle-curve.md` calls the chapel's puzzle "a placeholder until T picks its puzzle"; T ruled to keep the stand-in (the sentence comes from the generator in `breakwater-puzzles.ts`).
- closed 2026-12-24: fixed: the settings page, the sound candidate and the chapel sentence are current; spec 333 has since retired.

## Done
