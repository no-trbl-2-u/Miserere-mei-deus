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

### [x] [loop-call] 2026-11-25 — the R11 watch is over: final counts, 2026-10-31 to 2026-11-25 — CLOSED via /oversight 2026-11-25
- call: T chose "measure, then remove". `skills/oversight.md` §3 item 10 and §5 "Standing question R11" are deleted (due 2026-11-11), with their row in `docs/nexus-deviations.md`. This row keeps the window's result.
- ticks that picked nothing: 1 of 35 `/march` ticks in `npm run telemetry -- --since 2026-10-31`. The `march` workflow is active on its 2-hourly cron (run 1085 on 2026-11-25), so telemetry may not hold every cloud tick.
- PRs stuck: 7 of 342 `loop:pr` PRs carried `loop:pr-stuck`; 341 merged, 0 open. `pr-autofix.yml` has 3919 runs in all, not split by window.
- shadow reviews: `pr-review.yml` has 2558 runs in all, not split by window; `not-pass` verdicts not counted.
- intake used: 14 `/plot` and 2 `/messy` skill calls in telemetry; 9 `phases: plot` commits and 1 `plan(<topic>):` commit.
- retros that fired: 8 `lessons: retro` commits, the last on 2026-11-06, against 181 `plan: close` and 32 `plan: phase X shipped` commits. The prefix is no longer what closers write (see the open `[process]` Retro row below), so this count does not say retros stopped. `plan/lessons.md`: 23 entries at `seen 2×` or more, 40 `guarded by` lines.
- reversible by T: restore both sections from `git show 3d41ec1c:skills/oversight.md`.

# Site audit — 2026-10-25

## Top 5 findings (scored)

### [3.6] CRITIQUE pass 100 [MED]: covered hand-fan names at 375 all read "A PLAIN …" (shipped on `loop/iterate-grey-rename`)
- category: external-critique
- impact: 6
- ease: 6
- next: `/iterate`: T ruled 2026-10-27 (via /oversight): rename the grey starters, dropping "A Plain" (see the `[content]` Pending row "Rename the grey starters"); BT2a A3's one-line names stand

### [3.0] CRITIQUE pass 89 [LOW]: the rest and cache spent-node line mixes tenses (picked; issue #911)
- category: external-critique
- impact: 3
- ease: 10
- next: shipped on `loop/iterate-rest-tense`

### [x] [2.4] CRITIQUE pass 100 [LOW]: the critique-drive hazard capture is unseeded (shipped db0dc4f6, `openScreenContext` injects the shared seeds)
- category: external-critique
- impact: 3
- ease: 8
- next: `/iterate`: inject a fixed seed with `minigame-seed-injector.mjs`

### [x] [2.1] CRITIQUE [LOW]: the opening hand never reaches the fight's event stream (BE2f) (shipped 13312468d, `fightRecorder.ts` stamps one `hand-drawn`)
- category: external-critique
- impact: 3
- ease: 7
- next: `/iterate`: the recorder stamps one `hand-drawn` at ms 0

## Pending

