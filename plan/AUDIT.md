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

### [ ] [process] `RewardsOverlay.tsx:53`: The one-gold-block-per-screen decision does not hold on the rewards screen: an active boon chip… (PR #2629 review, 2027-01-02)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2629 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2629#issuecomment-8301303468). `axiomancer-mobile/components/hazard/RewardsOverlay.tsx:53`: [control] The one-gold-block-per-screen decision does not hold on the rewards screen: an active boon chip, the picked offer card border and the gold SlateYes confirm can all show gold at once; the test counts only SlateYes.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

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

### [x] [user-issue #2598 #2599 #2600 #2601 #2602 #2603 #2604 #2605 #2606 #2607] [MED] sim break: `node-unresolved` at ten Breakwater nodes under the `cautious` persona (2027-01-01)
- category: external-issue
- impact: 6
- ease: 4
- detail: the nightly sim (build `167a98f6`) filed ten breaks, one shape: a Breakwater node is entered with an event and the run leaves before it resolves (in #2607, bw-w5 is entered, resolved as fight, entered again, then bw-w4 is resolved as flee). Nodes: bw-w3, bw-h1, bw-h2, bw-h3, bw-c1, bw-h7, bw-t1, bw-t2, bw-t3, bw-w5. Replay: `npm run sim:run -- --policy cautious --runs 1 --seed 2`.
- next: `/iterate`: replay, decide whether the flee path leaves a node unresolved (engine) or the cautious policy does (sim), fix it, and name the issues in the commit body.
- closed 2027-01-01: already fixed by 402a4173b (a withdrawal logs node-resolved on the node fled); replay of seed 2 cautious on main files no break.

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

### [x] [debt] `CombatEncounterPanel.tsx:1176`: The tap popup hides its meta line for any `noBadge` chip, but `armed-chips.engine.ts` sets… (PR #2519 review, 2026-12-29)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2519 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2519#issuecomment-8193094375). `axiomancer-mobile/components/combat/encounter/CombatEncounterPanel.tsx:1176`: [a3:seams] The tap popup hides its meta line for any `noBadge` chip, but `armed-chips.engine.ts` sets `noBadge: true` and a `span` for sacrifice-heals, sacrifice-leech and guard-hold, so their popups never show the span; the a11y label does. No test pins it (`expectArmed` checks `effectTipMeta` only when `badge !== null`).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: armed chips with a span now print it in the popup; standing state chips still print no meta line (CombatEncounterPanel.armed-tip.test.tsx).

### [x] [tests] `CombatCombatantPane.armed-chips.test.tsx:1`: The `CombatEncounterPanel.tsx` changes (plaque `GlyphBurst` icon, pilgrim-sheet `armed-` label… (PR #2519 review, 2026-12-29)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2519 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2519#issuecomment-8193094375). `axiomancer-mobile/components/combat/encounter/__tests__/CombatCombatantPane.armed-chips.test.tsx:1`: [tests] The `CombatEncounterPanel.tsx` changes (plaque `GlyphBurst` icon, pilgrim-sheet `armed-` label format) have no test; the new test renders only `EffectChips`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: CombatEncounterPanel.armed-tip.test.tsx pins the plaque icon and the pilgrim sheet's armed label; both failed with that code broken.

### [x] [process] `paid-line.engine.ts:205`: The fourth-row `cap` is only returned on the non-measured path; narrow faces (112-wide Spoils… (PR #2515 review, 2026-12-29)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2515 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2515#issuecomment-8189369900). `axiomancer-mobile/state/presenters/paid-line.engine.ts:205`: [control] The fourth-row `cap` is only returned on the non-measured path; narrow faces (112-wide Spoils tiles) can still clip the longer REFLECT lines. Read from the code, not measured.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: narrow faces give a REFLECT line as many rows as the ledger holds; CombatCardFace.reflect-rows.test.tsx (already fixed by #2519).

### [x] [tests] `paid-line.engine.test.ts:87`: could-not-fail: the new `cap` branch is never entered on the parent, so the file passes without the… (PR #2515 review, 2026-12-29)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2515 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2515#issuecomment-8189369900). `axiomancer-mobile/state/presenters/__tests__/paid-line.engine.test.ts:87`: [tests] could-not-fail: the new `cap` branch is never entered on the parent, so the file passes without the change.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: the loop now counts the cap branch and a Riposte case pins the fourth row; both fail with the unmeasured cap turned off.

### [x] [tests] `CombatCardFace.free-turns.test.tsx:41`: The two-glyph corner test passes on base and has no count showing it matched anything. (PR #2515 review, 2026-12-29)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2515 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2515#issuecomment-8189369900). `axiomancer-mobile/components/combat/encounter/__tests__/CombatCardFace.free-turns.test.tsx:41`: [tests] The two-glyph corner test passes on base and has no count showing it matched anything.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: the test counts two-glyph corners and needs at least one; it failed (0) with the corner testID broken.

### [x] [tests] `weather-board.engine.test.ts:90`: LEECH and SHOCK "drops by 1 each turn" and the `timed` entries are not asserted. (PR #2515 review, 2026-12-29)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2515 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2515#issuecomment-8189369900). `axiomancer-mobile/state/presenters/__tests__/weather-board.engine.test.ts:90`: [tests] LEECH and SHOCK "drops by 1 each turn" and the `timed` entries are not asserted.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: added "how the badges say they end" to that file: LEECH, SHOCK and TETHER chips speak "drops by 1 each turn" with no hourglass, and the `timed` entries wear one. Fails on a broken span line, on `debuff_vulnerable` as drops and on `program-tether` as timed.

### [x] [tests] `combat.card-program.ts` `unexileRandom`: no test notices a wrong random pick (#2514 mutation run, 2026-12-29)
- category: tests
- impact: 3
- ease: 8
- detail: the report-only mutation job on #2514 left one mutant alive: `getRng().random() * open.length` changed to `/ open.length` passes every test.
- next: `/iterate`: a seeded test with two or more non-Curse ids in EXILE that pins which one returns.
- closed 2026-12-29: added `Combat/e2e/unexile-pick.engine.test.ts` (every non-Curse card can return; seed 1 is pinned). Fails on `/ open.length`.

### [x] [ci] `mutation-pr`: the mobile leg times out in its first test run and scores nothing (#2494, #2514, 2026-12-29)
- category: ci
- impact: 4
- ease: 5
- detail: both runs ended mobile with `DryRunExecutor Initial test run timed out!` (#2494's first run failed on a test error instead). Mechanics scored on #2514. The job is report-only, so nothing turns red.
- next: `/iterate`: narrow the tests the dry run picks, or raise its timeout.
- note 2026-12-29: measured on #2514's diff (`860d03b4...e2fdf2dc`, 900 s budget): mechanics scored in 233 s (10 of 11 killed; the survivor is the `unexileRandom` mutant now covered). Mobile (131 lines, 4 files, `combat-encounter.engine.ts` among them) hit `Initial test run timed out` at 310 s, as on #2198. Left open with the `mutation-pr.mjs` row: it needs a budget or test-set choice.
- closed 2026-12-30: fixed with the `CombatBoard.tsx` row below: `splitHeavy` runs an app file over 100 KB on its own, after the rest, so its slow suites cost no other file its score.

### [x] [ui] EXILE list: a Barnacle shows `SACRIFICE 15` only, not the body-die way out (346.10, 2026-12-29)
- category: ui
- impact: 3
- ease: 6
- detail: the list draws the deck tab's opened card; the hand's opened view also prints the Curse's full rule, the list does not.
- next: `/iterate`: verify on `main`, then show the same rule text in the list.
- closed 2026-12-29: fixed: the opened card prints the Curse's written rule, existing words (CombatBoard.exile-pile.test.tsx).

### [x] [ui] Dock VITAE row at 360 wide: END covers the EXILE count at extreme values (#2514, measured 2026-12-29)
- category: ui
- impact: 2
- ease: 6
- detail: bears on the `CombatFooterDock.tsx:245` MED. Web build, values typed into the DOM. At 375 wide, 230, 554 and 888 VITAE with two-digit counts keep a 10px gap to END. Overlap (14px) only at 360 wide with 999/999 VITAE, three-digit piles and EXILE 99, which normal play does not reach.
- next: `/iterate`: let the row shrink if the MED row is worked; no fix needed at 375.
- closed 2026-12-29: not fixed, closed on the measurement above: overlap needs 999/999 VITAE, three-digit piles and EXILE 99, which normal play does not reach; a shrink would clip those numbers.

### [x] [finding] `CombatFooterDock.tsx:245`: The EXILE chip joins a row of `flexShrink: 0` cells in a VITAE column of about 209pt at 375 wide… (PR #2514 review, 2026-12-29)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2514 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2514#issuecomment-8188700941). `axiomancer-mobile/components/combat/encounter/CombatFooterDock.tsx:245`: [a2:logic][a2:seams][control] The EXILE chip joins a row of `flexShrink: 0` cells in a VITAE column of about 209pt at 375 wide; estimated row width is 207-230pt, so it can overhang toward END at 3-digit VITAE or pile counts. The control reader rated this HIGH on the same estimate; the widths are not measured and I kept it at MED. No test renders a non-empty pile at 375.
- measured: fits at 375 wide (230, 554 and 888 VITAE, two-digit counts: 10px gap to END; piles taps hit the piles). Web build, values typed into the DOM; native tap areas not measured.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: not reproduced at 375: the measurement above shows a 10px gap to END up to 888 VITAE.

### [ ] [finding] `combat.card-program.ts:1213`: `unexileRandom` now skips Curses, but Rummage's PAID text still reads "Return 1 random card from… (PR #2514 review, 2026-12-29)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2514 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2514#issuecomment-8188700941). `axiomancer-mechanics/src/Combat/combat.card-program.ts:1213`: [a3:logic][a3:seams] `unexileRandom` now skips Curses, but Rummage's PAID text still reads "Return 1 random card from EXILE to your deck". Printed and applied differ; the spec asks for no new card words, so T should confirm.
- open for T: whether the Rummage card text should say Curses stay in EXILE.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [process] `defender.cards.ts:218`: Same Rummage text and `unexileRandom` doc string (`Cards/card-program.types.ts:202`) drift from the… (PR #2514 review, 2026-12-29)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2514 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2514#issuecomment-8188700941). `axiomancer-mechanics/src/Cards/library/defender.cards.ts:218`: [control] Same Rummage text and `unexileRandom` doc string (`Cards/card-program.types.ts:202`) drift from the new rule. File not in the diff, so no inline comment.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: the `unexileRandom` doc now says a Curse stays in EXILE. The Rummage card text is T's call and stays on the row above.

### [x] [finding] `combat.encounter.types.ts:243`: `EnemyThreatEffect.brittle` doc still says "until the end of your next turn" with no drop-by-1… (PR #2517 review, 2026-12-29)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2517 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2517#issuecomment-8190172913). `axiomancer-mechanics/src/Combat/combat.encounter.types.ts:243`: [a2:logic][a2:seams][control] `EnemyThreatEffect.brittle` doc still says "until the end of your next turn" with no drop-by-1 timing, although the ticked AUDIT row names this threat-effect doc; it now disagrees with the updated `EnemyMove.brittle` doc. The comment-only edits otherwise match `enemyWordsFoeTurnEnd`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: the `EnemyThreatEffect.brittle` doc now says it drops by 1 at the end of the foe's turn, as `EnemyMove.brittle` does.

### [x] [finding] `CombatBoard.tsx:1602`: On the unstaged `play` path (verdict `play`, no die can power the card), the card being played is… (PR #2512 review, 2026-12-29)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2512 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2512#issuecomment-8188012582). `axiomancer-mobile/components/combat/encounter/CombatBoard.tsx:1602`: [a1:logic][control] On the unstaged `play` path (verdict `play`, no die can power the card), the card being played is not in `stagedSet`, so `fan` keeps it. It takes a slot in the spread (`n`) and shows as a grey "cannot be discarded" card, while the prompt names it as the card being paid for. Exclude `ask.uid` from `fan` when it is not staged.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: the card being paid for is left out of the lifted hand, staged or not (CombatBoard.discard-pick.test.tsx).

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

### [x] [tests] `cave-choir-board.engine.test.ts:17`: Fixture rename (leechTurns/leechPotency to leech) that passes on the parent; asserts nothing about… (PR #2505 review, 2026-12-29)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2505 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2505#issuecomment-8182418956). `axiomancer-mobile/state/presenters/__tests__/cave-choir-board.engine.test.ts:17`: [tests] Fixture rename (leechTurns/leechPotency to leech) that passes on the parent; asserts nothing about the new LEECH shape in the presenter
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: no new assertion needed there: that fight lays no LEECH. The presenter shape is proven by `enemy-words-board.engine.test.ts` ("BRITTLE, TANGLE, LEECH and SEIZED show on yours", "each chip says how long it lasts"), which fails when the "drops by 1 each turn" line is removed.

### [x] [tests] `deep-foes-board.engine.test.ts:65`: Fixture-shape rename only; no new assertion the change controls (PR #2505 review, 2026-12-29)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2505 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2505#issuecomment-8182418956). `axiomancer-mobile/state/presenters/__tests__/deep-foes-board.engine.test.ts:65`: [tests] Fixture-shape rename only; no new assertion the change controls
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: no new assertion needed there: that fight lays no LEECH. The presenter shape is proven by `enemy-words-board.engine.test.ts` ("BRITTLE, TANGLE, LEECH and SEIZED show on yours", "each chip says how long it lasts"), which fails when the "drops by 1 each turn" line is removed.

### [x] [tests] `intent-slip.engine.test.ts:20`: `NO_WORDS` fixture rename only; passes without the change (PR #2505 review, 2026-12-29)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2505 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2505#issuecomment-8182418956). `axiomancer-mobile/state/presenters/__tests__/intent-slip.engine.test.ts:20`: [tests] `NO_WORDS` fixture rename only; passes without the change
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: no new assertion needed there: the slip reads no LEECH. The presenter shape is proven by `enemy-words-board.engine.test.ts` ("BRITTLE, TANGLE, LEECH and SEIZED show on yours", "each chip says how long it lasts"), which fails when the "drops by 1 each turn" line is removed.

### [x] [tests] `CombatBoard.intent-slip.test.tsx:155`: Fixture rename only (same in `CombatBoard.barnacle.test.tsx:28`); the changed LEECH display is not… (PR #2505 review, 2026-12-29)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2505 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2505#issuecomment-8182418956). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.intent-slip.test.tsx:155`: [tests] Fixture rename only (same in `CombatBoard.barnacle.test.tsx:28`); the changed LEECH display is not asserted at the board
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: added "LEECH on the board" to `CombatBoard.barnacle.test.tsx`: both LEECH badges on the rendered board speak one number that drops and no turns left. Fails when the span line is removed.

### [x] [tests] `barnacle-pay-off.engine.test.ts:147`: Fixture rename only (same at `Enemy/e2e/chapter1-keep-causeway.engine.test.ts:250`); would not… (PR #2505 review, 2026-12-29)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2505 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2505#issuecomment-8182418956). `axiomancer-mechanics/src/Combat/e2e/barnacle-pay-off.engine.test.ts:147`: [tests] Fixture rename only (same at `Enemy/e2e/chapter1-keep-causeway.engine.test.ts:250`); would not catch a wrong LEECH change
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: the engine rule is proven by `enemy-words.engine.test.ts` "LEECH on you" (three cases), which fails when LEECH stops dropping.

### [x] [tests] `PR body:A14 acceptance line`: The line says `discard-choice.engine.test.ts` holds "the lane sims". (PR #2495 review, 2026-12-29)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2495 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2495#issuecomment-8182935275). `PR body:A14 acceptance line`: [tests] The line says `discard-choice.engine.test.ts` holds "the lane sims". Its only sim test runs the greedy policy on four Barnacle foes with a hand-built deck. The lane runs behind "stuck 0" are manual `sim:run` numbers, and only `discard-bots.engine.test.ts` covers "no simulated run sticks".
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: nothing in the tree is wrong and a merged body cannot be edited. "No simulated run sticks" also has a case in `discard-choice.engine.test.ts` ("every fight against a Barnacle foe ends"); `discard-bots.engine.test.ts` covers who picks.

### [x] [tests] `discard-choice.engine.test.ts:184`: The case passes on the base: `expect(e.random).toBeUndefined()` is true there because the base has… (PR #2495 review, 2026-12-29)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2495 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2495#issuecomment-8182935275). `axiomancer-mechanics/src/Combat/e2e/discard-choice.engine.test.ts:184`: [tests] The case passes on the base: `expect(e.random).toBeUndefined()` is true there because the base has no `random` field, so the bots-never-get-a-random-pick half asserts nothing the change controls.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: not reproduced: with `botDiscards` dropped from `combat.encounter.sim.ts` that case fails on the head (and so does "the witness pacing sim" in `discard-bots.engine.test.ts`), so the `random` check is controlled.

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

### [x] [finding] `card-voice.md:165`: The retired-forms table still maps `equal to` to `=`, but the lint at `card-rules.ts:595` now… (PR #2496 review, 2026-12-29)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2496 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2496#issuecomment-8179042340). `docs/card-voice.md:165`: [a1:logic][a2:seams] The retired-forms table still maps `equal to` to `=`, but the lint at `card-rules.ts:595` now rejects `=` and says to print `1×`. Lines 10, 108, 110 and 137 of the same guide also still describe `=` as live wording.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [finding] `keywords.ts:234`: The player-facing TWO HEXAGONS glossary still reads `1× for "=" or a bare stat`. (PR #2496 review, 2026-12-29)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2496 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2496#issuecomment-8179042340). `axiomancer-mobile/state/combat/keywords.ts:234`: [a1:logic][control] The player-facing TWO HEXAGONS glossary still reads `1× for "=" or a bare stat`. No card prints `=` now, so the shipped help text describes wording that no longer exists.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `card-rules.test.ts:249`: The file passes on the merge base (`could-not-fail`): its edits swap `=` for `1×` in lines the… (PR #2496 review, 2026-12-29)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2496 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2496#issuecomment-8179042340). `axiomancer-mechanics/src/Cards/card-rules.test.ts:249`: [tests] The file passes on the merge base (`could-not-fail`): its edits swap `=` for `1×` in lines the grammar accepts either way. The new `=` retired-form has no negative case in the "fails one line per retired form" table, and the new `and` logic word and the `HEAL (?!1×)` headline rule have no direct case (only library-wide lint and snapshots).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: added the `=` retired-form case and an `and` case in `card-rules.test.ts`, and a `HEAL 3×` against `HEAL 1×` headline case in `card-program.engine.test.ts`. Each fails when its rule is removed.

### [ ] [process] `paid-line.fit.engine.test.ts:34`: Spit Fire's PAID line now takes four rows at 10px and shrinks to 9px, adding to the parked list… (PR #2496 review, 2026-12-29)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2496 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2496#issuecomment-8179042340). `axiomancer-mobile/state/presenters/__tests__/paid-line.fit.engine.test.ts:34`: [control] Spit Fire's PAID line now takes four rows at 10px and shrinks to 9px, adding to the parked list that is meant only to shrink. The PR says it was not checked in a browser, so the 375 and 1280 widths and the boxed hexagon pills at 9px are unverified. The entry names spec 346 and says it awaits T.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-29: not stale, left open. On main the 120-wide words face fits Spit Fire at 9px by the estimate but its letter widths (`paidLinePrintedRows`) give 4 rows where 3 are allowed; glyph mode gives 3 at 10px. Not checked in a browser. A fix is a wording or layout choice.

### [x] [tests] `spikes.engine.test.ts:272`: The bot-valuation rewrite (`thornsAnswer`, `thornsValue`'s one-stack-per-hit sum, the GUARD-holds… (PR #2497 review, 2026-12-29)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2497 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2497#issuecomment-8179011649). `axiomancer-mechanics/src/Combat/e2e/spikes.engine.test.ts:272`: [tests] The bot-valuation rewrite (`thornsAnswer`, `thornsValue`'s one-stack-per-hit sum, the GUARD-holds term) has no test that fails if it is wrong: the only valuation assertions are `> 0` and `< 6`. The ticked A10 and A11 lines are real (both files fail on the parent and pass on the head).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: added "what the witness counts THORNS as" with exact values. Fails on a wrong one-stack-per-hit sum, a missing subtraction of the stacks already up, and a GUARD-holds term that ignores incoming hits.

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

### [x] [ui] Your effect chip row runs off the left edge of the board when it holds many chips (346.16, 2026-12-29)
- category: ui
- impact: 4
- ease: 5
- detail: seen at 390 wide with effects `main` already has (GUARD, INFERNO, THORNS, REFLECT, curfew, BRITTLE, TANGLE, LEECH, SEIZED): the first chips sat off screen (x = -369). Chip captions take most of the width. The armed one-time badges of 346.16 add to the row.
- next: wrap the row, or drop captions when it is full.
- closed 2026-12-29: fixed: the chip row is held to its strip's width and wraps. Browser at 375 with 11 chips: before one row from x=-431, after three rows inside 27-363.

### [x] [ui] Inspect lists print "0 turns" for effects with no timer (346.13, 2026-12-29)
- category: ui
- impact: 3
- ease: 7
- detail: the pilgrim inspect list in `CombatEncounterPanel.tsx` and the character inspect list print "0 turns" for effects that have no timer.
- next: omit the turns when the duration is 0.
- closed 2026-12-29: fixed: the pilgrim list already omits it (b9b15de5); the Character screen chip now omits turns of 0 or less (EffectChip.test.tsx).

### [x] [loop-call] `pr-resolve.mjs` head age reads the PR's `updatedAt`, so any PR update restarts the 10-minute wait (lane 9B, 2026-12-29)
- category: process
- impact: 3
- ease: 5
- detail: #2491 takes the lesser of the commit age and `updatedAt` because `gh pr list` has no push time. A comment or label also moves `updatedAt`, so such a PR waits for the next scan.
- next: T: accept by merging #2491, or ask for a push-time source.
- note 2026-12-30: looked at and left open: waits on T to accept #2491 or name a push-time source
- closed 2026-12-30: fixed: the age is read from the branch's last push (GitHub's activity log), the commit and the PR's opening, so a comment or label no longer restarts the wait.

### [x] [tests] `character-altarpiece.test.tsx:83`: Wrap test passes on the parent (could-not-fail); it pins existing style values and never measures… (PR #2484 review, 2026-12-29)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2484 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2484#issuecomment-8171091053). `axiomancer-mobile/app/__tests__/character-altarpiece.test.tsx:83`: [tests] Wrap test passes on the parent (could-not-fail); it pins existing style values and never measures overflow.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: not reproduced: measured in Chromium at text size 1.3 with all 7 debuffs on a saved character, at 390x844 and 320x568: the chips wrap onto 5 and 7 rows, none leaves the chip box or the screen, and the page scrolls to the last one. The jest case fails when `flexWrap` is removed from the chip row (Expected "wrap", Received undefined), so it guards the layout it names.

### [x] [tests] `CombatBoard.S1-board.test.tsx:150`: Asserts the key set of a constant (`DEAD_TRAY_COPY`); passes on the parent and would not fail if… (PR #2484 review, 2026-12-29)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2484 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2484#issuecomment-8171091053). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.S1-board.test.tsx:150`: [tests] Asserts the key set of a constant (`DEAD_TRAY_COPY`); passes on the parent and would not fail if the copy changed back.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: the case renders the board with an all-MISS tray and pins the printed END line to its literal text, so the old copy or a FREE-plays line fails it.

### [x] [tests] `CombatBoard.nothing-to-discard.test.tsx:140`: Ghost-in-panel cases pass on the parent; the "carries neither" negative assertion also passes if… (PR #2484 review, 2026-12-29)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2484 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2484#issuecomment-8171091053). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.nothing-to-discard.test.tsx:140`: [tests] Ghost-in-panel cases pass on the parent; the "carries neither" negative assertion also passes if the ghost never renders the tag.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: the no-tag ghost case now first drags the stuck card (tag and struck DISCARD present) and then the payable one in the same ghost, so it fails when the ghost never renders the tag (seen with `CardTag` removed). Both cases pin behaviour that already held, so passing on the merge base is expected.

### [x] [tests] `CombatBoard.signature-hold.test.tsx:199`: `slide()` fakes the drift cancel from the config constant, so the block checks the config against… (PR #2484 review, 2026-12-29)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2484 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2484#issuecomment-8171091053). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.signature-hold.test.tsx:199`: [tests] `slide()` fakes the drift cancel from the config constant, so the block checks the config against itself; the tap-race cases in the file do fail on the parent.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: the faked `slide()` is gone (jest has no pointer to drift); the gesture's config is pinned to literal values, 22 points and cancel outside, which fails when `SignatureColumn` widens the distance or keeps the press outside the skill. Let go early is already pinned by the hold cases.

### [x] [tests] `CombatRewardsOverlay.test.tsx:201`: `parent-tests` reports `could-not-fail`: the new case also passes on the merge base, and acceptance… (PR #2476 review, 2026-12-28)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2476 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2476#issuecomment-8142230414). `axiomancer-mobile/components/combat/encounter/__tests__/CombatRewardsOverlay.test.tsx:201`: [tests] `parent-tests` reports `could-not-fail`: the new case also passes on the merge base, and acceptance A1 names it alone. I rated this MED, not HIGH. The layout it pins (BACK and CHOOSE THIS in `combat-reward-preview-panel`, after the `combat-reward-preview-scroll` ScrollView closes, `CombatRewardsOverlay.tsx:352-393`) shipped in #2473, so this is a regression pin and passing on the base is expected. The test does discriminate. Moving the buttons into the scroll view puts `combat-reward-preview-scroll` in their ancestor chain and fails the `not.toContain`. The case passes at head under jest.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-28: not reproduced: the layout shipped in #2473 and this test is its regression pin, so passing on the merge base is expected; it fails if the buttons move inside `combat-reward-preview-scroll` (the `not.toContain` on the ancestor chain). No change.

### [x] [tests] `PR body:18`: Acceptance A4 is ticked [x] but names no test or command: the claim that BACK and CHOOSE THIS sit… (PR #2473 review, 2026-12-28)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2473 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2473#issuecomment-8138228924). `PR body:18`: [tests] Acceptance A4 is ticked [x] but names no test or command: the claim that BACK and CHOOSE THIS sit outside the preview's scroll view could be pinned by a jest check that they are not descendants of `combat-reward-preview-scroll`; the `previewPanel` paddingTop change (16 to 4) is also uncovered.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-28: fixed: a case in CombatRewardsOverlay.test.tsx pins BACK and CHOOSE THIS inside the preview panel and outside its scroll view; the paddingTop change stays a style value read in code.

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

### [x] [process] `useSkillHold.ts:92`: The 200 ms JS timer and the native Tap `maxDuration(200)` use different clocks; a tap released at… (PR #2448 review, 2026-12-27)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2448 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2448#issuecomment-8110358543). `axiomancer-mobile/components/combat/encounter/useSkillHold.ts:92`: [control] The 200 ms JS timer and the native Tap `maxDuration(200)` use different clocks; a tap released at about 150-200 ms can lose the race, flash "Let go early", then have `onTap` close the details. No test covers this order.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: a press let go within 80 ms of the 200 ms timer now counts as a tap that lost the race and opens the details; three tests in CombatBoard.signature-hold.test.tsx fail without it.

### [x] [tests] `CombatBoard.signature-hold.test.tsx:131`: A6 "full hold spends once" calls the gesture handlers by hand; the real `LongPress` config… (PR #2448 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2448 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2448#issuecomment-8110358543). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.signature-hold.test.tsx:131`: [tests] A6 "full hold spends once" calls the gesture handlers by hand; the real `LongPress` config (`minDuration`, `maxDistance` / `SKILL_HOLD_DRIFT`) is never rendered or tested.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: a test reads the real LongPress config (minDuration, maxDistance, tap maxDuration) and fails if SKILL_HOLD_DRIFT changes.

### [x] [tests] `CombatBoard.signature-hold.test.tsx:150`: The "slides off" case only calls `onFinalize`; no finger moves, so sliding off and the 22-point… (PR #2448 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2448 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2448#issuecomment-8110358543). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.signature-hold.test.tsx:150`: [tests] The "slides off" case only calls `onFinalize`; no finger moves, so sliding off and the 22-point drift are not exercised.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: a test applies the config's maxDist to a 21 and a 23 point slide; it fails if maxDistance changes. Jest does no real pointer tracking, so the platform's own drift detection stays unexercised.

### [x] [finding] `CombatBoard.tsx:1360`: `stageFromHand` decides 'stand' from `cardStuck` alone, but the grey face and tag (`stuckOf`, line… (PR #2442 review, 2026-12-27)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2442 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2442#issuecomment-8109763982). `axiomancer-mobile/components/combat/encounter/CombatBoard.tsx:1360`: [a1:logic][control] `stageFromHand` decides 'stand' from `cardStuck` alone, but the grey face and tag (`stuckOf`, line 1665) wait for `vm.diceRolled && diceLanded`. Before the roll and during the tumble a refused card is not grey and has no tag, so a second tap returns silently and a drop stands it with no reason shown.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed on main already: stageFromHand returns early unless vm.diceRolled && diceLanded (commit 5fe641057); the test 'dropped into play while the dice are still tumbling' in CombatBoard.grey-card.test.tsx pins it.

### [x] [tests] `CombatBoard.S1-board.test.tsx:148`: The edit only deletes the `combat-dead-tray` assertions, so the remaining cases pass on the old… (PR #2442 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2442 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2442#issuecomment-8109763982). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.S1-board.test.tsx:148`: [tests] The edit only deletes the `combat-dead-tray` assertions, so the remaining cases pass on the old code. A21 is pinned only by a text regex in `CombatBoard.dice-shelf.test.tsx`. Not the only A21 test, so MED.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: new tests pin the dead tray copy keys and that neither tray renders combat-dead-tray; they fail with a stray combat-dead-tray added.

### [x] [tests] `CombatBoard.dice-shelf.test.tsx:52`: The five-dice claim (closer together from 390, a second shelf below) is not pinned. (PR #2442 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2442 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2442#issuecomment-8109763982). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.dice-shelf.test.tsx:52`: [tests] The five-dice claim (closer together from 390, a second shelf below) is not pinned. The tests check four dice at gap 14, and five dice only for presence and width.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: five-dice tests pin the second shelf and the board render; the 'closer together from 390' wording was wrong (it is from about 430), the tests pin the real behaviour.

### [x] [finding] `CombatEncounterPanel.tsx:1469`: Drag ghost greys without the `diceLanded` gate the hand fan uses, so it can go grey mid-tumble; its… (PR #2441 review, 2026-12-27)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2441 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2441#issuecomment-8109713461). `axiomancer-mobile/components/combat/encounter/CombatEncounterPanel.tsx:1469`: [a3:logic][a3:seams][control] Drag ghost greys without the `diceLanded` gate the hand fan uses, so it can go grey mid-tumble; its tag reads `cardTagText`, not `cardStuck`, so a TANGLE, limit or cost-stuck ghost has no reason.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-27: fixed: the board tells the panel when the dice land (`onDiceLanded`), and the drag ghost greys only then; a test in `CombatEncounterPanel.drag-commits.test.tsx` fails without it. The ghost tag still reads `cardStuck`, so a stuck ghost names its reason.

### [x] [tests] `CombatBoard.grey-card.test.tsx:72`: The engine sweep never sets a foe card-limit; the `shutBy: 'limit'` branch and its tag are checked… (PR #2441 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2441 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2441#issuecomment-8109713461). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.grey-card.test.tsx:72`: [tests] The engine sweep never sets a foe card-limit; the `shutBy: 'limit'` branch and its tag are checked only on a hand-built `play` object.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: tests set a foe card-limit (enemyRiders curfew) across all trays and pin shutBy 'limit', its tag and the stand verdict; they fail with the limit branch off.

### [x] [tests] `CombatBoard.nothing-to-discard.test.tsx:122`: The dragged-card ghost path in `CombatEncounterPanel.tsx` is untested, though the PR body and A19… (PR #2440 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2440 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2440#issuecomment-8108226503). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.nothing-to-discard.test.tsx:122`: [tests] The dragged-card ghost path in `CombatEncounterPanel.tsx` is untested, though the PR body and A19 claim it. The test mounts `<CardTag>` alone and never renders the ghost block, so removing `<CardTag>` or the `struck` prop from the ghost would still pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: a test mounts CombatEncounterPanel, drags a card and checks the ghost carries the tag and the struck DISCARD; it fails without either.

### [x] [tests] `CombatBoard.nothing-to-discard.test.tsx:109`: A19's "only when" is checked on the board path only. (PR #2440 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2440 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2440#issuecomment-8108226503). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.nothing-to-discard.test.tsx:109`: [tests] A19's "only when" is checked on the board path only. The three negative cases override `play.paidDiscard` by hand, so they prove the board hides the mark for that input, not the engine's decision. No negative case covers the ghost.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: board and ghost cases now use the engine's own paidDiscard, plus a ghost negative; they fail when paidDiscard is forced.

### [x] [tests] `givers.test.ts:21`: The only file check is `fs.existsSync`, so the old copy of `host.webp` would still pass. (PR #2335 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2335 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2335#issuecomment-8058044930). `axiomancer-mobile/assets/images/givers/__tests__/givers.test.ts:21`: [tests] The only file check is `fs.existsSync`, so the old copy of `host.webp` would still pass. Nothing asserts the new `lighthouse-keeper.webp` is 640x640, has alpha, or differs from `keepers/host.webp`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-28: fixed: givers.test.ts now checks lighthouse-keeper.webp is a 640x640 VP8X webp with alpha, differs from keepers/host.webp, and that its provenance entry names the master and a sha256.

### [x] [tests] `givers.test.ts:30`: The provenance check only does `covers` contains `<id>.webp`, so a stale or wrong lighthouse-keeper… (PR #2335 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2335 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2335#issuecomment-8058044930). `axiomancer-mobile/assets/images/givers/__tests__/givers.test.ts:30`: [tests] The provenance check only does `covers` contains `<id>.webp`, so a stale or wrong lighthouse-keeper entry passes. Nothing checks the new `source` and sha256 against the file.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-28: fixed: givers.test.ts now checks lighthouse-keeper.webp is a 640x640 VP8X webp with alpha, differs from keepers/host.webp, and that its provenance entry names the master and a sha256.

### [x] [tests] `altarpiece.test.ts:62`: A10 is ticked for "it scrolls when there are more effects than fit", but the named tests only cover… (PR #2439 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2439 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2439#issuecomment-8107625565). `axiomancer-mobile/components/character/__tests__/altarpiece.test.ts:62`: [tests] A10 is ticked for "it scrolls when there are more effects than fit", but the named tests only cover a 300-high page with one chip row and one chip row at the phone sizes. No test passes more effects than fit, and `levelup-fit-e2e.mjs` runs with no effects.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: character-altarpiece.test.tsx mounts 12 effects and checks the chips wrap inside a ScrollView that is not disabled; it fails without flexWrap. Real overflow height still needs a browser.

### [x] [tests] `run-driver.test.ts:258`: `parent-tests` reports `could-not-fail`: the new "works a die to its caps and pays exactly what… (PR #2426 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2426 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2426#issuecomment-8103851555). `axiomancer-mobile/sim/run-driver.test.ts:258`: [tests] `parent-tests` reports `could-not-fail`: the new "works a die to its caps and pays exactly what that came to, once" case passes on the merge base too, and it is one of the two things A16 names.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: not reproducible as a gap: the PR changed the driver path with no change in behaviour, so no test can fail on the merge base; the test fails when temper is removed in run-screens.ts (manaFaces 4 against 3).

### [x] [tests] `PR body:37`: A16 is ticked ("48 bot runs on the same seeds spent the same before and after") but no test or… (PR #2426 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2426 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2426#issuecomment-8103851555). `PR body:37`: [tests] A16 is ticked ("48 bot runs on the same seeds spent the same before and after") but no test or command in the diff runs that 48-run comparison; the single-seed case passes on the old code and the Act 1 walk is a browser script no `verify-*` gate runs.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: not reproducible as a gap: a before and after comparison of two code versions cannot be a test at head. The #2426 body says the 48-run comparison was done by hand and is not kept as a test; the kept guard is `sim/run-driver.test.ts`, which fails when `temper` is removed.

### [x] [tests] `settings.screen.test.tsx:68`: The largest-text-size test is could-not-fail (the old lines also had no `numberOfLines`) and jest… (PR #2434 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2434 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2434#issuecomment-8105522950). `axiomancer-mobile/state/e2e/settings.screen.test.tsx:68`: [tests][control] The largest-text-size test is could-not-fail (the old lines also had no `numberOfLines`) and jest cannot measure clipping; it is the only proof of the ticked "neither line is cut" half of the acceptance line.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-29: looked at and left open: jest cannot measure text clipping; needs a rendered check in a browser at the largest text size.
- closed 2026-12-29: not reproduced: measured in Chromium at text size 1.3, at 390 and 320 wide: both sound lines stand whole on two lines (14.3px, no line clamp, scroll size equal to box size, nothing past a clipping parent). The jest case fails when `numberOfLines={1}` is put on the sound note.

### [x] [tests] `settings.engine.test.ts:32`: The ticked "neither old sentence is left in the app or its docs" names a test that only asserts the… (PR #2434 review, 2026-12-27)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2434 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2434#issuecomment-8105522950). `axiomancer-mobile/state/presenters/__tests__/settings.engine.test.ts:32`: [tests] The ticked "neither old sentence is left in the app or its docs" names a test that only asserts the new strings; nothing searches for the old ones. True today by grep, unproven by the test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: a new case in `settings.engine.test.ts` searches the app's `app`, `components`, `state` and `docs` folders for both retired sentences; it fails when one is put back.

### [x] [finding] `combat-round-e2e.mjs:391`: stageByTwoTaps throws tap-no-stage when the card stays in the hand after the second tap, which also… (PR #2438 review, 2026-12-27)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2438 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2438#issuecomment-8106929130). `axiomancer-mobile/scripts/combat-round-e2e.mjs:391`: [a2:logic][control] stageByTwoTaps throws tap-no-stage when the card stays in the hand after the second tap, which also happens on the refuse verdict that the old drag path skipped quietly; a refused round-1 card fails the run as a crash
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: already fixed (a4cc573): `stageByTwoTaps` reads `combat-card-grey`, drawn from the same `cardStuck` that gives the refuse (`stand`) verdict, and expects such a card to stay (`tap-grey-fell` if it does not). `tap-no-stage` is raised only for a card that is not grey.

### [x] [process] `CombatBoard.tsx:573`: standingFanLayout clamps shown to STAND_MIN_SLIVER, so at 375 wide with 8 or more cards the parted… (PR #2438 review, 2026-12-27)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2438 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2438#issuecomment-8106929130). `axiomancer-mobile/components/combat/encounter/CombatBoard.tsx:573`: [control] standingFanLayout clamps shown to STAND_MIN_SLIVER, so at 375 wide with 8 or more cards the parted fan overhangs or sits inside STAND_EDGE, and the dock no longer clips it
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: already fixed (a4cc573): `standingFanLayout` lowers the sliver floor when a full hand has no room. `CombatBoard.standing-card.test.tsx` "a hand of 8 to 10 stays on the screen too" passes, and fails at 360, 375 and 390 wide with the floor forced back to `STAND_MIN_SLIVER`. Using the edge inset down to the FREE pill's overhang is the documented intent.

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

### [x] [tests] `ci-e2e-scope.test.mjs:8`: could-not-fail: asserts only `hazard === true`, which main already gives via the full fallback… (PR #2422 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2422 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2422#issuecomment-8103367058). `scripts/ci-e2e-scope.test.mjs:8`: [tests] could-not-fail: asserts only `hazard === true`, which main already gives via the full fallback; never asserts `full`, `encounters` or `combat` false
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: the test also asserts `full`, `encounters` and `combat` are false.

### [x] [process] `hazard-fit.mjs:21`: The 360 by 692 viewport is unproven. (PR #2421 review, 2026-12-26)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2421 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2421#issuecomment-8103014717). `axiomancer-mobile/scripts/lib/hazard-fit.mjs:21`: [control] The 360 by 692 viewport is unproven. The layout sums from the constants leave the story strip 87 px down to 2, and the 36 px node line (when `hazard.line` is set) could push the total about 30 px past 692, cutting off the dock and PLAY disc. This is arithmetic, not a browser run; the PR's own `hazard-e2e` run is the first real check.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-27: looked at and left open: layout arithmetic that only a browser run (hazard-e2e at 360 by 692) can prove.
- closed 2026-12-29: fixed: measured in a browser and real: with the node line and four staged cards PLAY stood at y 715-793 of 692 (375x667: 681-759 of 667), and five staged cards put it at 745-823 with no line. The play area now scrolls, the story strip gives up room first and the line leaves while a card is staged; PLAY is at 602-680 (577-655), checked by `hazard-e2e`.

### [x] [tests] `hazard-fit.mjs:73`: `readBoard` (the DOM reader behind the "no APPLY under PLAY" check) has no test… (PR #2421 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2421 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2421#issuecomment-8103014717). `axiomancer-mobile/scripts/lib/hazard-fit.mjs:73`: [tests] `readBoard` (the DOM reader behind the "no APPLY under PLAY" check) has no test; `scripts/hazard-fit.test.mjs` is unchanged. Only the browser e2e exercises it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-27: fixed: two readBoard tests on a stub page in scripts/hazard-fit.test.mjs.

### [x] [tests] `HazardBoard.test.tsx:175`: The test checks only style flags (dock `flexShrink` 0, strip `flexShrink` 1). (PR #2421 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2421 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2421#issuecomment-8103014717). `axiomancer-mobile/components/hazard/__tests__/HazardBoard.test.tsx:175`: [tests] The test checks only style flags (dock `flexShrink` 0, strip `flexShrink` 1). Nothing asserts the hint keeps its two lines, and the no-overlap claim at 360x740 and 390x844 rests on the CI-only browser check.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-27: looked at and left open: the hint has no `numberOfLines` to assert; the no-overlap claim rests on the browser check.
- closed 2026-12-29: fixed: `HazardBoard.test.tsx` holds the hint whole inside the scrolled play area, and `hazard-e2e` boxes it against every APPLY, the bin and PLAY; measured at two lines (28 px) at 360 wide with no overlap at 360x740 and 390x844.

### [x] [tests] `PR body:14`: The ticked A1 acceptance line names no test or command ("no test: the broken-then-restored runs are… (PR #2411 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2411 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2411#issuecomment-8095644370). `PR body:14`: [tests] The ticked A1 acceptance line names no test or command ("no test: the broken-then-restored runs are the proof"); the break-and-restore runs leave nothing a reviewer can re-run.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: no change: the tests A1 covers are in the repo and run in root `npm test`; the break-and-restore runs were one-off, and a merged PR body is a record.

### [x] [tests] `audit-sweep-due.test.mjs:134`: Nothing asserts that `pick()` returns `landArea`, or `landArea: null` for an empty pick; the test… (PR #2411 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2411 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2411#issuecomment-8095644370). `scripts/lanes/audit-sweep-due.test.mjs:134`: [tests] Nothing asserts that `pick()` returns `landArea`, or `landArea: null` for an empty pick; the test checks only the `LAND_AREA` map against `AREAS` and greps lane prose.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: `scripts/audit-sweep.test.mjs` asserts `landArea` per area and `landArea: null` for an empty pick.

### [x] [tests] `pr-resolve.test.mjs:965`: `RESOLVE_PR_FIELDS` is compared with a literal copy of itself; no test drives `listResolvable` to… (PR #2411 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2411 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2411#issuecomment-8095644370). `scripts/pr-resolve.test.mjs:965`: [tests] `RESOLVE_PR_FIELDS` is compared with a literal copy of itself; no test drives `listResolvable` to check its `gh pr list --json` call passes the constant.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: a scan CLI test reads the argv the `gh` stub received and checks `--json` is `RESOLVE_PR_FIELDS`.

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

### [x] [process] `enemy.library.ts:1886`: The Saint's Tithe (3 to 14 per card) and Pull Under (16/24 to 32/48) get harder, but mobile cannot… (PR #2386 review, 2026-12-26)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2386 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2386#issuecomment-8093114135). `axiomancer-mechanics/src/Enemy/enemy.library.ts:1886`: [control] The Saint's Tithe (3 to 14 per card) and Pull Under (16/24 to 32/48) get harder, but mobile cannot pay a Barnacle until 339.6, so app players get the harder Saint with no counterplay. The 69% figure comes from bots that can pay.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: no longer true: the app pays a Barnacle since 339.6 (c0e2b912, #2393): `CombatEncounterPanel.tsx` dispatches `payOffBarnacle`, the card shows `SACRIFICE <cost>`, and `CombatBoard.barnacle.test.tsx` "applied with no die it leaves the hand and takes the VITAE shown beside it" passes, so app players have the counterplay. No number changed.

### [x] [finding] `combat.cli.ts:321`: `rankedAutoCards` still ranks the Barnacle, so the `--auto` paid-play loop (about line 287) can… (PR #2386 review, 2026-12-26)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2386 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2386#issuecomment-8093114135). `axiomancer-mechanics/src/CLI/combat.cli.ts:321`: [a3:logic][a3:seams] `rankedAutoCards` still ranks the Barnacle, so the `--auto` paid-play loop (about line 287) can pick it. The engine refuses it, state does not change, and the loop spins until `safety` runs out. Only the wind-down drain was filtered.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-28: fixed: `rankedAutoCards` drops the Barnacle; `combat.cli.engine.test.ts` shows an all-Barnacle hand makes only pay-off plays (fails on the old code with refused plays).

### [x] [process] `combat.engine.ts:2336`: `BARNACLE_PLAY_REFUSAL` tells the player to SACRIFICE 15, but the app has no control to do so until… (PR #2386 review, 2026-12-26)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2386 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2386#issuecomment-8093114135). `axiomancer-mechanics/src/Combat/combat.engine.ts:2336`: [control] `BARNACLE_PLAY_REFUSAL` tells the player to SACRIFICE 15, but the app has no control to do so until 339.6.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: no longer true: the app pays a Barnacle since 339.6 (c0e2b912, #2393): `CombatEncounterPanel.tsx` dispatches `payOffBarnacle`, the card shows `SACRIFICE <cost>`, and `CombatBoard.barnacle.test.tsx` "applied with no die it leaves the hand and takes the VITAE shown beside it" passes, so the refusal's SACRIFICE 15 has a control.

### [x] [debt] `index.ts:105`: `payOffBarnacle` and `barnaclePayCost` have no mobile consumer, so only the CLI and sim can pay a… (PR #2386 review, 2026-12-26)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2386 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2386#issuecomment-8093114135). `axiomancer-mechanics/src/index.ts:105`: [a1:seams] `payOffBarnacle` and `barnaclePayCost` have no mobile consumer, so only the CLI and sim can pay a Barnacle.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: no longer true: `CombatEncounterPanel.tsx` consumes `payOffBarnacle` and `card-program.engine.ts` consumes `barnaclePayCost` (339.6, c0e2b912, #2393).

### [x] [tests] `combat.cli.ts:310`: No test covers the CLI `pay:<uid>` branch, the `payOff` dispatch, the `--auto` pay-off loop or the… (PR #2386 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2386 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2386#issuecomment-8093114135). `axiomancer-mechanics/src/CLI/combat.cli.ts:310`: [tests] No test covers the CLI `pay:<uid>` branch, the `payOff` dispatch, the `--auto` pay-off loop or the wind-down filter.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: a new `combat.cli.engine.test.ts` case picks the `pay:<uid>` row at the card prompt and pins the SACRIFICE and the card leaving the hand (fails with the `payOff` dispatch or the `[pay]` row removed). The `--auto` pay-off loop and the wind-down filter were already pinned by "--auto leaves a Barnacle-heavy hand to the pay-off", which fails with either removed.

### [x] [tests] `combat-cards.test.ts:23`: `parent-tests` reports could-not-fail: the edit only drops the description-length assertion, so the… (PR #2383 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2383 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2383#issuecomment-8088429374). `axiomancer-mobile/state/selectors/__tests__/combat-cards.test.ts:23`: [tests] `parent-tests` reports could-not-fail: the edit only drops the description-length assertion, so the remaining test passes without the change.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-27: fixed: a test pins each card's description to the engine's, red when the mapper blanks it.

### [x] [finding] `pr-resolve.mjs:534`: `headAge` is the head commit's committer time, not push or PR-open time, so a fresh PR whose commit… (PR #2407 review, 2026-12-26)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2407 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2407#issuecomment-8089580479). `scripts/pr-resolve.mjs:534`: [a1:logic][a1:seams][control] `headAge` is the head commit's committer time, not push or PR-open time, so a fresh PR whose commit predates a long local verify passes the ten-minute guard and gets a premature merge-of-main that restarts its checks.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: the head age is the lesser of the commit's age and the minutes since the PR's `updatedAt`.

### [x] [tests] `CombatBoard.program-cards.test.tsx:147`: The fit check asserts `2 * X_STEP_MIN_W + 4 <= 92` against a hard-coded 92, never the rendered card… (PR #2387 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2387 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2387#issuecomment-8088460614). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.program-cards.test.tsx:147`: [tests] The fit check asserts `2 * X_STEP_MIN_W + 4 <= 92` against a hard-coded 92, never the rendered card width, so it cannot fail if the card or buttons change.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-27: fixed: the fit check reads the rendered ribbon width, not a hard-coded 92.

### [x] [process] `HazardOverlays.tsx:313`: The detail card now grows with its effect sentences (`HazardCard.tsx:263` uses `minHeight` where it… (PR #2372 review, 2026-12-26)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2372 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2372#issuecomment-8081364735). `axiomancer-mobile/components/hazard/HazardOverlays.tsx:313`: [control] The detail card now grows with its effect sentences (`HazardCard.tsx:263` uses `minHeight` where it was a fixed `height`), but `H` at `HazardCard.tsx:256` still counts only two effect lines. In the flex:1 centred box above `HazardStatKey`, a two-effect card (for example RE-CAST plus a die, with a draw) can exceed the box at 375x667 and clip. The PR has no 375 screenshot and no test measures it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-27: looked at and left open: whether the detail card overflows depends on real text layout, which only a browser run measures.
- closed 2026-12-29: fixed: real: at 375x667 the PILGRIM'S BLESSING card was 745 px in a 481 px box (top at y -21, bottom at 724), and OATH, READ THE WIND, BALANCE POLE and SURE FOOTING overflowed too. The detail view now scrolls, tested in `HazardOverlays.test.tsx`.

### [x] [tests] `audit-flow.test.mjs:158`: A14's "the digest's entry carries the AUDIT line" is not proven by a test of an entry: the test… (PR #2396 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2396 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2396#issuecomment-8088367996). `scripts/audit-flow.test.mjs:158`: [tests] A14's "the digest's entry carries the AUDIT line" is not proven by a test of an entry: the test builds the entry from `flowLine()` itself and parses it, so it checks the parser and its own template.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-26: looked at and left open: no code writes a digest entry (the digest agent writes it from `skills/digest.md`), so a test of a real entry has nothing to run; the parser test is the closest proof.
- closed 2026-12-29: added a check of every digest entry dated after 2026-12-26: `Needs you` starts with the AUDIT line, and is the first section when it ends "not draining". No such entry is on main yet; the one on #2460 passes.

### [x] [tests] `audit-flow.test.mjs:155`: The skill-text regexes pin exact prose in `skills/digest.md`; they prove the wording exists, not… (PR #2396 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2396 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2396#issuecomment-8088367996). `scripts/audit-flow.test.mjs:155`: [tests] The skill-text regexes pin exact prose in `skills/digest.md`; they prove the wording exists, not that the line is first in `Needs you` of a real entry.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-26: looked at and left open: same as the :158 row, the entry is agent prose; the wording pin is the only check that can run.
- closed 2026-12-29: the skill text is the instruction, so its wording stays pinned; where the line lands in a real entry is now checked by the entry test in the same file.

### [x] [finding] `pr-file-meds.mjs:152`: The echo match is a bare substring of the test path, base name and tested file name against all… (PR #2375 review, 2026-12-26)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2375 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2375#issuecomment-8084776626). `scripts/pr-file-meds.mjs:152`: [a1:logic][a1:seams][control] The echo match is a bare substring of the test path, base name and tested file name against all ticked-row text, with no tie to a backfill and no word boundary. A genuine "could-not-fail" MED on a new test is dropped whenever the PR ticks any row naming the tested file, and a `pass` verdict is final. `a.ts` matches inside `data.ts`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-29: fixed: a name matches only whole, and only a ticked tests row counts as a backfill.

### [x] [tests] `CombatEncounterPanel.tsx:300`: The new `if (relicOnly) save()` in `applyHazardOutcome` has no test that fails without it; the… (PR #2380 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2380 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2380#issuecomment-8090679670). `axiomancer-mobile/components/combat/encounter/CombatEncounterPanel.tsx:300`: [tests] The new `if (relicOnly) save()` in `applyHazardOutcome` has no test that fails without it; the elite-relic test calls `settleEliteRelicAction` directly, so XP and shillings saved with the owed relic are unpinned.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-27: fixed: the endcombat-routing test saves a relic-only hazard win and reads the saved state.

### [x] [tests] `combat-round-looks.test.mjs:55`: The node test covers only the pure judges and a stub-page `bossCardFits`. (PR #2401 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2401 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2401#issuecomment-8089194210). `axiomancer-mobile/scripts/combat-round-looks.test.mjs:55`: [tests] The node test covers only the pure judges and a stub-page `bossCardFits`. The browser-side reads (`measureBossCard`, `watchFoeCells`, the `foe.hits/struck/ends/acted` wiring, the new `bossCards.length` fail) are untested here, and the PR says the two browser checks were never run. A wrong selector or counter would show only as a red or false-green CI run after merge.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-28: looked at and left open: `measureBossCard`, `watchFoeCells`, `takeFoeCells` and `waitForFoeRow` are now covered by stub-page cases in `combat-round-looks.test.mjs`; what stays is the wiring inside `combat-round-e2e.mjs` (`foe.hits/struck/ends/acted`) and `act1-walk-e2e.mjs` (`bossCards.length` fail), which are top-level browser scripts with no importable seam, so it needs a refactor or a browser run.
- closed 2026-12-29: settled by a browser run on main: `e2e:combat-round` seeds 16, 8, 3 passed and each foe printed rest cells, "flinched when hit" and "acted when the turn ended"; `e2e:act1-walk` passed and measured the boss title card. Both scripts also run in `verify-mobile`.

### [x] [process] `index.tsx:151`: The shadow guard `picture !== null && !wholePicture` also draws it under the goods moment's gold… (PR #2356 review, 2026-12-25)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2356 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2356#issuecomment-8072120484). `axiomancer-mobile/app/cache/index.tsx:151`: [control][tests] The shadow guard `picture !== null && !wholePicture` also draws it under the goods moment's gold hoard, and `cache-goods.png` was not re-stamped; the `cache-shadow` view and its condition also have no test. Gate on `vm.moment === 'choice'` or re-stamp, and pin it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-25: left open. The cache screen was redrawn on main after this row was filed (the chest and the hoard now stand in the place the cache was found), and the goods screenshot was re-stamped with the shadow under the hoard. Tests now pin the shadow present on the choice moment and absent on the card moment. Whether the hoard keeps the shadow is T's call on the look.
- closed 2026-12-27: T's ruling: the hoard keeps the shadow under it. The chest screen stays as it is.

### [ ] [tests] `PR body:15`: A7 is ticked `[x]` as "attaches its APK" but the named test never runs `main()`, and the PR body… (PR #2334 review, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2334 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2334#issuecomment-8056140939). `PR body:15`: [tests] A7 is ticked `[x]` as "attaches its APK" but the named test never runs `main()`, and the PR body says the v0.7.0 run did not happen.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-25: partly fixed: `main()` in `scripts/release-apk.mjs` runs under test now (refusal, upload, failed download, usage). Still open: The merged PR body cannot be edited into truth (not actionable), and the real v0.7.0 run needs EXPO_TOKEN and the network: not run; nothing records that it ever was.
- note 2026-12-29: looked at and left open: release v0.7.0 has no asset; the run needs T's EXPO_TOKEN (NEEDS_T `release-apk-run`).

### [x] [process] `SettingsBody.tsx:218`: `FEEDBACK_ENABLED` is always true but `sendFeedback` returns false with no request when… (PR #2332 review, 2026-12-25)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2332 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2332#issuecomment-8054913903). `axiomancer-mobile/components/settings/SettingsBody.tsx:218`: [control] `FEEDBACK_ENABLED` is always true but `sendFeedback` returns false with no request when `puzzleApiConfig()` is null (dev, web, builds before 163.2's token), so the row shows and every submit says "Not sent".
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-25: looked at and left open: a product choice for T. Hiding the row where no API is configured removes feedback from the TestFlight beta, which by design never gets the token; the other way is to give beta the token.
- closed 2026-12-27: T's ruling: hide it where it can't send. SETTINGS shows the FEEDBACK section only when the build carries the API's address and token (`canSendFeedback()`); dev, web and TestFlight builds don't show it.

### [x] [process] `index.tsx:281`: The description line is a full-width absolute Pressable with no height cap, over the top of the map. (PR #2249 review, 2026-12-24)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2249 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2249#issuecomment-8024619995). `axiomancer-mobile/app/(tabs)/exploration/index.tsx:281`: [control] The description line is a full-width absolute Pressable with no height cap, over the top of the map. Map nodes under it cannot be tapped until it is dismissed, and a long description may overlap the foot on a short screen. No test renders the layout.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-25: looked at and left open: the line is tap-to-dismiss by design, so it covers nodes while it is open. The longest shipped map description is 194 characters, so reaching the foot is unlikely (judged from length, not rendered). A height cap means clipping or scrolling, which is a layout choice for T.
- closed 2026-12-27: T's ruling: the description line stays as it is, shown until tapped away.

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

### [x] [finding] `glue.mjs:41`: `claudeStarts` pin is weaker than claimed: `([^\n]*)` swallows a second same-line `claude` start… (PR #2028 review, 2026-12-17)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2028 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2028#issuecomment-7823108052). `scripts/probe/glue.mjs:41`: [a1:logic][tests] `claudeStarts` pin is weaker than claimed: `([^\n]*)` swallows a second same-line `claude` start into the first start's args (confirmed by running it), `args` is only checked with `startsWith('probeArgs(')` so `probeArgs(...).concat([...])` passes, non-literal `claude` forms are not found, and a `claude` string in a block comment counts as a start.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-25: partly fixed: Block and trailing comments are blanked (strings kept), every quoted claude literal counts including two on a line, and args must be exactly one probeArgs(...) call. Still open: A command built without a `claude...` literal (string concatenation, a full path such as /usr/bin/claude) is still not found; a source-text pin cannot cover that. A literal held in a variable does now fail the pin.
- closed 2026-12-29: fixed: a `claude` given by a path now counts as a start; a command built by splitting the word itself is out of reach of a source-text pin.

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

### [x] [content] An upgrade changes nothing on Scarred Resolve (session 004320ff, 2026-12-24)
- category: content
- impact: 3
- ease: 4
- detail: both its lines read missing VITAE and print no number, since T's vote of 2026-12-23 (#2202). `card-upgrade-law.engine.test.ts` pins it with the other cards an upgrade cannot help, so a player can still spend an upgrade on one.
- next: T's call: give such cards something to grow, or stop offering them an upgrade.
- closed 2026-12-27: T's ruling: stop offering it. `Card.noUpgradeOffer` keeps Scarred Resolve out of the smith, the rest, the elite reward and the spare gift; a `+` copy in a save still plays. Sixteen more cards print the same text after an upgrade and are still offered one, listed as `noPayoff` in `card-upgrade-law.engine.test.ts`: T hasn't ruled on them.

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
