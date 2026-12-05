# 195 — A loop PR goes red only for its own change

> Two CI gaps kept every open loop PR red for days on 2026-12-04, and none of the failures was caused by the PR's own change. The judge ran a backend proof from the wrong directory. And a PR whose head inherited a red `main`, or whose check timed out, is never refreshed.

## Why

### Sources

- **T, 2026-12-04:** "why are all the PRs failing?", then chose to merge `main` into the stale PRs and `/plot` the CI gaps, asap.
- **The diagnosis** (2026-12-04): PRs #1794, #1805, #1806, #1807 and #1808 were all red. #1794, #1806 and #1807 had `plan-check: RED` because `main` briefly lacked spec 193's `plan/README.md` row. #1805's `verify-gate` gave up after 45 minutes when a triggered `verify-mechanics` never finished. #1808's `judge` failed with "Cannot find package 'cloudflare:test'".

### What exists today

- **The judge** (`scripts/pr-judge.mjs`, job `judge` in `.github/workflows/pr-review.yml`) runs each ticked acceptance line's proofs.
  - A `command` proof runs with `cwd: ''` (the repo root), whatever the line says. #1808's proof was "`npx vitest run test/reports.test.ts` in backend". It ran from the root, without `backend/vitest.config.ts` (the Workers pool), so `cloudflare:test` did not resolve. The same command passes inside `backend/`.
  - A `file` proof goes through `runnerFor` (`scripts/eval/parent-replay-lib.mjs`), which knows mechanics (vitest), mobile (jest) and `.mjs` (node). It returns null for `backend/`, so a backend test file is skipped, never run.
- **Refreshing a PR.**
  - `pr-autofix.yml` fires only when `verify-mechanics`, `verify-mobile`, `verify-prose` or `verify-drift` fails. It never fires for `verify-root` (where plan-check runs), `verify-gate` or `judge`.
  - `pr-resolve.yml` runs on every push to `main` but merges `main` into a loop head only when there is a merge conflict.
  - So a head that inherited a red `main` stays red after `main` is fixed, until someone merges by hand.
- **The gate's timeout.** `scripts/pr-gate.mjs` reports "gave up after N minutes: a triggered verify-* never finished" and fails, with no retry.

## Design

- **The small version first.**
  - The judge learns the backend: `runnerFor` maps `backend/**/*.test.ts` to vitest with `cwd: 'backend'`, so the package's own config loads.
  - A command proof that names a package ("`…` in backend", "in axiomancer-mobile", "in axiomancer-mechanics") runs from that directory. The suffix is parsed from the acceptance line, and an unknown directory is an error line, not a silent root run.
- **Refresh, don't rewrite.** On each push to `main`, the `pr-resolve` scan also looks at every open `loop:pr` PR whose latest `verify-root`, `verify-gate` or `judge` run failed.
  - If the same check is green on the current `main` head and the PR's base is behind `main`, the scan merges `main` into the head (a merge commit, never a rebase or force push), and CI re-runs.
  - It does this at most once per `main` head per PR, so a PR that is red on its own change is not looped.
- **One retry for a timeout.** When `pr-gate.mjs` gives up because a triggered `verify-*` never finished, it re-dispatches that workflow once on the same head before failing. A second timeout fails as today.

### Decisions made upfront (do not ask)

- No check is skipped or weakened. Every refresh is a merge of `main`, and every retry is a re-run on the same head.
- The refresh runs inside the existing `pr-resolve` scan, with no new workflow (D87: `pr-resolve` keeps loop PRs mergeable).
- `plot` PRs are left alone (T merges them by hand, D101).

### Out of scope

- Why `verify-mechanics` hung on #1805. That is a separate find if it repeats.
- The `@cloudflare/vitest-pool-workers` rename warning (now `@cloudflare/vitest-plugin`).

## Acceptance

- **A1** `runnerFor('backend/test/reports.test.ts')` returns vitest with `cwd: 'backend'`, and the judge's plan for a backend test file runs `npx --no-install vitest run test/reports.test.ts` from `backend/`. A unit test pins both.
- **A2** A command proof with "in backend" (or another package directory) runs from that directory, and one naming an unknown directory reports an error line. Unit tests pin both, and the 2026-12-04 #1808 body plans a run with `cwd: 'backend'`.
- **A3** The `pr-resolve` scan merges `main` into a `loop:pr` head whose `verify-root`, `verify-gate` or `judge` failed when that check is green on `main` and the head is behind it. It skips a PR it already refreshed for this `main` head, a `plot` PR, and a PR with a conflict (left to the existing path). A test over the scan's decision function pins each case.
- **A4** `pr-gate.mjs` re-dispatches a `verify-*` that never finished once, and fails on a second timeout. A test pins one retry and then failure.

## Open questions

1. Should the refresh also cover `verify-mechanics`/`mobile`/`prose`/`drift` failures that are green on `main` (default: no; `pr-autofix` owns those), or every check? `[T to confirm #1]`

## Chunks

Measure: 4 open · 0 closed · next A5

- [ ] **195.1** The judge runs a proof in the package it names · S · closes A1, A2 · needs — · alias: CG1a
  - `scripts/eval/parent-replay-lib.mjs` (`runnerFor`), `scripts/pr-judge.mjs` (`proofInvocation`, the "in <dir>" suffix), and their tests.
  - Measure: the #1808 body plans `vitest` in `backend/`; unit tests green.
- [ ] **195.2** A loop PR red from an old `main` is refreshed, and a hung check gets one retry · M · closes A3, A4 · needs — · alias: CG1b
  - `.github/workflows/pr-resolve.yml` and its scan script, `scripts/pr-gate.mjs`, and their tests (`scripts/pr-resolve.test.mjs`, `scripts/pr-gate.test.mjs`).
  - Measure: the decision tests pass; a dry run of the scan on the 2026-12-04 PR set picks #1806 and #1807 and skips plot PRs.
