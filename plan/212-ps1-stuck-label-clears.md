# 212 — A stuck loop PR that turns green loses its stuck label and goes on to merge

> `loop:pr-stuck` stops being a latch only T can reset. Once every check on a stuck PR's current head is green, the label comes off by itself, and the review's merge path runs without a second review.

## Why

### Sources

- **T, 2026-12-18, in session:** asked "Why are PRs still getting backed up?" An audit of the six open PRs found two (#2029, #2032) green, passed and held only by a stale `loop:pr-stuck` label. T answered "/plot it, asap (Recommended)" to: "`pr-autofix` (or the merge job) removes `loop:pr-stuck` when the PR's head is green". In the same answers T had Claude merge #2029 and #2032 by hand.
- **D86, D87:** the loop never merges, closes or force-pushes a PR; `pr-autofix` keeps a red `loop:pr` PR green, two runs per PR.
- **D95:** the `pr-review` merge job merges a non-plot PR whose review passed, unless a hold label is on it.

### What exists today (verified 2026-12-18 on `origin/main` at 7b5f169b0)

- **The label goes on and never comes off.** In `.github/workflows/pr-autofix.yml` the `gate` job runs only on a failed `verify-*` or `pr-review` run. On the third red run of a PR whose two attempt comments are already there, it adds `loop:pr-stuck` and comments "nothing retries it until T removes the label". No workflow or script removes the label. The repo-wide grep finds `pr-stuck` only in `pr-autofix.yml`, `scripts/pr-policy.mjs` (`HOLD_LABELS`), `scripts/pr-merge.mjs`, `pr-review.yml` comments, `skills/march.lanes.md` and the docs.
- **The merge job holds on it.** `scripts/pr-merge.mjs decide` returns `hold (label loop:pr-stuck)` for a PR that carries the label, whatever its checks and verdict say.
- **What happened to #2029 (99.31).** verify-mobile failed on three heads in 17 minutes (09f41f5b5 22:28, 4cac80c65 22:37, fefec1aa5 22:45). `pr-autofix` spent both attempts (22:36, 22:42), and the third red labelled the PR at 22:53. The next head, 6d4b68400 (23:02), was green on every leg. The review passed it at 23:30, and the merge job logged `hold (label loop:pr-stuck)`.
- **What happened to #2032 (99.32).** verify-mechanics failed on a4b7f340d (00:46) and 4c2357b62 (00:52). Attempts ran at 00:45 and 00:50, and the label went on at 00:54. 59ba8310d was green at 00:55, the review passed at 01:02, and the merge job held it on the label.
- **Builders and autofix push the same branch.** Both PRs went green within ten minutes of being labelled. The builder that opened each PR was still fixing it while `pr-autofix` spent its budget. This race is the second problem in the retired deadline plan's act "Plot cloud container enhancements…" (2026-12-26, `needs plot`). This spec does not take it on (`[T to confirm #2]`).
- **A cleared label does not merge by itself.** `pr-review.yml` runs on `opened`, `synchronize`, `reopened` and `ready_for_review`, never on `labeled` or `unlabeled`. A manual dispatch with a `pr` input runs the whole workflow. Its `review-wanted` job finds a `pass` already recorded for the head's diff digest and reports `reuse`, so the merge job runs and no Claude review does (the `pr-review.yml` row of `.github/workflows/README.md`, "reuse").

## Design

- **A cheap unstick job on the green runs (A1, A2).** `pr-autofix.yml` (or a sibling workflow on the same `workflow_run` list) gains a job that runs when a `verify-*` or `pr-review` run completes with `success` on a same-repo pull-request branch other than `main`. A plain runner checks out `main`'s scripts only and asks a pure decision function. Default home: a new `scripts/pr-unstick.mjs` with a unit-tested `decide`. The decision says `unstick` only when all of these hold:
  - the PR is open, same-repo, labelled `loop:pr` and labelled `loop:pr-stuck`;
  - the run's head SHA is the PR's current head;
  - every check run on that head is completed, and none is `failure`, `timed_out` or `action_required`;
  - a `cancelled` check counts only when no later run of the same name on that head succeeded.

  Otherwise it says `keep`, with the reason.
- **Unstick is three steps (A1, A3).** First remove the label. Then post a comment carrying the marker `pr-autofix:unstuck` and the head SHA, naming the head and the green run. Last, dispatch `pr-review` with `pr=<n>`, so the merge job decides again and reuses the head's `pass` by digest. A PR with no pass yet is reviewed as usual by that run. Only this job holds `actions: write` besides the existing `rerun` job. It uses the workflow's own token, never an agent's.
- **The attempt count stays (A2; `[T to confirm #1]`).** An unstuck PR that goes red again is labelled again on that red, with no new autofix run. Two Haiku runs per PR remain the whole budget (D87).
- **The words follow (A4).** The stuck comment says the label clears itself once the head is green. The `pr-autofix.yml` row of `.github/workflows/README.md` and the header comment of `pr-autofix.yml` say the same. The stuck listing in `skills/march.lanes.md` says it reports only PRs still stuck.

## Acceptance

- **A1** `decide` returns `unstick` for a stuck `loop:pr` PR when the run's head is the PR's current head and every check run on it is green. A test replays #2029's checks at head 6d4b68400 and #2032's at 59ba8310d as fixtures and gets `unstick`.
- **A2** `decide` returns `keep`, with a reason, in these cases: a red, running or `action_required` check on the head; a run on an older head (#2029 at fefec1aa5 is a fixture); a PR with no `loop:pr-stuck`; a fork; a non-`loop:pr` PR; `main`. A cancelled check that a later same-name success on the head replaced does not block. One that nothing replaced does.
- **A3** The workflow job runs `decide` from `main`'s checkout and, on `unstick`, removes the label, posts the marker comment and dispatches `pr-review` for the PR. `scripts/loop-pr.test.mjs` pins all of this: the job's filter (`success` conclusion, `pull_request` event, a head branch other than `main`, same repo), that it checks out the default branch, and that `actions: write` sits on this job and `rerun` only.
- **A4** The stuck comment, `pr-autofix.yml`'s header comment, the `pr-autofix.yml` row of `.github/workflows/README.md` and the stuck line of `skills/march.lanes.md` say the label clears itself on a green head. No file still says "until T removes the label".

## Open questions

1. `[T to confirm #1]` After the label clears and the PR goes red again. Default: the label returns on that red with no new autofix run, so two runs stay the whole budget. Or: the attempt count restarts after an unstick, at up to two more Haiku runs per unstick.
2. `[T to confirm #2]` The builder-versus-autofix race that burned both PRs' attempts in about ten minutes. Default: not in this spec; it stays with the 2026-12-26 act "Plot cloud container enhancements…". Or: add a chunk now in which `pr-autofix` skips a red run on a branch whose chunk has a live claim.

## Chunks

Measure: 4 open · 0 closed · next A5

- [ ] **212.1** A stuck loop PR that turns green loses its stuck label and goes on to merge · M · closes A1, A2, A3, A4 · needs — · alias: PS1a
  - New `scripts/pr-unstick.mjs` (`decide` plus a CLI that reads the run, the PR and its head's check runs through `gh api`) and `scripts/pr-unstick.test.mjs`, with fixtures taken from #2029's and #2032's recorded check runs. The new job is in `.github/workflows/pr-autofix.yml` or a sibling workflow. Pins go in `scripts/loop-pr.test.mjs`. The words go in `pr-autofix.yml`, `.github/workflows/README.md` and `skills/march.lanes.md`.
  - `pr-autofix.yml` is a pipeline path (`PIPELINE_PATHS` in `scripts/pr-policy.mjs`). Add `scripts/pr-unstick.mjs` to that list too, since it runs with a write token. The merge job then holds this chunk's PR for T's merge; say so in the PR body.
  - A new workflow file must also be listed in `.github/workflows/README.md`'s map. Run the root `npm test` and `node --test scripts/loop-pr.test.mjs`.
  - Measure: `decide` on #2029's checks at 6d4b68400 says `unstick`, and at fefec1aa5 says `keep`. Today nothing would remove the label at either head.
