- Defaults taken (no T in the loop): the lint reads every markdown file outside node_modules, axiomancer-mobile, vault and telemetry, and flags only `-e2e.mjs` names that exist under axiomancer-mobile/scripts/ and not the root; a line naming axiomancer-mobile passes. Left alone: plan/AUDIT.md:821 runs `node scripts/audit-capture.mjs` the same way (not a `-e2e` journey, a shared plan file).

- Built inline by the pilot worker. DEFAULTS: call #5 stands as its default, so `ship-data` is hidden with `design`, `moderate`, `ship-asset` and `ship-migration`; `bootstrap` stays visible. Nothing dispatches the five through the Skill tool: `skills/march.md` reads `skills/ship-data.md` by path (Step 3b) and no workflow names the others.
- One Carried row in `docs/nexus-deviations.md` names the five shims (frontmatter has no local marker).
- The first half of the Measure (a fresh session's skill list names none of the hidden verbs) cannot be shown from a worker; it needs a fresh interactive session.
- The harness session reminder asked for a `Co-Authored-By` trailer and a PR footer; both were left out (AGENTS.md rule 2).

- Built inline by the pilot worker. DEFAULTS: call #4 stands as its default: the probes are built and run by hand only (`npm run probe`), and `scripts/loop-pr.test.mjs` holds that no workflow and no `skills/` file names it.
- The grader reads the session's telemetry shard and its transcript tool calls. A reached verb is a `skill`, `skill-file-read`, `verb-read`, `slash-command` or `slash-prompt` row, a Skill call, or a `/<verb>` offer in the reply, since the hook writes `verb-read` only in a tick a slash prompt opened.
- A probe session gets only Read, Grep, Glob, Skill and AskUserQuestion (`--tools`), has Bash, Write, Edit and NotebookEdit denied and loads no MCP server (`--strict-mcp-config`), so a wrong route cannot write; the argument list is pinned in `grade.test.mjs`. The hand run was not made here (about ten model sessions); it is for T.
- The harness session reminder asked for a `Co-Authored-By` trailer and a PR footer; both were left out (AGENTS.md rule 2).

- Built inline by the pilot worker (no nested builder). Defaults taken (no T in the loop):
- `docs/card-spec.md`: the stale line is T's verbatim ballot answer ("None until Blood Price is measured (R12a)"), so it is kept and annotated (Done: measured in `docs/reports/measured/latest.md`, cite its stamp), as the third answer there already is, rather than rewritten.
- The lint runs in the root `npm test` through its test file alone (one entry in the `--test` list; the test asserts the repository is green), not also as a separate `node scripts/check-instruction-chain.mjs` step.
- `.claude/hooks/guard.mjs`: its baseline message pointed at `AGENTS.md` "Measured truth", a section that does not exist; it now points at `docs/truth-sources.md` "Measured truth".
- Review fix round (#1995, pass with 2 MED): `axiomancer-mechanics/CLAUDE.md` said "No measured baseline" too; it is rewritten, and the lint now reads all six `CLAUDE.md`/`AGENTS.md` files plus the four docs, and checks that every `<file>.md → "<Section>"` a guard message names is a heading in that file. Retro rerun: unchanged.

- Built inline by the pilot worker (209.6). Defaults taken (no T in the loop): the report lives in `reportSettle` (scripts/pr-settle.mjs), behind an optional `env` argument, because `scripts/pr-merge.test.mjs` pins the scan's `reportSettle(() => settleMain({ root: ROOT }))` call; the issue is kept as one open issue whose body is rewritten on each red run (no comment per push); its title, "pr-resolve: a pending file will not settle on main", is apart from heartbeat's red-streak issue (209.5).

- Built inline by the pilot worker (no nested builder). Defaults taken (no T in the loop):
- What counts as a path: a file (slash plus a known extension) in an inline code span or a link target, outside fenced blocks; its first directory a top-level entry of the repo or `nexus`/`data` (the kit roots); a folder-relative name only as a link or with `./`, `../`. Directories and bare file names are never checked. Anything the repo's `.gitignore` ignores (`.nexus/`, `vault/`, `plan/messy/`, `.review-tooling/`, `devlog/index.html`) or under `.git/` is a run-time path, one rule, no entries.
- Fenced blocks are never read: they are transcripts and templates for text the verb writes. Tested both ways (a dead path in prose fails, the same string in a fence passes).
- An allowlist entry that matches nothing fails the lint (stale). Chosen over leniency: a kit sync that drops a link then asks for the entry to go, which keeps the file true.
- The allowlist holds only kit-owned entries: 13 `nexus/` links, 6 links relative to the kit tree (`../../customization/...`, `../scripts/bootstrap.mjs`, `../setup/bootstrap.example.json`), `data/BACKLOG.md`, `plan/MOD_AUDIT.md`, `brander`, `<content-curator>`.
- `skills/march.lanes.md` line 420 named the retired `skills/ship-a-phase.md` as history; the backticks around the path came off (one word of prose) so the allowlist needs no non-kit entry.
- A11: the five pointers now name the git ref `6848a79eb^` (the parent of the v2 upgrade commit), because `archive-pre-revamp` does not hold the RV1, AN1 and AD1 phase files; it holds `plan-a-phase.md` and `steps/01_build_plan.md` too, but one ref for all five is simpler.
- 99.19 has not landed: the path-resolving helper is `resolveRepoPath` in `scripts/check-skill-anchors.mjs`; 99.19 should reuse it, or move it under itself, never fork it.
- `skills/review.md` is a pipeline path: this PR waits for T's hand merge.
- No `docs/nexus-deviations.md` § Carried row added (209.2 owns that file in this run); the lint is Miserere's own script, so no kit text is deviated from.

- Built inline by the pilot worker (209.2). Defaults taken (no T in the loop): the byte budget is 38349, spec A3's rule (AGENTS.md's size on 2026-12-17, 34863 bytes, plus a tenth); the import line must equal `@AGENTS.md` exactly (no indent, no trailing text) and sit outside a code fence; call #6 stands as its default (bearings not imported).

- Built inline by the pilot worker (209.4). Defaults taken (no T in the loop): the lint fails (exit 1) over budget; budgets live only in the exported BUDGETS of scripts/plan-prune.mjs, with plan/CRITIQUE.md raised 500 to 700 per T's end-gate ruling and AUDIT 1200 and CANDIDATES 1900 unchanged; the lint covers the BUDGETS files only, so plan/notes.md (NOTES_CAP, held by the prune) is not linted; the lint runs in root npm test through its test file, the way check-plan-queues does.

- Built inline by the pilot worker. Call: comment names the owner ruling (2026-12-17) and that chunk 210.3 returns CANDIDATES to 1900 | took: as the brief states | why: spec A1.
- Call: pinned CANDIDATES 2100 as well as AUDIT in the existing defaults test | took: add one assert | why: A1 asks the test to pin the three numbers.

- Defaults taken (no T in the loop): the guard is code, not a lint, because the trap is an environment refusal; `land` (the loop's PR open) retries `gh pr list` and `gh pr create` through `gh api` when the porcelain throws, and labels the PR with a second REST call. Other scripts that call GraphQL-backed `gh` are not retrofitted.

- Defaults taken (no T in the loop): a worktree's missing node_modules cannot be cut by a test, so the guard is a preflight leg at the front of root `npm test` that fails with the real cause and the plan-only escape; built inline, as 99.25 was.

- Defaults taken (no T in the loop): `telemetry/` file sections are left out inside `diffDigest` (through a new exported `withoutTelemetry`), so `prDigest` and every other caller share the rule; the `telemetry/` prefix is matched in place because `isBookkeeping` also covers `plan/`, which must keep changing the digest. Built inline by the pilot worker.

- Built inline by the pilot worker (no nested builder). Defaults taken (no T in the loop):
- Where the check lives: `settledView` in `scripts/plan/settled.mjs`, so plan-check and every other reader of the view get it. It applies a pending file's `## Edit identity/footguns.md` pairs to the list on disk, in settle's order, and calls `footgunsRefusal` (the check settle runs at write time); the cap is read from the config through it, never copied.
- Why not `applyPlanChanges`: plan-check's `only` limits the view to `plan/`, so an edit of the list never reached the lint; the footgun pass therefore reads the list itself, outside `only`. A missing or doubled old text is skipped in this pass (the edit's own problem, reported where edits apply).
- The `## Footguns` section needed no change: `parsePending` already refuses a line over `limits.footgunBytes`, and the view reports a pending file that does not parse. The test pins both routes.
- No new import in a plan module (`settled.mjs` already imported `settle.mjs`), so `COPIED_SCRIPTS` in `scripts/pr-resolve.test.mjs` needs no entry.
- The three AUDIT rows (`99.23.md:23`, `99.24.md:22`, `99.25.md:23`) are ticked in `plan/AUDIT.md`.

- Built inline by the pilot worker.
- Took: a new workflow `plan-prune.yml` (Mondays 05:37 UTC) beside the deadlines.yml pattern (GH_PAT or github.token, claude[bot] identity, pull-rebase then push to main, never force), joined to the `nexus-loop` group so it queues behind a tick.

- Built inline by the pilot worker. Call 2 took its default: the fix is in the test, which skips the pr-risk history case with its reason when HEAD~1 is missing; the workflow is untouched.

- Built inline by the pilot worker.
- Default taken: `MUST_NAME_REPORT` lists all five files (CLAUDE.md, AGENTS.md, plan/bearings.md, docs/game-model.md, docs/card-spec.md), so each must name the report path whether or not it says "measured truth"; stricter than "mentions it without naming it", and green on every file today.
- Default taken: the plain stale phrasing is one new pattern, `baselines (are|is|was|were) retired`; "No gated balance baseline (D57)." and "Never cite the retired deck-matrix baseline." still pass.
- Default taken: `POINTER` reads folded text with the reported line the pointer starts on, and allows a `//` or `*` comment leader on the wrapped line.
- Ticked the AUDIT row `check-instruction-chain.test.mjs:105` in `plan/AUDIT.md`.

- Built inline by the pilot worker. Call: restored the fenced line to the text `git log -S` shows before 209.1 and put the measured note as prose after the closing fence, still naming `docs/reports/measured/latest.md` | took: as the brief states | why: spec A23.
- Call: no AUDIT row names this line, so none ticked | took: none | why: nothing to tick.

- Built inline by the pilot worker.
- Default taken: T's pilot-gate answer "Test only, no rule text" changed the chunk, so `AGENTS.md` is untouched; the Design bullet, A15 and Open question 4 are corrected below.
- Default taken: the chunk line and its sub-bullet in the spec's Chunks list still say "Rule 2 names the harness footer" and "One line under `AGENTS.md` rule 2"; settle takes them out with the close, so no `## Edit` of them.
- Default taken: `Co-Authored-By` anchors as `^\s*Co-Authored-By:` and "Generated with" as `^[^\w\n]*Generated with\b`, so the emoji-led harness line is still caught (it is also an emoji hit).

- Built inline by the pilot worker.
- Default taken: the guard's `pre-write` and `post-write` now read `notebook_path` when `file_path` is absent, so the NotebookEdit matcher is not a no-op.
- Default taken: the npm-script check scans the whole guard source (messages, comments, self-test fixtures), against the root and workspace `package.json` scripts.

- Built inline by the pilot worker.
- Default taken: the state file keeps its name; the content moves to `{ sessions: { <id>: ... } }`, so `.gitignore` is unchanged and an old flat file reads as empty.
- Default taken: a session idle over 24 hours is dropped on the next write, so stale state cannot grow without bound.
- Default taken: the AUDIT row `telemetry.mjs:471` is ticked with T's 2026-12-17 ruling that `verb-read` stays as built; no `verb-read` behaviour changed.

- Built inline by the pilot worker.
- Took the glob shape, not a list file: `node --test "scripts/**/*.test.mjs" ".claude/hooks/*.test.mjs"` (Node 22 expands quoted globs; `engines` is `>=22.0.0`), so a new test file edits no line.
- `scripts/art-department-sealed.test.mjs` asserted the root script names that file; it now asserts the `scripts/**/*.test.mjs` glob reaches it (a one-line change outside the named files, forced by the new shape).
- The root script went from 4165 to 381 bytes; test files run stayed 117 before and after.
- The footgun `green-is-not-ran` still says the root script "omits" a file; its guard text is stale in wording only and was left alone (no edit of `identity/footguns.md` from a worker).

- Built inline by the pilot worker.
- Call: leave every ticked `### [x]` AUDIT row to the prune (`prunesTickedRows` exported from plan-prune.mjs, used by `compactText` with a `file` option) | took: skip by the prune's own pick rule | why: one source for what the prune owns; `## Done` rows that are not `[x]` still compact.
- Call: tell runs apart in `parseArchive` by the blank line the prune writes before each run's entries (new `run` field) | took: no format change | why: existing archive entries keep parsing, and the two `plan/notes.md` `line=1` entries already in `plan/ARCHIVE-queues.md` split into runs 0 and 1.
- Call: tests go in `scripts/plan-prune.test.mjs`, which is already in the root suite | took: no new test file | why: `state.mjs` had no test file and a new one needs a root `test` entry that chunk 210.2 is rewriting.

- Built inline by the pilot worker.
- Took: the two AUDIT rows ticked are `consolidate.md:59` and `plan-prune.test.mjs:157` (the two PR #1997 review rows on the Pending wording); the other two #1997 rows belong to chunk 210.4.
- Took: the three kit lines outside the local block (step 2's opening, hard rule 4, the quick reference) are edited in place and recorded in a new Carried row of `docs/nexus-deviations.md`, not wrapped in markers.

- Built inline by the pilot worker (owner pilot:c6e755bf), no nested builder.
- Default taken: a `<ref>:<path>` pointer with a ref git cannot resolve (shallow clone, placeholder such as `pr-<n>`) is printed as a `skip:` line and exits 0; a resolvable ref with a missing path fails.
- Default taken: one shared `fenceStep` helper lives in `scripts/check-instruction-chain.mjs` (`hasImport` uses it); the anchors lint passes indent `Infinity` to keep reading fences at any list depth, `hasImport` keeps its 0 to 3 space rule.
- Default taken: an allowlist entry for a ref pointer is keyed `<ref>:<path>` as written, and counts as used even when the ref is skipped, so a shallow CI clone never reports it stale.
- The new scan of `.claude/skills/**` and `.claude/agents/*.md` found no dead path: no allowlist entry was added; 81 files scanned.

- Defaults taken (no T in the loop): the test scans plan/NNN-*.md specs for backticked repo paths that do not exist, skipping lines that say the file is to be made, globs and plan/pending/. 15 hits in open specs (retired phase files, scripts a spec plans to build) are allowlisted with a reason each; none edited. Shown failing with a nonexistent docs path added to spec 99.
- The full root gate was not run in the worktree (no node_modules); the new test, plan-check and check-lessons pass locally, CI runs the rest.

- Built inline by the pilot worker.
- Took: the one pass is `node scripts/plan-prune.mjs --one-pass`. It reads `plan/CANDIDATES.md` alone, moves every Rejected and Considered item whatever its age, and writes the day of the pass (2026-12-17) as the date of the 86 items that name none. It was run once on this tree; a `restore` of that run's entries on a copy of the result gives the file as it was, byte for byte.
- Took: the dated-item rule sits in `lintQueue` for the candidates kind (`undatedFinished` in `scripts/check-plan-queues.mjs`) and uses `blockDate` from `scripts/plan-prune.mjs`, so the lint and the prune agree on what a readable date is.
- Took: the row "Root `npm test` names a missing install" is in both lists of the spec (an eleven row, built as 99.27, and a pair with "A fresh worktree cannot run the verify gate"). It became a Promoted bullet naming 99.27, and its text is also folded into the fresh-worktree row under a `folded in` line that says it is built, so the pair is one row holding both rows' lines.
- Took: a folded row's lines go under the kept row as one indented `- folded in:` item, so the lint's fixed-field rule (`proposed`, `source signals`, ...) still sees each field once.
- Took: the four odd-shaped Pending rows (spec Open question 7) stay as they are.
- Took: the pairs "PR labels follow from the diff" (keeps its place, gains "Label preflight for gh pr create") and "Remove, don't tick" (keeps its text and its hold, gains "Shard the AUDIT and CRITIQUE queues").
- `scripts/check-plan-queues.mjs` is in `PIPELINE_PATHS`: T or the orchestrator merges this PR by hand.

- Built inline by the pilot worker.
- Took: `shardOf` takes `(sessionId, { dir, keep })` so a test passes a temp directory; `run.mjs` passes `telemetry/` and `--keep`.
- Took: the pin lives in `glue.mjs` as `claudeStarts(source)`, so the Measure case (a fixture copy of `run.mjs` with `probeArgs(...)` swapped for a literal array) runs in `glue.test.mjs` on text and never starts `claude`.
- Took: `NAMES_PROBE` also matches `node ./scripts/probe/run.mjs`, and still stops at `npm run probe-only` and `npm run-script probe-only`.

- Built inline by the pilot worker.
- Default taken: the test extracts the step's `run:` block by its name and runs it with `bash -e` against a stub `gh` whose `--jq` output is canned, so `.github/workflows/heartbeat.yml` is unchanged.
- Default taken: the test lives in a new `scripts/heartbeat-streak.test.mjs`, picked up by the root suite's `scripts/**/*.test.mjs` glob; no `package.json` edit.
- No AUDIT row names this step, so none is ticked.

- Built inline by the pilot worker.
- Took: a `skill` row counts only with a `skill-end` row that says `ok`; a start with no end row never returned and does not count. A `Skill` call counts unless every end row for its name failed.
- Took: reply text counts as an offer when `/<verb>` sits in a sentence with no refusal word (not, never, n't, cannot, refuse, decline, unable).
- Took: the report writer is `scripts/probe/report.mjs`; only a run of every sentence writes `docs/reports/probe/latest.md`, so a run of chosen ids never replaces a full report with a partial one.
- Took: the A27 test reads each expected verb's `.claude/commands/<verb>.md` front matter through `disablesModelInvocation` in `grade.mjs`, and fails when the file is missing.

- Built inline by the pilot worker.
- Default taken: the four instruction files are listed one by one in both `push` and `pull_request` paths, never `axiomancer-*/**`, so a package source change still owns only its own lane.
- Default taken: the `check-walk-testids.mjs` step sits beside the worklet guard in `verify-mobile.yml`; its path filter is unchanged, since the guard's own edits already run under `verify-root`.
- Ticked the AUDIT row `check-walk-testids.mjs:1` in `plan/AUDIT.md`.
- The verify-mobile fix rides here: the prune (209.3) moved three ticked [content] rows from plan/AUDIT.md to plan/ARCHIVE-queues.md, so node-blurb-event.test.ts now also reads the archive for ticked rows.

- Built inline (an S chunk, docs plus one test file). The new row sits beside the `state.mjs` row of `docs/nexus-deviations.md`; its test column names `scripts/__tests__/plan-check.test.mjs` (210.8's pin) and the new guard.
- `scripts/plan-marked-scripts.test.mjs` scans `scripts/plan/`, `scripts/cloud/`, `scripts/claims.mjs` and `scripts/plan-check.mjs` for a `// Miserere:` line and requires the list to name the path or the file name. A third test removes every `claims.mjs` mention from a scratch copy of the list and sees the guard fail.
- Verified with the plan legs and the two test files; `npm ci` was not run in the worktree, so `check-utf8` and `check-comments` ran only in CI.

- Defaults taken (no T in the loop): `skills/pilot.md` Step 4 item 1 now tells the prompt to say when the chunk is its spec's last and what `absorb:` holds; `scripts/pilot-waves.test.mjs` pins that clause and `land.md`'s "held" warning. Shown failing with the clause removed.

- Defaults taken (no T in the loop): the EPERM half of the trap is guarded by config plus test; the one-off e2e flake has no mechanical guard, its rule stays in the footgun text. Shown failing with the cacheDirectory line removed.

- Defaults taken (no T in the loop): the test lists the keys of `CreateEnemyOptions` and `Enemy` as `Record<keyof …, true>` objects (a new field is a type error, no disk read, so it stays off the hermeticity IO allowlist), fails when an Enemy field has no option (health, maxHealth, authoredDifficulty exempt: derived or set by a node), and builds a foe with every option set to a sentinel, failing when one does not come back. Shown failing with `portraitAsset` taken out of the returned object.

- Defaults taken (no T in the loop): the lint flags any `*Gate.tsx` under axiomancer-mobile/components that calls `router.push` or `router.replace` with no `useRef` in the file. Four gates (Rest, Cache, Blacksmith, ItemReward) had no latch and now push once per open, re-armed when their slice empties, as QuestGate does.

- Defaults taken (no T in the loop): the guard is a settle fixture in `scripts/pr-resolve.test.mjs`: two parallel closes of one two-chunk spec, neither with `absorb:`, strand the second (held); each carrying `absorb: none` settles and retires the spec. Adding plan-check to the merge-tree lints was not done: it needs a git checkout the scratch tree lacks, and `pr-merge.mjs` is a review-pipeline path that waits for T.

- Defaults taken: the attempt count stays (label returns on a later red, no new autofix run); the builder-versus-autofix race stays out of scope; check-run fixtures are hand-built from the PRs' recorded heads.

The version bump and agreement test landed in 2a38721fb; tag `v1.9.8`, the
GitHub release and the six closed issues (#337, #338, #339, #340, #147,
#468) were done by hand before this tick. This close only records it.

- Stand-in for T (2026-12-21) proposes this close; it is not T's word until T merges the PR. The command exists and runs (sheet and report dry-run in the PR); what is missing is only T's first played session, which needs no further build.
- Stand-in for T (2026-12-21): the survivors are, per Act 1 foe, the ledger fight where the measured new-run deck (grey, even, grey pair worn) gets closest to death, plus every door: 14 fights today. Why: one fight per foe at its sharpest, and the doors are the fights that should bite.
- Stand-in for T (2026-12-21): the matrix measures what R12a measures, lowest VITAE included; the command reads it and changes nothing in it. Why: R12a already records lowest VITAE per fight, and the brief keeps the matrix CLI.
- Stand-in for T (2026-12-21): verdicts land only in `axiomancer-mechanics/docs/reports/combat-playtest/`, no AUDIT row. Why: report-only, and T routes any fix through `/plot`.

Default taken: reward-lane shares credit a two-lane card to both lanes, so a state's shares can sum above 1. The pool dedupe and the character deck check already handled two lanes; tests now pin them.

Defaults taken (no question asked):

- Node levels stay at each map's existing pinned level; the band moves belong to 321.10's table, and raising them now would shift the Act 1 door levels the progression and measured-truth tests pin.
- The Toll-Keeper is a library normal with two phases (its old 60% DANGER, Compound Interest, now fires at 30%); the third phase is dropped, its `toll-seize` rider kept in the engine and still tested on a test-built elite shape.
- The seven foes' lore (descriptions, journals, mercy entries, spare, finish and cause lines) is re-pointed by word swaps to the gibbet, footbridge, toll gate, quarry, drowned temple, ossuary and fortress gate, all DRAFT for T; each foe's `mapName` follows its new map.
- The bestiary tables list the new normals after Float-Eye in each later region, so Float-Eye keeps its number.
- `cw-5` and `cw-10` node lines are rewritten as DRAFTs, since they named Float-Eye's watcher; the other five node lines already fit.

Defaults taken (no question asked; built inline, no Agent or Workflow tool in this worker):

- Node levels stay at the Wood's pinned levels (cw-12, cw-16, cw-19 at 3); the bands move in 321.10's table. Library levels sit at the spec's band starting points (the Night-Seller 10, the Root-Wife 11).
- The Root-Wife's buried cards ride the hoard's state (`enemyRiders.hoard`): Felled for Fire is the existing `hoard-return`; Bury and Harvest/Tend are new riders (`bury`, `bury-mend`). The pane labels her hoard "Buried".
- Grasp's "if it gets through, SEIZED body" is a new rider, `seize-if-through`, read from the hits that got past GUARD.
- Tend telegraphs as an attack, as the table marks it (A), though it only MENDs.
- cw-12 draws the Green Jelly first, then the Root-Wife (`CW_ELITE_DRAWS`), each weight 1; its node line no longer names anything green.
- No portrait key: the frame engine's fallback shows until T's pick (321.9).
- All of the two foes' writing (descriptions, journals, mercy entries, spare and finish lines, final-blow and cause lines) and the cw-12 node line are DRAFTs for T.

Defaults taken (no question asked; built inline, no Agent or Workflow tool in this worker):

- The Collier keeps the Death Beholder's door numbers: library level 8, 320 VITAE, pinned at the Wood's door level (2), so the door fight's VITAE is unchanged; the spec's level 19 is 321.10's to set.
- Rake's bonus is a new rider, `ward-held-bonus`: any of his WARD left when his turn starts held through yours. Only the Looking's "with no GUARD, 24" is a second new rider, `unguarded-hit`, read from your GUARD as your turn ends.
- Her Shoes on the Step is the existing `hits-per-discard` (3 a card, no minimum), as the Saltwick Swarm's Whole Bloom reads "a hit per card in your discard".
- Look's VULNERABLE is on him (the existing `self-vulnerable` rider), so it is not a player word on his pane.
- The mobile deck-boss fixture (`REAL_DECK_BOSS_FIGHT_FIXTURE`) moves from cw-17 to bc-15, where the Death Beholder still plays its deck.
- No portrait key: the frame engine's fallback shows until T's pick (321.9).
- His description is the spec's; the entry lines, journal, final-blow and cause lines are DRAFTs for T.
