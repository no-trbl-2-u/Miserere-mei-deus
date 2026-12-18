Defaults taken: cruelty stops rotate 1 to 5 across the slots, each slot's b draft at the next stop; no foe is named in a line; the mock is the cutscene vellum card (T, 2026-12-05); 18 slots, not 19, because one drawn node is a placeholder and gets no card (A24).

Defaults taken: Rulebook voice read as plain rules words with FORCE, ESCAPE and CONFIRM spelled as in the game; the clock rule sits on the board line (B-1); the card lines stay under 48 characters and the board line under 60; the ballot draws its own small mock instead of the shell's card face. Open facts for T are in the ledger's "Unsure, for T" list (the safe route's single meter, die colours, unpowered cards).
For HR1d (from #1830's review): check the board's rules line on a short 375 px viewport with two wrapped rows of staged cards, so the foot hints stay clear of the hand dock; give `mountStakes` in `test-utils/lookGate.tsx` the card's `rulesLines`; pin the rendered copy, not only the testIDs.

Defaults taken: the three-line block shows on every Breakwater puzzle's stakes card (open question #1's default); slots `RULES_CARD_1..3` and `RULES_BOARD_1` live in `state/presenters/hazard-rules.copy.ts`; the board's existing resolve hint stays, the rules line sits under it; the five later hazards get no block.

Run in a signed-in session (30 Sonnet calls; the cloud runner's nested `claude -p` was not logged in). Held-out agreement stayed 33.3% (2 of 6); all-pairs order-inconsistent fell from 11 to 3. The verdict stays "not measurable": the split holds 6 held-out pairs and the floor wants at least 20, so no judge can pass it until T's ballots yield more held-out pairs.

Retro: clean. Edited with CRLF preserved (two test files are CRLF).

Default: the line comes from `enemy.mercyLines.finish` whenever the foe fell, not from `mercyLineFor`, so a foe that dies without the mercy check keeps its line.

Run in a signed-in session: 99 Sonnet calls (33 slots x 3 cyclic orders, cap 100; blood-price 9, elementalist 8, defender 8, merciful 8), four worked examples from training-side families only. Before (one order, no examples, 100 slots): 46.0% agreement (46 of 100), chance 33.7%, position B share 50.0%. After (all three picks must name T's keep): 30.3% (10 of 33) against 4.5% chance for all three; per-pick agreement 41.4% against 34.3% chance; position share even (A 32.3%, B 32.3%, C 35.4%); 10 of 33 slots changed a pick with the order. Per family after: blood-price 11.1%, elementalist 37.5%, defender 37.5%, merciful 37.5%. The verdict stays "not measurable": 30.3% is under the 50% floor. The two runs judge different slot subsets and the all-three rule is stricter, so the drop is not a like-for-like fall; the position bias is gone and the all-three rate is well above its chance.

Defaults taken under the loop: T-to-confirm #3 (a scened node's arrival line is that scene's last panel) and #4 (the card plays once per run per node, via seenScenes). An elite's road line shares the card's panel after a newline. The 390 px screenshots were not produced in the cloud tick.

Defaults taken under a loop: open question 2 took its default (one `unnamed` column for a stored sim run with no policy, `solver` no longer read).

Defaults taken under the loop: the refresh covers only verify-root, verify-gate and judge (open question 1: pr-autofix keeps the other verify-*); "once per main head" is read as "head does not yet contain origin/main"; `scan --dry-run` added. The scan's real GitHub path ran only through stubs on recorded API shapes, not live. "Main is green" is read as the conclusion of the latest completed `verify-root` run on `main` (workflow runs API), one answer for every refresh check: a push to `main` starts the scan while `verify-root` is still running, and `verify-gate` and `judge` run on pull requests only, so `main`'s own head never carries them. The refresh merges in the isolated worktree `update` uses, so a PR branch's own scripts never run with the token.

- 201 defaults taken under the loop: both open questions took the spec's default (no NPC is staged, so `dialogue` reads not played; the Labyrinth stays sealed per D54, so `labyrinth` reads not played). The flag is also set on engine areas (a played route couples to them) so every feature carries the same keys; the Played column shows it for areas too. `route:item-reward` is opened by the `quest` kind (a quest pays a relic) and `route:chapter-complete` by `travel` (the Breakwater crossing); `route:blacksmith` is the `village` kind plus the Anvil counter.

- 201 defaults taken under the loop: the report prints the map's reason after "no play path"; a map with no `played` flag keeps the old plain wording.

The guard is `axiomancer-mobile/state/__tests__/a11y-unlabelled.test.ts` with its record `a11y-unlabelled.counts.json`. It demands a role and a label together on a pressable, so it counts 41 pressable gaps (not the spec's 36, which counted tags with neither prop) and 28 image gaps over `app/` and `components/`. After this chunk the record reads 30 pressables and 28 images.

Defaults taken: open question 1 (no screen-change focus chunk) and open question 2 (the guard counts presence only, labels stay free text). Combat labels are strings in `combat-encounter.engine.ts` (`COMBAT_DISMISS_A11Y`, `dismissA11y`); a scrim with no button inside reads the words it covers, then "Dismiss"; the card detail and pilgrim sheet scrims, which hold a close button, step out of the tab order (`accessible={false}`) so the sheet's words and its close stay reachable. `InkCurtain.tsx` (a combat file the spec's table missed) was named here too.

202.2: the labyrinth's 13 pressable gaps are gone and the guard's record fell by 13 (30 to 17). Labels reuse `LABYRINTH_COPY` and the VM's own strings; a chip reads `disabled` once laid, the accordion strip reads `expanded`, an unaffordable hint reads `disabled`. The room's POI and door pressables already carried a label and gained the button role.

202.3: the guard's record has no `pressables` left (17 to 0). Besides the spec's files it also named `menu/FeedbackSheet.tsx` and `settings/RulesGlossarySheet.tsx` (a backdrop each, labelled but with no role) and made `KitPressable` take a required `accessibilityLabel`. The shared scrim wording moved to `state/presenters/a11y-labels.ts` (`dismissA11y`, `DISMISS_A11Y`); a scrim whose sheet holds its own buttons (item and equipment modals, the hazard ledger tap) is `accessible={false}`, a scrim with none (the hazard flash and card detail, the tooltip) reads what it covers and then says how to leave.

202.4: the 28 image gaps are gone and the guard's record is `{}`. Only the deck's open card art is meaningful and reads the card's own `a11yLabel` (role `image`); the other 27 are decorative or sit in a group that already names them, and carry `accessible={false}` and `importantForAccessibility="no"` (plus `accessibilityElementsHidden` where a labelled button, tile or wrapper holds the image). A follow-up, not a chunk: drop the record and assert zero. Render-side twin: `test-utils/unnamedImages.ts`.

- Default taken: Open question 1 (drop the hatch and hills or keep them): dropped.

Defaults taken under the loop: the new test finds its scene-less fight node as the first `BREAKWATER_ENCOUNTER_NODES` entry with no scene, and restores the arrival card source with `arrivalCardPanel`.

- Defaults taken: held-out family defender; at most 6 train and 6 held-out slots; below the judge floor the round makes zero model calls.
- The real-model path is covered with a fake model only; the card judge sits at 30.3% against the 50% floor, so no drafts exist yet.

- 204.2's close already settled both open questions on main, so this close no longer edits question 1 and only extends question 2.
- Seeding counts a foe whose journal entry is unlocked as spared once and not also felled (a spare writes both old records); a slug only in defeatedEnemies is felled once.
- Foes placed by the three later maps (Float-Eye, Green Jelly, Death Beholder) are listed, because the maps place them.

Defaults taken (no one to ask under the pilot):

- Felled and spared marks are drawn as small SVG glyphs (a closed fist, an open hand) in `components/foes/FoeGlyph.tsx`, with a lock and a star beside them: the icon registry has no hand, lock or star, and the research asks for no new kit art.
- Screen copy lives in `state/presenters/foes.engine.ts` (view-model fields), not in a `*.copy.ts`, so the PR is not a content PR.
- Region swipe is a touch-start/touch-end threshold (`swipeRegionIndex`), not a horizontal pager, so the grid keeps one vertical scroll.
- A region's tab star needs every foe beaten and, where a foe has a `mercyEntry`, spared; until 204.3 lands no foe has one, so beaten alone finishes a region.
- `/foes` is registered in the route table and the linking config; tile taps push `/foes/<slug>`, which 204.5 must add to both.

- Staged `plan/ballots/tuning/card-guidance-2026-12-09.md`: eight guidance lines (variety first), each citing ledger slots or family notes, plus a "Not drafted" list. `docs/lane-creator-drafting.md` is untouched; T rules in 191.5.
- Default: the twelve "No max" notes are listed under Not drafted, not as a line, since "No caps" in `docs/lane-creator.md` is already a standing rule.
- Spec 191 #3 (liked box on card ballots only) is left for 191.8 to record, since it edits the same spec lines.

Defaults taken (no one to ask under the pilot):

- The slot line is built by a pure `BallotKit.cardVerdictLine` in `ballot-kit.js` (the shell calls it), not inline in the shell, so the line with and without each segment is unit-tested; the spec named the shell and its test, the kit file is the one extra source file touched.
- The kit's draft (device autosave) also stores `liked` and `reasons`, only when non-empty, so a reload keeps the second box; an online row restores neither (the Worker row has no such field) and leaves the ticks as they are.
- The box is on when the page sets `const LIKED_BOX = true;`; the shell sets it true and a page copied from it keeps it.
- A card cannot be both kept and liked: ticking one clears the other; a liked id that is also kept is dropped from the line.
- A reason counts only beside a keep; on a CUT slot a liked mark still prints (`P-01: CUT slot | liked: P-01b`).
- `card-data.mjs` fails a line whose liked id is not a candidate of the slot or is also the keep.

Defaults taken (no one to ask under the pilot):

- The A/B key format was unspecified; 191.9 fixes it (README "The reserve"): `## A/B key <ballot-id>` and `## A/B verdicts <ballot-id>` in the family's ledger, read strictly (the key accounts for every id on its page). 191.11 writes the key and 191.12 the verdicts in that shape.
- A liked card is reserved whether it was new or original on an A/B ballot; only a kept card the key calls new is reserved as a kept draft.
- Carried PR #1914 MEDs fixed here: `rowToDraft` now carries `liked` and `reasons` read from the row's `verdictText` (the Worker keeps no column for them), drops a liked id that is also kept, and leaves the box alone only for a row with no text; `apply` also refuses a kept+liked pair from a device draft. New behavioural tests drive the shell's exclusivity handler and `slotLine`, and the kit's `mount()` collect, restore and online-row replace, on a fake DOM in `scripts/ballot-kit.test.mjs` (the 191.8 note that an online row restores neither is now untrue).
- `card-data.mjs` exports `readCardPage`, `section` and `fences` so the reserve reads an A/B page the way it reads a family page.
- Narrator ballots keep no liked box (T, 2026-12-09, 191 #3); the Design line's open tag is settled by the Edit above.

Defaults taken (no one to ask under the pilot):

- "Where it was met" reads "Found at Quay end, Harbour light pier and Fishing hamlet." (all of a foe's nodes, map order) rather than the research's "Met on <place>", because a foe is placed at several nodes; the three placeholder foes read their region's name. No node data is stored in the codex.
- The arena plate is the region's default plate (`arenaBackdropFor`) with the portrait on it and no backing matte; an unmet foe shows the silhouette on the plate, as the research sketch has it.
- A foe whose story is not yet written shows `Not yet told.` with no condition once beaten (until 204.3's prose lands, no foe has a story or mercy story, so no mercy block is drawn).
- The tile route gained `?region=<id>`; stepping uses `router.replace`.
- Carried from the 204.4 review: the pager no longer writes a stale region on a tap (a test holds a stale touch handler across a tab press), the finished-region star has a screen test, glyph inks and the silhouette tint are asserted, the memoir totals line is left-aligned with its strip, and `/foes` and `/foes/<slug>` are in the visual smoke routes with baselines.
- The spec's two open questions were settled by T on 2026-12-09 and 204.1's close records them, so this close edits no spec text.

- Default taken (spec open question 4, still open for T): STORY is the journal tab's first row, above the chronicle.
- Default taken: the page draws the NEW mark on beats unread when it opened, for that visit only, and marks every told beat read on open (`MARK_STORY_READ`).
- Chapter headings read `ACT n · CHAPTER m · NAME` from a small name table in `story.engine.ts` (only 1-1, THE BREAKWATER, today); a later chapter's beats add its name there.
- New route `/story` is registered in the router, the stack layout, the feature-map seams and the visual smoke routes (baselines `story.png`, `memoir.png`).

- Removed from `enemy.library.ts`: Green Jelly's journal and final lines; the Death Beholder's stage lines, final lines and journal. Descriptions, moves, numbers, mercy lines, cause lines, the Jelly's spare flag and the Beholder's stage names and numbers stay. SC-10 to SC-14 are marked fixed in `plan/ballots/story-consistency.md` in the same commit.
- A stage's `text` is now optional (`EnemyStage`), so the Beholder's three stages carry a name and numbers and no line; the log shows the banner alone for such a stage.
- Not in the spec's list, so kept: the two foes' `causeLines` (the Beholder's still speak of "his chapel"), and the Beholder's stage names ("EVERY DOOR HE REMEMBERS", "THE HINGES TURN INWARD", "WHAT SHUTS, STAYS SHUT"). Both are for T or the 134.5 sessions.
- Green Jelly no longer has a codex entry, so a Spare of it unlocks none and an old save's `codex-green-jelly` seeds no `spared` tally (it reads as felled). Tests that used the Jelly to pin the generic Spare-unlock path now use the Quay Crab, or a Jelly given a test entry.
- "Face Broker" and "Hinge-Priest" now appear only in `plan/` (the consistency list, spec 177) and `plan/labyrinth/DESIGN.md`.

Defaults taken: the far-bank scene's second panel would pass the 80-word panel cap with Ann's sentence, so it is split in two (S-22 now has 4 panels, ledger and test updated). SC-07, SC-08 and SC-09 had Old strings that stay in source by design (shared `ANVIL_LINE`, the place name, the turn-in), so their Old was re-pointed at text that is gone; the labyrinth row SC-15 stays open.

Defaults taken: open question 1 resolved as the Design says (refuse, exit 64; never append). `loop-land.mjs` imports `decideRetro` and `closesChunk` from `pr-retro.mjs`, reads the branch's files with `git diff origin/<base>...HEAD`, and checks before any push. `/iterate`, `/critique` and `/digest` now say the `Retro:` line is required.

- Measure differs from the spec: `--since 2026-12-06 --ref 8501fe94` reports 33 closes (17 clean, 3 footgun, 13 with no line), not 22 (13/3/6). The report is a faithful git count of the 33 pending files added in the window (by `git log --full-history`); the spec's 22 looks like an estimate. The footgun count matches.
- Defaults taken: the shallow check compares the oldest root commit's date with `--since`; the PR window is by merge date; owner/repo come from `gh`'s `{owner}/{repo}` placeholders. `fetchPrs` and its skip note are untested (no `gh` in tests).

Village and quest payload descriptions (and the quest locked line) are required types; `node-lines.test.ts` walks every registered pool. `VILLAGE_HOST_LINE`, `QUEST_GIVER_FALLBACK`, `QUEST_LOCKED_LINE` and the two unread shop lines are gone. The `[content]` ratchet in `content-placeholders.counts.json` was lowered with them (the first PR, #1898, failed CI on an npm ELOOP install error as well). Left alone: `DEFAULT_BODY_BY_KIND` in `event-assets.ts` (untagged generic body) and the NPC lines.

Defaults taken: `RETRO_ALL_FROM` is 2026-12-16 (the day after this PR opens), set beside `RETRO_FROM` in `scripts/plan/retro-local.mjs`; `decideRetro` drops the label test from that day, and the failure message names the line to add and the `rerun-failed-jobs` re-run. `loop-land.mjs`'s `retroCheck` reads no labels itself (it calls `decideRetro`), so it needed no change. `--dry-run` now reads every merged PR and judges it as opened on the new date. Built while 207.2 (PR #1956) was still open, as `order.mjs` picked it; the new date follows both PRs' opening days.

- Defaults taken (no T in the loop): the Retro note's steps still name the lessons list and `lesson:<slug>`; 207.6 and 207.7 retire them. `skills/next/land.md` was 147 lines before this chunk and is 146 now, over its 120 budget; not touched here.
- `scripts/retro-text.test.mjs` holds A2's four rules and is in the root `npm test`; `loop-pr.test.mjs` had six assertions pinned to the old wording, updated.

Defaults taken: a fix round is a PR commit whose subject starts `fix(ci)` or `fix(review)` (pinned in `retro-report.test.mjs` against what `/fix-ci` and `/review-fix` write); `fix(ci)` pushed straight to main has no PR and is not seen. `fix-ci.md` step 8 (red main) is left alone; the new step 6 of §3.5 covers `--branch`. The report's PR lookup is injected for tests, uses `gh api` in the real path and prints `not measured` without `gh`. `skills/next.md` is 204 lines (201 at base, kit text over the 200 budget; nothing enforces it). `loop-pr.test.mjs` still pins a sentence in the `skills/march.lanes.md` Retro note about review-fix's commit-body line; 207.2's rewrite of that note should update the assertion.

Defaults taken: the read line is wrapped in `miserere:local` markers in the eight kit-text files and left bare in our own `fix-ci`, `review-fix` and `pilot`; one KEEP row in `docs/nexus-deviations.md`; `scripts/retro-memory-read.test.mjs` is in the root `npm test` list. `skills/next.md` was already 201 lines, so the line went on the end of Step 0 item 5. The reflexes header still carries the old "every skill's Step 0" wording; 207.2 owns it. The sandbox has no `typescript`, so `feature-map` and `check-comments` tests were not run here; plan-check and the touched tests passed.

- Defaults taken (no T in the loop): the ratchet test already fails on this trap, so the chunk adds no code; it names that test as the guard, after running it with `state/actions.ts` raised from 1 to 2 in the record (red, "2 -> 1") and restored (green).

- Defaults taken (no T in the loop): the date constant is `2026-12-17`, the day after this pull request opens; a close or body dated before it is read by the old rule, so an open pull request is never stranded. `retroError(value, day)` takes the day and defaults to the retired rule. `scripts/plan/retro-report.mjs` is untouched: it already counts any `lesson:` token on an old close, so 207.4's edits to it merge clean.
- `--body-file` checks a body against today's date (`PR_RETRO_TODAY` overrides it, for a test) and looks for the branch's pending files by `git diff origin/main...HEAD` and untracked files.
- `skills/march.lanes.md` still named the lessons file in its older notes (the lanes' "Notes" on the plan-only commit) when 207.6 closed; 207.7 moved the rows into `identity/footguns.md` and retired the file.

- T's pilot-gate answers: open question 1 took the Or, so the 16 open rows seen twice or more arrive open and settle plots an `automate <slug>` chunk for each (spec 99, Asap lane); duplicates are merged into a named line and a row whose trap is gone is dropped by name. Open question 2: a rule enters `plan/reflexes.md` only at `/oversight`, with T. A row whose named hook, test or lint is on main moved as guarded; `fixed-date-wall-clock` (its `CLAIMS_NOW` pin is gone) and `sentry-esm-in-jest` (its guard is a setup stub, not a test) moved as watch.
- The close says `retro: footgun`, not `clean`: it carries `## Footguns` lines, and `plan-check` refuses `clean` beside them.
- `parallel-journey-lists` (last 2026-08-19) and `verify-gap-claims` (last 2026-09-25) are cited by skills and will leave Watch by settle's 120-day rule (on a settle from 2026-12-18 and 2027-01-23); git keeps them.
- `docs/reports/eval/ledger.json` still names the old file path in past pull requests' file lists: a record of what those PRs touched, left as written.

- Defaults taken (no T in the loop): each paragraph matches the cruelty of its foe's approved description (stops 1 to 5, as the description sits) instead of asking How cruel; the Saint Beneath's story keeps its id `codex-saint-beneath` (J-01 and its tests name it) where the others are `journal-<slug>`; mercy stories are third person, past tense, with no reported speech in quotes, as a journal.
- The spec's two open questions were settled by T on 2026-12-09 (descriptions stay; only placed foes are listed); 204.1's close records them, so this close edits no spec text.
- Sparing one of the twelve now also unlocks its story in the codex and names it on the spare end screen (`journalEntryUnlocked`), as the Green Jelly's did: the existing path, now fed by real entries.

Defaults taken: the beats live in `axiomancer-mechanics/src/Story/story-beats.ts` (the package's rootDir is `src`, as 205.1 put the engine); check-prose reads `title` as a line and `body` as a journal (cap 200), and `story-beats.test.ts` holds the 40 to 90 word window; the eight beats trigger on three road scenes (windmill, harbour light pier, the wreck), quest steps 1 to 3, the Saint Beneath's defeat and the far bank scene. Open question 3 was already settled in the spec by 204/205.1's settle, so no Edit is needed.

- Defaults taken (no T in the loop): the loop now lands every change by PR (spec 197), so the race cannot occur; the existing test already fails on a skill that pushes main, so the chunk adds no code and names that test as the guard, after running it red with a planted push and green restored. The candidate "retrying push helper" is moot.

- Defaults taken (no T in the loop): the trap is broad, so the guard covers its mechanical shape, a test file that exists but is never run. It was red on the real tree (`pilot-waves.test.mjs` was missing from the root `test` script), so that file is now listed and passes (5 tests). The other shapes (a drain's log line, a hook proved on synthetic payloads) stay a rule in the footgun line's text. Built in the primary checkout on branch `next/99.16`, no worktree.

- Defaults taken (no T in the loop): the trap is a caller's timeout, which no test can set, so the guard pins the script's own up-front notice of the wait. Built inline in the worktree (a small S chunk), not by a delegated builder.

- Defaults taken (no T in the loop): the trap is behaviour of sibling sessions, which no test can run, so the guard pins the written rule (new note in skills/march.lanes.md, pilot digest moved to `scratchpad/pilot/`). Built inline in the worktree (a small S chunk), as 99.17 was.

- Defaults taken (no T in the loop): the trap is a missing `.env` in a worktree, which a test cannot cut, so the guard pins the entry point's `fillGhEnv` call beside the existing keyring-fill cases. Built inline in the worktree (a small S chunk), as 99.17 and 99.20 were.

- Defaults taken (no T in the loop): the check diffs against the merge-base with origin/main (skipped when the ref is absent) and flags only a whole-file LF<->CRLF flip, not mixed files. Built inline in the worktree (a small S chunk), as 99.21 was.

- Defaults taken (no T in the loop): the lint reads only fenced code blocks in skills/**/*.md and plan/bearings.md, and wants `verify-gate` or the lesson name within 8 lines. Built inline in the worktree (a small S chunk), as 99.22 was.

- Defaults taken (no T in the loop): the guard sits in `land()` (the one path loop PRs open through), beside the Retro check, and reads title plus body. Built inline, as 99.23 was.

- Defaults taken (no T in the loop): the lint reads fenced code blocks in skills/**/*.md and plan/bearings.md, and wants `MSYS_NO_PATHCONV=1` or the lesson name on the same line; it guards the path-mangling half of the trap (the tar and `/tmp` halves are covered by `windows-tar-tree-lint` and prose). Fixed skills/heads-down.md's one hit. Built inline, as 99.24 was.

- Defaults taken (no T in the loop): the lint checks static testids in axiomancer-mobile/scripts against app source substrings; 15 runtime-built ids sit in COMPOSED, and one the source spells out fails. It guards the testid half of the trap; the map-node-kind half is still covered by `node scripts/feature-map.mjs`. Built inline.

- Built inline by the pilot worker. Defaults taken: the streak list is the repo variable `NEXUS_HEARTBEAT_STREAK` (default `pr-resolve`), kept apart from `NEXUS_HEARTBEAT_WATCH` so the scheduled loops never join it; a red run is `failure`, `timed_out` or `startup_failure`, as in the step above it. The dispatch half of the Measure (a branch run opens one issue, a second opens none) is T's: a worker cannot dispatch a workflow.

- Defaults taken (no T in the loop): a loop verb's slash prompt is any `/<name>` with a root `skills/<name>.md`, remembered as `dispatchVerb` in the hook's sidecar state at UserPromptSubmit; `skill-file-read` is deduped per session by looking for the row in the session's own shards, so no new state file. Built inline by the pilot worker.

- Defaults taken (no T in the loop): built inline by the pilot worker; the prune ages are 45 days (AUDIT rows, CRITIQUE banners) and 90 (CANDIDATES), and a file still over its budget gives up its oldest finished rows, never one under 14 days old, down to 90% of the budget. `plan/CANDIDATES.md` is budgeted at 1900 lines, not call #1's 900: its Pending section alone is about 1350 lines of open rows and nothing else there is finished, so 900 cannot be met by a prune. A ticked AUDIT row moves wherever it sits, under Pending included, since most ticked rows are ticked in place. The first run's moves (about 5,300 lines out of the four files) ride in this PR as edits to the queue files, because no pending file can carry a move that size.

- Defaults taken (no T in the loop): the memory files are the four the spec names (`AGENTS.md`, `plan/bearings.md`, `plan/reflexes.md`, `identity/footguns.md`), matched only at the project root, so `CLAUDE.md`, a nested `AGENTS.md` or an archived copy log nothing; the row is deduped per file per session from the session's own shards (as `skill-file-read` is), and starts no tick and earns no tick-end row. A `memory-read` row holds name = the repo-relative path, model, `-` dur, empty detail.
- `MultiEdit` also left the `Write|Edit` guard matchers in `.claude/settings.json`, because the Measure counts every occurrence; no other hook or permission changed. `SlashCommand` left the telemetry matchers (the classifier branch stays, harmless). Built inline by the pilot worker.

- Built inline by the pilot worker. DEFAULTS: call #3 stands as its default, so `verify-art-department` stays out of the `ci-autofix` list (reason written beside the list: a Python toolchain `/fix-ci` has not been shown to reproduce) and `verify-root`, `verify-prose` and `verify-drift` join `verify-mechanics` and `verify-mobile`. `ci-autofix.yml` is a kit file, so the change sits in a `# miserere:local begin` / `# miserere:local end` pair and `docs/nexus-deviations.md` gains a Carried row at the end of its section.
- The open candidate in `plan/CANDIDATES.md` that asked for `verify-root` in this list (the row "The root `npm test` runs in no workflow, so its guards go red on `main` unseen") is for `/expand` to tick.
- The harness session reminder asked for a `Co-Authored-By` trailer and a PR footer; both were left out (AGENTS.md rule 2).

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
