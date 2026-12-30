// The review pipeline's shared policy: which PRs are plans, which labels hold,
// which files are the pipeline itself, whose verdicts count. `pr-merge.mjs`
// and `pr-review.mjs` both read it; neither imports the other for it. They
// used to: `pr-review.mjs fix-wanted` dynamically imported `pr-merge.mjs`,
// which statically imports `pr-review.mjs`, and under the CLI's top-level
// `await main()` that cycle never settled (Node exit 13 on PR #679's
// `fix-wanted` job, which made GitHub call every PR UNSTABLE).

/**
 * Labels that mark a PR as a plan: never reviewed on `pull_request`, never
 * merged by the job, T merges it. Only `plot` since D101 (T, 2026-10-23):
 * a `review:plan-only` PR (a critique pass, a lesson, a decision record) is
 * reviewed and merged like any other PR.
 */
export const PLAN_LABELS = Object.freeze(['plot'])

/** A title that names a plan PR: `plot:` or `plot(...)` only (D101). */
export const PLAN_TITLE = /^plot\s*[:(]/i

/**
 * Labels that hold a PR for T or the loop. `review:rules-change` (D119, NX1a):
 * the PR is reviewed, but only T merges a change to the game's rules.
 * `content` (T, 2026-11-08): the PR is reviewed, but T approves all generated
 * game writing by merging it. On an issue the same label is a triage category
 * and holds nothing; this list is only read for PRs.
 */
export const HOLD_LABELS = Object.freeze(['review:needs-T', 'loop:pr-stuck', 'eval:seed', 'no-auto-merge', 'review:rules-change', 'content'])

/**
 * Files that carry game writing (T, 2026-11-08): a PR changing one waits for
 * T's merge whether or not anyone remembered the `content` label. Every
 * `CONTENT_SURFACES` file in `check-prose.mjs` must match one of these
 * (`pr-merge.test.mjs`), so a newly linted surface cannot slip the hold.
 */
export const CONTENT_PATHS = Object.freeze([
  /^axiomancer-mechanics\/content\/story\//,
  /^axiomancer-mechanics\/docs\/narrative\//,
  /^docs\/card-voice\.md$/,
  /^axiomancer-mechanics\/src\/World\/MapEvents\/(content|arrival-lines)\.ts$/,
  /^axiomancer-mechanics\/src\/World\/Labyrinth\/content\//,
  /^axiomancer-mechanics\/src\/World\/(Hazard\/hazard|RestChoice\/restchoice|Blacksmith\/blacksmith)\.content\.ts$/,
  /^axiomancer-mechanics\/src\/World\/(quest\.library|breakwater-chapter\.questline|chapter1-content|chapter-story|starting-world)\.ts$/,
  /^axiomancer-mechanics\/src\/World\/Continents\/[^/]+\/(?!.*(-puzzles|\.test\.))[^/]+\.ts$/,
  /^axiomancer-mechanics\/src\/Enemy\/enemy\.library\.ts$/,
  /^axiomancer-mechanics\/src\/Story\/story-beats\.ts$/,
  /^axiomancer-mechanics\/src\/Cards\/(cards\.library\.ts|library\/[^/]+\.cards\.ts)$/,
  /^axiomancer-mobile\/state\/presenters\/[^/]+\.copy\.ts$/,
  /^axiomancer-mobile\/components\/combat\/encounter\/[^/]+\.copy\.ts$/,
  /^axiomancer-mobile\/state\/exploration-maps\/[^/]+\.layout\.ts$/,
])

/** Whether this repo path carries game writing. */
export const isContentPath = (file) => CONTENT_PATHS.some((re) => re.test(file))

/**
 * The weekly nexus sync PR (phase NX1h): only T merges it. `nexus-sync.yml` labels it; the
 * head branch the CLI pushes (`nexus/upgrade-<version>`) and the title it writes (`plan: sync
 * to nexus <version>`) hold it too, so a PR the label has not reached yet is held all the same.
 */
export const SYNC_LABEL = 'nexus-sync'
export const SYNC_HEAD = /^nexus\/upgrade-/
export const SYNC_TITLE = /^plan: sync to nexus\b/i

/**
 * Files that are the review pipeline itself. A PR that changes them is
 * reviewed by main's copy but, once merged, becomes the new rule, so it
 * never merges itself: T merges it (T, 2026-10-20).
 */
export const PIPELINE_PATHS = Object.freeze([
  '.github/workflows/pr-review.yml', '.github/workflows/_claude-skill.yml', '.github/workflows/pr-autofix.yml', '.github/workflows/pr-resolve.yml',
  'scripts/pr-merge.mjs', 'scripts/pr-review.mjs', 'scripts/pr-partition.mjs', 'scripts/pr-risk.mjs', 'scripts/pr-gate.mjs', 'scripts/pr-acceptance.mjs', 'scripts/pr-retro.mjs', 'scripts/plan/retro-local.mjs', 'scripts/pr-resolve.mjs',
  'scripts/pr-policy.mjs', 'scripts/pr-settle.mjs', 'scripts/pr-files.mjs', 'scripts/pr-autofix-gate.mjs', 'scripts/pr-unstick.mjs',
  // writes main from pr-resolve's scan, like the settle
  'scripts/pr-file-meds.mjs',
  // pr-file-meds imports and trusts both: its lint and its verdict regex decide what it writes to main
  'scripts/check-plan-queues.mjs', 'scripts/eval/ledger-lib.mjs',
  // pr-resolve imports it, and pr-merge imports pr-resolve: the merge job runs it.
  'scripts/audit-merge.mjs', 'scripts/merge-losses.mjs',
  'skills/review.md', 'skills/review-fix.md', 'skills/fix-ci.md',
])

/**
 * Accounts whose verdict comments the job trusts: the repository owner
 * (the reviewer posts with GH_PAT, T's token) and the Actions identities
 * it falls back to. The repo is public, so any other account can post the
 * exact markers; those are never read. Override with TRUSTED_VERDICT_AUTHORS
 * (comma-separated) when the token changes hands.
 */
export const TRUSTED_AUTHORS = Object.freeze(['no-trbl-2-u', 'claude[bot]', 'github-actions[bot]'])

/** The marker the job's own comment carries, so the pass reason and the ledger can count its merges. */
export const AUTO_MARKER = '<!-- pr-merge:auto -->'

/**
 * GitHub merge states the job merges from. `CLEAN` is every check green;
 * `UNSTABLE` is a non-required check red or cancelled (a path-filtered
 * `verify-*` that was superseded, or this workflow's own later job). The
 * ruleset requires only `verify-gate`, which `mergeWanted` checks on the
 * head itself, and `gh pr merge --auto` leaves GitHub the last word.
 */
export const MERGEABLE_STATES = Object.freeze(['CLEAN', 'UNSTABLE'])
