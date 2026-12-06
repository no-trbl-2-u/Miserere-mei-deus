# 197 — The queue-only verbs land by pull request

> D119 says every change lands by PR, but critique, triage, expand, oversight, consolidate, digest and `/iterate`'s plan-only fix still `git push origin main` their bookkeeping commits. Each now lands as a small `review:plan-only` PR that sits outside the cap of 5, so nothing the loop writes reaches `main` unreviewed.

## Why

### Sources

- **`plan/AUDIT.md`** row "The queue-only verbs still push `main` themselves after NX1e" (2026-11-01), with **T's ruling via `/oversight` 2026-11-25**: each queue-only commit lands as a `review:plan-only` PR that does not count toward the cap of 5 (D85); not a batched bookkeeping PR, not a D119 exception.
- **T triage, 2026-12-06:** "plot".

### What exists today

Verified 2026-12-06 against `origin/main`:

- **Pushes to `main`:** `skills/critique.md` (Step 5), `skills/triage.md` (Step 5 and the quick reference), `skills/expand.md` (Step 6 and the quick reference), `skills/oversight.md` (Step 5 and the quick reference), `skills/consolidate.md` (the quick reference), `skills/digest.md` (the quick reference). `skills/iterate.lanes.md` Step 3 and the lane `Commit` text say a plan-only fix "stays on `main`" and "pushes `main` instead and skips the PR". `skills/march.lanes.md` says critique "files findings only and pushes `main`" (the cap paragraph), that plan-only verbs still run with no `gh`, and the retro "pushes `main`" when there is no PR.
- **The cap is not ready for it.** `scripts/loop-land.mjs` `capState` counts every open `loop:pr` PR, whatever its review label, and `land()` stops at the cap before it opens anything. `skills/march.lanes.md` counts with `jq 'length'` over the same list. So a plan-only PR labelled `loop:pr` would eat one of the five slots today; the T ruling says it must not.
- **The label already exists.** `REVIEWS` in `loop-land.mjs` has `plan-only`; `pr-merge.mjs` merges a `review:plan-only` PR on a pass like any other (D101); `pr-autofix` and `pr-resolve` match `loop/*` branches and the `loop:pr` label, so a plan-only PR on a `loop/<verb>-<slug>` branch is kept green and mergeable with no new workflow.
- **The wrapper workflows can open a PR.** `critique.yml` and `march.yml` already carry `pull-requests: write`.
- **A test already pins this for `/plot`:** `scripts/loop-pr.test.mjs` fails if `skills/plot.md` pushes `main`. No test covers the other skills.
- **Left alone:** `fix-ci` on red `main` (AGENTS.md rule 1), and an attended session pushing `main` at T's word.

## Design

