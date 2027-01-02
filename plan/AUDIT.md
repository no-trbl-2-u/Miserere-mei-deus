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

### [ ] [ci] `mutation-pr`: the mobile leg still times out in its first test run after the `splitHeavy` fix (PR #2557, 2026-12-30)
- category: ci
- impact: 4
- ease: 4
- detail: both reports on #2557 (heads `76f0a18d` and `433f8d76`, 719 mobile lines) ended mobile with `DryRunExecutor Initial test run timed out!` after about 6 minutes. `76f0a18d` already holds the `splitHeavy` fix (`2b617d8d3`). The job is report-only, so nothing turns red.
- next: `/iterate`: reproduce on #2557's diff and narrow the tests the dry run picks, or raise its timeout.
- note 2026-12-31: looked at and left open: a CI job change needing runs on a PR diff, not reproducible in a sweep

### [ ] [process] `_claude-skill.yml:353`: a tick's telemetry-only push to a PR branch cancels the verify runs in progress (PR #2557, 2026-12-30)
- category: process
- impact: 5
- ease: 4
- detail: `433f8d76` changed one telemetry shard and was pushed while `verify-mechanics` and `verify-mobile` ran on `76f0a18d`. Both were cancelled after about 29 minutes, `verify-gate` on that head went red for it, and both ran again from the start.
- next: T's merge (a pipeline file): hold the telemetry push while the branch head has verify runs in progress, or let the verify workflows skip a telemetry-only push.
- note 2026-12-31: looked at and left open: a pipeline file, so it waits on T's merge and word

### [ ] [tests] `scripts/lib/rest-visit.mjs`: nothing shows the sale, die pick and hold-to-upgrade steps of the night driver ever ran (PR #2557, 2026-12-30)
- category: tests
- impact: 3
- ease: 5
- detail: the journeys pick a random run id, so which visitor comes is chance. The local runs passed and one night fight was seen; no run was shown to reach `visit-decline`, a `visit-die-` button or the upgrade hold, and no test drives the helper.
- next: `/iterate`: run a journey with a fixed seed per answer shape, or add a test of the helper against a stub page.

### [ ] [process] `claude.yml:28`: any comment that only quotes the Claude mention starts a Claude run with T's token (PR #2536, 2026-12-30)
- category: process
- impact: 7
- ease: 5
- detail: the review posts with GH_PAT, so its comment on #2536, which quoted the mention while describing a hole, started run 52697566117 on that PR. The job checks only that the text holds the mention: not who wrote it, not whether it is the review's own comment, and not whether the mention sits in code.
- next: T's call on the rule, since it decides who may start that job. Suggested: skip a comment that carries a `<!-- pr-review:` or `**HIGH**`-style review body, and take the mention only at the start of a line, from T or a collaborator.
- note 2026-12-31: looked at and left open: a pipeline file and T's call on the rule

### [x] [process] `pr-review.yml:381`: the merge job fails on "Base branch was modified" and nothing retries it (PR #2502, 2026-12-29)
- category: process
- impact: 5
- ease: 6
- detail: run 52478761163 (job 162349773729) on #2502 had a `pass` verdict and a green tree check, then `gh pr merge` failed with "Base branch was modified. Review and try the merge again." because another PR merged in the same minute. The PR stayed open until a session re-ran the failed job by hand.
- next: in the merge step, retry `gh pr merge` a few times on that message only, keeping `--match-head-commit`; it is a pipeline file, so T merges that PR.
- note 2026-12-30: looked at and left open: a pipeline file (the review merge job), so the change waits on T's merge and T's word; the step still has only the unstable/clean retry
- closed 2026-12-30: fixed: the merge step asks again on that message only, three times at most, on the same pinned head (loop-pr.test.mjs).

### [ ] [a11y] `HazardBoard.tsx`: scrolling the play area against a card drag is unproven on a device (PR #2499, 2026-12-29)
- category: a11y
- impact: 5
- ease: 4
- detail: #2499 made the hazard play area scroll when its cards do not fit; a 5th card is reached only by scrolling. The staged-card pan (`minDistance(10)`) is not tied to that ScrollView, so a vertical swipe that starts on a card may drag it instead of scrolling. Only the web build was run. A loose drop also counts cards scrolled out of view as takers.
- next: `/iterate`: check the swipe on a native device or a gesture-level test, then tie the pan to the scroll view if the card wins.
- note 2026-12-30: looked at and left open: needs a native device or a gesture-level harness; not reproducible on the web build
- note 2026-12-30: partly fixed: a loose drop no longer counts cards scrolled out of view as takers. Still open: the swipe on a staged card, which needs a device.

### [x] [user-issue #2081] [HIGH] pr-resolve red 3 runs: settle of 14 pending files fails plan-check (Held lane names closed chunk 177.3)
- category: external-issue
- impact: 8
- ease: 5
- next: /iterate picks up; reference #2081 in commit body. pr-settle's tidy drops lane entries it recognises (213.3) but left the Held line `177.3 · attended: T reviews ...` (plan/README.md, `since:`/`max_age:` form), so plan-check fails "the Held lane names 177.3, which no spec lists"; also plan/pending/196.4.md is held back (no `absorb:` key, would leave spec 196 chunkless). Every push to main re-fails, pending files pile up. Fix settle's lane tidy for Held lines, add a pr-settle test, add `absorb:` to 196.4.

# Site audit — 2026-10-25

## Top 5 findings (scored)

## Pending

### [ ] [debt] `VictorySlateHead.tsx:93`: The foe rises 70 (56 tight) over the slab but the slab keeps only 40 (34 tight) under its words, so… (PR #2639 review, 2027-01-02)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2639 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2639#issuecomment-8305089969). `axiomancer-mobile/components/combat/encounter/VictorySlateHead.tsx:93`: [a1:seams][control] The foe rises 70 (56 tight) over the slab but the slab keeps only 40 (34 tight) under its words, so the foe can paint over the second headline line; on a short window the paid row can also sit over the slab's dropped left end. Arithmetic only, not rendered.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [finding] `CombatRewardsOverlay.tsx:295`: In the slate stone panel the seal has no overhang (`vSeal`) but `wordsShiftFor` is passed… (PR #2639 review, 2027-01-02)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2639 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2639#issuecomment-8305089969). `axiomancer-mobile/components/combat/encounter/CombatRewardsOverlay.tsx:295`: [a1:logic][a1:seams][control] In the slate stone panel the seal has no overhang (`vSeal`) but `wordsShiftFor` is passed `vellum=false` and adds `SEAL_OVERHANG` (6), so held words shift 6 too little and can start about 2px off the left edge.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `slate-after-fight.screen.test.tsx:85`: The short-screen branch (window under 760 high) of the victory head has no test. (PR #2639 review, 2027-01-02)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2639 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2639#issuecomment-8305089969). `axiomancer-mobile/app/__tests__/slate-after-fight.screen.test.tsx:85`: [tests] The short-screen branch (window under 760 high) of the victory head has no test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [debt] `SatchelPanel.tsx:190`: In slate the "Discard for good?" confirm is drawn by SlateNo at 18pt in a minWidth-88 slot, so it… (PR #2638 review, 2027-01-02)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2638 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2638#issuecomment-8304608706). `axiomancer-mobile/components/inventory/SatchelPanel.tsx:190`: [a1:seams] In slate the "Discard for good?" confirm is drawn by SlateNo at 18pt in a minWidth-88 slot, so it likely wraps past `numberOfLines={2}` and clips the destructive confirm (width estimate, not a render).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2027-01-02: fixed: the confirm asks at 14pt with the slot's whole width (app/__tests__/slate-screens-fix.screen.test.tsx; seen whole at 360 and 375)

### [x] [debt] `index.tsx:261`: Slate tile keeps only `minHeight: 156` while the portrait is `flex: 1` with a `height: 100%` Image… (PR #2638 review, 2027-01-02)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2638 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2638#issuecomment-8304608706). `axiomancer-mobile/app/foes/index.tsx:261`: [a3:seams][a3:logic] Slate tile keeps only `minHeight: 156` while the portrait is `flex: 1` with a `height: 100%` Image, so the image can collapse or the stone outgrow its row; no test renders it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2027-01-02: not reproduced in the web build at 360 and 375; the ELITE rank now stands on the picture, off a two-line name (slate-screens-fix.screen.test.tsx)

### [x] [debt] `deck-columns.ts:26`: Slate deck rows are 10pt narrower per column than `deckColumnWidth` counts, and the width tests… (PR #2638 review, 2027-01-02)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2638 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2638#issuecomment-8304608706). `axiomancer-mobile/components/deck/deck-columns.ts:26`: [a5:seams] Slate deck rows are 10pt narrower per column than `deckColumnWidth` counts, and the width tests cover only the non-slate layout (not measured).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2027-01-02: measured: no word is wider than the narrower column (components/deck/__tests__/DeckLedger.lines.test.tsx, the rows on stone)

### [x] [process] `DeckLedger.tsx:105`: Same cause as the deck-columns row: the slate stone margin and inset (20pt) are not in the column… (PR #2638 review, 2027-01-02)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2638 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2638#issuecomment-8304608706). `axiomancer-mobile/components/deck/DeckLedger.tsx:105`: [control] Same cause as the deck-columns row: the slate stone margin and inset (20pt) are not in the column width the "no word wider than its column" test checks at 360/375.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2027-01-02: the width test now counts the stone's 20pt at 375 and 360 (DeckLedger.lines.test.tsx)

### [x] [tests] `slate-carry.screen.test.tsx:104`: "gives the arch the room the slate bar leaves" passes on the merge base (could-not-fail); its… (PR #2638 review, 2027-01-02)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2638 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2638#issuecomment-8304608706). `axiomancer-mobile/app/__tests__/slate-carry.screen.test.tsx:104`: [tests] "gives the arch the room the slate bar leaves" passes on the merge base (could-not-fail); its expected size reuses the screen's own `altarpieceLayout` and `SLATE_DOCK_ROOM`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2027-01-02: fixed: the test asserts the hand-worked size 269 by 310

### [ ] [debt] `LevelUpModal.tsx:191`: In slate the binder and foot dividers stay ash: `rule` sets only `borderColor`, but `topBinder`… (PR #2636 review, 2027-01-02)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2636 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2636#issuecomment-8303734105). `axiomancer-mobile/components/levelup/LevelUpModal.tsx:191`: [a2:seams] In slate the binder and foot dividers stay ash: `rule` sets only `borderColor`, but `topBinder` (`borderBottomColor`) and `foot` (`borderTopColor`) set side-specific colours that win, so `slate.ground.line` never applies.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `slate-after-fight.screen.test.tsx:196`: The item-reward case covers only the WEAR-plus-satchel branch; the "nothing to wear, satchel is the… (PR #2636 review, 2027-01-02)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2636 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2636#issuecomment-8303734105). `axiomancer-mobile/app/__tests__/slate-after-fight.screen.test.tsx:196`: [tests] The item-reward case covers only the WEAR-plus-satchel branch; the "nothing to wear, satchel is the gold answer" branch the PR body names has no test. The slate `EquipDeltaPanel` stat lines are also unasserted.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [debt] `LabyrinthAccordion.tsx:160`: Slate `wrapStone` makes the collapsed strip about 10pt taller, but the constants that clear it… (PR #2635 review, 2027-01-02)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2635 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2635#issuecomment-8303587842). `axiomancer-mobile/components/labyrinth/LabyrinthAccordion.tsx:160`: [a1:seams] Slate `wrapStone` makes the collapsed strip about 10pt taller, but the constants that clear it (`overlayStack` bottom 54, `displayBadge` bottom 58) did not move, so the accordion overlaps the stones and badge above it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2027-01-02: fixed: the overlay stack and the room number rise by the strip's extra height in slate

### [x] [finding] `index.tsx:531`: `overlayStack` stays at `bottom: 54` while the slate accordion strip is taller; toast, remark… (PR #2635 review, 2027-01-02)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2635 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2635#issuecomment-8303587842). `axiomancer-mobile/app/labyrinth/index.tsx:531`: [a4:logic][control] `overlayStack` stays at `bottom: 54` while the slate accordion strip is taller; toast, remark, confirm and sheet stones sit under its top edge at 375 and 1280 (line is outside the diff, so no inline comment).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2027-01-02: fixed: the overlay stack rises by the strip's extra height in slate