### [ ] [debt] `telemetry.mjs:471`: The gate needs a slash prompt, but the CI review and review-fix ticks (`pr-review.yml:293`, `:440`)… (PR #1993 review, 2026-12-17)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1993 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1993#issuecomment-7812560011). `.claude/hooks/telemetry.mjs:471`: [a1:seams][control] The gate needs a slash prompt, but the CI review and review-fix ticks (`pr-review.yml:293`, `:440`) open with a plain "Read .review-tooling/skills/review.md ..." prompt, so their reads now log `skill-file-read` instead of `verb-read`. A verb started through the Skill tool is demoted the same way.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [finding] `check-walk-testids.mjs:1`: The guard runs only in root `npm test` (verify-root), whose path filters omit… (PR #1991 review, 2026-12-17)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1991 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1991#issuecomment-7809358275). `scripts/check-walk-testids.mjs:1`: [a1:logic] The guard runs only in root `npm test` (verify-root), whose path filters omit `axiomancer-mobile/**`; a PR that cuts a testid from app source runs verify-mobile only, so the guard fires late (next scripts/docs PR or main push). Copy the `check-worklets.mjs` step in verify-mobile.yml.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [process] `99.25.md:23`: The new Guarded msys-rev-path line is about 650 bytes, over the 500-byte `footgunBytes` cap… (PR #1987 review, 2026-12-17)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1987 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1987#issuecomment-7800190469). `plan/pending/99.25.md:23`: [control] The new Guarded msys-rev-path line is about 650 bytes, over the 500-byte `footgunBytes` cap; `settle` may refuse the pending file so the footgun never moves to Guarded.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [finding] `check-msys-rev-path.mjs:10`: `REV_PATH` misses `HEAD~1:`, `HEAD^:`, `HEAD@{1}:`, quoted refs and `git -C dir show ref:path`… (PR #1987 review, 2026-12-17)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1987 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1987#issuecomment-7800190469). `scripts/check-msys-rev-path.mjs:10`: [a1:logic][a1:seams] `REV_PATH` misses `HEAD~1:`, `HEAD^:`, `HEAD@{1}:`, quoted refs and `git -C dir show ref:path`; green today, misses future writes.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `check-msys-rev-path.test.mjs:8`: No test pins the `git -C`, `--stat`, `~`/`^` or quoted-ref forms, which the guard misses or only… (PR #1987 review, 2026-12-17)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1987 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1987#issuecomment-7800190469). `scripts/check-msys-rev-path.test.mjs:8`: [tests] No test pins the `git -C`, `--stat`, `~`/`^` or quoted-ref forms, which the guard misses or only passes by accident.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `check-msys-rev-path.test.mjs:21`: Fence-state toggling is not pinned (no `~~~` or nested-fence case). (PR #1987 review, 2026-12-17)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1987 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1987#issuecomment-7800190469). `scripts/check-msys-rev-path.test.mjs:21`: [tests] Fence-state toggling is not pinned (no `~~~` or nested-fence case).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [finding] `loop-land.mjs:160`: `/Generated with/i` and `/Co-Authored-By/i` are unanchored, so prose like "Regenerated with ..."… (PR #1986 review, 2026-12-17)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1986 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1986#issuecomment-7797620793). `scripts/loop-land.mjs:160`: [a1:logic][control] `/Generated with/i` and `/Co-Authored-By/i` are unanchored, so prose like "Regenerated with ..." makes `land()` throw; the emoji class also misses U+26A0, U+2714 and U+274C.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [debt] `loop-land.mjs:179`: The guard is only in `land()`; skills/plot.md, iterate.lanes.md and march.lanes.md open PRs with a… (PR #1986 review, 2026-12-17)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1986 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1986#issuecomment-7797620793). `scripts/loop-land.mjs:179`: [a1:seams][control] The guard is only in `land()`; skills/plot.md, iterate.lanes.md and march.lanes.md open PRs with a raw `gh pr create`, so the footgun is marked guarded while those paths are not.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [process] `99.24.md:22`: The new Guarded footgun line is over the 500-byte `footgunBytes` cap, so settle may refuse the… (PR #1986 review, 2026-12-17)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1986 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1986#issuecomment-7797620793). `plan/pending/99.24.md:22`: [control] The new Guarded footgun line is over the 500-byte `footgunBytes` cap, so settle may refuse the pending file.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [finding] `check-checks-registered.mjs:16`: `MARK` matches any `verify-gate` text within 8 lines, so the `# exits 1 on a body the verify-gate… (PR #1985 review, 2026-12-17)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1985 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1985#issuecomment-7795254600). `scripts/check-checks-registered.mjs:16`: [a1:logic] `MARK` matches any `verify-gate` text within 8 lines, so the `# exits 1 on a body the verify-gate would fail` comment near `skills/iterate.lanes.md:528` and `skills/march.lanes.md:254` satisfies it. The two unguarded `--required --watch` lines pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [process] `99.23.md:23`: The replacement footgun line is over 1,000 bytes against `limits.footgunBytes` 500, so… (PR #1985 review, 2026-12-17)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1985 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1985#issuecomment-7795254600). `plan/pending/99.23.md:23`: [control] The replacement footgun line is over 1,000 bytes against `limits.footgunBytes` 500, so `footgunsRefusal` skips the pending file and the footgun never moves to Guarded.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [process] `review-fix.md:64`: A fix round may rewrite the body's `Retro:` token but touches no `plan/` file; from 2026-12-17… (PR #1962 review, 2026-12-16)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1962 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1962#issuecomment-7760420229). `skills/review-fix.md:64`: [control] A fix round may rewrite the body's `Retro:` token but touches no `plan/` file; from 2026-12-17 `pr-retro.mjs` fails a `footgun` body with no pending file in the PR, so a review-fix cannot file a trap and the skill does not say which token to write.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `pr-retro.test.mjs:191`: `dryRun` changed (label filter dropped, `created: RETRO_ALL_FROM`) and no test covers it; restoring… (PR #1957 review, 2026-12-16)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1957 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1957#issuecomment-7752188913). `scripts/pr-retro.test.mjs:191`: [tests] `dryRun` changed (label filter dropped, `created: RETRO_ALL_FROM`) and no test covers it; restoring the filter would pass the suite.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [debt] `DebugTriggerEncounter.tsx:81`: The seeded debug village event (typed `unknown`, unchanged by this PR so no inline comment) has no… (PR #1925 review, 2026-12-16)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1925 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1925#issuecomment-7705571567). `axiomancer-mobile/components/DebugTriggerEncounter.tsx:81`: [a3:seams][control] The seeded debug village event (typed `unknown`, unchanged by this PR so no inline comment) has no `description`; `selectVillageVM` now sets `hostLine`/`body` straight from `event.description`, so the DEBUG VILLAGE button shows an undefined host line at `app/village/index.tsx:112`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `quest.engine.test.ts:58`: The giver-line case asserts the description the fixture already carries, so it passes on the… (PR #1925 review, 2026-12-16)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1925 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1925#issuecomment-7705571567). `axiomancer-mobile/state/presenters/__tests__/quest.engine.test.ts:58`: [tests] The giver-line case asserts the description the fixture already carries, so it passes on the parent; nothing proves the `[content]` fallback is gone.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `village.engine.test.ts:259`: The `hostLine` assertion passes on the parent because the fixture now supplies a description; no… (PR #1925 review, 2026-12-16)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1925 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1925#issuecomment-7705571567). `axiomancer-mobile/state/presenters/__tests__/village.engine.test.ts:259`: [tests] The `hostLine` assertion passes on the parent because the fixture now supplies a description; no village without one is exercised.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `node-lines.test.ts:16`: `could-not-fail` against the merge base (declared guard test); it walks pool payloads only and… (PR #1925 review, 2026-12-16)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1925 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1925#issuecomment-7705571567). `axiomancer-mechanics/src/World/MapEvents/node-lines.test.ts:16`: [tests] `could-not-fail` against the merge base (declared guard test); it walks pool payloads only and never calls the presenters, so a returning presenter fallback would not be caught.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [process] `plot.md:242`: `pr-retro.mjs` reads `lesson:`/`needs-t:` slugs from the checkout holding the script; the snippet… (PR #1955 review, 2026-12-15)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1955 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1955#issuecomment-7748888018). `skills/plot.md:242`: [control] `pr-retro.mjs` reads `lesson:`/`needs-t:` slugs from the checkout holding the script; the snippet creates the branch in a separate worktree with no `cd`, so a new lessons row on the plot branch fails locally while the gate passes it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [finding] `retro-report.mjs:59`: countPrRetros matches only a bare `^Retro:`; the gate's retroLine (scripts/pr-retro.mjs:30) also… (PR #1954 review, 2026-12-15)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1954 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1954#issuecomment-7745934722). `scripts/plan/retro-report.mjs:59`: [a1:logic][a1:seams] countPrRetros matches only a bare `^Retro:`; the gate's retroLine (scripts/pr-retro.mjs:30) also accepts bullets, bold, any case, so such PRs are counted as none
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `retro-report.test.mjs:93`: No test runs retroReport with prs set or checks describeReport's PR lines or the skipped note (PR #1954 review, 2026-12-15)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1954 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1954#issuecomment-7745934722). `scripts/plan/retro-report.test.mjs:93`: [tests] No test runs retroReport with prs set or checks describeReport's PR lines or the skipped note
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `retro-report.mjs:88`: fetchPrs (gh call, parse, null fallback) is untested and no verify-* workflow covers scripts/ (PR #1954 review, 2026-12-15)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1954 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1954#issuecomment-7745934722). `scripts/plan/retro-report.mjs:88`: [tests] fetchPrs (gh call, parse, null fallback) is untested and no verify-* workflow covers scripts/
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `loop-pr.test.mjs:1488`: The `rowsGh` fake ignores `page` and returns fewer than 100 items, so the `getPages` paging loop is… (PR #1943 review, 2026-12-14) — closed 2026-12-15, a paging test with 150 PRs and 101 files lists the page-2 row
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1943 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1943#issuecomment-7718043007). `scripts/loop-pr.test.mjs:1488`: [tests] The `rowsGh` fake ignores `page` and returns fewer than 100 items, so the `getPages` paging loop is never exercised past page 1.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [finding] `aftermath-lines.engine.test.ts:53`: The new case passes on the merge base (`parent-tests`: could-not-fail), because the `text ?? (PR #1928 review, 2026-12-14)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1928 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1928#issuecomment-7704611786). `axiomancer-mechanics/src/Enemy/e2e/aftermath-lines.engine.test.ts:53`: The new case passes on the merge base (`parent-tests`: could-not-fail), because the `text ?? ''` change in `combat.engine.ts:1886` is already on `main`. This is a regression pin, not a test of a change. I checked that it reaches the `stages` path (`phases: undefined`), passes at the head, and would fail if the `?? ''` were dropped, since `text: ''` does not equal `undefined`. No `[x]` acceptance line depends on it.
- closed 2026-12-15: verified on `main`; the case is a regression pin for the `text ?? ''` change already on `main` (the review says it fails if `?? ''` is dropped). Not a defect, no code change.

### [x] [process] `foes-ledger.ts:26`: `seedFoes` reads only `journalEntry.id`, so an old save with `codex-green-jelly` in… (PR #1919 review, 2026-12-09)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1919 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1919#issuecomment-7564197912). `axiomancer-mechanics/src/Game/foes-ledger.ts:26`: [control] `seedFoes` reads only `journalEntry.id`, so an old save with `codex-green-jelly` in `unlockedEntries` now seeds the Jelly as felled, not spared, and nothing migrates it. The PR body states this as intended (177.31), so it is a known cost, not a defect.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `combat-log-history.engine.test.ts:118`: The presenter's new no-line banner branch (`e.text ?` in `combat-encounter.engine.ts`) has no test. (PR #1919 review, 2026-12-09)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1919 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1919#issuecomment-7564197912). `axiomancer-mobile/state/presenters/__tests__/combat-log-history.engine.test.ts:118`: [tests] The presenter's new no-line banner branch (`e.text ?` in `combat-encounter.engine.ts`) has no test. The only `stage-entered` log test still passes non-empty text.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `aftermath-lines.engine.test.ts:34`: Nothing runs `processBetweenPhases` on a stage with no text, so the `text ?? (PR #1919 review, 2026-12-09)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1919 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1919#issuecomment-7564197912). `axiomancer-mechanics/src/Enemy/e2e/aftermath-lines.engine.test.ts:34`: [tests] Nothing runs `processBetweenPhases` on a stage with no text, so the `text ?? ''` change in `combat.engine.ts` is unpinned. The new test only asserts `stage.text` is undefined on the data.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced. (shipped: `aftermath-lines.engine.test.ts` now drives `processBetweenPhases` on a text-less stage and pins `text: ''`, 2026-12-13)

### [x] [tests] `foes-ledger.engine.test.ts:49`: No test pins the claim that an old save's `codex-green-jelly` seeds no spared tally. (PR #1919 review, 2026-12-09)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1919 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1919#issuecomment-7564197912). `axiomancer-mechanics/src/Game/e2e/foes-ledger.engine.test.ts:49`: [tests] No test pins the claim that an old save's `codex-green-jelly` seeds no spared tally. The Jelly-to-Quay-Crab fixture swaps in this file and six others check nothing new.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [debt] `verify-prose.yml:14`: The push and pull_request path filters (lines 14 and 27 region) do not list… (PR #1918 review, 2026-12-09) — closed 2026-12-15, `story-beats.ts` and `Cards/library/*.cards.ts` added to both path filters; `check-prose.test.mjs` pins every surface
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1918 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1918#issuecomment-7559409664). `.github/workflows/verify-prose.yml:14`: [a2:seams] The push and pull_request path filters (lines 14 and 27 region) do not list `axiomancer-mechanics/src/Story/story-beats.ts`, which this PR makes a check-prose content surface; a later PR editing only that file never runs verify-prose. File is outside the diff, so no inline comment.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `story-so-far.test.ts:157`: The new ordering cases pass at the merge base; they pin existing ordering code, not the new beats. (PR #1918 review, 2026-12-09)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1918 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1918#issuecomment-7559409664). `axiomancer-mechanics/src/Story/story-so-far.test.ts:157`: [tests] The new ordering cases pass at the merge base; they pin existing ordering code, not the new beats.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-15: verified on `main`; the ordering cases (`story-so-far.test.ts:150-170`) pin the act, chapter, order sort that already shipped, as regression pins. Passing at the merge base is what a pin does, so this is not a defect and no code changes.

### [x] [process] `index.tsx:95`: `beatTitleRow` holds the beat title and the NEW mark, but `beatTitle` has no `flexShrink: 1` and… (PR #1917 review, 2026-12-09)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1917 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1917#issuecomment-7561335476). `axiomancer-mobile/app/story/index.tsx:95`: [control] `beatTitleRow` holds the beat title and the NEW mark, but `beatTitle` has no `flexShrink: 1` and `unread` has no `flexShrink: 0` (styles at lines 125 and 131). The memoir row sets both for the same pair. A long beat title at 375 wide can push the NEW mark off the edge. The only screenshot is the empty page, so nothing exercises it.
- next: shipped on `loop/iterate-story-title-shrink` (`flexShrink` on the beat title and the NEW mark)

### [ ] [tests] `foes.entry.screen.test.tsx:106`: `swipeEntryStep` has no direct test and the screen test never drags vertically or diagonally… (PR #1911 review, 2026-12-09)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1911 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1911#issuecomment-7559684468). `axiomancer-mobile/app/__tests__/foes.entry.screen.test.tsx:106`: [tests] `swipeEntryStep` has no direct test and the screen test never drags vertically or diagonally; removing the `dx < dy*SWIPE_DOMINANCE` guard passes every test, though that guard keeps a vertical scroll from stepping the entry.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [process] `ballot-kit.js:190`: likedAndReasons reads every `Word: ...` line including the sheet's `general: <text>` line; only… (PR #1916 review, 2026-12-09)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1916 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1916#issuecomment-7558199965). `plan/ballots/ballot-kit.js:190`: [control] likedAndReasons reads every `Word: ...` line including the sheet's `general: <text>` line; only `note:` is guarded, so a general note containing ` | liked: P-01a` or ` | reason: x` makes rowToDraft tick a phantom liked card or write a reason keyed `general`. Accept only slot-id lines.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [process] `ballot-kit.js:493`: `rowToDraft` carries no liked or reasons and the payload sends none, so applying a newer online row… (PR #1914 review, 2026-12-09)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1914 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1914#issuecomment-7557336837). `plan/ballots/ballot-kit.js:493`: [control] `rowToDraft` carries no liked or reasons and the payload sends none, so applying a newer online row leaves `.like` ticks and reasons as they were. A card can end up with both keep and liked ticked, and a device with no local draft loses them.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `ballot-kit.test.mjs:432`: The shell's exclusivity `change` handler, the `slotLine` glue and the `mount()` collect and restore… (PR #1914 review, 2026-12-09)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1914 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1914#issuecomment-7557336837). `scripts/ballot-kit.test.mjs:432`: [tests] The shell's exclusivity `change` handler, the `slotLine` glue and the `mount()` collect and restore of liked ticks and reasons have no behavioural test; only `cardVerdictLine` and the draft round trip are covered.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [finding] `index.tsx:134`: `onTouchEnd` runs `setPicked(swipeRegionIndex(...))` on every touch; a tap (dx=0) writes the stale… (PR #1909 review, 2026-12-09) — closed 2026-12-13, already fixed on main: `index.tsx:136` calls `setPicked` only when `next !== index`; tap test in `foes.screen.test.tsx`
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1909 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1909#issuecomment-7555617202). `axiomancer-mobile/app/foes/index.tsx:134`: [a1:logic] `onTouchEnd` runs `setPicked(swipeRegionIndex(...))` on every touch; a tap (dx=0) writes the stale render-time `index` and can overwrite a region tab's `onPress` `setPicked(i)`, snapping the tab back. Only call `setPicked` when the result differs from `index`.
- next: closed 2026-12-13, not reproduced: `app/foes/index.tsx:136` already guards `if (next !== index) setPicked(next)`.

### [x] [tests] `foes.screen.test.tsx:98`: No screen test renders the finished-region star (`foes-tab-<id>-finished`); only the view-model… (PR #1909 review, 2026-12-09) — closed 2026-12-13, already pinned on main: `foes.screen.test.tsx:156` asserts the `-finished` star
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1909 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1909#issuecomment-7555617202). `axiomancer-mobile/app/__tests__/foes.screen.test.tsx:98`: [tests] No screen test renders the finished-region star (`foes-tab-<id>-finished`); only the view-model flag is asserted, so dropping the star from `RegionTab` fails nothing.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `bestiary.test.ts:24`: `locked`, region `story`/`mercyStory` and cross-region `Bestiary` totals (the API 204.4 and 204.5… (PR #1907 review, 2026-12-09)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1907 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1907#issuecomment-7552561059). `axiomancer-mechanics/src/Game/bestiary.test.ts:24`: [tests] `locked`, region `story`/`mercyStory` and cross-region `Bestiary` totals (the API 204.4 and 204.5 read) are not asserted beyond region 0 with `locked: false`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `foes-ledger.engine.test.ts:60`: No test starts a new run or round-trips a save to show `codex.foes` survives; only `seedFoesLedger`… (PR #1907 review, 2026-12-09)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1907 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1907#issuecomment-7552561059). `axiomancer-mechanics/src/Game/e2e/foes-ledger.engine.test.ts:60`: [tests] No test starts a new run or round-trips a save to show `codex.foes` survives; only `seedFoesLedger` is tested, not the three load paths that call it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [finding] `status-depth.engine.test.ts:81`: The three new cases pass on the merge base (`parent-tests` reports could-not-fail), because the PR… (PR #1900 review, 2026-12-08)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1900 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1900#issuecomment-7514297931). `axiomancer-mechanics/src/Effects/e2e/status-depth.engine.test.ts:81`: The three new cases pass on the merge base (`parent-tests` reports could-not-fail), because the PR changes no source. They are regression pins on `evaluateInteractions`, which is already correct, so they can only fail on a future break. The PR body does not say this.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- resolved: 2026-12-08, not a defect: the cases are regression pins on `evaluateInteractions` (test-only by design, 2cf7cf8bb); they pass on `main` (7 of 7) and exist to fail on a future break

### [x] [tests] `card-round.test.mjs:131`: Both new cases pass at the merge base (`could-not-fail`), as expected for a test-only PR over… (PR #1897 review, 2026-12-08)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1897 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1897#issuecomment-7506073984). `scripts/skill-tune/card-round.test.mjs:131`: [tests] Both new cases pass at the merge base (`could-not-fail`), as expected for a test-only PR over existing `main()`. The no-file assertion is weak if today's tuning file already exists.
- next: shipped on `loop/iterate-card-round-nofile`: the dry-run test snapshots the tuning dir (mtime, size) and any existing file's content, so a rewrite fails it; the other half (could-not-fail over existing `main()`) is the intended pin, no change

### [x] [finding] `card-round.mjs:118`: parseDraft sets `why: ""`, so the judge sees a blank "Why:" on the draft only and can tell it from… (PR #1890 review, 2026-12-07)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1890 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1890#issuecomment-7492650677). `scripts/skill-tune/card-round.mjs:118`: [a1:logic][control] parseDraft sets `why: ""`, so the judge sees a blank "Why:" on the draft only and can tell it from the kept card; this biases keptWins and the before/after scores once the judge is measurable.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [process] `card-round.mjs:146`: keptWins judges a 2-card order with no worked examples, not the judge the 50% floor certified; also… (PR #1890 review, 2026-12-07)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1890 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1890#issuecomment-7492650677). `scripts/skill-tune/card-round.mjs:146`: [control][a1:logic] keptWins judges a 2-card order with no worked examples, not the judge the 50% floor certified; also an unparseable reply (-1) counts as "draft not beaten" and inflates scores.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `card-round.test.mjs:63`: The only measurable-path test covers the keep case; no test rejects a candidate that does not… (PR #1890 review, 2026-12-07) (shipped on `loop/iterate-card-round-test`, a tie is rejected)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1890 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1890#issuecomment-7492650677). `scripts/skill-tune/card-round.test.mjs:63`: [tests] The only measurable-path test covers the keep case; no test rejects a candidate that does not strictly beat the baseline or checks the held-out split.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `card-round.test.mjs:52`: `main()` and the CLI wiring (judge report read, floor, `dry` branch, proposal write) are untested. (PR #1890 review, 2026-12-07) (shipped on `loop/iterate-card-round-main`: the dry branch and arg checks are pinned; the live write path stays unpinned, it calls the model)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1890 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1890#issuecomment-7492650677). `scripts/skill-tune/card-round.test.mjs:52`: [tests] `main()` and the CLI wiring (judge report read, floor, `dry` branch, proposal write) are untested.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `retro-report.test.mjs:64`: could-not-fail: the retro-report fix is already on main (19206fedd) and this diff does not touch… (PR #1878 review, 2026-12-07) (shipped 19206fedd, #1883)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1878 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1878#issuecomment-7482549160). `scripts/plan/retro-report.test.mjs:64`: [tests] could-not-fail: the retro-report fix is already on main (19206fedd) and this diff does not touch `retro-report.mjs`, so the test is a regression pin and PR body Finding 1 credits this PR with a fix main already has
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `status-depth.engine.test.ts:40`: The positive `evaluateInteractions` test (poison + bleed gives amplify_damage 1.5x) was deleted. (PR #1861 review, 2026-12-07)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1861 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1861#issuecomment-7464030954). `axiomancer-mechanics/src/Effects/e2e/status-depth.engine.test.ts:40`: [tests] The positive `evaluateInteractions` test (poison + bleed gives amplify_damage 1.5x) was deleted. The registry is now empty, so the "Registry integrity" tests pass vacuously and nothing fails if the interaction machinery breaks on a non-empty registry.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `status-depth-selectors.engine.test.ts:108`: Only the empty case is pinned; `getActiveDotAmplifications` and the combo path stay but no test… (PR #1861 review, 2026-12-07)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1861 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1861#issuecomment-7464030954). `axiomancer-mechanics/src/Combat/e2e/status-depth-selectors.engine.test.ts:108`: [tests] Only the empty case is pinned; `getActiveDotAmplifications` and the combo path stay but no test drives a live combo.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [ ] [tests] `PIERCE"`: The line names no test or script that asserts the engine kind, flag or state is gone; only the… (PR #1861 review, 2026-12-07)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1861 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1861#issuecomment-7464030954). `PR body:Acceptance "Engine faces RIPOSTE/FORETELL/PIERCE"`: [tests] The line names no test or script that asserts the engine kind, flag or state is gone; only the glossary half is backed (`keywords.test.ts`). The "no `debuff_bleed`" line is likewise unbacked, and `debuff_bleed` strings remain in `hazard-pattern-combat.engine.test.ts:166` and `tooltip.engine.test.ts:200`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [finding] `combat.attribution.ts:162`: The new doc says a tick logs the whole hit, overkill included, but ticks are logged clamped to the… (PR #1880 review, 2026-12-07)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1880 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1880#issuecomment-7471241021). `axiomancer-mechanics/src/Combat/combat.attribution.ts:162`: [a1:logic] The new doc says a tick logs the whole hit, overkill included, but ticks are logged clamped to the HP that left the bar (`effects.ts` processDamageOverTime, and the storm and elemental ticks in `combat.card-program.ts`). The `CombatSummary.fellingDamage` doc points here and inherits it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [process] `TooltipProvider.tsx:249`: The scrim is last in the JSX but has `zIndex: -1`; React Native reorders z-indexed siblings on iOS… (PR #1879 review, 2026-12-07)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1879 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1879#issuecomment-7470737574). `axiomancer-mobile/components/tooltip/TooltipProvider.tsx:249`: [control] The scrim is last in the JSX but has `zIndex: -1`; React Native reorders z-indexed siblings on iOS and Android, so a screen reader may still reach Dismiss first. The new test checks only JSX order and `zIndex < 0`. Plausible, not run on a device.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- resolved: 2026-12-07, not reproduced on `main` (fixed by 19ecedb6f and 025881382: the scrim sits first in the JSX, the gloss label joins each section title, `fellingDamageOf` reads `riposte-fired`)

### [x] [process] `retro-report.mjs:57`: The report reads each pending close from the commit that first added it, so a `retro:` line added… (PR #1870 review, 2026-12-07)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1870 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1870#issuecomment-7468359752). `scripts/plan/retro-report.mjs:57`: [control] The report reads each pending close from the commit that first added it, so a `retro:` line added in a later commit on the branch is never seen and the close still counts as having none; the count may never reach 0.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `retro-local.test.mjs:139`: No test shows plan-check fails a late close with no `retro:`; `runCheck` is only run on the clean… (PR #1870 review, 2026-12-07) (shipped: runCheck on a scratch repo with a late close, tested)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1870 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1870#issuecomment-7468359752). `scripts/plan/retro-local.test.mjs:139`: [tests] No test shows plan-check fails a late close with no `retro:`; `runCheck` is only run on the clean tree, so removing the `view.problems` wiring would still pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [finding] `combat.attribution.ts:166`: `fellingDamageOf` skips `riposte-fired`, which can fell the foe; the walk then returns an older hit… (PR #1874 review, 2026-12-07)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1874 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1874#issuecomment-7469535015). `axiomancer-mechanics/src/Combat/combat.attribution.ts:166`: [a5:logic][a5:seams][control] `fellingDamageOf` skips `riposte-fired`, which can fell the foe; the walk then returns an older hit or null and `victoryLineFor` plays the wrong tier (ironic on null).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- resolved: 2026-12-07, not reproduced on `main` (fixed by 19ecedb6f and 025881382: the scrim sits first in the JSX, the gloss label joins each section title, `fellingDamageOf` reads `riposte-fired`)

### [x] [tests] `playtest-guides.test.mjs:371`: The changed test is `could-not-fail`: it only builds an orphan fixture and passes at the merge base. (PR #1874 review, 2026-12-07) (shipped 19ecedb6f, #1879: a test that fails on the old guides)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1874 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1874#issuecomment-7469535015). `scripts/playtest-guides.test.mjs:371`: [tests] The changed test is `could-not-fail`: it only builds an orphan fixture and passes at the merge base.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `CombatRewardsOverlay.test.tsx:243`: The "two plate buttons" test passes on the merge base (could-not-fail): the plate labels already… (PR #1871 review, 2026-12-07) (obsolete: a regression pin for behaviour main already had; the finding is about the PR's evidence, nothing in the tree to fix)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1871 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1871#issuecomment-7468623744). `axiomancer-mobile/components/combat/encounter/__tests__/CombatRewardsOverlay.test.tsx:243`: [tests] The "two plate buttons" test passes on the merge base (could-not-fail): the plate labels already existed and only the test changed. It is the only test the "Plate buttons" acceptance line names. It is a regression guard, not a test of this change.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [finding] `TooltipProvider.tsx:242`: Backdrop keeps `accessible={false}` while gaining a button role and `Dismiss` label, so it is not a… (PR #1868 review, 2026-12-07)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1868 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1868#issuecomment-7467949462). `axiomancer-mobile/components/tooltip/TooltipProvider.tsx:242`: [a1:logic] Backdrop keeps `accessible={false}` while gaining a button role and `Dismiss` label, so it is not a focus stop and the label is never read; the test only reads props.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- resolved: 2026-12-07, not reproduced on `main` (fixed by 19ecedb6f and 025881382: the scrim sits first in the JSX, the gloss label joins each section title, `fellingDamageOf` reads `riposte-fired`)

### [x] [finding] `CombatEncounterPanel.tsx:1187`: Gloss scrim label joins `def`/`more` but drops `s.title`, which the plaque prints for every section… (PR #1868 review, 2026-12-07)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1868 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1868#issuecomment-7467949462). `axiomancer-mobile/components/combat/encounter/CombatEncounterPanel.tsx:1187`: [a4:logic][a4:seams] Gloss scrim label joins `def`/`more` but drops `s.title`, which the plaque prints for every section after the first; the second and later terms are read unnamed.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- resolved: 2026-12-07, not reproduced on `main` (fixed by 19ecedb6f and 025881382: the scrim sits first in the JSX, the gloss label joins each section title, `fellingDamageOf` reads `riposte-fired`)

### [x] [tests] `CombatRewardsOverlay.test.tsx:233`: "the two plate buttons are buttons that carry a name" passes at the merge base (could-not-fail); PR… (PR #1868 review, 2026-12-07) (obsolete: a regression pin for behaviour main already had; the finding is about the PR's evidence, nothing in the tree to fix)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1868 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1868#issuecomment-7467949462). `axiomancer-mobile/components/combat/encounter/__tests__/CombatRewardsOverlay.test.tsx:233`: [tests] "the two plate buttons are buttons that carry a name" passes at the merge base (could-not-fail); PR body A2 names this file.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [debt] `march.lanes.md:116`: The text says `/digest`'s gate treats an open `loop/digest-*` PR as not due, but `skills/digest.md`… (PR #1867 review, 2026-12-06) (shipped c5e8eb985, #1869)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1867 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1867#issuecomment-7467448866). `skills/march.lanes.md:116`: [a1:seams][control] The text says `/digest`'s gate treats an open `loop/digest-*` PR as not due, but `skills/digest.md` never calls `inflight` and no digest gate is added; an open digest PR from last night lets tonight's tick open a second one on a new date slug.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `loop-pr.test.mjs:666`: The `inflight <verb>` CLI mode (exit 0/1/64) and the new `cap` "outside the cap" output are never… (PR #1867 review, 2026-12-06) (shipped c5e8eb985, #1869; the cap output is gone)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1867 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1867#issuecomment-7467448866). `scripts/loop-pr.test.mjs:666`: [tests] The `inflight <verb>` CLI mode (exit 0/1/64) and the new `cap` "outside the cap" output are never executed; only `inFlight()` and skill prose are tested.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `reports.test.ts:257`: A3 test and the NULL-fixture test (line 312) are `could-not-fail` under parent-tests: the PR… (PR #1860 review, 2026-12-06) (obsolete: the PR changed no product code, so its tests are regression pins by design; nothing in the tree to fix)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1860 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1860#issuecomment-7463304778). `backend/test/reports.test.ts:257`: [tests] A3 test and the NULL-fixture test (line 312) are `could-not-fail` under parent-tests: the PR changes no product code, so they pass at the merge base. The mutation runs in the PR body are the only evidence they can fail.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [finding] `equipment-loadout.engine.test.ts:73`: Could-not-fail: passes on the merge base (parent-tests), since the `replaceIndex` removal already… (PR #1853 review, 2026-12-06) (obsolete: a regression pin for the already-shipped replaceIndex removal; nothing in the tree to fix)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1853 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1853#issuecomment-7462981654). `axiomancer-mechanics/src/Character/e2e/equipment-loadout.engine.test.ts:73`: Could-not-fail: passes on the merge base (parent-tests), since the `replaceIndex` removal already shipped; a regression pin, no `[x]` acceptance line depends on it alone.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [finding] `item-grant.engine.test.ts:253`: Could-not-fail: same, the alias test passes on the merge base; it only guards a future… (PR #1853 review, 2026-12-06) (obsolete: a regression pin for the already-shipped replaceIndex removal; nothing in the tree to fix)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1853 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1853#issuecomment-7462981654). `axiomancer-mechanics/src/Items/e2e/item-grant.engine.test.ts:253`: Could-not-fail: same, the alias test passes on the merge base; it only guards a future re-acceptance of `replaceIndex`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [finding] `item-reward.engine.test.ts:259`: Could-not-fail: the position offer -> VM -> commit test passes on the merge base; it only guards a… (PR #1853 review, 2026-12-06) (obsolete: a regression pin for already-shipped threading; nothing in the tree to fix)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1853 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1853#issuecomment-7462981654). `axiomancer-mobile/state/e2e/item-reward.engine.test.ts:259`: Could-not-fail: the position offer -> VM -> commit test passes on the merge base; it only guards a later break of the threading.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [finding] `tooltip.engine.test.ts:199`: Could-not-fail: the accent test passes on the merge base, since `accentForEffect` already derives… (PR #1853 review, 2026-12-06) (obsolete: a regression pin, accentForEffect already derived from the DoT accent; nothing in the tree to fix)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1853 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1853#issuecomment-7462981654). `axiomancer-mobile/state/presenters/__tests__/tooltip.engine.test.ts:199`: Could-not-fail: the accent test passes on the merge base, since `accentForEffect` already derives from `damageOverTime.accent`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [process] `state-fixture.builder.ts:107`: `sceneSeen` is true only when `getNodeScene` exists, so a fixture placed on a scene-less fight node… (PR #1837 review, 2026-12-06)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1837 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1837#issuecomment-7459909232). `axiomancer-mechanics/src/Game/fixtures/state-fixture.builder.ts:107`: [control] `sceneSeen` is true only when `getNodeScene` exists, so a fixture placed on a scene-less fight node is not marked seen. Once an arrival line is approved, `resolveMapEvent` plays the arrival card before the staged fight. Latent today: every line is a `[content]` placeholder.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- resolved: 2026-12-08, not reproduced on `main`: b5d370aca marks the named node's before-slot seen whether or not it has a scene (`state-fixture.builder.ts:106`, `sceneSeen = target.node !== undefined`)

### [x] [tests] `claude-shim.test.mjs:59`: The fake-mode test is titled "with no model call" but never asserts the real CLI was not run (the… (PR #1806 review, 2026-12-06) — closed 2026-12-06
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1806 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1806#issuecomment-7456859860). `scripts/skill-tune/claude-shim.test.mjs:59`: [tests] The fake-mode test is titled "with no model call" but never asserts the real CLI was not run (the rig's `$ARGV_OUT` is not checked absent); a fake branch that printed the canned reply and then also exec'd the real CLI would still pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `item-reward.engine.test.ts:362`: No mobile test passes `position` through offerItemReward, commitItemReward or selectItemRewardVM… (PR #1820 review, 2026-12-05) — closed 2026-12-06
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1820 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1820#issuecomment-7434048184). `axiomancer-mobile/state/e2e/item-reward.engine.test.ts:362`: [tests] No mobile test passes `position` through offerItemReward, commitItemReward or selectItemRewardVM, so the queue-entry rename `replaceIndex` -> `position` is pinned by nothing; a mismatch would silently fall back to the default last-relic swap.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `item-grant.engine.test.ts:241`: Could-not-fail: passes on the merge base, which already accepted `position`; nothing asserts the… (PR #1820 review, 2026-12-05) — closed 2026-12-06
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1820 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1820#issuecomment-7434048184). `axiomancer-mechanics/src/Items/e2e/item-grant.engine.test.ts:241`: [tests] Could-not-fail: passes on the merge base, which already accepted `position`; nothing asserts the `replaceIndex` alias is gone. Expected for a pure removal.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `equipment-loadout.engine.test.ts:62`: Could-not-fail: same as above for the relic position swap case. (PR #1820 review, 2026-12-05) — closed 2026-12-06
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1820 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1820#issuecomment-7434048184). `axiomancer-mechanics/src/Character/e2e/equipment-loadout.engine.test.ts:62`: [tests] Could-not-fail: same as above for the relic position swap case.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `tooltip.engine.test.ts:318`: Passes on the parent; nothing asserts the accent `accentForEffect` derives from… (PR #1819 review, 2026-12-05) — closed 2026-12-06
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1819 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1819#issuecomment-7432313769). `axiomancer-mobile/state/presenters/__tests__/tooltip.engine.test.ts:318`: [tests] Passes on the parent; nothing asserts the accent `accentForEffect` derives from `damageOverTime.accent`, so a missed rename would fall back to neutral unnoticed.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [process] `actions.ts:1687`: On the quest-node path `pendingArrival` is already cleared when the save runs, so the slot records… (PR #1814 review, 2026-12-04) (shipped 4a34a87ad, #1863: pendingArrival is restored before the save)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1814 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1814#issuecomment-7421760811). `axiomancer-mobile/state/actions.ts:1687`: [control] On the quest-node path `pendingArrival` is already cleared when the save runs, so the slot records nothing owed on an unspent quest node. After a kill the quest screen is not re-offered until the node is tapped again. This contradicts the `saveIfQuestsMoved` docstring, and no test reloads the slot.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- plotted: QA1a (198.1) in spec 198 (2026-12-06, T triage)

### [x] [tests] `quest-save-lands.CA1b.engine.test.ts:149`: The bw-l5 case passes without the fix, so the arrival-settle half of A5 has no fix-sensitive test. (PR #1814 review, 2026-12-04) — closed 2026-12-06
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1814 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1814#issuecomment-7421760811). `axiomancer-mobile/state/persistence/e2e/quest-save-lands.CA1b.engine.test.ts:149`: [tests] The bw-l5 case passes without the fix, so the arrival-settle half of A5 has no fix-sensitive test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `quest-save-lands.CA1b.engine.test.ts:137`: Only the reach-tick assertion in the bw-c2 case depends on the fix. (PR #1814 review, 2026-12-04) — closed 2026-12-06
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1814 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1814#issuecomment-7421760811). `axiomancer-mobile/state/persistence/e2e/quest-save-lands.CA1b.engine.test.ts:137`: [tests] Only the reach-tick assertion in the bw-c2 case depends on the fix. The turn-in and accept steps likely save on their own, so the 'A4 + A5' label overstates what it proves.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `CombatEncounterPanel.play-hint.test.tsx:74`: The "reload" only remounts over the same in-memory store, so the test never checks that `save()`… (PR #1813 review, 2026-12-04) — closed 2026-12-06
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1813 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1813#issuecomment-7418306565). `axiomancer-mobile/components/combat/encounter/__tests__/CombatEncounterPanel.play-hint.test.tsx:74`: [tests] The "reload" only remounts over the same in-memory store, so the test never checks that `save()` ran or that the slot holds `ui:card-staged`; removing the `save()` call would still pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [finding] `narrate-round.mjs:107`: The regex fix is correct, but it sits inline in `main()` and no test covers the rerun path, so… (PR #1802 review, 2026-12-02) (shipped: `skillOptBodyOf` exported, tested in round.test.mjs)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1802 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1802#issuecomment-7337594066). `scripts/skill-tune/narrate-round.mjs:107`: [a1:logic][tests] The regex fix is correct, but it sits inline in `main()` and no test covers the rerun path, so reintroducing the `/m` + `$` bug would pass every test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `card-score.test.mjs:1`: Nothing tests the `card-judge.mjs` CLI path (ledger load, rulings lookup, cap wiring, report… (PR #1791 review, 2026-12-01) (shipped: the CLI dry run and the --cap guard are tested in card-score.test.mjs)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1791 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1791#issuecomment-7307378011). `scripts/skill-tune/card-score.test.mjs:1`: [tests] Nothing tests the `card-judge.mjs` CLI path (ledger load, rulings lookup, cap wiring, report write), and `scripts/` is on no `verify-*` workflow.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [finding] `reports.ts:442`: `WORN_UNKNOWN_SQL` tests `signatures_json IS NULL`, but migration 0005 made the column `NOT NULL… (PR #1789 review, 2026-12-01) (shipped: ADR-0004 states the NOT NULL caveat)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1789 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1789#issuecomment-7301185322). `backend/src/reports.ts:442`: [a1:logic][control] `WORN_UNKNOWN_SQL` tests `signatures_json IS NULL`, but migration 0005 made the column `NOT NULL DEFAULT '[]'`, so `fightsWornUnknown` is always 0 on the live D1 and the ADR paragraph at `docs/adr/0004-play-log-reports.md:56` states the behaviour without that caveat. The PR discloses it and files a note, so it is held at MED (the control reader rated it HIGH).
- moved: the file is now `backend/docs/adr/ADR-0004-play-log-reports.md` (the ADRs moved into their package folders, 2026-12-01).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [process] `0004-play-log-reports.md:38`: The old sentence "A play with no draw before it counts from 0" and the closed form `held = Σp − Σd… (PR #1789 review, 2026-12-01) (shipped: the ADR sentence now reads matched plays only)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1789 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1789#issuecomment-7301185322). `docs/adr/0004-play-log-reports.md:38`: [control] The old sentence "A play with no draw before it counts from 0" and the closed form `held = Σp − Σd + max(0, draws − plays) × F` stay, while the SQL now subtracts `unmatched_ends` and the new paragraph says unmatched plays are left out of `held`; the ADR contradicts itself.
- moved: the file is now `backend/docs/adr/ADR-0004-play-log-reports.md` (the ADRs moved into their package folders, 2026-12-01).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `reports.test.ts:249`: `fightsWornUnknown` is only asserted as 0; no fixture can seed a NULL, so a constant-0 query would… (PR #1789 review, 2026-12-01) — closed 2026-12-06
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1789 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1789#issuecomment-7301185322). `backend/test/reports.test.ts:249`: [tests] `fightsWornUnknown` is only asserted as 0; no fixture can seed a NULL, so a constant-0 query would pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `reports.test.ts:118`: The OLDHAND fixtures never reach the multi-exit logic (`rnk`, `drawn_before`, `gap`) or the… (PR #1789 review, 2026-12-01) — closed 2026-12-06
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1789 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1789#issuecomment-7301185322). `backend/test/reports.test.ts:118`: [tests] The OLDHAND fixtures never reach the multi-exit logic (`rnk`, `drawn_before`, `gap`) or the unmatched-scrap path.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [finding] `narrate-round.mjs:107`: The `/m` flag makes `$` match at the end of the first line, so a non-dry rerun rewrites… (PR #1785 review, 2026-11-30)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1785 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1785#issuecomment-7295637310). `scripts/skill-tune/narrate-round.mjs:107`: [a1:logic][a1:seams][control] The `/m` flag makes `$` match at the end of the first line, so a non-dry rerun rewrites `engine-trial.md` with only the first line of the SkillOpt section (417 of about 10,300 chars). Drop `/m` or use `(?![\s\S])`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `claude-shim.sh:1`: The shim is the only enforcer of the 100-call cap for the SkillOpt round (exit 97, forced `--model… (PR #1785 review, 2026-11-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1785 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1785#issuecomment-7295637310). `scripts/skill-tune/skillopt/claude-shim.sh:1`: [tests] The shim is the only enforcer of the 100-call cap for the SkillOpt round (exit 97, forced `--model sonnet`) and nothing tests it; `scripts/` has no `verify-*` workflow.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced. (shipped: `claude-shim.test.mjs` pins the cap refusal, the forced model and the fake replies)

### [x] [tests] `pr-file-meds.test.mjs:396`: The unknown-before branches are untested: a well-formed sha missing from the repo (`isCommit`… (PR #1780 review, 2026-11-30) (shipped: the missing-sha and force-push lookbackBase cases are tested in `scripts/pr-file-meds.test.mjs`)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1780 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1780#issuecomment-7294610479). `scripts/pr-file-meds.test.mjs:396`: [tests] The unknown-before branches are untested: a well-formed sha missing from the repo (`isCommit` guard) and a real commit unrelated to after~30 (the `--is-ancestor` catch, a force-push) are never passed, so inverting either would still pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [finding] `strip-comments.mjs:62`: On CRLF files `ownLine` and `blankLineAt` fail on the trailing `\r`, so every comment-only line… (PR #1783 review, 2026-11-30) (fixed in the #1783 follow-up PR: `[ \t\r]` in both checks, same-line comments merged; CRLF and same-line tests in `scripts/strip-comments.test.mjs`)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1783 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1783#issuecomment-7294675861). `scripts/strip-comments.mjs:62`: [a1:logic][a1:seams][control] On CRLF files `ownLine` and `blankLineAt` fail on the trailing `\r`, so every comment-only line leaves a blank line behind (`x\r\n// c\r\ny\r\n` gives `x\r\n\r\ny\r\n`); two comments sharing one own line do the same.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [process] `AUDIT.md:75`: The tick note on the ADR 0004 row cites regression tests, but that row was fixed by a docs edit… (PR #1783 review, 2026-11-30) (fixed in the #1783 follow-up PR: the tick note now names the two doc edits)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1783 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1783#issuecomment-7294675861). `plan/AUDIT.md:75`: [control] The tick note on the ADR 0004 row cites regression tests, but that row was fixed by a docs edit that no test covers.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `strip-comments.test.mjs:51`: The anchored `DIRECTIVE` regex is tested only for the prose-is-stripped case; `lexicon-ok`… (PR #1783 review, 2026-11-30) (fixed in the #1783 follow-up PR: the cases are pinned in `scripts/strip-comments.test.mjs`)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1783 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1783#issuecomment-7294675861). `scripts/strip-comments.test.mjs:51`: [tests] The anchored `DIRECTIVE` regex is tested only for the prose-is-stripped case; `lexicon-ok` mid-comment and the kept directive forms are unpinned.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `strip-comments.test.mjs:31`: The rewritten own-line/trailing edit has no test for a comment at file start, a last-line comment… (PR #1783 review, 2026-11-30) (fixed in the #1783 follow-up PR: the cases are pinned in `scripts/strip-comments.test.mjs`)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1783 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1783#issuecomment-7294675861). `scripts/strip-comments.test.mjs:31`: [tests] The rewritten own-line/trailing edit has no test for a comment at file start, a last-line comment with no trailing newline, two comments on one line, or CRLF.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [finding] `strip-comments.mjs:29`: JSX text starting with `//` or `/*` is read as a comment; `<p>// x</p>` strips to `<p>`, breaking… (PR #1782 review, 2026-11-30) (fixed in the #1782 follow-up PR: regression tests in `scripts/strip-comments.test.mjs` and `scripts/check-comments.test.mjs`)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1782 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1782#issuecomment-7294457824). `scripts/strip-comments.mjs:29`: [a2:logic] JSX text starting with `//` or `/*` is read as a comment; `<p>// x</p>` strips to `<p>`, breaking valid JSX (same scan feeds `check-comments.mjs`).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [finding] `strip-comments.mjs:56`: Blank-line collapse and trailing-space trim run on raw lines, so they rewrite multi-line template… (PR #1782 review, 2026-11-30) (fixed in the #1782 follow-up PR: regression tests in `scripts/strip-comments.test.mjs` and `scripts/check-comments.test.mjs`)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1782 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1782#issuecomment-7294457824). `scripts/strip-comments.mjs:56`: [a2:logic] Blank-line collapse and trailing-space trim run on raw lines, so they rewrite multi-line template literal and string contents.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [process] `0004-play-log-reports.md:83`: Points to spec 192 (plot PR #1781), which is not on main; the six excuses are tracked nowhere else… (PR #1782 review, 2026-11-30) (fixed in the #1782 follow-up PR: `docs/adr/0004-play-log-reports.md` and `docs/comment-audit/backend.md` name the audit table as the excuses' record of truth until #1781 merges)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1782 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1782#issuecomment-7294457824). `docs/adr/0004-play-log-reports.md:83`: [control] Points to spec 192 (plot PR #1781), which is not on main; the six excuses are tracked nowhere else until it merges.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `check-comments.test.mjs:90`: `--ratchet` and `--ratchet-add` write the budget file and have no test. (PR #1782 review, 2026-11-30) (fixed in the #1782 follow-up PR: regression tests in `scripts/strip-comments.test.mjs` and `scripts/check-comments.test.mjs`)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1782 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1782#issuecomment-7294457824). `scripts/check-comments.test.mjs:90`: [tests] `--ratchet` and `--ratchet-add` write the budget file and have no test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [finding] `pr-file-meds.mjs:296`: `lookbackBase` returns `after~30` without comparing it with `before` (its comment says "the older… (PR #1761 review, 2026-11-30)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1761 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1761#issuecomment-7209932076). `scripts/pr-file-meds.mjs:296`: [a1:logic][a1:seams][control][tests] `lookbackBase` returns `after~30` without comparing it with `before` (its comment says "the older of"), so a push of more than 30 first-parent commits scans fewer commits than before; and no test covers `lookbackBase` or its fallbacks.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `PR body:3`: The PR body has no `## Acceptance` section; the only verification named is the unchanged 25-test… (PR #1761 review, 2026-11-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1761 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1761#issuecomment-7209932076). `PR body:3`: [tests] The PR body has no `## Acceptance` section; the only verification named is the unchanged 25-test suite, which passes with or without the re-scan.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [process] `inventory.engine.ts:292`: The three-digit step does nothing for long labels (PHIALS, SEALED): they already sit at 8 for… (PR #1768 review, 2026-11-29) — closed 2026-11-29 (by design: the floor of 8 is deliberate, the comment says so, and a three-digit count on the PHIALS or SEALED tab is not reachable in Act 1)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1768 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1768#issuecomment-7260925217). `axiomancer-mobile/state/presenters/inventory.engine.ts:292`: [control] The three-digit step does nothing for long labels (PHIALS, SEALED): they already sit at 8 for counts of 10 to 99, and `Math.max(9 - 2, 8)` is 8 again at 100 and above, so the wider badge gets no extra room where the row is tightest. The new test pins this.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [finding] `InventoryTabs.tsx:43`: A one-pixel step-down may not stop the clip at 375 wide (estimated about 28 px left for a SEALED… (PR #1765 review, 2026-11-29) — closed 2026-11-30 (same finding as the #1768 row above: the step is an estimate, the floor of 8 is deliberate, and a SEALED count of 10+ is not reachable in Act 1; the render test is PR #1766)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1765 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1765#issuecomment-7254781446). `axiomancer-mobile/components/inventory/InventoryTabs.tsx:43`: [a2:logic][control] A one-pixel step-down may not stop the clip at 375 wide (estimated about 28 px left for a SEALED label that needs about 36 px at 8 px). `adjustsFontSizeToFit` is a no-op on web, no render was checked, and a three-digit all/STUFF badge gets no further step.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `InventoryTabs.test.tsx:206`: The new assertions call `tabLabelSize` directly; no test renders `InventoryTabs` with a count of 10… (PR #1765 review, 2026-11-29)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1765 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1765#issuecomment-7254781446). `axiomancer-mobile/components/inventory/__tests__/InventoryTabs.test.tsx:206`: [tests] The new assertions call `tabLabelSize` directly; no test renders `InventoryTabs` with a count of 10 or more, so reverting the `t.count` wiring leaves the suite green.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced. (shipped on `loop/iterate-tabs-count-render`: a render test with a count of 12)

### [x] [process] `InventoryTabs.tsx:43`: The label size depends on label length only; a count of 10 or more widens the non-shrinking badge… (PR #1764 review, 2026-11-29)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1764 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1764#issuecomment-7253622317). `axiomancer-mobile/components/inventory/InventoryTabs.tsx:43`: [control] The label size depends on label length only; a count of 10 or more widens the non-shrinking badge and, by the readers' width estimate, can ellipsize STUFF (11 px) or SEALED (9 px) again on web at 375 wide. Unverified by a render.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [finding] `InventoryTabs.tsx:42`: `adjustsFontSizeToFit`/`minimumFontScale` is ignored by react-native-web (repo says so at… (PR #1763 review, 2026-11-29)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1763 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1763#issuecomment-7252366566). `axiomancer-mobile/components/inventory/InventoryTabs.tsx:42`: [a1:logic][a1:seams][control] `adjustsFontSizeToFit`/`minimumFontScale` is ignored by react-native-web (repo says so at paid-line.engine.ts:5, HazardCard.tsx:197, RouteSelect.tsx:184); on web the label only ellipsizes, it does not shrink to 70%
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [process] `InventoryTabs.test.tsx:190`: The test pins only the props, so it cannot catch the web no-op and nothing checks the fit at 375 (PR #1763 review, 2026-11-29)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1763 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1763#issuecomment-7252366566). `axiomancer-mobile/components/inventory/__tests__/InventoryTabs.test.tsx:190`: [control] The test pins only the props, so it cannot catch the web no-op and nothing checks the fit at 375
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `CombatEncounterPanel.win-effects.guard.test.tsx:136`: could-not-fail: the only test change loosens `WINS_A_FIGHT` by dropping `-panel` and passes against… (PR #1755 review, 2026-11-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1755 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1755#issuecomment-7174487891). `axiomancer-mobile/components/combat/encounter/__tests__/CombatEncounterPanel.win-effects.guard.test.tsx:136`: [tests] could-not-fail: the only test change loosens `WINS_A_FIGHT` by dropping `-panel` and passes against the parent code too
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `audit-capture.mjs:94`: the new loop break on `combat-victory`/`combat-rewards` and the guarded `combat-resolve-continue`… (PR #1755 review, 2026-11-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1755 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1755#issuecomment-7174487891). `axiomancer-mobile/scripts/audit-capture.mjs:94`: [tests] the new loop break on `combat-victory`/`combat-rewards` and the guarded `combat-resolve-continue` tap are not pinned by any test
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [finding] `pr-file-meds.mjs:283`: `pushedPrs` reads only the push's own range, and the `pr-resolve` group keeps one pending run, so a… (PR #1751 review, 2026-11-25) — closed 2026-11-27 (CLI scans 30 commits back; filing is idempotent)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1751 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1751#issuecomment-7144302405). `scripts/pr-file-meds.mjs:283`: [a1:logic][a1:seams] `pushedPrs` reads only the push's own range, and the `pr-resolve` group keeps one pending run, so a cancelled run's merge is never re-scanned and its MEDs are never filed, with no warning.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [finding] `pr-file-meds.mjs:54`: `cells()` splits on every unescaped pipe and `skills/review.md` never says to escape one, so a MED… (PR #1751 review, 2026-11-25)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1751 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1751#issuecomment-7144302405). `scripts/pr-file-meds.mjs:54`: [a1:logic] `cells()` splits on every unescaped pipe and `skills/review.md` never says to escape one, so a MED quoting `a \|\| b` makes the table unparsable and all of that PR's MEDs are dropped.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `pr-file-meds.test.mjs:178`: `run()` has no happy-path test asserting the arguments handed to `write`; the "rejected twice" test… (PR #1751 review, 2026-11-25) — closed 2026-11-26 (happy-path run() test pins the write() arguments)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1751 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1751#issuecomment-7144302405). `scripts/pr-file-meds.test.mjs:178`: [tests] `run()` has no happy-path test asserting the arguments handed to `write`; the "rejected twice" test mocks `write` so it proves no retry.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `pr-file-meds.test.mjs:290`: The lint-red `refused` guard has no test. (PR #1751 review, 2026-11-25) — closed 2026-11-26 (the lint-red refused guard is pinned)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1751 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1751#issuecomment-7144302405). `scripts/pr-file-meds.test.mjs:290`: [tests] The lint-red `refused` guard has no test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [tests] `pr-file-meds.test.mjs:11`: `pushedPrs` range logic and the `gh pr view` wrapper are never exercised. (PR #1751 review, 2026-11-25) — closed 2026-11-26 (`pushedPrs` is exported and pinned against a real repo: range, missing, zero and unknown `before`; the `gh pr view` mapping stays in `cli()`, untested)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1751 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1751#issuecomment-7144302405). `scripts/pr-file-meds.test.mjs:11`: [tests] `pushedPrs` range logic and the `gh pr view` wrapper are never exercised.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

### [x] [finding] `audit-capture.mjs` cannot win a fight: its round loop targets testIDs no screen renders (PR #1744 review, 2026-11-24) — closed 2026-11-26 (PR #1755: the loop breaks on `combat-victory`/`combat-rewards`, the continue tap is guarded, `WINS_A_FIGHT` dropped `-panel`; pinned in PR #1757)
- category: finding
- impact: 4
- ease: 6
- detail: two MED findings from the `pass` verdict on #1744 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1744#issuecomment-7142778106), filed under T's rule of 2026-11-24 (a pass merges as-is, its MEDs go here; spec 189). (1) `axiomancer-mobile/scripts/audit-capture.mjs:101`: `playRound` (line ~218) taps `combat-resolve-continue` with no visibility guard, and no file in `app/` or `components/` renders that testID, so the first round waits 12 s and throws before a lethal blow; the mercy finish tap below it is unreachable. (2) `audit-capture.mjs:94`: the loop breaks on `combat-victory-panel`, which only the unmounted `CombatVictoryPanel` renders; the live win screen is `combat-victory` / `combat-rewards`, so after a finish tap the loop would call `playRound` on the win screen. Both predate #1742. Also LOW: the win-effects guard's `WINS_A_FIGHT` still accepts `combat-victory-panel`, and its header still says the walker half fails on this script.
- next: `/iterate`: bring `playRound` and the loop's exit in line with the current combat screen (the board's END PHASE flow, break on `combat-victory`), run `node scripts/audit-capture.mjs` once to show the aftermath capture lands, and drop `combat-victory-panel` from `WINS_A_FIGHT`; or retire the script if nothing reads its captures.

### [x] [process] The queue-only verbs still push `main` themselves after NX1e (D119 says every change lands by PR; 2026-11-01)
- category: process
- impact: 5
- ease: 5
- detail: NX1e moved `/next`'s close and `/plot`'s rows onto `plan/pending/` files in the PR, settled on main by the merge job (`scripts/pr-settle.mjs`). The bookkeeping commits of `skills/critique.md`, `triage.md`, `expand.md`, `oversight.md`, `consolidate.md`, `digest.md` and `iterate.lanes.md`'s plan-only fix still `git push origin main` (D84). Each as a `loop:pr` PR would count toward the cap of 5 (D85) and wait on the review, so the move needs its own call: a `review:plan-only` PR outside the cap, or a batched bookkeeping PR. AGENTS.md rule 1 names the gap.
- decided (T, via /oversight 2026-11-25): each queue-only commit lands as a `review:plan-only` PR that does not count toward the cap of 5 (D85); not a batched bookkeeping PR, not a D119 exception.
- next (`/iterate`): move those verbs onto `scripts/loop-land.mjs` (or the pending files where they edit `plan/README.md` or a spec) in that shape, and keep the plan-only PR outside the cap count.
- plotted: QV1a, QV1b in spec 197 (2026-12-06, T triage)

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

### [x] [tests] `cutscene` is the one nondeterministic `verify:visual` route in CI: 4 of 30 runs (2026-11-23) — closed 2026-12-06
- category: tests
- impact: 5
- ease: 5
- detail: the CI visual step shoots every route twice (`SMOKE_RUNS=2`). Across the 30 newest unexpired `visual-smoke-<sha>` artifacts on 2026-11-23 (main and loop branches), 26 runs have no nondeterministic route and 4 flag `cutscene` alone (e.g. artifact 14862273168, `loop/next-187.2` at 79fb2c6). It stays report-only, but a route whose two shots disagree cannot be judged by the gate, and it blocks a "0 nondeterministic routes" claim.
- traced 2026-11-23: all four flagged CI runs differ in the same 588 pixels, box (298,27)-(366,36) at 390x844: the SKIP `BrassButton` label's glyphs, max channel delta 12, and nothing else. It reproduces locally (`SMOKE_ONLY=cutscene SMOKE_RUNS=5 SMOKE_CHROME=/opt/pw-browsers/chromium npm run verify:visual`): runs 1, 3 and 5 match, runs 2 and 4 match each other, so the label rasterizes in one of two fixed states. Ruled out: an animation on `BrassButton` (it has none), and LCD text antialiasing (`--disable-lcd-text` in `BROWSER_ARGS` still gave 1 nondeterministic route in 2 tries of 5 runs).
- traced further 2026-11-24 (6-run probes, each tried twice): the differing pixels are not the glyphs but a band of the plate's stretched centre slice, rows 27-36 across x 299-366, behind the label (`KitBackdrop` piece `action-button-idle`, inside a `Pressable`). Ruled out: the button's position (identical every run, x 285.375; snapping the label to whole pixels still flaked), a longer wait before the shot (1500 ms more still flaked), `--disable-gpu-rasterization` and `--disable-gpu`, and no web animation is running at the shot.
- next: check whether the `Pressable` renders the `-selected` or hovered plate on some runs (log which `KitBackdrop` piece is mounted at the shot, and where the harness leaves the mouse); else read `KitBackdrop`'s nine-slice for a centre slice drawn as a scaled image whose filtering can vary, and draw it at integer size.

### [x] [perf] Map SVG fix is unproven on a device (perf audit, 2026-10-03) — closed 2026-12-06
- closed: T played the fixed build on their phone; no lag (T, 2026-12-06).
- category: bug
- impact: 8
- ease: 6
- detail: T reported the `v0.1.0-checkpoint` preview APK as laggy everywhere.
  The audit found the Act 1 map drawing its roads in one canvas-wide `<Svg>`
  (2400dp square), which `react-native-svg` on Android rasterises into one
  ARGB bitmap of the view's size: 92MB at density 2, 159MB at 2.625, 207MB at
  3, mounted under every screen. Roads and halos now draw in per-road strips
  (12 to 17MB per map at density 3; `MapCanvas.raster.test.tsx` holds the
  budget). The JS thread was ruled out on the web build (no long task at
  idle or on node select, one 60ms task on travel). No Android device or
  emulator was available, so the cause is proven from the library source and
  arithmetic, not from a frame trace.
- next: build a preview APK from the fix and play it on T's phone. If it
  still lags, capture `adb shell dumpsys gfxinfo com.axiomancer.mobile` and
  `dumpsys meminfo` on the map screen before looking elsewhere.

### [perf] The fallback map sheet still mounts a canvas-wide SVG (perf audit, 2026-10-03)
- category: debt
- impact: 3
- ease: 5
- detail: `MapCanvas` keeps one whole-canvas `<Svg>` for the chart texture
  (hatch and contour hills) when a sheet sets `chartTexture`. Only
  `FALLBACK_SHEET` (936x1040dp, about 27MB at density 2.625) does; no Act 1
  map uses it. The same defect class as the row above at a seventh of the
  size.
- next: before any map ships with `chartTexture: true`, draw the texture as
  a tiled image or drop it; extend the raster test to the fallback sheet.
- plotted: FS1a (199.1) in spec 199 (2026-12-06, T triage)

### [x] [debt] Engine faces still print RIPOSTE / FORETELL / PIERCE words that have no gloss (2026-09-28) — closed 2026-12-06
- category: debt
- impact: 2
- ease: 5
- detail: after D45 the `riposte` and `foretell` kinds and the
  `deal.pierce` flag stay in the engine, and the mobile presenter still
  names them on a face (`combat-encounter.engine.ts`: the riposte face
  kind, the foretell headline fallback, the FREE rider pairs, the
  `VITAE · PIERCE` sub-line). No live card reaches those paths, so nothing
  prints today. A card that returns one of them in a guided session (D37)
  must re-add the gloss and glyph in the same PR, or the face prints an
  undefined word.
- next (guided card session): treat as part of re-admitting the keyword;
  no loop action while no card carries it.
- closed 2026-12-06 (T: delete the dead kinds): the `foretell` kind, `deal.pierce` flag and the mobile face paths for them were already gone on main; this closes the last of them, the `riposte` state, its `riposte-fired` event and the mobile float and log line for it, with the tests that only pinned them.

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

### [content] 30 of 73 roster enemies (41%) carry no aftermath prose (`finalBlowLines`/`causeLines`) (2026-09-05)
- category: content (found during `/adjust-enemies` pass 1's structural
  audit — Step 1's "aftermath prose missing" signal)
- detail: Phase 71 (GH#65 ask 1) added `finalBlowLines`/`causeLines`/
  `pactLines` to the `Enemy` schema and authored them for most of the
  roster, but 30 of the original 2026-07-06 52-painting batch never got a
  pass (GraveLarva, ChatteringSkull, FootStealer, CursedHead, Ghast,
  DoomEgg, TheButcher, Wichtlein, BullBegger, WeepingHead, GoblinShaman,
  Sugata, PaleBrood, Mabadi, FrayedOne, BoneTotem, BoneWizard, CursedPaladin,
  VampireThrall, JeweledTree, OgreNaga, Sidelle, AshenBoneDrake, Zoma,
  MabadiUndrowned, TriEyesHollowed, BlackDeath, TheUnnameable, FireGiant,
  GreaterDevil — grep `finalBlowLines:`/`causeLines:` absence in
  `enemy.library.ts` to reproduce). Not a crash or a broken invariant —
  `types.ts` documents the field as optional with a consumer-side fallback
  (mobile presenter's `derive*Phrase` helpers render a generic line) — so
  verify stays green and nothing is silently wrong in play. It is a real
  flavor-completeness gap spanning nearly half the roster, including
  several elites/mid-roster names (Sugata, CursedPaladin, VampireThrall,
  FireGiant, GreaterDevil) that deserve a unique kill/death line as much as
  their siblings that already have one. Sized at ~30 enemies x 6 lines
  (brutal/quiet/ironic x2) in house voice (spec 34 §2.5) — a `content-curator`
  job, not a routine single-enemy edit, and too large to fold into this
  pass alongside its other two findings (the caverns CREATE and the Aporia
  portrait backfill) without diluting quality. No owner decision needed —
  purely executional — so filed here as `[content]`, not `[loop-call]`.
- score: impact 4 x ease 5 / 10 = 2.0
- plotted: NV1y, NV2a, NV2b, NV2c in spec 177 (2026-12-06, T triage). Re-counted on main: 20 of 23 roster foes carry no aftermath prose, 13 of them on the Breakwater map; the seven cut foes wait for 134.5; no screen shows either field today, so NV1y wires one first.

### [x] Telemetry attribution is best-effort; CI logging path unverified — closed 2026-12-06
- closed: dropped by T (2026-12-06 triage). CI ticks now write and commit per-session shards, so the CI path is shown working; the attribution guess waits on harness hook fields, with no pull.
- category: debt
- impact: 3
- ease: 4
- detail: TELEMETRY.md (shipped 2026-07-17, commit 03969cea) scrapes
  model and main-vs-subagent from the transcript tail because hooks
  don't expose either directly — expect `unknown` cells and possible
  misattribution near sidechain boundaries; a call racing a sidechain
  boundary can be attributed to the wrong side. Also unverified: in
  cloud ticks, skills arrive as '/command' prompts and should land as
  slash-prompt rows via UserPromptSubmit — confirm rows appear (and
  ride the tick's commit) after the first few cloud runs. If the
  harness later exposes agent id / model in hook input, replace the
  transcript-tail scrape in .claude/hooks/telemetry.mjs.
- next: /iterate (verify after next cloud tick; upgrade when harness
  allows)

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

### [1.6] Mobile accessibility gaps
- category: a11y
- impact: 4
- ease: 4
- detail: focus management + a11y labels surfaced repeatedly in
  prior critique. Ongoing drain.
- next: /iterate
- plotted: MA1a, MA1b, MA1c, MA1d in spec 202 (2026-12-06, T triage)

### [x] [1.5] `HazardBoard.tsx` file-length outlier (~815 lines) — closed 2026-12-06
- category: debt
- impact: 3
- ease: 5
- detail: extraction candidate; several other mobile files are
  length outliers. Extract sub-components with their own tests.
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

### [ ] [process] Closing ticks skip the Retro: ~16 `lessons: retro` commits against ~30 shipped phases (R11 watch, 2026-10-31)
- category: process
- impact: 6
- ease: 6
- detail: R11 watch window 2026-10-28..2026-10-31: `git log --grep='^lessons: retro'` = 16; `plan: phase .* shipped` commits = 30. Other R11 counts in the same window: 3 of 23 march ticks picked nothing; 2 of 70 `loop:pr` PRs went `loop:pr-stuck` (#1148, #1025, both merged); 21 plots, 0 messies; pr-review 196 success / 47 failure / 81 cancelled. T chose "fix the weakest signal now" via /oversight 2026-10-31; the watch itself continues to 2026-11-11.
- next (`/iterate`): find which closing paths end without the Retro (`skills/march.md` §3 "Retro": ship-a-phase via PR merge, review-fix, fix-ci, heads-down) and tighten the verb so the Retro step is mandatory and checked, e.g. a tick-end telemetry field or a lint that a `plan: phase X shipped` commit has a matching retro commit or a recorded "no lesson" line. Ship the guard with a test.
- 2026-11-22: left open, no sound automated guard built. The Retro's outcome is not recorded anywhere a lint can read: a clean retro is the words "retro: clean" in the run report (`skills/next.md` Step 6), a lesson lands as an edit to `plan/lessons.md` or a pending-file footgun, and `skills/march.md` no longer carries a §3 "Retro". The `lessons: retro` commit prefix and `plan: phase X shipped` subject this row counts no longer match the current closers (`plan: close N` / `plan: settle N`, and no `lessons: retro` in the 101-commit shallow history), so a commit-pair lint would fail on every close or pass vacuously, and a clean retro writes no artifact to pair with. A real guard needs the retro outcome recorded first (a `retro:` field on the pending file or on the `tick-end` row, which is hook-owned under `.claude/`), then a lint on that; that is a design call for `/plot`, not an `/iterate` slice.
- plotted: RT1a, RT1b, RT1c, RT1d in spec 203 (2026-12-06, T triage)
- 2026-12-06 baseline (`node scripts/plan/retro-report.mjs --since 2026-11-06`, `origin/main`): 192 settled close lines added to `plan/ARCHIVE.md`, 2 `lessons: retro` commits, 136 pending closes added, 0 carrying a `retro:` line. Box left open: a later `/iterate` ticks it once the report over a fortnight after `retroFrom` shows no close without a `retro:`.
- 2026-12-15 baseline restated from the fixed report (`node scripts/plan/retro-report.mjs --since 2026-12-06 --ref origin/main --no-prs`, full clone, `--full-history` on both walks, so a close a merge resolved away is counted): 36 settled close lines added to `plan/ARCHIVE.md`, 34 pending closes added (18 clean, 3 footgun, 0 lesson, 0 needs-t, 13 with no `retro:` line). The 2026-12-06 line counted from 2026-11-06 and the old report used default history simplification and read `lessons: retro` commits, a number the report no longer prints.

### [x] [finding] Five reachable routes have no play path from a fresh save, only shell-gate edges (FM1d drive, 2026-10-21) (shipped 587e753d and f229f05f, #1865: the map marks each route played with the reason, the drive report names the seam-only ones)
- category: finding
- impact: 4
- ease: 5
- detail: The feature map marks blacksmith, rest, village, dialogue and labyrinth reachable because every shell gate (BlacksmithGate, RestGate, EventGate, LabyrinthGate) is mounted at the root layout, so each route gets a flow edge from every other. The FM1d drive reaches all five only through a dev seam or a state fixture: the Act 1 walk does not pass a rest or anvil node, Act 1 stages no NPC and no shop (R7e, the STORY dev section lists 0 NPCs), and the labyrinth is late-game. The map's `reachable` is therefore "a gate exists", not "a player gets there". A finer reachability (node kinds on the start maps, staged events) would make the flag honest; until then the drive report marks these routes "dev seam or state fixture only".
- 2026-11-22: left open. The honest flag needs data the map builder does not read today (node kinds on the start maps and staged events, in `axiomancer-mechanics`), and the shell-gate test (`isShellGateEdge`) lives in `feature-map-render.mjs`, not in `feature-map.evidence.mjs` `reachability`. Flipping gate-only routes to `reachable: false` would change the committed map, the render and the drive report together, and would mark routes a player does reach (by gate) as unreachable. Not a modest change; wants a spec that says what `reachable` means (a gate exists, or a play path exists) before code.
- plotted: FM3a, FM3b in spec 201 (2026-12-06, T triage). Re-verified on main: rest, village and blacksmith now have play paths (Chapter 1 nodes; `e2e:act1-walk` plays them); dialogue (no NPC staged) and labyrinth (sealed, D54) have none.

## Done

### [x] [finding] `index.tsx:169`: `adjustsFontSizeToFit` is ignored by react-native-web (the repo says so at… (PR #1799 review, 2026-12-01)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1799 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1799#issuecomment-7328797321). `axiomancer-mobile/app/(tabs)/inventory/index.tsx:169`: [a1:logic][a1:seams][control][tests] `adjustsFontSizeToFit` is ignored by react-native-web (the repo says so at `components/hazard/RouteSelect.tsx:183`), so on web `numberOfLines={1}` only ellipsizes a wide purse line beside the 28px title instead of shrinking it. The PR body says it was not rendered at 375 and has no test. The repo pattern is a computed size or spacing (`topStripMidSpacing`). The title Text also has no `flexShrink`, and `app/rest/index.tsx` reads the same `purseLine` untouched.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed: 2026-12-02, fixed on main by 41d30ab67 (the header row wraps, so the purse never truncates on web)

### [x] [finding] `index.tsx:169`: "N SHILLINGS" in the 22px bigNumber face shares a non-wrapping row with the 28px INVENTORY title… (PR #1798 review, 2026-12-01)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1798 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1798#issuecomment-7322422211). `axiomancer-mobile/app/(tabs)/inventory/index.tsx:169`: [a2:logic][a2:seams] "N SHILLINGS" in the 22px bigNumber face shares a non-wrapping row with the 28px INVENTORY title; `shillingBox` has no flexShrink, maxWidth or numberOfLines, so it may clip or wrap at 375px (estimated, not rendered; no 375 screenshot in the PR).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed: 2026-12-02, fixed on main by 41d30ab67 (the header row wraps, so the purse never truncates on web)

### [x] [debt] `card-score.mjs:60`: Rulings go into the prompt verbatim and `stripIds` covers only `why`, so candidate ids and colour… (PR #1791 review, 2026-12-01)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1791 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1791#issuecomment-7307378011). `scripts/skill-tune/card-score.mjs:60`: [a1:seams][control] Rulings go into the prompt verbatim and `stripIds` covers only `why`, so candidate ids and colour words reach the judge, against the stated no-id/no-colour contract.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed: 2026-12-02, `cardJudgePrompt` runs the rulings through `stripIds` (branch loop/iterate-card-score-rulings-ids); colour words in rulings are designer prose and stay

### [x] [tests] `combat-encounter`'s first capture in a full `verify:visual` run differs by one pixel (2026-10-20) — CLOSED 2026-11-23 (the CI renderer does not show it)
- category: tests
- impact: 5
- ease: 5
- detail: VE1b's `SMOKE_RUNS=5` (PR #663) found the one nondeterministic route. In a full 13-route run, the first
  live-fight capture differs from runs 2-5 at (127,64), the antialiased top-left corner of a 1px `blood` rounded
  border (rgb 210,84,64 vs 204,81,62). It is byte-stable shot alone, after one other route, and in a standalone
  probe, and no CSS animation is running at the ready signal. It stays under the 0.5% gate, but it blocks VE1's
  "0 nondeterministic routes" Measure and any parallel capture.
- next: once VE1c's CI step runs `SMOKE_RUNS=2`, read whether the CI renderer shows it. If it does, bisect the
  preceding routes (`SMOKE_ONLY` with growing prefixes) to find the one that leaves state behind, and fix that
  leak or give the live fight a fresh browser.
- measured 2026-11-23: the row's `next` was to read the CI renderer once VE1c ran `SMOKE_RUNS=2`. Across the 30 newest unexpired `visual-smoke-<sha>` artifacts (37 routes, two shots each), `combat-encounter` matched its baseline and was never nondeterministic. The local one-pixel corner is not reproduced on the renderer of record, so no bisect is needed. The one route CI does flag is `cutscene` (4 of 30), filed as its own row.

### [x] [ci] The shadow review burns runs on cancel-in-progress: 418 of ~1000 `pr-review.yml` runs cancelled (2026-10-17..27) (T, via /oversight 2026-10-27) — CLOSED 2026-11-23 (measured: the paid part is no longer thrown away)
- category: ci
- impact: 5
- ease: 6
- detail: R11 watch count for the window since the 2026-10-17 oversight:
  `pr-review.yml` 506 success, 73 failure, 418 cancelled, 3 blank. The job's
  concurrency `pr-review-<PR>` with `cancel-in-progress: true` (brief RV1)
  throws away a review whenever a new head lands mid-run (autofix, merges of
  main into the PR head, the loop's own follow-up pushes). Measure how many
  cancelled runs had already reached the Claude step (the paid part), then
  pick the fix: debounce (wait N minutes for the head to settle before the
  Claude step), skip the review on heads that only merge `main`, or let a run
  finish once Claude has started. File the choice as `[loop-call]` residue.
- next: `/iterate` (measure, then the workflow change).
- measured 2026-11-23: the last 100 `pr-review.yml` runs (2026-11-22T20:42Z to 2026-11-23T21:40Z) are 60 success, 23 failure, 16 cancelled, 1 blank, so the cancel share fell from 42% to 16%. Of the 16 cancelled runs, 15 were cancelled before the Claude step: in `verify-gate`'s free wait for the head's `verify-*` runs (11), in checkout or setup (4), or in the report-only mutation job. Only 1 reached "Run Claude Code", and it was cancelled after 2 minutes. The workflow now gates the review behind `verify-gate` (its own `pr-review-gate-<PR>` group), so a head that is superseded mid-CI is dropped before the paid step. No debounce is needed; reopen if a later window shows more than 2 cancels in 100 at the Claude step.

### [x] [tests] HIGH: the defender lane bot's end deck ties merciful on seed 7 after the mercy check moved to the lethal blow (fix-ci, verify-mechanics run 45254682167, 2026-11-23) — CLOSED 2026-11-23 (f98c0d02b took the row's second option: the lane-lead check reads only cleared runs, so a run that dies early is exempt; the bot's drafting rule and its policy test are unchanged; `jest sim/` green on main)
- category: tests
- impact: 7
- ease: 5
- detail: `axiomancer-mobile/sim/run-archetypes.test.ts` "the defender bot ends every run with more defender cards than of any other card lane" fails on seed 7 (`defender=6 does not lead merciful=6`); it reproduces on `main`. PRs #1711/#1712 (187.1, mercy check at the lethal blow) moved the check's rng draw into the fight loop, so every seeded run's stream shifted and seed 7 now offers the defender bot few defender cards (offers heavy in `mc-*`/`bp-*`). With no own-lane offer, `archetypePolicy.pickReward` (`axiomancer-mechanics/src/Game/run-sim/run-policy.archetypes.ts`) takes the best keyword-kin card via `bestLaneOffer`, which gave it five merciful cards (starter has one) and ended the run at defender=6, merciful=6. Not a hazard-pick issue (tried `pickHazardCard` lane-aware: seed 7 unchanged). Tried capping kin picks so a neighbour lane never catches the bot's own lane: seed 7 and the archetype test go green, but `run-policy.archetypes.test.ts` "pick their own lane first, then the elite upgrade of a lane card, then a card of their keywords, else skip" fails, because the pinned policy says kin cards are taken. Reverted: changing the bot's drafting rule is a design call, not a CI fix.
- next: decide the rule (cap kin picks and update the policy test, or change the seed set / treat a run that ends in defeat as exempt from the lane-lead check), then apply in one change.

### [x] [content] Card-rules fence: 18 Blood Price cards pinned over the complexity budget (Phase CS1, 2026-10-13) — CLOSED 2026-11-23 (RK1a, #1712: every card is ranked by its text, so each card's rank now carries its keywords and conditions; all complexity-budget pins left `card-rules.exemptions.json`, and the fence passes on main)
- category: content
- impact: 4
- ease: 6
- source: Phase CS1 (`axiomancer-mechanics/src/Cards/e2e/card-rules.engine.test.ts`, rule `complexity-budget`); pinned in `card-rules.exemptions.json`.
- detail: every Blood Price card is rank 1 (Ash), and the budget T ratified (ballot §9) allows Ash 1 keyword beyond DEAL and GUARD and no condition; a Global's trigger counts as a condition. One item per pinned card:
  - [ ] P-03a: 1 condition (at half VITAE), max 0.
  - [ ] P-04c: 1 condition (at half VITAE), max 0.
  - [ ] P-05b: 2 keywords (SACRIFICE, VULNERABLE), max 1.
  - [ ] P-08d: 2 keywords (SACRIFICE, TETHER), max 1.
  - [ ] P-09b: 2 keywords (SACRIFICE, VULNERABLE), max 1.
  - [ ] P-10c: 1 condition (trigger: sac), max 0.
  - [ ] E-02d: 2 keywords (SACRIFICE, TETHER), max 1.
  - [ ] E-03d: 2 keywords (LEECH, SACRIFICE), max 1; 1 condition (trigger: turn), max 0.
  - [ ] E-04c: 2 keywords (SACRIFICE, WAIVE), max 1.
  - [ ] E-05n (Open Vein): 3 keywords (LEECH, SACRIFICE, TETHER), max 1.
  - [ ] E-09n (Crimson Pact): 1 condition (trigger: sac), max 0.
  - [ ] E-10d: 2 keywords (SACRIFICE, TETHER), max 1.
  - [ ] M-01d: 2 keywords (HEAL, LEECH), max 1.
  - [ ] M-03d: 1 condition (at half VITAE), max 0.
  - [ ] M-04n (Transfusion): 2 keywords (HEAL, SACRIFICE), max 1.
  - [ ] M-05b: 1 condition (at half VITAE), max 0.
  - [ ] M-07a: 2 keywords (HEAL, VULNERABLE), max 1; 1 condition (each time), max 0.
  - [ ] M-08d: 2 keywords (LEECH, SACRIFICE), max 1; 1 condition (trigger: sac), max 0.
- next: T's next card session (D37). Ballot §3 ("rank follows complexity") points at re-ranking these cards rather than cutting keywords; either way the change is a card change. Re-seed the fixture after it (`docs/card-spec.md` §17). The loop does not touch these cards.

### [x] [content] Card-rules fence: 22 Elementalist cards pinned over the complexity budget, one over the Global template (Phase EL1c, 2026-10-24) — CLOSED 2026-11-23 (RK1a, #1712: the re-rank clears every complexity-budget pin; no Elementalist exemption of any rule remains in `card-rules.exemptions.json`, so the Global-template item passes too, and the fence passes on main)
- category: content
- impact: 3
- ease: 6
- source: Phase EL1c (`axiomancer-mechanics/src/Cards/e2e/card-rules.engine.test.ts`); pinned in `card-rules.exemptions.json`.
- detail: every Elementalist card is rank 1 (Ash), as Blood Price. Most print two or three weather keywords (BLIZZARD, DRAW, INFERNO, STORM, FROZEN, HEAL, VULNERABLE) where Ash allows 1, and the ⟳ Globals and the "if the foe is burning / FROZEN" lines carry a condition where Ash allows none:
  - [ ] Over on keywords: P-06, P-08, P-09, E-03, E-05, E-07, E-08, E-10, M-01, M-02, M-03, M-04 (3), M-07, M-09.
  - [ ] Over on conditions: P-01, M-06 (`if`); E-06 (trigger).
  - [ ] Over on both: P-07, P-10, E-09, M-08, M-10.
  - [ ] Global template: E-06 prints "(while in play)" in its body, a duration word (T's note's wording).
- next: T's revisions (lane-creator step 7): re-rank or trim, as for Blood Price. Re-seed the fixture after it.

### [x] [tooling] `guard.mjs` greps the whole command string, so quoted text trips its rules — CLOSED 2026-11-22 (T approved the attended rewrite via /oversight; this PR: argv matching)
- category: tooling
- impact: 4
- ease: 5
- detail: three confirmed instances of one shape. The 2026-08-22 content-pipelines
  audit found two: an emoji inside quoted CARD TEXT read as a commit-trailer
  violation, and `backgroundedGate`'s regex catching any command containing the
  word "test". A third hit 2026-08-27 during Phase 72: a `git commit` was
  rejected for a forbidden push flag that appeared only as QUOTED PROSE inside
  the heredoc message — the brief was documenting which verbs stay denied. The
  guard cannot tell a command from text inside a command.
- why it matters: each instance costs a retry and teaches the loop to avoid
  writing about the rules it enforces, which is the opposite of what the plan
  files are for. The failure is silent-ish (a blocked tool call, not a wrong
  result), so it accumulates rather than being fixed.
- next: parse before matching. The push-flag and trailer rules should apply to
  the command's own argv, not to heredoc bodies or `-m` message contents; the
  `-m` body already has its own dedicated lint pass, so the general grep can
  exclude it. `backgroundedGate` should match a test COMMAND, not the substring.

### [x] [content] roster: the Bleeding Signet is granted by nothing (item-ungranted, RH1, 2026-10-13) — CLOSED 2026-11-22 (183.1: the Signet is an elite drop; roster health no longer pins it)
- category: content
- impact: 4
- ease: -
- detail: `npm run roster-health -w axiomancer-mechanics` reports
  `relic-bleeding-signet` (`Items/relic.library.ts`) as an orphan: no
  cache, shop, loot table, starting loadout or reward carries it; only the
  dev menu's GET ALL RELICS hands it over. Pinned in
  `World/e2e/roster-health.engine.test.ts` (`PINNED_ORPHANS`).
- next: needs a brief T approves: stage it, grant it, or retire it (D88).
  The pin changes in the same change.

### [x] `deploy:check` is unusable from remote web sessions — 401 "Token rejected" — CLOSED 2026-11-22 (this PR: deploy-check.mjs token falls back GH_TOKEN, GITHUB_TOKEN, GH_PAT; bearings note; scripts/deploy-check-token.test.mjs)
- category: debt
- impact: 4
- ease: 5
- detail: filed 2026-07-18 (oversight session residue). Running
  `npm run deploy:check` from a Claude Code web session fails with
  `GitHub Actions API error: 401 Unauthorized / Token rejected` — the
  script needs the repo-scoped `GH_TOKEN` from `.env`, which is
  gitignored and absent in remote containers. The session fell back to
  the GitHub MCP Actions API (which authenticates fine) to confirm
  CI-green, but nothing records that fallback, so every skill step that
  says "run `npm run deploy:check`" (oversight §7, ship-a-phase §10,
  bearings' deploy gate) silently dead-ends in web sessions. Fix
  options: teach `scripts/deploy-check.mjs` to fall back to a
  `GITHUB_TOKEN`-style env var when `GH_TOKEN` is absent, and/or state
  the MCP fallback in bearings' deploy-gate section so remote sessions
  know the sanctioned path.
- next: /iterate (deploy-check.mjs env fallback + a bearings note)

### [x] [gap] `npx playwright install chromium --with-deps` hung on an unreachable apt mirror, killing a full `march` tick — CLOSED 2026-11-22 (this PR: step-level timeout-minutes: 10 on every playwright --with-deps install step)
- category: gap
- impact: 5
- ease: 5
- detail: filed 2026-08-19 (digest pulse). Run `32226765299` (the
  2026-08-19 07:12 scheduled `march` tick) hung inside the shared
  `_claude-skill.yml` setup step (`npx playwright install chromium
  --with-deps`, used by both `march` and `night`) — its underlying
  `apt-get update` retried `azure.archive.ubuntu.com` for over an hour
  (07:13:53 -> 08:27:49, zero progress the entire window, log lines
  `Ign:2..23` repeating) before the job's `timeout_minutes: 75` ceiling
  force-cancelled it. No commit resulted; the tick is a total loss, not
  a partial one — distinct from the already-filed "march ticks are
  creeping toward the job timeout" row above (that one is real work
  outgrowing the ceiling; this one is an idle apt-mirror hang eating
  the whole budget while nothing runs). `verify-mechanics.yml` and
  `verify-mobile.yml` carry their own copy of the same install command,
  so the exposure isn't march-specific, just unluckiest there because
  that job runs unattended on the longest cadence.
- next: /iterate. `--with-deps` re-runs `apt-get update && apt-get
  install` on every invocation with no cache and no timeout around the
  network call; caching the installed apt packages (or the Playwright
  browser + its system deps together, keyed on the pinned Playwright
  version) removes the network dependency from the common path
  entirely. A cheaper interim fix: wrap the install step in a short
  step-level `timeout-minutes` so a mirror hang fails fast and loud
  instead of silently eating the whole job ceiling.
- recurrence (2026-08-21 digest pulse): run `32290461478` (the
  2026-08-19 18:59 scheduled `march` tick) hit the identical signature —
  `apt-get update` stuck retrying `azure.archive.ubuntu.com` from
  18:59:49 with zero progress until the ceiling force-cancelled it at
  20:14:33, another total loss. Second confirmed occurrence in 12 hours;
  still unfixed, still `/iterate`-shaped, not re-scored.

### [x] [debt] TRIM THE FAT T2a merged unverified — finish list (2026-09-25) — CLOSED 2026-11-22 (this PR: `MapState.hazardOutcomes` / `HazardNodeOutcome` / `HazardModifierEntry` removed from the shape and the new-map seed; the load-time cleanup `dropRetiredMapFields` strips the key from every map an old save holds, no version bump since only the current version loads; the `buff_all_stats_up` / `debuff_curse` half was already stale, both now only on the deprecated-effects list)
- **Context:** owner call 2026-09-25 — T2a merged mid-work without re-running the gates. Full hand-off: the T2a hand-off brief (deleted; see history).
- **Still open:** write-never `MapState.hazardOutcomes` / `HazardNodeOutcome` — left in place (a v26 hop to strip a harmless field is churn; strip it the next time a save hop lands for another reason). `buff_all_stats_up` / `debuff_curse` carry only an inert `rollModifier` and nothing applies them — `/adjust-keywords` call (deprecated-effects list).
- **Deviation from the spec, kept deliberately:** `combat.autoplay` moved to `src/test-utils/` (three surviving tests use it); `isRouteBlocked` kept (live movement check); `validateInteractions` kept (guards the live interaction registry).

### [x] [1.5] Unbounded keepsake/death flag growth on long saves — CLOSED 2026-11-22 (this PR: measured stale, no cap needed; the soak test `axiomancer-mobile/state/e2e/rest-flag-soak.engine.test.ts` runs 200 rest + loot-cache nights with a scarring cliff every tenth and pins the record flags at or under the new-game count. `night-keepsake:`, `cache-keepsake:` and `gleaning-token-banked:` have no writer left (memoir reads only what old saves carry, already de-duplicated); `hazard-scar:` is cleared by every rest; `hazard-death:` is one tombstone per survived hazard death that `hazardDeathCount` counts, and a run over empties `flags`, so a cap would change the memoir's count and none was added. The growth the soak did find, `hazard-card:` flags, is the hazard deck itself (one per CRACK dealt by a failed cliff), counted not capped)
- category: debt
- impact: 3
- ease: 5
- detail: `night-keepsake:`, `hazard-scar:`, `hazard-death:`,
  `gleaning-token-banked:` accumulate with no consumer/cap. A
  long-save soak test could trip on this.
- next: /iterate

### [x] The Phase-169 loadout path is dead in the shipped runtime — CLOSED 2026-11-22 (T ruled delete, via /oversight; this PR: deleted `combat.loadout.ts` (codec, `addToLoadout`, `removeFromLoadout`), the `flags` read in `buildCombatDeck` and its `flags` parameters (`initializeCombatEncounter`, `removeCardFromCombatDeck`, `CombatEncounterPanel`), the removal loadout reconciliation and their tests; a stray flag is inert and the v23 hop already stripped them, so no migration)
- category: debt
- impact: 5
- ease: 5
- detail: filed 2026-08-08 by Phase 52a. `createNewGameState` seeds only the
  2 `STARTING_CARD_IDS` loadout flags and mobile never writes loadout flags
  afterward, while `initializeCombatEncounter` calls `buildCombatDeck(player)`
  with no flags at all. 52a's loadout reconciliation is correct and tested,
  but nothing exercises it end to end. Pairs with the row above.

### [x] [2.1] Two agent-e2e walkthroughs describe a deleted engine surface — CLOSED 2026-11-22 (this PR: deleted `skill-learning` and `tier2-skill-chain` (goal.md and json) and their two README rows)
- category: gap
- impact: 3
- ease: 7
- detail: spotted 2026-07-10 during the `/consolidate` terminology
  sweep design (phase 25). `axiomancer-mechanics/automation/scripts/
  walkthroughs/skill-learning.goal.md` names
  `learnSkill(character, skillId)` from `src/Skills/skill.engine.ts`;
  `tier2-skill-chain.goal.md` narrates `executeSkill`/`basePower` in
  the same retired vocabulary (`base-power` and `src-skills-path` are
  both live `lexicon.json` rows for exactly this concept). Neither
  `src/Skills/` nor `learnSkill` exist in `axiomancer-mechanics/src`
  today. Both files sit in `automation/`, a lexicon-exempt
  dated-record zone, so `check-lexicon` never sees them, and their
  paired `.json` scripts may already be dead too (`node
  automation/agent-e2e.mjs skill-learning` / `tier2-skill-chain`
  would confirm). Left un-deleted per the janitor mandate's
  suspected-dead-file rule — the automation/README.md inventory
  table and the harness owner should confirm dead-vs-superseded
  before removal.
- next: /iterate
- update (`/iterate` investigation, 2026-09-11, no code shipped — this
  tick's one fix went to the [1.8] tray-die a11y row instead): confirmed
  dead, not superseded — `axiomancer-mechanics/docs/lexicon.json`'s own
  `retired` registry (`src-skills-path`, since "2026-07 (PR #48 deleted
  the dead src/Skills/ ability system; see CHANGELOG 'De-conflation')")
  already rules this: the whole `src/Skills/` tier-ability system
  (`learnSkill`, `executeSkill`, `SkillLookup`, `skillLibrary`) is gone
  from `src/`, replaced by the SignatureSkill family (a separate living
  concept). Both goal.md/json walkthrough pairs are safe to delete next
  pick, per the row's own scoped ask. **Wider scope found while
  checking:** `learnSkill`/`executeSkill` are NOT confined to these two
  automation files — `README.md`'s Skills feature-table row,
  `docs/testing.md`, `docs/oaths.md`, and specs 06/14/25/31 all still
  describe the retired system in detail, several citing Phase
  30-66-numbered work as if current. That is a much larger, higher-risk
  doc-rewrite than this row's "two automation files" framing (touches
  the canonical feature-table, not a lexicon-exempt dated-record zone)
  — filed here rather than attempted blind; a future pick should treat
  the automation-file deletion and the README/specs rewrite as two
  separate scoped fixes, not one.

### [x] Worktree sessions resolve the wrong TypeScript — mechanics verify gate fails with TS5095 — CLOSED 2026-11-22 (this PR: mechanics `tsconfig.json` uses `module`/`moduleResolution` `node16`, valid under TS 5.9 and 6; `ts-node` keeps commonjs+bundler via its own override; `game.cli.ts` lazy loads use `require` and one test import gains `.js`; `tsc`, cli, tests and build pass under both)
- category: debt
- impact: 4
- ease: 7
- detail: surfaced 2026-07-17 during the starter-deck-presets rename.
  `npm run verify` in `axiomancer-mechanics` fails from any
  `.claude/worktrees/*` checkout with `TS5095: Option 'bundler' can
  only be used when 'module' is set to 'preserve' or es2015+`. Root
  cause: the mechanics tsconfig (module `commonjs` +
  moduleResolution `bundler`) is accepted by TypeScript 6.0.3
  (installed at `axiomancer-mechanics/node_modules`) but rejected by
  5.9.3 (repo-root `node_modules`); worktrees have no local install,
  so Node walks up past the worktree into the root and picks 5.9.3.
  Every worktree session must hand-invoke the 6.0.3 `tsc.js` to run
  the gate. Fix options: align the root TypeScript devDependency to
  6.x, make the tsconfig valid under both (e.g. module `preserve` or
  moduleResolution `node`), or install per-worktree. A task chip was
  also filed from the session.

### [x] [content] Engine-generated "the enemy" strings survived the phase-40 card-text grammar pass — CLOSED 2026-11-22 (this PR: `mechanicHeadline` now says "the foe"; the seven `combat.cards.ts` sites were already fixed earlier; no test pinned the old prose)
- category: content
- impact: 3
- ease: 5
- detail: filed 2026-08-23 by phase 40 (card-text grammar + full copy
  pass). That phase fixed the FIXED VOCABULARY rule ("the foe", not "the
  enemy") across every AUTHORED string: `cards.library.ts`
  `paidSummary`/`persistentEffect` (31 cards) and mobile
  `state/combat/keywords.ts` `KEYWORD_GLOSS`/`SYSTEM_GLOSSARY` (17
  entries), each now lint-enforced. Two adjacent surfaces still say "the
  enemy" and were deliberately left out of that pass (bounded scope, not
  an oversight): the ENGINE's own generated strings in
  `axiomancer-mechanics/src/Combat/combat.cards.ts`
  (`statePredicateText`'s `UNMOVED`/`enemy-drew-blood` clauses, the hex
  `Attaches to the enemy.` suffix, the `lock_stance` and
  `boost_all_dots` mechanic-text lines — 7 total sites) and the mobile
  presenter's per-mechanic `verbLine` prose in
  `axiomancer-mobile/state/presenters/combat-encounter.engine.ts`
  (`mechanicHeadline`, ~30 entries, several also carrying stray em
  dashes/semicolons the phase-40 lint never reached). Neither surface has
  a lint today. A future pass: rename the 7 mechanics sites (cheap,
  bounded — plus its `choir-card-wording.engine.test.ts` assertions that
  pin `UNMOVED (the enemy dealt you no damage last round)` / `the enemy
  drew blood since your last turn` / `Attaches to the enemy.` literally),
  then decide whether `mechanicHeadline`'s much larger prose set is worth
  a dedicated sweep or a standing lint of its own.
- next: /iterate

### [x] [debt] Five code-side defects surfaced by the 2026-09-23 comments audit (2026-09-23) — CLOSED 2026-11-22 (this PR: `parsePricingComments` and its `pricing` field deleted from `export-catalog.ts`; `combat-sim.cli.ts` usage already matched its real flags (grey-strike, grey-ward); `axio-mcp-server.mjs` `ensureFresh` now stats the Cards, Effects, Enemy and Atlas trees plus `combat.cards.ts` and `combat.rewards.ts`; items 3 and 4 were already gone)
- category: debt
- impact: 4
- ease: 6
- detail: comment-vs-code mismatches where the CODE is the stale side. Each
  was left untouched by the docs PR (the two one-liners it did fix:
  `verify-drift.yml` now triggers on `enemy-keywords.ts`;
  `check-naming-law.mjs` now sweeps `apocrypha.cards.ts`).
  1. `axiomancer-mechanics/scripts/export-catalog.ts:106-113` —
     `parsePricingComments` reads `src/Cards/cards.library.ts`, which is the
     aggregator since THE BIG NUMBERS REWRITE; the `// pts:` blocks live in
     `src/Cards/library/*.cards.ts`, so catalog pricing is always empty.
     Confidence 60.
  2. `axiomancer-mechanics/src/CLI/combat-sim.cli.ts:11-13,43-45` — usage
     text and default loadout name `slippery-slope`, `brace-for-impact`,
     `festering-argument`, `soft-word`; none exist in the card library.
     Confidence 50 that the default path is broken (may fall through).
  3. `axiomancer-mechanics/src/Effects/world-tick.ts` —
     `processWorldEffectTick` has no caller outside tests in mechanics or
     mobile; `World/world.reducer.ts:206` used to point at a
     `Game/world.orchestrator.ts` that does not exist. Either wire it into
     `moveToNode` or delete it. Confidence 60.
  4. `axiomancer-mechanics/src/Effects/index.ts:167-190` —
     `TIER1_EFFECT_MAP` maps to `tier1_*` ids absent from both effect
     libraries (the deprecated-effects test bans them), so
     `applyTier1CombatEffect` always returns `noChange`; likewise
     `Enemy/enemy.library.ts:89-92` `T1_DEFAULT`. Delete or re-point.
     Confidence 80.
  5. `scripts/axio-mcp-server.mjs:39-62` — `ensureFresh` stats only
     `Cards/cards.library.ts` and `Effects/effects.library.ts`; an edit to
     `Cards/library/*.cards.ts` does not bump the mtime, so the "mid-session
     edit is caught" claim in its header is false for card edits.
     Confidence 50.
  Also observed: `scripts/check-baseline-freshness.mjs:33-41` says
  `World/Continents/**` is import-disjoint from Combat/Cards/Enemy/Character,
  but `Enemy/index.ts` and `Enemy/types.ts` type-import `MapName` from
  `../World/map.library` (runtime-erased, so the sweep numbers are unaffected).
- next: `/iterate` — verify each with a failing test first (1, 4 and 5 are
  cheap to witness), then fix or delete; 3 is a design call (wire or remove)
  and needs a `[loop-call]` note in the commit body.
- note 2026-09-25 (T4 compaction): items 3 (`Effects/world-tick.ts`) and 4
  (`TIER1_EFFECT_MAP`, `T1_DEFAULT`) no longer exist — deleted in T2a. Items 1, 2
  and 5 re-read live at `d615a35d`.

### [x] [debt] Source comments still name the retired `/deck-tuning` loop (2026-09-25) — CLOSED 2026-11-22 (this PR: reworded all 16 mentions in 8 mechanics src files to "the card-tuning loop" (no `/adjust-cards` command exists now; it is paused/retired too))
- category: debt
- impact: 2
- ease: 8
- detail: D10 retired `/deck-tuning` in T5 (#378). The instruction surfaces
  were repointed to `/adjust-cards`, but about 30 provenance comments in
  `axiomancer-mechanics/src/` still name it as the tuning loop. They were
  left alone deliberately to keep the T5 PRs collision-free. Examples:
  `combat.engine.ts:147-215`, `combat.playtest.ts`, `cards.pricing.ts`,
  `cards.sandbox.ts`, `combat.objective.ts`, and the e2e headers.
- next: `/iterate`, bundled with the next mechanics-source PR that
  re-stamps the baseline anyway. Reword to `/adjust-cards`, or to "the
  tuning loop (rebuild pending, jot `1fc33003`)" where the old loop's
  A/B surface is meant.

### [x] [content] measured drift: bw-k2/saint-beneath blood-price lowestVitaeFractionP10 0.66 -> 0.11 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1516
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-k2/saint-beneath with the blood-price deck (even spread) from 0.66 at 72b245d to 0.11 at a2fcf7b (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body-mind 0.69 -> 0.21 at a2fcf7b
- evidence 2026-11-09: body 0.67 -> 0.23 at a2fcf7b

### [x] [content] measured drift: bw-k2/saint-beneath elementalist lowestVitaeFractionP10 0.91 -> 0.75 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1517
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-k2/saint-beneath with the elementalist deck (even spread) from 0.91 at 72b245d to 0.75 at a2fcf7b (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.

### [x] [content] measured drift: bw-k2/saint-beneath elementalist meanRounds 4.8 -> 7.8 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1518
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-k2/saint-beneath with the elementalist deck (even spread) from 4.8 at 72b245d to 7.8 at a2fcf7b (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body-mind 4.5 -> 7.2 at a2fcf7b
- evidence 2026-11-09: body 4.4 -> 7.4 at a2fcf7b

### [x] [content] measured drift: bw-k2/saint-beneath blood-price+half lowestVitaeFractionP10 0.70 -> 0.33 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1519
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-k2/saint-beneath with the blood-price+half deck (even spread) from 0.70 at 72b245d to 0.33 at a2fcf7b (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body-mind 0.73 -> 0.36 at a2fcf7b
- evidence 2026-11-09: body 0.75 -> 0.37 at a2fcf7b

### [x] [content] measured drift: bw-k2/saint-beneath blood-price+half meanRounds 4.9 -> 7.8 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1520
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-k2/saint-beneath with the blood-price+half deck (even spread) from 4.9 at 72b245d to 7.8 at a2fcf7b (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body-mind 4.5 -> 7.6 at a2fcf7b
- evidence 2026-11-09: body 4.3 -> 7.1 at a2fcf7b

### [x] [content] measured drift: bw-k2/saint-beneath elementalist~20of30 meanRounds 5.2 -> 8.8 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1521
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-k2/saint-beneath with the elementalist~20of30 deck (even spread) from 5.2 at 72b245d to 8.8 at a2fcf7b (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body-mind 4.9 -> 8.0 at a2fcf7b
- evidence 2026-11-09: body 4.8 -> 8.0 at a2fcf7b

### [x] [content] measured drift: bw-k2/saint-beneath mixed~20of60 lowestVitaeFractionP10 0.74 -> 0.48 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1522
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-k2/saint-beneath with the mixed~20of60 deck (even spread) from 0.74 at 72b245d to 0.48 at a2fcf7b (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body-mind 0.75 -> 0.49 at a2fcf7b
- evidence 2026-11-09: body 0.76 -> 0.48 at a2fcf7b

### [x] [content] measured drift: cw-17/death-beholder grey+bare lowestVitaeFractionP10 0.28 -> 0.52 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1523
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for cw-17/death-beholder with the grey+bare deck (even spread) from 0.28 at 72b245d to 0.52 at a2fcf7b (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body 0.62 -> 0.77 at a2fcf7b

### [x] [content] measured drift: ld-16/death-beholder grey+bare lowestVitaeFractionP10 0.00 -> 0.22 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1524
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for ld-16/death-beholder with the grey+bare deck (even spread) from 0.00 at 72b245d to 0.22 at a2fcf7b (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.

### [x] [content] measured drift: bw-w5/wreckmaster grey meanRounds 8.9 -> 11.2 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1493
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-w5/wreckmaster with the grey deck (even spread) from 8.9 at 587ec54 to 11.2 at beb11aa (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body-mind 8.9 -> 11.2 at beb11aa
- evidence 2026-11-09: body 8.9 -> 11.2 at beb11aa

### [x] [content] measured drift: bw-w5/wreckmaster grey+bare lowestVitaeFractionP10 0.08 -> 0.42 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1494
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-w5/wreckmaster with the grey+bare deck (even spread) from 0.08 at 587ec54 to 0.42 at beb11aa (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body-mind 0.08 -> 0.42 at beb11aa
- evidence 2026-11-09: body 0.08 -> 0.42 at beb11aa

### [x] [content] measured drift: bw-w5/wreckmaster grey+bare meanRounds 11.0 -> 13.3 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1495
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-w5/wreckmaster with the grey+bare deck (even spread) from 11.0 at 587ec54 to 13.3 at beb11aa (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body-mind 11.0 -> 13.3 at beb11aa
- evidence 2026-11-09: body 11.0 -> 13.3 at beb11aa

### [x] [content] measured drift: bw-k2/saint-beneath grey lowestVitaeFractionP10 0.38 -> 0.70 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1485
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-k2/saint-beneath with the grey deck (even spread) from 0.38 at 0105f1f to 0.70 at 587ec54 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body-mind 0.44 -> 0.69 at 587ec54
- evidence 2026-11-09: even 0.70 -> 0.54 at a2fcf7b

### [x] [content] measured drift: bw-k2/saint-beneath grey meanRounds 6.0 -> 10.0 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1486
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-k2/saint-beneath with the grey deck (even spread) from 6.0 at 0105f1f to 10.0 at 587ec54 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body-mind 5.5 -> 9.6 at 587ec54
- evidence 2026-11-09: body 5.0 -> 9.4 at 587ec54
- evidence 2026-11-09: even 10.0 -> 23.5 at a2fcf7b
- evidence 2026-11-09: body-mind 9.6 -> 20.4 at a2fcf7b
- evidence 2026-11-09: body 9.4 -> 17.8 at a2fcf7b

### [x] [content] measured drift: bw-k2/saint-beneath grey+bare winRate 84% -> 98% (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1487
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for bw-k2/saint-beneath with the grey+bare deck (even spread) from 84% at 0105f1f to 98% at 587ec54 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.

### [x] [content] measured drift: bw-k2/saint-beneath grey+bare lowestVitaeFractionP10 0.00 -> 0.65 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1488
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-k2/saint-beneath with the grey+bare deck (even spread) from 0.00 at 0105f1f to 0.65 at 587ec54 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body-mind 0.16 -> 0.68 at 587ec54
- evidence 2026-11-09: body 0.40 -> 0.69 at 587ec54
- evidence 2026-11-09: even 0.65 -> 0.49 at a2fcf7b
- evidence 2026-11-09: body-mind 0.68 -> 0.51 at a2fcf7b
- evidence 2026-11-09: body 0.69 -> 0.54 at a2fcf7b

### [x] [content] measured drift: bw-k2/saint-beneath grey+bare meanRounds 7.0 -> 12.4 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1489
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-k2/saint-beneath with the grey+bare deck (even spread) from 7.0 at 0105f1f to 12.4 at 587ec54 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body-mind 6.4 -> 10.8 at 587ec54
- evidence 2026-11-09: body 5.8 -> 10.2 at 587ec54
- evidence 2026-11-09: even 12.4 -> 32.6 at a2fcf7b
- evidence 2026-11-09: body-mind 10.8 -> 25.8 at a2fcf7b
- evidence 2026-11-09: body 10.2 -> 22.7 at a2fcf7b

### [x] [content] measured drift: bw-k2/saint-beneath mixed~20of60 meanRounds 4.5 -> 7.0 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1490
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-k2/saint-beneath with the mixed~20of60 deck (even spread) from 4.5 at 0105f1f to 7.0 at 587ec54 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body-mind 4.2 -> 6.6 at 587ec54
- evidence 2026-11-09: body 4.0 -> 6.3 at 587ec54
- evidence 2026-11-09: even 7.0 -> 11.7 at a2fcf7b
- evidence 2026-11-09: body-mind 6.6 -> 11.0 at a2fcf7b
- evidence 2026-11-09: body 6.3 -> 10.8 at a2fcf7b

### [x] [content] measured drift: bw-k2/saint-beneath blood-price meanRounds 3.1 -> 5.4 (body-mind, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1491
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-k2/saint-beneath with the blood-price deck (body-mind spread) from 3.1 at 0105f1f to 5.4 at 587ec54 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body 2.9 -> 5.5 at 587ec54
- evidence 2026-11-09: even 5.0 -> 8.8 at a2fcf7b
- evidence 2026-11-09: body-mind 5.4 -> 8.2 at a2fcf7b
- evidence 2026-11-09: body 5.5 -> 8.1 at a2fcf7b

### [x] [content] measured drift: bw-w5/green-jelly grey lowestVitaeFractionP10 0.25 -> 0.90 (even, 2026-10-30) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1141
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-w5/green-jelly with the grey deck (even spread) from 0.25 at e36c9b8 to 0.90 at 00e0876 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-10-30: body-mind 0.25 -> 0.90 at 00e0876
- evidence 2026-10-30: body 0.25 -> 0.90 at 00e0876

### [x] [content] measured drift: bw-w5/green-jelly mixed~20of60 lowestVitaeFractionP10 0.72 -> 0.88 (even, 2026-10-30) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1142
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-w5/green-jelly with the mixed~20of60 deck (even spread) from 0.72 at e36c9b8 to 0.88 at 00e0876 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-10-30: body-mind 0.72 -> 0.88 at 00e0876
- evidence 2026-10-30: body 0.72 -> 0.88 at 00e0876

### [x] [content] measured drift: bw-k2/death-beholder grey lowestVitaeFractionP10 0.00 -> 0.23 (body-mind, 2026-10-30) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1143
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-k2/death-beholder with the grey deck (body-mind spread) from 0.00 at e36c9b8 to 0.23 at 00e0876 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.

### [x] [content] measured drift: bw-c1/green-jelly grey lowestVitaeFractionP10 0.76 -> 0.96 (even, 2026-10-30) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1144
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-c1/green-jelly with the grey deck (even spread) from 0.76 at e36c9b8 to 0.96 at 00e0876 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-10-30: body-mind 0.76 -> 0.96 at 00e0876

### [x] [content] measured drift: bw-l4/green-jelly grey lowestVitaeFractionP10 0.78 -> 0.96 (even, 2026-10-30) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1145
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-l4/green-jelly with the grey deck (even spread) from 0.78 at e36c9b8 to 0.96 at 00e0876 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.

### [x] [content] measured drift: bw-w2/float-eye grey lowestVitaeFractionP10 0.74 -> 0.95 (even, 2026-10-30) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1127
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-w2/float-eye with the grey deck (even spread) from 0.74 at 368f4f2 to 0.95 at 79c5899 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-10-30: body-mind 0.74 -> 0.95 at 79c5899
- evidence 2026-10-30: body 0.74 -> 0.95 at 79c5899

### [x] [content] measured drift: bw-m1/float-eye grey lowestVitaeFractionP10 0.75 -> 0.96 (even, 2026-10-30) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1128
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-m1/float-eye with the grey deck (even spread) from 0.75 at 368f4f2 to 0.96 at 79c5899 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-10-30: body-mind 0.75 -> 0.96 at 79c5899
- evidence 2026-10-30: body 0.75 -> 0.96 at 79c5899

### [x] [content] measured drift: bw-t1/float-eye grey lowestVitaeFractionP10 0.78 -> 0.97 (even, 2026-10-30) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1129
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-t1/float-eye with the grey deck (even spread) from 0.78 at 368f4f2 to 0.97 at 79c5899 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.

### [x] [content] measured drift: bw-t2/float-eye grey lowestVitaeFractionP10 0.79 -> 0.97 (even, 2026-10-30) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1130
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-t2/float-eye with the grey deck (even spread) from 0.79 at 368f4f2 to 0.97 at 79c5899 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.

### [x] [content] measured drift: bw-k2/death-beholder grey winRate 35% -> 45% (even, 2026-10-30) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1131
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for bw-k2/death-beholder with the grey deck (even spread) from 35% at 368f4f2 to 45% at 79c5899 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-10-30: even 45% -> 85% at 00e0876
- evidence 2026-10-30: body-mind 80% -> 98% at 00e0876

### [x] [content] measured drift: ld-16/death-beholder grey lowestVitaeFractionP10 0.31 -> 0.50 (body-mind, 2026-10-30) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1132
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for ld-16/death-beholder with the grey deck (body-mind spread) from 0.31 at 368f4f2 to 0.50 at 79c5899 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-10-31: even 0.07 -> 0.28 at cf431a4
- evidence 2026-11-01: even 0.28 -> 0.05 at 431ed71

### [x] [content] measured drift: cw-12/green-jelly grey lowestVitaeFractionP10 0.55 -> 0.78 (even, 2026-10-29) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1081
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for cw-12/green-jelly with the grey deck (even spread) from 0.55 at 62912e3 to 0.78 at 3993f2a (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-10-29: body-mind 0.73 -> 0.89 at 3993f2a
- evidence 2026-10-30: even 0.78 -> 0.96 at 00e0876

### [x] [content] measured drift: cw-17/death-beholder grey winRate 50% -> 85% (even, 2026-10-29) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1082
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for cw-17/death-beholder with the grey deck (even spread) from 50% at 62912e3 to 85% at 3993f2a (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-10-29: body-mind 83% -> 100% at 3993f2a
- evidence 2026-10-30: even 85% -> 100% at 00e0876

### [x] [content] measured drift: cw-17/death-beholder grey lowestVitaeFractionP10 0.00 -> 0.45 (body-mind, 2026-10-29) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1083
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for cw-17/death-beholder with the grey deck (body-mind spread) from 0.00 at 62912e3 to 0.45 at 3993f2a (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-10-29: body 0.37 -> 0.60 at 3993f2a
- evidence 2026-10-30: even 0.00 -> 0.35 at 00e0876
- evidence 2026-10-30: body-mind 0.45 -> 0.61 at 00e0876
- evidence 2026-11-01: even 0.55 -> 0.35 at 431ed71

### [x] [content] measured drift: bc-15/death-beholder grey lowestVitaeFractionP10 0.23 -> 0.48 (body-mind, 2026-10-29) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1084
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bc-15/death-beholder with the grey deck (body-mind spread) from 0.23 at 62912e3 to 0.48 at 3993f2a (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-10-30: even 0.04 -> 0.27 at 79c5899

### [x] [content] measured drift: bw-8/green-jelly grey winRate 100% -> 83% (even, 2026-10-28) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1029
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for bw-8/green-jelly with the grey deck (even spread) from 100% at 160385b to 83% at 6ba3c34 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-10-28: body-mind 100% -> 83% at 6ba3c34
- evidence 2026-10-28: body 100% -> 83% at 6ba3c34

### [x] [content] measured drift: bw-8/green-jelly grey lowestVitaeFractionP10 0.25 -> 0.00 (even, 2026-10-28) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1030
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-8/green-jelly with the grey deck (even spread) from 0.25 at 160385b to 0.00 at 6ba3c34 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-10-28: body-mind 0.25 -> 0.00 at 6ba3c34
- evidence 2026-10-28: body 0.25 -> 0.00 at 6ba3c34

### [x] [content] map copy: Breakwater node blurbs that do not match their events (AW1b, 2026-10-26) — CLOSED 2026-11-22 (T folded the six Breakwater blurbs into 177.3, the Chapter 1 line review, via /oversight)
- category: content
- impact: 3
- ease: -
- source: Phase AW1b, `axiomancer-mobile/state/exploration-maps/__tests__/node-blurb-event.test.ts` (`PINNED_MISMATCHES`); the swarm's R13 in `docs/reports/playtest-elementalist-act1-2026-10-24.md`.
- detail: three Breakwater nodes share no content word between the map blurb (`axiomancer-mobile/state/exploration-maps/breakwater.layout.ts`) and the event copy the node opens (`axiomancer-mechanics/src/World/MapEvents/content.ts`). The two caches draw from the shared `COAST_LOOT_CACHES` rotation, not copy written for the place; the Anvil uses the one `ANVIL_LINE` every region shares.
  - [ ] BW1b (2026-10-29) replaced the map: the 22-node ids above are gone. The test now pins the new
    Breakwater's mismatches: bw-m3, bw-h8 and bw-d2 (loot caches on the shared `COAST_LOOT_CACHES`), and the two
    villages bw-t4 and bw-m5 (the shared `ANVIL_LINE`). T's flavour follow-up for Chapter 1 settles them.
  - [ ] BW1e (116.5, 2026-11-12) put T's ruled quest lines on the Chapter 1 quest nodes. Their event copy no longer
    shares a word with the map blurb: bw-c2 (Fishermen's Camp) and bw-l5 (Lighthouse). The test pins both here until
    T rewrites the blurbs or rules the pairs fine. bw-b1 (River Bridge) was unpinned by 177.13: its description is
    now the placeholder `[content] The River Bridge.`, which shares words with its blurb.
- next: T's call per node (map copy, D88): rewrite the blurb, give the node event copy of its own, or rule the pair fine. The test's pin for a node goes in the same change, or the stale-pin case fails.

### [x] [content] map copy: Charcoal Wood node blurb that does not match its event (AW1b, 2026-10-26) — CLOSED 2026-11-22 (T ruled the pair fine (pin stays as an accepted mismatch), via /oversight)
- category: content
- impact: 3
- ease: -
- source: Phase AW1b, `axiomancer-mobile/state/exploration-maps/__tests__/node-blurb-event.test.ts` (`PINNED_MISMATCHES`).
- detail: one Charcoal Wood node shares no content word between its map blurb (`charcoal-wood.layout.ts`) and its event copy (`World/MapEvents/content.ts`, the shared `ANVIL_LINE`).
  - [ ] cw-18 The Well (blacksmith). Blurb: "A covered well. The cover is rotten." Event: "A lean-to forge, coals still breathing. The smith looks up from the anvil and nods at your dice."
- next: T's call (map copy, D88): a blurb that names the forge, an Anvil line of its own for the well, or the pair ruled fine. The pin goes in the same change.

### [x] [content] map copy: Beacon Crags node blurb that does not match its event (AW1b, 2026-10-26) — CLOSED 2026-11-22 (T ruled the pair fine (pin stays as an accepted mismatch), via /oversight)
- category: content
- impact: 3
- ease: -
- source: Phase AW1b, `axiomancer-mobile/state/exploration-maps/__tests__/node-blurb-event.test.ts` (`PINNED_MISMATCHES`).
- detail: one Beacon Crags node shares no content word between its map blurb (`beacon-crags.layout.ts`) and its event copy (`World/MapEvents/content.ts`, the shared `ANVIL_LINE`).
  - [ ] bc-12 The Gorge Falls (blacksmith). Blurb: "The water has cut the seam open. The iron is free." Event: "A lean-to forge, coals still breathing. The smith looks up from the anvil and nods at your dice."
- next: T's call (map copy, D88): a blurb that names the forge, an Anvil line of its own for the falls, or the pair ruled fine. The pin goes in the same change.

### [x] [tests] No state fixture wears a relic or boots a dying board, so the critique drive cannot see the relic icons or the DY1d skull (iterate 2026-10-28) — CLOSED 2026-11-22 (this PR: fixtures `wanderer-relic-satchel` (player.relics wears the Suppliant's Ring) and `wanderer-bw-fight-dying` (1 VITAE, `dying`, arrive on a fight); the drive's `satchel` entry uses the first and `combat-dying` the second; fixture tests added)
- category: tests
- impact: 4
- ease: 6
- detail: The critique drive now opens the satchel (`sage-bw-door-gate`) and `/death-return`, but every preset's `equipment` resolves to nothing (`Character/presets.ts`, "a run starts with none"), so the satchel shows only phials and IT1b's relic icons stay unseen; and no fixture stages a fight with the player dying, so DY1d's skull on the combat panes has no capture. Fix: a registry fixture with a `player.equipment` (or relic) override wearing one live relic, and one whose fight boots at 1 VITAE with `dying` set; then point the drive's `satchel` entry at the first and add a `combat-dying` entry. Fixture test data only, no roster change.
- source: iterate (CRITIQUE pass 107 HIGH, follow-up)

### [x] `HazardBoard.tsx` file-length outlier (~815 lines) — CLOSED 2026-11-22 (this PR: `HazardMeters.tsx` (SegBar, LiveMeter) and `HazardControls.tsx` (TrayDie, ApplyButton, PlayButton) extracted with their own styles, no behaviour change; HazardBoard.tsx 776 to 502 lines; a small test file each)
- category: debt
- impact: 3
- ease: 5
- detail: extraction candidate; several other mobile files are
  length outliers. Extract sub-components with their own tests.
- next: /iterate

### [x] [content] Six Breakwater enemy portraits break `verify-mobile` on `main`, and no CI-side fix closes it (fix-ci, verify-mobile run 42305194119, 2026-11-06) — CLOSED 2026-11-22 (stale: all six portraits have anim/backing sets and provenance; `FRAME_SET_EXEMPTIONS` is empty; AUDIT drain triage)
- category: content
- impact: 9
- ease: 2
- detail: `c2842354e` ("Add six Breakwater enemy portraits", PR #1406) added `bilge-stalker.webp`, `coralback.webp`, `quay-crab.webp`, `saint-beneath.webp`, `saltwick-swarm.webp` and `wreckmaster.webp` directly under `axiomancer-mobile/assets/images/enemies/`, with no registry or provenance entries — the PR's own body says this was deliberate ("This image-only PR leaves those entries for integration"). That alone fails `asset-provenance.test.mjs`'s "every art file is reachable from a registry" (6 orphans) — cheap to fix: an `ENEMY_ART_BY_KEY` entry per file plus a `provenance.json` record (verified locally, both go green). But `scripts/bake-backings.mjs`'s `rosterKeys()` treats every `<key>.webp` beside the registry as a foe that must draw its cells, and `scripts/enemy-backings.test.mjs`'s "the sweep found the roster and its cells" asserts `foe.planes.length === 24` for literally every roster key, unconditionally — it has no `FRAME_SET_EXEMPTIONS` awareness at all (confirmed: that name appears nowhere in `bake-backings.mjs` or `enemy-backings.test.mjs`). Phase AN5e closed the "every portrait animates" invariant for the prior 17 foes (each has an `anim/<key>/` set of 24 cells); these six have none, so they fall back to their single still (`drawnFiles()`), i.e. 1 cell, not 24. Registering them in `ENEMY_ART_BY_KEY` without a frame set also fails the jest suite `every-portrait-has-a-set.test.ts` (`ENEMY_ART_KEYS.length` goes 17 -> 23, and the new keys have neither a set nor an explicit `FRAME_SET_EXEMPTIONS` entry) — verified locally, 5 failures. Adding an explicit exemption would close that jest suite (it's designed for exactly this: "install a set, or exempt it explicitly") but does nothing for `enemy-backings.test.mjs`, which has no exemption path to honor it. So there is no change on the CI side alone that gets `npm run verify -w axiomancer-mobile` green: the real fix is a 24-cell animated frame set per foe (144 new cells total), which is new art content — out of scope for an autonomous CI fix (fix-ci hard rule 3) and owner-led per D58's content bias. Reverting the six files was considered and rejected for this run: pulling already-merged content back out unilaterally, with no T present to confirm, is a bigger call than this skill is meant to make unattended.
- next: a content/process call, not a code fix: either (a) author the six frame sets as a normal "AN"-phase content chunk (`AN5a`-`AN5e` is the precedent) so the roster invariant holds the way it does for every other foe, or (b) teach `enemy-backings.test.mjs`/`bake-backings.mjs` to honor `FRAME_SET_EXEMPTIONS` so a still-only portrait can be declared exempt (a deliberate design relaxation, not a CI patch), or (c) T decides to pull the six files back out of `axiomancer-mobile/assets/images/enemies/` until their sets are ready. Until one of those lands, `main`'s `verify-mobile` stays red and blocks every other tick; this row is the record of why a code-only fix-ci pass could not close it. **Answered by spec 157 (plot, 2026-11-06):** T's enemy recast makes the six portraits six real library foes, which is route (a) with the sets already authored in PR #1409. Chunk **157.3 (EN3c)** closes this row — it wires the art registry, the provenance records, the six frame sets and the baked backings, and takes `asset-provenance.test.mjs`, `enemy-backings.test.mjs` and the one-enemy-per-installed-set guard green together. It requires 157.1 (EN3a), which creates the entries. Routes (b) and (c) are dropped: no set is retired by this recast, so `FRAME_SET_EXEMPTIONS` stays empty and nothing is pulled back out.

### [x] [content] BUG1j's universal befriend collapses the greedy sim policy's chapter-clear rate from ~85% to ~12% (fix-ci, verify-mobile run 41245913757, 2026-10-31) — CLOSED 2026-11-22 (stale: BUG1j was retired 2026-11-03 and befriending removed (spec 144); AUDIT drain triage)
- category: content
- impact: 6
- ease: 4
- detail: `sim/run-driver.test.ts`'s "every Breakwater node kind" case (seed 1) went red on `main` after BUG1j (`b23c5f768`, "every foe can be befriended... no XP"): `isEnemyBefriendable` now holds for every foe (previously only the Green Jelly carried a `friendshipReward`), and the `greedy`/`blind` combat sim policy (`combat.sim-policies.ts`) already scored Befriend highest whenever a foe's VITAE was at or below 30% (`BAND_BEFRIEND_LOW_HP`, `LOW_HP_FRACTION`) — a threshold that happens to equal `BEFRIEND_TUNING.defaultHpGate` (also 0.3). Pre-BUG1j, that scoring never fired outside the Green Jelly; post-BUG1j it fires on nearly every winnable fight, so the `wanderer`/`greedy` headless run spares instead of finishing almost every fight it would have won, earning no XP or loot and dying well short of the Breakwater's villages. Measured over seeds 1-40 with `WANDERER_POLICY`: 34/40 `chapter-clear` before BUG1j (`950074f58`), 5/40 after (`0afc538bf`); most runs now die around `bw-t1`/`bw-h3`/`bw-h7`/`bw-c1`, never reaching `bw-t4`/`bw-m5`. Fixed the red run by repointing the test at seed 8 (also full node-kind coverage, `chapter-clear`) — a seed choice, not a balance assertion (the test's own docstring: "the tests check the driver, never the game's balance") — but the underlying survival-rate collapse of the designated "tuned balance witness" is a real content change worth a deliberate look, not an incidental one.
- next: a design call on whether `greedy`'s Befriend-at-low-VITAE preference should still fire against every foe now that it pays no XP/loot (tune `BAND_BEFRIEND_LOW_HP` down, gate it to foes that still carry a `friendshipReward`-like marker, or accept the new survival curve and let `/iterate` or a measured-truth run re-baseline against it).

### [x] [content] map content: the seven Act 1 gathering nodes grant materials nothing spends (AW1b, 2026-10-26) — CLOSED 2026-11-22 (stale: the gathering kind was cut (NK1a); no layout references it; AUDIT drain triage)
- category: content
- impact: 4
- ease: -
- source: Phase AW1b (A10); `plan/phases/phase_AW1_act1_walk.md` Sources; `plan/playtest-harness.md` "Where things stand".
- detail: `kind: 'gathering'` is live, not minigame residue: it replaced the retired Gleaning minigame (save v18 to v19), grants one named material through the paced `/event` receipt, advances `collect` quest objectives and feeds the hazard puzzle outcome and the labyrinth pools. Seven Act 1 nodes carry it: bw-4, bw-11 (Breakwater), cw-4, cw-8, cw-14 (Charcoal Wood), bc-7 (Beacon Crags), ld-7 (Lantern Deep). But no code in mechanics or mobile spends a material, so every grant is a dead end for the player.
- next: T's call (map content, D88), one of: (a) keep the nodes as they are; (b) give materials a use (a brief T approves: the Anvil, a quest, a shop); (c) re-point the seven nodes to another kind. The plot's leading option is (a) with (b) to follow.

### [x] [tests] Run the seeded review replay on the three-lens reviewer once RV1c is on `main` (2026-10-17) — CLOSED 2026-11-22 (stale: RV1c merged (#610); `docs/reports/eval/latest.md` carries the seeded-review section; AUDIT drain triage)
- category: tests
- impact: 6
- ease: 8
- detail: phase RV1c (#610) shipped `node scripts/eval/seeded-replay.mjs
  --judge review` and the three lenses in `skills/review.md`, but the
  `review` job runs `main`'s copy of the skill (its `pre_run`), so neither
  the fan-out nor its replay can be measured before T merges RV1c. The
  seeded-review section of `docs/reports/eval/latest.md` reads "not
  measured" until then. Once RV1c is on `main`: run the command (it pushes
  eight `eval/*` branches, opens them as `eval:seed` drafts, dispatches
  `pr-review.yml` on each, waits up to 35 min, then closes every PR and
  deletes every branch), commit `docs/reports/eval/seeded.json` and
  `latest.md`, and check `gh pr list --label eval:seed` is empty. This
  also proves brief RV1 A7 and the RV1c Measure line (lens tags on a
  verdict: read any medium or high `loop:pr` PR's verdict after the merge).
- next: `/iterate` (a measurement run, plan-only diff under `docs/reports/`).

### [x] [bug] "SACRIFICE any amount" never asks the player for an amount (RC2 walk, 2026-10-11) — CLOSED 2026-11-22 (stale: CombatBoard renders an xRange picker (`programXRange`); the blood-price test covers the amount; AUDIT drain triage)
- source: RC2 walk 2026-10-11 (eb75f451, Blood Price test deck, attended; accepted for the v0.2.0 tag by T, D83)
- category: bug
- impact: 6
- ease: 5
- detail: Leg 1: Blood Price E-10d ("SACRIFICE any amount (max 15)") played with a die sacrificed 1 with no prompt (log seq 78, `vitae-sacrificed amount:1`), and Blood for Blood chose its X itself. The card's main decision is taken from the player.
- next (`/iterate`): add an amount picker (a stepper or slider, 1..max, capped by VITAE) when a card has a variable SACRIFICE, and feed the chosen amount to the engine; engine test that the amount is honoured, mobile test for the picker.

### [x] [balance] The Brine Hag keeps 152 VITAE in every region (RC2 walk, 2026-10-11) — CLOSED 2026-11-22 (stale: the Brine Hag is gone from the library (replaced by the Green Jelly); AUDIT drain triage)
- source: RC2 walk 2026-10-11 (eb75f451, Blood Price test deck, attended; accepted for the v0.2.0 tag by T, D83)
- category: balance
- impact: 5
- ease: 6
- detail: All four walk Hags had 152 VITAE (Breakwater to Lantern Deep), while Float-Eye scaled 92 to 108 to 124 and the Doorwarden 258 to 312 to 368 to 422 as the pilgrim went from level 1 to 6. Honest Hag fights averaged 3.25 turns against D82's target of about 5; three of four ended through mercy at about 30%.
- next (`/iterate`): check `scaleEnemyToLevel` and the map pins: is the elite missing its region scale (a bug: fix it and re-run the lane pacing sim), or is 152 pinned on purpose? Any retune of the Hag's numbers is T's call (attended, as D82 was); file a `[loop-call]` if it is ambiguous.

### [x] [contract] Pre-purge saves keep purged card ids; combat throws on them (B4 F2, 2026-10-01) — RESOLVED 2026-10-02 (b09e1de0, RC session: `dropUnknownCardIds` runs on every load, mobile and CLI, with tests) — CLOSED 2026-11-22 (stale: already RESOLVED in b09e1de0 (`dropUnknownCardIds`); AUDIT drain triage)
- category: contract
- impact: 6
- ease: 6
- detail: no `game.migrate.ts` hop drops player card ids the P1 purge
  deleted. A pre-purge save keeps them in `knownCards` /
  `combatRewardCards`; `buildCombatDeck` (`combat.deck.ts:71`) deals them
  and `executeCard` throws `not found in library` (`card.engine.ts:105`).
  Traced by reading, not run. `plan/revamp/card-rules-inventory.md` §14.
- next (`/iterate`): reproduce with a v26-era fixture save; add a hop that
  filters both lists through `getCardById` (re-seed `STARTING_CARD_IDS` if
  `knownCards` empties), with a migration test.

### [x] [tests] The carrier rule (D45) has no enforcer; BLEED has no carrier (B4 F1, 2026-10-01) — CLOSED 2026-11-22 (stale: CS1's `card-rules.engine.test.ts` enforces the carrier rule; BLEED residue stays in the atlas-words row; AUDIT drain triage)
- category: tests
- impact: 5
- ease: 5
- detail: nothing checks that an atlas row, gloss, silhouette or status
  glyph has a live carrier. BLEED is registered in all four with none (the
  "Bleeding" hazard never applies `debuff_bleed`). Dead rows also sit in
  `KEYWORD_FAMILY`, `EFFECT_GLYPHS` and `FREE_KW_GLYPH`. Inventory §8, §9.
- next (`/iterate`): add a carrier walk to `scripts/content-drift.mjs`
  (cards, enemy decks, items, hazards, map events, dice, anvil), delete
  the rows it fails (deletion only, D58), and keep it in root `npm test`.

### [x] [infra] A reconciled merge commit reached main with no verify-* run, tripping the deploy gate fail-closed (2026-09-29) — CLOSED 2026-11-22 (stale: the loop lands by PR now; deploy-check prints the diagnostic and pat-probe/deploy-comment cover the token case; AUDIT drain triage)
- category: infra
- impact: 5
- ease: 5
- detail: HEAD `19446f42` ("merge: reconcile with concurrent skip-comment
  gate fix", #417) touches gated paths but no `verify-mechanics` /
  `verify-mobile` workflow ever ran for it — only `ci-autofix` (skipped),
  `deploy-comment` and `close-trailers` did. `npm run deploy:check` fails
  closed against it ("grace window" expired, no gated workflow found),
  with its own hint: a push made with the default `GITHUB_TOKEN` (as
  opposed to the repo's `GH_PAT`) never triggers further workflow runs.
  Not new to tonight — `709d6c2d` (PR #412's merge commit) shows the same
  gap in `gh run list`, while `9dd4512e` (PR #411) got a full verify set —
  so this looks like an intermittent gap around merge commits specifically
  (a manual `git merge` conflict-resolution push, per the root CLAUDE.md's
  PR check-in convention, rather than a `gh pr merge`), not a one-off.
  The underlying commits (`aa12ff58`, `f47fb4c9`) were each verified green
  before the merge, and this digest's own `npm run verify` (§3 step 6)
  covers the same tree, so nothing is unverified in substance — only the
  merge commit's own CI record is missing.
- next (`/iterate` or `/fix-ci`): find why some merge-commit pushes don't
  trigger `verify-*` (token identity used for the push, branch-protection
  required-checks config, or a workflow trigger filter) and either fix the
  trigger or teach `deploy:check` to treat a merge commit whose parents
  are both already green as satisfied without its own run.

### [x] [content] Consumable buffs borrow unrelated keyword glosses on their status chips (2026-09-28) — CLOSED 2026-11-22 (stale: `SUPPORT_KEYWORD` is empty; no support effect borrows a keyword gloss; AUDIT drain triage)
- category: content
- impact: 3
- ease: 6
- detail: `SUPPORT_KEYWORD` in `axiomancer-mobile/state/combat/keywords.ts`
  maps consumable and engine buffs to the closest live keyword, so a crit
  or status-chance buff shows a MARK chip with Mark's gloss, and haste
  shows DRAW. The chip then explains a mechanic the buff does not have.
  The keyword purge (D45) removed the FORETELL label from
  `buff_accuracy_up`, which now shows its own effect name.
- next (`/iterate` or `/adjust-equipment`): give each mapped buff its own
  effect-name label (as `buff_accuracy_up` now does) unless it really
  applies the keyword, and pin the mapping with a test.

### [x] [balance] Post-purge: the level-3 King of Revenge is 0/40 against the grey deck (2026-09-27) — CLOSED 2026-11-22 (stale: the King of Revenge appears nowhere in source; the fishing village was recast; AUDIT drain triage)
- category: balance
- impact: 6
- ease: 4
- detail: measured in the P1 matrix (baseline stamp `c6fd758c`: early
  60%, mid 83%, late 99%, impossible 67%). fishing-village's boss, reached
  around level 3 with Blow 5 / Ward 3 / Word 2 and at most a few grey
  rewards, wins 0 of 40 sims. The stage bands are healthy, so this is one
  foe, not the curve. The fix is enemy-side (its phase count or VITAE) or
  waits for the card agent's library (D37). Do not shrink numbers (pillar
  1); buff the neighbours or re-pin the foe.
- next: `/adjust-enemies`. Re-run the King's cell with `npm run
  baseline:check` fresh, then decide re-pin vs wait. Record the choice here.

### [x] [content] Post-purge: the colour systems are dormant, but the Momentum tutorial still teaches them (2026-09-27) — CLOSED 2026-11-22 (stale: no first-combat Momentum tutorial exists any more; only the momentum info popup; AUDIT drain triage)
- category: content
- impact: 4
- ease: 5
- detail: every live card is grey ("Any die can power this card"), so
  momentum, surge and colour yields never fire for the player. The
  first-combat Momentum tutorial still explains that system, so a new
  player learns a rule they cannot use. The systems stay (the card agent
  may bring colour back, D37). The copy is the problem.
- next: gate the Momentum tutorial on the deck holding a coloured card,
  and leave the system code alone. Revisit when coloured cards return.

### [x] [gap] Old Marrow's quest payoff can never be reached: no choice leads to `thanks`, and he stands before the boss on a forward-only map — CLOSED 2026-11-22 (stale: Old Marrow and its map are gone from source; AUDIT drain triage)
- category: gap
- impact: 5
- ease: 5
- detail: filed 2026-09-28 by `/adjust-npcs` pass 21, from a reachability
  walk over every staged tree (root to `nextNodeId`). The `thanks` node on
  Old Marrow's tree (`Coastal-Village/maps.ts`, ~line 86) has four
  `questCompleted: 'starting-quest'` replies. They pay 25 or 12 gold, set
  `marrow_pressed`, or start `get-to-forest` via `next_steps`. No choice
  anywhere points at `thanks`, and a pickaxe search of the history
  (`-S"nextNodeId: 'thanks'"`) finds that none ever did. The map rules out a
  simple link as a fix. Marrow is staged only at `fv-2` (column 1). The King
  of Revenge is at `fv-6` (column 8), and fishing-village's graph only moves
  forward, so the player never meets Marrow after the kill. The knock-on
  effects: `marrow_pressed` is never set, so Captain Blackwater's Phase 53e
  read-back (`marrow_pressed_recognition`) never shows. `get-to-forest` is
  granted by the `fv-10` travel door instead, as `content.ts` ~990 notes.
  The quest's own `reward` still pays on completion, so the player loses no
  money, only the beat. This is related to pass 58's pending "the village
  still points at the breakwater" row: Marrow's `offer` line is part of the
  same rework.
- why not shipped in the steward tick: this is not a small fix. It needs a
  post-boss Marrow node on fishing-village's graph, which displaces a node
  and changes the map's kind spread and its e2e pins. It also needs a
  `questCompleted`-gated greet reply into `thanks` and new prose, so it is
  cross-surface and "large" under THE GROWTH FLOOR ¶2. The alternative is
  to retire `thanks`/`next_steps` and the Blackwater read-back as dead
  content. Pick one once the fishing-village breakwater-line row is worked,
  because both edit Marrow's tree.
- next (`/iterate`): either (a) re-stage Marrow at a column-9 node beside
  the `fv-10` door and add a gated greet reply into `thanks`
  (`content-curator` for the line), or (b) retire `thanks`, `next_steps`
  and `marrow_pressed_recognition` as unreachable. Pin whichever you choose
  with a reachability test.

### [x] [gap] Act 1 has no shop, so the relic kit the 2026-09-23 owner call put "on the road" is five maps away — CLOSED 2026-11-22 (stale: Act 1 villages sell cards, rest and the Anvil (NK1c, VL1b); AUDIT drain triage)
- category: gap
- impact: 6
- ease: 6
- detail: filed 2026-09-27 by `/adjust-equipment` pass 21. The owner call of
  2026-09-23 (THE VERY START) made a fresh run seed no relics. Only the
  Suppliant's Ring comes at the first node, and "the markets sell them".
  `nfForestMarket` (`MapEvents/content.ts` ~129, Glen Market, `nf-8`) says
  in its comment that "the first market on the road stocks the Phase-19
  starter kit's weapon, armor and charm, so the intended opening loadout is
  buyable before the forest deepens". The map revamp moved that road. Across
  the Breakwater, the Charcoal Wood, the Beacon Crags, the Lantern Deep
  (M3a–M3d) and fishing-village, there is no `village` node and no `shop:`
  (the only `shop:` payloads are northern-forest's and later maps'). So a
  new game plays all of Act 1 plus fishing-village with one signature
  (the ring). It has nowhere in Act 1 to spend its loot-cache and fight
  currency; fishing-village's blacksmith swaps gear variants but sells no
  relic. Glen Market is the sixth map. The Lantern Deep even has a "market grotto"
  landmark (`ld-10`), but it is staged as a camp: "The traders let you sleep
  behind the stalls."
  Prior art: `kb:slay-the-spire-the-board-game/rules/actions` (src-006).
  Shops that sell potions and relics are part of every act's map there, not
  something saved for later acts.
- why not shipped in the steward tick: the fix changes the kind spread of
  maps authored under T's D21–D35 rulings, along with their e2e kind pins. That
  makes it a cross-surface change, which is "large" under THE GROWTH FLOOR
  ¶2. No new item, keyword or art is needed.
- next (`/iterate`): stage one Act 1 `village` node with a merchant-less
  `shop:` (`VillagePayload.merchants` may be empty, so D29 and the Act 1
  people session (rows below) aren't touched). Stock it with the starter
  kit (`relic-overwhelming`, `relic-read`, `relic-press-the-point`) plus
  `minor-healing-potion`. There are two readings. (a) `ld-10`, the market
  grotto: this is truest to the plate, but it comes late (map 4) and turns
  one of three camps into a village. (b) A node in the Charcoal Wood (map 2):
  the kit comes early, but no landmark there is named for a market. Pick
  (a) unless a playtest shows the kit arriving too late. Update Glen
  Market's comment and the map's kind-spread comment and test, and add an
  e2e that pins a `shop:` reachable in Act 1 from the default start.

### [x] [content] A pinned unique pays a full level of XP in Act 1 (the Charcoal Wood's kudan) — CLOSED 2026-11-22 (stale: the Kudan is in no source file; cw-7 is the Stone Circle; AUDIT drain triage)
- category: content
- impact: 3
- ease: 5
- detail: filed 2026-09-26 (M3e residue). `cw-7` stages `kudan`, a `unique`
  foe (native level 10), pinned at level 2. `scaleEnemyToLevel` rescales its
  default XP to 2 x 500 = 1,000, so this one fight is worth a full level:
  more than the rest of the Charcoal Wood (410) and about a third of all of
  Act 1 (~2,870). Every other Act 1 fight is `simple`/`normal`/`elite` (10 to
  200 XP). D30 allows one elite per region; it says nothing about uniques, so
  `act1-elites.engine.test.ts` does not catch it.
- next: `/adjust-enemies` (enemies are in the steward rotation): swap cw-7 to
  a `normal` foe from the northern forest roster, or pin its XP; then add a
  "no `unique` in Act 1" case to `act1-elites.engine.test.ts`.

### [x] [gap] The Breakwater has no people of its own — an attended story-spec session (D34) [parked: R11 — via /oversight 2026-09-28] — CLOSED 2026-11-22 (stale: the Breakwater was rebuilt (BW1a-e) with quest givers at bw-c2 and bw-l5; AUDIT drain triage)
- parked: people, story and art are content (D58). T parked this legacy
  `[needs-user-call]` row via `/oversight` 2026-09-28; it returns with R11
  (people, story) or B8 (art), after RC. `/iterate` skips it.
- category: gap
- impact: 5
- ease: 4
- detail: filed 2026-09-26. T chose (D34) to give the Breakwater NPCs of its
  own rather than move fishing-village's there. Until then a new game meets
  its first NPC and first quest (Old Marrow's starting quest, Phase 53c)
  only after all of Act 1, in fishing-village, and
  `quest-giver-reachable.engine.test.ts` pins `startMap: 'fishing-village'`,
  so nothing checks the default start. The Breakwater's "What happens here"
  in `content/story/story-overview.md` is still open, and hard rule 3 forbids
  inventing a named character alone, so this is not a loop phase.
- next: an attended `story-spec`/`character-spec` session with T: settle what
  happens at the Breakwater, draft 1–2 people for T's sign-off, then stage
  them (`npcs:` on the map, dialogue via `content-curator`) and point
  `quest-giver-reachable` at the default start.

### [x] [debt] T5 Tier 2 docs — named for archive but still have consumers (2026-09-25; archive part resolved, effects/enemy rewrite open) — CLOSED 2026-11-22 (stale: the Tier 2 docs (`docs/effects.md`, `docs/enemy.md`) no longer exist; AUDIT drain triage)
- **Context:** trim T5 archived the Tier 2 docs rows
  (`archive-pre-revamp:plan/archive/2026-09-25-trim-t5/`). Six files the spec named have inbound
  pointers the trim could not repoint, because the pointers live under
  `.claude/` (classifier-blocked for autonomous runs; see the T5 hand-off
  item 2). Kept in place per the trim standing frame ¶1; the spec's Tier 2
  row over-counted them.
- `axiomancer-mechanics/docs/effects.md`, `docs/enemy.md` — cited by
  `.claude/skills/brainstorm-mechanics/SKILL.md:40,42` and
  `.claude/skills/world-spec/SKILL.md:44`, plus live docs (`quickstart.md`,
  `api.md`, `combat.md`, `world.md`, `morality.md`, mobile
  `asset-conventions.md`) and a `public-barrel.engine.test.ts` comment. These
  are reference docs kept current in place (effects.md's API table was edited
  in T3); their stale bodies are already filed in the "stale docs" row
  below. Rewrite in place, do not archive.
- **Resolved 2026-09-25 (attended, post-T5):** `profane-canon.md`, spec 10
  and spec 35 archived to `archive-pre-revamp:plan/archive/2026-09-25-trim-t5/axiomancer-mechanics/`.
  The `.claude/` citations were repointed: `card-expert.md` and
  `combat-playtest.md` now cite the archive paths, and the three design
  skills cite the live `docs/morality.md` in place of spec 10. So were
  `skills/adjust-cards.md`, `skills/forge.md`, spec 34, the big-numbers
  prompt, bearings and the `combat.objective.ts` comment. The
  `swap-pool-fanout` ledger went in the T5 residue. Only the
  `effects.md` / `enemy.md` rewrite-in-place item above stays open.
- **Hazard duplicates (spec row "hazard docs ×3"):** only one was a true
  copy — the mobile mirror `design/encounters/hazard-card-library.md`,
  archived in T5 (the mechanics file is the one copy). The mobile
  `design/encounters/hazard.md` and `design/hazard-minigame-mobile.md` are
  distinct mobile-UX docs that already point at the mechanics rules docs;
  kept.

### [x] [content] The shipped Drowned Parish opening contradicts the ruled story — attended session needed (2026-09-24) — CLOSED 2026-11-22 (stale: `fvArrival` is gone; Chapter 1 opens on the Breakwater, so the premise no longer holds; AUDIT drain triage)
- category: content
- impact: 8
- ease: 3
- detail: `story-overview.md` rulings 7 and 10–12: play begins as X, a grown
  man, flees the Drowned Parish with The Covenant tracking him. The player
  knows nothing else at the start; the prologue arrives later as memories.
  The shipped map (`axiomancer-mechanics/src/World/Continents/Coastal-Village/maps.ts`,
  `src/World/MapEvents/content.ts` `FISHING_VILLAGE_NEW_PLAYER_POOLS`)
  instead opens at the docks (`fv-1` `fvArrival`). Old Marrow hires a local
  boy to kill the King of Revenge (`fv-2`, `starting-quest`; boss `fv-6`),
  and three dinner-table dilemmas give him a father (`fv-4`
  stranger's net, `fv-14` what do I tell father, `fv-16` borrowed hook).
  The other 18 nodes (rest, hazard, loot, gathering, monster encounters) do
  not depend on the story and can stay.
- next: an attended `/story-spec` session on the Drowned Parish opening. One
  was started 2026-09-24 and paused by T before any answer. It had put four
  questions to T: who pressures X on the map (Covenant guards, the village,
  or both), what happens to Old Marrow, what the three dilemma nodes become,
  and what `fv-1` shows. Not loop-drainable: THE STORY IS THE ROAD forbids
  inventing canon the overview does not carry.

### [x] [content] Legacy story threads that likely contradict the new rulings: `boy-*` flags and the ribbon/advisor-selection rite (2026-09-24) — CLOSED 2026-11-22 (stale: `boy-*` and the ribbon-rite flag are absent from source; AUDIT drain triage)
- category: content
- impact: 5
- ease: 3
- detail: two shipped threads assume the discarded story.
  (1) The `boy-*` flags (25 references in `src/World/MapEvents/content.ts`,
  6 in `Coastal-Village/maps.ts`) assume a child; X is now a grown man who
  served The Covenant. Renaming is engine work (THE BLANK PAGE ¶2).
  (2) The ribbon/advisor-selection rite: the river court at `cr-9`, the
  village-green rite at `tar-4` (sets `sweetheart-was-nominated`,
  `content.ts` ~2000/2015), and the capital's Herald and Ribbon-Picker
  (`Northern-Continent/maps.ts` ~838/906, gated on that flag). It gives
  people a different reason to go to the capital than ruling 11 (the last
  refuge from The Covenant). Confidence 70 that it conflicts; T has not ruled.
- next: T call on the ribbon thread (keep, rewrite, or cut) in an attended
  session. The flag rename follows whatever the Drowned Parish rewrite
  decides.

### [x] [docs] Live docs whose bodies describe retired systems — banner-only pass, rewrites owed (2026-09-23) — CLOSED 2026-11-22 (stale: the docs were closed per the row; playtester.md describes the dice-and-cards flow; AUDIT drain triage)
- category: docs
- impact: 5
- ease: 4
- detail: the 2026-09-23 comments/docs accuracy audit (PR from branch
  `claude/comments-docs-audit-95f2sz`) fixed every single-fact error it could
  prove, but these files describe whole retired subsystems and were only given
  a dated `> **Superseded (2026-09-23)**` banner naming the live truth. Each
  line: file — what the body still describes — live source of truth.
  - `axiomancer-mechanics/docs/effects.md` — 88-effect catalogue, tier tables,
    `src/Combat/phases/scenario.ts` call sites — `src/Effects/buffs.library.json`
    (19), `src/Effects/debuffs.library.json` (10), `src/Combat/effects.ts`.
  - `axiomancer-mechanics/docs/effects/README.md` + per-effect files under
    `docs/effects/{buffs,debuffs}/` — ids that no longer exist, scenario.ts
    pointers — same sources.
  - `axiomancer-mechanics/docs/enemy.md` — 15/30-enemy library,
    `enemy.logic.ts`, six AI strategies, `decideEnemyAction` — the 79-entry
    `src/Enemy/enemy.library.ts`, `src/Enemy/types.ts`, `src/Combat/combat.engine.ts`.
  - `axiomancer-mechanics/docs/combat.md` — six legacy sections (Tier 1
    auto-effects, Spec 03 proc matrix, Damage Resistance sample using
    `calculateSkillDamage`, Phase 60 friendship table naming enemies that no
    longer exist, Combat Mechanics API `rollSkillCheck`/`getSkillDamageType`,
    Card terminology `SKILLS_LIBRARY`) — `src/Combat/combat.engine.ts`
    (`deal`), `src/Combat/index.ts`, `src/Enemy/enemy.library.ts`
    (11 `friendshipReward` entries).
  - `axiomancer-mechanics/docs/api.md` — Cards section (`canUseSkill`,
    `SkillTier`, "21-card library") and the Phase 46 alignment-gate paragraph
    — `src/Cards/library/*.cards.ts`, `src/Cards/card.engine.ts`, `src/index.ts`.
  - `axiomancer-mechanics/README.md` — module-table rows for Enemy / Items /
    Skills and the "Hazard public API" paragraph name exports that do not exist
    — `src/index.ts` barrel.
  - `axiomancer-mechanics/docs/quickstart-world.md` — sample calls
    `resolveMapEvent(state, 'fv-2')` and kinds discovery/dialogue/trade/puzzle
    — `src/World/MapEvents/resolve-map-event.ts` (`(state, rng?)`),
    `src/World/MapEvents/types.ts` (eleven kinds).
  - `axiomancer-mechanics/docs/oaths.md` "Authoring gates" card-gate bullet —
    `SkillLearningRequirement.requiresAlignment`, `learnSkill`, `LEARN_SKILL`
    — `src/Cards/card.engine.ts` (gate removed 2026-07-08).
  - `axiomancer-mobile/docs/engine-integration-architecture.md` — code
    examples on `state.combat` / `selectStance` / `resolveCombatRound` /
    `choosing_stance` — `docs/combat.md`,
    `state/presenters/combat-encounter.engine.ts`.
  - ~~`axiomancer-mobile/specs/10-navigation-and-app-shell.md`,
    `11-asset-pipeline.md`, `12-accessibility-and-theming.md`~~ — archived
    2026-09-25 (trim T5) with the whole mobile `specs/` folder to
    `archive-pre-revamp:plan/archive/2026-09-25-trim-t5/axiomancer-mobile/specs/`; no rewrite
    needed.
  - `.claude/agents/playtester.md` Path A steps 3-5 and Path B — prelude modal
    / FIGHT-FLEE / stance / STAND-DO-CLASH-LET round loop —
    `axiomancer-mobile/docs/combat.md`,
    `components/combat/encounter/CombatEncounterPanel.tsx`.
- status (2026-10-02): every doc above is closed. Phase R10c rewrote or
  deleted the mechanics ones; Phase R10c3 deleted
  `engine-integration-architecture.md`. Only `.claude/agents/playtester.md`
  remains open.
- next: one `/iterate` tick per file (or per section for combat.md): rewrite
  the body from the named live source, drop the banner. Also dated-record
  drift the audit saw but did not touch, for the same pass if cheap:
  (the mobile `specs/README.md` DONE-date drift is moot: archived 2026-09-25,
  trim T5); `axiomancer-mobile/docs/E2E_INVENTORY.md` is stamped against commit
  12a485d; `axiomancer-mechanics/docs/world.md:306,393,414` still says
  "all 8 MapEventKind" (union is eleven); `docs/hazard-minigame-api.md`
  names a `HazardCardEffect` type that does not exist.

### [x] [content][gap] Three of four Northern-Continent maps carry only 1 staged NPC — DECIDED, needs an attended character-spec/story-spec session (2026-09-05) — CLOSED 2026-11-22 (stale: the Northern-Continent maps the row named are gone; AUDIT drain triage)
- category: content (found during `/adjust-npcs` pass 1's structural audit —
  Step 1's "map with fewer than 2 staged NPCs → CREATE" signal)
- detail: `caverns` (`theDelver` only), `connecting-river` (`theBoatwoman`
  only), and `town-across-river` (`theSweetheart` only) each carry exactly
  one rostered NPC; only `northern-city` (`theGateClerk`, `theShipwright`)
  clears the skill's own ≥2 threshold. Read against the maps' own in-file
  design commentary (Phase W3/W4, `Northern-Continent/maps.ts`'s header
  block), this reads as deliberate rather than an oversight: each singleton
  is explicitly the "guaranteed quest-giver on every route" pattern
  (the fv-2/Old Marrow precedent, scaled to a sparser map), and
  town-across-river is named in-file as "a homecoming, not a new front" —
  deliberately small. No `specs/characters/` or `specs/story/` document
  asks for additional voices on any of the three maps. Per this skill's
  hard rule 3 ("don't invent a named character's personhood autonomously")
  and Step 2's carve-out, filling this gap — even partially — means
  designing 1-3 new named characters' full personhood (voice, motive,
  history, at minimum a dialogue tree), which is `character-spec`/
  `story-spec`'s interactive job, not something this autonomous tick can
  responsibly improvise. Filed rather than actioned or silently dropped:
  a future `/adjust-npcs` pass re-reads this row before treating the
  signal as "already handled."
- score: n/a — routing item, not a scored fix. Needs a user call on
  whether Northern-Continent's minimalism is intentional (in which case
  this row should be closed as "by design" and the skill's threshold
  signal caveated) or whether one or more of the three maps should get a
  `character-spec`/`story-spec` session for a second voice.

**DECIDED via /oversight 2026-09-15:** not by design — needs more voices.
Authorize `character-spec`/`story-spec` sessions to design 1-3 new named
NPCs for `caverns`, `connecting-river`, and/or `town-across-river`. This is
an attended-session task, not autonomously shippable (hard rule 3): tag
changed from `[needs-user-call]` to `[gap]`, ready for `/march` to dispatch
to an interactive `character-spec`/`story-spec` session next time T is
present. Row stays open until that session runs.

### [x] [gap] Art pipeline: two queued owner calls block everything [parked: B8 — via /oversight 2026-09-28] — CLOSED 2026-11-22 (stale: both calls were RESOLVED 2026-08-22; `Potential Assets/` is not in the repo; AUDIT drain triage)
- parked: people, story and art are content (D58). T parked this legacy
  `[needs-user-call]` row via `/oversight` 2026-09-28; it returns with R11
  (people, story) or B8 (art), after RC. `/iterate` skips it.
- category: gap
- impact: 8
- ease: 9
- detail: filed 2026-08-22 by the content-pipelines audit. (1)
  `plan/ideas/AI_ART_PIPELINE_OPTIONS.md` §9 "Decision needed"
  (A gpt-image / B ComfyUI+FLUX / C hosted / Hold) has been unanswered
  since 2026-07-19 — one line unblocks art-1. (2)
  `Potential Assets/MCP-Axiomancer/images/` holds 116 painted card-art
  PNGs keyed by live card names ("V7 fuel" per the masterplan) with no
  license/provenance line — unusable until origin is stated. Also
  loop-doable regardless of the calls: write the asset naming/ingest
  convention doc, add a provenance-completeness + registry-drift test,
  commit the alpha-matte/WebP post-process recipe (currently tacit
  knowledge recorded only in provenance.json prose) behind a phase case.
- next: /oversight
- **PARTIAL 2026-08-22:** the loop-doable half shipped — conventions
  doc at `axiomancer-mobile/docs/asset-conventions.md` (recipe written
  down), acquisition pipeline queued as build-plan Phase 71.
- **RESOLVED 2026-08-22 (walkthrough), both owner calls answered:**
  (1) §9 route — T picked **Option 1, A-then-B** (hosted gpt-image-2
  behind a swappable adapter, local LoRA later if style drift binds);
  filed in `plan/bearings.md` § "ART PIPELINE ROUTE", the options doc
  §9, and queued as **Phase 73**. Needs an OpenAI key in `.env` before
  the generate leg runs. (2) The 116 paintings — T: **"Online as open
  source art."** That rules out an unlicensed-scrape risk but does NOT
  by itself license them: the per-image license and source are still
  unrecorded, so no truthful `provenance.json` entry can be written
  yet. NARROWED follow-up (not blocking any phase): recover the source
  site / asset-pack name — the loop may trace them itself and wire any
  image whose license it can evidence. See the bearings row.

### [x] [contract] Cross-package impact checklist misses the world/enemy surfaces mobile consumes — CLOSED 2026-11-22 (stale: AGENTS.md's impact checklist lists Enemy, NPCs and World; `ci-e2e-scope.mjs` covers them; AUDIT drain triage)
- category: contract
- impact: 8
- ease: 7
- detail: filed 2026-08-22 by the content-pipelines audit. AGENTS.md's
  impact checklist + `scripts/ci-e2e-scope.mjs` omit `src/Enemy/**`,
  `src/World/MapEvents/**`, `src/World/Continents/**`,
  `src/World/map.registry.ts` / `map.library.ts`, `src/NPCs/**`,
  `src/World/Labyrinth/**`, `src/World/Blacksmith/**` — all consumed by
  mobile (e.g. an engine map-node change breaks mobile's
  `layout-engine-parity.test.ts` and CI never runs it; `portraitAsset`
  renders via two presenters). The checklist's `src/World/Rest/**` entry
  points at a directory that no longer exists (`RestChoice/` is the live
  successor, unguarded). Extend checklist + classifier, delete the dead
  entry.
- next: /iterate
- **RESOLVED 2026-08-22 (same PR):** AGENTS.md checklist extended
  (Enemy, NPCs, all of World/**) with the dead Rest entry replaced;
  `scripts/ci-e2e-scope.mjs` classifier updated (Enemy → combat +
  encounters; NPCs + all remaining World/** → encounters) with new
  test cases in `ci-e2e-scope.test.mjs`, runnable via the new root
  `npm test`.

### [x] [contract] Allowlist omits the commands the skills instruct — attended ticks prompt-wall — CLOSED 2026-11-22 (stale: `.claude/settings.json` now allows baseline:check, branch, push and pr create; AUDIT drain triage)
- category: contract
- impact: 6
- ease: 8
- detail: filed 2026-08-22 by the content-pipelines audit. CI is masked
  by skip-permissions, but local/attended ticks stall on:
  `npm run baseline:check` / `baseline:regen` (the latter being
  guard.mjs's own prescribed escape hatch for its baseline write-block),
  the minigame CLIs (`npm run hazard` / `gathering` / loot-cache /
  quest-board), `critique:drive`, `devlog:build` / `catalog*`,
  `npx expo|playwright|tsx|vitest`, `check-lexicon.mjs` invocations, and
  every tuning skill's PR-delivery verbs (`git checkout -b`,
  `git push -u origin <branch>`, `gh pr create` — only
  `git push origin main` is allowlisted). Also: the `reader` agent
  declares `mcp__claude-in-chrome__*` tools granted nowhere (dead in
  CI), and CI grants no kb-query/axio-query MCP tools. Extend
  `.claude/settings.json` + `_claude-skill.yml` grants.
- next: /iterate
- **BLOCKED-THEN-QUEUED 2026-08-22:** the remote liberation session
  was permission-blocked from editing `.claude/settings.json` itself
  (the harness protects self-expanding allowlists — reasonable).
  Queued as build-plan Phase 72 with the exact grant list, to land
  from an attended/local session. The root `npm test` script (part of
  the gap) DID ship.

### [x] [divergence] Bearings says there is no hosted web surface; Cloudflare Pages has been publishing one — RULED via /oversight 2026-08-10: incidental, scope it down — CONFIRMED LIVE EXPOSURE via /oversight 2026-08-12, impact raised — CLOSED 2026-11-22 (stale: `plan/bearings.md` now names the one hosted web surface, the public DevLog; AUDIT drain triage)
- category: divergence
- impact: 8
- ease: 6
- detail: filed 2026-08-09 (first-map audit follow-up, offered to T at the
  close of PR #186 and accepted). `plan/bearings.md` L35-37 states, as a
  standing decision, "**No hosted web surface.** The product ships as a
  mobile app via manual EAS builds; `main` does not auto-deploy," and
  § Surface reinforces it: "This is not a website... an expo-web build used
  only for dev/e2e/playtesting." Observed during PR #186: Cloudflare Pages
  publishes a preview per branch. The repo already knows this in one
  place — `.github/workflows/build-devlog.yml` L6 commits generated DevLog
  HTML to `main` explicitly "so the existing Cloudflare Pages integration
  can serve them" — so the integration is not a surprise to the tooling,
  only to the doctrine file every skill reads first.
- **confirmed first-party while this row was being filed.** PR #190 reports
  two check runs, and one of them is named **`Cloudflare Pages`** —
  `conclusion: success`, `details_url` pointing at
  `dash.cloudflare.com/.../pages/view/axiomancer/<deployment>`. Pages is not
  merely integrated; it builds and publishes on pull requests, and reports
  back as a required-looking status check on the same PR list a reviewer
  reads. Whatever the doctrine says, the repository has a deploy surface
  with a per-PR URL.
- **the URL shape, observed rather than inferred.** The Pages bot comments
  on the PR with both addresses and edits the comment in place as the build
  finishes:
  - per-deployment: `https://<deploy-hash>.axiomancer.pages.dev`
  - **per-branch: `https://<branch-slug>.axiomancer.pages.dev`** — for this
    row's own branch, `https://claude-first-map-audit-minig.axiomancer.pages.dev`.
    The slug is the branch name truncated, so the address is guessable from
    a branch name alone.
  That answers the "name the URL shape" half of this row for free. Still
  open, still needing a ruling: whether these are intended and what is safe
  to publish there. **Knowing the address is not deciding the door should be
  open** — do not read this bullet as draining the question above it.
- one thing deliberately NOT done while filing: the row asks whether
  anything unintended is reachable without auth, the private DevLog being
  the obvious candidate since `build-devlog.yml` commits its generated HTML
  to `main` specifically for Pages to serve. Probing a live host for
  unauthenticated private content is a deliberate act, not a side effect of
  filing a row. Whoever drains this should do it knowingly.
- why this matters beyond bookkeeping: the "no hosted surface" premise is
  load-bearing in at least two places. `/critique` and the `reader`
  subagent are built to visit a live site as a stranger; a doctrine that
  says no such site exists tells them there is nothing to visit. And the
  `[needs-user-call]` product-name row above weighs "Axiomancer" under a
  whole-product pivot — a decision that reads differently if branch
  previews are already public URLs versus if nothing is published at all.
- `[needs-user-call]` on which way to reconcile: whether the previews are
  intended (bearings should describe them, name the URL shape, and say
  what is safe to publish there) or incidental (the Pages integration
  should be scoped or turned off). Do not "fix" this by editing bearings
  to match observed reality — the sentence is a standing decision, and
  only T can restate it. What /iterate CAN do without a ruling is confirm
  the current publish scope: which branches build, what the URLs are, and
  whether anything unintended (the private DevLog among them) is reachable
  without auth.
- **RULING (T via /oversight 2026-08-10):** incidental — not an intended
  public surface. Scope it down (restrict Cloudflare Pages to
  internal/preview-only use, or turn it off) rather than rewrite
  bearings to describe a public site. Bearings' "no hosted web surface"
  sentence stands as the target state; this row stays open until the
  Pages integration actually matches it.
- next: /iterate or a small phase — confirm current publish scope first
  (which branches build, whether the private DevLog is reachable
  without auth per the bullet above), then restrict/disable the
  Cloudflare Pages integration (`.github/workflows/build-devlog.yml`'s
  Pages-serving comment, and/or the Cloudflare project's build settings,
  which live outside this repo). This is an infra/config change, not a
  plan edit — `/oversight` does not make it directly.
- **CONFIRMED via /oversight 2026-08-12** (the "next" scoping step
  above, done knowingly per this row's own instruction). The ruling's
  scope-down action has NOT happened yet — no Cloudflare config exists
  in-repo, `.github/workflows/build-devlog.yml` is unchanged since
  2026-08-08 and still commits DevLog HTML to `main` for Pages to
  serve. Live check: `https://axiomancer.pages.dev` (production domain)
  returns the live site with no auth wall, and the DevLog it serves at
  `/devlog/log.html` — generated HTML whose own header literally reads
  "A private index of the game's content and the nightly development
  log" — is reachable at that URL **right now, unauthenticated**.
  Content labeled private is live on the public production domain.
  Impact raised 6→8 on the strength of this confirmation; the fix
  itself (restrict/disable Pages) is unchanged from the "next" note
  above and still needs an infra/config actor, not `/oversight`.
- **QUEUED via /oversight 2026-08-15 — build-plan Phase 57.** Shown that
  the 2026-08-10 ruling had produced no change in five days precisely
  because this row routed its whole fix to an actor outside the repo, T
  ruled: queue the in-repo half now. Phase 57 stops
  `.github/workflows/build-devlog.yml` committing DevLog HTML to `main`
  for Pages to serve, and adds a check that fails if it reappears in the
  served tree — which takes the private content out of what Pages
  publishes without needing dashboard access. **This row stays open
  after Phase 57 ships.** The Cloudflare project itself (production
  domain, and the guessable per-branch
  `https://<branch-slug>.axiomancer.pages.dev` previews) still needs a
  human at the dashboard to restrict or disable; that is the remaining
  half and the reason the row does not close on the phase alone.
- **Phase 57 SHIPPED.** The in-repo half is drained: generated DevLog
  HTML/data/catalog-art are untracked and gitignored,
  `build-devlog.yml`'s commit-to-main step is deleted, `/digest` no
  longer commits generated output, and `scripts/check-devlog-not-served.mjs`
  guards against regression (pre-commit hook + weekly
  `check-devlog-served.yml`). Post-deploy, the previously-live DevLog
  URLs should 404. **Row stays open** — the Cloudflare project itself
  (production domain, guessable per-branch previews) still needs a
  human at the dashboard, per the text above.
- **CONTENT POLICY REVERSED by T, 2026-09-20 — the row's shape changes.**
  The DevLog, its evidence and the full catalog are now deliberately public
  (`archive-pre-revamp:plan/archive/2026-09-25-trim-t4/plan/2026-09-20-devlog-public-publish.prompt.md`), so "content labeled
  private is live on a public domain" is no longer the finding. What remains
  of this row is unchanged and still open: bearings' "no hosted web surface"
  sentence versus a Cloudflare project nobody in-repo controls, and the
  guessable per-branch previews. Both still need a human at the dashboard.
  The reversal did NOT loosen phase 57's mechanism: generated output stays
  untracked, the guard stays wired, and publication happens at deploy time
  from `dist/devlog-public/` (`npm run site:public`), a directory the guard
  now also covers. Bearings' sentence is the one record that must change
  when the second Pages project exists — filed below as a loop-call rather
  than edited blind, because the project does not exist yet.
- **ACTED ON by T, 2026-10-19 — the `axiomancer` Pages project is deleted.**
  T ruled in an attended session that the per-branch previews were not worth
  their cost: their only consumers were audits and agents, T plays on local
  builds and EAS preview APKs, and the project auto-built **every pushed
  branch** into a public URL — a standing accident path while the art
  licensing is still in flight (it is why the `new-assets-extract` reskin,
  full of extracted Buriedbornes 2 art, was never pushed). The project and
  its deployments were deleted with `wrangler pages project delete`;
  `axiomancer-devlog` is untouched and still builds. So the guessable
  per-branch preview half of this row is **closed**, not scoped: there is no
  longer a project to guess at.
- **Still open, and still only T's to write:** bearings' "No hosted web
  surface" sentence. It remains inaccurate — `axiomancer-devlog` is a hosted
  public surface, deliberately so since the 2026-09-20 reversal. Deleting the
  game project removed the *unintended* surface, not the sentence's error.
  Per this row's own standing instruction, that sentence is a standing
  decision and is not edited to match observed reality by anyone but T.
- a replacement for what the previews were actually good for: Cloudflare built
  from a clean clone, which is a real check — it is how the `Potential Assets`
  sealing was confirmed on hardware that never had the directory (PR #645).
  That proof is now unmanned. Worth a loop-call: an export step inside
  `verify-gate` that builds the web bundle and publishes nothing.

### [x] `specs/README.md` has no row for spec 34 — CLOSED 2026-11-22 (stale: `axiomancer-mechanics/specs/README.md` has the spec 34 row (RETIRED); AUDIT drain triage)
- category: docs
- impact: 3
- ease: 10
- detail: filed 2026-08-08 by Phase 42; the authoring agent's file ownership
  forbade editing the index. One-line add.

### [x] Fixture player rebuild seeds the relic kit a real new game no longer has — CLOSED 2026-11-22 (stale: `seedStartingRelics` is absent from the fixture builder; AUDIT drain triage)
- category: divergence
- impact: 3
- ease: 7
- detail: filed 2026-09-23 (docs-consistency pass after PR #360). Since
  PR #360 `createNewGameState()` seeds NO relics (the very start).
  `applyPlayer` in
  `axiomancer-mechanics/src/Game/fixtures/state-fixture.builder.ts`
  still rebuilds any fixture that overrides `level` or `baseStats` with
  `createCharacter({ ..., inventory: current.inventory,
  seedStartingRelics: true })`. So a preset-less fixture such as
  "fresh game at level 3" boots wearing the full Phase-19 kit, a state
  no real player can reach. When a preset is applied first, its
  inventory already holds relics and the rebuild prepends a second
  kit; that duplicate is unverified here. `docs/state-fixtures.md`
  describes the code accurately; the code and the new-game contract
  disagree.
- next: decide whether a fixture rebuild should mirror the real start
  (no kit unless the preset supplied one) and add a builder test
  pinning the choice. Not fixed in the docs pass (code, out of scope).

### [x] 2026-07-20 missing-layers survey — unpromoted findings (audio, settings, a11y, perf, flags, save export) — CLOSED 2026-11-22 (stale: audio (`expo-audio`) and settings (`app/settings`) shipped; the survey's headline gaps are closed; AUDIT drain triage)
- category: gap
- impact: 5
- ease: 3
- detail: filed 2026-07-20 (owner missing-layers survey session; "file
  the residue"). The session surveyed all cross-cutting infrastructure
  layers; the owner promoted TWO (in-house crash capture → candidate;
  central juice layer → Phase 38) and deliberately did NOT promote the
  rest. Recording those findings here as signal, NOT as candidates —
  the owner saw this list and chose; do not self-promote, let `/expand`
  re-propose when context changes. The unpromoted findings:
  (1) **Audio — fully absent.** No expo-av/expo-audio, no SFX/music/
  volume anywhere; haptics (~20 call sites) are the entire sensory
  layer. The biggest player-facing absence for a mobile game.
  (2) **Settings screen — absent.** No settings route; theme switching
  lives in the SELF tab (`components/ThemeSwitcher.tsx`); nowhere to
  put audio volume, a11y toggles, or data management. Partially blocks
  (1) and (3).
  (3) **A11y depth.** Reduced-motion + a11y labels exist; font scaling
  (`allowFontScaling` largely unused), color contrast, and screen-
  reader flow validation do not (`specs/12-accessibility-and-theming.md`
  is the spec surface).
  (4) **Feature-flag registry.** Flags are scattered per-feature
  env + `__AXM_*` global reads (`state/combat/flags.ts` the pattern);
  fine at ~3 flags, painful at 10; no central registry.
  (5) **Perf instrumentation.** One perf regression test + font-bundle
  splitting exist; no frame-budget hooks, no bundle-size CI gate.
  (6) **Save export/backup.** Single-slot save is mature (migrations,
  corruption modal) but there is no manual export/backup/restore.
  Deliberate non-goals confirmed same session (do not re-file): product
  analytics, i18n (copy doctrine cuts against it), backend/auth/cloud
  saves (offline by design, `plan/bearings.md` § Auth).
- next: /expand — re-propose individual items as candidates when their
  blockers move (a settings screen unlocks audio + a11y toggles; the
  flag registry becomes worth it at the next 2-3 flags).
- update 2026-09-23 (PR #360): (2) **settings screen now exists**
  (`/settings`; the theme picker moved there from the SELF tab) and (3)
  gained a **text-size** step plus a reduced-motion override. (1) audio
  is still absent — music/SFX volumes are persisted but nothing plays.
  (6) saves are now **three slots** (`@axiomancer/save:v2:slot-*`);
  export/backup is still absent. (4) and (5) unchanged. Row stays open
  for (1), (4), (5), (6).

### [x] hazard/gathering "paradox-token" reward vocabulary outlives the card category — OWNER CALL MADE 2026-08-08: rename to QUANDARY — CLOSED 2026-11-22 (stale: the hazard/gathering token system was removed with the gathering kind; AUDIT drain triage)
- category: divergence
- impact: 2
- ease: 4
- **decision (owner, /oversight 2026-08-08 — this row is no longer a
  `[needs-user-call]`, it is a ready-to-ship /iterate row):** RENAME, do
  not remove and do not leave. The reward economy stays exactly as it is;
  only the vocabulary changes. **"paradox token" → "QUANDARY".** Removal
  was explicitly declined — the token is a live reward tail in two
  minigames, so deleting it is an economy change needing its own phase,
  not an /iterate row. Leaving it was declined too: the word points at
  nothing in the game after phase 37.
- rename target vetting (done at the call): `quandary`, `conundrum` and
  `sophism` are all zero-hit across `axiomancer-mechanics/src`,
  `axiomancer-mobile/state` and `axiomancer-mobile/components`, so none
  collides. `aporia` was ruled OUT — it is already W-01's continent
  (`specs/world/W-01-aporia-labyrinth-continent.md`) and also appears in
  C-01 and spec 32. QUANDARY chosen: same cold/archaic register, no
  collision, and it means what the paradox token meant without pointing
  at a retired card category.
- scope when /iterate takes it (5 sites, all mobile, no engine change):
  `HAZARD_TOKEN_FLAG_PREFIX` + its doc comment
  (`state/hazard/store-actions.ts` ~L76/L484), the gathering flag prefix
  + doc comment (`state/gathering/store-actions.ts` ~L64/L269), the two
  reward blurbs `+${r.amount} paradox token(s)`
  (`state/presenters/hazard.engine.ts` ~L369,
  `state/presenters/gathering.engine.ts` ~L241), and the
  `case 'paradox'` glyph (`components/hazard/glyphs.tsx`). Persisted
  flag prefixes are save-visible — check whether the change needs a
  `GAME_STATE_VERSION` migration before renaming the prefix strings, or
  keep the prefix and rename only player-facing copy. Re-grep first;
  distinguish from the `arrow-paradox` card id and `Item.category`
  (both unrelated, both stay).
- detail: filed 2026-07-18 (phase 37 planning residue). Phase 37 retires
  the `fallacy`/`paradox` card **category** + the dead `combatResources`
  token pool, but deliberately leaves the separate hazard/gathering
  **reward** system that still speaks "paradox": `HAZARD_TOKEN_FLAG_PREFIX`
  = `'hazard-token-banked:'` + the `token` reward doc'd as banking a
  "paradox-token flag" (`axiomancer-mobile/state/hazard/store-actions.ts`
  ~L76-77/L484, `state/gathering/store-actions.ts` ~L64/L269), and the
  reward-blurb strings "+N paradox token(s)"
  (`state/presenters/hazard.engine.ts` ~L369, `gathering.engine.ts` ~L241,
  `components/hazard/glyphs.tsx` case `'paradox'`). These are a live reward
  token, NOT the removed card category — but once phase 37 lands, "paradox"
  survives ONLY as this reward vocabulary, which will read as an orphaned
  reference to a concept the game no longer has. needs-user-call: rename the
  reward token (to what?) vs. remove it vs. leave it. Do NOT bundle into
  phase 37 (owner scoped it out). Re-grep before acting; distinguish from the
  `arrow-paradox` card id (unrelated) and `Item.category` (unrelated).
- next: /iterate — the owner call is made (rename → QUANDARY); execute it.

### [x] [1.2] Skipped enemy stat-budget test (content decision — RESOLVED via oversight 2026-07-08) — CLOSED 2026-11-22 (stale: the candidate was rejected via /oversight 2026-09-28; the skipped test file is gone; AUDIT drain triage)
- category: content
- impact: 4
- ease: 3
- detail: `src/Enemy/e2e/new-enemies.engine.test.ts` skips its
  `enemyStatBudget` assertion — the 30 authored enemies match the
  budget at levels 1-4 but drift up to 2x at level 50 (authored
  under old constants with gear-tier scaling baked into raw
  stats). Decision (via `/oversight` 2026-07-08): the budget curve
  is canon; the 30 authored enemies need re-authoring to comply
  (reconstruct per-enemy gear-tier inputs so raw stats match the
  budget formula through level 50), then unskip the assertion.
  Promoted to `plan/PHASE_CANDIDATES.md` as a real content phase —
  see "Enemy stat rewrite to budget-curve compliance".
- next: /oversight (promote candidate to a build-plan phase when
  queue has room)

### [x] [2.0] Mobile `as any` clusters at the state boundary — CLOSED 2026-11-22 (stale: two non-test `as any` remain in mobile state; the drain is done; AUDIT drain triage)
- category: debt
- impact: 4
- ease: 5
- detail: cast clusters at state/test boundaries, esp. the
  `state/actions.ts` engine-store bridge. Recurring drain target,
  not a single fix.
- update (verified via /oversight 2026-08-12): the originally-cited
  `state/actions.ts` bridge is now clean of live `as any` casts (only a
  resolution comment remains, citing the [2.5] event-audit fix);
  `event.engine.ts` and `exploration.engine.ts` show the same pattern.
  Remaining `as any` in `axiomancer-mobile/state/` is almost entirely
  test-file mock casts plus one production line
  (`state/persistence/migrations.ts:50`). Staying open as the
  recurring-drain bucket it was always framed as, not because the
  cited example is still broken.
- next: /iterate

### [x] [content] "Blank Indenture" violates NL-8 and is grandfathered, not renamed — CLOSED 2026-11-22 (stale: the name appears in no source file; `check-naming-law.mjs` is gone; AUDIT drain triage)
- category: content
- impact: 2
- ease: 7
- detail: filed 2026-08-27 by Phase 70. The naming-law sweep that phase wired
  into CI found exactly one violation across 114 shipped card and enemy names:
  the card "Blank Indenture" begins with BLANK, a locked die-face word, which
  NL-8 forbids ("a name may not be or begin with a locked/registry word"). The
  card shipped before the naming law existed. Phase 70 put it on
  `GRANDFATHERED_NAMES` in `scripts/check-naming-law.mjs` with its reason, so
  the gate protects every new name while this one stays visible — the sweep
  prints the exemption on every run rather than hiding it.
- next: rule on the rename. It is a small, player-visible content change (the
  card name plus one reference in `recoil-x.engine.test.ts`), and the name
  carries real meaning — a blank contract — so a replacement should keep that
  ("Unwritten Indenture", "Unsigned Indenture") rather than reach for a new
  image. Removing the entry from GRANDFATHERED_NAMES is what closes this row.

### [x] [tooling] Concurrent `/march` ticks race for the same build-plan phase — CLOSED 2026-11-22 (stale: nexus v2 claims (`claims.mjs`) replace the pick-without-claim premise; AUDIT drain triage)
- category: tooling
- impact: 5
- ease: 6
- detail: observed 2026-08-27. A local `/loop /march` and the scheduled CI
  `/march` both picked Phase 74 within ~30 seconds of each other. Both wrote a
  brief (`phase_74_north_star_ratification.md` and
  `phase_74_north_star_into_spec.md`); the CI tick also opened mirror #252. The
  local tick noticed on its push rejection, yielded, and deleted its duplicate
  brief — but only because the push happened to race. Had both pushed cleanly,
  two agents would have edited spec 34 §2 concurrently.
- root cause: `ship-a-phase` picks "the first `[ ]` row" with no notion of a
  claim. The mirror issue is a perfect claim token — it is opened at start and
  closed at ship — but it was only ever consulted as find-or-create, never as
  "is someone else already here?".
- MITIGATED 2026-08-27: `skills/ship-a-phase.md` gains Step 2.4, a claim check
  that reads the open mirror before building and dispatches past a phase
  another tick started in the last ~2 hours. An older open mirror is adopted
  rather than skipped, so a crashed tick still gets finished.
- residual: the check is advisory (a skill instruction, not a lock) and has a
  ~30-second race window of its own — two ticks that check simultaneously both
  see no mirror. Closing that properly needs an atomic claim, e.g. the mirror
  opened BEFORE the brief is written and treated as a lock. Left open: the
  cheap fix covers the observed failure, and a real lock is a bigger change to
  a flow that is otherwise working.

### [x] [debt] `check-comments` is red on `main`: ten lines narrate spec/chunk history (fix-ci, verify-root run 41295273531, 2026-11-01) — CLOSED 2026-11-01 (fix-ci, verify-root run 41298604682: reworded all ten lines in `combat.card-program.ts`, `combat.encounter.types.ts`, `combat.engine.ts`, `combat.equipment-effects.ts`, `e2e/equipment-effects.engine.test.ts` and `Items/types.ts` to drop the "spec 136"/"A10"/"chunk 136.4" narration; `check-comments.mjs` reports clean, root `npm test` and mobile `npm run verify` both pass)
- category: debt
- impact: 5
- ease: 8
- detail: `npm test`'s `check-comments.test.mjs` fails on `main` (HEAD `bc3a49000` at filing time) with 10 history-narrating comment lines, all from the EQ3d/136.4-136.5 equipment-effects work (`3f76fd9d4`, `c9ec5c21b`): `combat.card-program.ts:260,345`, `combat.encounter.types.ts:525`, `combat.engine.ts:320,834,1111`, `combat.equipment-effects.ts:2`, `e2e/equipment-effects.engine.test.ts:2`, `Items/types.ts:81,100` — each names "(spec 136, A10)" or similar. `verify-root` run 41295273531 reported a different failure first (`feature-map` staleness, fixed separately this same tick) because the npm script chain (`plan-check && feature-map --check && feature-map-render --check && node --test ...`) short-circuits before reaching `node --test`; this is the next thing that chain will hit once that earlier gate is green, so it will still block merges to `main` until fixed.
- next: reword each flagged line to state what the code does, not its phase/spec history (git blame already keeps that); `check-comments.mjs`'s own docstring explains the two guarded kinds (history, retired lexicon terms) and the `lexicon-ok` escape hatch for a line that must legitimately name a deleted thing.

### [x] [debt] Carry-overs of the ten pre-revamp partial rows, archived as dropped at the nexus v2 cut-over (NX1d, ruling R7, 2026-11-01)
- category: debt
- impact: 2
- ease: 5
- detail: the v1 build plan's `[-]` rows 90 (summoner half), 52b (the inn as a first-class rest), 47c-47e (Expo decouple: assets, device APIs, build and CI), V2 (map scene: torn frame, region-accent theming, legend refresh), V3 (shared eyebrow header, panel-furniture pass), V6 (glyph unification remainders), V7 (procedural illustrations; art is T's), W5 (per-map roster growth; enemies are T's B2) and the V1 residue bullet (the PixelHeartEmblem / PixelEmblem pair; the orphaned BodyDiagram, MindMark and FriendshipMeter) left the plan as `dropped` lines in `plan/ARCHIVE.md`. Most predate THE REVAMP and may be moot: verify each against current code before acting. Full text: `git show fd21d04ab:plan/steps/01_build_plan.md`.
- next: /iterate checks the code-only ones (the emblem pair, the three orphans) and closes what the revamp already removed; anything that is content or art (V7, W5) is T's, filed only as a `/plot` candidate. — CLOSED 2026-11-12 (iterate: `PixelHeartEmblem`, `BodyDiagram`, `MindMark` and `FriendshipMeter` have no source left and `PixelEmblem` survives only in a test comment, so the code-only part is moot; V7 and W5 are T's art and enemies, left to B2/B8 and a `/plot` candidate if T wants them)

### [x] [content] Rename the grey starters: drop "A Plain" from every name (T, via /oversight 2026-10-27)
- category: content
- impact: 6
- ease: 6
- detail: CRITIQUE pass 100 [MED]: at 375 the hand fan covers every card but the
  last, and BT2a A3 (one-line names, T 2026-10-13) leaves only "A PLAIN W…"
  visible, so Blow, Word and Ward look the same. T's call: keep A3 and rename
  the cards instead, dropping the "A Plain" prefix (`A Plain Blow` -> `Blow`,
  `A Plain Ward` -> `Ward`, `A Plain Word` -> `Word`, and any other "A Plain"
  card). Source: `axiomancer-mechanics/src/Cards/library/starters.cards.ts`;
  pinned at least in `cards-sandbox.engine.test.ts`. Grep the tree (mobile
  copy, glossary, guides, ballots, critique fixtures) for the old names. T
  authored this content call, so D58 does not block it; the bias banner's
  `[content]` skip does not apply to an owner-ruled rename. "Let's try this":
  re-capture the 375 hand fan after the rename and note in the Done line
  whether the covered names now read apart.
- next: `/iterate` (rename + tests + a 375 capture).

### [x] [ci] SG1 leaves `route:item-reward` with no play path and no dev seam (feature-map drive red on PR #928) — CLOSED 2026-10-26 (fixed on the PR in e7a1033c8: the dev REWARDS row's RELIC REWARD offers the Bleeding Signet through `offerItemRewardAction`, and `SEAMS['route:item-reward']` reaches the route through it; `e2e:feature-map` passes locally)
- category: ci
- impact: 4
- ease: 5
- detail: run 40262955599 (`verify-mobile`, head 8a810580, branch
  `loop/ship-SG1-no-starting-ring`) and `verify-mechanics` fail the
  `e2e:feature-map` drive: `reachable route not reached: route:item-reward`
  ("no play path and no dev seam reaches route:item-reward"). Root cause:
  the reward screen was reached only through the first-node relic hand-over
  (`ItemRewardGate` first-node arm), which SG1 deleted. The screen now opens
  only for equipment with a signature or modifiers (`qualifiesForItemRewardScreen`),
  and the cache, gathering, fight and hazard in the drive's play walk queue
  none. The dev chips wear relics directly (SG1), so no `SEAMS` entry in
  `scripts/feature-map-e2e.mjs` can open it. Fix needs a seam decision: a dev
  control that offers a signature relic through `offerItemRewardAction`, or a
  state-fixture field that stages a pending reward with `arrive` → `/item-reward`
  (the fixture builder cannot stage the transient `itemReward` slice today).
  Not a one-line fix, so it is filed here, not suppressed. Note the SEAMS
  table and the feature map `driven` / `reachable` values for item-reward
  must move with whichever seam lands.
- proposed: add the dev seam, add a `SEAMS['route:item-reward']` entry, rerun
  `npm run e2e:feature-map -w axiomancer-mobile` and `npm run verify -w axiomancer-mobile`.

### [x] [contract] The Blood Price art index breaks the trial-set-removal contract (UP1a art, 2026-10-22) — CLOSED 2026-10-25 (already fixed in 3b4e618c, phase UP1b: `trial-set-removal.engine.test.ts` allowlists `axiomancer-mobile/assets/images/cards/index.ts`, since Metro needs a literal id per painting and an unmapped id falls back; the test passes on main; found unticked this pass)
- category: contract
- impact: 5
- ease: 6
- detail: `src/Cards/e2e/trial-set-removal.engine.test.ts` pins that no code
  outside `blood-price.cards.ts` and its own test names a `bp-` card id, so
  deleting that one file and its `TRIAL_SETS` line is a clean removal.
  `feat(art): torio paintings for the 30 Blood Price cards` (7726a5730,
  2026-10-22) added a `'bp-e-01n': require(...)` style dictionary to
  `axiomancer-mobile/assets/images/cards/index.ts`, one entry per card, which
  the test's whole-repo scan now flags: `npm run verify` is red on `main`
  (confirmed on a clean checkout, unrelated to anything else). The PR that
  shipped this only touched `axiomancer-mobile/assets/**`, so it never
  triggered `verify-mechanics` (the workflow that runs this test) and
  nothing caught it before merge — the mobile-vs-mechanics path-filter gap
  LG1b was built to close, from the other direction (a mechanics-owned test
  reads a mobile-owned path).
- next: `/iterate` — decide whether the art index should key off a card's
  art lookup type instead of its literal id string (so the scan stops
  matching it), or whether the trial-set contract now only needs to hold for
  `axiomancer-mechanics/src` since the Blood Price set is no longer slated
  for removal post-D99; either way, read `plan/revamp/cards.md` ("The trial
  set") before changing the rule, not just the index.

### [x] [debt] The escape ledger classifies past PRs against today's verify-* filters, so verify-root reads as expected-but-not-run on every older scripts/ PR (LG1b, 2026-10-22) — CLOSED 2026-10-25 (iterate: `escape-ledger.mjs` classifies each PR against `verifyWorkflowsAt(mergeCommit)`, the merge tree's `verify-*` files parsed by the new pure `verifyWorkflowsFrom` in `ledger-lib.mjs`; the ledger header and the Android seed keep today's filters; seed S4, which read unconfirmed once verify-root covered #526's paths, confirms again; `escape-ledger.test.mjs` pins it)
- issue: #909
- category: debt
- impact: 4
- ease: 7
- detail: `scripts/eval/escape-ledger.mjs` reads the live `.github/workflows/verify-*.yml` filters once and classifies every merged PR in the window with them (`classifyPaths`, then `expectedNotRun`). Phase LG1b added `verify-root.yml`, which owns `scripts/`, `.github/`, `skills/` and the top-level files, so the next ledger run lists `verify-root.yml` as triggered but not run on every PR merged before it existed (#526 among them) and stops counting those paths as uncovered. Any earlier filter change had the same skew, just smaller. Reading each workflow's filter at the PR's merge commit (`git show <sha>:.github/workflows/<file>`, skipping a file that did not exist there) keeps the history as it was. The seeded replay should keep the live filters: it measures today's gate.
- next: `/iterate` — a `verifyWorkflowsAt(sha)` in `escape-ledger.mjs` with a fixture test in `scripts/eval/escape-ledger.test.mjs`.

### [x] [debt] pr-resolve's union merge splits a row one side moved Pending to Done and bloats CRITIQUE.md (iterate 2026-10-14) — CLOSED 2026-10-14 (80ea6f44: line order from `git merge-file --union`, the three-way count trim drops a trimmed heading's body first, blank runs capped; loop-pr.test.mjs pins it; CRITIQUE.md repaired)
- issue: #542
- category: debt
- impact: 8
- ease: 8
- detail: `unionMerge` placed theirs' lines by an anchor walk, so shared generic lines jumped the anchor ahead. Every pr-resolve merge with clean inputs left a headerless body in Pending, appended its header near the end of the file and added about 85 blank lines; one AUDIT.md merge (5790525d) spliced a `[loop-call]` row into another row. Reproduced byte for byte on beac7799.

### [x] [infra] pr-resolve never resolves a non-union conflict: its Claude job fails "Unsupported event type: push" every time (expand pass 33, 2026-10-14) — CLOSED 2026-10-14 (761da24c: the push run's scan starts one workflow_dispatch run of pr-resolve.yml per conflicted PR, and the Claude resolve runs only there; loop-pr.test.mjs pins it. First live proof is the next non-union conflict)
- issue: #524
- category: infra
- impact: 7
- ease: 7
- detail: `pr-resolve.yml` runs on `push` to `main`. Its `scan` job merges
  main into conflicting `loop:pr` branches and hands any non-union conflict
  to the `resolve` job, which calls `_claude-skill.yml`
  (`anthropics/claude-code-action@v1` with a `prompt`). That step exits in
  about 0.3s with `Action failed with error: Unsupported event type: push`.
  All 6 failed runs in the last 45 are this (runs 38494524908 and
  38502443273 checked: PRs #520 and #523), so no conflict has ever been
  resolved by the Claude step; #520's was settled by hand (`fc4aa159`).
  `ci-autofix` and `pr-autofix` work because they run on `workflow_run`.
- next: give the resolve step an event the action accepts (have `scan`
  start one `workflow_dispatch` run per item, or move `resolve` into a
  `workflow_run` workflow keyed on pr-resolve), then prove it on a staged
  conflict. Infra only; nothing about merging, closing or force-pushing
  changes (D86).

### [x] [bug] The hazard dice cast's springs inherit Reanimated 4's mass 4, so they swing for many seconds (2026-10-14) — CLOSED 2026-10-14 (784d6a1e: TumblingDie uses DICE_ROLL_TIMING's springs; the stamp gets STAMP_SPRING, mass 1, threshold 0.01; HazardOverlays.test.tsx pins it under a second. The cast's 1700ms timer never waited on the springs)
- issue: #544
- category: bug
- impact: 4
- ease: 8
- source: iterate (found while fixing the combat tray's dice springs, branch loop/iterate-drive-settle)
- detail: `components/hazard/HazardOverlays.tsx` `TumblingDie` (~:49-50, :113)
  calls `withSpring` with only damping and stiffness, the same configs the
  combat tray used. Reanimated 4.1 fills an unset `mass` with 4 and
  `energyThreshold` with 6e-9, so a damping-6 spring takes about 12s to
  finish. On the combat tray this hung each die tilted above the tray and
  kept the tap-to-skip layer over the dice for about 20s (fixed by naming
  `mass: 1, energyThreshold: 0.01` in `DICE_ROLL_TIMING`). Whether the
  hazard cast's interstitial waits on these callbacks is unchecked.
- next: name mass and energyThreshold on the three hazard springs (or share
  `DiceSpring` values), then check the cast's timing on the built app.

### [x] [loop-call] RV1 A7's seeded-branch push is still `[T to confirm]` (2026-10-19) — RATIFIED via /oversight 2026-10-27 (T confirmed the eval/* draft pushes as written; the brief records it, and the seeded-replay row below is unblocked on that side)
- category: loop-call
- impact: 3
- ease: 9
- detail: brief `plan/phases/phase_RV1_pr_review_pipeline.md` (Decisions, "A7 pushes seeded branches, as drafts,
  and deletes them") amends EV1's "planted defects never leave the machine" for the review judge and is marked
  `[T to confirm]`. RV1c shipped (#610). T's 2026-10-19 decision round confirmed every other open default but
  was not asked this one. The seeded replay row below depends on it, since it pushes eight `eval/*` branches.
- next: `/oversight` asks T once; record the answer in the brief (`(T confirmed <date>)` or the change).

### [x] [tooling] The guard's post-write lexicon check reports false findings in a worktree (2026-10-11) — CLOSED 2026-11-12 (iterate: already fixed in a68039899; `lexiconTargetFor` lints from the written file's own git toplevel, pinned by `guard.mjs self-test`, which passes)
- category: tooling
- impact: 4
- ease: 7
- detail: editing `plan/revamp/loop.md`, `plan/revamp/README.md` and
  `plan/steps/01_build_plan.md` from a `.claude/worktrees/*` session made
  the `post-write` hook (`.claude/hooks/guard.mjs` `postWrite`) block with
  28 retired-term findings, all on lines the edit did not touch, printed as
  `../.claude/Axiomancer/<worktree>/plan/...`. `node
  scripts/check-lexicon.mjs` run inside the worktree on the same files is
  clean. Likely cause: the hook runs from the main checkout
  (`$CLAUDE_PROJECT_DIR`), so `check-lexicon`'s `ROOT` is the main
  checkout and the worktree file's repo-relative path starts with `../`,
  which no dated-record zone matches. Every worktree edit to a zoned file
  trips it, and the noise trains sessions to ignore a real gate.
- next: in `postWrite`, run `check-lexicon` with `cwd` set to the git
  toplevel of the written file (`git -C <dir> rev-parse --show-toplevel`),
  and pass the path relative to that root; add a `guard.mjs self-test`
  case for a worktree path. R11's first retro is a natural home.

### [x] [bug] P-07b's printed "(max 30)" does not cap its paid line (RC2 walk, 2026-10-11) — CLOSED 2026-10-13 (0cd35985: DEAL body-scaled the resolved VITAE lost, 30 became 114; both lines now DEAL it `exact`, unscaled, like "HEAL the damage dealt"; blood-price.engine.test.ts pins the caps at body 19)
- issue: #513
- source: RC2 walk 2026-10-11 (eb75f451, Blood Price test deck, attended; accepted for the v0.2.0 tag by T, D83)
- category: bug
- impact: 8
- ease: 7
- detail: Leg 4 logged P-07b ("DEAL all the VITAE you lost this combat (max 30). EXILE.") paid plays dealing 114 (seq 3063, a Float-Eye at ld-11, after far less than 114 VITAE lost), 114 again on the Doorwarden (seq 3428), 48 and 32. Printed numbers elsewhere scale with stats, but the cap does not scale and 114 is not a scaled 30 either. Printed must equal applied.
- next (`/iterate`): find where the card program resolves "VITAE lost this combat" and its cap in `axiomancer-mechanics/src/Combat/` (P-07b in the Blood Price library); check whether the cap is skipped on the paid line or scaled after capping; pin it with an engine test at the printed cap. Card numbers are D37-held: fix the code to match the printed card, never the card text.

### [x] [loop-call] A DEAL of VITAE lost lands unscaled; other derived DEALs still body-scale (2026-10-13) — RATIFIED via /oversight 2026-10-17
- category: contract
- impact: 4
- ease: -
- detail: fixing P-07b (0cd35985) the loop ruled that a DEAL whose amount is
  VITAE already lost ("DEAL all the VITAE you lost") lands that number
  unscaled, matching "HEAL the damage dealt" and TETHER's hit, so the
  printed max holds. Two other derived DEALs still body-scale: Blood for
  Blood's "DEAL 2X" (pinned "body-scaled" in blood-price.engine.test.ts)
  and P-10c PAID's "DEAL n instead" (n = the VITAE sacrificed). Neither
  prints a cap the scaling breaks, so they were left alone.
- next: T confirms the ruling, or says derived DEALs should all scale (then
  P-07b caps after scaling instead). A card-number question, so T's call (D37).

### [x] [bug] A die is spent on a staged card that cannot be played (RC2 walk, 2026-10-11) — CLOSED 2026-10-13 (8efb0375: the die drop, die tap and loose drop skip a card whose PAID line is blocked and refuse loudly with the engine's reason; a card neither of whose lines can be played now, a second copy of a Global included, is refused at the stage)
- issue: #515
- source: RC2 walk 2026-10-11 (eb75f451, Blood Price test deck, attended; accepted for the v0.2.0 tag by T, D83)
- category: bug
- impact: 7
- ease: 7
- detail: Leg 3: above half VITAE, stage Blood Price P-04C (marked "ONLY AT HALF VITAE OR LESS") and drag the WILD die onto it. The die is accepted and goes "spent" with no rejection flash, APPLY does nothing, and the card stayed staged from turn 2 to turn 7 of the Doorwarden fight while every END logged "Refused - only at half VITAE or less." A wrong-colour drop is refused loudly; this one loses the die. Same root as a second copy of a Global staging.
- next (`/iterate`): refuse the die drop (and the stage) when the card's play condition fails, with the same loud reject flash as the colour rule (owner UI doctrine: illegal actions prevented loudly); unstaged cards return to the hand. Mobile combat drop handlers in `axiomancer-mobile/components/combat/`; add a test.

### [x] [bug] Scarred ("until you next rest at an inn") never clears (RC2 walk, 2026-10-11) — CLOSED 2026-10-15 (3d953081: every rest, inn or camp, mends banked scars; the gloss reads "until you next rest"; hazard-scar-rest-recovery.engine.test.ts pins camp and unmarked rests mending. See the [loop-call] below)
- issue: #561
- source: RC2 walk 2026-10-11 (eb75f451, Blood Price test deck, attended; accepted for the v0.2.0 tag by T, D83)
- category: bug
- impact: 6
- ease: 7
- detail: Leg 4: a lost hazard (ld-4 North Aqueduct) applied Scarred (-5 max VITAE, 302 to 297). Act 1 has no inn. Two rest nodes (ld-10, ld-2) and a reload left max VITAE at 297. In practice the scar is permanent, and the gloss names a place the game does not have.
- next (`/iterate`): decide in code what lifts a scar in Act 1 (any REST node is the reading closest to the gloss), make it so and update the gloss to match; test it. If lifting it needs a design call, file a `[loop-call]` with the choice made.

### [x] [loop-call] A hazard scar mends at any rest; the inn keeps only its wording (2026-10-15) — RATIFIED via /oversight 2026-10-17
- category: contract
- impact: 4
- ease: -
- detail: fixing "Scarred never clears" (issue #561) the loop ruled that
  every rest, inn or camp, mends banked hazard scars. The options were
  (a) any rest mends, (b) keep the mend inn-only and word the gloss as
  permanent past the Breakwater, (c) author inns in later regions
  (content, D88). Picked (a): `docs/game-model.md` already says "until the
  next rest", Act 1's only inns are the Breakwater's, and a -5 scar on a
  ~300 pool is small. It retires Phase 52b's "inn-only privilege"; the
  `shelter` marker stays and still words an inn night as a bed.
- next: T confirms, or rules scars inn-only (then the gloss must say a
  scar outlives every camp, or later regions get an inn by brief).

### [x] [perf] firstScreenMs budget breach: 306 ms vs 303 ms (2026-10-11) — CLOSED 2026-10-11 (afcd727c: a runner artifact. The run was on an Intel Xeon 8573C and the budgets were seeded on an AMD EPYC 9V74. Re-measured on the AMD at 52fabfbf: firstScreenMs 248, lcpMs 288, tbtMs 81, all under budget. Timing budgets now apply only on the seeding CPU)
- issue: #489
- category: perf
- impact: 5
- ease: 5
- detail: the weekly performance audit measured firstScreenMs at 306 ms against a budget of 303 ms. Commit 9ae519f; previous history line at ca2e13d (`docs/reports/perf/history.jsonl`).
- next (`/iterate`): bisect the commits between the two history lines; fix or raise the budget with T.

### [x] [perf] lcpMs budget breach: 352 ms vs 351 ms (2026-10-11) — CLOSED 2026-10-11 (afcd727c: a runner artifact. The run was on an Intel Xeon 8573C and the budgets were seeded on an AMD EPYC 9V74. Re-measured on the AMD at 52fabfbf: firstScreenMs 248, lcpMs 288, tbtMs 81, all under budget. Timing budgets now apply only on the seeding CPU)
- issue: #490
- category: perf
- impact: 5
- ease: 5
- detail: the weekly performance audit measured lcpMs at 352 ms against a budget of 351 ms. Commit 9ae519f; previous history line at ca2e13d (`docs/reports/perf/history.jsonl`).
- next (`/iterate`): bisect the commits between the two history lines; fix or raise the budget with T.

### [x] [perf] tbtMs budget breach: 112 ms vs 100 ms (2026-10-11) — CLOSED 2026-10-11 (afcd727c: a runner artifact. The run was on an Intel Xeon 8573C and the budgets were seeded on an AMD EPYC 9V74. Re-measured on the AMD at 52fabfbf: firstScreenMs 248, lcpMs 288, tbtMs 81, all under budget. Timing budgets now apply only on the seeding CPU)
- issue: #491
- category: perf
- impact: 5
- ease: 5
- detail: the weekly performance audit measured tbtMs at 112 ms against a budget of 100 ms. Commit 9ae519f; previous history line at ca2e13d (`docs/reports/perf/history.jsonl`).
- next (`/iterate`): bisect the commits between the two history lines; fix or raise the budget with T.

### [x] [tests] Root `npm test` is red on main: `check-comments` flags two "D41" decision-number comments (2026-10-10) — CLOSED 2026-10-10 (cbe0fa47: both comments state the rule without the decision number; check-comments clean, root `npm test` 224/224)
- category: tests
- issue: #480
- impact: 5
- ease: 9
- detail: 9ccba038 added comments citing a decision number to
  `axiomancer-mechanics/src/Combat/combat.engine.ts:941` ("Card statuses
  land uncapped (D41)") and `src/Combat/e2e/fate-engine.engine.test.ts:46`
  ("VULNERABLE is uncapped (D41)"). `node scripts/check-comments.mjs`
  exits 1 on both, so the root `npm test` fails. CI's `verify-*` legs do
  not run the guard, so `main` shows green.
- next (`/iterate`): state the rule without the decision number (or move
  the citation to `docs/game-model.md`), then run `node
  scripts/check-comments.mjs` and the root `npm test`.

### [x] [tooling] `tick-end` telemetry rows never land for any `/march`-dispatched tick (digest, 2026-10-09) — CLOSED 2026-10-09 (53a0c39b: `_claude-skill.yml` commits whatever the tick left in `telemetry/` in a best-effort step after Claude exits; the first CI tick after it should show a `telemetry: tick-end rows` commit)
- issue: #476
- category: debt
- impact: 7
- ease: 6
- detail: `CLAUDE.md` and the hook's own header describe `tick-end` as
  reliable modulo a rare edge case — "it only strands rows when a session
  ends," landing in the next tick's commit otherwise. In practice, no
  shard ever produced by a `/march` dispatch has a `tick-end` row, going
  back at least to 2026-09-24 (every `slash-prompt | /march` shard checked
  has exactly one row, the prompt itself). The 14 `tick-end` rows that do
  exist in `telemetry/*.md` all sit after a `subagent`/`subagent-end` pair
  from attended, interactive sessions — none follow a bare `/march`
  dispatch.
  Root cause: `.claude/settings.json`'s `Stop` hooks run `guard.mjs stop`
  before `telemetry.mjs tick-end` (lines 218-231). `guard.mjs`'s
  `stopCheck` (guard.mjs:245) only blocks the stop (forcing a continuation
  turn that could commit a straggler row) when `NEXUS_STRICT_STOP=1`; that
  env var is set nowhere in the repo (checked every `.yml`/`.md`), so in
  CI `stopCheck` always just warns and returns 0. By the time
  `telemetry.mjs tick-end` appends its row, the turn's last commit has
  already happened and the GH Actions runner is torn down at job end with
  no later step that commits stragglers (`_claude-skill.yml` has no
  post-Claude git step). The row is written to a shard file that is never
  pushed, on infrastructure that has been GH-Actions-per-tick since
  `march.yml`'s introduction — this is not a recent regression, it is
  true of every tick the workflow has ever run. `node
  .claude/hooks/telemetry.test.mjs` is green throughout (16/16): it tests
  the hook's local file-append logic in isolation and never models
  whether that write reaches a commit, so it cannot see this gap.
  Consequence: nobody can use `tick-end`/leaked-row detection to tell a
  crashed `/march` tick from a clean one, and this digest's own "While you
  were out" pulse (skills/digest.md §3.2) has to reconstruct tick outcomes
  from `git log` and `gh run list` instead of reading the ledger it was
  told to trust.
- next: the Stop-hook ordering can't fix this alone (swapping it still
  only warns, never blocks, without strict mode). The workable fix likely
  lives in the skills themselves: have `/march` (and other verb-dispatch
  points) write and commit their own `tick-end` row as part of their
  existing final commit, rather than relying on a post-hoc Stop hook that
  structurally always fires one commit too late on ephemeral CI runners.
  Re-verify against both the CI cadence and an attended session before
  shipping, since the latter's `tick-end` rows currently work by accident
  of session continuity, not by design, and must not regress.

### [x] [tooling] `npm ci` in a fresh worktree leaves mobile typecheck red (perf audit, 2026-10-03) — CLOSED 2026-10-11 (911cacb4: `@types/react` 19.2.17 is a root devDependency, so npm 11 no longer skips it as an optional peer; a fresh worktree `npm ci` + mobile `tsc --noEmit` is green under npm 11.21.0, red before, and under npm 10.9.9)
- issue: #495
- category: debt
- impact: 4
- ease: 6
- detail: the lockfile marks the hoisted `node_modules/@types/react`
  (19.2.17) `optional` and `peer`, and npm 11.16 skips it on a clean install.
  `react-native` is hoisted to the root and then resolves `react` with no
  types, so `tsc --noEmit` reports 4138 errors (`'View' cannot be used as a
  JSX component`) on untouched files. `AGENTS.md` says to `npm install` in a
  worktree first; that does not fix it. Copying the package from the main
  checkout does.
- next: make `@types/react` resolvable from the root in a clean install (a
  root devDependency or an override pinned to mobile's 19.1 line), then
  confirm `npm ci && npm run verify -w axiomancer-mobile` is green in a
  fresh worktree.

### [x] [copy] Combat die a11y label still says "SPECIAL face" (R10c3, 2026-10-02) — CLOSED 2026-10-10 (already fixed in bcb76681, issue #466: `combatDieA11yLabel` speaks "BOON face", matching the lexicon; found unticked this pass)
- category: copy
- impact: 2
- ease: 9
- detail: `combatDieA11yLabel` in
  `components/combat/encounter/CombatDie.tsx` (~69) speaks "SPECIAL" for a
  special face. `axiomancer-mechanics/docs/lexicon.json` retires "SPECIAL
  face" for BOON, and the board's comments now say BOON. A screen reader
  hears the retired word.
- next: decide the spoken word (BOON per the lexicon, or "special" per
  `docs/game-model.md` § Dice, which still writes it lowercase) and make the
  label, its test and the game model agree.

### [x] [tooling] `combat-sim`'s default loadout names two deleted cards (R10c, 2026-10-02) — CLOSED 2026-10-09 (the default is `DEFAULT_LOADOUT`, the `GREY_OFFICE_CARDS` ids; a docs-examples test resolves it and every documented `--loadout` id through `getCardById`)
- issue: #472
- category: tooling
- impact: 4
- ease: 8
- detail: the default `--loadout` in `src/CLI/combat-sim.cli.ts` is
  `slippery-slope,brace-for-impact`; neither id is in the card library, so
  `npm run combat-sim` with no flag plays no real card and every column
  reads 0. Found writing `docs/cli.md`, which tells readers to pass a
  loadout for now.
- next (`/iterate`): default to the grey cards (`GREY_OFFICE_CARDS` ids),
  with a test that the default loadout resolves through `getCardById`; then
  drop the caveat from `docs/cli.md`.

### [x] [contract] The pip pass caps VULNERABLE at 30, cutting a stack above it (B4 F3, 2026-10-01) — CLOSED 2026-10-10 (9ccba038: the pip pass adds with no clamp, card statuses land uncapped per D41; fate-engine.engine.test.ts pins a printed 40 + 2 pips at 42)
- issue: #477
- category: contract
- impact: 5
- ease: 7
- detail: `combat.engine.ts:977` clamps the pip intensity bonus to
  `MAX_EFFECT_INTENSITY = 30`. A Plain Word at heart >= 7 lands VULNERABLE
  above 30 (uncapped, D41), so a pipped play would lower it to 30. Traced
  by reading; no test covers pips on VULNERABLE. Inventory §7.
- next (`/iterate`): write the failing test first, then skip the clamp for
  uncapped effects (the FREE path already passes `uncapped: true`, `:762`).

### [x] [tests] Root `npm test` is red on main: the DevLog marginalia assertion (2026-09-28) — CLOSED 2026-09-29 (confirmed by this digest)
- category: tests
- impact: 4
- ease: 6
- detail: `scripts/build-devlog-public.test.mjs:117` ("nothing that
  carries meaning sits behind a script") fails on a clean `main` worktree
  at `3c7e897`: the built post it picks has no `<details class="marg">`.
  No CI workflow runs this file, so no check goes red; only the root
  `npm test` shows it. Found by the keyword-purge PR's gate run (D45); not
  caused by it.
- next (`/iterate`): decide whether the newest DevLog entry should carry
  marginalia or the test should pick a post that has them, then add the
  file to a CI job so it cannot rot silently again.
- **CLOSED 2026-09-29:** fixed as a side effect of phase R1 (`0cfea70c`,
  "the marginalia case picked the front page ... instead of a post");
  this digest re-ran root `npm test` clean on current `main` (213 pass, 0
  fail) to confirm before closing. The "add it to a CI job" half of
  `next:` is still undone — no workflow runs the root suite, so a similar
  regression would rot silently again.

### [x] [ui] Post-purge: a staged A Plain Word wraps "+25%" mid-token to "+2/5%" (2026-09-27) — CLOSED 2026-10-10 (8d579f67: the PAID value keeps one line at a computed size on every small face, `paidLedgerFit`; CRITIQUE pass 74 MED, issue #479)
- category: ui
- impact: 4
- ease: 6
- detail: found in the P1 playtest (browser pane, 375 wide). The PAID
  hero value on the narrow staged card breaks inside the token. This is
  the same family as CRITIQUE pass 49's DoT chip wrap ("8/p"/"ay"), now
  on a card every run deals. (Its FREE rail also read "×10" for a
  percent status. That was fixed in the residue PR: `percentIntensity`,
  `combat-encounter.engine.ts`.)
- next (`/iterate`): give the hero value text `numberOfLines={1}` with
  `adjustsFontSizeToFit` (or a min width) on the staged card, and pin it
  with a visual capture of a staged grey-word.

### [x] [debt] Post-purge: WOUNDING has no payload — 13 foes carry it, its gloss promises a WOUND card that no longer exists (2026-09-27) — CLOSED 2026-10-11 (stale: the enemy keyword code went in R2b, 872de5a7; no `wounding` remains in `axiomancer-mechanics/src`; found unticked this pass)
- category: debt
- impact: 5
- ease: 6
- detail: D17 made WOUNDING's payload the curse card `the-wound`, and P1
  purged every curse. The enemy keyword (`Enemy/enemy-keywords.ts` ~147,
  gloss "puts a WOUND in your deck") still prints on 13 foes and does
  nothing. That breaks the bug-detector law (a keyword with no effect).
- next: `/adjust-enemies`. Either strip `wounding` from those foes and
  retire the keyword with its gloss, or give it a non-card payload (for
  example a short BLEED). The first is loop-shippable; the second is a
  keyword design call for the card agent's session (D37).

### [x] [loop-call] `plan/bearings.md` still says there is no hosted web surface, and a second Pages project is about to exist (2026-09-20) — RATIFIED via /oversight 2026-09-23
- category: divergence
- impact: 5
- ease: 9
- detail: bearings L35-37 states "**No hosted web surface.**" as a standing
  decision. It was already in tension with the game's Cloudflare project (the
  open divergence row above); T's 2026-09-20 reversal makes a SECOND project
  deliberate policy. The sentence was not edited in this branch because the
  project does not exist yet and editing a record ahead of the tree is the
  precise fault the burn-day audit was called to clean up.
- next: when the Pages project is created (`docs/devlog-public-deploy.md` step
  8), correct bearings' sentence and the § Surface paragraph in the same commit
  that records the URL. Not before.
- **RATIFIED via /oversight 2026-09-23:** correctly deferred as filed. No
  action until the triggering event (Pages project creation).

### [x] [loop-call] The local verify gate and CI disagree about what green means: the Playwright journeys run only in CI (2026-09-20) — DECIDED via /oversight 2026-09-23
- category: process
- impact: 7
- ease: 6
- detail: filed by the burn-day audit 2026-09-19, found by the audit running
  against itself. `npm run verify --workspace axiomancer-mobile` does not run
  the Playwright journeys; `e2e:fixture`, `e2e:combat`, `e2e:encounters`,
  `e2e:exploration-roundtrip` and the rest are separate scripts that only the
  `verify + affected Playwright journeys` and `mechanics + affected consumers`
  workflows invoke. Row 3.1 shipped behind a green foreground mobile gate
  (308 suites / 2950 tests) and turned CI red on `e2e:fixture` case A: the
  generalised arrival derivation treated a fixture placement as an unanswered
  arrival, so `node-fv-9` never rendered. Five consecutive fix agents each ran
  the full package gate before committing and none could have caught it. The
  fix (`9f2bf6c`) is unrelated to this row; the gap is that a contributor's
  definition of "gate green" excludes a suite that can reject their push.
  This is the mirror of the existing observation that five root `npm test`
  files run in no workflow (burn-day audit section 4, B-7): there, guards that
  CI never runs; here, guards that only CI runs. Phase 57's own guard had the
  same shape until row 3.6 wired `check-baseline-freshness` and
  `regen-deck-matrix-baseline` into `verify-mechanics.yml` (`d8428d5`).
- options: (a) add an opt-in `verify:journeys` script and name it in AGENTS.md
  alongside the standing gate, so the reachable local command exists even if it
  is not run every time; (b) fold the journeys into `npm run verify` and accept
  the added minutes plus the browser dependency on every contributor run;
  (c) leave the split and document it loudly in AGENTS.md so nobody again reads
  a green package gate as a green tree. The audit did not choose — the cost of
  (b) is a real change to every contributor's inner loop and is the loop's call
  to weigh, not this session's to impose while shipping fourteen other rows.
- source: burn-day audit 2026-09-19, section 9 residue
- **DECIDED via /oversight 2026-09-23:** option (a) — add an opt-in
  `verify:journeys` script, named in AGENTS.md alongside the standing gate,
  so the reachable local command exists without adding minutes/a browser
  dependency to every contributor's default `npm run verify`. Ready to ship;
  routing to the next `/iterate` pass, tag dropped.

### [x] [loop-call] Two layers own save policy: the engine's DURABLE_ACTIONS allowlist and mobile's hand-placed checkpoints behind a deflecting adapter (2026-09-20) — DECIDED via /oversight 2026-09-23
- category: contract
- impact: 6
- ease: 5
- detail: filed by the burn-day audit 2026-09-19, row 3.7. The engine gates
  autosave to a curated `DURABLE_ACTIONS` set (`axiomancer-mechanics/src/
  Game/store.ts`, Phase 51 `4972f9a`). Mobile then makes that gate
  unreachable: `wrapDeflectingAdapter` (`axiomancer-mobile/state/store.ts`)
  swallows every engine autosave — durable actions included — unless it is
  inside the passthrough that the explicit `store.save()` verb opens. So no
  durable action has ever written on mobile, and persistence there is
  carried entirely by hand-placed checkpoints: 15 `getState().save()` call
  sites outside tests — `components/SaveOnExit.tsx`, `state/actions.ts`
  (the exposed verb, the move checkpoint, the map crossing),
  `state/combat/store-actions.ts` ×3, `state/hazard/store-actions.ts` ×3,
  `state/blacksmith/store-actions.ts` ×2, `state/cache/store-actions.ts`,
  `state/labyrinth/store-actions.ts`, `state/rest/store-actions.ts`. That
  is 13 checkpoints plus the verb plus the exit flush. Neither layer knows
  about the other, and nothing written down says which wins or where a new
  checkpoint belongs — which is how Phase 99 came to justify a correct fix
  with a rationale that named the wrong owner (PLAYTEST_BUGS_2026-09-18
  BUG-03). The call: pick one owner (add the mobile verbs to the engine
  allowlist and drop the wrapper, or keep the wrapper and say so in the
  engine docs), or keep both and write the rule. Whichever way it goes, the
  ownership as it stands today is now guarded — `axiomancer-mobile/state/
  e2e/exploration.engine.test.ts`, "mobile owns save timing" — so the
  decision has to be taken deliberately rather than drifted into.
- next: /oversight
- **DECIDED via /oversight 2026-09-23:** keep `wrapDeflectingAdapter`; mobile
  stays the sole owner of save timing via its hand-placed checkpoints — least
  churn, matches the already-shipped guard test
  (`axiomancer-mobile/state/e2e/exploration.engine.test.ts`, "mobile owns
  save timing"). Write this down explicitly as the ratified rule in the
  engine's own docs (where `DURABLE_ACTIONS` is defined) so the next reader
  doesn't mistake the allowlist for live behavior on mobile. Ready to ship
  as a docs-only fix; routing to the next `/iterate` pass, tag dropped. The
  companion mid-encounter persistence fix (`plan/PHASE_CANDIDATES.md`'s
  "No single owner for save/persistence policy" row, second phase) stays
  open — this decision unblocks it but does not implement it.

### [x] The loop's own docs still call the `Closes #N` trailer the closing mechanism — RESOLVED 2026-10-06 (9d86edbe)
- category: docs
- issue: #449
- impact: 6
- ease: 9
- detail: filed 2026-08-08 by Phase 48. `skills/ship-a-phase.md:325`,
  `skills/iterate.md:315` and `scripts/loop-issue.mjs:10` describe the
  trailer as a "belt-and-suspenders backup", and `skills/iterate.md:193`'s
  issue-body template promises "this issue auto-closes when the commit
  pushes to main". Phase 48 proved the trailer is inert here and has never
  closed anything. Those sentences are now TRUE for the first time — but
  because `close-trailers.yml` runs the sweep, not because GitHub parses the
  trailer. Reword them to name the sweep, or the next reader re-derives the
  same wrong mental model this row's parent already cost five days to.

### [x] [loop-call] Timing perf budgets hold only on the CPU they were seeded on (2026-10-11) — RATIFIED via /oversight 2026-10-17
- category: perf
- impact: 5
- ease: 8
- detail: the PF1 brief said "Budgets still apply" across a runner change.
  The first weekly run landed on an Intel Xeon 8573C, about 20% slower on
  every timing than the AMD EPYC 9V74 the budgets were seeded on. That is
  the same as the budget headroom, so it filed three load breaches (#489,
  #490, #491). An AMD re-measure at the same code was flat against the seed
  line. The loop chose to have `budgets.json` record its seeding CPU, check
  timing budgets only on that CPU and note the skip in the history line.
  Byte budgets always apply (commit afcd727c; PF1 brief rule 6 amended). Cost:
  an Intel week checks no timing at all, so a real regression shows only on
  the next AMD week.
- next: `/oversight` ratifies or reverses. Alternatives: per-CPU budget sets
  (seed each CPU once), or keep budgets everywhere and raise the headroom to
  cover the slower runner.