- **The shape (T's ruling).** A queue verb's commit goes on `loop/<verb>-<slug>` cut from a fresh `origin/main`, and `node scripts/loop-land.mjs open --verb <verb> --slug <slug> --size S --area loop --review plan-only` opens a `loop:pr` PR with `size:S`, `area:loop` and `review:plan-only`. The review merges it on a pass (D95, D101). The verb's session telemetry shard rides the PR.
- **Slugs.** One PR per branch, so a slug that two ticks could share would push onto an open PR. critique `p<N>` (its pass number), expand `p<N>`, triage `<YYYY-MM-DD>-<hhmm>` (UTC), digest `<YYYY-MM-DD>`, consolidate `<YYYY-MM-DD>`, oversight `<YYYY-MM-DD>-<hhmm>`, iterate `<audit or critique id>`.
- **The cap seam (contract first).** `capState` skips a PR labelled `review:plan-only`; `land()` does not stop at the cap when the PR it is opening carries `--review plan-only`. The cap CLI prints the count of PRs outside the cap, and `skills/march.lanes.md` calls `node scripts/loop-land.mjs cap` in place of its own `jq 'length'`, so there is one definition of the count.
- **A pass in flight is a pass done.** The critique, expand and digest gates read `main`'s first-parent history for the last pass. Now the pass reaches `main` only when its PR merges, so the next tick could find the same pass due and file it twice. `loop-land.mjs` gets `inflight <verb>` (and an exported `inFlight(prs, verb)`): exit 0 when an open PR is on a `loop/<verb>-*` branch. A verb with one open is not due, and the gates in `skills/march.lanes.md` say so. This is the same rule as a chunk, where the open PR is its claim.
- **No `gh`, no landing.** With no token a queue verb cannot open its PR. It commits on its branch, reports "plan-only PR not opened: no gh", and ends. It never falls back to `main`. This changes `march.lanes.md`'s "plan-only verbs still run" for the no-`gh` case.
- **Nexus-synced files.** `critique`, `triage`, `expand`, `oversight`, `consolidate` and `digest` are kit files kept as ours (`docs/nexus-deviations.md`). Each landing block this spec changes is wrapped in a `<!-- miserere:local: ... -->` pair, as `skills/next/land.md` does, and one row in the deviations map's § Carried names them, so a Monday sync keeps them. `skills/iterate.lanes.md` and `skills/march.lanes.md` are ours whole.
- **The guard.** `scripts/loop-pr.test.mjs` walks every `skills/*.md` and `skills/next/*.md` and fails on a command line `git push ... main` or `HEAD:main`, and on prose that says a verb "pushes `main`" (not "never"). The allowlist is `skills/fix-ci.md` (red `main`) and one line in `march.lanes.md` for an attended session at T's word, each named in the test with its reason.
- **What stays.** `.claude/settings.json` keeps `Bash(git push origin main)` and `guard.mjs` keeps its allowed-command row: `fix-ci` and attended sessions still use them.

### Decisions made upfront (do not ask)

- T's ruling stands: a `review:plan-only` PR outside the cap, no batching, no D119 exception.
- No new workflow: `pr-autofix`, `pr-resolve` and the merge job already read `loop/*` and `loop:pr`.
- Each verb's own content is unchanged; only where it lands moves.

### Out of scope

- `fix-ci` pushing red `main`, and CI telemetry shards (`_claude-skill.yml` already pushes a leftover shard to the PR's branch when there is one).
- Plan changes that a verb makes to `plan/README.md` or a spec: those already go through a `plan/pending/` file in the same PR (NX1e).

## Acceptance

- **A1** `capState` does not count an open PR labelled `review:plan-only`, and `land()` opens a `--review plan-only` PR when five other `loop:pr` PRs are open. A PR with no `review:plan-only` counts as before, and a `loop:pr` PR that carries `review:plan-only` among other labels is outside the cap. A test in `scripts/loop-pr.test.mjs` pins all three.
- **A2** `loop-land.mjs` exports `inFlight(prs, verb)` and answers `inflight <verb>` on the CLI (exit 0 when a PR is open on `loop/<verb>-*`, exit 1 otherwise). A test pins a match, a different verb, and a closed PR not matching. The `cap` command's output names how many open PRs sit outside the cap.
- **A3** Each of critique, triage, expand, oversight, consolidate and digest, and `/iterate`'s plan-only fix, lands through `loop-land.mjs open --verb <verb> ... --review plan-only` on `loop/<verb>-<slug>`, with the slug rule above. A test reads each skill file and pins the verb, the size, the area and the review label.
- **A4** `skills/march.lanes.md` counts the cap with `node scripts/loop-land.mjs cap`, treats a verb with an open `loop/<verb>-*` PR as not due in the critique, expand and digest gates, and says a queue verb with no `gh` ends without landing. A test pins each sentence.
- **A5** A test walks `skills/` and fails on a `git push` to `main` (command lines) or on "pushes `main`" prose outside the named allowlist, and a second case proves the matcher fires on a sample line. The six verbs' landing blocks sit in `<!-- miserere:local -->` pairs, and `docs/nexus-deviations.md` § Carried has the row.
- **A6** AGENTS.md rule 1 and `plan/bearings.md`'s D84 lines say queue-only verbs land by `review:plan-only` PR; `.github/workflows/README.md`'s ruleset paragraph stops saying the loop pushes plan-only commits to `main`. The AUDIT row is ticked by the PR that ships this. A test pins that AGENTS.md rule 1 no longer says the verbs push `main`.

## Open questions

1. Is a PR outside the cap decided by its `review:plan-only` label (default; any `loop:pr` PR that carries it), or by its branch verb being one of the seven queue verbs? `[T to confirm #1]`
2. Does `/oversight`, with T in the session, also open a PR (default: yes, like the rest), or keep pushing `main` at T's word? `[T to confirm #2]`
3. Is an open `loop/<verb>-*` PR a pass in flight that keeps that verb from running again (default: yes), or does the gate keep reading `main` only and tolerate a duplicate pass? `[T to confirm #3]`
4. With no `gh`, does a queue verb end without landing (default), or fall back to pushing `main` as today? `[T to confirm #4]`

## Chunks

Measure: 6 open · 0 closed · next A7

- [ ] **197.1** The cap leaves plan-only PRs out, and a verb can see its own PR in flight · S · closes A1, A2 · needs — · alias: QV1a
  - `scripts/loop-land.mjs` (`capState`, `land`, `inFlight`, the `cap` and `inflight` commands) and `scripts/loop-pr.test.mjs`.
  - Measure: the new cap and in-flight tests pass, and the existing cap test (five `loop:pr`, the sixth stops) still passes unchanged.
- [ ] **197.2** The queue-only verbs open a plan-only PR instead of pushing `main` · M · closes A3, A4, A5, A6 · needs 197.1 · alias: QV1b
  - The six skill files, `skills/iterate.lanes.md`, `skills/march.lanes.md`, `AGENTS.md` rule 1, `plan/bearings.md`, `docs/nexus-deviations.md`, `.github/workflows/README.md`, and the guard test in `scripts/loop-pr.test.mjs`. Check the wrapper workflows (`triage.yml`, `expand.yml`, `consolidate.yml`, `night.yml`, `iterate.yml`) carry `pull-requests: write`.
  - Records the lasting rule as a decision in the PR's decisions log, and ticks the AUDIT row.
  - Measure: `grep -rnE "git push[^\n]* (HEAD:)?main" skills/` finds only the allowlisted lines, and the guard test fails when one is put back.