### [ ] [tests] `slatePlaces.test.tsx:176`: The switch-off test only checks no stones or gold on one render per screen; the shared-component… (PR #2635 review, 2027-01-02)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2635 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2635#issuecomment-8303587842). `axiomancer-mobile/components/village/__tests__/slatePlaces.test.tsx:176`: [tests] The switch-off test only checks no stones or gold on one render per screen; the shared-component changes and the labyrinth look moving into the component have no off-path test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [finding] `CombatBoard.tsx:838`: On slate, BARE after `secondRowPulse` wipes the pulse border, so the second-die drop target gets no… (PR #2634 review, 2027-01-02)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2634 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2634#issuecomment-8303074401). `axiomancer-mobile/components/combat/encounter/CombatBoard.tsx:838`: [a3:logic][a3:seams] On slate, BARE after `secondRowPulse` wipes the pulse border, so the second-die drop target gets no highlight
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [finding] `CombatBoard.tsx:805`: Gold armed ring is gated on `slate && armed` only, so a blocked armed card shows "ready to APPLY"… (PR #2634 review, 2027-01-02)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2634 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2634#issuecomment-8303074401). `axiomancer-mobile/components/combat/encounter/CombatBoard.tsx:805`: [a3:logic][a3:seams] Gold armed ring is gated on `slate && armed` only, so a blocked armed card shows "ready to APPLY" gold over a refused ribbon
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [finding] `SignatureColumn.tsx:400`: `footStrip` `top: undefined` is dropped on web, so the hold strip draws across the top of the foot (PR #2634 review, 2027-01-02)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2634 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2634#issuecomment-8303074401). `axiomancer-mobile/components/combat/encounter/SignatureColumn.tsx:400`: [a1:logic] `footStrip` `top: undefined` is dropped on web, so the hold strip draws across the top of the foot
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [finding] `CombatCombatantPane.tsx:258`: On slate the one-use chip's dotted edge is invisible: per-side BARE colours beat the `borderColor`… (PR #2634 review, 2027-01-02)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2634 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2634#issuecomment-8303074401). `axiomancer-mobile/components/combat/encounter/CombatCombatantPane.tsx:258`: [a4:logic] On slate the one-use chip's dotted edge is invisible: per-side BARE colours beat the `borderColor` override
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [debt] `CombatCombatantPane.tsx:265`: `EffectIcon` ignores `style` for icon chips, so they skip the slate legibility ink (PR #2634 review, 2027-01-02)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2634 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2634#issuecomment-8303074401). `axiomancer-mobile/components/combat/encounter/CombatCombatantPane.tsx:265`: [a4:seams] `EffectIcon` ignores `style` for icon chips, so they skip the slate legibility ink
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [debt] `IntentSlip.tsx:45`: BARE keeps the 6pt and 1pt border widths, leaving bare strips, a 1pt gap at the pointer and a… (PR #2634 review, 2027-01-02)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2634 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2634#issuecomment-8303074401). `axiomancer-mobile/components/combat/encounter/IntentSlip.tsx:45`: [a1:seams] BARE keeps the 6pt and 1pt border widths, leaving bare strips, a 1pt gap at the pointer and a misplaced stripe
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [debt] `CombatEncounterPanel.tsx:1370`: Log ink is chosen for stone but `logScroll` keeps its opaque dark panel fill, so Pale stone gives… (PR #2634 review, 2027-01-02)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2634 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2634#issuecomment-8303074401). `axiomancer-mobile/components/combat/encounter/CombatEncounterPanel.tsx:1370`: [a2:seams] Log ink is chosen for stone but `logScroll` keeps its opaque dark panel fill, so Pale stone gives dark on dark
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `LaneSeal.on-face.test.tsx:33`: Cache and shop `SEAL_OVER_LEDGER` offsets and the slate zero-count seal branch have no test that… (PR #2634 review, 2027-01-02)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2634 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2634#issuecomment-8303074401). `axiomancer-mobile/components/card/__tests__/LaneSeal.on-face.test.tsx:33`: [tests] Cache and shop `SEAL_OVER_LEDGER` offsets and the slate zero-count seal branch have no test that fails if reverted
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [process] `TitleScreen.tsx:250`: The slab is `artWidth + 20` wide and tilted, but `artWidth` is `plate.width`, the full window width… (PR #2632 review, 2027-01-02)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2632 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2632#issuecomment-8302385337). `axiomancer-mobile/components/TitleScreen.tsx:250`: [control] The slab is `artWidth + 20` wide and tilted, but `artWidth` is `plate.width`, the full window width on a 375 phone. It overhangs each screen edge by about 10px.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2027-01-02: by design: the slab running past both edges is the theme picture's own look

### [x] [tests] `menusSlate.test.tsx:121`: The save-slot test runs only on an empty store; the gold bar on the most recent save is never… (PR #2632 review, 2027-01-02)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2632 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2632#issuecomment-8302385337). `axiomancer-mobile/components/__tests__/menusSlate.test.tsx:121`: [tests] The save-slot test runs only on an empty store; the gold bar on the most recent save is never exercised.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2027-01-02: fixed: the newest save alone carries the gold bar (menusSlate.test.tsx)

### [ ] [tests] `menusSlate.test.tsx:144`: The character-select test never checks the gold marker on the picked square or that the second… (PR #2632 review, 2027-01-02)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2632 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2632#issuecomment-8302385337). `axiomancer-mobile/components/__tests__/menusSlate.test.tsx:144`: [tests] The character-select test never checks the gold marker on the picked square or that the second roster row scrolls into reach.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `menusSlate.test.tsx:1`: Every test forces the slate on; no test shows the shared components keep their old pieces with the… (PR #2632 review, 2027-01-02)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2632 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2632#issuecomment-8302385337). `axiomancer-mobile/components/__tests__/menusSlate.test.tsx:1`: [tests] Every test forces the slate on; no test shows the shared components keep their old pieces with the switch off.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [debt] `index.tsx:113`: Slate reply rows cap the label at 3 lines (`SlateButtons.tsx:115`); a long reply is cut with an… (PR #2631 review, 2027-01-02)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2631 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2631#issuecomment-8301928214). `axiomancer-mobile/app/dialogue/index.tsx:113`: [a2:seams] Slate reply rows cap the label at 3 lines (`SlateButtons.tsx:115`); a long reply is cut with an ellipsis at 375 width and nothing else shows it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2027-01-02: fixed: SlateRow caps no label (slate-screens-fix.screen.test.tsx)

### [ ] [tests] `slate-people.screen.test.tsx:243`: The plate test passes a bare price `detail="30"` and asserts it, so it pins a unitless price… (PR #2631 review, 2027-01-02)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2631 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2631#issuecomment-8301928214). `axiomancer-mobile/app/__tests__/slate-people.screen.test.tsx:243`: [tests] The plate test passes a bare price `detail="30"` and asserts it, so it pins a unitless price (prices read SHILLINGS).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [process] `RewardsOverlay.tsx:53`: The one-gold-block-per-screen decision does not hold on the rewards screen: an active boon chip… (PR #2629 review, 2027-01-02)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2629 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2629#issuecomment-8301303468). `axiomancer-mobile/components/hazard/RewardsOverlay.tsx:53`: [control] The one-gold-block-per-screen decision does not hold on the rewards screen: an active boon chip, the picked offer card border and the gold SlateYes confirm can all show gold at once; the test counts only SlateYes.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2027-01-02: fixed: gold is the confirm's alone (components/hazard/__tests__/slateHazard.test.tsx)

### [ ] [debt] `CombatBoard.tsx:2570`: On stone `stoneCard` sets `borderWidth: 0` and `ledgerInk` ignores the armed accent, so a staged… (PR #2628 review, 2027-01-02)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2628 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2628#issuecomment-8300323356). `axiomancer-mobile/components/combat/encounter/CombatBoard.tsx:2570`: [a2:seams] On stone `stoneCard` sets `borderWidth: 0` and `ledgerInk` ignores the armed accent, so a staged card loses its armed ring and tint; only the shadow is left, and no test covers it (tests run with slate off).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `CombatCardFace.slate.test.tsx:123`: The "own ground" test runs `contrastOf` on unchanged HUE and RARITY_COLOR constants and renders… (PR #2628 review, 2027-01-02)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2628 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2628#issuecomment-8300323356). `axiomancer-mobile/components/combat/encounter/__tests__/CombatCardFace.slate.test.tsx:123`: [tests] The "own ground" test runs `contrastOf` on unchanged HUE and RARITY_COLOR constants and renders nothing; it passes even if the dark edges or black grounds were dropped.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `CombatCardFace.slate.test.tsx:118`: "Readable on all five stones" is checked by `legibleInk` maths on constants, not on rendered… (PR #2628 review, 2027-01-02)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2628 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2628#issuecomment-8300323356). `axiomancer-mobile/components/combat/encounter/__tests__/CombatCardFace.slate.test.tsx:118`: [tests] "Readable on all five stones" is checked by `legibleInk` maths on constants, not on rendered glyphs, tags, struck costs or seals per theme.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `altarpiece.test.ts:71`: `expect(SLATE_DOCK_ROOM).toBe(SLATE_BAR_HEIGHT)` compares two constants and passes on the parent… (PR #2623 review, 2027-01-02)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2623 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2623#issuecomment-8300011101). `axiomancer-mobile/components/character/__tests__/altarpiece.test.ts:71`: [tests] `expect(SLATE_DOCK_ROOM).toBe(SLATE_BAR_HEIGHT)` compares two constants and passes on the parent (could-not-fail).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `PR body:15`: The ticked A4 line ("matches its picture") names tests that check structure only (test ids, stone… (PR #2623 review, 2027-01-02)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2623 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2623#issuecomment-8300011101). `PR body:15`: [tests] The ticked A4 line ("matches its picture") names tests that check structure only (test ids, stone sources, words, presses); the stated Decisions (gold TRAVEL HERE, words ink on hazard and warning text, ground-ink selection ring, two-line map name) are not asserted, and no screenshot is attached.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `slateMap.test.tsx:190`: The screen test asserts only test ids that also exist with the switch off, so the slate tracker… (PR #2623 review, 2027-01-02)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2623 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2623#issuecomment-8300011101). `axiomancer-mobile/components/exploration/__tests__/slateMap.test.tsx:190`: [tests] The screen test asserts only test ids that also exist with the switch off, so the slate tracker card and the slate branches in NodeGrid, MapCanvas and WayLamps could render the old look and it would pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `levelUpLayout.test.ts:26`: `stacked` rebuilds the production sum from the same `textRows`, so an under-counted row still… (PR #2627 review, 2027-01-02)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2627 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2627#issuecomment-8299841134). `axiomancer-mobile/components/levelup/__tests__/levelUpLayout.test.ts:26`: [tests] `stacked` rebuilds the production sum from the same `textRows`, so an under-counted row still passes; nothing in jest measures the heights LevelUpModal applies.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [finding] `looks.ts:208`: `lookOf` returns `slate` for every place while the switch is on, but consumers do not follow… (PR #2621 review, 2027-01-01)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2621 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2621#issuecomment-8291600861). `axiomancer-mobile/components/experience/looks.ts:208`: [a5:logic][a5:seams][control] `lookOf` returns `slate` for every place while the switch is on, but consumers do not follow: import-time reads never re-read it, and `LOOKS[place]` readers bypass it. A slate screen mixes old vellum and brass kit with slate surfaces (dev switch only, default off).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [debt] `index.tsx:21`: `LEDGER_VELLUM = lookOf(...)` is read once at import, so the dev switch never reaches it and a… (PR #2621 review, 2027-01-01)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2621 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2621#issuecomment-8291600861). `axiomancer-mobile/app/(tabs)/memoir/index.tsx:21`: [a5:seams][control] `LEDGER_VELLUM = lookOf(...)` is read once at import, so the dev switch never reaches it and a boot-time slate request drops the vellum look. Same pattern in `(tabs)/exploration/index.tsx:50`, `app/dialogue/index.tsx:41-42`, `app/character-select/index.tsx:52-54`, `app/labyrinth/index.tsx:41-42`; they need `useLook`, which nothing calls yet.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [debt] `_layout.tsx:39`: `VELLUM_DOCK` is read once at import and goes false under a boot-time slate request, so the dock… (PR #2621 review, 2027-01-01)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2621 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2621#issuecomment-8291600861). `axiomancer-mobile/app/(tabs)/_layout.tsx:39`: [a5:seams][control] `VELLUM_DOCK` is read once at import and goes false under a boot-time slate request, so the dock loses its vellum kit with no slate piece in its place.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [debt] `BrassButton.tsx:57`: `LOOKS[place] === 'brass'` bypasses the slate override, so BrassButton keeps wearing brass with… (PR #2621 review, 2027-01-01)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2621 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2621#issuecomment-8291600861). `axiomancer-mobile/components/experience/BrassButton.tsx:57`: [a5:seams] `LOOKS[place] === 'brass'` bypasses the slate override, so BrassButton keeps wearing brass with slate on. Same in `MenuButton.tsx:45`, `OptionRow.tsx:45-47`, `StepperRow.tsx:35`, `SettingsBody.tsx:71`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `PR body:A2`: The ticked A2 line also claims "Seen on web at 1x, 2x and 2.625x"; no test or command covers it… (PR #2621 review, 2027-01-01)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2621 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2621#issuecomment-8291600861). `PR body:A2`: [tests] The ticked A2 line also claims "Seen on web at 1x, 2x and 2.625x"; no test or command covers it, and `verify:visual` ran with the switch off. `pieces.test.ts` covers the corner maths only; the component is rendered at one small box in `kit.test.tsx`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2027-01-02: looked at and left open: the claim is a web screenshot at three scales; it waits on a browser run with the look switch on.

### [ ] [process] `paid-line.fit.engine.test.ts:33`: Rummage's longer PAID line needs four rows at 10px and drops to the 8px floor on the 375 hand; no… (PR #2543 review, 2027-01-01)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2543 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2543#issuecomment-8291208705). `axiomancer-mobile/state/presenters/__tests__/paid-line.fit.engine.test.ts:33`: [control] Rummage's longer PAID line needs four rows at 10px and drops to the 8px floor on the 375 hand; no screenshots attached and jest only runs the row estimator.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `definitions.engine.test.ts:735`: parent-tests reports the file could-not-fail: every new case also passes at the merge base, so it… (PR #2543 review, 2027-01-01)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2543 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2543#issuecomment-8291208705). `axiomancer-mechanics/src/Combat/e2e/definitions.engine.test.ts:735`: [tests] parent-tests reports the file could-not-fail: every new case also passes at the merge base, so it guards none of the reworded text.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `hand.js:273`: Curse wording changed with no test beside it on a path no verify-* workflow covers. (PR #2543 review, 2027-01-01)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2543 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2543#issuecomment-8291208705). `scripts/atlas/hand.js:273`: [tests] Curse wording changed with no test beside it on a path no verify-* workflow covers.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [debt] `ADR-0004-play-log-reports.md:91`: The ADR still says node `cleared = node-resolved`; after this change a `node-resolved` with… (PR #2613 review, 2027-01-01) — closed 2027-01-01 (the ADR names the flee rule)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2613 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2613#issuecomment-8281242771). `backend/docs/adr/ADR-0004-play-log-reports.md:91`: [a1:seams] The ADR still says node `cleared = node-resolved`; after this change a `node-resolved` with `choice` `flee` no longer counts, so the doc misreads. No doc update is in the PR.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `reports-runs.test.ts:46`: The `resolved()` helper always sets a string `choice`, so no fixture covers the no-`choice`… (PR #2613 review, 2027-01-01) — closed 2027-01-01 (a no-choice row is inserted straight into D1; pinned in reports-runs.test.ts)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2613 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2613#issuecomment-8281242771). `backend/test/reports-runs.test.ts:46`: [tests] The `resolved()` helper always sets a string `choice`, so no fixture covers the no-`choice` COALESCE branch the PR names as a Decision; a bare `<> 'flee'` would pass every test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [process] `reports.ts:654`: The coverage SQL counts every `node-resolved` as `went` whatever its `choice`. (PR #2612 review, 2027-01-01) — closed 2027-01-01 (a flee no longer counts as cleared; pinned in reports-runs.test.ts)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2612 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2612#issuecomment-8279990551). `backend/src/reports.ts:654`: [control] The coverage SQL counts every `node-resolved` as `went` whatever its `choice`. A flee is now logged against the fled node, so that node counts as `cleared` in the coverage report although it was left unspent. Before, the flee was credited to the node the player retreated to, so the miscount moves rather than appears. Coverage needs `choice <> 'flee'`. The line is outside this diff, so it is not posted inline.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [user-issue #2598 #2599 #2600 #2601 #2602 #2603 #2604 #2605 #2606 #2607] [MED] sim break: `node-unresolved` at ten Breakwater nodes under the `cautious` persona (2027-01-01)
- category: external-issue
- impact: 6
- ease: 4
- detail: the nightly sim (build `167a98f6`) filed ten breaks, one shape: a Breakwater node is entered with an event and the run leaves before it resolves (in #2607, bw-w5 is entered, resolved as fight, entered again, then bw-w4 is resolved as flee). Nodes: bw-w3, bw-h1, bw-h2, bw-h3, bw-c1, bw-h7, bw-t1, bw-t2, bw-t3, bw-w5. Replay: `npm run sim:run -- --policy cautious --runs 1 --seed 2`.
- next: `/iterate`: replay, decide whether the flee path leaves a node unresolved (engine) or the cautious policy does (sim), fix it, and name the issues in the commit body.

### [x] [finding] `run-boots.ts:65`: the refund write is seen by `multiplyShillings` as a purse rise and scaled by `--shillings`, so… (PR #2596 review, 2027-01-01) — closed 2027-01-01 (the shillings scale skips the refund write; pinned in run-boots.test.ts)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2596 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2596#issuecomment-8270776142). `axiomancer-mobile/sim/run-boots.ts:65`: [a1:logic] the refund write is seen by `multiplyShillings` as a purse rise and scaled by `--shillings`, so with `--boots` and `--shillings` the sale is not refunded exactly; the new test never sets `--shillings`
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `run-end.engine.test.ts:34`: The new test passes with the visitors clear removed: `runOverState` builds a fresh literal, so… (PR #2589 review, 2026-12-31) — closed 2026-12-31 (asserts the visitors key is spelled out)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2589 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2589#issuecomment-8257043045). `axiomancer-mechanics/src/Game/e2e/run-end.engine.test.ts:34`: [tests] The new test passes with the visitors clear removed: `runOverState` builds a fresh literal, so `.visitors` is undefined regardless. Assert `'visitors' in runOverState(run)` or merge through the store.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [process] `node_modules:1`: The PR adds a stray tracked symlink (`../../Miserere-mei-deus/axiomancer-mechanics/node_modules`)… (PR #2589 review, 2026-12-31) — closed 2026-12-31 (symlink untracked; root ignore now matches a symlink)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2589 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2589#issuecomment-8257043045). `axiomancer-mechanics/node_modules:1`: [control] The PR adds a stray tracked symlink (`../../Miserere-mei-deus/axiomancer-mechanics/node_modules`) that is not in `main`. It loops in the runner checkout and dangles elsewhere. The `node_modules/` ignore rule does not match a symlink.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [finding] `OptionRow.tsx:145`: Equal-share chips (`flexBasis: 0`) mean the widest label sets the limit: at 375 wide DEFAULT needs… (PR #2586 review, 2026-12-31)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2586 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2586#issuecomment-8253252849). `axiomancer-mobile/components/menu/OptionRow.tsx:145`: [a1:logic][a1:seams] Equal-share chips (`flexBasis: 0`) mean the widest label sets the limit: at 375 wide DEFAULT needs about 80px against about 76-77px per chip, so it overflows or breaks mid-word on native. The baseline is 390 wide, where it fits. Not confirmed by a run.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-31: fixed and reproduced: at 375 DEFAULT needed more than an equal share; each chip now starts at its own label's width (`flexBasis: 'auto'`) and `menuKit.test.tsx` pins that the widest label outgrows an equal share while all four fit the line.

### [x] [finding] `OptionRow.tsx:129`: `nowrap` removes the wrap fallback while the TEXT SIZE setting scales the labels (1.15, 1.3) and… (PR #2586 review, 2026-12-31)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2586 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2586#issuecomment-8253252849). `axiomancer-mobile/components/menu/OptionRow.tsx:129`: [a1:logic] `nowrap` removes the wrap fallback while the TEXT SIZE setting scales the labels (1.15, 1.3) and chip padding stays fixed, so LARGE and LARGER may clip labels. Not confirmed by a run.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-31: fixed: the `nowrap` is gone, so a line wraps rather than clips; at LARGER (1.3) the four labels need about 361 against 325 and the test pins that.

### [x] [tests] `menuKit.test.tsx:70`: The diff adds no test. (PR #2586 review, 2026-12-31)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2586 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2586#issuecomment-8253252849). `axiomancer-mobile/components/menu/__tests__/menuKit.test.tsx:70`: [tests] The diff adds no test. The existing "share one line at 375" test sums the label widths, passed before the change and would pass with `nowrap` reverted. Nothing pins `nowrap`, `flexShrink` or `flexBasis`, or checks each chip against its own label.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-31: fixed: the new test reads each chip's own basis, wrap and label width instead of the summed widths; with `flexBasis: 0` restored it goes red.

### [ ] [content] measured drift: 76 cells moved, 7a92c38af to 80b426651
- issue: #2582
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run of 2026-12-31 moved these past the thresholds (`docs/reports/measured/history.jsonl`, `latest.md`):
  | fight | deck | spread | metric | before | after |
  |---|---|---|---|---|---|
  | bw-w5/wreckmaster | grey | even | winRate | 100% | 2% |
  | bw-w5/wreckmaster | grey | even | lowestVitaeFractionP10 | 0.49 | 0.00 |
  | bw-w5/wreckmaster | grey | even | meanRounds | 13.4 | 6.9 |
  | bw-w5/wreckmaster | blood-price | even | lowestVitaeFractionP10 | 0.63 | 0.16 |
  | bw-w5/wreckmaster | elementalist | even | lowestVitaeFractionP10 | 0.91 | 0.50 |
  | bw-w5/wreckmaster | defender | even | lowestVitaeFractionP10 | 0.84 | 0.14 |
  | bw-w5/wreckmaster | merciful | even | lowestVitaeFractionP10 | 0.86 | 0.41 |
  | bw-w5/wreckmaster | blood-price+half | even | lowestVitaeFractionP10 | 0.66 | 0.32 |
  | bw-w5/wreckmaster | grey+bare | even | winRate | 99% | 0% |
  | bw-w5/wreckmaster | grey+bare | even | lowestVitaeFractionP10 | 0.24 | 0.00 |
  | bw-w5/wreckmaster | grey+bare | even | meanRounds | 16.2 | 7.1 |
  | bw-w5/wreckmaster | elementalist~20of30 | even | lowestVitaeFractionP10 | 0.90 | 0.51 |
  | bw-w5/wreckmaster | defender~20of30 | even | lowestVitaeFractionP10 | 0.86 | 0.21 |
  | bw-w5/wreckmaster | merciful~20of30 | even | lowestVitaeFractionP10 | 0.86 | 0.03 |
  | bw-w5/wreckmaster | mixed~20of60 | even | lowestVitaeFractionP10 | 0.81 | 0.20 |
  | bw-w5/wreckmaster | grey | body-mind | winRate | 100% | 2% |
  | bw-w5/wreckmaster | grey | body-mind | lowestVitaeFractionP10 | 0.49 | 0.00 |
  | bw-w5/wreckmaster | grey | body-mind | meanRounds | 13.4 | 6.9 |
  | bw-w5/wreckmaster | blood-price | body-mind | lowestVitaeFractionP10 | 0.63 | 0.16 |
  | bw-w5/wreckmaster | elementalist | body-mind | lowestVitaeFractionP10 | 0.91 | 0.50 |
  | bw-w5/wreckmaster | defender | body-mind | lowestVitaeFractionP10 | 0.84 | 0.14 |
  | bw-w5/wreckmaster | merciful | body-mind | lowestVitaeFractionP10 | 0.86 | 0.41 |
  | bw-w5/wreckmaster | blood-price+half | body-mind | lowestVitaeFractionP10 | 0.66 | 0.32 |
  | bw-w5/wreckmaster | grey+bare | body-mind | winRate | 99% | 0% |
  | bw-w5/wreckmaster | grey+bare | body-mind | lowestVitaeFractionP10 | 0.24 | 0.00 |
  | bw-w5/wreckmaster | grey+bare | body-mind | meanRounds | 16.2 | 7.1 |
  | bw-w5/wreckmaster | elementalist~20of30 | body-mind | lowestVitaeFractionP10 | 0.90 | 0.51 |
  | bw-w5/wreckmaster | defender~20of30 | body-mind | lowestVitaeFractionP10 | 0.86 | 0.21 |
  | bw-w5/wreckmaster | merciful~20of30 | body-mind | lowestVitaeFractionP10 | 0.86 | 0.03 |
  | bw-w5/wreckmaster | mixed~20of60 | body-mind | lowestVitaeFractionP10 | 0.81 | 0.20 |
  | bw-w5/wreckmaster | grey | body | winRate | 100% | 2% |
  | bw-w5/wreckmaster | grey | body | lowestVitaeFractionP10 | 0.49 | 0.00 |
  | bw-w5/wreckmaster | grey | body | meanRounds | 13.4 | 6.9 |
  | bw-w5/wreckmaster | blood-price | body | lowestVitaeFractionP10 | 0.63 | 0.16 |
  | bw-w5/wreckmaster | elementalist | body | lowestVitaeFractionP10 | 0.91 | 0.50 |
  | bw-w5/wreckmaster | defender | body | lowestVitaeFractionP10 | 0.84 | 0.14 |
  | bw-w5/wreckmaster | merciful | body | lowestVitaeFractionP10 | 0.86 | 0.41 |
  | bw-w5/wreckmaster | blood-price+half | body | lowestVitaeFractionP10 | 0.66 | 0.32 |
  | bw-w5/wreckmaster | grey+bare | body | winRate | 99% | 0% |
  | bw-w5/wreckmaster | grey+bare | body | lowestVitaeFractionP10 | 0.24 | 0.00 |
  | bw-w5/wreckmaster | grey+bare | body | meanRounds | 16.2 | 7.1 |
  | bw-w5/wreckmaster | elementalist~20of30 | body | lowestVitaeFractionP10 | 0.90 | 0.51 |
  | bw-w5/wreckmaster | defender~20of30 | body | lowestVitaeFractionP10 | 0.86 | 0.21 |
  | bw-w5/wreckmaster | merciful~20of30 | body | lowestVitaeFractionP10 | 0.86 | 0.03 |
  | bw-w5/wreckmaster | mixed~20of60 | body | lowestVitaeFractionP10 | 0.81 | 0.20 |
  | bw-c1/cave-choir | grey | even | lowestVitaeFractionP10 | 0.92 | 0.59 |
  | bw-c1/cave-choir | defender | even | lowestVitaeFractionP10 | 0.93 | 0.78 |
  | bw-c1/cave-choir | grey+bare | even | lowestVitaeFractionP10 | 0.85 | 0.36 |
  | bw-c1/cave-choir | grey | body-mind | lowestVitaeFractionP10 | 0.94 | 0.67 |
  | bw-c1/cave-choir | grey+bare | body-mind | lowestVitaeFractionP10 | 0.89 | 0.58 |
  | bw-c1/cave-choir | grey | body | lowestVitaeFractionP10 | 0.94 | 0.76 |
  | bw-c1/cave-choir | defender | body | lowestVitaeFractionP10 | 0.93 | 0.78 |
  | bw-c1/cave-choir | grey+bare | body | lowestVitaeFractionP10 | 0.91 | 0.63 |
  | bw-l4/lamplighter | grey | even | lowestVitaeFractionP10 | 0.87 | 0.16 |
  | bw-l4/lamplighter | blood-price | even | lowestVitaeFractionP10 | 0.78 | 0.58 |
  | bw-l4/lamplighter | elementalist | even | lowestVitaeFractionP10 | 0.96 | 0.76 |
  | bw-l4/lamplighter | defender | even | lowestVitaeFractionP10 | 0.91 | 0.57 |
  | bw-l4/lamplighter | merciful | even | lowestVitaeFractionP10 | 0.96 | 0.77 |
  | bw-l4/lamplighter | blood-price+half | even | lowestVitaeFractionP10 | 0.80 | 0.61 |
  | bw-l4/lamplighter | grey+bare | even | winRate | 100% | 88% |
  | bw-l4/lamplighter | grey+bare | even | lowestVitaeFractionP10 | 0.80 | 0.00 |
  | bw-l4/lamplighter | elementalist~20of30 | even | lowestVitaeFractionP10 | 0.94 | 0.75 |
  | bw-l4/lamplighter | defender~20of30 | even | lowestVitaeFractionP10 | 0.92 | 0.60 |
  | bw-l4/lamplighter | merciful~20of30 | even | lowestVitaeFractionP10 | 0.95 | 0.71 |
  | bw-l4/lamplighter | mixed~20of60 | even | lowestVitaeFractionP10 | 0.89 | 0.62 |
  | bw-l4/lamplighter | grey | body-mind | lowestVitaeFractionP10 | 0.90 | 0.37 |
  | bw-l4/lamplighter | blood-price | body-mind | lowestVitaeFractionP10 | 0.80 | 0.61 |
  | bw-l4/lamplighter | elementalist | body-mind | lowestVitaeFractionP10 | 0.96 | 0.77 |
  | bw-l4/lamplighter | defender | body-mind | lowestVitaeFractionP10 | 0.91 | 0.59 |
  | bw-l4/lamplighter | merciful | body-mind | lowestVitaeFractionP10 | 0.96 | 0.78 |
  | bw-l4/lamplighter | blood-price+half | body-mind | lowestVitaeFractionP10 | 0.83 | 0.65 |
  | bw-l4/lamplighter | grey+bare | body-mind | lowestVitaeFractionP10 | 0.85 | 0.16 |
  | bw-l4/lamplighter | elementalist~20of30 | body-mind | lowestVitaeFractionP10 | 0.95 | 0.76 |
  | bw-l4/lamplighter | defender~20of30 | body-mind | lowestVitaeFractionP10 | 0.93 | 0.62 |
  | bw-l4/lamplighter | merciful~20of30 | body-mind | lowestVitaeFractionP10 | 0.95 | 0.72 |
  | bw-l4/lamplighter | mixed~20of60 | body-mind | lowestVitaeFractionP10 | 0.90 | 0.63 |
  | bw-l4/lamplighter | grey | body | lowestVitaeFractionP10 | 0.93 | 0.58 |
  | bw-l4/lamplighter | blood-price | body | lowestVitaeFractionP10 | 0.83 | 0.65 |
  | bw-l4/lamplighter | elementalist | body | lowestVitaeFractionP10 | 0.96 | 0.79 |
  | bw-l4/lamplighter | defender | body | lowestVitaeFractionP10 | 0.92 | 0.62 |
  | bw-l4/lamplighter | merciful | body | lowestVitaeFractionP10 | 0.96 | 0.79 |
  | bw-l4/lamplighter | blood-price+half | body | lowestVitaeFractionP10 | 0.84 | 0.67 |
  | bw-l4/lamplighter | grey+bare | body | lowestVitaeFractionP10 | 0.89 | 0.38 |
  | bw-l4/lamplighter | elementalist~20of30 | body | lowestVitaeFractionP10 | 0.95 | 0.77 |
  | bw-l4/lamplighter | defender~20of30 | body | lowestVitaeFractionP10 | 0.93 | 0.62 |
  | bw-l4/lamplighter | merciful~20of30 | body | lowestVitaeFractionP10 | 0.96 | 0.71 |
  | bw-l4/lamplighter | mixed~20of60 | body | lowestVitaeFractionP10 | 0.91 | 0.66 |
  | ld-16/creditor | blood-price | even | winRate | 66% | 79% |
  | ld-16/creditor | mixed~20of60 | even | winRate | 32% | 44% |
- commits: in `7a92c38af..80b426651`, these touched `axiomancer-mechanics/src/`:
  - 764b48793 measured: Chapters 2 to 4 re-measured with the five Blood Price cards
  - 9d18fd119 test: update the pins the harder elites and the five Blood Price cards move
  - bce961f75 balance: Chapter 1 elites hit harder and five Blood Price cards pay more
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits above and add what it finds here, nothing more.

### [ ] [finding] `enemy.library.ts:427`: Glass-Boy Wick-Lash phase 3 (32) now hits 4 less than phases 1 and 2 (36), and… (PR #2575 review, 2026-12-31)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2575 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2575#issuecomment-8234854197). `axiomancer-mechanics/src/Enemy/enemy.library.ts:427`: [a1:logic][a1:seams][control] Glass-Boy Wick-Lash phase 3 (32) now hits 4 less than phases 1 and 2 (36), and Cudgel_3/Salvage_Hook_3 rise only +2; the comment still says the last loop hits "+3". Stale comment if deliberate (PR body says 9 to 32), a wrong number if not.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `chapter2-4-enemies.engine.test.ts:85`: The held Creditor bound was loosened from 0.044 to 0.204 against a recorded worst shortfall of… (PR #2575 review, 2026-12-31)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2575 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2575#issuecomment-8234854197). `axiomancer-mechanics/src/CLI/chapter2-4-enemies.engine.test.ts:85`: [tests] The held Creditor bound was loosened from 0.044 to 0.204 against a recorded worst shortfall of about 0.2033; it no longer checks the band, only stops drift, and is marked could-not-fail.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [finding] `BootsMark.tsx:30`: The -15 overhang puts a small node's mark over the selected node's label (about 14px of text left… (PR #2573 review, 2026-12-31)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2573 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2573#issuecomment-8232043026). `axiomancer-mobile/components/exploration/BootsMark.tsx:30`: [a2:logic][control] The -15 overhang puts a small node's mark over the selected node's label (about 14px of text left with both marks); it also hangs about 9px past the node at the 28px minimum size and may clip at the canvas edge (`graphWrap` is `overflow: hidden`). Only checked at 390 x 844 with nothing selected.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `BootsMark.test.tsx:17`: Only the `worn={false} here={false}` branch is rendered; the worn side and the unchanged… (PR #2573 review, 2026-12-31)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2573 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2573#issuecomment-8232043026). `axiomancer-mobile/components/exploration/__tests__/BootsMark.test.tsx:17`: [tests] Only the `worn={false} here={false}` branch is rendered; the worn side and the unchanged `here={true}` -4 offset are not pinned.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `BootsFind.test.tsx:41`: `could-not-fail`: the strip-picture assertion passes on the parent, and nothing pins the Sea… (PR #2573 review, 2026-12-31)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2573 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2573#issuecomment-8232043026). `axiomancer-mobile/components/exploration/__tests__/BootsFind.test.tsx:41`: [tests] `could-not-fail`: the strip-picture assertion passes on the parent, and nothing pins the Sea finding to "green".
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `node-here-label.test.mjs:14`: The first test checks its own `HERE` constant against hand-written strings; it never reads the walk… (PR #2574 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2574 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2574#issuecomment-8232226483). `axiomancer-mobile/scripts/node-here-label.test.mjs:14`: [tests] The first test checks its own `HERE` constant against hand-written strings; it never reads the walk scripts or the label builder, so a label wording change in `ExplorationNode.tsx` would not fail it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `node-here-label.test.mjs:24`: The ban regex matches only two spellings of the old bug (`/here/i.test`, `/\bhere\b/` or `/here$/`… (PR #2574 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2574 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2574#issuecomment-8232226483). `axiomancer-mobile/scripts/node-here-label.test.mjs:24`: [tests] The ban regex matches only two spellings of the old bug (`/here/i.test`, `/\bhere\b/` or `/here$/` would pass), and `src.includes(HERE.source)` passes if the pattern appears anywhere, even in a comment.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `scripts/measured-land.test.mjs`: "the report lands beside rows and a report that reached main during the run" fails on a clean main (iterate, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: Root `npm test` shows one failure on `main` at 4de51b7b1 with no local change; found while gating the walk-regex fix.
- next: `/iterate`: run `node --test scripts/measured-land.test.mjs`, find why it fails, fix it.
- closed 2026-12-30: fixed: the test reads the bare origin with `--git-dir`; a runner with `safe.bareRepository=explicit` refused the `cwd` form

### [x] [process] `act1-walk-e2e.mjs:291`: The new ", <pair> left here" label suffix matches the unanchored `/here/` in `walkBack` (and… (PR #2568 review, 2026-12-30)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2568 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2568#issuecomment-8225651165). `axiomancer-mobile/scripts/act1-walk-e2e.mjs:291`: [control] The new ", <pair> left here" label suffix matches the unanchored `/here/` in `walkBack` (and `expectHere`, line 273). The walk plan walks back onto `bw-h5`, a boots source node, so its label can match before the move lands. The check is weakened, and the walk may race or flake in `e2e:act1-walk` (the control reader rated this HIGH; I could confirm the plan reaches `bw-h5` but not that it fails, so MED). The same pattern is in `map-walk-e2e.mjs` and `feature-map-e2e.mjs`. This file is not in the diff, so there is no inline comment.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-30: fixed: the four walk scripts match `/, here(?:,|$)/`; `node-here-label.test.mjs` pins it

### [x] [tests] `boots-marks.test.ts:9`: Only `bootsMarks` is tested. (PR #2568 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2568 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2568#issuecomment-8225651165). `axiomancer-mobile/state/presenters/boots-marks.test.ts:9`: [tests] Only `bootsMarks` is tested. Nothing checks that `exploration.engine.ts` passes `spent` plus the current node, or that a reached source node's label carries the suffix.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2027-01-01: fixed: boots-marks.test.ts and far-place.FW1b.test.tsx now pin the map view model's leftBoots and the rendered label

### [x] [tests] `far-place.FW1b.test.tsx:158`: The file is `could-not-fail`, and `bare` hides the suffix from every label. (PR #2568 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2568 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2568#issuecomment-8225651165). `axiomancer-mobile/state/e2e/far-place.FW1b.test.tsx:158`: [tests][control] The file is `could-not-fail`, and `bare` hides the suffix from every label. It also does not strip a trailing ", your boots can act here" on a node with a left pair.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2027-01-01: fixed: `bare` strips the worn, left-here and can-act-here clauses; the A9b test checks the rendered label

### [ ] [content] measured drift: 1 cell moved, 3393b82fd to 121dc1fcf
- issue: #2567
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run of 2026-12-30 moved these past the thresholds (`docs/reports/measured/history.jsonl`, `latest.md`):
  | fight | deck | spread | metric | before | after |
  |---|---|---|---|---|---|
  | bw-k2/saint-beneath | merciful | body-mind | winRate | 44% | 33% |
- commits: in `3393b82fd..121dc1fcf`, these touched `axiomancer-mechanics/src/`:
  - c901a0399 docs: the card balance measured, and the Chapter 2 to 4 table rerun with it
  - a7aa1040a feat: Chapter 1 card balance, ten cards' numbers (proposal for T)
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits above and add what it finds here, nothing more.

### [x] [process] `2026-12-30-card-balance.md:80`: Says Searing Mend RADIANCE 3 and 7 are pinned by the test "prints the numbers T chose to ship", but… (PR #2562 review, 2026-12-30)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2562 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2562#issuecomment-8221055517). `docs/reports/sim/2026-12-30-card-balance.md:80`: [control] Says Searing Mend RADIANCE 3 and 7 are pinned by the test "prints the numbers T chose to ship", but the PR rewrote that test (`merciful.engine.test.ts:146`) to expect 2 and 4; the claim is now false.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-31: already fixed on main: the report line now says the test expects 2 and 4 (commit 5479f60fe)

### [x] [tests] `night-visit.NV1f.test.tsx:124`: A11 promises a chip for each change, but the test asserts only the VITAE chip and the remove-card… (PR #2557 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2557 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2557#issuecomment-8222001138). `axiomancer-mobile/state/e2e/night-visit.NV1f.test.tsx:124`: [tests] A11 promises a chip for each change, but the test asserts only the VITAE chip and the remove-card pick. The die, sale, buy, decline and upgrade-bead branches of `VisitPanel.tsx` are exercised by no test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2027-01-01: fixed: NV1f tests press the die, buy, decline, short-purse and upgrade-bead picks on the screen

### [ ] [tests] `PR body:A12`: The ticked line names the 375-wide fit (a Chromium check, not a test), back-button blocking… (PR #2557 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2557 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2557#issuecomment-8222001138). `PR body:A12`: [tests] The ticked line names the 375-wide fit (a Chromium check, not a test), back-button blocking (asserted only as `selectHasAnyActiveSession` being true, with no hardware-back press) and screen-reader labels (only the three answer labels are checked). The remove-card, die, buy, decline and continue labels are unchecked.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-31: looked at and left open: needs a Chromium check and a hardware-back press that no jest test can show

### [ ] [tests] `verify:visual`: `exploration-errand` and `exploration-boss-door` snapshots differ between captures of one tree (348.8 build, 2026-12-30)
- category: tests
- impact: 6
- ease: 5
- detail: seen on `main` (73f4d773b, 2f3ee2095, 3c8da1dc4) and on branches from 07:14 UTC 2026-12-30, before the boots map marks. Local repro at 8bb0c63de with `SMOKE_ONLY=exploration-errand,exploration-boss-door SMOKE_RUNS=6`: errand runs 5-6 differ from 1-4 in 1308 px, only the rims and glyphs of the map node markers; boss-door did not reproduce. Cause not proven (guess: Chromium antialiasing of the counter-scaled node layers, `ExplorationNode.tsx` `counterScale`).
- next: `/iterate`: hold or bypass the node counter-scale under smoke, then run `SMOKE_RUNS=10`.
- note 2026-12-31: looked at and left open: needs a browser and SMOKE_RUNS captures to prove the cause

### [x] [process] `run-boots.ts:53`: `holdBoots` puts the run's pair back when a visitor hands over another, but the bots still pay for… (PR #2560 review, 2026-12-30)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2560 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2560#issuecomment-8222014511). `axiomancer-mobile/sim/run-boots.ts:53`: [control] `holdBoots` puts the run's pair back when a visitor hands over another, but the bots still pay for the handed pair (`buys` is true for boots sales; `results-boots.ts` debits in the same write), so `--boots` rows spend shillings on a pair taken off at once and the report's "Shillings at end" columns carry that cost undisclosed.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2027-01-01: fixed: holdBoots refunds the shillings a boots sale took; run-boots.test.ts pins it

### [ ] [tests] `sim-run.mjs:64`: The new flags `--no-visitors`, `--always-sleep`, `--walked-is-done`, `--boots` and their `tuningOf`… (PR #2560 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2560 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2560#issuecomment-8222014511). `scripts/sim-run.mjs:64`: [tests][a1:logic][a1:seams] The new flags `--no-visitors`, `--always-sleep`, `--walked-is-done`, `--boots` and their `tuningOf` mapping have no case in `scripts/sim-run.test.mjs` (unchanged, 25 passing cases cover only the old flags); `--boots` takes any string unchecked here.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [debt] `boots.ts:70`: `laid` is now true for quiet, gambler and lamplighter, but `docs/game-model.md` (~871, ~900) still… (PR #2560 review, 2026-12-30)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2560 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2560#issuecomment-8222014511). `axiomancer-mechanics/src/World/boots.ts:70`: [a3:seams] `laid` is now true for quiet, gambler and lamplighter, but `docs/game-model.md` (~871, ~900) still says no pair is `laid` and the Quiet Boots are read by no rule; the page was not updated.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-30: fixed: the boots section of `docs/game-model.md` now says all nine pairs are laid and that the Quiet Boots stop night visitors (`rollRestVisit`).

### [x] [tests] `PR body:A13`: The line promises "a dated report gives the numbers", but `run-visit.test.ts` never reads… (PR #2560 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2560 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2560#issuecomment-8222014511). `PR body:A13`: [tests] The line promises "a dated report gives the numbers", but `run-visit.test.ts` never reads `2026-12-30-night-visitors.md`; it proves only that runs end and visits are logged.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-31: fixed: run-visit.test.ts now reads the dated night-visitors report and checks its sections, columns and row counts

### [x] [tests] `PR body:A14`: `run-boots.test.ts` proves the pair is worn at the end of each run; nothing checks the dated boots… (PR #2560 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2560 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2560#issuecomment-8222014511). `PR body:A14`: [tests] `run-boots.test.ts` proves the pair is worn at the end of each run; nothing checks the dated boots report or its "runs in each pair beside runs in none" columns.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-31: fixed: run-boots.test.ts now reads the dated boots report and checks the runs-in-each-pair columns and rows

### [x] [process] `game-model.md:870`: The boots section still says "None is `laid` yet" (870) and "The Quiet Boots' benefit and price are… (PR #2558 review, 2026-12-30)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2558 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2558#issuecomment-8221510618). `docs/game-model.md:870`: [control] The boots section still says "None is `laid` yet" (870) and "The Quiet Boots' benefit and price are read by no rule yet" (900), but this PR lays the Quiet, Gambler's and Lamplighter's pairs and `rollRestVisit` now reads `isWearingBoots(host, 'quiet')`. The page says the code wins.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-30: fixed: the boots section of `docs/game-model.md` now says all nine pairs are laid and that the Quiet Boots stop night visitors (`rollRestVisit`).

### [x] [tests] `night-visit.NV1f.test.tsx:254`: The sale UI is never exercised: no mobile test calls `pickInVisit` or presses a buy or decline… (PR #2558 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2558 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2558#issuecomment-8221510618). `axiomancer-mobile/state/e2e/night-visit.NV1f.test.tsx:254`: [tests] The sale UI is never exercised: no mobile test calls `pickInVisit` or presses a buy or decline control, so a wrong price label or an unwired BUY button would pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2027-01-01: fixed: NV1f tests press BUY and NOT TODAY and check the price label

### [x] [tests] `boots-quiet.engine.test.ts:36`: A19 says a quiet rest heals, but the test only checks `rolled.state` is unchanged; no assertion… (PR #2558 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2558 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2558#issuecomment-8221510618). `axiomancer-mechanics/src/World/e2e/boots-quiet.engine.test.ts:36`: [tests] A19 says a quiet rest heals, but the test only checks `rolled.state` is unchanged; no assertion that HP rose.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2027-01-01: not reproduced as written: `rollRestVisit` never heals (the host settles the night), so no HP assertion belongs there; the test now pins the visit as null and no night counted (boots-quiet.engine.test.ts).

### [x] [tests] `boots-map.BT1e.test.tsx:113`: The test pins the saved `boots.used` and `pendingArrival` but not that `walkPastAction` logs the… (PR #2558 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2558 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2558#issuecomment-8221510618). `axiomancer-mobile/state/e2e/boots-map.BT1e.test.tsx:113`: [tests] The test pins the saved `boots.used` and `pendingArrival` but not that `walkPastAction` logs the node; removing the log call would not fail it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2027-01-01: fixed: the walk-past test spies on runLogPoster.event for the node-resolved flee row

### [ ] [debt] `combat-encounter.engine.ts:1372`: Shepherd's Boots hide the `holding` line, but the "Unbroken" chip note in `effects` still prints… (PR #2556 review, 2026-12-30)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2556 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2556#issuecomment-8219226341). `axiomancer-mobile/state/presenters/combat-encounter.engine.ts:1372`: [a4:seams] Shepherd's Boots hide the `holding` line, but the "Unbroken" chip note in `effects` still prints what the GUARD pays (e.g. "SHOCK 1 if GUARD holds"); the new test pins `unread.effects` equal to `read.effects`. The spec says counters and statuses still show, so this may be intended.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2027-01-01: looked at and left open: spec 347 line 51 says counters and statuses still show, so the chip note may be intended; T to say

### [x] [tests] `PR body:A12`: The ticked A12 line names only `chapelStoop.test.tsx`. (PR #2556 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2556 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2556#issuecomment-8219226341). `PR body:A12`: [tests] The ticked A12 line names only `chapelStoop.test.tsx`. The defeat-line half is tested only at selector level (`selectDefeatVM(...).bootsLine`); nothing renders `defeat-boots-line` or checks `CombatEncounterPanel` passes `boots`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-31: fixed: DefeatScreen.test.tsx and CombatEncounterPanel.boots-line.test.tsx render defeat-boots-line from the panel

### [x] [tests] `BootsFind.test.tsx:36`: `BootsFind` is only mounted alone; its placement on the rest, cache and map screens and the… (PR #2556 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2556 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2556#issuecomment-8219226341). `axiomancer-mobile/components/exploration/__tests__/BootsFind.test.tsx:36`: [tests] `BootsFind` is only mounted alone; its placement on the rest, cache and map screens and the hidden-while-an-option-is-open guard have no test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2027-01-01: fixed: state/e2e/boots-find-placement.test.tsx mounts the rest, cache and map screens

### [x] [finding] `smoke-routes-for.mjs:66`: The new rule names only UpgradeSign, upgrade-sign and useUpgradeClock, but `CombatCardFace` (which… (PR #2540 review, 2026-12-30)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2540 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2540#issuecomment-8213413203). `axiomancer-mobile/scripts/lib/smoke-routes-for.mjs:66`: [a2:logic][a2:seams][control] The new rule names only UpgradeSign, upgrade-sign and useUpgradeClock, but `CombatCardFace` (which draws the gold corners and the foil) lives in `CombatBoard.tsx`, which falls to the COMBAT-only rule; a local run after a CombatBoard-only edit skips `rest-upgrade` and `rest-upgrade-foil`. CI runs every route.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2027-01-01: fixed: CombatBoard and CombatCardFace route to combat plus the two rest-upgrade routes

### [ ] [finding] `RestVisit` lines and stale `line`: four LOWs from the night visitors (PR #2553 review, 2026-12-30)
- category: finding
- impact: 3
- ease: 6
- detail: `restvisit.engine.ts`: a second result's `line` is copied even when that second also cannot run, so a line can show with no chip. `restvisit.content.ts`: Door-Taker `swings` says something breaks but its -5 shillings fallback has no `line`; Door-Taker `props` second line replaces the outcome line for a THORNS result that still applied; Offering-Bearer `gives-up` says the lord marks her short while VULNERABLE lands on the player. Line edits are game writing, so T merges them.
- next: `/iterate`: fix the engine's copy; offer the three line edits in a content PR.
- note 2026-12-31: looked at and left open: three of the four edits are game writing that T merges

### [ ] [loop-call] Night visitors: second results the spec does not name, chosen by the build (348.5, 2026-12-30)
- category: loop-call
- impact: 2
- ease: 8
- detail: When a result cannot happen: lose a card pays 10 shillings; remove or upgrade a card gains 10; Door-Taker's remove loses 5, hone gains 5, random upgrade gives THORNS 2; a curse moves to the other die; equipment gains 2 (Pedlar) or 4 (Lookout). The full table is in PR #2553.
- next: T: keep or change.
- note 2027-01-02: looked at and left open: a loop-call waiting on T's keep-or-change; the build cannot settle it.

### [x] [finding] `restvisit.content.ts:43`: Camp CONTINUE RESTING answers (also :67, :91) are two evenly rolled outcomes with an empty invented… (PR #2553 review, 2026-12-30)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2553 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2553#issuecomment-8217042295). `axiomancer-mechanics/src/World/RestVisit/restvisit.content.ts:43`: [a1:logic][control] Camp CONTINUE RESTING answers (also :67, :91) are two evenly rolled outcomes with an empty invented partner, stacked on the engine's own `campRestShare` gate: the visitor's own result lands about 25% of nights, not the spec's 50%, and when the gate fails `outcomeId` still names the outcome whose line narrates a result that never ran.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-30: fixed: c8b2af365 (348.5 follow-up, carried by 348.6).

### [x] [tests] `restvisit.chapter1.test.ts:104`: The engine's copy of `second.line` to `AnsweredVisit.line` has no test; removing it leaves every… (PR #2553 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2553 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2553#issuecomment-8217042295). `axiomancer-mechanics/src/World/RestVisit/e2e/restvisit.chapter1.test.ts:104`: [tests] The engine's copy of `second.line` to `AnsweredVisit.line` has no test; removing it leaves every test green.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-30: fixed: c8b2af365 (348.5 follow-up, carried by 348.6).

### [x] [tests] `restvisit.chapter1.test.ts:86`: Acceptance A17 is ticked but the named test runs no seeds; it only checks the two outcomes differ… (PR #2553 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2553 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2553#issuecomment-8217042295). `axiomancer-mechanics/src/World/RestVisit/e2e/restvisit.chapter1.test.ts:86`: [tests] Acceptance A17 is ticked but the named test runs no seeds; it only checks the two outcomes differ in the data.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-30: fixed: c8b2af365 (348.5 follow-up, carried by 348.6).

### [x] [finding] `CombatEncounterPanel.tsx:1042`: The walk-past ask sits in the full-screen backdrop with no width cap; `BootsAskPanel` is… (PR #2551 review, 2026-12-30)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2551 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2551#issuecomment-8216708546). `axiomancer-mobile/components/combat/encounter/CombatEncounterPanel.tsx:1042`: [a6] The walk-past ask sits in the full-screen backdrop with no width cap; `BootsAskPanel` is `alignSelf: 'stretch'`, so at 1280 it spans about 1220px.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2027-01-01: fixed: the walk-past ask is capped at maxWidth 380 (combat-walk-ask)

### [x] [tests] `boots-map.BT1e.test.tsx:98`: The walk-past test calls the action directly and never renders the combat panel, so the new ask… (PR #2551 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2551 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2551#issuecomment-8216708546). `axiomancer-mobile/state/e2e/boots-map.BT1e.test.tsx:98`: [tests] The walk-past test calls the action directly and never renders the combat panel, so the new ask, button and `walkAsking` state are untested; the hazard boards are covered only through `claimHazardPuzzleOutcome`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2027-01-01: fixed: CombatEncounterPanel.walk-past.test.tsx renders the panel and its ask

### [ ] [tests] `PR body:A11`: A11 ("asks first ... (PR #2551 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2551 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2551#issuecomment-8216708546). `PR body:A11`: [tests] A11 ("asks first ... on both boards") names a test that never renders `app/hazard/index.tsx` or `HazardPuzzleNodeBoard`, so a board that skips the ask or passes `spare` the wrong way would pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [process] `store-actions.ts:174`: The claim guard blocks only an unanswered visit, but `closeRestVisit` also keeps a visit open while… (PR #2548 review, 2026-12-30)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2548 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2548#issuecomment-8216174288). `axiomancer-mobile/state/rest/store-actions.ts:174`: [control] The claim guard blocks only an unanswered visit, but `closeRestVisit` also keeps a visit open while asks are waiting; an answered visit with a pending ask is claimed, stays open, and the owed `visitors.fight` is never staged (dormant until 348.5/348.6).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-30: fixed: the claim refuses a visit with a pending ask (348.4's review fix, carried by 348.6).

### [x] [finding] `CombatEncounterPanel.tsx:476`: The mount effect empties `player.nextFight` and `onEnter` saves it, so a reload mid-fight or a… (PR #2548 review, 2026-12-30)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2548 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2548#issuecomment-8216174288). `axiomancer-mobile/components/combat/encounter/CombatEncounterPanel.tsx:476`: [a5:logic][a5:seams][control] The mount effect empties `player.nextFight` and `onEnter` saves it, so a reload mid-fight or a WITHDRAW at the reveal loses the waiting effects without a fight consuming them.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-30: fixed: `END_COMBAT` empties `nextFight` on a win or a loss; the panel no longer does (348.4's review fix).

### [x] [process] `run-fight.ts:143`: The headless driver never empties `Character.nextFight` (only the panel effect does), so a… (PR #2548 review, 2026-12-30)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2548 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2548#issuecomment-8216174288). `axiomancer-mobile/sim/run-fight.ts:143`: [control] The headless driver never empties `Character.nextFight` (only the panel effect does), so a `next-fight` result would re-lay on every later sim fight (dormant while no content emits one).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-30: fixed: `END_COMBAT` empties `nextFight`, and the driver settles through it (348.4's review fix).

### [ ] [bug] `village/store-actions.ts`: a camp offers again a card bought at the village or an earlier camp (PR #2547 review, 2026-12-30)
- category: bug
- impact: 3
- ease: 6
- detail: LOW from the `pass` verdict on #2547 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2547#issuecomment-8215441757). Each camp starts a fresh `rest.campVisit`, as each entry to a village does; `sold this visit` holds only within one visit.
- next: decide whether "sold" should last the run for the Carrier's Boots; if so keep the bought ids on `lastVillage`.
- note 2027-01-02: looked at and left open: whether `sold` lasts the run for the Carrier's Boots is a design call for T, not a defect to fix.

### [x] [bug] `game.migrate.ts`: `lastVillage` keeps card and piece ids the library no longer holds (PR #2547 review, 2026-12-30)
- category: bug
- impact: 3
- ease: 7
- detail: LOW from the `pass` verdict on #2547 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2547#issuecomment-8215441757). `dropUnknownCardIds` does not prune the saved counters, so a retired id would still be offered at a camp.
- next: prune `lastVillage.cardShop.cardIds` and `equipmentShop.pieceIds` on load, with a test.

### [ ] [tests] Boots buttons are driven through actions, not pressed (PR #2547 review, 2026-12-30)
- category: tests
- impact: 3
- ease: 7
- detail: LOW from the `pass` verdict on #2547 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2547#issuecomment-8215441757). No test renders or presses the Gambler's `combat-reward-rethrow` button, or presses the Patron's TAKE BOTH button.
- next: one mounted press for each, in `state/e2e/`.

### [ ] [loop-call] The boots map's calls (347.5, PR #2551, 2026-12-30)
- category: process
- impact: 3
- ease: 8
- detail: taken without T: the Patron's priced TAKE BOTH button on the cache screen counts as the ask, with no second confirm (A11); only pairs left standing are marked, never an unfound one; a stop glows even when no road reaches it; the dev puzzle board and the run driver still spare with the Pass Boots unasked; `TAKE THE COST`, `WALK PAST` and the panel's heads are working copy.
- next: stands until T says otherwise.
- note 2027-01-02: looked at and left open: a loop-call standing until T says otherwise.

### [ ] [loop-call] Gambler's, Lamplighter's and Carrier's calls (347.9, PR #2547, 2026-12-30)
- category: process
- impact: 3
- ease: 8
- detail: taken without T: the thrown cards never come back in the new offer; the Lamplighter's halving is in `resolveLootCache`, so CLI and sims pay it too; a camp's purchases are not saved across a reload; the terminal client has no camp counter; `THROW THEM BACK`, `Holds:` and the camp `SHOP` line are working copy.
- next: stands until T says otherwise.
- note 2027-01-02: looked at and left open: a loop-call standing until T says otherwise.

### [x] [process] `store.ts:435`: The Warden's wage forfeit zeroes `shillings`, but a spared win still pays `rollSpareReward(...… (PR #2547 review, 2026-12-30)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2547 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2547#issuecomment-8215441757). `axiomancer-mechanics/src/Game/store.ts:435`: [control] The Warden's wage forfeit zeroes `shillings`, but a spared win still pays `rollSpareReward(..., encounterWage(encounter))` (line 464), so the forfeit does not reach the spare shillings result the PR says it covers.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [debt] `combat-encounter.engine.ts:1371`: `unread` blanks the intent VM, but `holding` (`holdingLine(unbroken)`) and `armedChips` are not… (PR #2547 review, 2026-12-30)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2547 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2547#issuecomment-8215441757). `axiomancer-mobile/state/presenters/combat-encounter.engine.ts:1371`: [a5:seams] `unread` blanks the intent VM, but `holding` (`holdingLine(unbroken)`) and `armedChips` are not gated, so Shepherd's Boots can still name the foe's armed move on an UNKNOWN sign.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `RewardsOverlay.test.tsx:82`: could-not-fail: the only change is a `sparedNote: null` fixture field; nothing renders the Pass… (PR #2547 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2547 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2547#issuecomment-8215441757). `axiomancer-mobile/components/hazard/__tests__/RewardsOverlay.test.tsx:82`: [tests] could-not-fail: the only change is a `sparedNote: null` fixture field; nothing renders the Pass Boots spared note in the overlay.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `restvisit.engine.test.ts:198`: The "older saves load" half of A4 is trivial: it only checks that save() omits an absent field and… (PR #2542 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2542 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2542#issuecomment-8214702689). `axiomancer-mechanics/src/World/RestVisit/e2e/restvisit.engine.test.ts:198`: [tests] The "older saves load" half of A4 is trivial: it only checks that save() omits an absent field and passes on the merge base.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2027-01-01: already fixed: bb39da58f pins the save-and-load roll, the pre-visitors save and the run-over clear (run-end.engine.test.ts, restvisit.engine.test.ts)

### [x] [tests] `restvisit.engine.test.ts:190`: "The roll does not change on a reload" rolls the same cloned host twice; it never saves, loads and… (PR #2542 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2542 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2542#issuecomment-8214702689). `axiomancer-mechanics/src/World/RestVisit/e2e/restvisit.engine.test.ts:190`: [tests] "The roll does not change on a reload" rolls the same cloned host twice; it never saves, loads and re-rolls.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2027-01-01: already fixed: bb39da58f pins the save-and-load roll, the pre-visitors save and the run-over clear (run-end.engine.test.ts, restvisit.engine.test.ts)

### [x] [tests] `death.ts:79`: The run-over clear of `visitors` is covered by no test; only the keepCharacter reset path is. (PR #2542 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2542 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2542#issuecomment-8214702689). `axiomancer-mechanics/src/Game/death.ts:79`: [tests] The run-over clear of `visitors` is covered by no test; only the keepCharacter reset path is.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2027-01-01: already fixed: bb39da58f pins the save-and-load roll, the pre-visitors save and the run-over clear (run-end.engine.test.ts, restvisit.engine.test.ts)

### [x] [bug] `restvisit.results.ts:18`: the doc says an `ask` step keeps state, but the type has none (PR #2542 review, 2026-12-30)
- category: bug
- impact: 3
- ease: 7
- detail: LOW from the `pass` verdict on #2542. The comment says an `ask` step's `state` carries what was already applied; the `ask` variant has no `state` field and `runResults` keeps none, so a handler that applies and then asks loses the change.
- next: check what 348.2 and 348.4 did, then either add `state?: S` to the `ask` step and apply it, or correct the comment.
- closed 2026-12-31: already fixed: 71ad211c7 reworded the comment (an `ask` step applies nothing) and the `ask` variant keeps no `state`

### [x] [bug] `restvisit.roll.ts`: an open visit is returned even for another node or a removed visitor (PR #2542 review, 2026-12-30)
- category: bug
- impact: 3
- ease: 7
- detail: LOW from the `pass` verdict on #2542. `rollRestVisit` returns `visitors.open` as it is; `openRestVisit` cannot open one whose visitor left the roster, so a host that trusts the roll shows nothing.
- next: when 348.6 wires the rest screen, close a visit that cannot be opened before rolling.
- closed 2026-12-30: fixed: the rest and village actions close a visit that cannot be opened before they roll (348.6).

### [x] [bug] `restvisit.engine.ts`: a village night can leave shillings negative (PR #2542 review, 2026-12-30)
- category: bug
- impact: 3
- ease: 7
- detail: LOW from the `pass` verdict on #2542. `answerRestVisit` takes `visit.price` with no floor at 0; it relies on the host having checked the purse before `rollRestVisit`.
- next: in 348.7, check `villageRestQuote` before the roll, or floor the currency in the engine.
- closed 2026-12-30: fixed: the village refuses a short purse before it rolls, with a test (348.7).

### [ ] [tests] `CombatBoard.discard-pick.test.tsx:319`: `besideCard` is tested directly, but nothing renders CombatBoard to check the call that feeds it… (PR #2546 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2546 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2546#issuecomment-8214547805). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.discard-pick.test.tsx:319`: [tests] `besideCard` is tested directly, but nothing renders CombatBoard to check the call that feeds it into `DiscardPrompt`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [debt] state fixtures carry no boots, so no deep link shows a screen in a pair (347.3 residue, 2026-12-30)
- category: debt
- impact: 4
- ease: 6
- detail: `StateFixture` has no `boots` field. Checking the cache fee and the hazard ledger in the browser took a temporary source edit to the fixture boot.
- next: `/iterate`: add an optional `boots` (the `BootsState` shape) to the fixture, validated and applied by the builder.
- closed 2027-01-02: fixed: `StateFixture.boots` (the `BootsState` shape) is validated and applied by the builder, with a test in `state-fixture.engine.test.ts`.

### [x] [debt] `DiscardPicker.tsx:45`: `minWidth: 0` drops the 116 floor and `side.width` is never clamped in CombatBoard, so a staged… (PR #2537 review, 2026-12-30)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2537 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2537#issuecomment-8213661215). `axiomancer-mobile/components/combat/encounter/DiscardPicker.tsx:45`: [a3:seams][control] `minWidth: 0` drops the 116 floor and `side.width` is never clamped in CombatBoard, so a staged card near the left edge gives a zero or negative width and "Take it back" is clipped or unreachable except by hardware back.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-30: closed 2026-12-30: fixed: the button now takes the wider of the two gaps beside the card (`besideCard`), so a card at either edge leaves it room.

### [x] [bug] `game.cli.ts:791`: the CLI load keeps the session's boots when the save has none (PR #2541 review, 2026-12-30)
- category: bug
- impact: 2
- ease: 5
- detail: LOW from the `pass` verdict on #2541. `loadTab`'s `setState` clears `owedCardReward` and `unpaidAnvil` but not `boots`, so loading a boots-free save over a session wearing a pair keeps the pair. CLI only; mobile hydrate clears it.
- next: `/iterate`: add `boots` to that `setState`, with a test.
- closed 2026-12-31: fixed: `loadTab`'s `setState` now sets `boots` from the save; `game.cli.save-load.engine.test.ts` fails without it

### [ ] [tests] `boots.engine.test.ts:129`: A3 is ticked `[x]` for "no drop, lane set or satchel pane", but the test only checks the nine pair… (PR #2541 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2541 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2541#issuecomment-8213527780). `axiomancer-mechanics/src/World/e2e/boots.engine.test.ts:129`: [tests] A3 is ticked `[x]` for "no drop, lane set or satchel pane", but the test only checks the nine pair names are absent from the equipment, relic and consumable libraries.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `menu-store-actions.engine.test.ts:56`: A2 "save and load" on mobile is covered only in the negative direction. (PR #2541 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2541 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2541#issuecomment-8213527780). `axiomancer-mobile/state/e2e/menu-store-actions.engine.test.ts:56`: [tests] A2 "save and load" on mobile is covered only in the negative direction. No test hydrates a save that has boots, so `boots: next.boots` could become `boots: undefined` and still pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `mutation-pr.test.mjs:183`: The new test stubs `sizeOf`; `scopeOf` in `mutation-pr.mjs` (the `git cat-file -s` call, the path… (PR #2539 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2539 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2539#issuecomment-8212616784). `scripts/eval/mutation-pr.test.mjs:183`: [tests] The new test stubs `sizeOf`; `scopeOf` in `mutation-pr.mjs` (the `git cat-file -s` call, the path join, the call into `splitHeavy`) has no test, so a wrong path or size would pass every test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-30: closed 2026-12-30: fixed: a test runs the real `scope` command on a scratch repository, where one file is heavy only at the head commit.

### [x] [process] `keywords.ts:119`: BOON reads "triggers your weapon", but the board plaque appends `specialFaceText` ("No weapon… (PR #2533 review, 2026-12-30)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2533 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2533#issuecomment-8210635530). `axiomancer-mobile/state/combat/keywords.ts:119`: [control] BOON reads "triggers your weapon", but the board plaque appends `specialFaceText` ("No weapon special worn: this face only powers its card.") when no special is worn, so the two lines contradict. BOON is not in the PR's listed wording rows and has no engine proof.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-30: BOON now reads "triggers your weapon special, if you wear one" (definitions.engine.test.ts, BOON).

### [x] [process] `keywords.ts:104`: MERCY reads "Set a timer for 3 turns" for every MERCY; `addMercy` starts the clock only when it is… (PR #2533 review, 2026-12-30)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2533 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2533#issuecomment-8210635530). `axiomancer-mobile/state/combat/keywords.ts:104`: [control] MERCY reads "Set a timer for 3 turns" for every MERCY; `addMercy` starts the clock only when it is 0 (combat.mercy.ts:51), so a later MERCY adds to the total and does not reset it. Not in the PR's listed rows.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-30: MERCY now reads "The first MERCY sets a timer for 3 turns" (definitions.engine.test.ts, MERCY).

### [x] [process] `keywords.ts:107`: SCOUR reads "Remove statuses from yourself" but the glossary shows it on the foe's chip and slip… (PR #2533 review, 2026-12-30)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2533 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2533#issuecomment-8210635530). `axiomancer-mobile/state/combat/keywords.ts:107`: [control] SCOUR reads "Remove statuses from yourself" but the glossary shows it on the foe's chip and slip, where "yourself" reads as the player. Same side confusion as the listed foe GUARD row; the listed SCOUR row covers only BLIZZARD and MERCY staying.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-30: SCOUR now reads "from the user", not "from yourself" (definitions.engine.test.ts, SCOUR).

### [x] [tests] `definitions.engine.test.ts:1`: `parent-tests` reports could-not-fail: the file passes on the base because the PR changes no engine… (PR #2533 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2533 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2533#issuecomment-8210635530). `axiomancer-mechanics/src/Combat/e2e/definitions.engine.test.ts:1`: [tests] `parent-tests` reports could-not-fail: the file passes on the base because the PR changes no engine code. It is a pinning file and says so in its header, and it is the only evidence for the PR body's "Proven by" and "Proven untrue" lines.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-30: not reproduced: the file carries its `guard-test:` line on `main`, so `parent-tests` lists it as a guard and does not fail it.

### [ ] [content] The Elementalist signet deck clears less than the plain Elementalist row after VN2 (346.14, 2026-12-30)
- category: content
- impact: 3
- ease: 4
- detail: `docs/reports/sim/2026-12-30-vn2-after.md`, 300 runs, seeds 1-300, at e64fdadb6: with `relic-elementalist-signet` 209/300 clears, without it 218/300; before VN2, 220 against 162. The signet deck holds about 17 Elementalist cards, the plain one under one. Bot valuations changed in the same range, so rules and bot are not separated.
- next: T's call on whether the lane needs tuning; nothing for `/iterate` to change.

### [ ] [finding] Six definitions are untrue of the engine, so A16 is not met (spec 346, 2026-12-30)
- category: design
- impact: 6
- ease: 4
- detail: Each is pinned by an `UNTRUE:` test in `axiomancer-mechanics/src/Combat/e2e/definitions.engine.test.ts`. PIP: lane cards ignore pips. SCOUR: never removes the foe's BLIZZARD or MERCY. FROZEN: a grey card's DEAL neither doubles nor spends it. BLIZZARD: no drop the round it is laid. VULNERABLE: on you it caps at 30%. UNBROKEN: pays at the start of your next turn. Also: the CURSE glossary entry says "until played", and a Barnacle can be discarded; Rummage skips Curses and its line does not say so.
- next: T rules per word: change the word or change the rule. The words are T's; do not edit them without T.
- words proposed (2026-12-30) in PR #2543. T ruled (2027-01-01, PR #2543): BLIZZARD, BOON, MERCY, CURSE, foe GUARD and Rummage take the new words. UNBROKEN and VULNERABLE keep their words, still untrue. PIP keeps its words: the mechanic is to be removed. SCOUR reads "Remove statuses from the caster equal to SCOUR." and FROZEN keeps "the next DEAL": the engine is to change so SCOUR removes any status and a grey card's DEAL doubles and spends FROZEN. The three engine changes are plotted (SCOUR, FROZEN, PIP removal); until they ship, each stays pinned by an `UNTRUE:` test.

### [x] [debt] `OptionRow.tsx:141`: `flexGrow: 1` stretches every kit segment to fill its line and the settings body has no `maxWidth`… (PR #2529 review, 2026-12-30)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2529 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2529#issuecomment-8209109527). `axiomancer-mobile/components/menu/OptionRow.tsx:141`: [a1:seams][tests] `flexGrow: 1` stretches every kit segment to fill its line and the settings body has no `maxWidth`, so at 1280 the chips become very wide (the 390 baseline cannot show it); also no test pins the new constants or the one-row fit at 375, and the visual smoke is report-only
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-30: fixed: a line of kit segments grows to 420 wide at most, and `menuKit.test.tsx` pins that and the one-line fit of the four TEXT SIZE choices at 375 by the font's own letter widths.

### [x] [tests] `shock-unbroken.engine.test.ts:343`: REFLECT now soaks against foe GUARD with no test; only THORNS is covered (PR #2501 review, 2026-12-30)
- category: tests
- impact: 3
- ease: 8
- detail: `spikesAnswerStrike` in `combat.engine.ts` routes THORNS and REFLECT answers through `soakDealWithWard`. Mutants at `combat.engine.ts:1510-1513` survive. Same file area: the stale comment at `iron/play-rules.ts:95` still says WARD and that VULNERABLE's part passes GUARD.
- next: add a REFLECT-against-GUARD case that asserts the VITAE lost; rewrite the comment to the one GUARD rule.
- closed 2026-12-30: fixed: REFLECT against foe GUARD (covered, part covered, none) asserts the VITAE lost and the GUARD left; taking the soak out turns it red. The stale comment in `iron/play-rules.ts` states the one GUARD rule.

### [x] [finding] `combat-encounter.engine.ts:2292`: The foe's GUARD chip now reads the player's Guard gloss ("Fades at the start of your next turn")… (PR #2501 review, 2026-12-30)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2501 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2501#issuecomment-8206093102). `axiomancer-mobile/state/presenters/combat-encounter.engine.ts:2292`: [a5:logic][a5:seams] The foe's GUARD chip now reads the player's Guard gloss ("Fades at the start of your next turn"), but the foe's ward clears at the foe's turn start; the old foe gloss on what gets past it is lost.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-30: the foe's GUARD chip and popup read "Fades at the start of the foe's next turn"; nothing gets past a GUARD under the one rule (enemy-words-board.engine.test.ts).

### [x] [debt] `keywords.ts:85`: The shared Guard gloss misstates the owner for foe GUARD surfaces (chip and move-line keyword… (PR #2501 review, 2026-12-30)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2501 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2501#issuecomment-8206093102). `axiomancer-mobile/state/combat/keywords.ts:85`: [a3:seams][a3:logic][control] The shared Guard gloss misstates the owner for foe GUARD surfaces (chip and move-line keyword popups); same defect as the chip row above, read from the gloss side.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-30: same fix as the chip row: foe surfaces use FOE_GUARD_GLOSS. The intent slip names GUARD and opens no definition.

### [x] [finding] `intent-slip.engine.ts:48`: `moveWordsOf` matches any all-caps word in move text against `ENEMY_KEYWORDS`; with `guard`/`heal`… (PR #2501 review, 2026-12-30)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2501 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2501#issuecomment-8206093102). `axiomancer-mobile/state/presenters/intent-slip.engine.ts:48`: [a3:logic] `moveWordsOf` matches any all-caps word in move text against `ENEMY_KEYWORDS`; with `guard`/`heal` now in the list, attack text that only says "your GUARD" gets a GUARD chip on the slip.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-30: fixed with 346.11: `moveWordsOf` skips a word the move text calls yours (intent-slip.engine.test.ts).

### [x] [tests] `enemy-words.engine.test.ts:201`: Only the free bottom-line DEAL is tested under GUARD+VULNERABLE; program DEAL, TETHER and the rider… (PR #2501 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2501 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2501#issuecomment-8206093102). `axiomancer-mechanics/src/Combat/e2e/enemy-words.engine.test.ts:201`: [tests] Only the free bottom-line DEAL is tested under GUARD+VULNERABLE; program DEAL, TETHER and the rider path changed too and are untested together.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-30: fixed: the program DEAL, the PAID DEAL line and a TETHER hit are each tested under GUARD and VULNERABLE together; taking the soak out of any one path turns its case red.

### [ ] [tests] `CombatCombatantPane.armed-chips.test.tsx:48`: The chipRow test reads the `maxWidth: '100%'` style off the row and never lays it out, so nothing… (PR #2526 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2526 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2526#issuecomment-8204947824). `axiomancer-mobile/components/combat/encounter/__tests__/CombatCombatantPane.armed-chips.test.tsx:48`: [tests] The chipRow test reads the `maxWidth: '100%'` style off the row and never lays it out, so nothing in the suite would catch the wrap regressing; the proof is the manual 375px browser run in the PR body.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-30: looked at and left open: Jest lays nothing out, so no test there can catch the wrap; it needs a browser check on a fight that arms about eleven chips, which no fixture does.

### [x] [tests] `CombatEncounterPanel.armed-tip.test.tsx:81`: parent-tests reports could-not-fail: both new cases already pass on the merge base, and the… (PR #2526 review, 2026-12-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2526 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2526#issuecomment-8204947824). `axiomancer-mobile/components/combat/encounter/__tests__/CombatEncounterPanel.armed-tip.test.tsx:81`: [tests] parent-tests reports could-not-fail: both new cases already pass on the merge base, and the pilgrim-sheet case asserts the output of a `jest.spyOn` mock of `armedChips`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-30: fixed: the pilgrim-sheet case now prints chips the presenter makes, and the file is marked as a guard test (#2526 closed the behaviour as already right).

### [ ] [balance] `chapter2-4-lords.engine.test.ts`: the Beaconward is out of the grey deck's band check until deck-building bots play Chapter 3 (PR #2501, 2026-12-29)
- category: balance
- impact: 5
- ease: 2
- detail: under the one GUARD rule the preset grey deck's win rate against him reads 20.4 / 20.8% at 6,000 fights (seeds 1 / 10001), from 26.1 / 26.5%; the band is 25-35%. T set the check aside; no number was retuned.
- next: once deck-building bots can play Chapter 3, tune the Beaconward from them and put him back in the band test. Not before.
- note 2026-12-31: looked at and left open: a balance tune that waits on deck-building bots playing Chapter 3 and on T

### [x] [ci] `mutation-pr`: the mobile leg times out in its first test run and scores nothing (#2494, #2514, 2026-12-29)
- category: ci
- impact: 4
- ease: 5
- detail: both runs ended mobile with `DryRunExecutor Initial test run timed out!` (#2494's first run failed on a test error instead). Mechanics scored on #2514. The job is report-only, so nothing turns red.
- next: `/iterate`: narrow the tests the dry run picks, or raise its timeout.
- note 2026-12-29: measured on #2514's diff (`860d03b4...e2fdf2dc`, 900 s budget): mechanics scored in 233 s (10 of 11 killed; the survivor is the `unexileRandom` mutant now covered). Mobile (131 lines, 4 files, `combat-encounter.engine.ts` among them) hit `Initial test run timed out` at 310 s, as on #2198. Left open with the `mutation-pr.mjs` row: it needs a budget or test-set choice.
- closed 2026-12-30: fixed with the `CombatBoard.tsx` row below: `splitHeavy` runs an app file over 100 KB on its own, after the rest, so its slow suites cost no other file its score.

### [ ] [finding] `combat.card-program.ts:1213`: `unexileRandom` now skips Curses, but Rummage's PAID text still reads "Return 1 random card from… (PR #2514 review, 2026-12-29)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2514 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2514#issuecomment-8188700941). `axiomancer-mechanics/src/Combat/combat.card-program.ts:1213`: [a3:logic][a3:seams] `unexileRandom` now skips Curses, but Rummage's PAID text still reads "Return 1 random card from EXILE to your deck". Printed and applied differ; the spec asks for no new card words, so T should confirm.
- open for T: whether the Rummage card text should say Curses stay in EXILE.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [content] measured drift: 2 cells moved, ea6dd7296 to c28187f77
- issue: #2513
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run of 2026-12-29 moved these past the thresholds (`docs/reports/measured/history.jsonl`, `latest.md`):
  | fight | deck | spread | metric | before | after |
  |---|---|---|---|---|---|
  | bw-k2/saint-beneath | defender | even | winRate | 66% | 80% |
  | bw-k2/saint-beneath | defender | body-mind | winRate | 67% | 78% |
- commits: in `ea6dd7296..c28187f77`, these touched `axiomancer-mechanics/src/`:
  - 1b135e5aa test(combat): hold every bot to handing the engine its discard (346.8)
  - 601753db4 fix(combat): a hand card's PAID line is sized by its real letters (346.8)
  - bb72f897d measured: the Chapter 2-4 search record under the new LEECH and SHOCK
  - 599caec1b rules: the lengthened next status covers BLIZZARD and STORM (346.4)
  - b9b15de5b rules: LEECH and SHOCK are one number that drops by 1 (346.4)
  - 5c43b26eb test: choosing a DISCARD, the refusals, the Barnacle's ways out and the bots
  - 855204122 feat: a play carries the cards chosen for its DISCARD, and a Barnacle can go
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits above and add what it finds here, nothing more.

### [x] [content] The SHOCK definition and two comments read looser than the engine (#2505 review LOWs, 2026-12-29)
- category: content
- impact: 3
- ease: 7
- detail: the glossary row in `axiomancer-mobile/state/combat/keywords.ts` is T's words, "SHOCK is decremented by 1 each turn"; the engine drops it only at the end of the opponent's turn, and on you only if you carried it into that turn. `combat.encounter.types.ts` still says SHOCK lasts "for 3 turns", and `Enemy/types.ts` says `lengthen-next-status` only lengthens turns, though it also adds to LEECH, SHOCK, BLIZZARD and STORM.
- next: [loop-call] the definition stays as T wrote it until T says otherwise (346's A16 asks that each be true of the engine); fix the two comments with the next change to those files.
- closed 2026-12-30: the two comments fixed (combat.encounter.types.ts SHOCK, Enemy/types.ts lengthen-next-status); the glossary row stays T's words, tracked by the A16 row.

### [x] [tests] `chapter2-4-lords.engine.test.ts:62`: `BAND_SLACK` (collier 0.01) loosens the grey-win-rate floor to fit a 600-fight sample; the PR body… (PR #2493 review, 2026-12-29)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2493 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2493#issuecomment-8181031384). `axiomancer-mechanics/src/CLI/chapter2-4-lords.engine.test.ts:62`: [tests] `BAND_SLACK` (collier 0.01) loosens the grey-win-rate floor to fit a 600-fight sample; the PR body puts the Collier near 21% at 6,000 fights, so the test no longer catches him under his band and passes on the parent. The accept-or-re-search call is already put to T in the PR body.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-30: not reproduced: `BAND_SLACK` is gone from `main` (34047c754); the Collier is held to the band with no slack.

### [ ] [finding] The small hand face cuts the PAID line of 18 lane cards at 375 wide (spec 346, 2026-12-29)
- category: ui
- impact: 7
- ease: 4
- detail: Web export of main `e549f221b` (after #2495), hand card, words mode: 35 of 246 faces (18 base, 17 upgraded) paint less text than the line holds. Before #2495 it was 77 of 244, the same before and after 346.2. Only Pinpricks(+) cut a SACRIFICE cost (the third "SACRIFICE 1", half shown); Hurl Your Fire(+) loses "STORM". Opened cards showed the whole line on the cards tried. `paid-line.fit.engine.test.ts` passed these faces.
- cards: Pinpricks, Raised Stakes, Crimson Pact, Not Yet, Feeding Mark, Returned Twofold, Shared Wound, Uneven Trade, Cracking Swing, Spiked Shell, Boil to Steam, Read the Elements, Pin with Lightning, Spit Fire, Hurl Your Fire, Bind the Three, Deep Well, Stay the Hand (base only, a semicolon)
- choice (T's design call): a taller ledger (more rows, less art), or smaller text still.
- next: after T picks, fix the face and replace the estimate with a check that fails on a face that really cuts.
- note 2026-12-31: looked at and left open: T picks the design (taller ledger or smaller text) and the fix needs a rendered check

### [ ] [content] Half-upgraded Blood Price misses the Creditor's band under the new LEECH (346.4, 2026-12-29)
- category: content
- impact: 3
- ease: 4
- detail: shipped setting, 6000 fights, seeds 1 and 10001. Plain went 26.6% and 26.6% to 21.5% and 21.0% (band: 25% or less); half-upgraded 53.4% and 53.6% to 48.9% and 48.7% (band: over 50%). No test holds the band strictly; no number changed.
- next: T's call, at 321.13, where T tunes the Creditor.
- note 2026-12-30: the five raised Blood Price cards move it the other way. The plain test deck beats him 44.7% and 45.3% (band: 25% or less), the half-upgraded one 68.3% and 67.2% (`docs/reports/chapter2-4-enemies.md`). The held setting's bound in its test went from 4.4 to 20.4 points. Preset decks, so no evidence for a retune.

### [x] [ci] `pr-resolve`'s agent merge can drop a PR's own hunks (#2493, #2495, #2501, 2026-12-29)
- category: ci
- impact: 8
- ease: 5
- next: After main moved, the `claude[bot]` merge of main into three open `loop:pr` branches dropped code: `discard-choice.engine.test.ts` failed on #2495, content-drift on #2501, and merge `2198bfac` on #2493 removed both sides of six conflicts (the INFERNO chip's span line stayed lost, with no failing test seen for it). The named tests only caught it after the push. Make `scripts/pr-resolve.mjs`'s resolve step check the merge before pushing: run the PR's own tests, and fail on a conflict hunk where neither side's lines survive.
- closed 2026-12-30: fixed: cause was `skills/fix-ci.md` §3.6 telling the agent to keep main's side; `finish` now refuses the push when a conflict's PR side is gone (`scripts/merge-losses.mjs`), or a marker or a one-side delete is left, and says why on the PR. The PR's own tests still run after the push, in its checks: run here, they could read the job's tokens. Replayed over 71 past bot merges it names the ones on #2493, #2495 and #2501.

### [x] [HIGH] [tests] `chapter2-4-lords.engine.test.ts:53`: 346.3 (foes use GUARD and HEAL) moves the region lords' grey win rates out of the 25% to 35% band: Collier reads 36.3% and 34.5%, Beaconward reads 22.5% and 21.3%, the grey deck wins at 0.0133 and 0.0367 over the band on the worst seed. Red `verify-mechanics` on PR #2501 (run 52478908986, head 1d1dd85a9); the same file is green on main
- detail: Reproduced on `loop/next-346.3` at 9946ea457 (`npx vitest run src/CLI/chapter2-4-lords.engine.test.ts` in `axiomancer-mechanics`: 2 failed, 8 passed); the same file passes on `main` at 940403a06. The cause is the 346.3 engine change, not the test. The fix is the 321.12 precedent (`fd92d1a62`): re-run the lord search (`src/CLI/chapter2-4-enemies.cli.ts`, `LORD_PICKS`, `GREY_BAND`, `lordChoice`), then update `enemy.library.ts`, the two lord e2e tests, and `docs/game-model.md`. That re-pick changes shipped lord numbers, which is a balance call, so fix-ci did not make it; `/iterate` or T should. Until then the lords' grey band fails on every head that carries 346.3.
- resolved: PR #2501 merged 2026-12-30. The Collier reads inside the band; T set the Beaconward aside from the band test (tracked in the `[balance]` row for him). No number retuned.

### [ ] [process] `paid-line.fit.engine.test.ts:34`: Spit Fire's PAID line now takes four rows at 10px and shrinks to 9px, adding to the parked list… (PR #2496 review, 2026-12-29)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2496 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2496#issuecomment-8179042340). `axiomancer-mobile/state/presenters/__tests__/paid-line.fit.engine.test.ts:34`: [control] Spit Fire's PAID line now takes four rows at 10px and shrinks to 9px, adding to the parked list that is meant only to shrink. The PR says it was not checked in a browser, so the 375 and 1280 widths and the boxed hexagon pills at 9px are unverified. The entry names spec 346 and says it awaits T.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-29: not stale, left open. On main the 120-wide words face fits Spit Fire at 9px by the estimate but its letter widths (`paidLinePrintedRows`) give 4 rows where 3 are allowed; glyph mode gives 3 at 10px. Not checked in a browser. A fix is a wording or layout choice.

### [ ] [loop-call] THORNS is much stronger against a foe that rarely attacks (346.7, lane 7, 2026-12-29)
- category: gap
- impact: 5
- ease: 3
- next: T's call, a measurement and not a gate; change no number without T. THORNS now drops only when hit, so it holds through the Saint Beneath's two ordinary moves that do not attack. The plain elementalist bot went 162 to 214 clears in 300 (seed 1): its THORNS damage to that boss went from 15,153 to 35,019. BRITTLE alone clears 168, THORNS alone 215 (#2497 body). Raise it with 346.14's report.
- note 2026-12-30: looked at and left open: T's call, a measurement; no number moves without T

### [x] [LOW] Comments still give BRINE's old timing, and the narrative extract still says BRINE (review of #2497, 346.7)
- category: docs
- impact: 2
- ease: 8
- next: state the real rule (BRITTLE drops by 1 at the end of the foe's turn, not counting the turn that laid it) in the header of `combat.enemy-words.resolve.ts`, in `combat.encounter.types.ts` (the threat-effect doc, EnemyWordsState, the `faded` event, which now carries 1 while the word stays up) and on `EnemyMove.brittle` in `Enemy/types.ts`; then regenerate `docs/reports/narrative/narrative-extract.json`.

### [x] [loop-call] `pr-resolve.mjs` head age reads the PR's `updatedAt`, so any PR update restarts the 10-minute wait (lane 9B, 2026-12-29)
- category: process
- impact: 3
- ease: 5
- detail: #2491 takes the lesser of the commit age and `updatedAt` because `gh pr list` has no push time. A comment or label also moves `updatedAt`, so such a PR waits for the next scan.
- next: T: accept by merging #2491, or ask for a push-time source.
- note 2026-12-30: looked at and left open: waits on T to accept #2491 or name a push-time source
- closed 2026-12-30: fixed: the age is read from the branch's last push (GitHub's activity log), the commit and the PR's opening, so a comment or label no longer restarts the wait.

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

### [ ] [tests] `PR body:15`: A7 is ticked `[x]` as "attaches its APK" but the named test never runs `main()`, and the PR body… (PR #2334 review, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2334 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2334#issuecomment-8056140939). `PR body:15`: [tests] A7 is ticked `[x]` as "attaches its APK" but the named test never runs `main()`, and the PR body says the v0.7.0 run did not happen.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-25: partly fixed: `main()` in `scripts/release-apk.mjs` runs under test now (refusal, upload, failed download, usage). Still open: The merged PR body cannot be edited into truth (not actionable), and the real v0.7.0 run needs EXPO_TOKEN and the network: not run; nothing records that it ever was.
- note 2026-12-29: looked at and left open: release v0.7.0 has no asset; the run needs T's EXPO_TOKEN (NEEDS_T `release-apk-run`).

### [x] [process] `mutation-pr.mjs`: the mutation report gives no score on a PR that touches `CombatBoard.tsx` (PR #2198, 2026-12-24)
- category: process
- impact: 4
- ease: 5
- detail: all three CI runs on #2198 ended with no score: two said "One or more tests failed in the initial test run" with no test named, the third and a local run said "Initial test run timed out!" at 5 minutes. The four small files alone (`upgrade-sign.engine.ts`, `useUpgradeClock.ts`, `card-art-facing.ts`, `card-upgrade.copy.ts`) scored in 227 s, so the likely cause is the board's related suites being too slow once instrumented; which test failed in CI is not known. Report only, so nothing is blocked.
- next: `/iterate`: print the failing test's name in the report, then narrow the related set for the board or mutate file by file, so one heavy file does not cost the others their score.
- note 2026-12-25: partly fixed: A run with no report now names the tests that failed the initial test run (first three, then a count), via failureOutcome/failedTestNames. Output shape taken from the installed Stryker's dry-run executor. Still open: Mutating mobile file by file (or narrowing the board's set) is not done: it needs a per-file budget choice and a real run to confirm. The 'Initial test run timed out' case on CombatBoard.tsx therefore still gives no score.
- note 2026-12-29: looked at and left open: reproduced on a real run (12 changed lines in CombatBoard.tsx): 61 suites after narrowing, "Initial test run timed out" at 310 s. Those 61 suites take 298 s in band without instrumentation, so a longer dry-run limit still leaves no budget for mutants. A score needs a choice of which smaller set of tests scores the board (the score would then understate) or a much larger budget.
- note 2026-12-29: a second diff without `CombatBoard.tsx` (#2514) times out the same way at 310 s; see the `mutation-pr` row. The budget choice is still open.
- closed 2026-12-30: fixed for every other file of such a PR (`splitHeavy` in `mutation-lib.mjs`). Accepted for the three files over 100 KB themselves: their own suites take about five minutes before a mutant runs, so their row can still read as timed out. The job is report only.

### [x] [tests] `smoke-screens.mjs`: no baseline shot shows a card upgraded two or three times, or the foil (spec 328 residue, 2026-12-24)
- category: tests
- impact: 4
- ease: 6
- detail: `rest-upgrade` shows one corner on one card. The second and third corners and the foil were looked at by hand on #2198 and no shot holds them, so a change could lose the foil with every visual check green.
- next: `/iterate`: add one route on a fixture whose deck holds a rare at two and at three upgrades, shot with motion stilled.
- note 2026-12-29: looked at and left open: a new route needs a new baseline, which CI commits to the PR and T approves by reading the image and merging (screenshots/baseline/README.md). A sweep PR that the review merges cannot give that approval.
- closed 2026-12-30: closed 2026-12-30: `rest-upgrade-foil` shoots the upgrade screen on a rare card at two upgrades beside its third, and fails to load if the third corner or the foil is gone. CI stamps the picture on the PR and T approves it by merging.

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

### [ ] [tests] `pr-resolve.test.mjs:466`: new case passes at the merge base (`could-not-fail`): it pins settle's existing hold behaviour but… (PR #2042 review, 2026-12-18)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2042 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2042#issuecomment-7846803073). `scripts/pr-resolve.test.mjs:466`: [tests] new case passes at the merge base (`could-not-fail`): it pins settle's existing hold behaviour but cannot fail if a worker omits `absorb:`, so "guarded by" overstates it
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-25: looked at and left open: The test file cannot see a worker omitting absorb: in a parallel branch. A real guard is a new plan-check rule requiring absorb: on every non-last close (an owner call on process), and the other option edits identity/footguns.md, which is forbidden.
- note 2026-12-29: looked at and left open: still true; a guard for a missing `absorb:` is a new plan-check rule, a process call for T.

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

### [ ] [debt] Four card verbs that no card uses now (session 004320ff, 2026-12-24)
- category: debt
- impact: 1
- ease: 7
- detail: `tickMercy`, `healsPlus` and `nextHealRadiance` lost their last card in #2202, and `triggerStorm` loses its last with the Elementalist's voted lines (323). They keep their engine code and tests.
- next: after 321.13 settles the families' lines, delete the ones still unused, with their tests.
- note 2026-12-30: looked at and left open: 321.13 is still open, so the families' lines are not settled; the four verbs still sit in the free-line text tables and card-rules, and deleting them now would pre-empt that chunk

### [ ] [design] Night visitors: three calls on declines and empty purses (348.2, 2026-12-30)
- category: design
- impact: 2
- ease: 7
- detail: `axiomancer-mechanics/src/World/RestVisit/results-cards.ts`. (1) A sale the purse cannot pay still shows; buying is refused and the player declines. (2) Declining "remove up to two" ends both picks, and one removal stopped at the 10-card floor gets no second result. (3) A shilling loss on an empty purse counts as "cannot", so the named second result runs.
- next: [loop-call] kept as built. T rules if any should differ; 348.6 shows the offers.

### [ ] [content] Thirteen calls for T from the Chapter 1 pilot (session ccfe163b, 2026-12-24)
- category: content
- impact: 6
- ease: 4
- next: eleven are settled (spec 343, and the Saint and Barnacle calls by T, 2026-12-26); two are left for T's ears and eyes. (7) The seven fight sounds (#2259) were picked by name, length and pitch, never heard; "win" plays at 0.75 speed, "win" and "reward" overlap on the victory screen, and "hit" plays on a self-sacrifice (#2265): listen and rule. (9) The chapter-complete picture's Relics total went from 0/6 to 0/10 in #2261's re-stamp, with no cause in that diff: look once. ([loop-call] for T.)

### [x] [balance] The Collier reads under his grey floor (346.5, 2026-12-29)
- category: balance
- impact: 4
- ease: 6
- next: The Collier reads under his 25% grey floor. At 6,000 fights a seed (1 and 10001) he was at 22.8% and 21.6% before INFERNO's one-side rule and is at 21.7% and 20.6% after it, since his Smother (INFERNO 3 on both sides) now burns you for all 3; the 600-fight test read him inside the band by luck. No number moved: his test in `axiomancer-mechanics/src/CLI/chapter2-4-lords.engine.test.ts` allows 1 point under at 600. Search his numbers again once every spec 346 rule is in, with more fights a seed, then drop the slack. ([loop-call] for T.)
- closed 2026-12-30: no longer so: under the one GUARD rule (#2501) he is back inside the 25% to 35% band. Measured at 710ed4df1 with the band test's own preset grey deck, 6,000 fights a seed: 32.6% (seed 1) and 32.4% (seed 10001). No number moved, and the slack is out of his test.

### [ ] [ui] 18 hand cards still lose the end of their PAID line (346.5, 346.8, 2026-12-29)
- category: ui
- impact: 6
- ease: 3
- detail: #2495 sizes the 120 px hand face by the fonts' real letter widths, so 27 base cards that lost words now print whole at 8 to 9.5 px (Briar Surge, Shield Bash, Burn Together among them). Checked in Chromium at 375 wide, 2x: 45 of 123 base cards were cut before, 18 are now, and the same for their upgrades. The 18 need less than 8 px: Returned Twofold, Shared Wound, Uneven Trade, Pinpricks, Raised Stakes, Crimson Pact, Not Yet, Feeding Mark, Hurl Your Fire, Bind the Three, Boil to Steam, Read the Elements, Pin with Lightning, Spit Fire, Cracking Swing, Spiked Shell, Deep Well, Stay the Hand. The ones opened there read whole.
- next: [loop-call] left at their old size for T: shorter words, a taller ledger (a fourth row), or a size under 8 px. `paidLineFit` (`axiomancer-mobile/state/presenters/paid-line.engine.ts`) is where the size is set.

### [ ] [ui] The lifted DISCARD hand on a phone, on a turned screen and on a narrow one (#2512 review LOWs, 2026-12-29)
- category: ui
- impact: 5
- ease: 5
- detail: (1) the pick `Pressable` sits inside the hand card's `GestureDetector`, which stays attached while a choice is open, and the lifted cards stand outside the dock's bounds, so a native touch may not land; only the web build was run. (2) The spread is measured once when the choice opens, so a resize or rotation leaves the lifted cards off-centre until it closes. (3) `minWidth: 116` on "Take it back" (`DiscardPicker.tsx`) overlaps the staged card when the content is under about 336 px wide.
- next: 346.15 is T's phone pass: check that one touch on a lifted card discards it. If it does not, detach the gesture while a choice is open. Then measure again on a width change.
- note 2026-12-30: looked at and left open: waits on T's phone pass (346.15); the web build cannot show the native touch
- note 2026-12-30: (2) and (3) fixed: the room is measured again when the screen turns or resizes, and "Take it back" is never wider than its place beside the card. Left open for (1) only, which waits on T's phone pass (346.15).

### [ ] [rules] A RETRIEVE can hand back a Barnacle you discarded (#2495 review LOW, 2026-12-29)
- category: rules
- impact: 3
- ease: 7
- detail: `retrieve()` in `combat.card-program.ts` picks at random from the whole discard pile, and since 346.8 a Barnacle can be in it. Neither spec 346 nor the PR says whether RETRIEVE should skip it.
- next: [loop-call] kept as it is, since a discarded Barnacle can be drawn again anyway. If T says skip it, filter Curses as 346.10 does for Rummage.
- note 2026-12-30: looked at and left open: waits on T's word whether RETRIEVE skips Curses; kept as is by the loop-call

### [ ] [loop-call] Sea and Shepherd's Boots: calls made where spec 347 is silent (347.2, 2026-12-30)
- category: design
- impact: 3
- ease: 8
- detail: the reveal hides the foe's name (it reads UNKNOWN) and still shows portrait, level and VITAE; armed "next ..." chips stay as the foe's counters; any rest pays off the Sea Boots' price, whichever pair is worn by then; a node whose pool can also open a hazard, rest or cache cannot be walked past; the camp's refusal reads "no upgrade tonight: the price of the Sea Boots".
- next: T's call; change only what T names.
- note 2027-01-02: looked at and left open: a loop-call; T's call, change only what T names.

## Done

### [x] [HIGH] [ui] hazard board at 375 by 667 covers the APPLY row on the risk route (349.3 PR #2623, run 53213719769)
- category: ui
- impact: 4
- ease: 5
- detail: verify-mobile's "Hazard playthrough (both routes)" fails on PR #2623 (head ff5272c35): `npm run e2e:hazard -w axiomancer-mobile` aborts at 375 by 667 on the risk route (seed 424243), round 1, with 4 staged cards: hazard-apply-c2..c5 are covered. Reproduced locally; it does not reproduce on origin/main, which lacks the 349.2 Grenze faces this branch stacks on (PR #2622). The vertical stack at 375 by 667: story strip 1px, hazard-meters 142px, tray 102px, hazard-play-area 159px (scroll box 119px, content 166px), hazard-dock 164px. The play area's APPLY row (y 483 to 511) sits past the scroll box (to 487) and the area (to 495), so elementFromPoint falls through to hazard-board. The 349.2 type change enlarged the header, meters and card. The 375 by 667 budget needs about 47px back; which of header, meters or tray gives it up is a layout decision.
- next: re-budget the hazard board's vertical stack at 375 by 667 (header, meters, tray, or the staged card height) so four staged cards and their APPLY row sit inside hazard-play-area without scroll, keeping scripts/lib/hazard-fit.mjs and the hazard-e2e check unchanged; fix on loop/next-349.2 (the font change's branch) or this one, and rerun `npm run e2e:hazard -w axiomancer-mobile` to confirm.
- closed 2027-01-02: fixed on main by 349.2 (PR #2622) before this branch merged it; `npm run e2e:hazard -w axiomancer-mobile` passes both routes on the merged tree, with 5 staged cards fitting at 375 by 667.

### [x] [bug] `boots.engine.ts`: the map does not mark a pair still standing where it was first found (347.4 residue, 2026-12-30)
- category: bug
- impact: 4
- ease: 7
- detail: spec 347 says "The map marks where a pair stands". `bootsMarks` reads `leftBoots` only, so the six laid road pairs show no mark until one has been swapped. Walking past the finding panel leaves nothing on the map to come back to.
- next: `/iterate`: mark a laid source pair on a node the player has visited (not on unvisited nodes: the finding is made on arrival), with a test.

- done: 2026-12-30, `bootsMarks` takes the visited stops and marks a laid source pair still standing there.

### [x] [HIGH] [ci] `axiomancer-mobile/components/hazard/HazardMeters.tsx`: 349.2's larger meter type makes the risk route's board fail the hazard fit at 375 by 667 (red verify-mechanics run 53205383593, PR #2622 head af3e9fab2, 2027-01-01)
- category: ci
- impact: 5
- ease: 3
- detail: `e2e:hazard` ("Hazard playthrough (both routes)") aborts on the risk route, seed 424243, round 1, 4 staged cards, at 375 by 667: `hazard-apply-c2` to `c5` are covered. Probe: each APPLY's centre hits `hazard-board` (the root), so the buttons sit below the play scroll. Cause: the risk route's meter panel (`hazard-meters`) is 142px tall where the pre-PR board had 98px (BOTH REQUIRED row, meterDetail and the ladder line wrap). The play area drops from 204px to 159px, the scroll box is 119px against 166px of content, and the APPLY row lands at y=483 beyond it. The safe route passes at the same size. main's `verify-mechanics` is green (run 53201536524, head ad4a1e0e). The PR enlarged the board chrome in HazardBoard, HazardHeader, HazardMeters, HazardTray and HazardControls. Reverting the meter panel's type sizes alone to their pre-PR values did NOT clear it (rerun still fails at 375 by 667), so the growth is not only in HazardMeters' text sizes. Next: measure the header (subtitle and ledger), the meter head (`meterValue`, `segRow`) and the dice tray on the risk route, then restore the fit without reverting the Grenze face.
- next: `/iterate`: fix the 375 by 667 board fit for the risk route (the hazard-e2e fit check at 375 by 667 with 4 staged cards is the acceptance test, not a suppression), then run `npm run e2e:hazard` locally.

- done: 2027-01-01, the header, meter and dice tray rows have tighter line heights and padding, no text smaller; `npm run e2e:hazard` passes on both routes at every board size, 375 by 667 included.
