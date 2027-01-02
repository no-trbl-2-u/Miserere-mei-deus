# Queue archive

> Rows the scripted prune (`node scripts/plan-prune.mjs`, run by `/consolidate`) moved out of
> `plan/AUDIT.md`, `plan/CANDIDATES.md`, `plan/CRITIQUE.md` and `plan/notes.md`, byte for byte.
> Append-only: nothing here is edited, and no size budget applies to it. Each entry sits between
> a `plan-prune begin` line (source file, section, date, original line) and a `plan-prune end`
> line; the text between them is the source's own bytes. Cut an entry out and paste it back at
> its `line` to restore the source.

<!-- plan-prune begin file=plan/AUDIT.md section=- date=2026-11-25 line=18 -->
### [x] [loop-call] 2026-11-25 — the R11 watch is over: final counts, 2026-10-31 to 2026-11-25 — CLOSED via /oversight 2026-11-25
- call: T chose "measure, then remove". `skills/oversight.md` §3 item 10 and §5 "Standing question R11" are deleted (due 2026-11-11), with their row in `docs/nexus-deviations.md`. This row keeps the window's result.
- ticks that picked nothing: 1 of 35 `/march` ticks in `npm run telemetry -- --since 2026-10-31`. The `march` workflow is active on its 2-hourly cron (run 1085 on 2026-11-25), so telemetry may not hold every cloud tick.
- PRs stuck: 7 of 342 `loop:pr` PRs carried `loop:pr-stuck`; 341 merged, 0 open. `pr-autofix.yml` has 3919 runs in all, not split by window.
- shadow reviews: `pr-review.yml` has 2558 runs in all, not split by window; `not-pass` verdicts not counted.
- intake used: 14 `/plot` and 2 `/messy` skill calls in telemetry; 9 `phases: plot` commits and 1 `plan(<topic>):` commit.
- retros that fired: 8 `lessons: retro` commits, the last on 2026-11-06, against 181 `plan: close` and 32 `plan: phase X shipped` commits. The prefix is no longer what closers write (see the open `[process]` Retro row below), so this count does not say retros stopped. `plan/lessons.md`: 23 entries at `seen 2×` or more, 40 `guarded by` lines.
- reversible by T: restore both sections from `git show 3d41ec1c:skills/oversight.md`.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-23 line=1087 -->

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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-23 line=1102 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-23 line=1118 -->
### [x] [tests] HIGH: the defender lane bot's end deck ties merciful on seed 7 after the mercy check moved to the lethal blow (fix-ci, verify-mechanics run 45254682167, 2026-11-23) — CLOSED 2026-11-23 (f98c0d02b took the row's second option: the lane-lead check reads only cleared runs, so a run that dies early is exempt; the bot's drafting rule and its policy test are unchanged; `jest sim/` green on main)
- category: tests
- impact: 7
- ease: 5
- detail: `axiomancer-mobile/sim/run-archetypes.test.ts` "the defender bot ends every run with more defender cards than of any other card lane" fails on seed 7 (`defender=6 does not lead merciful=6`); it reproduces on `main`. PRs #1711/#1712 (187.1, mercy check at the lethal blow) moved the check's rng draw into the fight loop, so every seeded run's stream shifted and seed 7 now offers the defender bot few defender cards (offers heavy in `mc-*`/`bp-*`). With no own-lane offer, `archetypePolicy.pickReward` (`axiomancer-mechanics/src/Game/run-sim/run-policy.archetypes.ts`) takes the best keyword-kin card via `bestLaneOffer`, which gave it five merciful cards (starter has one) and ended the run at defender=6, merciful=6. Not a hazard-pick issue (tried `pickHazardCard` lane-aware: seed 7 unchanged). Tried capping kin picks so a neighbour lane never catches the bot's own lane: seed 7 and the archetype test go green, but `run-policy.archetypes.test.ts` "pick their own lane first, then the elite upgrade of a lane card, then a card of their keywords, else skip" fails, because the pinned policy says kin cards are taken. Reverted: changing the bot's drafting rule is a design call, not a CI fix.
- next: decide the rule (cap kin picks and update the policy test, or change the seed set / treat a run that ends in defeat as exempt from the lane-lead check), then apply in one change.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-23 line=1125 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-23 line=1151 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1163 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1183 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1195 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1214 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1248 -->
### [x] [debt] TRIM THE FAT T2a merged unverified — finish list (2026-09-25) — CLOSED 2026-11-22 (this PR: `MapState.hazardOutcomes` / `HazardNodeOutcome` / `HazardModifierEntry` removed from the shape and the new-map seed; the load-time cleanup `dropRetiredMapFields` strips the key from every map an old save holds, no version bump since only the current version loads; the `buff_all_stats_up` / `debuff_curse` half was already stale, both now only on the deprecated-effects list)
- **Context:** owner call 2026-09-25 — T2a merged mid-work without re-running the gates. Full hand-off: the T2a hand-off brief (deleted; see history).
- **Still open:** write-never `MapState.hazardOutcomes` / `HazardNodeOutcome` — left in place (a v26 hop to strip a harmless field is churn; strip it the next time a save hop lands for another reason). `buff_all_stats_up` / `debuff_curse` carry only an inert `rollModifier` and nothing applies them — `/adjust-keywords` call (deprecated-effects list).
- **Deviation from the spec, kept deliberately:** `combat.autoplay` moved to `src/test-utils/` (three surviving tests use it); `isRouteBlocked` kept (live movement check); `validateInteractions` kept (guards the live interaction registry).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1253 -->
### [x] [1.5] Unbounded keepsake/death flag growth on long saves — CLOSED 2026-11-22 (this PR: measured stale, no cap needed; the soak test `axiomancer-mobile/state/e2e/rest-flag-soak.engine.test.ts` runs 200 rest + loot-cache nights with a scarring cliff every tenth and pins the record flags at or under the new-game count. `night-keepsake:`, `cache-keepsake:` and `gleaning-token-banked:` have no writer left (memoir reads only what old saves carry, already de-duplicated); `hazard-scar:` is cleared by every rest; `hazard-death:` is one tombstone per survived hazard death that `hazardDeathCount` counts, and a run over empties `flags`, so a cap would change the memoir's count and none was added. The growth the soak did find, `hazard-card:` flags, is the hazard deck itself (one per CRACK dealt by a failed cliff), counted not capped)
- category: debt
- impact: 3
- ease: 5
- detail: `night-keepsake:`, `hazard-scar:`, `hazard-death:`,
  `gleaning-token-banked:` accumulate with no consumer/cap. A
  long-save soak test could trip on this.
- next: /iterate

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1262 -->
### [x] The Phase-169 loadout path is dead in the shipped runtime — CLOSED 2026-11-22 (T ruled delete, via /oversight; this PR: deleted `combat.loadout.ts` (codec, `addToLoadout`, `removeFromLoadout`), the `flags` read in `buildCombatDeck` and its `flags` parameters (`initializeCombatEncounter`, `removeCardFromCombatDeck`, `CombatEncounterPanel`), the removal loadout reconciliation and their tests; a stray flag is inert and the v23 hop already stripped them, so no migration)
- category: debt
- impact: 5
- ease: 5
- detail: filed 2026-08-08 by Phase 52a. `createNewGameState` seeds only the
  2 `STARTING_CARD_IDS` loadout flags and mobile never writes loadout flags
  afterward, while `initializeCombatEncounter` calls `buildCombatDeck(player)`
  with no flags at all. 52a's loadout reconciliation is correct and tested,
  but nothing exercises it end to end. Pairs with the row above.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1272 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1314 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1333 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1361 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1405 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1420 -->
### [x] [content] measured drift: bw-k2/saint-beneath blood-price lowestVitaeFractionP10 0.66 -> 0.11 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1516
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-k2/saint-beneath with the blood-price deck (even spread) from 0.66 at 72b245d to 0.11 at a2fcf7b (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body-mind 0.69 -> 0.21 at a2fcf7b
- evidence 2026-11-09: body 0.67 -> 0.23 at a2fcf7b

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1430 -->
### [x] [content] measured drift: bw-k2/saint-beneath elementalist lowestVitaeFractionP10 0.91 -> 0.75 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1517
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-k2/saint-beneath with the elementalist deck (even spread) from 0.91 at 72b245d to 0.75 at a2fcf7b (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1438 -->
### [x] [content] measured drift: bw-k2/saint-beneath elementalist meanRounds 4.8 -> 7.8 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1518
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-k2/saint-beneath with the elementalist deck (even spread) from 4.8 at 72b245d to 7.8 at a2fcf7b (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body-mind 4.5 -> 7.2 at a2fcf7b
- evidence 2026-11-09: body 4.4 -> 7.4 at a2fcf7b

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1448 -->
### [x] [content] measured drift: bw-k2/saint-beneath blood-price+half lowestVitaeFractionP10 0.70 -> 0.33 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1519
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-k2/saint-beneath with the blood-price+half deck (even spread) from 0.70 at 72b245d to 0.33 at a2fcf7b (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body-mind 0.73 -> 0.36 at a2fcf7b
- evidence 2026-11-09: body 0.75 -> 0.37 at a2fcf7b

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1458 -->
### [x] [content] measured drift: bw-k2/saint-beneath blood-price+half meanRounds 4.9 -> 7.8 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1520
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-k2/saint-beneath with the blood-price+half deck (even spread) from 4.9 at 72b245d to 7.8 at a2fcf7b (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body-mind 4.5 -> 7.6 at a2fcf7b
- evidence 2026-11-09: body 4.3 -> 7.1 at a2fcf7b

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1468 -->
### [x] [content] measured drift: bw-k2/saint-beneath elementalist~20of30 meanRounds 5.2 -> 8.8 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1521
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-k2/saint-beneath with the elementalist~20of30 deck (even spread) from 5.2 at 72b245d to 8.8 at a2fcf7b (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body-mind 4.9 -> 8.0 at a2fcf7b
- evidence 2026-11-09: body 4.8 -> 8.0 at a2fcf7b

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1478 -->
### [x] [content] measured drift: bw-k2/saint-beneath mixed~20of60 lowestVitaeFractionP10 0.74 -> 0.48 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1522
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-k2/saint-beneath with the mixed~20of60 deck (even spread) from 0.74 at 72b245d to 0.48 at a2fcf7b (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body-mind 0.75 -> 0.49 at a2fcf7b
- evidence 2026-11-09: body 0.76 -> 0.48 at a2fcf7b

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1488 -->
### [x] [content] measured drift: cw-17/death-beholder grey+bare lowestVitaeFractionP10 0.28 -> 0.52 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1523
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for cw-17/death-beholder with the grey+bare deck (even spread) from 0.28 at 72b245d to 0.52 at a2fcf7b (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body 0.62 -> 0.77 at a2fcf7b

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1497 -->
### [x] [content] measured drift: ld-16/death-beholder grey+bare lowestVitaeFractionP10 0.00 -> 0.22 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1524
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for ld-16/death-beholder with the grey+bare deck (even spread) from 0.00 at 72b245d to 0.22 at a2fcf7b (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1505 -->
### [x] [content] measured drift: bw-w5/wreckmaster grey meanRounds 8.9 -> 11.2 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1493
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-w5/wreckmaster with the grey deck (even spread) from 8.9 at 587ec54 to 11.2 at beb11aa (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body-mind 8.9 -> 11.2 at beb11aa
- evidence 2026-11-09: body 8.9 -> 11.2 at beb11aa

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1515 -->
### [x] [content] measured drift: bw-w5/wreckmaster grey+bare lowestVitaeFractionP10 0.08 -> 0.42 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1494
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-w5/wreckmaster with the grey+bare deck (even spread) from 0.08 at 587ec54 to 0.42 at beb11aa (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body-mind 0.08 -> 0.42 at beb11aa
- evidence 2026-11-09: body 0.08 -> 0.42 at beb11aa

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1525 -->
### [x] [content] measured drift: bw-w5/wreckmaster grey+bare meanRounds 11.0 -> 13.3 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1495
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-w5/wreckmaster with the grey+bare deck (even spread) from 11.0 at 587ec54 to 13.3 at beb11aa (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body-mind 11.0 -> 13.3 at beb11aa
- evidence 2026-11-09: body 11.0 -> 13.3 at beb11aa

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1535 -->
### [x] [content] measured drift: bw-k2/saint-beneath grey lowestVitaeFractionP10 0.38 -> 0.70 (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1485
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-k2/saint-beneath with the grey deck (even spread) from 0.38 at 0105f1f to 0.70 at 587ec54 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-11-09: body-mind 0.44 -> 0.69 at 587ec54
- evidence 2026-11-09: even 0.70 -> 0.54 at a2fcf7b

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1545 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1558 -->
### [x] [content] measured drift: bw-k2/saint-beneath grey+bare winRate 84% -> 98% (even, 2026-11-09) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1487
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for bw-k2/saint-beneath with the grey+bare deck (even spread) from 84% at 0105f1f to 98% at 587ec54 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1566 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1579 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1592 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1605 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1617 -->
### [x] [content] measured drift: bw-w5/green-jelly grey lowestVitaeFractionP10 0.25 -> 0.90 (even, 2026-10-30) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1141
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-w5/green-jelly with the grey deck (even spread) from 0.25 at e36c9b8 to 0.90 at 00e0876 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-10-30: body-mind 0.25 -> 0.90 at 00e0876
- evidence 2026-10-30: body 0.25 -> 0.90 at 00e0876

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1627 -->
### [x] [content] measured drift: bw-w5/green-jelly mixed~20of60 lowestVitaeFractionP10 0.72 -> 0.88 (even, 2026-10-30) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1142
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-w5/green-jelly with the mixed~20of60 deck (even spread) from 0.72 at e36c9b8 to 0.88 at 00e0876 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-10-30: body-mind 0.72 -> 0.88 at 00e0876
- evidence 2026-10-30: body 0.72 -> 0.88 at 00e0876

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1637 -->
### [x] [content] measured drift: bw-k2/death-beholder grey lowestVitaeFractionP10 0.00 -> 0.23 (body-mind, 2026-10-30) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1143
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-k2/death-beholder with the grey deck (body-mind spread) from 0.00 at e36c9b8 to 0.23 at 00e0876 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1645 -->
### [x] [content] measured drift: bw-c1/green-jelly grey lowestVitaeFractionP10 0.76 -> 0.96 (even, 2026-10-30) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1144
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-c1/green-jelly with the grey deck (even spread) from 0.76 at e36c9b8 to 0.96 at 00e0876 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-10-30: body-mind 0.76 -> 0.96 at 00e0876

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1654 -->
### [x] [content] measured drift: bw-l4/green-jelly grey lowestVitaeFractionP10 0.78 -> 0.96 (even, 2026-10-30) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1145
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-l4/green-jelly with the grey deck (even spread) from 0.78 at e36c9b8 to 0.96 at 00e0876 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1662 -->
### [x] [content] measured drift: bw-w2/float-eye grey lowestVitaeFractionP10 0.74 -> 0.95 (even, 2026-10-30) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1127
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-w2/float-eye with the grey deck (even spread) from 0.74 at 368f4f2 to 0.95 at 79c5899 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-10-30: body-mind 0.74 -> 0.95 at 79c5899
- evidence 2026-10-30: body 0.74 -> 0.95 at 79c5899

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1672 -->
### [x] [content] measured drift: bw-m1/float-eye grey lowestVitaeFractionP10 0.75 -> 0.96 (even, 2026-10-30) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1128
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-m1/float-eye with the grey deck (even spread) from 0.75 at 368f4f2 to 0.96 at 79c5899 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-10-30: body-mind 0.75 -> 0.96 at 79c5899
- evidence 2026-10-30: body 0.75 -> 0.96 at 79c5899

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1682 -->
### [x] [content] measured drift: bw-t1/float-eye grey lowestVitaeFractionP10 0.78 -> 0.97 (even, 2026-10-30) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1129
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-t1/float-eye with the grey deck (even spread) from 0.78 at 368f4f2 to 0.97 at 79c5899 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1690 -->
### [x] [content] measured drift: bw-t2/float-eye grey lowestVitaeFractionP10 0.79 -> 0.97 (even, 2026-10-30) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1130
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-t2/float-eye with the grey deck (even spread) from 0.79 at 368f4f2 to 0.97 at 79c5899 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1698 -->
### [x] [content] measured drift: bw-k2/death-beholder grey winRate 35% -> 45% (even, 2026-10-30) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1131
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for bw-k2/death-beholder with the grey deck (even spread) from 35% at 368f4f2 to 45% at 79c5899 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-10-30: even 45% -> 85% at 00e0876
- evidence 2026-10-30: body-mind 80% -> 98% at 00e0876

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1708 -->
### [x] [content] measured drift: ld-16/death-beholder grey lowestVitaeFractionP10 0.31 -> 0.50 (body-mind, 2026-10-30) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1132
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for ld-16/death-beholder with the grey deck (body-mind spread) from 0.31 at 368f4f2 to 0.50 at 79c5899 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-10-31: even 0.07 -> 0.28 at cf431a4
- evidence 2026-11-01: even 0.28 -> 0.05 at 431ed71

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1718 -->
### [x] [content] measured drift: cw-12/green-jelly grey lowestVitaeFractionP10 0.55 -> 0.78 (even, 2026-10-29) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1081
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for cw-12/green-jelly with the grey deck (even spread) from 0.55 at 62912e3 to 0.78 at 3993f2a (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-10-29: body-mind 0.73 -> 0.89 at 3993f2a
- evidence 2026-10-30: even 0.78 -> 0.96 at 00e0876

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1728 -->
### [x] [content] measured drift: cw-17/death-beholder grey winRate 50% -> 85% (even, 2026-10-29) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1082
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for cw-17/death-beholder with the grey deck (even spread) from 50% at 62912e3 to 85% at 3993f2a (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-10-29: body-mind 83% -> 100% at 3993f2a
- evidence 2026-10-30: even 85% -> 100% at 00e0876

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1738 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1750 -->
### [x] [content] measured drift: bc-15/death-beholder grey lowestVitaeFractionP10 0.23 -> 0.48 (body-mind, 2026-10-29) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1084
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bc-15/death-beholder with the grey deck (body-mind spread) from 0.23 at 62912e3 to 0.48 at 3993f2a (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-10-30: even 0.04 -> 0.27 at 79c5899

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1759 -->
### [x] [content] measured drift: bw-8/green-jelly grey winRate 100% -> 83% (even, 2026-10-28) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1029
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for bw-8/green-jelly with the grey deck (even spread) from 100% at 160385b to 83% at 6ba3c34 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-10-28: body-mind 100% -> 83% at 6ba3c34
- evidence 2026-10-28: body 100% -> 83% at 6ba3c34

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1769 -->
### [x] [content] measured drift: bw-8/green-jelly grey lowestVitaeFractionP10 0.25 -> 0.00 (even, 2026-10-28) — CLOSED 2026-11-22 (T accepted the shift as the intended result of the Oct-Nov enemy recasts, via /oversight; the measured report keeps the current numbers)
- issue: #1030
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bw-8/green-jelly with the grey deck (even spread) from 0.25 at 160385b to 0.00 at 6ba3c34 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-10-28: body-mind 0.25 -> 0.00 at 6ba3c34
- evidence 2026-10-28: body 0.25 -> 0.00 at 6ba3c34

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1779 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1794 -->
### [x] [content] map copy: Charcoal Wood node blurb that does not match its event (AW1b, 2026-10-26) — CLOSED 2026-11-22 (T ruled the pair fine (pin stays as an accepted mismatch), via /oversight)
- category: content
- impact: 3
- ease: -
- source: Phase AW1b, `axiomancer-mobile/state/exploration-maps/__tests__/node-blurb-event.test.ts` (`PINNED_MISMATCHES`).
- detail: one Charcoal Wood node shares no content word between its map blurb (`charcoal-wood.layout.ts`) and its event copy (`World/MapEvents/content.ts`, the shared `ANVIL_LINE`).
  - [ ] cw-18 The Well (blacksmith). Blurb: "A covered well. The cover is rotten." Event: "A lean-to forge, coals still breathing. The smith looks up from the anvil and nods at your dice."
- next: T's call (map copy, D88): a blurb that names the forge, an Anvil line of its own for the well, or the pair ruled fine. The pin goes in the same change.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1803 -->
### [x] [content] map copy: Beacon Crags node blurb that does not match its event (AW1b, 2026-10-26) — CLOSED 2026-11-22 (T ruled the pair fine (pin stays as an accepted mismatch), via /oversight)
- category: content
- impact: 3
- ease: -
- source: Phase AW1b, `axiomancer-mobile/state/exploration-maps/__tests__/node-blurb-event.test.ts` (`PINNED_MISMATCHES`).
- detail: one Beacon Crags node shares no content word between its map blurb (`beacon-crags.layout.ts`) and its event copy (`World/MapEvents/content.ts`, the shared `ANVIL_LINE`).
  - [ ] bc-12 The Gorge Falls (blacksmith). Blurb: "The water has cut the seam open. The iron is free." Event: "A lean-to forge, coals still breathing. The smith looks up from the anvil and nods at your dice."
- next: T's call (map copy, D88): a blurb that names the forge, an Anvil line of its own for the falls, or the pair ruled fine. The pin goes in the same change.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1812 -->
### [x] [tests] No state fixture wears a relic or boots a dying board, so the critique drive cannot see the relic icons or the DY1d skull (iterate 2026-10-28) — CLOSED 2026-11-22 (this PR: fixtures `wanderer-relic-satchel` (player.relics wears the Suppliant's Ring) and `wanderer-bw-fight-dying` (1 VITAE, `dying`, arrive on a fight); the drive's `satchel` entry uses the first and `combat-dying` the second; fixture tests added)
- category: tests
- impact: 4
- ease: 6
- detail: The critique drive now opens the satchel (`sage-bw-door-gate`) and `/death-return`, but every preset's `equipment` resolves to nothing (`Character/presets.ts`, "a run starts with none"), so the satchel shows only phials and IT1b's relic icons stay unseen; and no fixture stages a fight with the player dying, so DY1d's skull on the combat panes has no capture. Fix: a registry fixture with a `player.equipment` (or relic) override wearing one live relic, and one whose fight boots at 1 VITAE with `dying` set; then point the drive's `satchel` entry at the first and add a `combat-dying` entry. Fixture test data only, no roster change.
- source: iterate (CRITIQUE pass 107 HIGH, follow-up)

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1819 -->
### [x] `HazardBoard.tsx` file-length outlier (~815 lines) — CLOSED 2026-11-22 (this PR: `HazardMeters.tsx` (SegBar, LiveMeter) and `HazardControls.tsx` (TrayDie, ApplyButton, PlayButton) extracted with their own styles, no behaviour change; HazardBoard.tsx 776 to 502 lines; a small test file each)
- category: debt
- impact: 3
- ease: 5
- detail: extraction candidate; several other mobile files are
  length outliers. Extract sub-components with their own tests.
- next: /iterate

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1827 -->
### [x] [content] Six Breakwater enemy portraits break `verify-mobile` on `main`, and no CI-side fix closes it (fix-ci, verify-mobile run 42305194119, 2026-11-06) — CLOSED 2026-11-22 (stale: all six portraits have anim/backing sets and provenance; `FRAME_SET_EXEMPTIONS` is empty; AUDIT drain triage)
- category: content
- impact: 9
- ease: 2
- detail: `c2842354e` ("Add six Breakwater enemy portraits", PR #1406) added `bilge-stalker.webp`, `coralback.webp`, `quay-crab.webp`, `saint-beneath.webp`, `saltwick-swarm.webp` and `wreckmaster.webp` directly under `axiomancer-mobile/assets/images/enemies/`, with no registry or provenance entries — the PR's own body says this was deliberate ("This image-only PR leaves those entries for integration"). That alone fails `asset-provenance.test.mjs`'s "every art file is reachable from a registry" (6 orphans) — cheap to fix: an `ENEMY_ART_BY_KEY` entry per file plus a `provenance.json` record (verified locally, both go green). But `scripts/bake-backings.mjs`'s `rosterKeys()` treats every `<key>.webp` beside the registry as a foe that must draw its cells, and `scripts/enemy-backings.test.mjs`'s "the sweep found the roster and its cells" asserts `foe.planes.length === 24` for literally every roster key, unconditionally — it has no `FRAME_SET_EXEMPTIONS` awareness at all (confirmed: that name appears nowhere in `bake-backings.mjs` or `enemy-backings.test.mjs`). Phase AN5e closed the "every portrait animates" invariant for the prior 17 foes (each has an `anim/<key>/` set of 24 cells); these six have none, so they fall back to their single still (`drawnFiles()`), i.e. 1 cell, not 24. Registering them in `ENEMY_ART_BY_KEY` without a frame set also fails the jest suite `every-portrait-has-a-set.test.ts` (`ENEMY_ART_KEYS.length` goes 17 -> 23, and the new keys have neither a set nor an explicit `FRAME_SET_EXEMPTIONS` entry) — verified locally, 5 failures. Adding an explicit exemption would close that jest suite (it's designed for exactly this: "install a set, or exempt it explicitly") but does nothing for `enemy-backings.test.mjs`, which has no exemption path to honor it. So there is no change on the CI side alone that gets `npm run verify -w axiomancer-mobile` green: the real fix is a 24-cell animated frame set per foe (144 new cells total), which is new art content — out of scope for an autonomous CI fix (fix-ci hard rule 3) and owner-led per D58's content bias. Reverting the six files was considered and rejected for this run: pulling already-merged content back out unilaterally, with no T present to confirm, is a bigger call than this skill is meant to make unattended.
- next: a content/process call, not a code fix: either (a) author the six frame sets as a normal "AN"-phase content chunk (`AN5a`-`AN5e` is the precedent) so the roster invariant holds the way it does for every other foe, or (b) teach `enemy-backings.test.mjs`/`bake-backings.mjs` to honor `FRAME_SET_EXEMPTIONS` so a still-only portrait can be declared exempt (a deliberate design relaxation, not a CI patch), or (c) T decides to pull the six files back out of `axiomancer-mobile/assets/images/enemies/` until their sets are ready. Until one of those lands, `main`'s `verify-mobile` stays red and blocks every other tick; this row is the record of why a code-only fix-ci pass could not close it. **Answered by spec 157 (plot, 2026-11-06):** T's enemy recast makes the six portraits six real library foes, which is route (a) with the sets already authored in PR #1409. Chunk **157.3 (EN3c)** closes this row — it wires the art registry, the provenance records, the six frame sets and the baked backings, and takes `asset-provenance.test.mjs`, `enemy-backings.test.mjs` and the one-enemy-per-installed-set guard green together. It requires 157.1 (EN3a), which creates the entries. Routes (b) and (c) are dropped: no set is retired by this recast, so `FRAME_SET_EXEMPTIONS` stays empty and nothing is pulled back out.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1834 -->
### [x] [content] BUG1j's universal befriend collapses the greedy sim policy's chapter-clear rate from ~85% to ~12% (fix-ci, verify-mobile run 41245913757, 2026-10-31) — CLOSED 2026-11-22 (stale: BUG1j was retired 2026-11-03 and befriending removed (spec 144); AUDIT drain triage)
- category: content
- impact: 6
- ease: 4
- detail: `sim/run-driver.test.ts`'s "every Breakwater node kind" case (seed 1) went red on `main` after BUG1j (`b23c5f768`, "every foe can be befriended... no XP"): `isEnemyBefriendable` now holds for every foe (previously only the Green Jelly carried a `friendshipReward`), and the `greedy`/`blind` combat sim policy (`combat.sim-policies.ts`) already scored Befriend highest whenever a foe's VITAE was at or below 30% (`BAND_BEFRIEND_LOW_HP`, `LOW_HP_FRACTION`) — a threshold that happens to equal `BEFRIEND_TUNING.defaultHpGate` (also 0.3). Pre-BUG1j, that scoring never fired outside the Green Jelly; post-BUG1j it fires on nearly every winnable fight, so the `wanderer`/`greedy` headless run spares instead of finishing almost every fight it would have won, earning no XP or loot and dying well short of the Breakwater's villages. Measured over seeds 1-40 with `WANDERER_POLICY`: 34/40 `chapter-clear` before BUG1j (`950074f58`), 5/40 after (`0afc538bf`); most runs now die around `bw-t1`/`bw-h3`/`bw-h7`/`bw-c1`, never reaching `bw-t4`/`bw-m5`. Fixed the red run by repointing the test at seed 8 (also full node-kind coverage, `chapter-clear`) — a seed choice, not a balance assertion (the test's own docstring: "the tests check the driver, never the game's balance") — but the underlying survival-rate collapse of the designated "tuned balance witness" is a real content change worth a deliberate look, not an incidental one.
- next: a design call on whether `greedy`'s Befriend-at-low-VITAE preference should still fire against every foe now that it pays no XP/loot (tune `BAND_BEFRIEND_LOW_HP` down, gate it to foes that still carry a `friendshipReward`-like marker, or accept the new survival curve and let `/iterate` or a measured-truth run re-baseline against it).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1841 -->
### [x] [content] map content: the seven Act 1 gathering nodes grant materials nothing spends (AW1b, 2026-10-26) — CLOSED 2026-11-22 (stale: the gathering kind was cut (NK1a); no layout references it; AUDIT drain triage)
- category: content
- impact: 4
- ease: -
- source: Phase AW1b (A10); `plan/phases/phase_AW1_act1_walk.md` Sources; `plan/playtest-harness.md` "Where things stand".
- detail: `kind: 'gathering'` is live, not minigame residue: it replaced the retired Gleaning minigame (save v18 to v19), grants one named material through the paced `/event` receipt, advances `collect` quest objectives and feeds the hazard puzzle outcome and the labyrinth pools. Seven Act 1 nodes carry it: bw-4, bw-11 (Breakwater), cw-4, cw-8, cw-14 (Charcoal Wood), bc-7 (Beacon Crags), ld-7 (Lantern Deep). But no code in mechanics or mobile spends a material, so every grant is a dead end for the player.
- next: T's call (map content, D88), one of: (a) keep the nodes as they are; (b) give materials a use (a brief T approves: the Anvil, a quest, a shop); (c) re-point the seven nodes to another kind. The plot's leading option is (a) with (b) to follow.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1849 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1867 -->
### [x] [bug] "SACRIFICE any amount" never asks the player for an amount (RC2 walk, 2026-10-11) — CLOSED 2026-11-22 (stale: CombatBoard renders an xRange picker (`programXRange`); the blood-price test covers the amount; AUDIT drain triage)
- source: RC2 walk 2026-10-11 (eb75f451, Blood Price test deck, attended; accepted for the v0.2.0 tag by T, D83)
- category: bug
- impact: 6
- ease: 5
- detail: Leg 1: Blood Price E-10d ("SACRIFICE any amount (max 15)") played with a die sacrificed 1 with no prompt (log seq 78, `vitae-sacrificed amount:1`), and Blood for Blood chose its X itself. The card's main decision is taken from the player.
- next (`/iterate`): add an amount picker (a stepper or slider, 1..max, capped by VITAE) when a card has a variable SACRIFICE, and feed the chosen amount to the engine; engine test that the amount is honoured, mobile test for the picker.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1875 -->
### [x] [balance] The Brine Hag keeps 152 VITAE in every region (RC2 walk, 2026-10-11) — CLOSED 2026-11-22 (stale: the Brine Hag is gone from the library (replaced by the Green Jelly); AUDIT drain triage)
- source: RC2 walk 2026-10-11 (eb75f451, Blood Price test deck, attended; accepted for the v0.2.0 tag by T, D83)
- category: balance
- impact: 5
- ease: 6
- detail: All four walk Hags had 152 VITAE (Breakwater to Lantern Deep), while Float-Eye scaled 92 to 108 to 124 and the Doorwarden 258 to 312 to 368 to 422 as the pilgrim went from level 1 to 6. Honest Hag fights averaged 3.25 turns against D82's target of about 5; three of four ended through mercy at about 30%.
- next (`/iterate`): check `scaleEnemyToLevel` and the map pins: is the elite missing its region scale (a bug: fix it and re-run the lane pacing sim), or is 152 pinned on purpose? Any retune of the Hag's numbers is T's call (attended, as D82 was); file a `[loop-call]` if it is ambiguous.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1883 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1896 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1908 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1934 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1948 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1962 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=1974 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=2009 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=2048 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=2063 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=2083 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=2114 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=2136 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=2154 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=2218 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=2254 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=2289 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=2312 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=2337 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=2479 -->
### [x] `specs/README.md` has no row for spec 34 — CLOSED 2026-11-22 (stale: `axiomancer-mechanics/specs/README.md` has the spec 34 row (RETIRED); AUDIT drain triage)
- category: docs
- impact: 3
- ease: 10
- detail: filed 2026-08-08 by Phase 42; the authoring agent's file ownership
  forbade editing the index. One-line add.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=2486 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=2507 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=2550 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=2601 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=2618 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=2636 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-22 line=2654 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-01 line=2680 -->
### [x] [debt] `check-comments` is red on `main`: ten lines narrate spec/chunk history (fix-ci, verify-root run 41295273531, 2026-11-01) — CLOSED 2026-11-01 (fix-ci, verify-root run 41298604682: reworded all ten lines in `combat.card-program.ts`, `combat.encounter.types.ts`, `combat.engine.ts`, `combat.equipment-effects.ts`, `e2e/equipment-effects.engine.test.ts` and `Items/types.ts` to drop the "spec 136"/"A10"/"chunk 136.4" narration; `check-comments.mjs` reports clean, root `npm test` and mobile `npm run verify` both pass)
- category: debt
- impact: 5
- ease: 8
- detail: `npm test`'s `check-comments.test.mjs` fails on `main` (HEAD `bc3a49000` at filing time) with 10 history-narrating comment lines, all from the EQ3d/136.4-136.5 equipment-effects work (`3f76fd9d4`, `c9ec5c21b`): `combat.card-program.ts:260,345`, `combat.encounter.types.ts:525`, `combat.engine.ts:320,834,1111`, `combat.equipment-effects.ts:2`, `e2e/equipment-effects.engine.test.ts:2`, `Items/types.ts:81,100` — each names "(spec 136, A10)" or similar. `verify-root` run 41295273531 reported a different failure first (`feature-map` staleness, fixed separately this same tick) because the npm script chain (`plan-check && feature-map --check && feature-map-render --check && node --test ...`) short-circuits before reaching `node --test`; this is the next thing that chain will hit once that earlier gate is green, so it will still block merges to `main` until fixed.
- next: reword each flagged line to state what the code does, not its phase/spec history (git blame already keeps that); `check-comments.mjs`'s own docstring explains the two guarded kinds (history, retired lexicon terms) and the `lexicon-ok` escape hatch for a line that must legitimately name a deleted thing.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-12 line=2687 -->
### [x] [debt] Carry-overs of the ten pre-revamp partial rows, archived as dropped at the nexus v2 cut-over (NX1d, ruling R7, 2026-11-01)
- category: debt
- impact: 2
- ease: 5
- detail: the v1 build plan's `[-]` rows 90 (summoner half), 52b (the inn as a first-class rest), 47c-47e (Expo decouple: assets, device APIs, build and CI), V2 (map scene: torn frame, region-accent theming, legend refresh), V3 (shared eyebrow header, panel-furniture pass), V6 (glyph unification remainders), V7 (procedural illustrations; art is T's), W5 (per-map roster growth; enemies are T's B2) and the V1 residue bullet (the PixelHeartEmblem / PixelEmblem pair; the orphaned BodyDiagram, MindMark and FriendshipMeter) left the plan as `dropped` lines in `plan/ARCHIVE.md`. Most predate THE REVAMP and may be moot: verify each against current code before acting. Full text: `git show fd21d04ab:plan/steps/01_build_plan.md`.
- next: /iterate checks the code-only ones (the emblem pair, the three orphans) and closes what the revamp already removed; anything that is content or art (V7, W5) is T's, filed only as a `/plot` candidate. — CLOSED 2026-11-12 (iterate: `PixelHeartEmblem`, `BodyDiagram`, `MindMark` and `FriendshipMeter` have no source left and `PixelEmblem` survives only in a test comment, so the code-only part is moot; V7 and W5 are T's art and enemies, left to B2/B8 and a `/plot` candidate if T wants them)

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-10-27 line=2694 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-10-26 line=2712 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-10-25 line=2735 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-10-25 line=2759 -->
### [x] [debt] The escape ledger classifies past PRs against today's verify-* filters, so verify-root reads as expected-but-not-run on every older scripts/ PR (LG1b, 2026-10-22) — CLOSED 2026-10-25 (iterate: `escape-ledger.mjs` classifies each PR against `verifyWorkflowsAt(mergeCommit)`, the merge tree's `verify-*` files parsed by the new pure `verifyWorkflowsFrom` in `ledger-lib.mjs`; the ledger header and the Android seed keep today's filters; seed S4, which read unconfirmed once verify-root covered #526's paths, confirms again; `escape-ledger.test.mjs` pins it)
- issue: #909
- category: debt
- impact: 4
- ease: 7
- detail: `scripts/eval/escape-ledger.mjs` reads the live `.github/workflows/verify-*.yml` filters once and classifies every merged PR in the window with them (`classifyPaths`, then `expectedNotRun`). Phase LG1b added `verify-root.yml`, which owns `scripts/`, `.github/`, `skills/` and the top-level files, so the next ledger run lists `verify-root.yml` as triggered but not run on every PR merged before it existed (#526 among them) and stops counting those paths as uncovered. Any earlier filter change had the same skew, just smaller. Reading each workflow's filter at the PR's merge commit (`git show <sha>:.github/workflows/<file>`, skipping a file that did not exist there) keeps the history as it was. The seeded replay should keep the live filters: it measures today's gate.
- next: `/iterate` — a `verifyWorkflowsAt(sha)` in `escape-ledger.mjs` with a fixture test in `scripts/eval/escape-ledger.test.mjs`.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-10-14 line=2767 -->
### [x] [debt] pr-resolve's union merge splits a row one side moved Pending to Done and bloats CRITIQUE.md (iterate 2026-10-14) — CLOSED 2026-10-14 (80ea6f44: line order from `git merge-file --union`, the three-way count trim drops a trimmed heading's body first, blank runs capped; loop-pr.test.mjs pins it; CRITIQUE.md repaired)
- issue: #542
- category: debt
- impact: 8
- ease: 8
- detail: `unionMerge` placed theirs' lines by an anchor walk, so shared generic lines jumped the anchor ahead. Every pr-resolve merge with clean inputs left a headerless body in Pending, appended its header near the end of the file and added about 85 blank lines; one AUDIT.md merge (5790525d) spliced a `[loop-call]` row into another row. Reproduced byte for byte on beac7799.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-10-14 line=2774 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-10-14 line=2794 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-10-27 line=2811 -->
### [x] [loop-call] RV1 A7's seeded-branch push is still `[T to confirm]` (2026-10-19) — RATIFIED via /oversight 2026-10-27 (T confirmed the eval/* draft pushes as written; the brief records it, and the seeded-replay row below is unblocked on that side)
- category: loop-call
- impact: 3
- ease: 9
- detail: brief `plan/phases/phase_RV1_pr_review_pipeline.md` (Decisions, "A7 pushes seeded branches, as drafts,
  and deletes them") amends EV1's "planted defects never leave the machine" for the review judge and is marked
  `[T to confirm]`. RV1c shipped (#610). T's 2026-10-19 decision round confirmed every other open default but
  was not asked this one. The seeded replay row below depends on it, since it pushes eight `eval/*` branches.
- next: `/oversight` asks T once; record the answer in the brief (`(T confirmed <date>)` or the change).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-11-12 line=2821 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-10-13 line=2841 -->
### [x] [bug] P-07b's printed "(max 30)" does not cap its paid line (RC2 walk, 2026-10-11) — CLOSED 2026-10-13 (0cd35985: DEAL body-scaled the resolved VITAE lost, 30 became 114; both lines now DEAL it `exact`, unscaled, like "HEAL the damage dealt"; blood-price.engine.test.ts pins the caps at body 19)
- issue: #513
- source: RC2 walk 2026-10-11 (eb75f451, Blood Price test deck, attended; accepted for the v0.2.0 tag by T, D83)
- category: bug
- impact: 8
- ease: 7
- detail: Leg 4 logged P-07b ("DEAL all the VITAE you lost this combat (max 30). EXILE.") paid plays dealing 114 (seq 3063, a Float-Eye at ld-11, after far less than 114 VITAE lost), 114 again on the Doorwarden (seq 3428), 48 and 32. Printed numbers elsewhere scale with stats, but the cap does not scale and 114 is not a scaled 30 either. Printed must equal applied.
- next (`/iterate`): find where the card program resolves "VITAE lost this combat" and its cap in `axiomancer-mechanics/src/Combat/` (P-07b in the Blood Price library); check whether the cap is skipped on the paid line or scaled after capping; pin it with an engine test at the printed cap. Card numbers are D37-held: fix the code to match the printed card, never the card text.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-10-17 line=2850 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-10-13 line=2864 -->
### [x] [bug] A die is spent on a staged card that cannot be played (RC2 walk, 2026-10-11) — CLOSED 2026-10-13 (8efb0375: the die drop, die tap and loose drop skip a card whose PAID line is blocked and refuse loudly with the engine's reason; a card neither of whose lines can be played now, a second copy of a Global included, is refused at the stage)
- issue: #515
- source: RC2 walk 2026-10-11 (eb75f451, Blood Price test deck, attended; accepted for the v0.2.0 tag by T, D83)
- category: bug
- impact: 7
- ease: 7
- detail: Leg 3: above half VITAE, stage Blood Price P-04C (marked "ONLY AT HALF VITAE OR LESS") and drag the WILD die onto it. The die is accepted and goes "spent" with no rejection flash, APPLY does nothing, and the card stayed staged from turn 2 to turn 7 of the Doorwarden fight while every END logged "Refused - only at half VITAE or less." A wrong-colour drop is refused loudly; this one loses the die. Same root as a second copy of a Global staging.
- next (`/iterate`): refuse the die drop (and the stage) when the card's play condition fails, with the same loud reject flash as the colour rule (owner UI doctrine: illegal actions prevented loudly); unstaged cards return to the hand. Mobile combat drop handlers in `axiomancer-mobile/components/combat/`; add a test.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-10-15 line=2873 -->
### [x] [bug] Scarred ("until you next rest at an inn") never clears (RC2 walk, 2026-10-11) — CLOSED 2026-10-15 (3d953081: every rest, inn or camp, mends banked scars; the gloss reads "until you next rest"; hazard-scar-rest-recovery.engine.test.ts pins camp and unmarked rests mending. See the [loop-call] below)
- issue: #561
- source: RC2 walk 2026-10-11 (eb75f451, Blood Price test deck, attended; accepted for the v0.2.0 tag by T, D83)
- category: bug
- impact: 6
- ease: 7
- detail: Leg 4: a lost hazard (ld-4 North Aqueduct) applied Scarred (-5 max VITAE, 302 to 297). Act 1 has no inn. Two rest nodes (ld-10, ld-2) and a reload left max VITAE at 297. In practice the scar is permanent, and the gloss names a place the game does not have.
- next (`/iterate`): decide in code what lifts a scar in Act 1 (any REST node is the reading closest to the gloss), make it so and update the gloss to match; test it. If lifting it needs a design call, file a `[loop-call]` with the choice made.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-10-17 line=2882 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-10-11 line=2897 -->
### [x] [perf] firstScreenMs budget breach: 306 ms vs 303 ms (2026-10-11) — CLOSED 2026-10-11 (afcd727c: a runner artifact. The run was on an Intel Xeon 8573C and the budgets were seeded on an AMD EPYC 9V74. Re-measured on the AMD at 52fabfbf: firstScreenMs 248, lcpMs 288, tbtMs 81, all under budget. Timing budgets now apply only on the seeding CPU)
- issue: #489
- category: perf
- impact: 5
- ease: 5
- detail: the weekly performance audit measured firstScreenMs at 306 ms against a budget of 303 ms. Commit 9ae519f; previous history line at ca2e13d (`docs/reports/perf/history.jsonl`).
- next (`/iterate`): bisect the commits between the two history lines; fix or raise the budget with T.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-10-11 line=2905 -->
### [x] [perf] lcpMs budget breach: 352 ms vs 351 ms (2026-10-11) — CLOSED 2026-10-11 (afcd727c: a runner artifact. The run was on an Intel Xeon 8573C and the budgets were seeded on an AMD EPYC 9V74. Re-measured on the AMD at 52fabfbf: firstScreenMs 248, lcpMs 288, tbtMs 81, all under budget. Timing budgets now apply only on the seeding CPU)
- issue: #490
- category: perf
- impact: 5
- ease: 5
- detail: the weekly performance audit measured lcpMs at 352 ms against a budget of 351 ms. Commit 9ae519f; previous history line at ca2e13d (`docs/reports/perf/history.jsonl`).
- next (`/iterate`): bisect the commits between the two history lines; fix or raise the budget with T.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-10-11 line=2913 -->
### [x] [perf] tbtMs budget breach: 112 ms vs 100 ms (2026-10-11) — CLOSED 2026-10-11 (afcd727c: a runner artifact. The run was on an Intel Xeon 8573C and the budgets were seeded on an AMD EPYC 9V74. Re-measured on the AMD at 52fabfbf: firstScreenMs 248, lcpMs 288, tbtMs 81, all under budget. Timing budgets now apply only on the seeding CPU)
- issue: #491
- category: perf
- impact: 5
- ease: 5
- detail: the weekly performance audit measured tbtMs at 112 ms against a budget of 100 ms. Commit 9ae519f; previous history line at ca2e13d (`docs/reports/perf/history.jsonl`).
- next (`/iterate`): bisect the commits between the two history lines; fix or raise the budget with T.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-10-10 line=2921 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-10-09 line=2936 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-10-11 line=2981 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-10-10 line=2998 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-10-09 line=3011 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-10-10 line=3025 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-09-29 line=3037 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-10-10 line=3057 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-10-11 line=3071 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-09-23 line=3084 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-09-23 line=3100 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-09-23 line=3136 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-10-06 line=3176 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-10-17 line=3191 -->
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
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-10-30 line=1436 -->
- Claims for a second loop: a claims record so two loops or a batch never build the same row: briefed via `/plot` 2026-10-30 as Phase **HW1b** (T: "Build the claims branch"; its trigger, `/heads-down` batches, fired). Brief `plan/phases/phase_HW1_heads_down_gates_and_claims.md` § HW1b.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-10-29 line=1437 -->
- Trace or replace the UNRESOLVED art, now that a public page shows the gap (parked until B8): superseded 2026-10-29 by D115 (T: "The images we use for everything are open source"); nothing is traced or replaced, the records take T's ruling and the DevLog publishes the art. Briefed via `/plot` as Phase **AL1**, `plan/phases/phase_AL1_art_licence_closed.md`.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-10-28 line=1438 -->
- Server-side merges skip the lessons merge driver: check the merged tree before the merge job merges: briefed
  via `/plot` 2026-10-28 as Phase **MD1c** (T folded it into the MD1 plot, PR #1009). Brief
  `plan/phases/phase_MD1_deadlines_merge_driver.md` § MD1c.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-10-19 line=1441 -->
- Mobile scripts spawn `npx` through a shell on Windows (lesson `e2e-export-windows`): briefed
  into Phase VE1a on 2026-10-19 (`plan/phases/phase_VE1_visual_e2e_signal.md` A1: the one
  `ensureWebExport` helper spawns `npx.cmd` with a shell on Windows and its unit test pins the
  options), so the separate `/iterate` tick is not needed.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-10-19 line=1445 -->
- Card evolution (cards that grow or specialise over a run), the pre-revamp `[needs-user-call]` row: retired by
  T on 2026-10-19. It predates the reset and THE CARD HOLD (D37); T can raise it again in a card session.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-10-02 line=1447 -->
- Re-anchor spec.md and VISION.md to the post-refactor product: moot
  (R10b2, 2026-10-02), since R10b rewrote `spec.md`, VISION.md and the
  doctrine against the post-revamp game (2a79e596).
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-09-25 line=1450 -->
- `/world-tuning` still lists rest `healFraction` as a tuning lever: moot,
  since `/world-tuning` was retired in trim T5 (2026-09-25, D10).
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-09-27 line=1472 -->
- The Incompleteness premiseShed: moot, as the row's own 2026-09-27 note says;
  the premise economy went with the purge (D36) and The Incompleteness retired
  with the roster reset (D48).
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-09-28 line=1492 -->
- [score 7.0] Finish Act 1 after the map revamp: a shop on the road, one XP spike, fishing-village's stale pointers, and tests pinned to the real start (rejected via /oversight 2026-09-28): absorbed by the reset: R2 retires the kudan (the XP spike), R3 purges fishing-village and re-pins the tests to the Act 1 start, R5 re-points shops and caches (where Act 1 sells potions is R5's call), and RC's walk checks potions are obtainable.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-09-28 line=1493 -->
- [score 6.5] Reconcile the shipped Drowned Parish opening and its legacy story threads with the new rulings (rejected via /oversight 2026-09-28): moot, since R3 purges fishing-village and its story threads (D53); Act 1's story returns with R11.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-10-12 line=1494 -->
- Measured-balance evidence in the DevLog pipeline (rejected via /oversight 2026-09-28): moot, since the deck-matrix baseline is retired (D57); R12 decides what gets measured. Superseded 2026-10-12: Phase R12a (plotted by T) brings a measurement back as `docs/reports/measured/` with a `/digest` section.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-09-28 line=1495 -->
- Author the Parish's coastal settlements if Phase 44f's brief reads thin (rejected via /oversight 2026-09-28): moot, since the world is Act 1 only (D53) and `/world-spec` was archived in R0 (D58).
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-09-28 line=1496 -->
- Fate Engine P2 — statuses rewrite the enemy's turn (spec 31 §3, §5 #13-18) (rejected via /oversight 2026-09-28): moot, since R2 strips every enemy keyword and affliction (D48) and B2 re-adds statuses one at a time with counters.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-09-28 line=1497 -->
- Affix-provenance labels on ItemCard (mobile) (rejected via /oversight 2026-09-28): moot, since items reset to healing potions and relics (D49).
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-09-28 line=1498 -->
- Character-preset deprecation resolution (mechanics) (rejected via /oversight 2026-09-28): moot, since the presets were purged with the card library (D36) and R7 deletes the one-entry preset file.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-09-28 line=1499 -->
- Enemy stat rewrite to budget-curve compliance (content) (rejected via /oversight 2026-09-28): moot, since R2 cuts the roster to three foes and B2 regrows it against R9's curve.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-09-25 line=1655 -->
- (pass 22) Rebuild the retired tuning/playtest commands (CRITIQUE `[MED]` jot,
  2026-09-25). Real, but its own row says "once mechanics settle". S3 and P1
  rewrite the stat model and the deck, so it re-scores after P1 `[x]`.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-09-27 line=1662 -->
- (pass 23) Ten revamp phases split at ship time since 2026-09-27 (R2, R3,
  R7c, R7e, R10b, R10c and their follow-ons). The briefs undersize work for
  one tick. That is a loop-doctrine question, and loop changes belong to
  R11 (`plan/revamp/loop.md`), so it waits there as an input.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-10-01 line=1666 -->
- (pass 23) B4's contract findings F2 (pre-purge save throw) and F3 (pip
  clamp on VULNERABLE), the memoir chronicle order bug and the `combat-sim`
  default loadout (AUDIT, 2026-10-01/02). Each is one `/iterate` tick, and
  with no phase pickable `/iterate` now runs every tick. They are cited
  above as RC-rehearsal signals, not filed as a phase.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-10-03 line=1680 -->
- (pass 24) Perf audit residue (AUDIT 2026-10-03): the fallback sheet's
  canvas-wide SVG is dormant (no Act 1 map sets `chartTexture`), so it is
  one `/iterate` tick at most; the device proof of the map SVG fix needs
  T's phone and belongs to T, not the loop.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-10-09 line=1697 -->
- (pass 27) `tick-end` telemetry rows never land for a `/march` tick
  (AUDIT `[tooling]`, digest 2026-10-09, impact 7). It is a real bug, and
  `CLAUDE.md` describes the hook as working. But it is one signal, and the
  fix changes how every loop verb closes its tick (its own `tick-end` row
  in the final commit) and touches `.claude/hooks/` and `.claude/settings.json`,
  which are attended. It goes to R11 (`plan/revamp/loop.md`) as an input.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-10-11 line=1735 -->
- (pass 30) The weekly perf audit's three `[perf]` rows (AUDIT
  2026-10-11: firstScreenMs 306/303, lcpMs 352/351, tbtMs 112/100) are
  three findings in one category, but they share one cause and it is not
  the code. The second history line ran on a different CPU (AMD EPYC →
  Intel Xeon, noted in `history.jsonl`), and every timing metric moved
  together, including the engine's ms per combat. `perf-compare.mjs`
  turns drift off on a runner change, but not the budget check, and the
  budgets were seeded from a single AMD run. So each row's "bisect the
  commits" step is the wrong first move. The tool fix (treat a budget
  breach on a runner change the way drift is treated, or re-seed on the
  new CPU) is one `/iterate` tick. Raising a budget is still T's call.
  Not a phase. RC2 does not wait on it: open `[perf]` rows do not block
  that gate.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-10-11 line=1771 -->
- (pass 31) The R11 rewrite (`plan/revamp/loop.md`, `1e08ae16`, `fb320f41`)
  is the large plan drift since pass 30. Its follow-ons are the five
  `[owner]` rows T filed on 2026-10-11, held until the watch ends. No
  further candidate follows from it.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-10-13 line=1786 -->
- (pass 33) `programPlayVM` probing each program line about four extra
  times per view-model build (CRITIQUE `[LOW]` antagonist on #523), next to
  the 2026-10-13 run of combat-board perf commits (`89d328e1`..`1dcc0031`)
  and PF2. Small at today's hand sizes and one engine read to fix: one
  `/iterate` tick, not a phase. Re-score if PF2's Android numbers point at
  the view-model rather than the SVGs.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-11-02 line=1887 -->
- (pass 40) The puzzle chain (HP4f, HP4g, HP2d-HP2f) waits on one attended
  row, HP4e (T plays the thirty). `LIVE_DEADLINES.md` already shows it to T,
  due 2026-11-02, so a candidate would only copy it. The stale
  `loop:opened` issues (#468 and the rest) are already the pass-32 note on
  "Reconcile shipped `[x]` build-plan rows"; unchanged.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-10-27 line=1909 -->
- (pass 42) No candidate filed. Every signal since pass 41 already has a
  home: the plots QL1, DY1 and MD1 (T, 2026-10-27/28) are build-plan rows,
  and the pass-41 candidate "Server-side merges skip the lessons merge
  driver" became MD1c. Spec drift (`breakwater-map.md`'s questline routing,
  `relics.md`'s DF1e relics) is T's and planned.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-10-27 line=1930 -->
- (pass 42) AUDIT's two rows from the 2026-10-27 oversight (the grey
  starters' rename, the shadow review's 418 cancelled runs) are `/iterate`
  work as T filed them.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-10-28 line=1945 -->
- (pass 43) The 2026-10-28 truth run at 6ba3c34 (QL1d) logged 6 drifts and
  filed AUDIT `[content]` rows for bw-8/green-jelly (#1029, #1030); they are
  T's content calls (D88), not a phase.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-12-02 line=42 -->
> **[critique pass 127, 2026-12-02, commit b2ddeb97c] Unattended `/march`
> tick.** `critique:drive` (§3.5), mobile 375x812, 19 screens, 0 nav
> trouble, 0 console/page errors. Read the title and combat-board
> captures. Only the already-filed hand-card DEAL/GUARD/VULNERABLE text
> cut off at hand width reconfirmed, not re-filed. `deploy:check` could
> not finish (it waits on the running march run); every other run on
> main was green. Zero fresh findings this pass.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-12-01 line=50 -->
> **[critique pass 126, 2026-12-01, commit 691abc1c0] Unattended `/march`
> tick.** `critique:drive` (§3.5), mobile 375x812, 19 screens, 0 nav
> trouble, 0 console/page errors. Read the title, combat-board and satchel
> captures. Only already-filed items reconfirmed and not re-filed: the
> satchel filter tabs and the hand-card DEAL/GUARD/VULNERABLE text cut off
> at hand width. Zero fresh findings this pass.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-11-25 line=57 -->
> **[critique pass 121, 2026-11-25, commit 88714df38] Unattended `/march`
> tick.** `critique:drive` (§3.5), mobile 375x812, 19 screens, 0 nav
> trouble, 0 console/page errors. Read the satchel, combat-board and
> rest captures plus every screen's text. Only already-filed items
> reconfirmed and not re-filed: the satchel filter tabs clipping
> "PHIALS"/"SEALED" (pass 119, still Pending) and the hand-card
> DEAL/GUARD/VULNERABLE text cut off at hand width. The `[content]`
> lines on the rest, village, cache and death screens are fixture
> placeholders, not findings. Zero fresh findings this pass.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-09-25 line=67 -->
> **[critique pass 51, 2026-09-25, commit e073bb6e] Unattended `/march`
> tick.** Used the non-MCP `critique:drive` transport (§3.5,
> `CRITIQUE_VIEWPORT=both`), mobile (375×812) and desktop (1280×800),
> against the full 11-screen set (title, onboarding, combat preview,
> live combat-board, exploration hub, dialogue, village, cutscene,
> rest, hazard, late-game hub) — 22 captures, 0 nav trouble, 0
> console/page errors. Read every screenshot directly across both
> viewports. This pass lands right after the T2a trim merge
> (`cb178978`/`e073bb6e` — legacy d20 pipeline + derived-stats cut) and
> its CI-repair follow-up; confirmed no visible regression from that
> work on any of the 11 screens. Previously-filed candidates
> reconfirmed unchanged and not re-filed: the village "Void
> Essence"/"Heart Draught" wearer wording (pass 41, still Pending), the
> dialogue reply-card label echo ("WHAT NEEDS DOING?"/"LEAVE HIM BE.",
> still Pending), the mobile and desktop combat-board's DoT paid-value
> chip mid-token wrap (`SPOILED POULTICE` → "8/p"/"ay", pass 49, still
> Pending; desktop `THE LONG LENT` "Deal 14" chip also still wraps at
> the same card width), the late-game hub's faint unlabeled desktop
> oval (declined per pass 34/39/40, still ambiguous). The relics'
> description-repeats-signature-name pattern (e.g. Gorgon Brand: "A
> blade that turns the argument to stone. Grants The Stilling.") was
> checked against `relic.library.ts` and confirmed to be the
> deliberate house format across all 11 relics, not a copy bug — not
> filed. Zero fresh findings this pass.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-09-25 line=92 -->
> **[critique pass 52, 2026-09-25, commit 2a484f98] Unattended `/march`
> tick.** Used the non-MCP `critique:drive` transport (§3.5,
> `CRITIQUE_VIEWPORT=both`), mobile (375×812) and desktop (1280×800),
> against the full 11-screen set — 22 captures, 0 nav trouble, 0
> console/page errors. Read every screenshot directly across both
> viewports. This pass lands 40 commits after pass 51 (e073bb6e), which
> is entirely the T2a-tail through T5 trim/archive cycle (dead-code and
> stale-doc removal, the Upgradeable-Dice flag collapse, a combat dice
> off-color CI fix, GLYPHS-pilot and Codex-aesthetic cuts) — no surface
> under critique's screen set was touched by any of it, and none shows
> a regression. Previously-filed candidates reconfirmed unchanged and
> not re-filed: the village "Void Essence"/"Heart Draught" wearer
> wording (pass 41, still Pending), the dialogue reply-card label echo
> (still Pending), the mobile/desktop combat-board DoT paid-value chip
> mid-token wrap (pass 49, still Pending), the late-game hub's faint
> unlabeled desktop oval (declined per pass 34/39/40, still ambiguous),
> and the relics' description-repeats-signature-name pattern (confirmed
> deliberate house format, not a bug — pass 51). Zero fresh findings
> this pass.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-09-26 line=112 -->
> **[critique pass 54, 2026-09-26, commit 5d6eca56] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. First pass
> since map revamp M3a moved the new-game start to the Breakwater. The
> title screen copy was never updated for that move (filed MED). Also
> filed LOW: the combat preview prints the opening tell twice.
> Reconfirmed and not re-filed: the DoT chip mid-token wrap (pass 49,
> Pending), the late-game hub's faint desktop oval (declined), and the
> painted "AxiomanceR" wordmark (waits on new art, per bearings).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-09-26 line=122 -->
> **[critique pass 55, 2026-09-26, commit bd517cf9] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route bounces to the title with no save, as before;
> the fixture-booted late-game hub covers that screen). 24 commits after
> pass 54: map revamp M3b/M3c, T's calls D30-D35 (#394), and the title-line
> fix. Re-verified: pass 54's MED title finding now reads "Your path begins
> on the coast, at a windmill above the breakwater." at both viewports
> (fixed at `1f5fa3b3`/`048eef75`; the row still needs moving to Done).
> Filed MED: D33 reworded two of fishing-village's "breakwater" lines, but
> its arrival scene, Old Marrow's quest offer, the quest text and a gate
> fight still send the player to "the breakwater", which is now the Act 1
> map they walked first. Reconfirmed and not re-filed: the combat
> preview's doubled opening tell (pass 54, Pending), the DoT chip
> mid-token wrap (pass 49, Pending; desktop "Dea"/"14", "POIS"/"8/p"/"ay"),
> the late-game hub's faint desktop oval (declined), and the relic
> "Grants X" echo (pass 53, Pending).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-09-27 line=140 -->
> **[critique pass 56, 2026-09-27, commit 16fb2990] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save; the
> fixture-booted late-game hub covers that screen). 12 commits after pass
> 55: map revamp M3d (the Lantern Deep) and M3e (fishing-village after Act
> 1), the card hold (D36-D38), and two baseline re-stamps. No new map
> surface is in the screen set yet, and none of the 11 screens shows a
> regression. Housekeeping: moved pass 54's title row to Done, since it
> was fixed at `1f5fa3b3` and verified on screen twice. Filed MED: all six
> hazard intros narrate the player in the third person as "he", while
> every other narrated screen says "you". Checked and not filed: the
> late-game hub states the travel instruction three times, but the chip
> fades after 5 s (`exploration/index.tsx:47`). The chart also shows
> empty space past the sheet edge, which is the deliberate no-clamp trade
> documented at `MapCanvas.tsx:323`. Reconfirmed and not re-filed: the
> fishing-village "breakwater" lines (pass 55, Pending; the arrival and
> quest strings are unchanged), the combat preview's doubled opening
> tell (pass 54, Pending), the DoT chip mid-token wrap (pass 49,
> Pending; desktop "POIS"/"8/p"/"ay"), and the relic "Grants X" echo
> (Pending).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-09-27 line=162 -->
> **[critique pass 57, 2026-09-27, commit 409b72bf] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save; the
> fixture-booted late-game hub covers that screen). 14 commits after pass
> 56. Only M4 (the Lantern Deep's vault door into the Aporia) touched
> product. The rest were M5's map docs, the stat-model plan (D39-D42),
> three zero-diff steward passes, a digest and a baseline re-stamp. The
> Aporia door is not in the screen set, and none of the 11 screens shows a
> regression. Checked and not filed: the combat preview's five
> identically labelled "PHASE N · SURGES" rows are the Brine Hag's real
> sequence, not a render bug. The late-game hub's GRACE meter is not
> filed either, because T6 removes GRACE (D39). The mobile hand fan's
> "CHILBLA IN ..." wrap is the ratified two-line-then-ellipsis rule
> (Done, burn-day 3.13). Reconfirmed and not re-filed: the six hazard
> intros' "he"/"his" (pass 56, Pending), fishing-village's "breakwater"
> lines (pass 55, Pending), the doubled opening tell (pass 54, Pending),
> the DoT chip mid-token wrap (pass 49, Pending; desktop "Dea"/"14",
> "POIS"/"8/p"/"ay"), and the relic "Grants X" echo (Pending). Zero fresh
> findings this pass.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-09-27 line=183 -->
> **[critique pass 58, 2026-09-27, commit 36238fd8] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save; the
> fixture-booted late-game hub covers that screen). 22 commits after pass
> 57: T6 (alignment, philosophy and GRACE removed), S3 (stat scaling), P1
> (the purge: the player library is the grey office) and the keyword
> audit. The hand is now A Plain Blow / Ward / Word, and the hazard intro
> says "you" (pass 56's row is Done at `9cf50a65`). Filed MED: T6 ungated
> the four "observer recognition" replies along with the rest, so a first
> meeting with Old Marrow offers "sees who you have become" and answers
> "since we last spoke". Filed MED: A Plain Word, in every starting hand,
> shows its FREE VULNERABLE as "×24" beside its paid "+60%". Checked and not
> filed: the Brine Hag's "shakes off 4 PLEA" is live, because the starting
> Suppliant's Ring applies PLEA; "THE LEDGER" tab is the memoir, not the
> deleted alignment Ledger. Reconfirmed and not re-filed: the DoT/debuff
> chip mid-token wrap (pass 49, Pending; now also desktop "VUL"/"+6"/"%" on
> A Plain Word), fishing-village's "breakwater" lines (pass 55, Pending;
> Marrow's offer unchanged), the doubled opening tell (pass 54, Pending),
> and the relic "Grants X" echo (Pending).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-09-28 line=204 -->
> **[critique pass 59, 2026-09-28, commit 5ebc7c13] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save; the
> fixture-booted late-game hub covers that screen). 41 commits after pass
> 58. Almost all are plan and loop work: THE REVAMP (D46-D64), R0's
> archive of the content stewards, and the keyword purge (D45). Product
> changes are small: the VULNERABLE percent presenter change, the purged
> glyphs and six retired NPC lines. None of the 11 screens shows a
> regression. Old Marrow's first meeting now offers only "WHAT NEEDS
> DOING?" and "LEAVE HIM BE."; the observer replies are gone. Updated, not
> re-filed: pass 58's A Plain Word row is only half-fixed. The presenter
> now emits "+24%", but `compactFree` drops the "%", so the card face
> reads "+24" beside the paid "+60%" at both viewports (evidence added to
> the row). Reconfirmed and not re-filed: fishing-village's "breakwater"
> lines (pass 55, Pending; Marrow's crab offer at `maps.ts:62` is
> unchanged), the doubled opening tell (pass 54, Pending), the relic
> "Grants X" echo (Pending), and the desktop "VUL"/"+6"/"%" and "GUAR"
> wrap on the hand faces (the `plan/AUDIT.md` row "Post-purge: a staged
> A Plain Word wraps +25% mid-token"). Checked and not filed: the rest
> fixture greys out THE CUT for two reasons, an empty purse and a deck at
> its floor, but prints only the floor. That state is the fixture's
> starting point, not one a player earned. Zero fresh findings this pass.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-09-29 line=228 -->
> **[critique pass 60, 2026-09-29, commit 2d918845] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save; the
> fixture-booted late-game hub covers that screen). 16 commits after pass
> 59: R1 (tooling reset), R2a/R2b (the enemy roster down to three foes,
> the keyword code gone) and R3a (deep stair and vault door sealed,
> northern maps parked). The unfixtured fight is the Brine Hag, one of
> the three survivors, and her preview and board render cleanly at both
> viewports. None of the 11 screens shows a regression. Filed MED: after
> R3a, every state fixture except `fresh-start` boots onto fishing-village
> or a parked map. So five of the six fixture-booted screens show places
> no player can reach, and none shows Act 1. Three of those fixtures sit on
> the map R3b deletes. Updated, not re-filed: pass 58's A Plain Word row
> still reads "+24" beside "+60%" at both viewports (`compactFree`
> unchanged). Checked and not filed: the village shop's Clarity Serum
> ("CLEARS AFFLICTIONS") has nothing to clear now that R2a stripped the
> afflictions, and the relics' "GRANTS …" lines point at purged keywords.
> The ratified item and relic phases own both (`plan/revamp/items.md`
> carrier sweep; R4). Reconfirmed and not re-filed: the doubled opening tell
> (pass 54, Pending), fishing-village's "breakwater" lines (pass 55,
> Pending; R3b deletes the map), the relic "Grants X" echo (Pending), and
> the desktop "VUL"/"+6"/"%" wrap on the hand faces (the `plan/AUDIT.md`
> post-purge row).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-09-29 line=253 -->
> **[critique pass 61, 2026-09-29, commit 0be3bb1c] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 12
> commits after pass 60: R3b (fishing-village purged), R3c (Act 1 hygiene,
> shillings) and R4 (ten GUARD 5 signature placeholders, The Open Hand
> befriend). The rest and late-game-hub fixtures now stand on the
> Breakwater, and both render cleanly at both viewports. Filed MED: the
> Breakwater's two inn rests (`bw-9`, `bw-13`) are described as paid
> lodging, but the rest screen offers REST as "Sleep where you stand.
> Free." Updated, not re-filed: pass 60's fixture row is half addressed
> (dialogue, village, cutscene and hazard still boot onto parked maps);
> pass 58's A Plain Word row still reads "+24" beside "+60%". Checked and
> not filed: the village shop now sells three relics under three different
> "GRANTS ..." names that all "RAISE GUARD 5 FOR 4 CONVICTION." at 35s to
> 45s. That is D47's deliberate placeholder ("keep the names, flat cost",
> `plan/revamp/relics.md` R4), and B1 (owner-led) replaces it. Every
> relic-selling market sits on a parked map, which the `plan/AUDIT.md` row
> "Act 1 has no shop" already tracks. The pass 55 fishing-village
> "breakwater" row is now moot, since R3b deleted the map; `/iterate` can
> close it. Reconfirmed and not re-filed: the doubled opening tell (pass
> 54, Pending).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-09-30 line=276 -->
> **[critique pass 62, 2026-09-30, commit 3293e959] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 15
> commits after pass 61: R5 (healing potions only) and R6a (hazard reset),
> plus plan rows for D68-D71. The Glen Market's stall now carries only the
> Minor Healing Potion among consumables, with VITAE copy that reads
> cleanly. Filed MED: on the 375-wide phone the combat rail's five-mark
> phase ledger stacks as a vertical column under the hand. Reconfirmed and
> not re-filed: pass 61's inn-rest wording, pass 60's fixture row (the
> hazard capture is still caverns' Flooded Undercroft, so R6a's honest
> reward screen has not been seen by the critique lens), pass 58's A Plain
> Word "+24" beside "+60%", and pass 54's doubled opening tell.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-09-30 line=290 -->
> **[critique pass 63, 2026-09-30, commit aea7593b] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 14
> commits after pass 62: R6b (the minimal hazard deck) and the engine
> purge R7a-R7c, plus the R7e plan row. No screen shows a regression from
> the purge. Filed LOW: on the 375-wide phone the two corner medallions
> cover the effect rows of the fan's two end cards, which are the only
> cards the fan does not cover. Reconfirmed and not re-filed: pass 62's
> phase ledger column, pass 61's inn-rest wording, pass 60's fixture row,
> pass 58's A Plain Word "+24" beside "+60%", and pass 54's doubled
> opening tell. Checked and not filed: on desktop the hand faces of A Plain
> Ward and A Plain Word wrap their paid chips mid-token ("GUAR" / "12",
> "+6" / "%"). That is the `plan/AUDIT.md` row "Post-purge: a staged A
> Plain Word wraps +25% mid-token", seen here on the hand face as well as
> the staged card, so its fix should cover both. The combat preview's
> "they telegraph WHAT, not their stance", the board's "NO STANCE" and
> "Punishes HEART / Yields to BODY" chips are stance UI that R7d removes.
> The Glen Market's three GUARD 5 relics are R4's placeholders, and R7e
> strips them.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-01 line=311 -->
> **[critique pass 64, 2026-10-01, commit c46565c3] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 15
> commits after pass 63: R7c2-R7c3 (engine purge), R7d-R7d2 (stance
> removal), R7e (the parked world's content) and D73. No screen shows a
> regression from them. Filed LOW: with stance gone, the threat sequence's
> four collapsed rows read "PHASE n · ATTACKS" word for word and hide the
> rising damage. Housekeeping: moved three rows to Done. Pass 60's fixture
> row is fixed by R7e (every gated capture is on the Breakwater now). Pass
> 54's doubled tell went with R7d's stance hint. Pass 55's fishing-village
> row has been moot since R3b deleted the map. Reconfirmed and not
> re-filed: pass 63's corner medallions over the end cards ("Dea" under
> END), pass 62's phase ledger column, pass 61's inn-rest wording, and pass
> 58's A Plain Word "+24" beside "+60%". Checked and not filed: the staged
> dialogue, shop and cutscene print R7e's placeholder copy, which is
> deliberate (D58). The mobile and desktop hazard captures show different
> hazards (Cracked Cliff Path, The Famine March) from the same fixture,
> because the hazard is drawn per arrival. The desktop hand's mid-token
> chip wraps are the AUDIT row pass 63 cited.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-01 line=332 -->
> **[critique pass 65, 2026-10-01, commit a6ee8167] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 13
> commits after pass 64: R7e2 (the relic strip), B4 (the card-rules
> inventory, docs only), R8 (mobile cleanup, grey card art, app label) and
> R9 (progression retune). No screen shows a regression from them. R8's
> paintings now sit on all three grey cards at both viewports. Filed LOW:
> the Minor Healing Potion restores 10 VITAE (15 below half) against
> starting pools of 160-170. It costs 12 shillings and heals about a
> quarter of what the free rest gives (43). Reconfirmed and not re-filed:
> pass 64's identical "PHASE n · ATTACKS" headers, pass 63's corner
> medallions over the end cards ("Deal" under END), pass 62's phase ledger
> column, pass 61's inn-rest wording ("Sleep where you stand. Free."
> under the customs-house line), and pass 58's A Plain Word "+24" beside
> "+60%". Checked and not filed: the painted "AxiomanceR" wordmark now
> sits beside R8's "Miserere Mei, Deus" launcher label and the load
> screen's "miserere mei, deus". The wordmark waits on new art, as
> before. The mobile hub's dark band above the chart is the documented
> no-clamp trade (pass 56). The Cut's footnote names the deck floor but
> not the empty purse. One reason is enough to explain a disabled door.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-02 line=354 -->
> **[critique pass 66, 2026-10-02, commit 630c40fa] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 14
> commits after pass 65: R9a (fight checkpoint), D74's rehearsal plan,
> R10 (every colour a theme token) and R10b-R10b2 (docs only). R10 is the
> one change that could show on screen. No screen shows a colour
> regression at either viewport: foe bar, dice, card faces, shop, rest,
> hazard frame and hub chrome read as in pass 65. Housekeeping: moved the
> burn-day "reload taken DURING a live encounter" row to Done. R9a shipped
> its shape (a), and engine and mobile tests pin the re-offer. A reload
> mid-fight is out of the transport's reach, so it was not seen on screen.
> Reconfirmed and not re-filed: pass 65's Minor Healing Potion "RESTORES
> 10 VITAE" against 160-170 pools, pass 64's identical "PHASE n · ATTACKS"
> headers, pass 63's corner medallions over the end cards, pass 62's phase
> ledger column, pass 61's inn-rest wording, and pass 58's A Plain Word
> "+24" beside "+60%". Zero fresh findings this pass.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-02 line=372 -->
> **[critique pass 67, 2026-10-02, commit 0a5a3199] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 13
> commits after pass 66: R10c, R10c2 and R10c3 (docs and code comments
> only) and a consolidate pass. None of it touches a screen, and no
> screen changed: the combat board, rest, hazard and late-game hub read
> as in pass 66 at both viewports. Reconfirmed and not re-filed: pass
> 65's Minor Healing Potion "RESTORES 10 VITAE" against 160-170 pools,
> pass 64's identical "PHASE n · ATTACKS" headers, pass 63's corner
> medallions over the end cards, pass 62's phase ledger column, pass
> 61's inn-rest wording, pass 58's A Plain Word "+24" beside "+60%", and
> the desktop "VUL"/"+6"/"%" and "GUAR"/"12" chip wraps (the
> `plan/AUDIT.md` row "Post-purge: a staged A Plain Word wraps +25%
> mid-token"). Zero fresh findings this pass.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-06 line=388 -->
> **[critique pass 68, 2026-10-06, commit 534b93f6] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 19
> commits after pass 67: the RC walk fixes, R10d (tutorial removal), the
> RC cut (D76) and the map perf pass (each road in its own strip). The
> hub draws its roads on the sheet at both viewports with no visible
> regression, and the first-fight coach card no longer appears on the
> combat board. Filed two LOW rows on the hazard route-select screen:
> the mobile top strip runs its three segments together, and the opening
> hand's names are clipped by the next card again. Reconfirmed and not
> re-filed: the RC walk row (the hub footer's "the paths close as you go
> deeper" is still item 1), pass 65's Minor Healing Potion, pass 64's
> identical "PHASE n · ATTACKS" headers, pass 63's corner medallions,
> pass 62's phase ledger column, pass 61's inn-rest wording, pass 58's
> A Plain Word "+24" beside "+60%", and the desktop "VUL"/"+6"/"%" and
> "GUAR"/"12" chip wraps (`plan/AUDIT.md`).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-07 line=406 -->
> **[critique pass 69, 2026-10-07, commit 60d52715] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 12
> commits after pass 68, mostly critique fixes. Re-verified on screen:
> the hub footer now reads "every path beside trodden ground stays open
> — tap a glowing node to travel." at both viewports (RC walk item 1),
> and the mobile combat rail's ledger reads "PHASE 1/5 · R1 · T1" on one
> row. Filed two LOW rows: the map legend is 8px text with no backing
> plate over the engraving, and the desktop main menu stretches its
> rows 1232px wide under an empty upper half. Reconfirmed and not
> re-filed: pass 68's hazard top strip and clipped hand names, pass 65's
> Minor Healing Potion, pass 64's identical "PHASE n · ATTACKS"
> headers, pass 63's corner medallions, pass 61's inn-rest wording, and
> the desktop "GUAR"/"12" and "VUL" chip wraps (`plan/AUDIT.md`).
> Checked and not filed: the mobile hub's black band above the sheet
> (the documented no-clamp trade, pass 56).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-07 line=424 -->
> **[critique pass 70, 2026-10-07, commit 560de043] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 13
> commits after pass 69. Re-verified on screen: the desktop main menu
> now holds its heading and rows in one centred 520px column, the map
> legend sits on its smoked plate, and the threat headers read "PHASE 2
> · ATTACKS · 16". Filed two LOW rows on the pre-fight preview: on
> desktop its threat rows stretch edge to edge under a centred portrait,
> and an opened phase repeats the header's figure as "(+11 damage)".
> Reconfirmed and not re-filed: pass 68's hazard top strip and clipped
> hand names, pass 65's Minor Healing Potion, pass 63's corner
> medallions, pass 61's inn-rest wording, and the desktop "GUAR"/"12"
> and "VUL" chip wraps (`plan/AUDIT.md`). Checked and not filed: the
> mobile title's ~180px black band between the art and the tagline (the
> documented `contain` trade in `TitleScreen.tsx`), and the fixture
> dialogue/cutscene placeholder lines (fixture content, not shipped).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-08 line=442 -->
> **[critique pass 71, 2026-10-08, commit 3c58c902] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 13
> commits after pass 70. Re-verified on screen: the desktop combat
> preview holds the foe and its threat rows in one centred column, an
> opened phase reads "(11 damage)" unsigned, the inn's REST reads "A bed
> for the night, on the house.", the hazard hand fan names every card
> whole ("PILGRIM'S BLESSING", "SURE FOOTING"), and the mobile hazard top
> strip keeps its segments apart. Filed a MED voice row (the Creeping Rot
> hazard's `scenario` line still says "his arm"; the pass 56 fix and its
> test cover `intro` only) and a LOW desktop row (the rest and shop rows
> stretch edge to edge, so a price sits ~1200px from its name).
> Reconfirmed and not re-filed: pass 65's Minor Healing Potion, pass 63's
> corner medallions, and the desktop "GUAR"/"12" and "VUL" chip wraps.
> Checked and not filed: the mobile hazard top strip now ellipsizes its
> instruction to "CHOOSE TO PROC…" (the pass 68 fix's accepted trade);
> the mobile hub's black band above the sheet (the no-clamp trade, pass
> 56); the mobile title's black band (`contain` trade); and the fixture
> placeholder lines in dialogue, cutscene and village (fixture content,
> not shipped). The desktop hazard route panels are also full width but
> carry a three-column threshold grid that uses the width, so they are
> left out of the LOW row.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-09 line=466 -->
> **[critique pass 72, 2026-10-09, commit 19459d23] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 12
> commits after pass 71. Re-verified on screen: the rest and settlement
> screens hold their rows in one centred 520px column on desktop, with
> the price beside its name. Filed one LOW visual row: the settlement
> screen's kicker and its TAKE THE ROAD bar sit on the 28px vignette
> frame, not inside it. Reconfirmed and not re-filed: pass 65's Minor
> Healing Potion ("RESTORES 10 VITAE" against "RESTORES 43 VITAE" at
> rest), pass 63's corner medallions ("Dea" under END on mobile), RC
> walk item 9 (the mobile hazard fan's PILGRIM'S BLESSING "RE-CAST +D"
> clipped), and the desktop "GUAR"/"12" and "VU"/"+" chip wraps
> (`plan/AUDIT.md`). Checked and not filed: the main menu's empty upper
> half at both viewports (`MainMenu.tsx` seats the column at the bottom
> on purpose; filling the space would take art); the mobile title's
> black band (`contain` trade) and the mobile hub's black band above the
> sheet (no-clamp trade, pass 56); the cutscene's SKIP straddling the
> frame corner (a corner control, readable); and the fixture placeholder
> lines in dialogue, cutscene and village (fixture content, not shipped).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-10 line=487 -->
> **[critique pass 74, 2026-10-10, commit f91bc9e8] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 12
> commits after pass 73. Re-verified on screen: the desktop hand lays its
> five cards side by side with every paid column showing, and the desktop
> hazard route select holds one centred column. Filed a MED row: that
> same desktop fix now shows the long-standing paid-column wrap on every
> A Plain Word, which reads "VU…" / "+6" / "0%" (the `plan/AUDIT.md`
> post-purge row, raised here because the fan used to hide it). Filed a
> LOW row: the desktop title's three-step scrim draws two hard horizontal
> seams across the art, one through the king's crown and one through his
> beard. Reconfirmed and not re-filed: pass 73's mobile hub black band,
> pass 65's Minor Healing Potion, pass 63's corner medallions, and RC
> walk item 9 (the mobile hazard fan's PILGRIM'S BLESSING "RE-CAST +D"
> under IRON GRIP). Checked and not filed: the main menu's empty upper
> half (bottom-seated on purpose), the mobile title's black band
> (`contain` trade), and the fixture placeholder lines in dialogue,
> cutscene and village (fixture content, not shipped).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-10 line=507 -->
> **[critique pass 75, 2026-10-10, commit 720ca33d] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 18
> commits after pass 74. Re-verified on screen: both desktop A Plain Word
> cards print "VULNERABLE" and "+60%" whole, the desktop title's scrim
> fades with no seam through the king, and the mobile map plate meets the
> pane's top edge with no black band. Filed a MED row: the mobile hub
> opens the Breakwater at the zoom-out floor (about 0.15x), so the 44px
> node markers draw at about 6px and "tap a glowing node" has almost
> nothing to tap. Filed a LOW row: a hazard hand card with a two-line name
> clips its paid row's effect line ("RE-CAST +DIE", "DRAW 2") at its own
> bottom edge, on desktop where no card overlaps it. Reconfirmed and not
> re-filed: pass 65's Minor Healing Potion, pass 63's corner medallions,
> and RC walk item 9. Checked and not filed: the main menu's empty upper
> half (bottom-seated on purpose), the mobile title's black band
> (`contain` trade), the mobile hazard strip's "CHOOSE TO PROC…" (pass 68
> trade), and the fixture placeholder lines in dialogue, cutscene and
> village (fixture content, not shipped).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-11 line=527 -->
> **[critique pass 76, 2026-10-11, commit 69971f5c] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors (the cold
> `exploration-hub` route still bounces to the title with no save). 13
> commits after pass 75, and none of them changes a screen in the set
> apart from the hazard crack overlay's highlight offset (`7c256e72`). The
> route cards' crack strokes draw as before, and the capture logs no
> `translateX`/`translateY` warning. Reconfirmed and not re-filed: pass
> 75's mobile hub zoom floor (the Breakwater's nodes still draw as specks
> at 375 wide), pass 75's hazard hand-card effect-line clip (desktop
> PILGRIM'S BLESSING "RE-CAST +DIE", SURE FOOTING "DRAW 1"), pass 65's
> Minor Healing Potion, pass 63's corner medallions, and RC walk item 9.
> Checked and not filed: the customs-house line "The clerk takes
> shillings, not names" above a FREE rest (pass 61's fix chose "on the
> house", which squares the two), the main menu's empty upper half
> (bottom-seated on purpose), the mobile title's black band (`contain`
> trade), the mobile hazard strip's "CHOOSE TO PROC…" (pass 68 trade), and
> the fixture placeholder lines in dialogue, cutscene and village (fixture
> content, not shipped). Zero fresh findings this pass.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-11 line=547 -->
> **[critique pass 77, 2026-10-11, commit cb1f6e41] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 22 commits
> after pass 76. Most of them are off the screen set: Blood Price revision
> 2 and its relics, card programs on the board (no program card in the
> fixture hand), the pacing sim, the dev menu, Open Vein's TETHER order,
> the Doorwarden's ramp, and the cache/Anvil plate fix (neither screen is
> in the set). On screen, the Brine Hag board's hand still reads A Plain
> Word "+24%" free / "VULNERABLE +60%" paid and A Plain Blow "Deal 12",
> both whole on desktop. Reconfirmed and not re-filed: pass 75's mobile
> hub zoom floor, pass 75's hazard hand-card effect-line clip (desktop
> BALANCE POLE "RE-CAST +DIE", SURE FOOTING "DRAW 1"), pass 65's Minor
> Healing Potion, pass 63's corner medallions, and RC walk item 9. Checked
> and not filed: the free row naming its effect by glyph alone ("+24%"
> beside the VULNERABLE glyph, "+4" beside the GUARD shield). That is the
> card face's own grammar, the same on every card, not a regression. Also
> checked and not filed: the customs-house line above a FREE rest, the main
> menu's empty upper half, the mobile title's black band, the mobile hazard
> strip's "CHOOSE TO PROC…", and the fixture placeholder lines. Zero fresh
> findings this pass.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-11 line=568 -->
> **[critique pass 78, 2026-10-11, commit a944d1a3] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 14 commits
> after pass 77; two touch the screen set. The hub's map node marks hold
> their 28px floor (pass 75's zoom-floor row, fixed in e6970c5c) and read
> clearly at both viewports. On desktop the hazard hand's utility cards now
> print their whole effect line ("DRAW 1", "DRAW 2", fixed in 05665523).
> That fix was vertical. On the mobile hazard (Hunted by Bandits), Read the
> Wind's effect line is cut short sideways by an ellipsis, so one fresh
> LOW is filed. Reconfirmed and not re-filed: pass 65's Minor Healing
> Potion, pass 63's corner medallions ("Dea" under END), and RC walk item
> 9. Checked and not filed: the cold `/(tabs)/exploration` capture landing
> on the title (the drive opens it with no save, by design) and the
> fixture placeholder lines. One fresh finding this pass.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-12 line=583 -->
> **[critique pass 79, 2026-10-12, commit f2065459] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 21 commits
> after pass 78; the one that touches the screen set is #499, the new
> title sequence (the Doré shore plate, the "Miserere Mei, Deus" wordmark
> carried from splash to menu). Three fresh LOWs, all on that screen: the
> faded title copy stays in the accessibility tree under the menu, the
> drive captures the title before its 2.65s intro reaches EMBARK, and the
> desktop menu rows overhang the 464px plate. Checked and not filed: the
> cold `/(tabs)/exploration` capture landing on the title (no save, by
> design), the fixture placeholder lines, the hazard strip's "CHOOSE TO
> PROC…" and the hub's "tap a glowing node" hint (RC2 walk item 13).
> Three fresh findings this pass.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-12 line=597 -->
> **[critique pass 80, 2026-10-12, commit 01d3ce8d] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 15 commits
> after pass 79, all loop and plan work (R11 reopening the loop); none
> touches app or engine code (only the mechanics lexicon and CLAUDE.md),
> so every screen matches pass 79. Reconfirmed and not re-filed: pass
> 79's three title LOWs (the drive still captures the wordmark alone at
> 0.7s; the desktop menu rows still overhang the plate), pass 65's Minor
> Healing Potion ("RESTORES 10 VITAE, 15 BELOW HALF"), and pass 63's
> corner medallions over the mobile fan's end cards. Checked and not
> filed: the cold `/(tabs)/exploration` capture landing on the title (no
> save, by design), the fixture placeholder lines, the mobile hazard
> strip's "CHOOSE TO PROC…" (pass 68 trade), and the desktop combat
> board's card faces (no chip wraps mid-token). Zero fresh findings this
> pass.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-13 line=613 -->
> **[critique pass 81, 2026-10-13, commit 63c8a6f1] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 23 commits
> after pass 80: R12a (measured truth) and CS1 (card-spec lint) plus
> telemetry and digest. No `axiomancer-mobile` change; the one engine
> edit that touches play code (`walkAct1` now also returns
> `fightLevels`) is read only by the measurement, so every screen
> matches pass 80. Reconfirmed and not re-filed: pass 79's title LOWs
> (the desktop menu rows still overhang the plate), pass 65's Minor
> Healing Potion ("RESTORES 10 VITAE, 15 BELOW HALF"), and pass 63's
> corner medallions over the mobile fan's end cards. Checked and not
> filed: the cold `/(tabs)/exploration` capture landing on the title (no
> save, by design), the mobile hazard strip's "CHOOSE TO PROC…" (pass 68
> trade) and the hub's "tap a glowing node" hint (RC2 walk item 13).
> Zero fresh findings this pass.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-13 line=629 -->
> **[critique pass 82, 2026-10-13, commit 330ec3e2] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 12 commits
> after pass 81: RH1 (roster-health lenses, a mechanics CLI and its
> engine test), the R12a truth run, expand pass 32 and telemetry. No
> `axiomancer-mobile` change and no play-code edit, so every screen
> matches pass 81. Reconfirmed and not re-filed: pass 79's title LOWs,
> pass 63's corner medallions over the mobile fan's end cards. Checked
> and not filed: the inn's "takes shillings" scene line beside REST's
> "on the house" (pass 72's chosen copy), the dialogue fixture's
> placeholder lines, and THE CUT dimmed at the 10-card floor (its reason
> prints beneath it). Zero fresh findings this pass.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-14 line=642 -->
> **[critique pass 84, 2026-10-14, commit dd61ec90] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 39 commits
> after pass 83: GS1 (Globals stack), BT2a (one card face, D91) and SF1
> (SACRIFICE floor) merged. The live combat board was read but nothing
> filed on it: BT2b (board layout, D92) is rewriting the fan, footer,
> portrait and END, so the mobile hand cards running under the portrait
> and END medallions belong to that PR (same root as pass 63's corner
> medallions row). Reconfirmed and not re-filed: pass 83's capture-settle
> row (fourth die still airborne in both `04-combat-board.png`), pass
> 82's inn-line and THE CUT floor calls, the unfixtured exploration hub
> bouncing to the title (no state, by design). Two fresh findings.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-14 line=655 -->
> **[critique pass 85, 2026-10-14, commit 93f05dfe] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 16 commits
> after pass 84: BT2b (combat board layout, D92: footer dock, full-width
> hand, intent top-left) merged as #529, plus the pr-resolve fix (#526).
> The only play-code change is the combat board, so the pass read the
> live board closely; every other screen matches pass 84. Pass 63's
> corner-medallion and the fan-hint rows are gone (closed by #529).
> Reconfirmed and not re-filed: pass 83's capture-settle row (fourth die
> still tilted in both `04-combat-board.png`), pass 84's sealed node mark
> (claimed by #528) and village "12s" price, the antagonist's VITAE
> double-announce row. Checked and not filed: the covered fan cards
> cutting their names and effect rows (each card is whole when lifted)
> and the top-left intent reading "−11" (D92 placement). Three fresh
> findings.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-14 line=673 -->
> **[critique pass 86, 2026-10-14, commit eb4b804b] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 12 commits
> after pass 85: the sealed node mark (#528) and the village SHILLINGS
> prices (#531) merged, plus expand pass 34. Verified on screen: the
> stalls read "12 SHILLINGS" at both viewports, and every road on the
> walked sheet now ends on a mark. Reconfirmed and not re-filed: pass
> 83's capture-settle row (fourth die still airborne), pass 85's Blow
> FREE pill and dock VITAE width (claimed by #534 and #535), the
> unfixtured exploration hub bouncing to the title. Banner placed below
> the archive note, not after pass 85, so it does not touch the lines
> #534 and #535 rewrite. One fresh finding.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-14 line=686 -->
> **[critique pass 87, 2026-10-14, commit a397d3a0] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 17 commits
> after pass 86: the Blow FREE pill (#534), the dock VITAE cap (#535),
> the drive settle (#537), the ledger label (#539), forge SHILLINGS
> (#541), union merge moves (#543) and the hazard springs (#545).
> Verified on screen: the title is captured at full opacity with EMBARK
> lit, all four dice sit flat in both `04-combat-board.png`, and both
> A Plain Blow cards carry a "+4" sword pill. Pass 83's capture-settle
> row is closed by #537. Reconfirmed and not re-filed: the unfixtured
> exploration hub bouncing to the title, the legend's SEALED key (pass
> 86 row), the Minor Healing Potion (pass 65), the covered fan cards
> cutting their names on a phone (each is whole when lifted). One fresh
> finding: on desktop the capped VITAE column leaves END beside it, not
> at the right.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-15 line=702 -->
> **[critique pass 88, 2026-10-15, commit 1df5499e] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 13 commits
> after pass 87: PF4 (no exploration map under live combat, #553), the
> size and area/review PR labels, the repo rename and expand pass 35.
> PF4 is not on screen here: the drive opens `/combat-encounter` on its
> own, not through the hub's overlay. Every other screen matches pass 87.
> Reconfirmed and not re-filed: pass 87's desktop END row (END still at
> x~440-550), the unfixtured exploration hub bouncing to the title, the
> top-left intent column far from the foe on desktop (D92 placement,
> pass 85), the covered fan cards cutting their names and effect rows
> on a phone (each is whole when lifted). One fresh finding: the board's
> phase line is 9px, does not scale, and spells ROUND and TURN as "R"
> and "T".

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-15 line=717 -->
> **[critique pass 89, 2026-10-15, commit 2927472f] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 14 commits
> after pass 88: the dock END row (#555), the HUD phase line (#557),
> the SACRIFICE-floor announce (#559) and the any-rest scar mend
> (#562). Verified on screen: desktop END sits at the far right, and
> the phase line reads "PHASE 1/5 · ROUND 1 · TURN 1" in both
> viewports, so pass 87's and pass 88's rows are closed. The scar mend
> is not on screen (the rest fixture carries no scar); its rest-shelter
> comment and the Scarred desc ("until you next rest") agree with it.
> Reconfirmed and not re-filed: the unfixtured exploration hub bouncing
> to the title, the mobile hazard strip's "CHOOSE TO PROC…" (pass 68
> trade), the legend's SEALED key (pass 86 row), the covered fan cards
> cutting their names on a phone. One fresh finding: the rest and cache
> screens' line "The node is spent the moment you stopped here" mixes
> tenses.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-16 line=734 -->
> **[critique pass 90, 2026-10-16, commit 6b5e2b6d] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 14 commits
> after pass 89: the combat route and the overlay-era delete (CR1a,
> CR1b), the level curve (LV1), the parent-replay eval (EV1b), Sentry
> perf (PF3) and two plots. No screen in the set changed shape; the
> drive opens `/combat-encounter` on its own, so CR1b's route is not on
> screen, and the SELF level-up modal is not in the set. Reconfirmed
> and not re-filed: pass 89's "you stopped here" tense row (both rest
> captures), the unfixtured exploration hub bouncing to the title, the
> mobile hazard strip's "CHOOSE TO PROC…" (pass 68 trade), the legend's
> SEALED key (pass 86 row). One fresh finding: after LV1 the late-game
> hub's Sage reads LVL 15 with 680 VITAE, a pool no level-15 pilgrim
> can reach.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-16 line=749 -->
> **[critique pass 91, 2026-10-16, commit ef1d1dd3] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 19 commits
> after pass 90: the hazard puzzle engine (B3a-B3d, no screen yet),
> EV1c/EV1d, the dev-section collapse and map wheel zoom (#590), and the
> RV1 plot. Only #590 reaches a screen in the set. Reconfirmed and not
> re-filed: pass 90's level-15 Sage at 680 VITAE (both hub captures),
> pass 89's "you stopped here" tense row (both rest captures), the
> unfixtured exploration hub bouncing to the title, and the mobile hazard
> strip's "CHOOSE TO PROC..." (pass 68 trade). One fresh finding: the map
> gesture line still reads "drag · pinch" on desktop, where #590 made
> the mouse wheel the zoom.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-17 line=762 -->
> **[critique pass 92, 2026-10-17, commit c49902c7] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 19 commits
> after pass 91: B3e hazard demo puzzles (dev-menu board, not in the
> set), the /dev menu slim, RV1a verify-gate, the map gesture line
> (#598) and the preset stat curve (#600). Confirmed fixed: pass 90's
> level-15 Sage now reads 290/290 VITAE in both hub captures, and the
> desktop chart reads "drag · scroll to zoom". Reconfirmed and not
> re-filed: pass 89's "you stopped here" tense row (both rest captures),
> the unfixtured exploration hub bouncing to the title, and the mobile
> hazard strip's "CHOOSE TO PROC..." (pass 68 trade). Two fresh
> findings, both born of #598: the transport's mobile viewport reports a
> mouse, so mobile captures now show the desktop gesture line; and the
> desktop hub and hazard still tell a mouse player to "tap".

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-18 line=777 -->
> **[critique pass 93, 2026-10-18, commit 1a0e7b58] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 12 commits
> after pass 92: the drive's touch context (#606), pointer-neutral verbs
> (#604), the RV1b shadow reviewer and telemetry. Confirmed fixed: the
> mobile hub capture now reads "drag · pinch" and desktop keeps "drag ·
> scroll to zoom"; the desktop hub drawer reads "choose a glowing node"
> and the hazard hand "CHOOSE A CARD TO READ IT". Reconfirmed and not
> re-filed: pass 89's "you stopped here" tense row (both rest captures),
> the desktop title menu overhanging its plate (Pending, PR #614 open),
> the unfixtured exploration hub bouncing to the title, and the mobile
> hazard strip's "CHOOSE TO PROC..." (pass 68 trade). Two fresh
> findings: the cutscene still prints "· tap ·" to a mouse player, the
> remainder #604 did not reach; and the CONVICTION caption under the
> rune column's ◆ chip is 6px with font scaling off.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-18 line=793 -->
> **[critique pass 94, 2026-10-18, commit 757d79ff] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 15 commits
> after pass 93: the cutscene pointer verbs (#621), the CONVICTION
> caption (#618), the desktop title menu plate (#614), the Global copy
> label (#616), the VITAE double announce (#612), the B3e2 live puzzle
> UI (dev board, not in the set), RV1c and the HP1 plot. Confirmed
> fixed: the cutscene reads "· continue ·" at both viewports, the
> desktop title menu sits inside its plate, and the CONVICTION caption
> under the rune column's chip is legible at both viewports. Checked and
> not filed: the faint strokes across the hazard risk-route card are the
> deliberate `Cracks` overlay (`RouteSelect.tsx`), and the threat rows'
> "PHASE n · ATTACKS · N" is the 2026-10-07 resolution. Reconfirmed and
> not re-filed: pass 89's "you stopped here" tense row (both rest
> captures), the unfixtured exploration hub bouncing to the title, and
> the mobile hazard strip's "CHOOSE TO PROC..." (pass 68 trade). Zero
> fresh findings this pass.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-19 line=811 -->
> **[critique pass 95, 2026-10-19, commit 5b2059cb] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 19 commits
> after pass 94: HP1a, HP1b and HP1c (hazard puzzle engine: no bin,
> signed costs; the puzzle board is a dev surface, not in the set), the
> HP2/HP3/CT1/RS1 plots, the deadline reminder and the measured truth
> runs. None of it reaches a screen in the set, and none of the 22
> captures shows a regression against pass 94. Checked and not filed:
> UNBROKEN OATH printing "DRAW 2" on both lines of the desktop hazard
> hand is its data (`drawBase` = `drawPowered`, a gold major effect in
> `hazard.content.ts`). Reconfirmed and not re-filed: pass 89's "you
> stopped here" tense row (both rest captures), the unfixtured
> exploration hub bouncing to the title, the mobile hazard strip's
> "CHOOSE TO PROC..." (pass 68 trade), and the covered fan cards
> cutting their names on a phone (pass 88; whole when lifted). Zero
> fresh findings this pass.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-19 line=828 -->
> **[critique pass 96, 2026-10-19, commit 01b69c66] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 14 commits
> after pass 95: HP1c2 (cost card rules), HP2a (card audit pool), HP3a
> (puzzle roll and draw), a CI fixture fix and the measured truth runs.
> All of it lands in the hazard puzzle engine and its dev board
> (`/devpuzzle`, not in the set); the one live-screen diff is
> `HazardOverlays.tsx` naming its 1700ms roll timeout
> `DICE_ROLL_OVERLAY_MS`, no behaviour change. No capture shows a
> regression against pass 95. Reconfirmed and not re-filed: the village
> Minor Healing Potion row, the exploration legend's SEALED key, the
> covered fan cards cutting their names on a phone (pass 88), and the
> mobile hazard strip's "CHOOSE TO PROC..." (pass 68 trade). Zero fresh
> findings this pass.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-19 line=843 -->
> **[critique pass 97, 2026-10-19, commit c9e41d58] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 14 commits
> after pass 96: HP3b (puzzle rerolls replay the cast tumble), HP1d,
> RV2, the potential-assets seal, the VE1 and TP1 plots and the measured
> truth run. The one live-component diff is `HazardBoard.tsx` taking an
> optional `dieRolls` prop that only the dev puzzle board passes, and
> `TumblingDie` now wrapping the shared `DieTumble`; the live hazard tray
> and cast interstitial render as before. No capture shows a regression
> against pass 96. Reconfirmed and not re-filed: the rest/cache tense
> row, the village Minor Healing Potion row, the exploration legend's
> SEALED key, the covered fan cards cutting their names on a phone (pass
> 88), the mobile hazard strip's "CHOOSE TO PROC..." (pass 68 trade) and
> the unfixtured exploration hub bouncing to the title. Zero fresh
> findings this pass.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-20 line=859 -->
> **[critique pass 98, 2026-10-20, commit f8058ad6] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 22 commits
> after pass 97: VE1a (one shared web export), VE1b (the web ready
> signal), HP2b and HP2c (dev puzzle board, not in the set), the TP1a
> title plate docs, the RV review fixes and a labyrinth e2e race fix.
> The one live-app diff is `_layout.tsx` setting `data-axm-ready` once
> the fonts settle; no player-facing screen changed, and the title,
> combat, board, hub, village, dialogue, cutscene, rest and hazard
> captures show no regression against pass 97. Reconfirmed and not
> re-filed: the rest/cache tense row, the village Minor Healing Potion
> row, the covered fan cards cutting their names on a phone (pass 88),
> the mobile hazard strip's "CHOOSE TO PROC..." (pass 68 trade) and the
> unfixtured exploration hub bouncing to the title (now caught on the
> boot splash). One fresh finding, born of VE1b: the onboarding capture
> no longer waits out the menu's fade-in, so both viewports show the
> CHRONICLE menu ghosted under the title plate.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-21 line=877 -->
> **[critique pass 99, 2026-10-21, commit 02f94d07] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 13 commits
> after pass 98: HP4a to HP4d (the thirty candidate hazard puzzles,
> decision pressure and the dev board's candidate groups, none of it in
> the set), IT1a (item glyph resolver; satchel, not in the set), ML1a,
> OV1b and the DL1/UP1/ML1/OV1 plots. No player-facing screen in the set
> changed, and the title, combat, board, hub, village, dialogue,
> cutscene, rest and late-game hub captures show no regression against
> pass 98. No fresh row: the one new observation (the hazard route
> select caught mid-stagger, its risk route and right-hand fan cards
> ghosted at both viewports) shares pass 98's root cause, so it is
> folded into that row, which is raised MED to HIGH because the lens is
> now blind on three screens. Reconfirmed and not re-filed: the
> rest/cache tense row, the village Minor Healing Potion row, the
> covered fan cards cutting their names on a phone (pass 88), the
> mobile hazard strip's "CHOOSE TO PROC..." (pass 68 trade), the
> per-arrival hazard draw (pass 64), and the unfixtured exploration hub
> caught on the boot splash.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-25 line=897 -->
> **[critique pass 101, 2026-10-25, commit 83975010] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 13 commits
> after pass 100: the hazard strip fit (#901), the rest/cache tense
> (#912) and the hazard seed (#916) fixes, EM1 and AW1a (measurement and
> the Act 1 walk audit, not in the set), and the plot PRs. The hazard
> strip, hand fan and route cards render whole at both viewports, and
> the rest screen reads in one tense. One fresh row (LOW, a11y): the
> combat preview's "forfeit the path" line under WITHDRAW. Reconfirmed
> and not re-filed: the covered fan names on a phone (pass 100, waiting
> on T's BT2a call), the village Minor Healing Potion row, the map
> legend's SEALED key, and the customs-house "takes shillings" line
> above the free inn REST (pass 72's chosen copy).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-26 line=911 -->
> **[critique pass 102, 2026-10-26, commit 4b316aa2] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 12 commits
> after pass 101: BC1 (board cues: your own INFERNO, the BLIZZARD cut,
> END on a dead tray, the float timing) and SG1 (no starting ring), plus
> the plot PRs (LR1, EQ2, SG1 rework, IO1, RW1, PH1, TQ1, BC1). The BC1
> cues need an Elementalist fight or an all-MISS tray, and the set's
> Float-Eye opening board shows neither; its intent pill, chips, hand
> and footer dock render as in pass 101 at both viewports. SG1 leaves no
> mark on the fresh hub. No fresh row. Reconfirmed and not re-filed: the
> WITHDRAW sub-line contrast (pass 101), the covered fan names on a phone
> (pass 100, waiting on T's BT2a call), and the customs-house "takes
> shillings" line above the free inn REST (pass 72's chosen copy).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-26 line=925 -->
> **[critique pass 103, 2026-10-26, commit 79ecad63] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 13 commits
> after pass 102: RW1b (the cache's card offer prints its face), PH1a-c
> (the playtest session tool), IO1a/IO1c (iOS beta config and submit),
> the lane-creator skill and the plot PRs (ER1, LR1e, SB1). The only
> player-facing diff is `app/cache/index.tsx`, and `/cache` is not in
> the set, so RW1b shipped unseen by any pass: one fresh row (LOW,
> process). The 11 screens render as in pass 102 at both viewports.
> Reconfirmed and not re-filed: the WITHDRAW sub-line contrast (pass
> 101), the covered fan names on a phone (pass 100, waiting on T's BT2a
> call), the village Minor Healing Potion row and the map legend's
> SEALED key.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-27 line=939 -->
> **[critique pass 104, 2026-10-27, commit f7f5530f] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 46 first-parent
> commits after pass 103 (LR1e relics, EQ2a relic slot, art CLI fixes,
> the truth run). Zoomed crops of the small numerals found one fresh
> row: Pirata One's zero is a barred slab that reads as an 8, and three
> screens print a live 0 in it (MED, comprehension). Reconfirmed and not
> re-filed: the covered fan names on a phone (pass 100), the WITHDRAW
> sub-line contrast (pass 101), the `/cache` gap (pass 103), the village
> Minor Healing Potion row and the map legend's SEALED key. The
> pre-fight "PHASE n · ATTACKS · N" header was checked against its
> 2026-10-07 resolution and left alone.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-27 line=952 -->
> **[critique pass 105, 2026-10-27, commit 02372412] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 12 first-parent
> commits after pass 104: IT1b (T's relic icons with colour accents on
> the item cards), DF1a/DF1b (the Defender's spikes engine, verbs and
> keywords, with no card in the starter hand), the expand pass and two
> truth runs. IT1b's only surface is the satchel's item cards, and no
> screen in the set opens the satchel, so like RW1b's cache face it
> shipped unseen. That is the `/cache` row's cause again, not a new one:
> the row now names the satchel too and is raised LOW to MED. No fresh
> row. Reconfirmed and not re-filed: the barred zero ("◆ 8 CONVICTION",
> the rest screen's "PURSE 8"), the covered fan names on a phone, the
> WITHDRAW sub-line contrast, the village Minor Healing Potion row and
> the map legend's SEALED key. The dialogue and cutscene "A placeholder
> line." and the "Fixture Shop" names are the fixtures' own content, not
> findings.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-28 line=969 -->
> **[critique pass 106, 2026-10-28, commit 4edd5433] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 24 first-parent
> commits after pass 105: the pass-104 zero fix (#1005), DF1c-DF1e (the
> Defender's spikes board, cards and relics), QL1's map-scoped kills,
> three `plot` merges and the truth runs. The fix reached its three named
> readouts (CONVICTION reads "◆ 0", the rest PURSE reads "0"), but an
> enlarged crop of the hazard route ladder shows "RI 28" for a threshold
> of 20: the same barred zero, in a style the fix did not touch. A grep
> finds about a dozen more numeric styles still in `FONTS.gothic`. Filed
> as one MED row for the sweep and a guard, not one per screen. Reconfirmed and not
> re-filed: the covered fan names on a phone, the WITHDRAW sub-line
> contrast, the `/cache` and satchel gap, the village Minor Healing
> Potion row and the map legend's SEALED key. No screen in the set shows
> a Defender card or relic, so DF1d/DF1e also shipped unseen. That is the
> same coverage gap as the `/cache` row, so it gets no new row.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-28 line=986 -->
> **[critique pass 107, 2026-10-28, commit bf5bae72] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), full 11-screen
> set: 22 captures, 0 nav trouble, 0 console/page errors. 19 first-parent
> commits after pass 106: QL1a-QL1c (the quest kind, step rules and the
> new `/quest` screen), DY1a-DY1d (the death rule, the revive and its new
> `/death-return` screen, the dying skull on the combat panes), MD1a/MD1b
> (merge tooling) and the truth runs. No regression on any of the 11
> screens. Both new routes are off the set: `/quest` has a registry
> fixture (`apprentice-staged-quest`, `arrive` pushes it) and
> `/death-return` has a `?preview=1` dev view, yet neither is a SCREENS
> entry, and no fixture boots the board dying, so the DY1d skull went
> unseen too. That is the `/cache` row's cause a fourth pass running, so
> the row names both routes and is raised MED to HIGH; no fresh row.
> Reconfirmed and not re-filed: the barred zero sweep, the covered fan
> names on a phone, the WITHDRAW sub-line contrast.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-28 line=1002 -->
> **[critique pass 108, 2026-10-28, commit 850ce863] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), the full 15-screen
> set for the first time (#1033 added `/cache`, the satchel, `/quest` and
> `/death-return`): 30 captures, 0 nav trouble, 0 console/page errors. 21
> first-parent commits after pass 107: QL1d (Breakwater quest steps),
> QL1g (the death seam), DY1c (hazard death), DL2a/DL2b and MD1c (tooling)
> and the truth runs. No regression on the 11 known screens. Three rows
> filed, all on the newly reached screens: the cache's column runs the
> full desktop width where rest and quest cap at 520 (MED), TAKE THE GOODS
> hides the rolled goods while the card offer prints its face (LOW), and a
> satchel item tile on desktop is a 390px black well round a 28px glyph
> (LOW). Checked and not filed: `/death-return` prints "[content] YOU
> FELL" and a "[content]" body on purpose (`death-return.copy.ts`; the
> copy waits on T, D88); `/quest` shows the fixture's placeholder giver
> line and step name (fixture data, not shipped copy); the satchel's
> "bare" WEAPON/ARMOR slots (RC2 row 16, accepted). Reconfirmed and not
> re-filed: the barred zero sweep, the covered fan names on a phone, the
> WITHDRAW sub-line contrast, the mobile hub's black band (the no-clamp
> trade).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-29 line=1022 -->
> **[critique pass 109, 2026-10-29, commit 1250f1d9] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), the 15-screen set:
> 30 captures, 0 nav trouble, 0 console/page errors. 16 first-parent
> commits after pass 108: the cache column and goods reveal, the satchel
> tile width, the gothic figures, the WITHDRAW contrast, the opening-hand
> recorder and #1046 (the map plate always covers the pane). Pass 108's
> three rows read as fixed in the captures. Three rows filed: on desktop
> the level-15 hub opens with the pilgrim's own node above the frame
> (MED), TAKE THE GOODS prints two identical potions as two chips where
> the satchel says x6 (LOW), and the cache's card offer is rolled from
> `Math.random`, not the cache seed, so the two viewports offered
> different cards (LOW). Checked and not filed: `/death-return`'s
> "[content]" copy and `/quest`'s fixture lines (on purpose, as pass
> 108); the Minor Healing Potion's "15 BELOW HALF" (open LOW row);
> THE CUT dimmed with only the deck floor named while the purse is also
> 0 (the floor is the binding reason). Reconfirmed and not re-filed: the
> covered fan names on a phone (waits on T).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-29 line=1040 -->
> **[critique pass 111, 2026-10-29, commit 3a8c0821] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), the 15-screen set:
> 30 captures, 0 nav trouble, 0 console/page errors. 13 first-parent
> commits after pass 110: IT2 (T's potion icons, #1088), the Merciful
> plan PRs and the docs drift fix. The satchel's Healing Potion tile now
> draws the red-liquid flask at both viewports; no regression elsewhere.
> Two rows filed: the hub's footer line still tells a desktop player to
> "tap a trodden one" (LOW), and the quest pay prints "+40 XP" over
> "+10 shillings" in two cases (LOW). Checked and not filed: the cache's
> goods chips stay text-only beside the new icon (IT2's brief does not
> name the cache); `/death-return` and `/quest` placeholder copy (on
> purpose, as pass 108). Reconfirmed and not re-filed: the covered fan
> names on a phone, the Anvil label twice, the rest "full" twice, the
> cache's repeated potion chips.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-10-30 line=1055 -->
> **[critique pass 112, 2026-10-30, commit 0f0727a8] Unattended `/march`
> tick.** `critique:drive` (`CRITIQUE_VIEWPORT=both`), the 15-screen set:
> 30 captures, 0 nav trouble, 0 console/page errors. 12 first-parent
> commits after pass 111: HD1a (the mechanics residue: the shop reducer
> deleted, the Breakwater's Anvil villages named), the Merciful plan PRs,
> the lane-creator spells plan and a measured truth run; nothing under
> `axiomancer-mobile/` changed, and every capture matches pass 111. One
> row filed: the satchel's purse prints "⚜ 75", a mark no other screen
> uses, and its PURSE and BURDEN · STONE labels are typed into the screen
> (LOW). Checked and not filed: `/death-return` and the fresh hub's
> "[content]" quest lines and the "Player" name (placeholder content,
> D88); "STONE" as the burden unit (voice, and the tooltip explains it).
> Reconfirmed and not re-filed: the covered fan names on a phone, the
> Anvil label twice (its desktop row still sits under the pinned TAKE THE
> ROAD bar), the rest "full" twice, the cache's repeated potion chips,
> the hub's "tap a trodden one", the quest pay's two cases.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/notes.md section=- date=- line=1 -->


Defaults taken: migration 0008 was the next free number; the cron's clock is `controller.scheduledTime`; child deletes also filter on `source IN ('sim','harness')`, so a stray `human` row sharing a bot run id is kept rather than deleted with the run.

Live proof (first cron log line, `GET /v1/play-runs?source=sim` with no run older than 14 days) is a post-merge step after `backend-deploy` runs.

- Shipped as HP6a in #1280 (merge c3c717f68) before the nexus v2 cut-over (NX1d), which carried the v1 brief into spec 110 with this chunk still open. This file closes it after the fact; no code changes.

- `pickChapterHazardPuzzles` (hazard-puzzle.pick.ts) and `BREAKWATER_HAZARD_PUZZLES` (World/Continents/Coastal-Village/breakwater-puzzles.ts) shipped; the report ends with the six-node table, written by `npm run puzzle:sim`.
- Defaults: one node takes the middle of the window; a window too small for `n` throws; the pick re-sorts the rows with `compareHazardPuzzleCurveRows`, so a curve passed in any order gives the same picks.
- The table is node id to candidate id. After any HP4e cut or a change to the sim, re-run `npm run puzzle:sim` and copy the six-node table into `BREAKWATER_HAZARD_PUZZLES`; the pick test fails until it matches.
- 110.1 was treated as done (shipped in #1280); its close file rides in #1317.

- `state/hazard/puzzle-node-actions.ts` holds the puzzle on `hazard.puzzle` (never saved); `beginHazardAction` opens it when the node is in `BREAKWATER_HAZARD_PUZZLES` and no hazard id is pinned. `/hazard` renders `HazardPuzzleNodeBoard` (stakes card with the one goal, then the dev board with no route select); the run driver and the dev skip play it with `noisy-greedy`.
- Measure: the `bw-h4` walk passes (`state/e2e/hazard-puzzle-node.engine.test.ts`); `npm run sim:run -- --policy wanderer --runs 10 --seed 1` gave 10 chapter-clears, every run playing all six puzzles.
- Defaults: a pinned hazard id (option, `__AXM_HAZARD_ID__`, or the unified minigame config) keeps the three-round board, so dev entries and every Playwright harness that injects the default pin (smoke, critique, playtest) keep the old board at bw-m2; the smoke routes `hazard-puzzle-stakes` and `hazard-puzzle-node` drop the pin. The node is spent when its arrival resolves, as an old hazard's is (the held road opens on arrival, not on confirm); a reload mid-puzzle returns to the move's checkpoint, so the same puzzle opens again. New fixture `l30-cw-hazard-arrive` (cw-3) pins an old-board arrival.
- The new smoke routes have no committed baseline: CI's restamp writes them (Windows renders differ from the Linux baselines).

- Defaults taken under the loop: `RunRoadOption` also carries `distanceToStory` (the rusher needs "nearest the story's next step", which a one-road `story` flag cannot measure); `PLAYER_WITNESS` keeps greedy's `id` (`'greedy'`) because the `CombatSimPolicyId` union lives in `combat.sim-policies.ts`, left untouched; hazards are listed as the hazard library (any hazard node draws any hazard, by seed), hazard-crossing loot is not enumerated; `story` on a road is the current step's targets plus unspent held nodes plus an unbeaten boss.
- Retro: `src/CLI/e2e/cli.process-smoke.engine.test.ts` timed out (spawnSync ETIMEDOUT) inside a loaded full `verify` on this Windows box and passed alone; timing only, no code cause.

- The rows are counts for T to read; nothing grades the game from them (D57). `run-pacing` time is nodes resolved, since the sim has no clock.

- Defaults taken: `measuredTruthCells` takes `worn` (`'grey-pair'` by default, `'none'`) and `bareLanes`; every deck and
  family wears the grey pair through `wearGreyPair`, so the `grey even` column is the "grey even, grey pair worn" column;
  a control deck `grey+bare` (the grey deck with nothing worn, `MEASURED_BARE_LANES`) sits after the half-upgraded deck
  and each deck entry carries its `worn`; `renderLatest` names the column and marks each deck's loadout; the act-1 door
  fixtures wear the pair and `bw-k2` joins the excused-free set (it wins about 99% with the pair worn).
- Met here: the `stand-in-still-worn` footgun in 136.6's close and the `special-needs-a-weapon` one in 136.5's close;
  `Combat/combat.grey-sword.ts` and its `GREY_SWORD_STAND_IN` / `wearGreySword` exports are deleted.
- The run appended one `history.jsonl` line whose cells all moved (the pair is worn), so the next measured-truth run
  compares against it and files no drift for this change.

- Defaults taken: a wear from the ItemModal clears the picked row after it commits (so the next wear does not silently
  replace the same row); the 55% column rule applies below 900 pt (tablet included), the wide layout above is
  unchanged; the row glyph box shrank 40 to 34 pt, the gap and side padding 8 to 6 pt, so "Elementalist's Brooch" fits
  the narrower column unellipsed even when its row is picked (the picked border is 2 pt); the superseded
  `EquipmentDock.S3-sheet-C11.test.tsx` (slot column flexes) is deleted, its contract replaced by the rewritten
  portrait-box test.

- Defaults taken: a satchel tile on a touch device lifts after a 220 ms hold (on web, after 10 pt of movement), so the
  satchel list still scrolls under a swipe; a dock row lifts after 10 pt everywhere, so its tap and long press stay;
  the refusal line ("Only a relic fits RELIC I.") sits under the rows and clears after 2.4 s; a worn relic dragged from
  its satchel tile onto another relic row moves it (`moveRelic`) rather than wearing it twice; the satchel list is lit
  while a worn piece is dragged; built inline by the worker (no separate builder agent).

- Defaults taken: the library exports `weaponLibrary`, `armorLibrary` and `equipmentLibrary` (both) beside
  `EQUIPMENT_LANE` (the eight lane pieces only; the grey pair is absent), `greyPair()` and `wearGreyPair(character)`;
  the grey pair is worn and also carried in the inventory as copies (the satchel lists only inventory rows, so a worn
  piece missing from it could never be listed or kept on take-off); the pre-run shell (no character) wears nothing;
  `buildStagePlayer` wears the whole grey pair through `wearGreyPair`, and the mobile sim now fights the player as they
  stand (a new run wears the pair); the dice test players that kept a bare weapon wear the library blade alone; the dev
  item chips gained a weapons-and-armor row and the by-id lookup resolves them (carried while the grey pair holds the
  slots); `combat.grey-sword.ts` stays for the measured-truth cells and the act-1 door fixtures.

- Defaults taken: one presenter (`state/presenters/equipment-effect-line.ts`) words every piece (`equipmentEffectLine`,
  `equipmentEffectParts`, `specialFaceText`, `equipmentFiredText`); the satchel row and the dock row print the line
  (a signet relic keeps "grants ..."), the detail card gets an EFFECT block in place of the empty stat block; a fired
  piece is a player-side log line with no float, and a glyph chip beside the rune column (`CombatGear.tsx`) pulses and
  counts its firings in its label; the dice tray's BOON gloss and die a11y label read the worn weapon's payload
  (`vm.specialGloss`), the old Conviction figure from `dieGear` is no longer read by any surface.
- Not done, named: the SELF screen has no effect line (its worn rows carry no sub-label today); the blacksmith copy
  still says a BOON "pays its conviction payload".

- Defaults taken: `EQUIPMENT_DROP_TUNING` lives in `Items/equipment-drop.ts` with the pool and the roll (`equipmentDropPool`,
  `rollEquipmentDrop`, `carriedPieceIds`), and carries the shop fields (`shopCount` 2, `shopPrice` 40) for 136.9; the elite
  piece rolls on top of the relic roll and is not the whole reward (the XP, loot and card draft stand), queued on
  `/item-reward` under "DROPPED BY"; a befriended elite hands one at 100% under "GIVEN BY"; the cache roll is opt-in
  (`rollCacheReward` takes a `carrier`, the hazard puzzle passes none) on its own seed stream, so no seed's consumables move;
  `qualifiesForItemRewardScreen` now also says yes to a piece with an `effect` (a weapon or armor has no stat line or
  signature, so a quest-paid one would have been silently granted inline).

- Defaults taken: the stock is rolled when the village event resolves (`villageEquipmentShopFor`, seeded by the run and the node like the card shop, drawing `EQUIPMENT_DROP_TUNING.shopCount` ids from `equipmentDropPool`) and rides on the pending event as `equipmentShop`, only on a village that has a card shop; an empty pool omits the counter; `buyVillageEquipment` charges `shopPrice` and grants the piece unworn through `grantItem`; `VillageVisit.boughtEquipmentIds` is optional so older visit literals still type; the screen section sits under the card shop and above the Anvil, a row per piece (sprite, name, slot, price) in the counter's `wareRow` style; each row also shows the shared `equipmentEffectLine` (136.7 had merged); the game CLI's village menu does not list the counter yet.

- Defaults taken: `checkFaceGrammar(cards, keywords?)` takes an optional atlas word set (the fence passes every atlas row; without it the capitalised words the cards print stand in), so the one-argument contract still holds; it reads `faceLines(card)`: FREE and PAID from `cardLinesText` (the discard rider included), or a Global's `text` and `paidDelta`, never the trigger opener or the "In play 3 turns." stand-in; one violation per card, keyed by card id; the closed lists (entities, logic words, `spent`) and `RETIRED_FORMS` sit in `Cards/card-rules.ts`; `checkTextOrder` compares the first appearance of each step keyword (a keyword after `=`, `your`, `foe's`, `has` or `each` is a value, not a step) with `recordVerbs`'s call order under both probe queries, judging only keywords both sides have; plain cards have no program, so only the grammar reads them; base cards only, as the sibling rules. Today: 123 of 123 library cards pinned under `face-grammar`, 0 under `text-order`. The fixture's new rows carry the reason "pinned at CF1a: today's wording, rewritten to docs/card-voice.md by CF1b".

- Built inline by the pilot worker (no Workflow tool in a worker), gated by the lead's gate.
- A4: 0 `face-grammar` and 0 `text-order` rows in `card-rules.exemptions.json`; the reseed also dropped two rows the rewrite fixed (`complexity-budget bp-e-04c`, `global-template el-e-06a`). Every `run` body is byte-for-byte except Callus (DEAL X FREE or PAID) and the Global type change (`ProgramGlobal.free`/`paid`/`paidDelta` became one `run`). A pin test prints the voice's twelve worked examples exactly (`card-rules.engine.test.ts`).
- A5: `KEYWORD_GLOSS` gains `Discard` (always random, a cost); `Vulnerable` reads "VULNERABLE 25% means 25% more damage from every hit"; the systems glossary gains READING A LINE (left to right, debuffs land on the foe), HALF YOUR VITAE (half or less) and ELEMENTS, and GLOBAL says "3 turns played FREE, the whole combat played PAID".
- A10: `checkGlobalTemplate` lost its PAID-change clause; `faceLines` and `checkTextOrder` read the one Global effect.
- Defaults taken (T rules on the PR): DISCARD got an atlas row as a Rule keyword (it names the discard pile, so the budget skips it); 49 words the closed lists could not cover are accepted as "Pending T" (`docs/card-voice.md` §3, `FACE_PENDING_*` in `card-rules.ts`); the SACRIFICE trigger prints `When you SACRIFICE X:`; the face projection ends each program line with `. Costs 1 die.` and joins a discard rider with `. `; the lane bots' vocabulary skips CONVICTION (now printed in capitals by three lanes).

- Built inline by the pilot worker. A6: the twelve sample cards each print their whole PAID line at 10px in at most three rows with nothing clipped on the 120 by 176 hand card, measured in the web export (before/after in the PR). A7: a Global's small face wears a GLOBAL plate where the FREE pill sits, no FREE line and no duration; its large face states "3 turns played FREE, the whole combat PAID".
- The small face renders `face.paidLine` (`paidFaceLine` in `combat.cards.ts`): Bebas capitals for keywords, numbers and X, IM Fell for the logic words, sized by `paid-line.engine.ts` (10px, down to 8px for a line that needs more than three rows). The die cube rides the ledger's top-right corner. The large face keeps its keyword-and-value row.
- Fixed from the 137.2 review: a Global's projected PAID text no longer doubles its full stop; the HEAL-times-a-board-number headline reads "HEAL varies". Stat-scaled grey cards now print the voice (`DEAL 6`, `VULNERABLE 35% for 2 turns`) at every stat, and a plain DEAL no longer carries a generated "over its run".
- Defaults taken: the small face drops the stat-family tint on its numbers (the whole line is final numbers); the deck tab stays a row list (it never drew the small face); 31 of 123 library lines are longer than 44 characters and a few (the longest 109) need the 8px floor and still clip a third row, the large face prints them whole.

- Built inline by the pilot worker. A8: `PlayerSettings.cardText` (`'words'` default; a save without it reads `words`, no schema version change) with a "Card text: Words / Glyphs" row under TEXT SIZE; glyph mode changes only each printed keyword's form on the small face, and the open card shows the glyph beside the word in both modes. A9: every printed keyword has a glyph (bar VITAE, CONVICTION and HOLDS, system words that stay words) (`components/keyword-glyphs/`, one component per keyword behind `KEYWORD_GLYPH_COMPONENT`, labelled with the keyword's word, coloured by category from `HUE.glyph*`); a test pins that the set equals the capital words the library prints, bar VITAE.
- The mock's twelve glyphs are ported as drawn (MERCY a laurel); the other nine (HEAL, WAIVE, STORM, FROZEN, DRAW, THORNS, REFLECT, RETRIEVE, RADIANCE, YIELDING) are drawn here in the same hand and each differs from every other glyph.
- The Measure, run once (Sonnet, no tools, faces plus legend plus glossary, 23 lines per mode, glyphs given as shape names with a legend): 0 confident wrong readings in both modes; mean confidence 4.13 (words) and 4.09 (glyphs). The table is in the PR body.
- Defaults taken: colours by category as fixed hues, HEAL green, STORM yellow, EXILE salmon; the large face reads its glyph from the headline keyword or, when the headline is the whole line (`Deal 9`), the value's first word.

- Built inline by the pilot worker. A11: the 17 pending logic words moved into `FACE_LOGIC_WORDS` and the 32 pending content words into `FACE_CONTENT_WORDS` in `card-rules.ts`; both pending sets and their check in `faceLineIssues` are gone, and `checkFaceGrammar`'s header names the closed lists without a pending clause. `docs/card-voice.md` §3 gains the logic rows (`+` between two values included) and a closed content list beside `spent`, each word with a library example; the "Pending T" heading and paragraph are deleted.
- A unit test pins a formerly pending logic word (`+`), a content word (`debuffs`) and `this` passing, and a stranger word still failing. No card text changed; the exemptions fixture needed no reseed.
- Defaults taken: T's "For now, approve them all" read as every one of the 49 words, with no word reworded. `only` joins the table with its one library use, `(foe only)`, noted as the line 137.6 (CF1f) rewords away.

- Built inline by the pilot worker. Re-measured every library PAID line (base and every upgrade level, words and glyphs, with the die-and-colon lead) after e1d1fe8de: ten cards were over three rows at 10px, not three.
- Reworded to fit in the closed word lists, no `run` body or number changed: Repaid in Kind, Pin with Lightning, Shed the Shell, Call Back a Kindness, Not Yet (`go` joins the closed words), Shatter the Frost (`for each spent`, T's pick).
- Two effect changes by T's ruling (2026-11-01), against A12's "no run body changes": Boil to Steam's INFERNO is now ordinary (`c.inferno(x)` instead of foe-only), so it burns both sides by its own rule, and its lines print `BLIZZARD 2, INFERNO 1` and `Spend all your INFERNO. For each: BLIZZARD 2, INFERNO 2. EXILE`. Stay the Hand reads `its next attack deals N less` (`its` and `deals` join the closed words); no run change.
- `paid-line.fit.engine.test.ts` fails any card over three rows unless it is in `PARKED_FOR_T`, and fails a parked card that now fits. Still parked: Boil to Steam and Stay the Hand (four rows at 10px in words, T picked the wording), Uneven Trade (T allows it), Feeding Mark (waits on a keyword T is designing). A12 stays open for those four.

- Fired by T through `/bug`, fix now. A13: both faces print `f.paidLine` through `PaidLineText`; the old headline (`keywordGlyph`, `keywordText`, `paidValueFor`, `kwColor`, `tintFor`) and the staged card's dead `heroOverride` are gone. `armedValue` and the VM's `keyword`, `heroText` and `familyGlyph` fields stay, since the presenter's tests and other readers use them.
- Defaults taken: the large line prints at 15 to 17 px by width (`largePaidLineSize`); a keyword with no glyph (VITAE, CONVICTION, HOLDS) stays a word in Glyphs mode, as on the small face; the colon takes the same ink as the line; no Asap lane entry, because the plot and its close land in one PR.

- A14: an opened card shows no Global duration line, no meta strip and no system notes. Removed: `durationLine` and its `combat-card-face-duration` block in `CombatCardFace`'s large branch; the meta strip and the rarity pip row (`detailMetaRow`) in the combat detail; the meta line in `DeckCardDetailOverlay` and on the `DeckCardTile` list tile (stance dot and strip); the system-notes block and its `systemTerms` plumbing (`systemTermsForCard`, the match tables, `CombatCardDetailVM.systemTerms`, and the pip-row-only `rarityLabel`, `rarityPips`, `rarityColor`). Render tests fail on the old build and pass now.
- Kept: `SYSTEM_GLOSSARY` and all its entries (a Rules Glossary button in Settings is plotted separately) (the board glossary reads CONVICTION, RESERVE & PIPS and GLOBAL; the keyword atlas and `scripts/content-drift.mjs` read the term list), `globalDurationLine` (the lifecycle sentence in `programLifecycle` uses it), and (T, 2026-11-02, "Remove it too") `metaChip` is deleted from both view models since nothing reads it.
- Defaults taken: the whole tile row goes with the strip, its stance dot included; the rarity pips are the "trailing dot" T scribbled, so the combat detail loses them too (the large face still prints the rarity word).
- T: a Rules Glossary button in Settings, plotted separately; until it lands no screen teaches the reading rules.

- Closed by the deadlines reconcile of 2026-11-03 (T asked three times to remove the overdue items). No code changes; the Held line for 120.5 is removed in the same PR.

Defaults taken: plates at the shared 640px recipe, plate-page crop only for Rousseau and Bierstadt (scan mounts), Bierstadt's artist corrected by hand in provenance, and the twelve requires parked in a `KEPT_ARENA_PLATE_ART` record in `combat/index.ts` so the provenance gate sees them until 146.2 builds the library.

Defaults taken: the library is `ARENA_PLATES` keyed by plate id (exported with `ArenaPlateId` and `ARENA_PLATE_IDS` for 146.3); the Drowned Parish and the fallback stay outside the twelve, so a node cannot name them; the temporary `KEPT_ARENA_PLATE_ART` record is gone, the library's `require()`s keep the provenance gate green. Alt text was written from looking at each plate, and the Riesengebirge one says what is truly there: a pale empty sky over faint ridges.

- T corrected the spec's premise at the /pilot gate: combat draws animation cells, not the roster stills, and the cells of all seventeen foes carry real transparency (alpha sampled across every cell, not the file flag), Death Beholder and Green Jelly included. T's answers: Backing source, "One per foe, all cells"; Open question 3, "Remove it".
- The pane draws the matte only while `ARENA_PLATES_SHOWN` is true: over the black scene it showed as a faint blob, because the scene is `deepBg` and web's tint filter shifts a near-black (`#070509` renders as 13,0,13). 146.5's flip turns it on with no pane edit.
- Defaults taken under the run: mattes live in `assets/images/enemies/backing/`, not beside the cells, because `scripts/frame-cells.test.mjs` counts every `.webp` under `anim/<key>/` as a cell. Mattes are not world plates, so `docs/art-catalog.json` is untouched. A detached spark under 0.4% of the cell gets no backing, so it does not hang a dark blot in the air on every frame.

- The report composites what combat draws: the foe's idle-clip resting cell (`<key>-00.webp`) over its all-cells matte tinted to the default theme's `AXM.bg`, over the plate, at the pane's fallback figure geometry on a 390x844 phone. It does not model the HUD-measured top, idle breath, lunge or the scrims.
- Region membership is read from `mapContent(def).enemies` per Act 1 map: the Breakwater stages all 17 foes, each other region stages Float-Eye, Green Jelly and Death Beholder. No foe is regionless.
- With the backing on, separation is the same on every plate of a region by construction (the foe sits wholly on its matte); the report says so and tables the no-backing figure beside it. The aura is not measured.
- Regenerate with `node axiomancer-mobile/scripts/measure-arena-separation.mjs`. A measurement, never a gate (D57).

Defaults taken: `NodeLayout.arena?: ArenaPlateId` is a type-only import from assets (state layouts already import assets, assets import nothing from state). The resolver cannot look up layouts without a cycle, so `arenaBackdropFor` and `arenaAltTextFor` take `(region, nodePlate?)` and `nodeArenaFor(region, nodeId)` in `state/exploration-maps` turns the node into its plate; the pane calls both, and art and words follow one choice. The route already held `nodeId`; the panel now passes it to the board and the board to the pane. A fight with no node (labyrinth, dev sandbox) passes none. No layout names a plate yet.

- A5's "a new decision supersedes D32" is met once, by `D?combat-plates-on` in `plan/pending/plot-arena-plates.md`, which already supersedes D32. This close files no second copy; it relies on that plot settling.
- The pane's figure geometry is unchanged.
- With plates on, a hard dark edge and a lighter rectangle showed under the HUD on web. Cause: the pane's three scrim `Svg`s named no size, and web draws that as the browser's default 300x150 box. They now say `width="100%" height="100%"`; native is unchanged.
- `map-walk-e2e.mjs` asserted the black scene (no image); it now asserts the plate is drawn.

Defaults taken: an elite drop adds its own satchel row when carried entries already hold the existing ones; spare-gear dedupe left id-only (not in this chunk's files).

- T's bug from the v0.4.0 preview APK (Float-Eye fight): "It should also only be within the shape of the enemy." Root cause: `scripts/bake-backings.mjs` (146.4) cut one matte per foe from the union of all 24 cells, grew it and feathered it, and the pane drew that one matte under every frame; measured against the cell on screen it reached past the foe's own filled shape by 45% to 227% of the foe's area (mean per foe).
- Fixed per cell, not by T's fallback: 408 backings (one per cell, lossless WebP, 331 KB in all against 96 KB for the 17 union mattes and 3.0 MB for the cells), drawn by `EnemyFramePlayer` inside each cell's own opacity layer, so no new sync was needed. The overreach is now at most 0.4% of the foe's area per foe on average, and nothing lies past the close radius plus the feather.
- Defaults taken under the run: islands under 0.05% of the cell are dropped (specks of keying noise), down from 146.4's 0.4%, since a per-cell backing has no stray spark from another frame to hang in the air; a dark object enclosed between a foe's strokes (what the Brine-Widow holds in one pose) is backed, as a hole of the foe's own shape. `docs/reports/arena-separation.md` was re-measured with the resting cell's own backing.

- BV1c: D1 `ballot_verdicts` returned 0 rows on 2026-11-04, so BV1c stays as written.

- T, after the combat-overlay experiment: "Enemy looks great ... the worktree can open a PR now since it fixed the combat screen", on top of the earlier "The black overlay is WAY too much." Removed from `CombatCombatantPane`: the top scrim (`axmCombatTopScrim`, with `combatTopScrimStops`), the floor glow (`axmFloorGlow`), the dock scrim (`axmCombatDockScrim`) and the red hit-flash vignette (`combat-hit-flash`), plus their styles, the `woundVignette` colour and the tests that pinned them. The red flash on a hit is gone too; that is part of "remove any combat overlay". The title screen is untouched.
- The dimming T saw was on Android and the web build never showed it, so T's phone is the real check. The likely cause is 43ef90b3c's resized scrims.

The look table is `axiomancer-mobile/components/experience/looks.ts`: `LOOKS`,
a plain place-id to look map holding T's pick for each of the 44 ledger places,
and `PLACE_PIECES`, which records the converted pieces each place draws. No
component hard-codes a look, so a change of heart is a one-line edit. The
primitives are `components/experience/KitBackdrop.tsx` (`KitBackdrop`,
`KitImage`, `KitHeader`, `KitDivider`), ported from closed PR #1398
(`experience-brass-full`, `5dd8cf6e9`) and widened to both looks; the
nine-slice stays flex rows and columns with percentage insets, never
`capInsets`, which Android ignores. Thirty-six brass webps (carried
byte-for-byte from `5dd8cf6e9`, narrowed from its 65 to the pieces T's picks
name) and twelve new vellum webps are bundled under
`assets/images/experience/brass` and `.../vellum`, merged by
`.../experience/kit.ts`; every other delivered piece stays an unbundled PNG.
Nothing is wired to a screen — 152.2 through 152.6 do that — and the gate
fails if the title screen ever draws a kit piece.

Defaults taken under the loop, since no question could reach T mid-run:
`vellum-chip` was converted alongside the eleven vellum pieces the chunk note
lists, because W-01's status card carries chips inside its oval and 152.2 would
otherwise stall on a missing piece. The disk gate is named
`scripts/experience-kit.test.mjs`, not the reference's `brass-kit.test.mjs`,
because it now covers both looks. `scripts/asset-provenance.test.mjs` grew an
`EXTRA_REGISTRY_ROOTS` entry so its registry-reachability sweep walks
`experience/kit.ts` as well as `index.ts`; the reference build instead
re-exported `BRASS` from `index.ts`, which would pull all 86 PNGs into the
bundle.

- **154.9 (UK2i) defaults, taken under the loop.** The fire is 240pt square, centred in the free space between the header and the two choices, shown in the offer phase only; the VITAE bar sits beside the purse on one strip line; the node's own line stays above the fire; the node-spent constant was only read by rest, so it is deleted from rest.copy.ts.

- The look table gained thirteen round 2 places (E-01 to E-03, C-01, C-02, T-01, T-02, H-01, H-02, Q-01, Q-02, X-01, X-02); the village, rest and new-game places are left to the chunks that wire them.
- Wired: the dialogue's spoken line (vellum) and choice rows (brass), the travel buttons (vellum), the stakes card (vellum), the quest cards (vellum), and the labyrinth's act rows and LEAVE on the act-select and completion screens (brass). The in-room LEAVE and MAP header links stay plain text.
- Text on vellum reads `HUE.hzCardInk` and `hzCardInk2`, with `hzForceInk` (oxblood) for the accents that were gold or amber; no new token.
- Each wired place reads its look (`lookOf`) once at module level; set to `normal` it renders today's styles and draws no kit piece, which `lookGate.normal.test.tsx` and `lookGate.worn.test.tsx` pin.
- `KitSurface` and `KitPressable` (`components/experience/KitSurface.tsx`) are the shared box and button that wear a piece; a caller's padding must clear the piece's unstretched corners.

- **152.3 (UK1c) — what shipped.** The five brass places read their look from the table: the reveal's ENTER COMBAT (`action-button-selected`) and WITHDRAW (`action-button-idle`), the intent badge's ring (`combat-intent-oxblood` for a hit, `combat-intent-brass` for anything else, per T's answer to #4) and its damage pill (`combat-badge` at 0.12), the conviction chip (`combat-badge` at 0.17), the player dock (`nav-dock-dark`) and the player VITAE bar (`combat-player-track` with `combat-player-fill`, or `combat-vitae-fill` below a quarter). The name rail, momentum chip, END and portrait ring keep today's code, untouched. No card changed.
- **Every box is where it was, and that is measured, not asserted.** `CombatBoard.layout-pins.test.tsx` renders the board at 390x844 with the phone's insets and pins each element's flattened box against literals captured off `origin/main` before any art went in. It pins the brass places (intent ring 36pt, conviction chip 7/3 padding, dock 10/8/42 with gap 10 and minHeight 106, VITAE bar 8pt), the plain places (momentum chip's `alignSelf: center`, END's drawn border, the 48pt portrait), the exported dock and rune-column constants by name, the look table itself, and that no card in hand draws a kit source. Reproducing the reference build's own drift (VITAE bar 8 to 12) was confirmed to turn the suite red, so the pins bite.
- **The reference build is a trap as much as a reference.** `5dd8cf6e9` (closed PR #1398) is the treatment T approved, but it also moved the intent disc 36 to 44, the dock's side padding 10 to 18, the VITAE bar 8 to 12 and the dock's VITAE column gap 4 to 2 — exactly what T then asked not to happen. It additionally skins END and the ledger's pending marks, which are not brass places, and puts `nav-count-plate-dark` on the MOMENTUM chip, which T kept plain. Copy its piece choices, not its stylesheet.
- **The dock frame is wider than the dock's padding, on purpose.** `nav-dock-dark`'s end caps sit behind the portrait and END rather than pushing them inward. The alternative was to widen the dock's padding as the reference build did, which moves every cell. Holding the layout won.
- **`nav-dock-dark`'s slices were wrong and are now measured.** They were `[0.12, 0.055, 0.12, 0.055]`, carried over from the reference build. The art's rails each carry a centre ornament reaching 37% of the height at the top and 30% at the bottom, so both ornaments sat in the middle band, which stretches 2.7x vertically to fill the dock — it dragged a smeared brass diamond down across the VITAE readout and the pile counts. Now `[0.38, 0.065, 0.3, 0.065]`: both rails whole, only the plain panel between them stretched. The numbers came from a column and row profile of the art, not from taste. **`nav-dock-vellum` carries the same original slices and is the tab bar's piece (152.2's) — it was converted on the same recipe, so it is very likely to have the same defect. It was left alone here.**
- **The phase marks needed wrapping, and that is the RN-web trap in the flesh.** `LedgerMark` returns a bare `Svg`, which on RN-web is not a positioned box, so the dock's absolutely positioned backdrop can paint over it. Each mark is now wrapped in a `View` of its own 14pt size. The marks are otherwise untouched.
- **The telegraph disc keeps today's colours, deliberately.** A `phases` foe draws one large 56pt disc whose colour names which of five kinds is coming. The kit has two rings, oxblood and brass, which cannot carry five kinds, and T's ruling is that the ring keeps carrying information. So the large disc keeps its colour-coded ring and only the ordinary badge and its pill wear brass, as the reference build also did. The board screenshot's foe is a telegraph foe, so the badge it shows is that unchanged disc.
- **Two comment lines on `main` were reworked to unred a shared gate.** `check-comments` was failing on `main` for `looks.ts:3` and `looks.test.ts:22` (both naming spec numbers), which reds `verify-root` for every branch cut from it. Both lines were reworded here without touching `LOOKS` or `PLACE_PIECES`.

- **156.2 (TY1b) built under the loop.**
  - Faces come from `@expo-google-fonts/*` packages (uncial-antiqua, rosarivo, eagle-lake, marcellus-sc, medievalsharp, spectral, grenze, fondamento), imported per weight in `theme/fontFaces.ts` so Metro bundles one file per face. Spectral is only the 600 SemiBold (big numbers); every other face is 400.
  - Uncial Antiqua and Rosarivo load before the splash hides; the other six load after start. Eagle Lake (narration) therefore swaps in a beat late.
  - Three layout fixes where the wider faces clipped a whole screen: the title wordmark (`WORDMARK_EM_WIDTH` 6.87 to 11.3, Uncial's measured width), and the tab-bar labels (size 9 to 7, tracking 1 to 0, so THE LEDGER no longer ends in an ellipsis). `jest.config.js` now transforms `@expo-google-fonts/*`.
  - The splash image is still drawn in Pirata One (`build-title-assets.mjs`), so the lift from splash to title now swaps lettering. 156.3 or the type's follow-up decides whether to redraw it.

- **152.6 (UK1f) defaults, taken under the loop.** `MenuButton` gained a `place` prop (`M-01` on the main menu, `O-07` in Settings rows) so each reads its own look from the table; `OptionRow` reads O-03 (segments), O-04 (rings, via a new `radio` prop) and O-05 (a plain ON / OFF pair of booleans draws as the toggle); `StepperRow` reads O-06 and draws a slider between its verbs when given a `level`. Settings' REDUCED MOTION row is the radio group, the two volume rows take the diamond and quatrefoil sliders, and each heading is a `KitHeader` with a brass divider above all but the first. The row panels themselves (OptionRow and StepperRow roots) keep their plain border; only the controls are brass. `ThemeSwitcher`, the title screen and the hints are untouched, and a primary button keeps its dark label and hint on the gold plate. Shots at 360 and 390: the title screen is byte-identical to main's.

- Self's VITAE bar is drawn by `StatBar look="brass"` (default `normal`, so the burden bar and every other consumer are untouched).
- `KitHeader` with `look="vellum"` now inks its label in oxblood (`VELLUM_OXBLOOD`); `VELLUM_INK` and `VELLUM_OXBLOOD` live in `KitBackdrop.tsx` for the other vellum places to reuse.
- Vellum tabs' zero count is `#4a3826` at 90% opacity, because today's 45% fade measures under 4.5:1 on parchment.

- **157.1 (EN3a) landed.** Six `createEnemy` entries in
  `axiomancer-mechanics/src/Enemy/enemy.library.ts` — The Saint Beneath (boss,
  the Death Beholder's), Saltwick Swarm (the Green Jelly's), The Wreckmaster
  (the Toll-Keeper's), Quay-Crab (the Crane-Hook's), Bilge-Stalker (the
  Wreck-Picker's) and Coralback (the Lamprey-Knot's). Every mechanical field is
  copied verbatim: `level`, `baseStats`, `difficulty`, `logic`, `phases`, and
  for the boss `vitae: 320` and the three stages at 0.75 / 0.5 / 0.25. New
  `id`, `name`, `description`, `portraitAsset`, `mapName: 'breakwater'`.
  Nothing designed, retuned or removed; all ten cut foes stay in the library
  with their entries, portraits and frame sets, and `FRAME_SET_EXEMPTIONS` is
  untouched. `ENEMY_DECKS` gains `enemy-saint-beneath` with the Death
  Beholder's three tiers and round gates 4 / 7; the Death Beholder keeps its
  own. `EnemyLibrary`, `ENEMY_REGISTRY`, `EnemySlug` and `LIVE_ENEMY_IDS` all
  gain the six and lose nothing. No node table touched: the six are in the
  library and placed nowhere, which 157.2 fixes.
- **Defaults taken under the loop.** The five non-boss names are the spec's,
  verbatim (T, 157 Q1). The six descriptions are one drafted line each, read
  off the portrait in the game's voice and marked `DRAFT (Claude)` for T to
  rewrite (T, 157 Q4). The boss's `journalEntry` body is the Death Beholder's,
  carried over with the title on this foe's own name, as T's answer says.
  No number moved, `BW_DOOR_LEVEL` included (T, 157 Q5).
- **The one place T's answer and the gate disagreed.** T's Q4 answer says the
  six carry no `mercyLines`. But `aftermath-lines.engine.test.ts` requires a
  Spare and a Finish line of **every** normal foe and of no other foe, and the
  fourteen stand-ins the answer compares them to ("exactly as the stand-ins
  are today") all carry one. So the four new normals plus Saltwick Swarm carry
  a drafted Spare/Finish pair, also marked DRAFT; The Wreckmaster (elite) and
  The Saint Beneath (boss) carry none. The mercy check is gameplay, not voice,
  so this keeps the guard rather than exempting five normals from it.

- **157.3 (EN3c) defaults, taken under the loop.** Found on arrival: most of A4's wiring was already on `main`. PR #1409 landed not only the six 24-cell `anim/<key>/` directories but their `ENEMY_ART_BY_KEY` requires, their six `ENEMY_FRAME_SETS` literals with the anchors T settled (centre for `saint-beneath` and `saltwick-swarm`, foot-line for the other four), the baked `backing/<key>/` sets and `backing/index.ts`, the six `provenance.json` records, and the count and prose fixtures the spec named (`ENEMY_ART_KEYS.length` 23, the BUNDLE COST sentence at 23 sets / 552 cells). So `asset-provenance.test.mjs`, `enemy-backings.test.mjs` and `CombatCombatantPane.action-clip.test.tsx` were all green on `main` before this chunk committed anything, and `frame-cells.test.mjs` derives its key list rather than hard-coding 17, so it needed nothing either. `FRAME_SET_EXEMPTIONS` is still `{}`, as the spec requires, and `scripts/frame-set-portraits.test.mjs` passes, so the six sheets are genuinely cut from the six portraits as committed — no hash mismatch to report. What this chunk added was the part nothing had done: a per-foe pane suite for each of the six, matching the 17 that exist, so each face is proved to animate in a live encounter rather than merely to be registered. The suites are modelled on the Wreck-Picker's, the spec's own stated model; the floating pair's anchor test asserts `anchor.kind` is `centre` and that no cell is pinned to a foot line, rather than pinning expo-image's normalised centre form, which nothing else in the tree asserts. `CombatCombatantPane.backing.test.tsx`'s floor moved 17 -> 23 as the spec asks, kept as `toBeGreaterThanOrEqual`. This chunk also swept the two standing `main` reds it was handed: `docs/feature-map/features.json` regenerated against the self-ledger-satchel suite, and the two comment lines naming a spec number (`self-ledger-satchel.test.tsx:2`, `theme/hue.ts:131`) rewritten to name their alias only.

- **154.3 (UK2c) defaults, taken under the loop.** The dialogue screen drops its `LeaveRow` ("TIP YOUR CAP AND GO", `dialogue-leave`); `LeaveRow` stays for the blacksmith. The "starts an errand" chip is filtered from a reply's consequences by kind (`quest-start`); the reply's own words tell the errand.
- **Live data.** No map NPC in play carries a `dialogueTree` today (only the fixtures do), so the exits test passes on the live rosters with no content change; it guards trees added later. The fixture tree's closing node gained a "Leave." reply.
- **Scripts.** `fixture-gallery.mjs` and `labyrinth-combat-roundtrip-e2e.mjs` no longer press `dialogue-leave`; the entrance is a cutscene, so they skip and advance it. `narrative.md` drops the `dialogue-leave` id.

- **153.1 (UX1a) defaults, taken under the loop.** `MainMenu` passes each view-model hint to `MenuButton` as the new optional `accessibilityHint` prop instead of `hint`, so nothing is drawn under CONTINUE, NEW GAME, LOAD GAME and SETTINGS. `MenuButton` keeps `hint` (Settings rows unchanged) and falls back to it for the spoken hint. The copy strings and the view-model `hint` fields stay in `main-menu.engine.ts`, since they are now the spoken text. `MainMenu.test.tsx` asserts the hints are absent from the tree and present as `accessibilityHint`.

- **153.2 (UX1b) defaults.** The exploration screen already drew the node panel in place of the tracker (one ternary), so "steps aside" needed only a test. "Single step" is read as the next unmet objective having `requiredCount <= 1`. `questCounterText(current, required)` returns '' there and `n/m` otherwise; 154.6 (the quest panel) should call it, not re-derive the rule. `TRACKER_HEAD` is deleted.

- **153.3 (UX1c) defaults, taken under the loop.** The tab bar drops its labels (`tabBarShowLabel: false`), draws every icon at 30pt (`TAB_ICON_SIZE`, in `tabs.engine.ts`), and keeps each tab's name as its `tabBarAccessibilityLabel`. The label size, tracking, glyph-width table and fit check are deleted with their tests. The vellum dock's nine-slice was wrong against the 800x74 art: slices are now `[0.27, 0.09, 0.14, 0.09]` at scale 0.8 (59pt art in the 60pt bar), and the bar pads 54pt each side, past the end flourishes.

- **153.6 (UX1f) defaults, taken under the loop.** The kit place id B-02 stays in the looks catalog (its comment now says the place is removed) so the id list and its tests stay stable. The section header reads "SATCHEL · PURSE". The two burden presenter tests became one: sixty distinct items all show and the VM carries no weight or cap key.

- **153.5 (UX1e) defaults, taken under the loop.** Self's link, `app/hazard-deck/`, its `_layout.tsx` stack entry, the `hazard-deck` rows in `lib/platform/router.ts`, the hazard-deck e2e script step and gallery/fresh-eyes capture entries, and both tests of the screen are gone (`hazard-stat-key.S7-hazard-C04.test.tsx` tested only the screen, so the whole file went; `HazardStatKey` itself stays, the card detail overlay still mounts it). `HazardRemoveGrid` (mounted only by the screen) and `hazard-deck.engine.ts` (imported only by the screen and the grid) went with their tests, and the playtest guide rows for the grid. The save's hazard deck data is untouched. `docs/feature-map/features.json` regenerated.

- **154.7 (UK2g) defaults, taken under the loop.** The cave cache is `cw-6`, the one Act 1 cache whose line names a cave ("Shillings in a niche at the cave mouth"). T's two lines went there verbatim; the other eight caches and the Labyrinth's two rolled cache entries carry `[content]`. The outcome ledger after the pick is untouched: it still names the card, the items and the shillings. A7 hides the reward *before* the choice, and the rewards paid are unchanged. `CacheChoiceOfferVM` lost `card` and `goods` rather than keeping them unread, so nothing on the offer screen can name a reward again by accident. `CACHE_CHOICE_EYEBROW`, `CACHE_CHOICE_INTRO` and `CACHE_CHOICE_OFFER_DESC` were deleted from `cache.copy.ts` (the cache was their only reader; rest has its own copies in `rest.copy.ts`, untouched). `state/e2e/cache-card-preview.screen.test.tsx` was renamed to `cache-action-lines.screen.test.tsx`, and `docs/feature-map/` regenerated for it. The regeneration also drops `route:cache`'s couplings into Combat, Cards and Character, which the deleted `CombatCardFace` import was the only cause of.

- **156.1 (TY1a) defaults, taken under the loop.** `docs/design-direction.md` states the spec's six parts, answers the outside reviewer's five tells by name, and grounds the UI in the game's own art: all 15 portraits, all 23 enemy stills, four card tiles, the title plate, two map plates, two arenas and 16 kit pieces were looked at, and their colours sampled from the pixels (hexes in the doc, each tied to its file). T asked for this (2026-11-06): "I want to lean into the art/style of our portraits and enemies". The finding that leads: no piece of the game's art sits on a warm brown-black; the portraits, enemies and cards stand on pure black, the Doré plates are neutral grey, the maps and vellum are a warm page. The doc gives the colour ballot (156.6) five starting palettes drawn from the art (Vestment, Rubric, Verdigris, Choir, Plate) with WCAG contrast, plus "now". "One hue per screen, from the subject" (the fight takes the foe's hue) is offered as a variant for 156.6 to test, not built. `AGENTS.md`'s reading order names the doc for visual design and UI work. No images committed.

- **154.2 (UK2b) defaults, taken under the loop.** `looks.ts` gains N-01 (save slot rows, vellum), N-02 (BEGIN, vellum), N-03 (close, normal), N-04 (portrait and relic cards, brass), N-05 (HEART / BODY / MIND tiles, vellum), N-06 (CONFIRM, vellum), N-07 (roster grid, normal) and G-01 (death-return and game-over buttons, vellum). Each screen gates its kit pieces on `lookOf(place) !== 'normal'`, so a one-line table edit restores today's code. Every piece used (`quest-row-vellum`, `action-button-vellum`, `modal-panel-dark`, `vellum-chip`) already has a `SLICED` entry, so boxes whose width varies are nine-sliced. The brass cards are drawn at scale 0.2 and the slot row at 0.3 so the corners leave room on a phone. `KitSurface` gained an `accessibilityLabel` prop for the slot row.

- **155.1 (DR1a) defaults, taken under the loop.** `getCardArt` was renamed `cardArtFor` (spec name; the one reader in `CombatBoard` follows, one line). `DeckCardVM` gains `art` and `lines` (`DeckLineVM { label, runs: DeckRunVM[] }`; `DeckRunVM` is text-only until 155.4 adds the keyword run). `DeckOpenCard` is a fixed 508 pt block (340 art, 168 lines box that scrolls inside itself), so the tab row 155.3 adds sits at one place. The grouped rows stay below as the interim deck: tapping one opens that card above. `DeckCardDetailOverlay` is no longer mounted by the screen but its file and test remain until 155.2 deletes them with the rest.

- **155.2 (DR1b) defaults, taken under the loop.** `DeckCardTile` is a square art thumbnail (painting, name over a scrim, stance-colour mark top-left, copies badge top-right when more than one, opacity 0.45 when not the open card). The grid is four to a row at a 6 pt gap, the side measured from the grid's own layout. The colour mark is the card's stance colour. The per-type groups stay as separate grids until 155.3 filters by tab. `DeckCardDetailOverlay` and its test are deleted; the spec and old plan notes still name it as history. `RarityMark` is no longer drawn by the deck (the tile's a11y label still names the rarity).

- **155.3 (DR1c) defaults, taken under the loop.** `DeckTypeTabs` is a fixed 40 pt row of flex-equal boxed tabs from palette tokens (divider border, sulfur when selected), labels from the group label, role `tab` with `selected` state. The screen holds the active type (first group when unset or when the type is gone) and renders only that grid, so one `onLayout` sets the tile width. The layout pin asserts the open block's fixed height plus margin is the same across two different open cards (jest has no layout engine, so it pins the style that decides the tab row's offset). No `verify:visual` deck route exists.

- **159.2 (TU1b) defaults, taken under the pilot.** `TYPE_ROLES.cardName` is Fondamento (13/16, unchanged size). The hand/Spoils/detail face (`CombatCardFace` in `CombatBoard.tsx`) reads the role, prints the name in its own case (the `toUpperCase()` is gone) and wraps to two lines (was one). The longest Act 1 to Act 3 library name is "Stir the Thundersnow" / "Call Lightning Twice" / "Call Back a Kindness" (20 characters, 122 pt at 13 pt); the hand's 95 pt name column fits every name in at most two lines (measured off the Fondamento font file). Faces under `NARROW_FACE_W` (the 80 pt vellum Spoils tile, the 100 pt plain tile) drop the rarity spacer and trim the band padding to 3 pt and set the name at 10.5 pt in a 71 pt column, which also holds every library name in two lines with whole words (11 pt would leave 2 pt of slack on "Thundersnow"). The Deck thumbnail name moved off `FONTS.serif` onto the role (11/13). `DeckOpenCard`: the 96 pt `nameScrim` is gone, the name carries a soft text shadow instead. `deck.engine`: the open card's `lines` are the two play lines only (`outcomeLine` stays on the VM); each line's first run is a new `{ kind: 'label' }` run ("◇ No die", "◆ +Die") then " · " then the effect, so label and effect share one Text. `capitaliseKeywords` prints a registry keyword in capitals in the free line (the engine's free line is lower case) so `runsFor` presses it exactly as in the paid line, and the keyword run is drawn in registry Title case ("Vulnerable"). `FREE_LINE_LABEL` / `PAID_LINE_LABEL` changed spelling to "◇ No die" / "◆ +Die" (the combat detail keeps "NO DIE").

- **159.3 (TU1c) defaults, taken under the pilot.** The black band is now an absolute view hung from the top of the status card's holder, its height half the card's measured height (`onLayout`); the map (`MapCanvas`) fills the whole stage behind the card and the foot, so the toggle off differs only by the missing band (the old `wilds-floating-top` id is now `wilds-top-card`, present either way). The quest tracker and the node panel sit in `wilds-foot`, absolute at the stage's bottom with no fill. The token is 82 (66 x 1.25). The tab dock is 76 pt plus the bottom inset (read from `SafeAreaInsetsContext`, 0 with no provider); the art is pinned to the top 76 pt at scale 1 (was 0.8 in a 60 pt bar), so the inset below stays empty; the end padding grew from 54 to 67. The bar is not absolute, so every tab screen already ends above it and no screen's bottom padding changed. The white strip T saw could not be reproduced here (no device); the bar sets `backgroundColor: 'transparent'`, no border, no elevation and no shadow.

- **158.1 (VR1a) defaults, taken under the loop.** Spec 158's open questions took their defaults: the board's own line is 0.1% (`maxDiffRatio`, global stays 0.5%); no second board state (the opening board renders every place); the same lowest-level foe as the reveal route; no extra node routes. `enterLiveFight` has `intoBoard` (default off) and waits for `combat-board`, the dice layer to detach, finished animations and `waitForReady`.
- **The places and their testIDs.** S-03 `combat-intent` (the foe here telegraphs, so it draws the disc, `combat-intent-disc`, not `combat-intent-ring`; the ring appears only for a non-telegraph foe and is left off the wait list), S-04 `combat-conviction`, S-05 `combat-momentum-v2` (always renders, "no momentum" when empty), S-06 `combat-rail`, S-07 `combat-end-phase`, S-08 `combat-player-medallion`, S-09 `combat-rail-vitae-bar`.

- **159.1 (TU1a) defaults, taken under the loop.** The Spoils panel prints the title, the offers and the buttons only; `SPOILS_SUB` and `ELITE_REWARD_SUB` are deleted. The elite UPGRADE INSTEAD button keeps its own note (T struck only the TAKE NOTHING and TAKE CARD notes). `metaLine` left the view-model, the pane and its test; `phaseBadge`, `roundLabel` and `turnLabel` stay (the board keys a pending-die reset on `turnLabel`). Dock: END 72 x 48 (a 44 pt target either way), the portrait gets a 6 pt left inset (`DOCK_AVATAR_INSET`) and its rim is drawn at r 43.5 so the stroke fits the box; VITAE reads 16 pt, the pile counts 13 pt, both in parchment. The seam fog is `SeamFog.tsx`: an `AXM.bg` gradient (clear at the top, opaque at the plate's foot), `pointerEvents="none"`, laid between the pane and the interactive column so the hand and dice sit over it. Its top is the foe box's bottom edge: the scene band (`SCENE_BAND_PCT` 62) and the gap under the foe (`FIGURE_BOTTOM_PCT` 9) are now shared constants the pane reads, so the foe's lowest drawn pixel (the figure is bottom-aligned in its box, for every foe) is above the fog's top by construction.
- **Card-face extra scope (from PR 1458's review).** The name band reserves the free-pill room only when the face shows a pill (`nameBandHeight(large, narrow, hasPill)`); a pill-less 80 x 118 Spoils tile now has 45 pt of art (33 with a pill). `NAME_LINE_H` and `NAME_PAD_V` are gone: `PLATE_NAME` and `PLATE_NAME_PAD_V` feed both the `plateName*` styles and the band height. The glyph-mode test budgets from `nameBandHeight(true, false, true)` (68), not a literal 52.

- **159.4 (TU1d) defaults.** The plaque row used to be pulled 52 up under the portrait with an unsized wrapper per tile, and the nine-sliced `stat-tile` art keeps about 47 pt of frame on each side at its 0.6 scale, so the label and number landed on the frame. The row now spans the sheet's width below the portrait row (the negative margin is gone) as three equal plaques (`components/self/statTileLayout.ts`), the art scales with the plaque (about 0.33 at 390) and the content pads past the art's kept edge. Labels stay 13 pt, numbers 32 pt. The DEV TOOLS row is `<DevToolsLink />` after the body in `SettingsBody`, so both the tab and the `/settings` route carry it. Seven scripts now boot `/settings` (not `/character`) before the dev link; docs that named the SELF tab's link were updated.

- **159.5 (TU1e) defaults, taken under the pilot.** Card names are one line on every face (T, 2026-11-08, overriding the spec's two-line Design). The font steps down in half-point steps from the nominal size (13 hand, 20 large, 10.5 Spoils) to a floor of 10, computed from Fondamento advance widths in `card-name-fit.ts` so web and native agree. The longest Act 1 name ("Stir the Thundersnow") gets 10 pt on the 95 pt hand column and about 7.5 pt on the 71 pt Spoils column; the Spoils floor is 7 because that name cannot hold one line at 10 in an 80 pt tile. `compactFree` drops the leading "+" and keeps a "-". The face's frame, name band and ledger are `HUE.black` (`CARD_FACE_BLACK`), and a 12 pt gradient at the art's top and bottom edge blends into it. The Deck's keyword runs draw `run.word` (capitals).

- **159.6 (TU1f) defaults, taken under the loop.** A15: the Embark block is unmounted once its fade-out ends (the smallest fix the spec named), so no layer of it can sit over LOAD GAME; checked in a browser on all four menu buttons, with and without a save, with motion on and off. A16: the foe name steps its font down from 18 to a floor of 11 so its right edge stops short of the shield, kept on one line; the name row keeps one fixed line height (24) so the VITAE bar and shield stay where they were (browser: bar top 46, shield top 22, before and after). The longest names measured in the web export at 18 points are Smokehouse Gutter (214.7 wide), The Death Beholder (213.6) and The Tithe-Collector (212.9); at 390 they draw at 11.5 and at 360 at 11. A17: the relic name steps down until its longest word fits the plate ("Suppliant's Ring" draws at 15.5 at 390 and 13.5 at 360), so it breaks only between words. A18: Self's name wraps between words and steps down only until its longest word fits ("The Chosen" is 22 at 390 and 430, 18.5 at 360, on two lines where it cannot share one). New shared pieces: `components/FitText.tsx` and `lib/text-fit.ts`.
- **The `combat-board` baseline is not re-stamped by hand.** A local capture drifts 0.9% from the baseline on text the change did not touch (the renderer of record is CI's Linux Chromium), so the PR leaves the PNG to `_visual-restamp.yml`.
- **Trap met: a web `onLayout` read in the fallback face stays narrow.** The first layout of a hidden measuring twin landed before the game's font did, and react-native-web raised no second event, so the fit saw a 70-wide word that is 100 wide. `FitText` re-keys the twin on `document.fonts` loads and on the room's width. Pin fits against widths read from a render after the font is in, never from a first layout.

- **99.9** The guard is `axiomancer-mobile/components/hazard/__tests__/StakesCard.vm-drawn.test.ts`: every `HazardStakesVM` field must be listed as drawn or rules-only, and `StakesCard.tsx` must read exactly the drawn ones. The footgun line moves from Open to Guarded.

- **135.3** Defaults taken: a persona withdraws once per node (fledHere is 0), so a hurt player cannot pace between a node and a rest forever; cautious avoids an elite only while other unfinished work is one road away; at an elite the personas take the upgrade over a card; explorer and rusher buy and remove nothing at a village.

- **123.2 (PF2a) defaults, taken under the loop.** `rasterLayer.ts` exports `RASTER_LAYER` (`renderToHardwareTextureAndroid` and `shouldRasterizeIOS`), spread on a wrapper `View` around each static SVG layer that exists today: the enemy HP crest shield and ground shadow (`CombatCombatantPane`), the fan shelf glow (`CombatBoard`), the card-detail halo (`CombatEncounterPanel`) and the seam fog (`SeamFog`, the scrim now). On `CombatDie` the props sit on its existing root `View`, which wraps the whole die. The spec's Scope lists a top scrim, floor glow, bottom scrim, figure plate and End-turn pulse glow that are no longer SVG in the code (checked 2026-11-09), so nothing was wrapped for them. The player avatar ring and the card-face art fades were left uncached (tiny; one per face). A1 is closed by `rasterLayer.test.tsx` plus the unchanged board snapshots. A2 and A3 stay with T (123.1).

Defaults taken: the helper is `guardWhenHit` in `run-policy.fight.ts`; the personas fight with `PERSONA_FIGHT` (the player witness plus the helper), so `PLAYER_WITNESS` and `combat.sim-policies.ts` stay unchanged and the Wanderer keeps the plain witness.

- **125.9 (LG1i) defaults, taken under the loop.** The flow opens the fight through SETTINGS, DEV TOOLS and the standard-foe trigger, as the web combat journey does, rather than through NEW GAME and a walk on the map; a preview build always has dev tools on. One combat round is one END pressed and resolved, so the flow plays no card and needs no drag. Maestro 2.12.1 is installed from its release zip, and the emulator is API 34 `google_apis` x86_64. The fresh-build path uses `eas-cli@latest` as `preview-build` does, and both paths resolve the APK through the Expo GraphQL API. The workflow and flow are pinned by `scripts/android-smoke.test.mjs` (in the root `npm test`), which also parses both as YAML. No test ids were added: every selector already existed in the 2026-11-08 build.
- **Record run.** https://github.com/no-trbl-2-u/Miserere-mei-deus/actions/runs/42576780357, green on build `eac5d654-36ec-4ccc-a8e8-14603dfea41a`, recorded in `docs/reports/android-smoke.md`. KVM works on `ubuntu-latest`, so the `adb` variant is not needed.

Defaults taken (T's calls #1 to #5 not yet answered): Brim Over counts every VITAE heal (HEAL, RADIANCE, signature heals, a LEECH triggered on your turn) and lets go when the foe's turn begins; Absolution counts player.effects debuffs plus BRINE, TANGLE, UNDERTOW, LEECH on you; both relics +5 Mind; both draw the Suppliant's Ring sprite with their own labels; Purifying Light unchanged.

- **156.3 (TY1c) defaults, taken under the pilot.** Every `fontFamily` under `app/` and `components/` reads `TYPE_ROLES.<job>.fontFamily`; a component keeps its own size and line height, so no layout moved (taking the role's size too would have resized every screen). `theme/__tests__/type-roles-only.test.ts` fails a direct `FONTS.`, `TYPE.`, `getTypeWithFallbacks` or a string `fontFamily` there. The job was read from each style's name: figures go to `count` (Grenze) or, at 20 pt and over, `bigNumber` (Spectral); small labels, eyebrows and captions to `eyebrow` (Marcellus SC); in-panel headings to `sectionHead` (MedievalSharp); buttons, chips, tabs and badges to `button` and `chip`; screen titles and names to `title`; map names to `mapName`; foe names to `foeName`; sentences and hints that were tracked capitals or monospace to `rules` (Rosarivo); card text to `cardRules`; italic voice to `narration` or, for a speaker's line, `spoken` (Eagle Lake); quest, chronicle and log lines to `entry` (Fondamento); the dev screens' monospace to `count`. Tracking of 0.5 and over in a moved style became the role's (0 to 0.3), since none of T's faces is condensed capitals.
- **Width-fit sites keep their face and tracking.** The hazard card, the route strip and the paid line's capitals and serif runs are sized from per-face width estimates (the font-width guard), so they took the role on the face they already had (`chip`, `title`, `cardRules`, `narration`, `count`) and kept their authored tracking. The guard's sites now name a role, not a `FONTS` slot. `no-gothic-figures.test.ts` now requires a figure-named style to use `count` or `bigNumber`.
- **`FONTS` and `TYPE` stay exported** for engine code and tests, so a sibling branch that still adds a direct face fails the lint test with a clear line rather than the typecheck. The vendored Bebas Neue, IM Fell English (both) and JetBrains Mono files leave `assets/fonts/` with their licences; Pirata One stays, as the source `scripts/build-title-assets.mjs` draws the splash wordmark from. Every `@expo-google-fonts` package is used by a role (a test now fails a loaded face no role names).

- **135.8 (SM2i) defaults.** `RunPolicy.visitAnvil` is asked before the village's other steps; the lane bots and personas share `greedyAnvil` (budget is the purse less the bed's price under half VITAE, one card upgrade first, then the favoured die honed and tempered until the anvil refuses). Personas favour their highest stat's die; lane bots their lane's stat. The Wanderer's `visitAnvil` and `visitVillage` draw from the engine's seeded stream (`ctx.rng`), replacing its bed rule. Per colour the driver hones, then tempers, until a refusal; swaps are not used. A zero budget skips the anvil. Nightly persona numbers move because the personas now spend their shillings at the anvil.

- **135.9 (SM2j) defaults.** `--shillings` takes any positive number and rounds each rise in the purse (a spend is left alone). `--boss-level` re-registers the start map's boss pool for the run and puts it back after, since the pool lookup itself is private to its module and cannot be wrapped. `--no-guard` subtracts the guard band from each ranking, so only guard cards in a hit turn move. `--no-relic-stats` without a `--start-relic` is refused. `--post` with any tuning flag, or with a policy list, exits non-zero before a run is played.

- **135.10 (SM2k) defaults.** A boss fight is one with no way out (the fight seam's `isBoss`); `bossDamagePct` is the share of its VITAE gone when the run's last such fight ended, to one decimal, null if never met and left out of the average. `--json` now prints `{ runs, table }` instead of the bare runs array. A stuck run counts as not cleared and ends where it stuck in the table. The table also prints with `--post`.

- **139.1 (EQ4a) defaults.** The shipped `BLACKSMITH_WITNESS_VARIANTS` is `[]`; the village anvil and the debug trigger still pass it, and the Blacksmith screen already hides its swap section when `vm.swaps` is empty. The swap-path tests use a local fixture variant (heart, 1 BOON / 3 MANA). The legacy-save test (A2) puts the old `specialConviction: 3` key on the body rail (the test card is body-coloured) and loads it through `migrate`; a special still pays `SPECIAL_CONVICTION_DEFAULT` from the worn grey sword. `docs/keyword-atlas.md` and `docs/combat.md` already say the equipped gear sets the amount, so they are unchanged.

- **156.6 (TY1f) defaults, taken under the loop.** Five palettes plus "now": Night of the Hours (Limbourg), Apocalypse Woodcut (Durer), Scrovegni Green Earth (Giotto), Isenheim Night (Grunewald), Purple Vellum, Silver Ink (Rossano Gospels). All dark-ground: the world plates are graded toward the void and a light ground would fail the art and the overlay text. The ThemeSpecs live in `plan/ballots/colours.md` only; no theme was added to `theme/palette.ts`, so Settings and the default are unchanged. The shots came from a throwaway local patch of `THEME_SPECS` with `__AXM_THEME__` set per context; the patch was reverted before the commit. The kit pieces are art and stay as drawn in every shot; each palette's Brass line says its treatment, and P-02 takes the T pick on it. 156.7 reads the verdict, pastes the winner into `THEME_SPECS` from `colours.md` and tightens the accent.

- **152.4 (UK1d) defaults, taken under the loop.** `CombatSummaryModal` (P-01, P-02) and `CombatRewardsOverlay` (P-03, P-04) gate each vellum style on `lookOf('<place>') === 'vellum'`, so a one-line table edit restores today's code. The inks are `HUE` constants read through `spoils-ink.ts`: the body ink, oxblood for what was gold or amber, and two new outcome inks, `vellumVictory` and `vellumMercy`, darkened from `boonGreen` and `tickPurple`. `spoils-ink.test.ts` measures each ink against `vellumShadow`, the darkest parchment tone, a pure function over constants. The vellum stylesheet raises the small faces (row, totals, sub-line, rarity word and button note) by one to two points; none is smaller than today's. The rarity word on a tile is inked in the body ink, since the frame still carries the rarity hue.
- **Left on today's code.** The upgrade sheet (`CardUpgradePicker`, shared and dark) and the tap-to-inspect preview panel are not in the Spoils' two places, so they keep the dark panel; the offer overlay's backdrop padding drops from 12 to 2 on vellum, and the vellum panel pads 40pt a side (the art's 42pt ornament band) with the offer faces narrowed to 80pt (90pt tiles, 270pt in all) so three clear the border at 360 (`VELLUM_*` in `spoils-ink.ts`, pinned in `spoils-ink.test.ts`). UPGRADE INSTEAD, an elite-only button on the same panel, wears the vellum plate with the other two.
- **`hue.ts` and the spec's oxblood.** `vellumOxblood` is `#6e1a10`, as in 152.2's branch, not the spec's `#7a1f14`, which measures 4.35:1 on the darkest parchment. The spec's Design paragraph still names `#7a1f14` and needs one amendment.

- **153.4 (UX1d) defaults, taken under the loop.** The app never printed "A FOE RISES" itself (that was the kit mixer's mock); the reveal's kicker line was the eyebrow above the portrait ("⚔ A FOE BARS THE WAY", and its elite and boss forms). All three tiers lose it: `RevealFrameVM.eyebrow` and the three `REVEAL_EYEBROW_*` copies are deleted, and the tier still reads off the portrait's frame and the boss's held title card. With the marks gone, the dock's `ledger` gloss term (`BOARD_GLOSSARY.ledger`, `BoardGlossLive.ledger`) and `ledgerA11y` had no reader and went too. `LedgerMark` itself stays in `components/hazard/glyphs.tsx`: the hazard board, its overlays and the puzzle outcome panel still draw it. `DOCK_LEDGER_MARK` is deleted. `CombatViewModel.ledger` stays (presenter data, also compared by the paid-column test). The new geometry: END 88 x 56 (was 116 x 56), the dock row 66 (was END's 56), so the dock's minimum at a 34pt inset is 116 (was 106); the cells centre in the taller row and keep their order. 66 is the most the row can grow while a five-rune signature column still fits above the tray at 375x667 (the sig-column pins); the tray top at 812 moves from 453 to 443.

- **154.6 (UK2f) defaults, taken under the loop.** `QuestStepVM` lost its `rewards` lines, and `QUEST_REWARDS_HEAD` and `questProgressLine` were deleted, so nothing on the panel can name the pay again by accident. The objective counter now reads `questCounterText`, so it shows the short "2/3" form and is empty for a single-step objective; the screen skips the counter when it is empty. The rewards themselves are unchanged and still paid on turn-in (the presenter test reads them from the step). The PAID ledger shown after a turn-in is untouched. `questRewardLine` stays exported for its own test and has no screen reader now.

- **155.4 (DR1d) defaults, taken under the loop.** `DeckRunVM` gains `{ kind: 'keyword'; word; keyword; gloss; minor }`; `runsFor` in `deck.engine.ts` splits each line on UPPERCASE words `keywordsInText` finds, the card's own `keywords[]` entry first (keeping `minor`), then `keywordGloss`. `TooltipKind` gains `card-keyword` (id is the registry name, resolved by `keywordGloss`). `show()` takes `pinned`, which skips the 6 s timer; a hold on a word whose timed tooltip is already up pins it instead of closing it. `TooltipTarget` takes `pinOnLongPress`. The keyword is a nested Text with onPress and onLongPress (accessibilityRole link), and its gloss is anchored to the line block, since a nested Text cannot be measured on native. The tooltip body is the registry gloss; the card-own `minor` note shows in the a11y hint and in the dimmer ink, not in the tooltip. The Deck screen already drew no `CardKeywordLedger` after 155.1; a test now pins it.

- **157.2 (EN3b) defaults, taken under the loop.** The Design table was built unchanged (T's Q2 answer): 14 normal nodes, the `bw-w5` pair is Wreckmaster or Tide-Gate, the sea keep boss is `saint-beneath` at `BW_DOOR_LEVEL` 1 (Q5: live VITAE stays 129, no number moved). `ACT1_POOL` is the six normals on all seven maps. Float-Eye, Green Jelly and Death Beholder stay staged by the later Act 1 maps' tables, so `roster-health` pins seven orphans (Gallows Crow, Crane-Hook, Lamprey-Knot, Curfew-Ringer, Wreck-Picker, Smokehouse Gutter, Toll-Keeper), not ten. The Toll-Keeper's toll and DANGER walk was kept as its own test off the node tables. Reports `chapter1-enemies.md` (200 runs, seed 1) and `arena-separation.md` regenerated at de0628add. `DebugTriggerEncounter`'s COMBAT button now stages the lowest of the pool (Quay-Crab, level 3, was Float-Eye level 1); its test derives the level from the pool.

- **157.2 review park.** `lane-pacing.cli.ts` measures the pre-recast trio (Float-Eye, Green Jelly, Death Beholder) at three player levels; its L1 Breakwater row no longer describes the live Breakwater. Its header now says so. Whether to recalibrate it now or in T's Breakwater re-tune (Nov 17) is T's call.

- **162.6 (MV1f) defaults.** `BW_DOOR_LEVEL` is 8. The door fight now pays level-8 XP, so a full clear meets the later doors at levels 19, 20 and 22 (was 15, 17 and 20) and ends at 23 (was 21); `act1-progression.test` and `combat.measured-truth.test` pin the new levels. `act1-progression.test` staged the Death Beholder at every door, bw-k2 included; at level 8 that placeholder is unwinnable, so the test now stages the door's own boss (the Saint on `bw-`, the Beholder elsewhere), as the CLI already did. Win rates and arrival level are in the PR body; nothing was retuned.

Defaults taken: both the legend and the gesture line leave the map frame (T's answer to confirm #1); RECENTRE stays bottom-right inside the frame. The viewport now tracks every layout, and the re-frame closures take the pane as an argument so a relayout never frames against a stale pane. No WILDS panned-foot verify:visual baseline was added: the harness has no map route (its exploration shot is the arrival cutscene) and the local renderer drifts every baseline.

- 112.2 was built inline by its pilot worker (no Agent tool in that harness). Defaults it took under the pilot:
  - The map ink is drawn by a root host (`MapInkHost`, beside `ToastHost`), not inside the exploration screen, so it covers the tab bar too; the screen only starts it.
  - The fight route reads a one-shot handoff (`isMapInkHandoff`) in its options to open with `animation: 'none'`; the fight panel lifts the map ink on mount, and a covered spread clears itself after 2.5 s if no fight screen comes.
  - The curtain recedes downward with a feathered lip and a thin bone sheen on its edge (ink colour unchanged, decision 10); hold trimmed 250 to 200 ms so confirm-to-settled stays near two seconds.
  - With no host mounted (a test rendering the screen alone) a fight walk resolves on confirm, as before.

Defaults taken: rules only, no per-keyword list (open question 1's default); the button sits in its own RULES section above FEEDBACK, with a short brass divider, so the divider count in the Settings test rose by one.

- **99.6 defaults.** The guard reads advance widths from the shipped `@expo-google-fonts` TTFs and compares each estimate with the mean advance of its glyph class. It found five sites still short of the faces they now use (Uncial Antiqua capitals run about 0.78 em against 0.40 and 0.43; Rosarivo lowercase 0.53 against 0.41; Rosarivo space 0.31 against 0.24), parked on the test's STALE list rather than changed, since remeasuring moves layout and needs a screenshot. The list only shrinks: the test fails once a listed site covers its face. `tabs.engine.ts` no longer holds an estimate. Remeasuring the five sites is a follow-up for a plot.

- **163.1 (TK1a), built inline under the pilot (no Agent tool in the worker's harness).** `isAllowed(request, env, route)` in `backend/src/auth.ts`: the owner token opens everything; `PUZZLE_TESTER_TOKEN` opens only a POST to a route with `tester: true` (the five `ROUTES` entries the app posts to, and `PLAY_RUN_END_ROUTE`). Reports (`REPORTS_ROUTE`) and the ballot route stay owner-only. Both comparisons use the existing constant-time `isAuthorized`; an empty or unset tester secret opens nothing.
- **Defaults taken under the loop.** `ROUTES`, `PLAY_RUN_END_ROUTE` and `REPORTS_ROUTE` are exported from `backend/src/index.ts` so `backend/test/tester-token.test.ts` walks them; the test's own list of the six app paths is written out by hand, so `tester: true` on any other route turns it red (shown with the ballot route: 2 tests red). The deploy's tester step always runs and skips in the shell (`exit 0`) when the repo secret is empty, since a step `if:` cannot read a secret; `scripts/backend-deploy.test.mjs` pins it. 163.2 (the rotation) sets the repo secret, after which the next deploy sets the Worker secret.

Defaults taken: `preview-build`'s puzzle API step also ran only for non-production profiles; its `if` is now `!= 'beta'` so a production dispatch bakes the same values as preview (A8). With `platform: all` that also bakes the tester token into the iOS production build.

T's read of the human-versus-sim comparison (113's A17) stays unchecked: spec 166 took it as 166.2 (A3), attended and Held, so T can take it in any session. This close retires spec 113, which keeps its acceptance line in git. Its lasting rules are pinned by backend/test/play-log-source.test.ts (the human, sim and harness stamps) and the preview profile in axiomancer-mobile/eas.json; its Follow-ups section goes to plan/CANDIDATES.md at settle.

T confirmed the Merciful trial-set check (A12) on the APK on 2026-11-09: his word in the session, no replay and no screenshot (spec 166 Decisions). Spec 115 had no other chunk and no open acceptance, so this close retires it. Its lasting rules are pinned by merciful.engine.test.ts and merciful-quest-relics.engine.test.ts (the lane's rules, the two quest relics and their no-mercy caveat); its Follow-ups section goes to plan/CANDIDATES.md at settle.

T confirmed the Defender trial-set check (A11) on the APK on 2026-11-09: his word in the session, no replay and no screenshot (spec 166 Decisions). Spec 117 had no other chunk and no open acceptance, so this close retires it. Its lasting rules are pinned by defender.engine.test.ts and defender-verbs.engine.test.ts (THORNS, REFLECT and the discard cost); its Follow-ups section goes to plan/CANDIDATES.md at settle.

T confirmed the Elementalist trial-set check (A8) on the APK on 2026-11-09: his word in the session, no replay and no screenshot (spec 166 Decisions). Spec 118 had no other chunk and no open acceptance, so this close retires it. Its lasting rules are pinned by elementalist.engine.test.ts and weather.engine.test.ts (the weather rules); its Follow-ups section goes to plan/CANDIDATES.md at settle.

T's watched run of the Android smoke test (125's A8) stays unchecked: spec 166 took it as 166.4 (A5), attended and Held, so T can take it in any session. This close retires spec 125, which keeps its acceptance line in git. Its lasting rules are pinned by scripts/android-smoke.test.mjs and recorded in docs/reports/android-smoke.md (the workflow, which stays attended); its Follow-ups section goes to plan/CANDIDATES.md at settle.

T's proof of the vault's conflict test (126's A11) stays unchecked: spec 166 took it as 166.5 (A6), attended and Held, so T can take it in any session. This close retires spec 126, which keeps its acceptance line in git. Its lasting rules are in docs/vault.md (the vault is a separate repo, its working copy ignored inside Miserere); its Follow-ups section goes to plan/CANDIDATES.md at settle.

T's check of the play log rows (128's A11) stays unchecked: spec 166 took it as 166.3 (A4), attended and Held, so T can take it in any session. This close retires spec 128, which keeps its acceptance line in git. Its lasting rules are pinned by backend/test/play-log.test.ts (caps, whitelist, 413 on a big fight) and axiomancer-mobile/lib/__tests__/playLog.test.ts (the switch and the stamps); its Follow-ups section goes to plan/CANDIDATES.md at settle.

T's look at the feature map (130's A10) stays unchecked: spec 166 took it as 166.6 (A7), attended and Held, so T can take it in any session. This close retires spec 130, which keeps its acceptance line in git. Its lasting rules are pinned by scripts/feature-map.test.mjs (the generated notes and canvases); its Follow-ups section goes to plan/CANDIDATES.md at settle.

Wrote the eight last-chunk closes (115.5, 117.6, 118.4 confirmed by T on the APK on 2026-11-09; 113.9, 125.8, 126.4, 128.7 and 130.4 moved to 166.2, 166.4, 166.5, 166.3 and 166.6), each with an `absorb:` naming the tests or files that pin the spec's rules. `plan/deadlines.md`: the Dec 23 Item's Rows and the W5 line name CK1d in place of LG1h; the Unscheduled lines for the seven closed aliases (and the shipped SR1a) are gone, and CK1d's own line goes because the Item now names it.

Defaults taken: no `## Decisions` entries on the eight closes, because each spec's rules already sit in a named test or file; the Held lines for the eight chunks leave with their specs (settle's retire step drops a retired spec's lane lines).

The Rules Glossary now reads `allRegistryKeywords()` (42 entries at 360 wide,
scrolling to the last), so a keyword added to the registry appears with no
edit in `settings.engine.ts`. `RULES_GLOSSARY_KEYWORDS` is gone. The sheet
already scrolled; `RulesGlossarySheet.tsx` is unchanged.

Defaults taken: sort by upper-cased term with a plain code-unit comparison (not
`localeCompare`), so the order is the same on every device.

`npm run sim:report -- --build <sha>` reads `run-summary`, `run-ends`, `run-pacing`
and `coverage` (source `sim`, that build) from the Worker plus `chapter1Content()`,
writes `docs/reports/sim/latest.md` (stamp, then run health, pacing, how hard
Chapter 1 is, coverage, since the last report; no cards) and appends one
`history.jsonl` line. Everything is computed before the first write, so a refused
read, a content failure or a missing URL or token exits non-zero and writes nothing.
The `report` job in `sim-runs.yml` (`needs: sim`, `if: always()`, the schedule and a
dispatch at `main`) runs it at the batch's sha and commits through `measured-truth`'s
push path. Pinned by `scripts/sim-report.test.mjs` over a mocked Worker.

The live proof (a dispatched `sim-runs` at `main` committing the report) is T's, after
merge: `gh workflow run sim-runs.yml --ref main`.

Defaults taken:

- The batch's breaks reach the report job as an `sim-breaks` artifact (3 days) from the
  sim job; a missing artifact is a night with no breaks listed.
- A break's issue cell reads new (created that day), already open, reopened (the
  issue's `state_reason`) or closed; a failed issue lookup drops the links and keeps
  the report.
- A region's level and VITAE are the player after resolving its last node on average
  (the node with the highest nodes-resolved-before); its nodes resolved, rests and
  withdrawals are per run.
- A persona's `breaks` count is every break line of the night, the list is one row per key.
- The report lists every sim policy in the build's `run-summary`, the four personas first.

- A build posts when the puzzle API URL and token are baked in; the dev menu's play-log switch applies only where DEV TOOLS are on.
- `preview-build` bakes the production values for `platform: android` only and refuses `all` with `production` before the verify gate.
- Defaults taken: no consent screen (T, 2026-11-09); dev-tools.md edited only on the posting lines and the lines on which profiles the workflow skips.

`EquipmentDetailModal` skips the flavor line when the view-model carries an effect block; a relic or effectless gear keeps
it. `flavor` stays the item description in the view-model, because the item-reward screen prints only `flavor` (it has
no effect block) and would otherwise show a found weapon with no text at all. Presenter, modal and item-reward screen
tests pin the weapon, armor, relic and effectless cases. Before and after shots at 360 wide were taken from the web export and sent to T in
session (the proxy refuses uploads).

- Defaults taken: the settled view retires the spec an absorbing close empties (A5), `plan-check` skips a spec the view retired; the hold hint names `absorb:` only for a close without one; `followUpsRow` shifts every `#` line (fenced too) and indents a body line shaped like a row field.
- Found on the dry run: `followUps` took a spec title that says "Follow-ups" (this spec's own) as a section and would have carried the whole spec to CANDIDATES; level-1 headings are skipped now, with a test.
- Also paid (#1562): the run-log test with dev tools off and the URL and token baked in; `HazardPuzzlePost` now shows the poster still has its config with dev tools off; stale comments and docs (`dev-tools.md`, `DebugPlayLogSwitch.tsx`, `usePostEndedPuzzleAttempts.ts`, `puzzleAttempts.ts`).
- Also paid (#1561): the `sim-runs.yml` report job also needs `github.ref_name == 'main'`; `sim-report.test.mjs` pins the whole `if:`, the sha output, the `sim-breaks` artifact on both ends and the `resolve_report` handler, and a closed-issue break link.
- Left as notes, not fixed (design calls): the nexus-loop concurrency group the report job joins, and any dispatch counting as a night.

Built inline (the run's worker is the builder). Defaults: cut-outs resized to
640 px longest edge and WebP q44 (alpha q80) per the ingest recipe; table is
`assets/images/keepers/index.ts` (`KEEPER_PORTRAITS`, `keeperPortrait(role)`).

Built inline (the run's worker is the builder). The hub is `app/village/index.tsx`;
the counters are `/village/rest` and `/village/shop` (`app/village/rest.tsx`,
`shop.tsx`) on a shared keeper frame, `components/village/VillageCounterFrame.tsx`.
Defaults: the paid rest is a keeper screen, not the campfire (the spec's A5 as T
confirmed it, over the brief's older wording); the host speaks the village's own
description when the event carries one, else a `[content]` placeholder; the
merchants' voices sit under the hub's counters; the BLACKSMITH button keeps
testID `village-anvil` and no price on its plate (the price is read aloud);
the reusable brass action is `components/experience/BrassButton.tsx` on the new
look-table place V-01. 168.4 redraws `app/village/shop.tsx` in place.

- Defaults taken: the forge's intro phase is stepped past in the store (`beginBlacksmithAction` calls the engine's `beginBlacksmith`), so the engine and its tests are unchanged; the smith's line is a `[content]` placeholder in `blacksmith.copy.ts`; a fourth WILD tab keeps the wild die reachable; the brass plate is a local `components/blacksmith/BrassPlate.tsx` (a later cleanup can merge it with the village hub's plate); `blacksmith-intro` is gone from the fixture gallery.
- The net draws six faces (one up, three across, two below the middle) as in ballot shot B-02b.

Defaults: the shop row wraps (flexWrap) so five 104 pt cards fit 375 pt until 168.4 replaces the screen. The sim's economy reading at five cards is a follow-up, not part of this chunk.

The lane-line edit this close carried (dropping `needs 168.2` from 168.4's line) is gone: 168.4 has closed, and settle drops its whole lane entry, so the edit had nothing left to match.

- Defaults taken: the carousel is a stage with a pan responder (swipe) and two tappable neighbours (web and accessibility), not a paging ScrollView, so one tree serves web and native and the test renderer can step it by tapping a neighbour; the CARDS / GEAR toggle is one two-half button that flips sides, each side keeps its own position, and it is absent when the village has no gear; REMOVE A CARD moved beside the shopkeeper through a new `keeperExtra` slot on `VillageCounterFrame`; a sold ware reads SOLD on the brass plate, a refused one dims it and names the engine's reason under it.
- Test ids moved with the redraw: only the card or piece in the middle has `village-card-<id>` / `village-equipment-<id>`; the price now rides the plate's detail line (`-price`), so it reads `6 SHILLINGS` (no `BUY ·`) and SOLD is the plate label.
- A swipe is not exercised in jest (the renderer sends no touches); the neighbour tap calls the same step.

- Default taken ([T to confirm #1]): every open Item naming a merged `PR #N` fails, whatever its verb.
- The lint matches `PR #N` and `PRs #N, #M and #K` in the Item text; a bare `#N` names nothing. The merge is found in `git log --format=%s` of `origin/main`, else `HEAD`; this session's checkout is shallow, so the #1409 case was shown with its real merge subject added by hand.

Defaults: the personas play as they do today (open question 1). The arrival and money numbers ride a run ledger file (`sim:run --ledger`, uploaded beside the breaks file) to `sim:report`, not the Worker. The regenerated report's ledger was played at the branch base, whose game code equals the Worker rows' build 2a77e8c8; the report prints both shas. The personas buy no shop card or gear and pay no removal, so those columns read 0.

Defaults: the boss is found from the map's `boss` board kind and its node's own pool (not typed), staged the way the live node stages it (`sourceAtTier` then `scaleEnemyToLevel`), and printed once at its node's level (L8) against the four lanes at player levels 8 and 10. Regenerated at 100 runs, seed 1; a few non-boss cells moved by a tenth of a point from code changes since the last stamp.

Defaults: [T to confirm #1] took the stated default, a shut way keeps the picture and scene line, shows the shut line in the question's place and MOVE disabled above STAY. Look place T-02 now wears the brass plate (T-01 stays normal, id kept). Test ids renamed travel-yes/travel-no to travel-move/travel-stay (act1-walk-e2e updated). The baselines were rendered locally on Linux Chromium; CI re-stamps them.

- Defaults taken: the stand-in images the ballot names (Prophet, Guard A, Sword Master A) live in the Potential Assets store, which the build sandbox does not hold. The lighthouse keeper uses the Hermit (a copy of `keepers/host.webp`, as the spec wants); the other three are copies of the portraits the nodes already named. Recorded in `assets/images/givers/provenance.json`. T swaps each in the one table.
- `eyebrow` and `questStepEyebrow` stay on the VM until 173.2 stops reading them.

Defaults: the tap starts the fight straight onto the board (T confirmed). RevealGround gained a thin black side fade (8 percent each side) so the ground has no hard left or right edge on a wide window; the fight baseline was re-stamped for it. Elite and boss verify:visual routes enter through new fixtures `wanderer-bw-elite-arrive` (bw-w5) and `wanderer-bw-boss-arrive` (bw-k2).

Left for later: "LEVEL " and " VITAE" are still literals in CombatEncounterPanel (moving them to reveal.copy.ts would make a content PR); buildRevealVM is not memoised.

Defaults: `applyHazardOutcome` returns a `FightPaid` record (`state/presenters/fight-end.engine.ts`) and the panel keeps it in place of `shillingsPaid`; the summary still opens after a win (its removal is FE1b, call #3). The paid-line labels and the "LEVEL n" / "k XP to level n+1" lines print as the settled shot prints them, not as `[content]`. A level reached exactly ends the bar on a fresh, empty step (fillMs 0); XP withheld is one still step. The VM carries no headline: FE1b reads the engine summary's. `combat-round-e2e.mjs` now shoots `<mode>-seed-<n>-victory` when the offer opens.

A1's driven half is not met: `combat-round-e2e.mjs` with `PRESET=l30` (seeds 8 and 16, 40 and 59 rounds) never wins (the Quay-Crab stands at 98/108 at the cap), so no driven victory shot exists; the harness now shoots `<mode>-seed-<n>-victory` when an offer opens, for FE1b or a stronger preset to fill.

- Defaults taken (standing: every open call in spec 176 takes its stated default): #1 house look only, #2 the defeat panel names its cause.
- `buildCombatSummary` now carries `defeatCause` ('vitae' | 'turn-limit') on a defeat, read from the final player VITAE; the two lines are `[content]` placeholders in `combat-summary.copy.ts`.
- Game Over's button is a new look place `G-02` (brass) so G-01 stays the death return's vellum button until 176.3 moves it; the defeat panel wears the dark ground and `BrassButton` for defeats only (wins and spares wait for 176.2).
- A dev-only `/devdefeat` route feeds the new `defeat-panel` verify:visual route; the `defeat-panel` and `game-over` baselines are approved by the visual job (no browser in the build worktree).

Defaults: T unheld this chunk (2026-11-11) and asked for a TEMP stand-in. The bridge entry (`bw-b2`) now draws Rousseau's Pont de Batignies in the Forest of Compiegne (Commons, public domain, via `scripts/acquire-art.mjs`, key `bridge`), replacing the Charcoal Wood arena copy; provenance and the table comment mark it temporary. T will still replace it with their own image, and the deadline Item "Find the bridge travel image" stays T's act (not ticked). The far-bank travel baseline was not re-rendered on this Windows box; CI re-stamps it (`_visual-restamp`).

- Defaults taken: the `cw-6` fixture is `apprentice-cw-cache` (the cave cache with T's lines); the card is drawn in `CombatCardFace` at 170 wide; the existing chest picture has a near-opaque black ground, so it shows a dark box over the region plate (T's art, not re-keyed here).
- `cache.png`, `cache-goods.png` and `cache-card.png` baselines are new routes: CI's `_visual-restamp` stamps them (a Windows capture is advisory, never approved).

Defaults: the chapter name is the map region without its leading "The", uppercased (empty off the map); the purse is `player.currency`; the panel's line is empty while a fill runs, "LEVEL n" during the hold, the settled line after. The dev preview is `/devvictory` (no level) and `/devvictory?levelled=1`, drawn settled; routes `victory-plain` and `victory-levelled` in `smoke-screens.mjs` and `critique-drive.mjs`. `BrassButton` gained an optional `labelSize` so two plates side by side fit TAKE NOTHING at 360-390 pt. The "finish" mercy line no longer shows anywhere: the victory screen carries no ledger line. The Playwright walks (`combat-round-e2e`, `act1-walk-e2e`, `map-walk-e2e`, `feature-map-e2e`, `perf-web`) tap the victory screen's buttons; they were syntax-checked, not driven.

- Defaults taken: the calibration set and the five stops were copied from the stacked branch `claude/ballot-prs-consolidate-6ntsj1`, because `plan/ballots/` and the narrate skill are not on main yet (PR #1617 is open and #1619 merged into that branch, not main). No ballot file is touched here.

- Defaults taken: a `[content]` or `[NPC Content Needed]` literal is skipped by every rule (the arrival-lines placeholder template carried a `!` that tripped the exclamation rule once the file was listed). The Narrator's archaic ban is thee, thou, thy, thine, hath, doth; `ye` is not banned there. Narrator fields keep the semicolon, exclamation and retired-term rules.
- T raised the journal cap to 200 words (2026-11-12) so his saint beneath page, about 190 words, passes unchanged. Enemy journal `body` fields are in the Narrator table at `journal`; every shipped journal passes.
- The Narrator table lists the cutscene `lines` (panel 80 words, six panels a screen, sentence 40) but the existing cutscenes in `content.ts` are short; 177.9 redraws them.

Defaults taken (pilot worker, no questions asked):
- The before-scene is read after the spent check, so a spent node (a walk back, an old save's consumed node) plays no scene.
- A staged payload (`StateFixture.stagedEvent`) skips the scene slot: it stands in for the whole node.
- `_clearMapEventPoolRegistry()` also clears the scene table, so `registerMapEventContent()` replays both.
- The CLIs resolve again after a before-scene in code; their A4 proof is the reducer case in the SS1a e2e (the CLIs run no in-process route test).

Defaults taken (pilot worker, no questions asked):
- The sim driver (`sim/run-screens.ts`, `resolvePacedEvent`) calls `continueToNode` on a before-scene, so a scripted run reaches the node's own event instead of dropping it.
- A fight node walked in animate mode still plays its ink spread before the scene (the resolve is deferred to the ink's cover); the scene then opens over the covered map. Left as is: the ink belongs to the walk onto a fight, and the scene is that fight's first beat.
- The test registers its fixture scene and pool in the file's module registry (no registry clear), last-write-wins per test, as `quest-node-map.engine.test.ts` does.

Defaults taken: the emotional jobs are drafted for T to confirm (open question 4); the audit ran on today's palette (no colour pick); the village, blacksmith and item reward are out of scope.

The three worst screens, for 156.5: the hazard board, the fight with the hand open, the Satchel.

Defects seen outside scope, not fixed: relic name breaks mid-word on character select; hazard hand card names break mid-word and the CONFIRM disc covers the rightmost card; Spoils card text is cut off ("VULNERABL"); `components/experience/looks.ts` still marks C-02 (cutscene SKIP) `normal` though the screen shows a brass SKIP; the eyebrow role is set on whole sentences on Rest, Self and Ledger.

Defaults taken (pilot worker, no questions asked):
- The three arrivals are `CutscenePayload` constants now, not pools; a `NODE_SCENES` table in `content.ts` lists each map's start-node scene and `registerMapEventContent()` walks it after the pool loops. Their start nodes have no pool, so the scene is followed by an empty waypoint (`none`).
- The map e2e tests compute each node's kind past its scene (`ownEvent`), so the kind tallies count the start node as `none` and the Lantern Deep keeps only its two sealed-door cutscenes.
- `ld-15` and `ld-18` are untouched.

Defaults taken: a quest node's one `description` field (the giver line) takes the ledger's Given line (C-02, C-03) at the camp and the lighthouse, and C-04's turn-in line at the bridge, the only line that node speaks. Turn-in lines C-01 to C-03 and reward lines W-03 to W-06 have no field and stay in the ledger. The four objective descriptions and the keep gate's giver line (step 4 Given is not a line) keep their `[content]` placeholders.

Retro: clean.

Docs only: `NARRATOR.md` and the `/narrate` skill now say the Narrator is the
Keeper (first person allowed, "you", present tense), that a cast-sheet person
speaks inside his telling set off by a comma, that `[NPC Content Needed]`
stays only for a speaker with no cast entry, and that many pieces rotate
through the stops 1, 2, 1, 3, 1, 4, 1, 5. The withdrawn prologue is gone; a
child's death is named, never shown. Default taken: the build ran inline (a
docs edit of two files, no builder subagent). `scripts/check-prose.mjs` and its
test: no rule there contradicted the above, so neither changed.

Defaults taken (pilot worker, no questions asked; built inline, no builder subagent):
- T's rulings at the gate, recorded on the spec: #1 overridden by T (`bw-l2` a hazard, not the Brine-Widow fight), #2 the windmill keeps its scene then nothing, #4 the three scenes carry over.
- `bw-l2`'s puzzle is hand-pinned to curve rank 19 (`cand-cost-hard-06`, `BREAKWATER_PINNED_HAZARD_RANKS`), the middle third's free rank between `bw-t5` (18) and `bw-d4` (20): asking the curve rule for seven would move four of the six (ranks 11, 13, 14, 16, 17, 19, 20). The picks are derived from the curve at the pinned rank, so the drift test still covers it; a placeholder until T's hazard swap.
- The two new caches' descriptions are `[content]` placeholders; their pictures fall to the cache picture table's default (D185).
- The atlas's node kind stays the node's own kind (`none` for a start node whose only content is a scene).
- The dev SKIP EVENT now owes a start node's arrival when it has a pool or a scene (as the map presenter does), and a before-scene skip continues to the node's own event instead of dismissing it.

Tests only plus the narrate skill's last description sentence. Every landed string already matched the ledger, so no game string changed. Giver lines (`description` of bw-c2, bw-l5, bw-b1) left unpinned for 177.13.

- Defaults taken: the Breakwater's map description also became `[content] The Breakwater.` (the spec says the four maps); the shared Anvil village line and T's cave cache action lines stay (villages and action lines are 177.6's); a cutscene's `description` took the same placeholder as its `lines`.

Defaults taken: no price changed; the recounted floor (caches 44 + wages 252 = 296) makes the old "fourth and fifth cut approach a full act's income" reasoning false, so the comment says so and prices stay for T's tuning pass ([T to confirm #1]). The new pricing test reads two source files, so it is on the hermeticity IO allowlist.

PR body mutations: M1 register each scene as the node's own cutscene event instead of a slot; M2 `playBeforeScene` also consumes the node; M3 `playBeforeScene` skips `seenScenes`. Each new assertion fails under them.

Defaults taken: the reward lines W-03 to W-06 add no field; `bw-b1` waits on the `[content]` placeholder. Old saves are unsupported; `turnInLine` is authored and never saved. The turn-in line shows at stage `turn-in` and once the node's step is paid.

Defaults taken: ids H-01, F-01, S-01 with letters a to c, one tick per screen; stills are static HTML mocks on today's palette with a system serif (the fonts of record are not installed on the runner); the mock sources were not committed. The design direction already lives in docs/design-direction.md (156.1), so nothing else to absorb.

Defaults taken: a scene with no picture shows the picture of the nearest of the four with one (fewest roads on the Breakwater, the sea cave passage counted as a road, a tie to the first of windmill, chapel, watchtower, pass); a cutscene `description` is optional in the type, so none is written; `seenScenes` is still keyed by node id (no save change, old saves unsupported); the new `scripts/narrator-verdicts.test.mjs` is in the root `npm test` and 177.4 to 177.8 add their surfaces to it.

- Defaults taken: scroll cue is a foot fade with a chevron that shows while more column lies below and drops at the foot; the relic banner moved from over the card's foot into the column under the card.
- Retro: clean.

The mobile Stryker config computed its related-test set once from the two combat presenters, so a PR that mutated any other mobile file ran no test ("no test relates to these lines"). `mutation-pr.mjs` now passes the changed files in `EVAL_STRYKER_MUTATE` and the config reads it. Checked by hand: for `app/cutscene/index.tsx` the set now holds `cutscene-leaves-first.test.tsx`.

The line-96 survivor in the fixture builder is the `target.node !== undefined` operand, which is equivalent (a lookup on an undefined node finds no scene). The new per-node test kills the other mutants of that line.

Built inline, no builder subagent (one S chunk). Defaults taken:
- `retreatFromArrival` is a new engine function beside `answerUnsettledArrival`; `END_COMBAT` runs it for a flee outcome only (a defeat is still the death rule's to move), and the app's `answerArrivalAction` runs it for both the reveal's WITHDRAW and the prelude's FLEE. The reveal's WITHDRAW runs it twice (`fleeEncounter`, then `endCombat('flee')`): the second call finds `arrivedFrom` cleared and changes nothing, pinned by a test.
- `retryable` in the exploration view model is now reached only by a loaded old save; it was left alone.
- The hazard-free sim (`sim/run-fight.ts`) takes a road after a withdraw as before; from the previous node its next road may be the same fight again, which its once-per-node flee cap already bounds.
- The `withdraw-sub` style guard test (CRITIQUE pass 101) and its hermeticity-audit exemption are deleted with the line they guarded; `WITHDRAW_COST` left the prose lint's table.
- Visual baselines of the fight reveal (`combat-encounter.png`, `combat-elite.png`) change by the missing second line and are re-stamped by CI.

useRouter in the router shim now returns one frozen handle, so gates with `router` in their effect deps push their screen once. The mobile mutation run drops related tests that read a mutated file's source and narrows large related sets in PR mode. Three quest relic and scroll-cue mutants are pinned.

Defaults taken: `NARROW_OVER = 20`, PR mode only. Open question #1 and #2 are untouched; the log file lands with 180.1.

Defaults taken: a new test file `Enemy/e2e/enemy-descriptions.engine.test.ts` pins the six lines; the mercy-line drafts and the Death Beholder phase line keep their DRAFT comments.

The seven descriptions are word for word from rounds 3 and 4 of `plan/ballots/narrator-enemies.md`. The Tide-Gate's player-facing name is now The Half-Taken; its id, portrait key, slug, moves and TIDE are unchanged. Three chapter e2e tests (cave choir, lighthouse, keep causeway) pinned old descriptions inside `toMatchObject`; the description now lives only in `enemy-descriptions.engine.test.ts`, which covers all thirteen. Two mobile tests that assert or fixture the name were updated. The three DRAFT mercy-line blocks and the Death Beholder's DRAFT phase line are untouched.

Four of the five points were wrong in the doc and are corrected against the code: the lethal hazard (a first fatal crossing returns the player, one while dying resets the run), the foe roster (23 foes, every one but the Death Beholder carries enemy words, 11 `ENEMY_KEYWORDS`), the Breakwater questline (four steps from `breakwater-chapter.questline.ts`, 40 XP each) and the scenes (22, played from node slots). The hazard count (seven) already agreed. The spec's "thirteen foes" was the audit's count; the doc follows the code. The relic-source lines (Brooch, Belt) were left for 183.1.

Outside scope, unfixed: the `ACT1_POOL` comment in `axiomancer-mechanics/src/Enemy/enemy.library.ts` says six named normals and seventeen foes; the pool holds five and the library 23.

Defaults taken: a Held chunk is "named" when an Item's Rows lists its id or alias; an act's name is the chunk line up to its first ` · `; a Held chunk whose needs are open counts as waiting on the loop.

Defaults taken: the log lives in `docs/reports/ci-screens.md`; a flapping route is logged and named in the comment, and CI still re-stamps it. The recorder runs from the base branch's copy inside the re-stamp job, so it does nothing until this merges. A load-failed-only run, or a mutation comment on a PR with no re-stamp, is not recorded until someone runs the recorder by hand.

`selectChapterCompleteSummary(state)` in `axiomancer-mobile/state/presenters/chapter-complete.engine.ts` returns ordered rows (`level`, `vitae`, `nodes`, `fights`, `quests`, `shillings`, `deck`, `relics`), each `{ id, label, value, count, of? }`; the labels and the screen strings 182.2 needs are in `chapter-complete.copy.ts`. A stat the state lacks has no row.

Defaults (heads down; T confirmed the stat list 2026-11-22): the state counts neither deaths nor foes spared, so neither has a row. Fights won is the codex's `defeatedEnemies` length (each distinct foe once). Nodes resolved is a bare count. Quest steps read "n / 4" over the Breakwater questline only.

T (2026-11-22, on the screenshot): the last row is RELICS ACQUIRED, the chapter's relics the player carries or wears (each once) out of every relic `chapter1Content` grants; a relic from outside the chapter does not count.

`chapterHazards` lists one entry per Breakwater hazard node, its id the puzzle candidate id that `claimHazardPuzzleAction` logs (`BREAKWATER_HAZARD_PUZZLES`), and throws when a hazard node has no entry. Other maps still list `HAZARD_LIBRARY`. No change to `scripts/sim-report.mjs` or the Worker's `reports.ts` (the universe's shape is unchanged); `sim-report.test.mjs` pins `| hazards | 7 | 5 | 71% |` on a fixture.

The three relics are `relicSource: 'elite'`; the elite pool holds seven. `orphanItems` in `World/roster-health.ts` now counts an elite-source relic as granted when a registered elite fight can drop it (`eliteDropIds`: an elite with no drop list draws from all of them; the tier follows the game's rule, payload tier else the foe's registry tier, #1701), so Crimson Circlet, the Elementalist's Signet, Thornback Signet and the Suppliant's Ring lose their orphan pins too. The pins left are the Carapace Belt, Brimming Locket and Penitent's Brooch.

T (2026-11-22): those three go into the spare reward pool, dropping 5% from a spared normal foe and 15% from a spared elite. That is new work for `/plot`, not this chunk.

Outside scope, unfixed: the test title "no live relic is elite-only yet" in `elite-relic-drop.engine.test.ts` is stale (its assertion holds).

`takeTravelAction` on the crossing out of `STARTING_MAP` only sets the transient `travel.chapterComplete`; it records nothing and does not move the world, toast or save. `TravelGate` replaces `/travel` with `/chapter-complete` once; `CONTINUE` (`actions.continueChapter`) records the node, fires `recordRunClosed(..., 'chapter-clear')`, moves the world into the Charcoal Wood and saves, so a reload on the screen records nothing twice (#1702). A save reopened on the screen stands on the far bank with the crossing still to take. The cave shortcut and later crossings open no screen. The sim's run driver and `skip-event` call `continueChapter()` after the held crossing, so the sim still ends at `chapter-clear`.

Defaults (heads down): CONTINUE walks on (T, 2026-11-22). The new smoke route's baseline PNG is CI's own capture (the renderer of record). The screenshot is 390 px wide (the smoke size); rows cap at 340 px, so 375 does not clip.

The first five fights of a fresh run now take a median of 26 foe turns over wanderer seeds 1 to 100 (p25/p75 24/28), down from 32 (30/35). The run driver played the runs; the harness was a throwaway, not committed.

Defaults taken (heads down, T accepted both calls at the plot's merge): early multiplier 1.5, last early level 3. `ENCOUNTER_ENEMY_HP_MULTIPLIER` is kept as the base value and `encounterEnemyHpMultiplier(level)` added beside it in `axiomancer-mobile/state/actions.ts`. `sim/run-driver.test.ts`'s boss-damage test raised its boss to level 50: the lighter opening lets the merciful seed-1 run clear a level-30 boss.

Left as they are: `docs/reports/chapter1-enemies.md` (a generated report, re-recorded by its own run) and `lane-pacing.cli.ts`'s level 1 and 3 rows, which still play at the base x2 unless `--hp=1.5` is passed (the spec keeps the CLIs on the base value).

- The filing runs in `pr-resolve.yml`'s `scan` job on the push to main a merge makes, not in the `merge` job the spec names: that job only arms GitHub auto-merge, so the PR is not merged yet when it runs.

- Defaults taken heads down (190.1): a kept line is `kept-edited` when its note has a `*` or its Approved text differs from the drafted card; the split key is the slot id alone (sha256, under 30 of 100 held out), so a slot stays on one side across rounds; the voice ledger's round 1 maps to `narrator-voice-2026-11-08` by date, and the unchosen cards of its two locked slots count as cut (4 pairs); the quest reward lines and the Saint Beneath's entry in `narrator-chapter1.md` are left out because T delegated them unread. Counts on this commit: 109 records, 19 pairs (13 train, 6 held out).

- Defaults taken heads down (190.2): a pair counts as agreed only when the judge picks T's keep in both A/B orders; T's keep is the drafted text, not T's edited text; agreement on all 19 pairs is printed beside the held-out gate as information (the judge is never tuned, so it cannot leak); `--dry-run` writes nothing. Result on this commit (`docs/reports/skill-tune/narrate-judge.md`): held out 2 of 6 agreed (33%), 3 order-inconsistent; all pairs 6 of 19 (32%), 11 order-inconsistent; not measurable (6 held-out pairs against a floor of 20, and the agreement is below chance). The lint passes 17 of 19 of T's keeps and all 19 cuts, so it does not separate them. 38 Sonnet calls.

- Defaults taken heads down (190.3): the round uses the first pair of each slot (10 train slots, 5 held out) to fit the 100-call cap; a draft scores when it passes the lint and T's kept line does not win both A/B orders (one order on train slots, by a hash of the slot id); each candidate is one edit to the in-memory learned section and only the best can be kept; drafts are held in memory, never written. Result (`docs/reports/skill-tune/engine-trial.md`, Node engine): held out 60% before and after, 3 edits proposed (each scored 80%, one slot better), 0 kept because the judge is not measurable, 81 Sonnet calls, 681 s.

- Defaults taken heads down (190.4): the venv, the GitHub clone, the run and every draft stay in the session scratchpad; a `claude` shim first on PATH counts every call, refuses past 100 and forces Sonnet; the draft task is a rewrite of T's cut line (the pairs carry no separate brief), scored when it passes the lint and the judge picks it in at least one A/B order; 1 epoch, 1 step, at most 3 edits; 2 of the 100 calls went on smoke tests. Result (`docs/reports/skill-tune/engine-trial.md`, SkillOpt package): held out 5 of 6 before and after, 3 edits proposed, 0 kept (a tie is not strictly higher), 79 calls for the round, 250 s. A defect gave the two pairs of a two-cut slot one id during the run (fixed in the adapter after it; a clean rerun needs about 79 calls). The two engines' scores are not on one scale; the report's side-by-side says why.

- Defaults taken heads down (191.1): any slot note makes a keep `edited` (only T can say whether it changes the card; a note of "None" is no note); a `CUT slot` line is its own value, `cut`, with no keep; Merciful P-06's MERGE keeps P-06a with P-06c as `alsoKept`; the pitch is the ballot page's slot role, the sub-lane its tab; Blood Price's page has no ballot id, so the family name stands in; Globals read `trig` and `body` as FREE and `paidDelta` as PAID. Blood Price's eight purple "d" drafts are not on its ballot page (their text is in sandbox commit 7ae374fad), so those eight kept slots carry `keptOffPage` and a judge must skip them. Counts on this commit: 120 slots; clean keeps 30, 9, 11 and 18 (Blood Price, Elementalist, Defender, Merciful), edited 0, 20, 18 and 10.
- The README edit drops the "needs" clauses from spec 191's Asap lane entries before a close can trip them (footgun `lane-prose-needs`).

- Defaults taken heads down (191.2): `docs/lane-creator-drafting.md` is titled "Learned from T's picks" and holds only its header and "None has been adopted yet."; step 3 in `docs/lane-creator.md` and `.claude/commands/lane-creator.md` each gained one added sentence naming it, with no rule moved or reworded.

<!-- plan-prune end -->

<!-- plan-prune begin file=plan/notes.md section=- date=- line=1 -->
- `fightsWornUnknown` (192.2, A3) reads `signatures_json IS NULL`, but migration 0005 made the column `NOT NULL DEFAULT '[]'`, so a pre-0005 fight reads `'[]'` and looks like "wore none"; the figure is always 0 on the live D1. Fixing E3 needs a migration or another marker; spec 192's wording assumes a null that cannot occur. (found by the 192.2 builder, 2026-12-01)

- Defaults taken (191.3): one judge call per judged slot under the 100-call cap, so each family gets an equal share of 25 judgeable slots chosen by the lowest FNV-1a hash of `family/slot` (shares 22, 26, 26 and 26); the candidate order is a stable shuffle seeded by the same hash; card ids named inside a candidate's `why` line are replaced with "another card"; each family's Session 0 rulings go into the prompt verbatim; an unreadable reply counts as judged and not agreed; chance is the share of a slot's candidates T kept (higher for Merciful's MERGE slot); Blood Price's 8 off-page slots and 4 `CUT slot` lines are skipped. Result (`docs/reports/skill-tune/card-judge.md`): 46 of 100 overall (46%) against chance 34% and a floor of 50%, so not measurable; Blood Price 45%, Elementalist 46%, Defender 69%, Merciful 23% (below chance); picked position A 27%, B 50%, C 23%. 100 Sonnet calls.

- Defaults taken (192.4): `REPORT_SPECS` in `backend/src/reports.ts` is keyed by `ReportName`, so a missing or extra report fails the type check; `handleReport` reads it for the `?source=` default and for whether `?card=` applies (only `card-usage`). `card-vs-bot` lists no filters (it reads neither); the handler still validates `?source=` for it, as before. `ADR-0004` names the table; `ADR-0001` documents only the list routes, so it is unchanged. `backend/test/report-specs.test.ts` walks every report name.

- The cause was `resolveCurrentMapEventAction` never calling `save()`: the move's own save runs before the node's event resolves, so a scene's `giveQuestStep`, a reach tick or an arrival settle stayed in memory. `saveIfQuestsMoved` now saves when a resolve moves the quest log (quest-screen and generic paths). The bw-l5 loss is not the app's: every app write was issued; web localStorage commits lazily and a killed browser drops it (inferred, not reproduced).

Defaults taken: the spec's `InteractionType` is named `InteractionTriggerType` in code; narrowed that to `'amplify_damage'`. `story-catalog.ts`'s `treeOf` read `npc.dialogue` through a cast; it now reads `npc.dialogueTree`.

Defaults taken: the mobile queue-entry field `replaceIndex` became `position` too; the hazard puzzle's own cache call and test dropped `playerLevel`.

<!-- plan-prune end -->

<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-12-17 line=1436 -->
- Card-face parity: bring the card-editor + devlog catalog onto THE PRINTED
  PLATE: moot, since the library is the three grey cards (D36), the card
  editor is deleted (D56), the DevLog catalog shows live content only (D57),
  and any new card face is designed in the owner-led card sessions (D37).
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-12-17 line=1440 -->
- Run/meta-progression as a wrapper over `PRESET_LINEAGE`: moot, since the
  presets and their lineage were purged with the card library (D36).
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-12-17 line=1442 -->
- The 27 damned exemplars + 81 besetting sins hiding inside Phase 44h: moot,
  since the philosophy grid they re-skinned was removed with alignment and
  philosophy in T6 (D39).
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-12-17 line=1445 -->
- Enchant/disenchant hooks are per-card engine code: moot, since every
  enchant/disenchant card was purged (D36), carrier-less engine mechanics are
  deleted (D50) and no swap pool exists to grow (D37).
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-12-17 line=1448 -->
- Pricing-lint paper credit on no-calendar non-DoT effects: moot, since the
  MARK-style carriers it priced were purged (D36) and the carrier-less
  mechanics and their pricing are deleted (D50).
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-12-17 line=1451 -->
- Starter-library trim + duplication pass: moot, since the purge cut the
  library to the three grey cards and removed the presets (D36); the
  duplication half has nothing left to duplicate.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-12-17 line=1454 -->
- Swap-pool candidate authoring: moot, since the presets it refined were
  purged (D36) and no card is authored outside a guided session with T (D37).
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-12-17 line=1456 -->
- Choice-width instrument: moot, since it was an instrument over the preset x
  stage matrix; the presets are gone (D36) and the deck-matrix baseline is
  retired until the retune (D57).
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-12-17 line=1459 -->
- Combat challenge-gradient retune: moot, since it tracked preset win curves
  that no longer exist (D36, D57); the tuning doc it pointed to is archived.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-12-17 line=1461 -->
- Enemy themed decks: moot, since the roster reset to three keyword-less
  enemies (D48) and the ten-theme player library it borrowed from was purged
  (D36).
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-12-17 line=1464 -->
- Mid-game preset deck library: moot, since the preset libraries were purged
  (D36) and card libraries are built only in guided sessions with T (D37).
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-12-17 line=1466 -->
- Preset deck-budget lint: moot, since there are no presets (D36) and the
  pricing machinery it would extend is deleted (D50).
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-12-17 line=1468 -->
- Doctrine-curve check in the nightly baseline: moot, since the presets are
  gone (D36) and the nightly baseline is retired until the retune (D57).
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Rejected date=2026-12-17 line=1470 -->
- No player-applied "the foe takes more damage" debuff: met, since A Plain
  Word applies VULNERABLE +25% to the foe (D42, D43); the rest of the row's
  wiring plan is card-session work (D37).
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-13 line=1623 -->
- Pass 63 (2026-12-13): no candidates. The 2026-12-09 PR-review MED rows (#1907 to #1919: ten test gaps, four process rows) are the cluster pass 61's "Review MEDs on passing PRs have a drain" candidate already holds; no new source type. Nothing new in the 170 commits since pass 62 (nightly sims, truth runs, 177.x and 204/205 builds) outruns the plan.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-06 line=1624 -->
- Pass 58 (2026-12-06): four rename-pin test-gap MEDs from PRs #1819 and #1820 (`position`, `accentForEffect`) are one cluster from two reviews, one source type; left in `plan/AUDIT.md` for `/iterate`. The expand queue already holds the open loop-tooling and Chapter 1 candidates; no new signal beat them.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1627 -->

- (pass 22) The only SUMMON carrier can't reach wave 2 (CRITIQUE `[MED]`, with
  Phase 90 `[-]`). It's enemy-roster work for `/adjust-enemies`, not a phase.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1630 -->
- (pass 22) Hazard intros narrate the player as "he" (CRITIQUE `[MED]` pass 56).
  It's one `/iterate` tick of copy across six hazards, too small for a phase.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1632 -->
- (pass 23) The Minor Healing Potion heals 10 against a 160-170 VITAE pool
  (CRITIQUE `[LOW]` pass 65). It is a number change on an existing item, so
  it is a balance call for B2's pass and not a phase. Held for the
  owner-led track.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1636 -->
- (pass 24) Hazard route-select at 375: the top strip runs its three
  segments together and the hand fan clips card names again (CRITIQUE
  `[LOW]` x2, pass 68). Each is one `/iterate` tick, and B3 (hazard
  redesign, owner-led) will rework this screen, so a phase would be spent
  on a surface about to change.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1641 -->
- (pass 24) Held for the owner-led track: no new content signals this pass.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1642 -->
- (pass 25) Main menu on desktop: the rows run 1232px edge to edge
  (CRITIQUE `[LOW]` pass 69). One `/iterate` tick: cap and centre the column.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1644 -->
- (pass 25) RC walk items 6-10 (fight-summary "ph" and the empty DoT row,
  Sea Cave opening as Cracked Cliff Path, the coach card over the detail
  modal, the reward glyph overlap, the city backdrop in the Charcoal Wood).
  Each is a separate one-tick fix on a different surface, with no shared
  cause to make a phase. Items 2-5 and 11-13 are filed above.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1649 -->
- (pass 25) Held for the owner-led track: no new content signals this pass.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1650 -->
- (pass 26) Critique pass 71's hazard voice finding (the Creeping Rot's
  "his arm") was fixed in `81ab72b6`, and the voice test now reads every
  hazard string. No phase needed.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1653 -->
- (pass 26) Held for the owner-led track: no new content signals this pass.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1654 -->
- (pass 27) The 1280 combat hand-fan overlap, the 375 map pane's empty
  band and the hazard hand's CLIFFRUNNER mid-word break (CRITIQUE pass 73).
  Each is one `/iterate` tick on its own surface. The two fans
  (`handFanLayout`, `routeFanOverlap`) do share a job, but the combat fan
  seats between corner chrome and the hazard fan does not, so merging them
  is not the cheap fix. Not a phase.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1660 -->
- (pass 27) Held for the owner-led track: no new content signals this pass.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1661 -->
- (pass 28) Critique pass 74's two rows (the A Plain Word paid column at
  1280 and the title scrim seams) were fixed in `8d579f67` and
  `85672440`. The desktop hand fixes since pass 27 (`cc556113`,
  `8d579f67`) are one surface, the hand, fixed in two steps. Not a phase.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1665 -->
- (pass 28) Held for the owner-led track: no new content signals this pass.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1666 -->
- (pass 29) Critique pass 75's MED row (the phone hub opens the Breakwater
  at the ~0.15x zoom floor, so the 44px node markers draw at ~6px). The
  suggested fix, counter-scaling the marker and its press target by
  `1/scale`, is one `/iterate` tick in `ExplorationNode`/`MapCanvas`. #339,
  the camera issue it looks like, is already fixed (see the reconcile row).
  Not a phase.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1672 -->
- (pass 29) Critique pass 75's LOW row (a two-line hazard hand card clips
  its paid row) is the fourth hazard hand-card text fix in a week
  (`8d5aee2a`, `d63cf279`, `f9d7c190`). The pass 24 reasoning holds: B3
  (owner-led) reworks this screen, so `/iterate` should handle it one tick
  at a time and not as a phase.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1677 -->
- (pass 29) Housekeeping: critique pass 75 (`aa973af0`) filed both of its
  open rows under `## Done`, so `/iterate` could not see them. This pass
  moved them into `## Pending` with their text unchanged. One occurrence
  so far. If it happens again, the `/critique` filing step needs a look.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1681 -->
- (pass 29) For `/oversight`: ten loop-shippable candidates are waiting
  above, and every open build-plan row is attended (R11, R12, RC2) or
  owner-led. Until something is promoted, `/march` falls through to
  `/iterate` on every tick that has no critique or expand due.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1685 -->
- (pass 29) Held for the owner-led track: no new content signals this pass.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1686 -->
- (pass 30) Since pass 29, Blood Price BT and BT1 (D80, D81), the D79
  colour-match removal and the Doorwarden ramp (D82) all shipped in T's
  sessions, and their plan docs were updated in the same commits. Spec
  and part-plan drift since the last pass is already reconciled. No phase
  follows from it.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1691 -->
- (pass 30) For `/oversight`: the pass 29 note still stands. Ten
  loop-shippable candidates are waiting, and BT2, R11, R12 and RC2 are
  all attended.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1694 -->
- (pass 30) Held for the owner-led track: no new content signals this
  pass. Blood Price is T's own track, now live.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1696 -->
- (pass 31) RC2 walk item 1 (no aftermath panel after a victory, spare or
  exploit) and item 7 (SPARE and EXPLOIT carry no explanation) are new
  evidence for the existing "Victory and mercy panels do not say what the
  player gained" candidate above, not a new row.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1700 -->
- (pass 31) Critique pass 79's desktop row (the 520px menu column overhangs
  the 464px title plate) is one more case for the existing "One desktop
  column for every screen" candidate. Its two other rows (the title's
  call-to-action left in the accessibility tree after EMBARK, and the
  drive capturing the title 0.7s into a 2.65s intro) are one `/iterate`
  tick each. Not a phase.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1706 -->
- (pass 31) Housekeeping for `/iterate`: AUDIT's `[tooling]` row on the
  guard's worktree lexicon false findings is still `[ ]`, but `a6803989`
  shipped its fix and self-test. It wants ticking with that hash.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1709 -->
- (pass 31) Held for the owner-led track (D58): the Brine Hag's 152 VITAE
  in every region (AUDIT `[balance]`; a missing region scale is a bug for
  `/iterate`, a retune is T's call, B2); WEAPON and ARMOR satchel slots
  reading "bare" because nothing in Act 1 fits them (RC2 item 16, equipment
  content); "Momentum" naming two things and "payload" / "souls" unexplained
  (RC2 item 15, lexicon and keyword work under D37).
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1715 -->
- (pass 33) `pr-resolve` has failed on every push to `main` that needed a
  Claude resolve (6 of the last 45 runs, all with "Unsupported event type:
  push" from `claude-code-action` in `_claude-skill.yml`): a loop PR with a
  non-union conflict is never resolved automatically. One infra fix, so it
  is filed as an AUDIT `[infra]` row for `/iterate`, not a phase.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1720 -->
- (pass 33) The Globals-stack docs row (`card-rules-inventory.md` §17 still
  says "unique in play") is a one-line annotation for `/iterate`.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1722 -->
- (pass 33) Held for the owner-led track: no new content signals this
  pass. P-04c's rework (`f59eadf1`) was T's card session.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1724 -->
- (pass 34) Shilling prices printed two ways: the village stalls read "12s"
  (fixed in #531) and the anvil still reads "40s" (CRITIQUE `[LOW]`, iterate
  residue). One root, two screens: one `/iterate` tick for the anvil, and a
  shared price formatter if a third screen drifts. Not a phase.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1728 -->
- (pass 34) BT2b (#529) drew three follow-up fixes within a day: the outer
  card's FREE pill (`9d44ca5e`), the Plain Blow pill (#534) and the dock's
  VITAE cap (#535). Under the 3-retry bar, and each follow-up is a signal
  for an existing candidate ("Printed equals applied", "One desktop
  column"), so no brief-refresh candidate.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1733 -->
- (pass 34) The `pr-resolve` hand-dispatch guard (CRITIQUE `[LOW]`
  antagonist on #526) is one workflow edit for `/iterate`.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1735 -->
- (pass 34) Held for the owner-led track: no new content signals this pass.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1736 -->
- (pass 35) The four combat a11y LOW rows (VITAE announced twice, two IN
  PLAY chips with one label, the SACRIFICE-floor callout announcing
  nothing, a die tap refused at the floor with no haptic or reject line)
  are already split between "The combat board reads once, in order" and
  "Refusals reach every channel". They add weight to those two candidates,
  and neither needs a new one.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1742 -->
- (pass 35) The village rest's Minor Healing Potion (10 VITAE against a
  160-170 pool, CRITIQUE `[LOW]`) is an item tuning value. Held for T's
  session (D37/D88 content surface); not filed.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1745 -->
- (pass 35) PF3 and PF4 (T's mobile-perf plots) are both claimed by open
  PRs (#549, #553), so nothing here duplicates them. PF2 stays attended.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1747 -->
- (pass 35) Held for the owner-led track: no new content signals this pass.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1748 -->
- (pass 36) The Act 1 enemy retune to the LV1 curve. Measured truth at
  2f2a6c6 has every non-door Act 1 fight at 100% for both decks from L6 on,
  with lowest-VITAE p10 at 0.79 to 0.98. The LV1 brief names that retune as
  T's own follow-up ("T will `/plot` it"), and it is enemy content (D88/D89),
  so it is not filed here.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1753 -->
- (pass 36) The rest/cache line's tense slip (CRITIQUE `[LOW]` pass 89) and
  the pr-resolve hand-dispatch guard (CRITIQUE `[LOW]`, antagonist on #526)
  are each one `/iterate` tick.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1756 -->
- (pass 36) Stale `loop:opened` issues: no new leak since pass 32's note
  (#468). The reconcile candidate above stands at its score.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1758 -->
- (pass 36) EV1c, EV1d and B3a-B3f are claimed or waiting on claimed rows
  (#579, #581), so nothing here duplicates them.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1760 -->
- (pass 36) Held for the owner-led track: no new card, keyword or art signals
  this pass.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1762 -->
- (pass 37) No new candidate. In the 22 first-parent commits since pass 36,
  B3a-B3e, EV1c, EV1d, the Sentry perf signals and the dev-menu slim
  shipped, RV1 was plotted (RV1a is claimed by #596) and measured truth ran
  with 0 drift. No spec or design file changed. The new signals were
  rescores of three existing rows (deploy-check-grace, the lexicon lint,
  isolated-worktree-shell), not fresh clusters.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1768 -->
- (pass 37) The "drag · pinch" desktop gesture line (CRITIQUE `[LOW]` pass
  91) and the rest/cache tense slip (pass 89) are one `/iterate` tick each.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1770 -->
- (pass 37) Lesson `background-then-end-turn` (ship EV1c, seen 1×) is
  waiting for a second sighting before any automation.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1772 -->
- (pass 37) B3's follow-ups (Act 1 rollout, cutting the three-round paths,
  retiring "Hazard deck-thinning remove-card consumer") wait on T's B3f
  verdict and a new `/plot`. Nothing is filed ahead of them.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1775 -->
- (pass 37) Held for the owner-led track: no new card, keyword or art signals
  this pass.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1777 -->
- (pass 38) No new candidate. In the 21 first-parent commits since pass 37,
  RV1a (#596) and RV1b (#602) shipped, RV1c is claimed by #610, critique 92
  filed two LOW rows and measured truth ran with 0 drift. No spec or design
  file changed. The new signals were four notes on existing rows (root
  `npm test`, deploy-check-grace, PR labels, the queue shards).
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1782 -->
- (pass 38) The pointer-copy cluster (critique 91's "drag · pinch", and
  critique 92's mouse-emulating mobile capture and desktop "tap" lines) is
  closed: #598, #604 and #606 fixed all three. A lint for device verbs in
  player copy belongs to the lexicon-lint candidate if a fourth one turns up.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1786 -->
- (pass 38) The shadow reviewer's first verdicts (#606 pass with one LOW,
  #610 pass) are too few to cluster. The Stage 2 read waits on 20 reviewed
  merges (`plan/NEEDS_T.md` `pr-review-stage-2`).
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1789 -->
- (pass 38) Held for the owner-led track: no new card, keyword or art signals
  this pass.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1791 -->
- (pass 39) No new candidate. Of the 23 first-parent commits since pass
  38, B3e2 (#619, #623) and RV1c (#610) shipped. Five `/iterate` ticks
  drained critique 93's two rows and three older LOW rows, and HP1 and
  HP2 were plotted (HP1a is claimed by #628, and the rest of HP1 and HP2
  waits on it). Critique 94 found nothing. No spec or design file
  changed. The new signals were three rescores: deploy-check-grace up,
  the attribution lint up, and the screen-reader walk down.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1798 -->
- (pass 39) Lessons `brief-ui-reuse-unnamed` (plot B3e2) and
  `ccr-graphql-403` (ship B3e2) are each seen 1×, so they wait for a
  second sighting. If `ccr-graphql-403` comes back, the fix is a REST
  fallback in `scripts/loop-issue.mjs`, and that is the loop's to make.
  Rotating anything is not part of it.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1803 -->
- (pass 39) AUDIT `[tests]` "seeded review replay" is a measurement run
  for `/iterate`, not a phase.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1805 -->
- (pass 39) Held for the owner-led track: no new card, keyword or art
  signals this pass.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1807 -->
- (pass 40) AUDIT `[finding]` "Five reachable routes have no play path from
  a fresh save" (FM1d drive): the Act 1 maps do stage anvil and rest nodes
  (`World/MapEvents/content.ts` `blacksmithPool`, `innRestPool`,
  `campRestPool` on all four regions); the gap is the drive's walk, not the
  game. One `/iterate` tick on the drive, not a phase.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1812 -->
- (pass 40) CRITIQUE `[LOW]` "the opening hand never reaches the fight's
  event stream" (BE2f) and AUDIT `[debt]` "the escape ledger classifies past
  PRs against today's filters" (LG1b): each names its own one-tick fix.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1815 -->
- (pass 41) Spec drift since pass 40 is all T's: `plan/revamp/breakwater-map.md`
  (each region a chapter, D106; the Act Boss at the end of Chapter 4),
  `relics.md` (LR1, SG1, SB1, D107) and `cards.md`. Each change already has
  its build-plan rows or its Item in `plan/deadlines.md`, so none is filed.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1819 -->
- (pass 41) No phase is pickable: DF1a is claimed by #991 and LR1f by #987;
  DF1b-DF1e and CH1f wait on them; HP2d is held on HP4e (HP4 Follow-ups);
  UP1h needs B2 (blocked). Every other open row is attended.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1822 -->
- (pass 41) CRITIQUE `[MED]` "the display face's zero reads as an 8" (pass
  104) and `[LOW]` "WITHDRAW's sub-line at 1.95:1" each name a one-tick fix.
  CRITIQUE `[MED]` "the hand fan cuts four of five names at 375" re-signals
  the pending "Combat board first-hand legibility at 375" candidate (6.5),
  unchanged.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1827 -->
- (pass 41) Lessons `green-is-not-ran` (3×), `negative-result-needs-a-live-probe`
  (4×) and `red-leg-is-infra-noise` (4×) are open with no candidate, but each
  is already met by a mechanism: `pr-review.mjs`'s `could-not-fail` parent
  gate, and `skills/fix-ci.md` §5 item 2's rerun-once. The next retro that
  sees one should mark it `guarded by` that mechanism rather than file a row.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1832 -->
- (pass 42) No phase is pickable: QL1b, DY1b and MD1b are claimed by #1017,
  #1018 and #1016; QL1c-QL1g, DY1c-DY1d and MD1c wait on them; HP2d is held
  on HP4e; UP1h needs B2 (blocked). Every other open row is attended.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1835 -->
- (pass 42) CRITIQUE `[MED]` "the barred gothic zero still prints in about a
  dozen numeric styles" (pass 106) re-signals pass 104's zero row after
  #1005's three-style fix. Its suggested fix already carries the guard (a
  `TYPE.figure` token or a lint on figure-named styles), so it is one
  `/iterate` tick, not a phase; file a candidate only if a third pass finds
  the zero again after that tick.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1841 -->
- (pass 42) The pass-41 candidate "The Defender in measured truth" (6.0) is
  now unblocked: DF1d (#1000) and DF1e (#1002) shipped, and
  `docs/reports/measured/latest.md` at 77ecc5b still has no Defender column.
  The pass-41 candidate "The critique drive sees the MVP's node screens"
  (6.5) gains `/quest` (QL1c) and DY1b's return moment as screens no pass
  will see; CRITIQUE's `/cache` and satchel row was raised to MED at pass
  105. Both unchanged; promote with `/plot`.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1848 -->
- (pass 42) QL1's A4 (no save migration; a pre-QL1 Breakwater save can
  strand at bw-22) and DY1's follow-ups (a standing dying mark on the map, a
  measured retry at 1 VITAE, dying's other effects after the MVP) are T's
  calls or wait on play, each with one signal; not filed.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1852 -->
- (pass 43) No candidate filed; three rescores (the critique drive 6.5 to
  7.5, `deploy:check`'s grace 5.0 to 6.0, the missing-install message 3.0 to
  3.5). Since pass 42, QL1a-QL1d, QL1g, DY1a-DY1d, MD1a-MD1c and DL2a shipped
  from T's plots; the one spec diff (`breakwater-map.md`, QL1d) is that
  phase's own record.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1857 -->
- (pass 43) No phase is pickable: DL2b is claimed by #1027; QL1e, CH1e and
  the rest are attended; QL1f and CH1f wait on them; HP2d is held on HP4e;
  UP1h needs B2 (blocked).
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1860 -->
- (pass 43) Lesson `mobile-owns-save-timing` (ship DY1b) is seen 1×; it
  waits for a second sighting.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1862 -->
- (pass 44) One candidate filed (the truth run tells a moved ledger from a
  balance drift, 7.0); two rescores (the critique drive 7.5 to 5.0, the
  danger band 5.5 to 6.0). Since pass 43, MQ1a-MQ1c, NK1a-NK1d, WR1a-WR1b,
  BW1a-BW1c and AL1 shipped from T's plots; the spec diffs (`spec.md` in
  `dadbdd4c`, `breakwater-map.md`, `breakwater-vision.md`) are those phases'
  own records and the docs catching up.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1868 -->
- (pass 44) No phase is pickable: no `loop:pr` PR is open, but IT2a, BW1d,
  CH1e and the rest are attended; IT2b, BW1e and CH1f wait on them; HP2d is
  held on HP4e; UP1h needs B2 (blocked).
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1871 -->
- (pass 44) CRITIQUE's five node-screen copy rows from passes 109-110 (the
  Anvil named twice and typed into the screen, rest full twice, "no walking
  back out" against WR1's walk-back, repeated cache chips, the cache card
  rolled from `Math.random`) are one `/iterate` tick each. The Anvil's
  literals feed the lexicon-lint candidate (6.0) as one more UI string
  surface no lint reads; not filed apart.
<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CANDIDATES.md section=Considered (below threshold) date=2026-12-17 line=1877 -->
- (pass 44) CRITIQUE `[MED]` (the desktop hub frames the current node off
  the pane) and issue #339 (the camera fits once and never re-frames) both
  point at `computeFocusTransform`; the row has its fix and a test named,
  so it is an `/iterate` tick, not a phase.
<!-- plan-prune end -->

<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-30 line=1045 -->
### [x] [finding] `narrate-round.mjs:107`: The `/m` flag makes `$` match at the end of the first line, so a non-dry rerun rewrites… (PR #1785 review, 2026-11-30)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1785 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1785#issuecomment-7295637310). `scripts/skill-tune/narrate-round.mjs:107`: [a1:logic][a1:seams][control] The `/m` flag makes `$` match at the end of the first line, so a non-dry rerun rewrites `engine-trial.md` with only the first line of the SkillOpt section (417 of about 10,300 chars). Drop `/m` or use `(?![\s\S])`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-30 line=1052 -->
### [x] [tests] `claude-shim.sh:1`: The shim is the only enforcer of the 100-call cap for the SkillOpt round (exit 97, forced `--model… (PR #1785 review, 2026-11-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1785 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1785#issuecomment-7295637310). `scripts/skill-tune/skillopt/claude-shim.sh:1`: [tests] The shim is the only enforcer of the 100-call cap for the SkillOpt round (exit 97, forced `--model sonnet`) and nothing tests it; `scripts/` has no `verify-*` workflow.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced. (shipped: `claude-shim.test.mjs` pins the cap refusal, the forced model and the fake replies)

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-30 line=1059 -->
### [x] [tests] `pr-file-meds.test.mjs:396`: The unknown-before branches are untested: a well-formed sha missing from the repo (`isCommit`… (PR #1780 review, 2026-11-30) (shipped: the missing-sha and force-push lookbackBase cases are tested in `scripts/pr-file-meds.test.mjs`)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1780 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1780#issuecomment-7294610479). `scripts/pr-file-meds.test.mjs:396`: [tests] The unknown-before branches are untested: a well-formed sha missing from the repo (`isCommit` guard) and a real commit unrelated to after~30 (the `--is-ancestor` catch, a force-push) are never passed, so inverting either would still pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-30 line=1066 -->
### [x] [finding] `strip-comments.mjs:62`: On CRLF files `ownLine` and `blankLineAt` fail on the trailing `\r`, so every comment-only line… (PR #1783 review, 2026-11-30) (fixed in the #1783 follow-up PR: `[ \t\r]` in both checks, same-line comments merged; CRLF and same-line tests in `scripts/strip-comments.test.mjs`)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1783 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1783#issuecomment-7294675861). `scripts/strip-comments.mjs:62`: [a1:logic][a1:seams][control] On CRLF files `ownLine` and `blankLineAt` fail on the trailing `\r`, so every comment-only line leaves a blank line behind (`x\r\n// c\r\ny\r\n` gives `x\r\n\r\ny\r\n`); two comments sharing one own line do the same.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-30 line=1073 -->
### [x] [process] `AUDIT.md:75`: The tick note on the ADR 0004 row cites regression tests, but that row was fixed by a docs edit… (PR #1783 review, 2026-11-30) (fixed in the #1783 follow-up PR: the tick note now names the two doc edits)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1783 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1783#issuecomment-7294675861). `plan/AUDIT.md:75`: [control] The tick note on the ADR 0004 row cites regression tests, but that row was fixed by a docs edit that no test covers.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-30 line=1080 -->
### [x] [tests] `strip-comments.test.mjs:51`: The anchored `DIRECTIVE` regex is tested only for the prose-is-stripped case; `lexicon-ok`… (PR #1783 review, 2026-11-30) (fixed in the #1783 follow-up PR: the cases are pinned in `scripts/strip-comments.test.mjs`)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1783 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1783#issuecomment-7294675861). `scripts/strip-comments.test.mjs:51`: [tests] The anchored `DIRECTIVE` regex is tested only for the prose-is-stripped case; `lexicon-ok` mid-comment and the kept directive forms are unpinned.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-30 line=1087 -->
### [x] [tests] `strip-comments.test.mjs:31`: The rewritten own-line/trailing edit has no test for a comment at file start, a last-line comment… (PR #1783 review, 2026-11-30) (fixed in the #1783 follow-up PR: the cases are pinned in `scripts/strip-comments.test.mjs`)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1783 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1783#issuecomment-7294675861). `scripts/strip-comments.test.mjs:31`: [tests] The rewritten own-line/trailing edit has no test for a comment at file start, a last-line comment with no trailing newline, two comments on one line, or CRLF.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-30 line=1094 -->
### [x] [finding] `strip-comments.mjs:29`: JSX text starting with `//` or `/*` is read as a comment; `<p>// x</p>` strips to `<p>`, breaking… (PR #1782 review, 2026-11-30) (fixed in the #1782 follow-up PR: regression tests in `scripts/strip-comments.test.mjs` and `scripts/check-comments.test.mjs`)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1782 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1782#issuecomment-7294457824). `scripts/strip-comments.mjs:29`: [a2:logic] JSX text starting with `//` or `/*` is read as a comment; `<p>// x</p>` strips to `<p>`, breaking valid JSX (same scan feeds `check-comments.mjs`).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-30 line=1101 -->
### [x] [finding] `strip-comments.mjs:56`: Blank-line collapse and trailing-space trim run on raw lines, so they rewrite multi-line template… (PR #1782 review, 2026-11-30) (fixed in the #1782 follow-up PR: regression tests in `scripts/strip-comments.test.mjs` and `scripts/check-comments.test.mjs`)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1782 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1782#issuecomment-7294457824). `scripts/strip-comments.mjs:56`: [a2:logic] Blank-line collapse and trailing-space trim run on raw lines, so they rewrite multi-line template literal and string contents.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-29 line=1136 -->
### [x] [process] `inventory.engine.ts:292`: The three-digit step does nothing for long labels (PHIALS, SEALED): they already sit at 8 for… (PR #1768 review, 2026-11-29) — closed 2026-11-29 (by design: the floor of 8 is deliberate, the comment says so, and a three-digit count on the PHIALS or SEALED tab is not reachable in Act 1)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1768 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1768#issuecomment-7260925217). `axiomancer-mobile/state/presenters/inventory.engine.ts:292`: [control] The three-digit step does nothing for long labels (PHIALS, SEALED): they already sit at 8 for counts of 10 to 99, and `Math.max(9 - 2, 8)` is 8 again at 100 and above, so the wider badge gets no extra room where the row is tightest. The new test pins this.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-29 line=1150 -->
### [x] [tests] `InventoryTabs.test.tsx:206`: The new assertions call `tabLabelSize` directly; no test renders `InventoryTabs` with a count of 10… (PR #1765 review, 2026-11-29)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1765 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1765#issuecomment-7254781446). `axiomancer-mobile/components/inventory/__tests__/InventoryTabs.test.tsx:206`: [tests] The new assertions call `tabLabelSize` directly; no test renders `InventoryTabs` with a count of 10 or more, so reverting the `t.count` wiring leaves the suite green.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced. (shipped on `loop/iterate-tabs-count-render`: a render test with a count of 12)

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-29 line=1157 -->
### [x] [process] `InventoryTabs.tsx:43`: The label size depends on label length only; a count of 10 or more widens the non-shrinking badge… (PR #1764 review, 2026-11-29)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1764 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1764#issuecomment-7253622317). `axiomancer-mobile/components/inventory/InventoryTabs.tsx:43`: [control] The label size depends on label length only; a count of 10 or more widens the non-shrinking badge and, by the readers' width estimate, can ellipsize STUFF (11 px) or SEALED (9 px) again on web at 375 wide. Unverified by a render.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-29 line=1164 -->
### [x] [finding] `InventoryTabs.tsx:42`: `adjustsFontSizeToFit`/`minimumFontScale` is ignored by react-native-web (repo says so at… (PR #1763 review, 2026-11-29)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1763 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1763#issuecomment-7252366566). `axiomancer-mobile/components/inventory/InventoryTabs.tsx:42`: [a1:logic][a1:seams][control] `adjustsFontSizeToFit`/`minimumFontScale` is ignored by react-native-web (repo says so at paid-line.engine.ts:5, HazardCard.tsx:197, RouteSelect.tsx:184); on web the label only ellipsizes, it does not shrink to 70%
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-29 line=1171 -->
### [x] [process] `InventoryTabs.test.tsx:190`: The test pins only the props, so it cannot catch the web no-op and nothing checks the fit at 375 (PR #1763 review, 2026-11-29)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1763 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1763#issuecomment-7252366566). `axiomancer-mobile/components/inventory/__tests__/InventoryTabs.test.tsx:190`: [control] The test pins only the props, so it cannot catch the web no-op and nothing checks the fit at 375
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-25 line=1178 -->
### [x] [tests] `CombatEncounterPanel.win-effects.guard.test.tsx:136`: could-not-fail: the only test change loosens `WINS_A_FIGHT` by dropping `-panel` and passes against… (PR #1755 review, 2026-11-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1755 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1755#issuecomment-7174487891). `axiomancer-mobile/components/combat/encounter/__tests__/CombatEncounterPanel.win-effects.guard.test.tsx:136`: [tests] could-not-fail: the only test change loosens `WINS_A_FIGHT` by dropping `-panel` and passes against the parent code too
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-25 line=1185 -->
### [x] [tests] `audit-capture.mjs:94`: the new loop break on `combat-victory`/`combat-rewards` and the guarded `combat-resolve-continue`… (PR #1755 review, 2026-11-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1755 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1755#issuecomment-7174487891). `axiomancer-mobile/scripts/audit-capture.mjs:94`: [tests] the new loop break on `combat-victory`/`combat-rewards` and the guarded `combat-resolve-continue` tap are not pinned by any test
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-27 line=1192 -->
### [x] [finding] `pr-file-meds.mjs:283`: `pushedPrs` reads only the push's own range, and the `pr-resolve` group keeps one pending run, so a… (PR #1751 review, 2026-11-25) — closed 2026-11-27 (CLI scans 30 commits back; filing is idempotent)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1751 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1751#issuecomment-7144302405). `scripts/pr-file-meds.mjs:283`: [a1:logic][a1:seams] `pushedPrs` reads only the push's own range, and the `pr-resolve` group keeps one pending run, so a cancelled run's merge is never re-scanned and its MEDs are never filed, with no warning.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-25 line=1199 -->
### [x] [finding] `pr-file-meds.mjs:54`: `cells()` splits on every unescaped pipe and `skills/review.md` never says to escape one, so a MED… (PR #1751 review, 2026-11-25)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1751 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1751#issuecomment-7144302405). `scripts/pr-file-meds.mjs:54`: [a1:logic] `cells()` splits on every unescaped pipe and `skills/review.md` never says to escape one, so a MED quoting `a \|\| b` makes the table unparsable and all of that PR's MEDs are dropped.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-26 line=1206 -->
### [x] [tests] `pr-file-meds.test.mjs:178`: `run()` has no happy-path test asserting the arguments handed to `write`; the "rejected twice" test… (PR #1751 review, 2026-11-25) — closed 2026-11-26 (happy-path run() test pins the write() arguments)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1751 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1751#issuecomment-7144302405). `scripts/pr-file-meds.test.mjs:178`: [tests] `run()` has no happy-path test asserting the arguments handed to `write`; the "rejected twice" test mocks `write` so it proves no retry.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-26 line=1213 -->
### [x] [tests] `pr-file-meds.test.mjs:290`: The lint-red `refused` guard has no test. (PR #1751 review, 2026-11-25) — closed 2026-11-26 (the lint-red refused guard is pinned)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1751 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1751#issuecomment-7144302405). `scripts/pr-file-meds.test.mjs:290`: [tests] The lint-red `refused` guard has no test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-26 line=1220 -->
### [x] [tests] `pr-file-meds.test.mjs:11`: `pushedPrs` range logic and the `gh pr view` wrapper are never exercised. (PR #1751 review, 2026-11-25) — closed 2026-11-26 (`pushedPrs` is exported and pinned against a real repo: range, missing, zero and unknown `before`; the `gh pr view` mapping stays in `cli()`, untested)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1751 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1751#issuecomment-7144302405). `scripts/pr-file-meds.test.mjs:11`: [tests] `pushedPrs` range logic and the `gh pr view` wrapper are never exercised.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-26 line=1227 -->
### [x] [finding] `audit-capture.mjs` cannot win a fight: its round loop targets testIDs no screen renders (PR #1744 review, 2026-11-24) — closed 2026-11-26 (PR #1755: the loop breaks on `combat-victory`/`combat-rewards`, the continue tap is guarded, `WINS_A_FIGHT` dropped `-panel`; pinned in PR #1757)
- category: finding
- impact: 4
- ease: 6
- detail: two MED findings from the `pass` verdict on #1744 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1744#issuecomment-7142778106), filed under T's rule of 2026-11-24 (a pass merges as-is, its MEDs go here; spec 189). (1) `axiomancer-mobile/scripts/audit-capture.mjs:101`: `playRound` (line ~218) taps `combat-resolve-continue` with no visibility guard, and no file in `app/` or `components/` renders that testID, so the first round waits 12 s and throws before a lethal blow; the mercy finish tap below it is unreachable. (2) `audit-capture.mjs:94`: the loop breaks on `combat-victory-panel`, which only the unmounted `CombatVictoryPanel` renders; the live win screen is `combat-victory` / `combat-rewards`, so after a finish tap the loop would call `playRound` on the win screen. Both predate #1742. Also LOW: the win-effects guard's `WINS_A_FIGHT` still accepts `combat-victory-panel`, and its header still says the walker half fails on this script.
- next: `/iterate`: bring `playRound` and the loop's exit in line with the current combat screen (the board's END PHASE flow, break on `combat-victory`), run `node scripts/audit-capture.mjs` once to show the aftermath capture lands, and drop `combat-victory-panel` from `WINS_A_FIGHT`; or retire the script if nothing reads its captures.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/notes.md section=- date=- line=1 -->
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

<!-- plan-prune end -->

<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1044 -->
### [x] [debt] `march.lanes.md:116`: The text says `/digest`'s gate treats an open `loop/digest-*` PR as not due, but `skills/digest.md`… (PR #1867 review, 2026-12-06) (shipped c5e8eb985, #1869)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1867 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1867#issuecomment-7467448866). `skills/march.lanes.md:116`: [a1:seams][control] The text says `/digest`'s gate treats an open `loop/digest-*` PR as not due, but `skills/digest.md` never calls `inflight` and no digest gate is added; an open digest PR from last night lets tonight's tick open a second one on a new date slug.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1051 -->
### [x] [tests] `loop-pr.test.mjs:666`: The `inflight <verb>` CLI mode (exit 0/1/64) and the new `cap` "outside the cap" output are never… (PR #1867 review, 2026-12-06) (shipped c5e8eb985, #1869; the cap output is gone)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1867 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1867#issuecomment-7467448866). `scripts/loop-pr.test.mjs:666`: [tests] The `inflight <verb>` CLI mode (exit 0/1/64) and the new `cap` "outside the cap" output are never executed; only `inFlight()` and skill prose are tested.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1058 -->
### [x] [tests] `reports.test.ts:257`: A3 test and the NULL-fixture test (line 312) are `could-not-fail` under parent-tests: the PR… (PR #1860 review, 2026-12-06) (obsolete: the PR changed no product code, so its tests are regression pins by design; nothing in the tree to fix)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1860 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1860#issuecomment-7463304778). `backend/test/reports.test.ts:257`: [tests] A3 test and the NULL-fixture test (line 312) are `could-not-fail` under parent-tests: the PR changes no product code, so they pass at the merge base. The mutation runs in the PR body are the only evidence they can fail.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1065 -->
### [x] [finding] `equipment-loadout.engine.test.ts:73`: Could-not-fail: passes on the merge base (parent-tests), since the `replaceIndex` removal already… (PR #1853 review, 2026-12-06) (obsolete: a regression pin for the already-shipped replaceIndex removal; nothing in the tree to fix)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1853 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1853#issuecomment-7462981654). `axiomancer-mechanics/src/Character/e2e/equipment-loadout.engine.test.ts:73`: Could-not-fail: passes on the merge base (parent-tests), since the `replaceIndex` removal already shipped; a regression pin, no `[x]` acceptance line depends on it alone.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1072 -->
### [x] [finding] `item-grant.engine.test.ts:253`: Could-not-fail: same, the alias test passes on the merge base; it only guards a future… (PR #1853 review, 2026-12-06) (obsolete: a regression pin for the already-shipped replaceIndex removal; nothing in the tree to fix)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1853 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1853#issuecomment-7462981654). `axiomancer-mechanics/src/Items/e2e/item-grant.engine.test.ts:253`: Could-not-fail: same, the alias test passes on the merge base; it only guards a future re-acceptance of `replaceIndex`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1079 -->
### [x] [finding] `item-reward.engine.test.ts:259`: Could-not-fail: the position offer -> VM -> commit test passes on the merge base; it only guards a… (PR #1853 review, 2026-12-06) (obsolete: a regression pin for already-shipped threading; nothing in the tree to fix)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1853 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1853#issuecomment-7462981654). `axiomancer-mobile/state/e2e/item-reward.engine.test.ts:259`: Could-not-fail: the position offer -> VM -> commit test passes on the merge base; it only guards a later break of the threading.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1086 -->
### [x] [finding] `tooltip.engine.test.ts:199`: Could-not-fail: the accent test passes on the merge base, since `accentForEffect` already derives… (PR #1853 review, 2026-12-06) (obsolete: a regression pin, accentForEffect already derived from the DoT accent; nothing in the tree to fix)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1853 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1853#issuecomment-7462981654). `axiomancer-mobile/state/presenters/__tests__/tooltip.engine.test.ts:199`: Could-not-fail: the accent test passes on the merge base, since `accentForEffect` already derives from `damageOverTime.accent`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1101 -->
### [x] [tests] `claude-shim.test.mjs:59`: The fake-mode test is titled "with no model call" but never asserts the real CLI was not run (the… (PR #1806 review, 2026-12-06) — closed 2026-12-06
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1806 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1806#issuecomment-7456859860). `scripts/skill-tune/claude-shim.test.mjs:59`: [tests] The fake-mode test is titled "with no model call" but never asserts the real CLI was not run (the rig's `$ARGV_OUT` is not checked absent); a fake branch that printed the canned reply and then also exec'd the real CLI would still pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1108 -->
### [x] [tests] `item-reward.engine.test.ts:362`: No mobile test passes `position` through offerItemReward, commitItemReward or selectItemRewardVM… (PR #1820 review, 2026-12-05) — closed 2026-12-06
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1820 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1820#issuecomment-7434048184). `axiomancer-mobile/state/e2e/item-reward.engine.test.ts:362`: [tests] No mobile test passes `position` through offerItemReward, commitItemReward or selectItemRewardVM, so the queue-entry rename `replaceIndex` -> `position` is pinned by nothing; a mismatch would silently fall back to the default last-relic swap.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1115 -->
### [x] [tests] `item-grant.engine.test.ts:241`: Could-not-fail: passes on the merge base, which already accepted `position`; nothing asserts the… (PR #1820 review, 2026-12-05) — closed 2026-12-06
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1820 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1820#issuecomment-7434048184). `axiomancer-mechanics/src/Items/e2e/item-grant.engine.test.ts:241`: [tests] Could-not-fail: passes on the merge base, which already accepted `position`; nothing asserts the `replaceIndex` alias is gone. Expected for a pure removal.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1122 -->
### [x] [tests] `equipment-loadout.engine.test.ts:62`: Could-not-fail: same as above for the relic position swap case. (PR #1820 review, 2026-12-05) — closed 2026-12-06
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1820 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1820#issuecomment-7434048184). `axiomancer-mechanics/src/Character/e2e/equipment-loadout.engine.test.ts:62`: [tests] Could-not-fail: same as above for the relic position swap case.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-02 line=1165 -->
### [x] [finding] `narrate-round.mjs:107`: The regex fix is correct, but it sits inline in `main()` and no test covers the rerun path, so… (PR #1802 review, 2026-12-02) (shipped: `skillOptBodyOf` exported, tested in round.test.mjs)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1802 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1802#issuecomment-7337594066). `scripts/skill-tune/narrate-round.mjs:107`: [a1:logic][tests] The regex fix is correct, but it sits inline in `main()` and no test covers the rerun path, so reintroducing the `/m` + `$` bug would pass every test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-01 line=1172 -->
### [x] [tests] `card-score.test.mjs:1`: Nothing tests the `card-judge.mjs` CLI path (ledger load, rulings lookup, cap wiring, report… (PR #1791 review, 2026-12-01) (shipped: the CLI dry run and the --cap guard are tested in card-score.test.mjs)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1791 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1791#issuecomment-7307378011). `scripts/skill-tune/card-score.test.mjs:1`: [tests] Nothing tests the `card-judge.mjs` CLI path (ledger load, rulings lookup, cap wiring, report write), and `scripts/` is on no `verify-*` workflow.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-01 line=1179 -->
### [x] [finding] `reports.ts:442`: `WORN_UNKNOWN_SQL` tests `signatures_json IS NULL`, but migration 0005 made the column `NOT NULL… (PR #1789 review, 2026-12-01) (shipped: ADR-0004 states the NOT NULL caveat)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1789 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1789#issuecomment-7301185322). `backend/src/reports.ts:442`: [a1:logic][control] `WORN_UNKNOWN_SQL` tests `signatures_json IS NULL`, but migration 0005 made the column `NOT NULL DEFAULT '[]'`, so `fightsWornUnknown` is always 0 on the live D1 and the ADR paragraph at `docs/adr/0004-play-log-reports.md:56` states the behaviour without that caveat. The PR discloses it and files a note, so it is held at MED (the control reader rated it HIGH).
- moved: the file is now `backend/docs/adr/ADR-0004-play-log-reports.md` (the ADRs moved into their package folders, 2026-12-01).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-01 line=1187 -->
### [x] [process] `0004-play-log-reports.md:38`: The old sentence "A play with no draw before it counts from 0" and the closed form `held = Σp − Σd… (PR #1789 review, 2026-12-01) (shipped: the ADR sentence now reads matched plays only)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1789 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1789#issuecomment-7301185322). `docs/adr/0004-play-log-reports.md:38`: [control] The old sentence "A play with no draw before it counts from 0" and the closed form `held = Σp − Σd + max(0, draws − plays) × F` stay, while the SQL now subtracts `unmatched_ends` and the new paragraph says unmatched plays are left out of `held`; the ADR contradicts itself.
- moved: the file is now `backend/docs/adr/ADR-0004-play-log-reports.md` (the ADRs moved into their package folders, 2026-12-01).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-30 line=1209 -->
### [x] [process] `0004-play-log-reports.md:83`: Points to spec 192 (plot PR #1781), which is not on main; the six excuses are tracked nowhere else… (PR #1782 review, 2026-11-30) (fixed in the #1782 follow-up PR: `docs/adr/0004-play-log-reports.md` and `docs/comment-audit/backend.md` name the audit table as the excuses' record of truth until #1781 merges)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1782 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1782#issuecomment-7294457824). `docs/adr/0004-play-log-reports.md:83`: [control] Points to spec 192 (plot PR #1781), which is not on main; the six excuses are tracked nowhere else until it merges.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-30 line=1216 -->
### [x] [tests] `check-comments.test.mjs:90`: `--ratchet` and `--ratchet-add` write the budget file and have no test. (PR #1782 review, 2026-11-30) (fixed in the #1782 follow-up PR: regression tests in `scripts/strip-comments.test.mjs` and `scripts/check-comments.test.mjs`)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1782 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1782#issuecomment-7294457824). `scripts/check-comments.test.mjs:90`: [tests] `--ratchet` and `--ratchet-add` write the budget file and have no test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-30 line=1223 -->
### [x] [finding] `pr-file-meds.mjs:296`: `lookbackBase` returns `after~30` without comparing it with `before` (its comment says "the older… (PR #1761 review, 2026-11-30)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1761 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1761#issuecomment-7209932076). `scripts/pr-file-meds.mjs:296`: [a1:logic][a1:seams][control][tests] `lookbackBase` returns `after~30` without comparing it with `before` (its comment says "the older of"), so a push of more than 30 first-parent commits scans fewer commits than before; and no test covers `lookbackBase` or its fallbacks.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-30 line=1230 -->
### [x] [tests] `PR body:3`: The PR body has no `## Acceptance` section; the only verification named is the unchanged 25-test… (PR #1761 review, 2026-11-30)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1761 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1761#issuecomment-7209932076). `PR body:3`: [tests] The PR body has no `## Acceptance` section; the only verification named is the unchanged 25-test suite, which passes with or without the re-scan.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-11-30 line=1237 -->
### [x] [finding] `InventoryTabs.tsx:43`: A one-pixel step-down may not stop the clip at 375 wide (estimated about 28 px left for a SEALED… (PR #1765 review, 2026-11-29) — closed 2026-11-30 (same finding as the #1768 row above: the step is an estimate, the floor of 8 is deliberate, and a SEALED count of 10+ is not reachable in Act 1; the render test is PR #1766)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1765 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1765#issuecomment-7254781446). `axiomancer-mobile/components/inventory/InventoryTabs.tsx:43`: [a2:logic][control] A one-pixel step-down may not stop the clip at 375 wide (estimated about 28 px left for a SEALED label that needs about 36 px at 8 px). `adjustsFontSizeToFit` is a no-op on web, no render was checked, and a three-digit all/STUFF badge gets no further step.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-12-02 line=1491 -->

### [x] [finding] `index.tsx:169`: `adjustsFontSizeToFit` is ignored by react-native-web (the repo says so at… (PR #1799 review, 2026-12-01)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1799 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1799#issuecomment-7328797321). `axiomancer-mobile/app/(tabs)/inventory/index.tsx:169`: [a1:logic][a1:seams][control][tests] `adjustsFontSizeToFit` is ignored by react-native-web (the repo says so at `components/hazard/RouteSelect.tsx:183`), so on web `numberOfLines={1}` only ellipsizes a wide purse line beside the 28px title instead of shrinking it. The PR body says it was not rendered at 375 and has no test. The repo pattern is a computed size or spacing (`topStripMidSpacing`). The title Text also has no `flexShrink`, and `app/rest/index.tsx` reads the same `purseLine` untouched.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed: 2026-12-02, fixed on main by 41d30ab67 (the header row wraps, so the purse never truncates on web)

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-12-02 line=1500 -->
### [x] [finding] `index.tsx:169`: "N SHILLINGS" in the 22px bigNumber face shares a non-wrapping row with the 28px INVENTORY title… (PR #1798 review, 2026-12-01)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1798 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1798#issuecomment-7322422211). `axiomancer-mobile/app/(tabs)/inventory/index.tsx:169`: [a2:logic][a2:seams] "N SHILLINGS" in the 22px bigNumber face shares a non-wrapping row with the 28px INVENTORY title; `shillingBox` has no flexShrink, maxWidth or numberOfLines, so it may clip or wrap at 375px (estimated, not rendered; no 375 screenshot in the PR).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed: 2026-12-02, fixed on main by 41d30ab67 (the header row wraps, so the purse never truncates on web)

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Done date=2026-12-02 line=1508 -->
### [x] [debt] `card-score.mjs:60`: Rulings go into the prompt verbatim and `stripIds` covers only `why`, so candidate ids and colour… (PR #1791 review, 2026-12-01)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1791 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1791#issuecomment-7307378011). `scripts/skill-tune/card-score.mjs:60`: [a1:seams][control] Rulings go into the prompt verbatim and `stripIds` covers only `why`, so candidate ids and colour words reach the judge, against the stated no-id/no-colour contract.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed: 2026-12-02, `cardJudgePrompt` runs the rulings through `stripIds` (branch loop/iterate-card-score-rulings-ids); colour words in rulings are designer prose and stay
<!-- plan-prune end -->

<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-07 line=1091 -->
### [x] [finding] `card-round.mjs:118`: parseDraft sets `why: ""`, so the judge sees a blank "Why:" on the draft only and can tell it from… (PR #1890 review, 2026-12-07)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1890 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1890#issuecomment-7492650677). `scripts/skill-tune/card-round.mjs:118`: [a1:logic][control] parseDraft sets `why: ""`, so the judge sees a blank "Why:" on the draft only and can tell it from the kept card; this biases keptWins and the before/after scores once the judge is measurable.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-07 line=1105 -->
### [x] [tests] `card-round.test.mjs:63`: The only measurable-path test covers the keep case; no test rejects a candidate that does not… (PR #1890 review, 2026-12-07) (shipped on `loop/iterate-card-round-test`, a tie is rejected)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1890 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1890#issuecomment-7492650677). `scripts/skill-tune/card-round.test.mjs:63`: [tests] The only measurable-path test covers the keep case; no test rejects a candidate that does not strictly beat the baseline or checks the held-out split.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-07 line=1112 -->
### [x] [tests] `card-round.test.mjs:52`: `main()` and the CLI wiring (judge report read, floor, `dry` branch, proposal write) are untested. (PR #1890 review, 2026-12-07) (shipped on `loop/iterate-card-round-main`: the dry branch and arg checks are pinned; the live write path stays unpinned, it calls the model)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1890 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1890#issuecomment-7492650677). `scripts/skill-tune/card-round.test.mjs:52`: [tests] `main()` and the CLI wiring (judge report read, floor, `dry` branch, proposal write) are untested.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-07 line=1119 -->
### [x] [tests] `retro-report.test.mjs:64`: could-not-fail: the retro-report fix is already on main (19206fedd) and this diff does not touch… (PR #1878 review, 2026-12-07) (shipped 19206fedd, #1883)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1878 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1878#issuecomment-7482549160). `scripts/plan/retro-report.test.mjs:64`: [tests] could-not-fail: the retro-report fix is already on main (19206fedd) and this diff does not touch `retro-report.mjs`, so the test is a regression pin and PR body Finding 1 credits this PR with a fix main already has
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-07 line=1126 -->
### [x] [tests] `status-depth.engine.test.ts:40`: The positive `evaluateInteractions` test (poison + bleed gives amplify_damage 1.5x) was deleted. (PR #1861 review, 2026-12-07)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1861 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1861#issuecomment-7464030954). `axiomancer-mechanics/src/Effects/e2e/status-depth.engine.test.ts:40`: [tests] The positive `evaluateInteractions` test (poison + bleed gives amplify_damage 1.5x) was deleted. The registry is now empty, so the "Registry integrity" tests pass vacuously and nothing fails if the interaction machinery breaks on a non-empty registry.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-07 line=1147 -->
### [x] [finding] `combat.attribution.ts:162`: The new doc says a tick logs the whole hit, overkill included, but ticks are logged clamped to the… (PR #1880 review, 2026-12-07)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1880 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1880#issuecomment-7471241021). `axiomancer-mechanics/src/Combat/combat.attribution.ts:162`: [a1:logic] The new doc says a tick logs the whole hit, overkill included, but ticks are logged clamped to the HP that left the bar (`effects.ts` processDamageOverTime, and the storm and elemental ticks in `combat.card-program.ts`). The `CombatSummary.fellingDamage` doc points here and inherits it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1229 -->
### [x] [tests] `tooltip.engine.test.ts:318`: Passes on the parent; nothing asserts the accent `accentForEffect` derives from… (PR #1819 review, 2026-12-05) — closed 2026-12-06
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1819 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1819#issuecomment-7432313769). `axiomancer-mobile/state/presenters/__tests__/tooltip.engine.test.ts:318`: [tests] Passes on the parent; nothing asserts the accent `accentForEffect` derives from `damageOverTime.accent`, so a missed rename would fall back to neutral unnoticed.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1236 -->
### [x] [process] `actions.ts:1687`: On the quest-node path `pendingArrival` is already cleared when the save runs, so the slot records… (PR #1814 review, 2026-12-04) (shipped 4a34a87ad, #1863: pendingArrival is restored before the save)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1814 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1814#issuecomment-7421760811). `axiomancer-mobile/state/actions.ts:1687`: [control] On the quest-node path `pendingArrival` is already cleared when the save runs, so the slot records nothing owed on an unspent quest node. After a kill the quest screen is not re-offered until the node is tapped again. This contradicts the `saveIfQuestsMoved` docstring, and no test reloads the slot.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- plotted: QA1a (198.1) in spec 198 (2026-12-06, T triage)

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1244 -->
### [x] [tests] `quest-save-lands.CA1b.engine.test.ts:149`: The bw-l5 case passes without the fix, so the arrival-settle half of A5 has no fix-sensitive test. (PR #1814 review, 2026-12-04) — closed 2026-12-06
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1814 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1814#issuecomment-7421760811). `axiomancer-mobile/state/persistence/e2e/quest-save-lands.CA1b.engine.test.ts:149`: [tests] The bw-l5 case passes without the fix, so the arrival-settle half of A5 has no fix-sensitive test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1251 -->
### [x] [tests] `quest-save-lands.CA1b.engine.test.ts:137`: Only the reach-tick assertion in the bw-c2 case depends on the fix. (PR #1814 review, 2026-12-04) — closed 2026-12-06
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1814 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1814#issuecomment-7421760811). `axiomancer-mobile/state/persistence/e2e/quest-save-lands.CA1b.engine.test.ts:137`: [tests] Only the reach-tick assertion in the bw-c2 case depends on the fix. The turn-in and accept steps likely save on their own, so the 'A4 + A5' label overstates what it proves.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1258 -->
### [x] [tests] `CombatEncounterPanel.play-hint.test.tsx:74`: The "reload" only remounts over the same in-memory store, so the test never checks that `save()`… (PR #1813 review, 2026-12-04) — closed 2026-12-06
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1813 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1813#issuecomment-7418306565). `axiomancer-mobile/components/combat/encounter/__tests__/CombatEncounterPanel.play-hint.test.tsx:74`: [tests] The "reload" only remounts over the same in-memory store, so the test never checks that `save()` ran or that the slot holds `ui:card-staged`; removing the `save()` call would still pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1265 -->
### [x] [tests] `reports.test.ts:249`: `fightsWornUnknown` is only asserted as 0; no fixture can seed a NULL, so a constant-0 query would… (PR #1789 review, 2026-12-01) — closed 2026-12-06
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1789 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1789#issuecomment-7301185322). `backend/test/reports.test.ts:249`: [tests] `fightsWornUnknown` is only asserted as 0; no fixture can seed a NULL, so a constant-0 query would pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1272 -->
### [x] [tests] `reports.test.ts:118`: The OLDHAND fixtures never reach the multi-exit logic (`rnk`, `drawn_before`, `gap`) or the… (PR #1789 review, 2026-12-01) — closed 2026-12-06
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1789 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1789#issuecomment-7301185322). `backend/test/reports.test.ts:118`: [tests] The OLDHAND fixtures never reach the multi-exit logic (`rnk`, `drawn_before`, `gap`) or the unmatched-scrap path.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1279 -->
### [x] [process] The queue-only verbs still push `main` themselves after NX1e (D119 says every change lands by PR; 2026-11-01)
- category: process
- impact: 5
- ease: 5
- detail: NX1e moved `/next`'s close and `/plot`'s rows onto `plan/pending/` files in the PR, settled on main by the merge job (`scripts/pr-settle.mjs`). The bookkeeping commits of `skills/critique.md`, `triage.md`, `expand.md`, `oversight.md`, `consolidate.md`, `digest.md` and `iterate.lanes.md`'s plan-only fix still `git push origin main` (D84). Each as a `loop:pr` PR would count toward the cap of 5 (D85) and wait on the review, so the move needs its own call: a `review:plan-only` PR outside the cap, or a batched bookkeeping PR. AGENTS.md rule 1 names the gap.
- decided (T, via /oversight 2026-11-25): each queue-only commit lands as a `review:plan-only` PR that does not count toward the cap of 5 (D85); not a batched bookkeeping PR, not a D119 exception.
- next (`/iterate`): move those verbs onto `scripts/loop-land.mjs` (or the pending files where they edit `plan/README.md` or a spec) in that shape, and keep the plan-only PR outside the cap count.
- plotted: QV1a, QV1b in spec 197 (2026-12-06, T triage)

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1302 -->
### [x] [tests] `cutscene` is the one nondeterministic `verify:visual` route in CI: 4 of 30 runs (2026-11-23) — closed 2026-12-06
- category: tests
- impact: 5
- ease: 5
- detail: the CI visual step shoots every route twice (`SMOKE_RUNS=2`). Across the 30 newest unexpired `visual-smoke-<sha>` artifacts on 2026-11-23 (main and loop branches), 26 runs have no nondeterministic route and 4 flag `cutscene` alone (e.g. artifact 14862273168, `loop/next-187.2` at 79fb2c6). It stays report-only, but a route whose two shots disagree cannot be judged by the gate, and it blocks a "0 nondeterministic routes" claim.
- traced 2026-11-23: all four flagged CI runs differ in the same 588 pixels, box (298,27)-(366,36) at 390x844: the SKIP `BrassButton` label's glyphs, max channel delta 12, and nothing else. It reproduces locally (`SMOKE_ONLY=cutscene SMOKE_RUNS=5 SMOKE_CHROME=/opt/pw-browsers/chromium npm run verify:visual`): runs 1, 3 and 5 match, runs 2 and 4 match each other, so the label rasterizes in one of two fixed states. Ruled out: an animation on `BrassButton` (it has none), and LCD text antialiasing (`--disable-lcd-text` in `BROWSER_ARGS` still gave 1 nondeterministic route in 2 tries of 5 runs).
- traced further 2026-11-24 (6-run probes, each tried twice): the differing pixels are not the glyphs but a band of the plate's stretched centre slice, rows 27-36 across x 299-366, behind the label (`KitBackdrop` piece `action-button-idle`, inside a `Pressable`). Ruled out: the button's position (identical every run, x 285.375; snapping the label to whole pixels still flaked), a longer wait before the shot (1500 ms more still flaked), `--disable-gpu-rasterization` and `--disable-gpu`, and no web animation is running at the shot.
- next: check whether the `Pressable` renders the `-selected` or hovered plate on some runs (log which `KitBackdrop` piece is mounted at the shot, and where the harness leaves the mouse); else read `KitBackdrop`'s nine-slice for a centre slice drawn as a scaled image whose filtering can vary, and draw it at integer size.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1311 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1343 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1436 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1475 -->
### [x] [1.5] `HazardBoard.tsx` file-length outlier (~815 lines) — closed 2026-12-06
- category: debt
- impact: 3
- ease: 5
- detail: extraction candidate; several other mobile files are
  length outliers. Extract sub-components with their own tests.
- next: /iterate

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1517 -->
### [x] [finding] Five reachable routes have no play path from a fresh save, only shell-gate edges (FM1d drive, 2026-10-21) (shipped 587e753d and f229f05f, #1865: the map marks each route played with the reason, the drive report names the seam-only ones)
- category: finding
- impact: 4
- ease: 5
- detail: The feature map marks blacksmith, rest, village, dialogue and labyrinth reachable because every shell gate (BlacksmithGate, RestGate, EventGate, LabyrinthGate) is mounted at the root layout, so each route gets a flow edge from every other. The FM1d drive reaches all five only through a dev seam or a state fixture: the Act 1 walk does not pass a rest or anvil node, Act 1 stages no NPC and no shop (R7e, the STORY dev section lists 0 NPCs), and the labyrinth is late-game. The map's `reachable` is therefore "a gate exists", not "a player gets there". A finer reachability (node kinds on the start maps, staged events) would make the flag honest; until then the drive report marks these routes "dev seam or state fixture only".
- 2026-11-22: left open. The honest flag needs data the map builder does not read today (node kinds on the start maps and staged events, in `axiomancer-mechanics`), and the shell-gate test (`isShellGateEdge`) lives in `feature-map-render.mjs`, not in `feature-map.evidence.mjs` `reachability`. Flipping gate-only routes to `reachable: false` would change the committed map, the render and the drive report together, and would mark routes a player does reach (by gate) as unreachable. Not a modest change; wants a spec that says what `reachable` means (a gate exists, or a play path exists) before code.
- plotted: FM3a, FM3b in spec 201 (2026-12-06, T triage). Re-verified on main: rest, village and blacksmith now have play paths (Chapter 1 nodes; `e2e:act1-walk` plays them); dialogue (no NPC staged) and labyrinth (sealed, D54) have none.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/notes.md section=- date=- line=1 -->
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

<!-- plan-prune end -->

<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-08 line=1240 -->
### [x] [finding] `status-depth.engine.test.ts:81`: The three new cases pass on the merge base (`parent-tests` reports could-not-fail), because the PR… (PR #1900 review, 2026-12-08)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1900 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1900#issuecomment-7514297931). `axiomancer-mechanics/src/Effects/e2e/status-depth.engine.test.ts:81`: The three new cases pass on the merge base (`parent-tests` reports could-not-fail), because the PR changes no source. They are regression pins on `evaluateInteractions`, which is already correct, so they can only fail on a future break. The PR body does not say this.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- resolved: 2026-12-08, not a defect: the cases are regression pins on `evaluateInteractions` (test-only by design, 2cf7cf8bb); they pass on `main` (7 of 7) and exist to fail on a future break

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-08 line=1248 -->
### [x] [tests] `card-round.test.mjs:131`: Both new cases pass at the merge base (`could-not-fail`), as expected for a test-only PR over… (PR #1897 review, 2026-12-08)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1897 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1897#issuecomment-7506073984). `scripts/skill-tune/card-round.test.mjs:131`: [tests] Both new cases pass at the merge base (`could-not-fail`), as expected for a test-only PR over existing `main()`. The no-file assertion is weak if today's tuning file already exists.
- next: shipped on `loop/iterate-card-round-nofile`: the dry-run test snapshots the tuning dir (mtime, size) and any existing file's content, so a rewrite fails it; the other half (could-not-fail over existing `main()`) is the intended pin, no change

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-07 line=1276 -->
### [x] [process] `TooltipProvider.tsx:249`: The scrim is last in the JSX but has `zIndex: -1`; React Native reorders z-indexed siblings on iOS… (PR #1879 review, 2026-12-07)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1879 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1879#issuecomment-7470737574). `axiomancer-mobile/components/tooltip/TooltipProvider.tsx:249`: [control] The scrim is last in the JSX but has `zIndex: -1`; React Native reorders z-indexed siblings on iOS and Android, so a screen reader may still reach Dismiss first. The new test checks only JSX order and `zIndex < 0`. Plausible, not run on a device.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- resolved: 2026-12-07, not reproduced on `main` (fixed by 19ecedb6f and 025881382: the scrim sits first in the JSX, the gloss label joins each section title, `fellingDamageOf` reads `riposte-fired`)

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-07 line=1284 -->
### [x] [process] `retro-report.mjs:57`: The report reads each pending close from the commit that first added it, so a `retro:` line added… (PR #1870 review, 2026-12-07)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1870 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1870#issuecomment-7468359752). `scripts/plan/retro-report.mjs:57`: [control] The report reads each pending close from the commit that first added it, so a `retro:` line added in a later commit on the branch is never seen and the close still counts as having none; the count may never reach 0.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-07 line=1291 -->
### [x] [tests] `retro-local.test.mjs:139`: No test shows plan-check fails a late close with no `retro:`; `runCheck` is only run on the clean… (PR #1870 review, 2026-12-07) (shipped: runCheck on a scratch repo with a late close, tested)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1870 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1870#issuecomment-7468359752). `scripts/plan/retro-local.test.mjs:139`: [tests] No test shows plan-check fails a late close with no `retro:`; `runCheck` is only run on the clean tree, so removing the `view.problems` wiring would still pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-07 line=1298 -->
### [x] [finding] `combat.attribution.ts:166`: `fellingDamageOf` skips `riposte-fired`, which can fell the foe; the walk then returns an older hit… (PR #1874 review, 2026-12-07)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1874 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1874#issuecomment-7469535015). `axiomancer-mechanics/src/Combat/combat.attribution.ts:166`: [a5:logic][a5:seams][control] `fellingDamageOf` skips `riposte-fired`, which can fell the foe; the walk then returns an older hit or null and `victoryLineFor` plays the wrong tier (ironic on null).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- resolved: 2026-12-07, not reproduced on `main` (fixed by 19ecedb6f and 025881382: the scrim sits first in the JSX, the gloss label joins each section title, `fellingDamageOf` reads `riposte-fired`)

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-07 line=1306 -->
### [x] [tests] `playtest-guides.test.mjs:371`: The changed test is `could-not-fail`: it only builds an orphan fixture and passes at the merge base. (PR #1874 review, 2026-12-07) (shipped 19ecedb6f, #1879: a test that fails on the old guides)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1874 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1874#issuecomment-7469535015). `scripts/playtest-guides.test.mjs:371`: [tests] The changed test is `could-not-fail`: it only builds an orphan fixture and passes at the merge base.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-07 line=1313 -->
### [x] [tests] `CombatRewardsOverlay.test.tsx:243`: The "two plate buttons" test passes on the merge base (could-not-fail): the plate labels already… (PR #1871 review, 2026-12-07) (obsolete: a regression pin for behaviour main already had; the finding is about the PR's evidence, nothing in the tree to fix)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1871 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1871#issuecomment-7468623744). `axiomancer-mobile/components/combat/encounter/__tests__/CombatRewardsOverlay.test.tsx:243`: [tests] The "two plate buttons" test passes on the merge base (could-not-fail): the plate labels already existed and only the test changed. It is the only test the "Plate buttons" acceptance line names. It is a regression guard, not a test of this change.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-07 line=1320 -->
### [x] [finding] `TooltipProvider.tsx:242`: Backdrop keeps `accessible={false}` while gaining a button role and `Dismiss` label, so it is not a… (PR #1868 review, 2026-12-07)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1868 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1868#issuecomment-7467949462). `axiomancer-mobile/components/tooltip/TooltipProvider.tsx:242`: [a1:logic] Backdrop keeps `accessible={false}` while gaining a button role and `Dismiss` label, so it is not a focus stop and the label is never read; the test only reads props.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- resolved: 2026-12-07, not reproduced on `main` (fixed by 19ecedb6f and 025881382: the scrim sits first in the JSX, the gloss label joins each section title, `fellingDamageOf` reads `riposte-fired`)

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-07 line=1328 -->
### [x] [finding] `CombatEncounterPanel.tsx:1187`: Gloss scrim label joins `def`/`more` but drops `s.title`, which the plaque prints for every section… (PR #1868 review, 2026-12-07)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1868 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1868#issuecomment-7467949462). `axiomancer-mobile/components/combat/encounter/CombatEncounterPanel.tsx:1187`: [a4:logic][a4:seams] Gloss scrim label joins `def`/`more` but drops `s.title`, which the plaque prints for every section after the first; the second and later terms are read unnamed.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- resolved: 2026-12-07, not reproduced on `main` (fixed by 19ecedb6f and 025881382: the scrim sits first in the JSX, the gloss label joins each section title, `fellingDamageOf` reads `riposte-fired`)

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-07 line=1336 -->
### [x] [tests] `CombatRewardsOverlay.test.tsx:233`: "the two plate buttons are buttons that carry a name" passes at the merge base (could-not-fail); PR… (PR #1868 review, 2026-12-07) (obsolete: a regression pin for behaviour main already had; the finding is about the PR's evidence, nothing in the tree to fix)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1868 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1868#issuecomment-7467949462). `axiomancer-mobile/components/combat/encounter/__tests__/CombatRewardsOverlay.test.tsx:233`: [tests] "the two plate buttons are buttons that carry a name" passes at the merge base (could-not-fail); PR body A2 names this file.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-08 line=1343 -->
### [x] [process] `state-fixture.builder.ts:107`: `sceneSeen` is true only when `getNodeScene` exists, so a fixture placed on a scene-less fight node… (PR #1837 review, 2026-12-06)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1837 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1837#issuecomment-7459909232). `axiomancer-mechanics/src/Game/fixtures/state-fixture.builder.ts:107`: [control] `sceneSeen` is true only when `getNodeScene` exists, so a fixture placed on a scene-less fight node is not marked seen. Once an arrival line is approved, `resolveMapEvent` plays the arrival card before the staged fight. Latent today: every line is a `[content]` placeholder.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- resolved: 2026-12-08, not reproduced on `main`: b5d370aca marks the named node's before-slot seen whether or not it has a scene (`state-fixture.builder.ts:106`, `sceneSeen = target.node !== undefined`)

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/notes.md section=- date=- line=1 -->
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

<!-- plan-prune end -->

<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1354 -->
### [x] [perf] The fallback map sheet still mounts a canvas-wide SVG (perf audit, 2026-10-03) (shipped 5543d0761, 199.1, 2026-12-06)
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1456 -->
### [x] [1.6] Mobile accessibility gaps (shipped #1868, 202.1 to 202.4, 2026-12-06; spec 202 left screen-change focus out, no concrete finding)
- category: a11y
- impact: 4
- ease: 4
- detail: focus management + a11y labels surfaced repeatedly in
  prior critique. Ongoing drain.
- next: /iterate
- plotted: MA1a, MA1b, MA1c, MA1d in spec 202 (2026-12-06, T triage)

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/notes.md section=- date=- line=1 -->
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

<!-- plan-prune end -->

<!-- plan-prune begin file=plan/AUDIT.md section=Top 5 findings (scored) date=2026-10-27 line=88 -->
### [x] [3.6] CRITIQUE pass 100 [MED]: covered hand-fan names at 375 all read "A PLAIN …" (shipped on `loop/iterate-grey-rename`)
- category: external-critique
- impact: 6
- ease: 6
- next: `/iterate`: T ruled 2026-10-27 (via /oversight): rename the grey starters, dropping "A Plain" (see the `[content]` Pending row "Rename the grey starters"); BT2a A3's one-line names stand

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Top 5 findings (scored) date=2026-10-25 line=94 -->
### [x] [3.0] CRITIQUE pass 89 [LOW]: the rest and cache spent-node line mixes tenses (issue #911, closed 2026-10-25)
- category: external-critique
- impact: 3
- ease: 10
- next: shipped on `loop/iterate-rest-tense`

<!-- plan-prune end -->

<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-09 line=1257 -->
### [x] [process] `foes-ledger.ts:26`: `seedFoes` reads only `journalEntry.id`, so an old save with `codex-green-jelly` in… (PR #1919 review, 2026-12-09)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1919 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1919#issuecomment-7564197912). `axiomancer-mechanics/src/Game/foes-ledger.ts:26`: [control] `seedFoes` reads only `journalEntry.id`, so an old save with `codex-green-jelly` in `unlockedEntries` now seeds the Jelly as felled, not spared, and nothing migrates it. The PR body states this as intended (177.31), so it is a known cost, not a defect.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-09 line=1264 -->
### [x] [tests] `combat-log-history.engine.test.ts:118`: The presenter's new no-line banner branch (`e.text ?` in `combat-encounter.engine.ts`) has no test. (PR #1919 review, 2026-12-09)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1919 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1919#issuecomment-7564197912). `axiomancer-mobile/state/presenters/__tests__/combat-log-history.engine.test.ts:118`: [tests] The presenter's new no-line banner branch (`e.text ?` in `combat-encounter.engine.ts`) has no test. The only `stage-entered` log test still passes non-empty text.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-09 line=1278 -->
### [x] [tests] `foes-ledger.engine.test.ts:49`: No test pins the claim that an old save's `codex-green-jelly` seeds no spared tally. (PR #1919 review, 2026-12-09)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1919 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1919#issuecomment-7564197912). `axiomancer-mechanics/src/Game/e2e/foes-ledger.engine.test.ts:49`: [tests] No test pins the claim that an old save's `codex-green-jelly` seeds no spared tally. The Jelly-to-Quay-Crab fixture swaps in this file and six others check nothing new.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-09 line=1300 -->
### [x] [process] `index.tsx:95`: `beatTitleRow` holds the beat title and the NEW mark, but `beatTitle` has no `flexShrink: 1` and… (PR #1917 review, 2026-12-09)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1917 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1917#issuecomment-7561335476). `axiomancer-mobile/app/story/index.tsx:95`: [control] `beatTitleRow` holds the beat title and the NEW mark, but `beatTitle` has no `flexShrink: 1` and `unread` has no `flexShrink: 0` (styles at lines 125 and 131). The memoir row sets both for the same pair. A long beat title at 375 wide can push the NEW mark off the edge. The only screenshot is the empty page, so nothing exercises it.
- next: shipped on `loop/iterate-story-title-shrink` (`flexShrink` on the beat title and the NEW mark)

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-06 line=1447 -->
### [x] [content] 30 of 73 roster enemies (41%) carry no aftermath prose (`finalBlowLines`/`causeLines`) (2026-09-05)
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
- closed: 177.26 (#1874) shows the lines and 316.7 (#2078) wrote them for the whole roster; `aftermath-lines.engine.test.ts` holds every foe to them.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/notes.md section=- date=- line=1 -->
- Built inline by the pilot worker.
- Default taken: the four instruction files are listed one by one in both `push` and `pull_request` paths, never `axiomancer-*/**`, so a package source change still owns only its own lane.
- Default taken: the `check-walk-testids.mjs` step sits beside the worklet guard in `verify-mobile.yml`; its path filter is unchanged, since the guard's own edits already run under `verify-root`.
- Ticked the AUDIT row `check-walk-testids.mjs:1` in `plan/AUDIT.md`.
- The verify-mobile fix rides here: the prune (209.3) moved three ticked [content] rows from plan/AUDIT.md to plan/ARCHIVE-queues.md, so node-blurb-event.test.ts now also reads the archive for ticked rows.

- Built inline (an S chunk, docs plus one test file). The new row sits beside the `state.mjs` row of `docs/nexus-deviations.md`; its test column names `scripts/__tests__/plan-check.test.mjs` (210.8's pin) and the new guard.
- `scripts/plan-marked-scripts.test.mjs` scans `scripts/plan/`, `scripts/cloud/`, `scripts/claims.mjs` and `scripts/plan-check.mjs` for a `// Miserere:` line and requires the list to name the path or the file name. A third test removes every `claims.mjs` mention from a scratch copy of the list and sees the guard fail.
- Verified with the plan legs and the two test files; `npm ci` was not run in the worktree, so `check-utf8` and `check-comments` ran only in CI.

- Defaults taken (no T in the loop): `skills/pilot.md` Step 4 item 1 now tells the prompt to say when the chunk is its spec's last and what `absorb:` holds; `scripts/pilot-waves.test.mjs` pins that clause and `land.md`'s "held" warning. Shown failing with the clause removed.

<!-- plan-prune end -->

<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-19 line=760 -->
### [x] [tests] `check-node-modules.test.mjs:50`: The changed `MESSAGE` names `node --test scripts/check-utf8.test.mjs`, but no test asserts on… (PR #2049 review, 2026-12-19) — closed 2026-12-19, not reproduced: `check-node-modules.test.mjs:33-34` already asserts the command and that its file exists (b997bfe86)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2049 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2049#issuecomment-7862541226). `scripts/check-node-modules.test.mjs:50`: [tests] The changed `MESSAGE` names `node --test scripts/check-utf8.test.mjs`, but no test asserts on `check-utf8`, so reverting that wording leaves every test green.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-19 line=767 -->
### [x] [tests] `retro-report.test.mjs:348`: The new test calls `slugIsFiled(root, slug, ref)` directly; nothing runs `needsTLines(..., ref)` or… (PR #2045 review, 2026-12-18) — closed 2026-12-19, a scratch-history test runs `needsTLines` and `retroReport` with a ref behind the checkout
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2045 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2045#issuecomment-7855261507). `scripts/plan/retro-report.test.mjs:348`: [tests] The new test calls `slugIsFiled(root, slug, ref)` directly; nothing runs `needsTLines(..., ref)` or `retroReport` with a ref, so dropping the `ref` argument at `retro-report.mjs:280` or in `needsTLines` would leave every test green.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-18 line=774 -->
### [x] [finding] `retro-report.mjs:128`: The pending-file check `^footguns:.*\b<slug>\b` treats `-` as a word boundary, so slug `fix` reads… (PR #2037 review, 2026-12-18)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2037 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2037#issuecomment-7848847059). `scripts/plan/retro-report.mjs:128`: [a1:logic][a1:seams] The pending-file check `^footguns:.*\b<slug>\b` treats `-` as a word boundary, so slug `fix` reads as filed by `footguns: fix-ci-foo` and drops out of the `unfiled` count.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-18 line=781 -->
### [x] [finding] `retro-report.mjs:112`: `slugIsFiled` reads the working tree while the PR window comes from `ref`; a checkout behind… (PR #2037 review, 2026-12-18)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2037 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2037#issuecomment-7848847059). `scripts/plan/retro-report.mjs:112`: [a1:logic][a1:seams][control] `slugIsFiled` reads the working tree while the PR window comes from `ref`; a checkout behind `origin/main`, or a deleted `NEEDS_T.md` row, makes an answered line read `unfiled` again.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-18 line=879 -->
### [x] [debt] `check-plan-queues.mjs:190`: The dated-item rule treats every column-0 bullet under Rejected as an item, but `rejectCandidate`… (PR #2027 review, 2026-12-17) — closed 2026-12-18, a cut or vetoed row is one item dated by its heading in the lint and the prune; `/expand` dates its Considered note
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2027 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2027#issuecomment-7823104965). `scripts/check-plan-queues.mjs:190`: [a1:seams][control] The dated-item rule treats every column-0 bullet under Rejected as an item, but `rejectCandidate` and `cutStale` (`scripts/plan/promote.mjs`) file `### [vetoed or rejected <date>]` rows whose original bullets carry no date; the next veto or stale cut turns root `npm test` red, and those bullets never move under the prune. Also `skills/expand.md:174` tells `/expand` to add an undated Considered note, which the lint now rejects. A future-dated mention also reads as "names no date" (message only).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-19 line=942 -->
### [x] [finding] `loop-land.mjs:219`: `land`'s `!number` guard still interpolates `url`, which now lives inside `createPr`; a REST reply… (PR #1989 review, 2026-12-17) — closed 2026-12-19, the guard no longer names `url`; a test drives `land` through a REST reply with no number
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1989 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1989#issuecomment-7822366869). `scripts/loop-land.mjs:219`: [a1:logic][a1:seams][control] `land`'s `!number` guard still interpolates `url`, which now lives inside `createPr`; a REST reply with no `number` throws ReferenceError instead of the intended error.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-19 line=984 -->
### [x] [finding] `check-node-modules.mjs:19`: The entry guard compares an unresolved `process.argv[1]` with the realpath-based `import.meta.url`… (PR #1990 review, 2026-12-17) — closed 2026-12-19, realpath entry guard, real check-utf8 command, CLI test
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1990 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1990#issuecomment-7822353888). `scripts/check-node-modules.mjs:19`: [a1:logic] The entry guard compares an unresolved `process.argv[1]` with the realpath-based `import.meta.url`, so it fails open: run through a symlink, the script exits 0 and checks nothing.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-19 line=991 -->
### [x] [debt] `check-node-modules.mjs:15`: `MESSAGE` names `check-utf8` as a plan-only leg, but no `scripts/check-utf8.mjs` exists, so… (PR #1990 review, 2026-12-17) — closed 2026-12-19, realpath entry guard, real check-utf8 command, CLI test
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1990 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1990#issuecomment-7822353888). `scripts/check-node-modules.mjs:15`: [a1:seams] `MESSAGE` names `check-utf8` as a plan-only leg, but no `scripts/check-utf8.mjs` exists, so following it gives "Cannot find module".
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-19 line=998 -->
### [x] [tests] `check-node-modules.test.mjs:8`: The CLI entry branch (guard, stderr, exit 1) is never run, so a guard that never matched would… (PR #1990 review, 2026-12-17) — closed 2026-12-19, realpath entry guard, real check-utf8 command, CLI test
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1990 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1990#issuecomment-7822353888). `scripts/check-node-modules.test.mjs:8`: [tests] The CLI entry branch (guard, stderr, exit 1) is never run, so a guard that never matched would still pass every test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-19 line=1005 -->
### [x] [user-issue #2006] [MED] pr-resolve: pending file `plan/pending/209.4.md` will not settle on main — closed 2026-12-19, not reproduced: e0bcb788f settled 209.4 and spec 209 is retired
- category: external-issue
- impact: 6
- ease: 8
- detail: settle holds `plan/pending/209.4.md` back: closing it would leave `plan/209-ha1-harness-audit-fixes.md` with no chunk. Fix: give the close an `absorb:` key (where the spec's lasting rules went: `D?<slug>` decisions in the file, a file named, or `none`) so settle retires spec 209, or absorb the spec by hand. See `plan/pending/README.md`.
- next: /iterate will pick up; reference #2006 in commit body.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-17 line=1012 -->
### [x] [debt] `guard.mjs:639`: The retargeted message still says "Re-measure via npm run baseline:regen"; no package.json defines… (PR #1995 review, 2026-12-17) — closed 2026-12-17, the message names `npm run measured:truth` and `guard.test.mjs` fails a guard `npm run` no package.json defines
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1995 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1995#issuecomment-7814130428). `.claude/hooks/guard.mjs:639`: [a2:seams] The retargeted message still says "Re-measure via npm run baseline:regen"; no package.json defines that script (the real one is `npm run measured-truth -w axiomancer-mechanics`), and the new lint only checks that the heading exists.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-17 line=1019 -->
### [x] [tests] `check-instruction-chain.test.mjs:105`: Only `CLAUDE.md` and `AGENTS.md` are pinned to name the report path; `plan/bearings.md`… (PR #1995 review, 2026-12-17) — closed 2026-12-17, `MUST_NAME_REPORT` covers all five files with a table-driven test (chunk 210.12)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1995 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1995#issuecomment-7814130428). `scripts/check-instruction-chain.test.mjs:105`: [tests] Only `CLAUDE.md` and `AGENTS.md` are pinned to name the report path; `plan/bearings.md`, `docs/game-model.md` and `docs/card-spec.md` can drop it or the stamp and still pass, though acceptance A1 says each names them.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-17 line=1026 -->
### [x] [tests] `grade.test.mjs:1`: `scripts/probe/run.mjs` (`eventsOf`, `shardOf`) has no test and no verify workflow covers it; a… (PR #2002 review, 2026-12-17) — closed 2026-12-17, `glue.mjs` holds both with `glue.test.mjs`, and a pin fails a `claude` start not built by `probeArgs` (210.16)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2002 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2002#issuecomment-7813654187). `scripts/probe/grade.test.mjs:1`: [tests] `scripts/probe/run.mjs` (`eventsOf`, `shardOf`) has no test and no verify workflow covers it; a wrong stream-json shape or shard filename would keep the suite green.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-17 line=1047 -->
### [x] [tests] `telemetry.test.mjs:411`: "a memory read starts no tick" uses a plain prompt, which never opens a tick, so it passes without… (PR #1998 review, 2026-12-17) — closed 2026-12-17, the test opens a tick, checks the state file is untouched and a logged call earns a tick-end (210.18)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1998 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1998#issuecomment-7812886055). `.claude/hooks/telemetry.test.mjs:411`: [tests] "a memory read starts no tick" uses a plain prompt, which never opens a tick, so it passes without the change.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-17 line=1054 -->
### [x] [tests] `telemetry.test.mjs:395`: The negative-path memory-read test passes on the parent and has no positive control in the same… (PR #1998 review, 2026-12-17) — closed 2026-12-17, the negative-path test now ends with a positive control (210.18)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1998 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1998#issuecomment-7812886055). `.claude/hooks/telemetry.test.mjs:395`: [tests] The negative-path memory-read test passes on the parent and has no positive control in the same test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-17 line=1061 -->
### [x] [debt] `plan-prune.mjs:66`: AUDIT age is 45 days, but `iterate` runs `state.mjs compact --write` every tick, which deletes Done… (PR #1997 review, 2026-12-17) — closed 2026-12-17, `compactText` leaves a ticked AUDIT row to the prune
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1997 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1997#issuecomment-7812791196). `scripts/plan-prune.mjs:66`: [a1:seams] AUDIT age is 45 days, but `iterate` runs `state.mjs compact --write` every tick, which deletes Done rows past 30 days (`DONE_DAYS`); ticked rows are gone before the prune can archive them.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-17 line=1068 -->
### [x] [process] `plan-prune.mjs:249`: `restore` sorts by per-run `line=`; with two runs already archived, `plan/notes.md` (both `line=1`)… (PR #1997 review, 2026-12-17) — closed 2026-12-17, `restore` undoes archive runs newest first
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1997 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1997#issuecomment-7812791196). `scripts/plan-prune.mjs:249`: [control] `restore` sorts by per-run `line=`; with two runs already archived, `plan/notes.md` (both `line=1`) restores in the wrong order. The test covers one run only.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-17 line=1075 -->
### [x] [process] `consolidate.md:59`: Doc says a `## Pending` row never moves, but the script moves ticked AUDIT rows under Pending. (PR #1997 review, 2026-12-17) — closed 2026-12-17, the curator's text says a ticked row moves once old enough and an open row never does (210.6)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1997 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1997#issuecomment-7812791196). `skills/consolidate.md:59`: [control] Doc says a `## Pending` row never moves, but the script moves ticked AUDIT rows under Pending.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-17 line=1082 -->
### [x] [tests] `plan-prune.test.mjs:157`: Asserts a ticked Pending row moves, the opposite of the PR body and spec 209 A5. (PR #1997 review, 2026-12-17) — closed 2026-12-17, T ruled a ticked row moves, so the test stands and the wording was wrong (210.6)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1997 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1997#issuecomment-7812791196). `scripts/plan-prune.test.mjs:157`: [tests] Asserts a ticked Pending row moves, the opposite of the PR body and spec 209 A5.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-17 line=1096 -->
### [x] [debt] `telemetry.mjs:471`: The gate needs a slash prompt, but the CI review and review-fix ticks (`pr-review.yml:293`, `:440`)… (PR #1993 review, 2026-12-17) — closed 2026-12-17, T ruled on 2026-12-17 that verb-read stays as built
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1993 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1993#issuecomment-7812560011). `.claude/hooks/telemetry.mjs:471`: [a1:seams][control] The gate needs a slash prompt, but the CI review and review-fix ticks (`pr-review.yml:293`, `:440`) open with a plain "Read .review-tooling/skills/review.md ..." prompt, so their reads now log `skill-file-read` instead of `verb-read`. A verb started through the Skill tool is demoted the same way.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-17 line=1103 -->
### [x] [finding] `check-walk-testids.mjs:1`: The guard runs only in root `npm test` (verify-root), whose path filters omit… (PR #1991 review, 2026-12-17) — closed 2026-12-17, verify-mobile runs the guard and verify-root lists the four package instruction files
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1991 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1991#issuecomment-7809358275). `scripts/check-walk-testids.mjs:1`: [a1:logic] The guard runs only in root `npm test` (verify-root), whose path filters omit `axiomancer-mobile/**`; a PR that cuts a testid from app source runs verify-mobile only, so the guard fires late (next scripts/docs PR or main push). Copy the `check-worklets.mjs` step in verify-mobile.yml.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-17 line=1110 -->
### [x] [process] `99.25.md:23`: The new Guarded msys-rev-path line is about 650 bytes, over the 500-byte `footgunBytes` cap… (PR #1987 review, 2026-12-17) — closed 2026-12-17, the settled view runs settle's footgun lint on a pending `## Edit` of the list (210.8)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1987 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1987#issuecomment-7800190469). `plan/pending/99.25.md:23`: [control] The new Guarded msys-rev-path line is about 650 bytes, over the 500-byte `footgunBytes` cap; `settle` may refuse the pending file so the footgun never moves to Guarded.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-17 line=1138 -->
### [x] [finding] `loop-land.mjs:160`: `/Generated with/i` and `/Co-Authored-By/i` are unanchored, so prose like "Regenerated with ..."… (PR #1986 review, 2026-12-17) — closed 2026-12-17, both patterns anchor to a line start; the harness footer and "Regenerated with" pass
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1986 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1986#issuecomment-7797620793). `scripts/loop-land.mjs:160`: [a1:logic][control] `/Generated with/i` and `/Co-Authored-By/i` are unanchored, so prose like "Regenerated with ..." makes `land()` throw; the emoji class also misses U+26A0, U+2714 and U+274C.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-17 line=1152 -->
### [x] [process] `99.24.md:22`: The new Guarded footgun line is over the 500-byte `footgunBytes` cap, so settle may refuse the… (PR #1986 review, 2026-12-17) — closed 2026-12-17, the settled view runs settle's footgun lint on a pending `## Edit` of the list (210.8)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1986 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1986#issuecomment-7797620793). `plan/pending/99.24.md:22`: [control] The new Guarded footgun line is over the 500-byte `footgunBytes` cap, so settle may refuse the pending file.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-17 line=1166 -->
### [x] [process] `99.23.md:23`: The replacement footgun line is over 1,000 bytes against `limits.footgunBytes` 500, so… (PR #1985 review, 2026-12-17) — closed 2026-12-17, the settled view runs settle's footgun lint on a pending `## Edit` of the list (210.8)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1985 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1985#issuecomment-7795254600). `plan/pending/99.23.md:23`: [control] The replacement footgun line is over 1,000 bytes against `limits.footgunBytes` 500, so `footgunsRefusal` skips the pending file and the footgun never moves to Guarded.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-15 line=1243 -->
### [x] [tests] `loop-pr.test.mjs:1488`: The `rowsGh` fake ignores `page` and returns fewer than 100 items, so the `getPages` paging loop is… (PR #1943 review, 2026-12-14) — closed 2026-12-15, a paging test with 150 PRs and 101 files lists the page-2 row
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1943 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1943#issuecomment-7718043007). `scripts/loop-pr.test.mjs:1488`: [tests] The `rowsGh` fake ignores `page` and returns fewer than 100 items, so the `getPages` paging loop is never exercised past page 1.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-15 line=1250 -->
### [x] [finding] `aftermath-lines.engine.test.ts:53`: The new case passes on the merge base (`parent-tests`: could-not-fail), because the `text ?? (PR #1928 review, 2026-12-14)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1928 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1928#issuecomment-7704611786). `axiomancer-mechanics/src/Enemy/e2e/aftermath-lines.engine.test.ts:53`: The new case passes on the merge base (`parent-tests`: could-not-fail), because the `text ?? ''` change in `combat.engine.ts:1886` is already on `main`. This is a regression pin, not a test of a change. I checked that it reaches the `stages` path (`phases: undefined`), passes at the head, and would fail if the `?? ''` were dropped, since `text: ''` does not equal `undefined`. No `[x]` acceptance line depends on it.
- closed 2026-12-15: verified on `main`; the case is a regression pin for the `text ?? ''` change already on `main` (the review says it fails if `?? ''` is dropped). Not a defect, no code change.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-13 line=1257 -->
### [x] [tests] `aftermath-lines.engine.test.ts:34`: Nothing runs `processBetweenPhases` on a stage with no text, so the `text ?? (PR #1919 review, 2026-12-09)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1919 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1919#issuecomment-7564197912). `axiomancer-mechanics/src/Enemy/e2e/aftermath-lines.engine.test.ts:34`: [tests] Nothing runs `processBetweenPhases` on a stage with no text, so the `text ?? ''` change in `combat.engine.ts` is unpinned. The new test only asserts `stage.text` is undefined on the data.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced. (shipped: `aftermath-lines.engine.test.ts` now drives `processBetweenPhases` on a text-less stage and pins `text: ''`, 2026-12-13)

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-15 line=1264 -->
### [x] [debt] `verify-prose.yml:14`: The push and pull_request path filters (lines 14 and 27 region) do not list… (PR #1918 review, 2026-12-09) — closed 2026-12-15, `story-beats.ts` and `Cards/library/*.cards.ts` added to both path filters; `check-prose.test.mjs` pins every surface
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1918 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1918#issuecomment-7559409664). `.github/workflows/verify-prose.yml:14`: [a2:seams] The push and pull_request path filters (lines 14 and 27 region) do not list `axiomancer-mechanics/src/Story/story-beats.ts`, which this PR makes a check-prose content surface; a later PR editing only that file never runs verify-prose. File is outside the diff, so no inline comment.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-15 line=1271 -->
### [x] [tests] `story-so-far.test.ts:157`: The new ordering cases pass at the merge base; they pin existing ordering code, not the new beats. (PR #1918 review, 2026-12-09)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1918 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1918#issuecomment-7559409664). `axiomancer-mechanics/src/Story/story-so-far.test.ts:157`: [tests] The new ordering cases pass at the merge base; they pin existing ordering code, not the new beats.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-15: verified on `main`; the ordering cases (`story-so-far.test.ts:150-170`) pin the act, chapter, order sort that already shipped, as regression pins. Passing at the merge base is what a pin does, so this is not a defect and no code changes.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-13 line=1307 -->
### [x] [finding] `index.tsx:134`: `onTouchEnd` runs `setPicked(swipeRegionIndex(...))` on every touch; a tap (dx=0) writes the stale… (PR #1909 review, 2026-12-09) — closed 2026-12-13, already fixed on main: `index.tsx:136` calls `setPicked` only when `next !== index`; tap test in `foes.screen.test.tsx`
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1909 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1909#issuecomment-7555617202). `axiomancer-mobile/app/foes/index.tsx:134`: [a1:logic] `onTouchEnd` runs `setPicked(swipeRegionIndex(...))` on every touch; a tap (dx=0) writes the stale render-time `index` and can overwrite a region tab's `onPress` `setPicked(i)`, snapping the tab back. Only call `setPicked` when the result differs from `index`.
- next: closed 2026-12-13, not reproduced: `app/foes/index.tsx:136` already guards `if (next !== index) setPicked(next)`.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-13 line=1314 -->
### [x] [tests] `foes.screen.test.tsx:98`: No screen test renders the finished-region star (`foes-tab-<id>-finished`); only the view-model… (PR #1909 review, 2026-12-09) — closed 2026-12-13, already pinned on main: `foes.screen.test.tsx:156` asserts the `-finished` star
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1909 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1909#issuecomment-7555617202). `axiomancer-mobile/app/__tests__/foes.screen.test.tsx:98`: [tests] No screen test renders the finished-region star (`foes-tab-<id>-finished`); only the view-model flag is asserted, so dropping the star from `RegionTab` fails nothing.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->

<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-21 line=1544 -->
### [x] [user-issue #2108] [HIGH] pr-resolve: 27 pending files will not settle on main (settle holds back 177.7, 196.4, 316.9, 317.2)
- category: external-issue
- impact: 8
- ease: 6
- detail: every pr-resolve run on main has failed since 2026-12-21 07:02Z. `node scripts/pr-merge.mjs settle` holds back plan/pending/177.7, 196.4, 316.9 and 317.2 because each would leave its spec (177, 196, 316, 317) with no chunk and carries no `absorb:` key; the rest of the batch then retires spec 177 while plan/README.md:70 still lists 177.3 in the Held lane, so plan-check goes red and nothing settles. plan-check is green on main today, so the fault is in the settle's partial application, not the tree.
- issue: #2108 (shipped on `loop/iterate-absorb-held-closes`)
- next: `/iterate`: give those four closes an `absorb:` key (or absorb the specs by hand), and make settle either hold the whole spec's closes together or drop Held lines of a spec it retires; then confirm a pr-resolve run settles the 27 files and close #2108.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-21 line=1552 -->
### [x] [debt] `playtest-session.mjs:418`: `chromium.executablePath()` is the full chromium build, but headless launch uses… (PR #2070 review, 2026-12-21)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2070 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2070#issuecomment-7880717859). `axiomancer-mobile/scripts/playtest-session.mjs:418`: [a1:seams] `chromium.executablePath()` is the full chromium build, but headless launch uses `chromium_headless_shell`; the fallback check tests a different binary than the one launched
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-21 line=1559 -->
### [x] [tests] `playtest-session.test.mjs:121`: Tests cover pure `resolveChromePath` only, not the `serve()` wiring that caused the footgun (PR #2070 review, 2026-12-21)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2070 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2070#issuecomment-7880717859). `axiomancer-mobile/scripts/playtest-session.test.mjs:121`: [tests] Tests cover pure `resolveChromePath` only, not the `serve()` wiring that caused the footgun
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-21 line=1627 -->
### [x] [process] `story-overview.md:49`: Ruling 9 still says "Every other enemy name is open to change, and none is changed yet", but this… (PR #2088 review, 2026-12-21)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2088 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2088#issuecomment-7899497267). `axiomancer-mechanics/content/story/story-overview.md:49`: [control] Ruling 9 still says "Every other enemy name is open to change, and none is changed yet", but this PR renames the Lamplighter to The Glass-Boy and the new ruling near line 451 relies on it; the overview contradicts itself and the code.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed: 2026-12-21, ruling 9 records the Glass-Boy rename (branch loop/next-317.2, PR #2089)

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-21 line=1754 -->
### [x] [user-issue #2060] [MED] pr-resolve: pending file `plan/pending/212.1.md` will not settle on main — not reproduced on main 2026-12-21 (212.1 settled in 2785f4a5a; the Held-line stall that still strands other pending files is #2081, PR #2086)
- category: external-issue
- impact: 6
- ease: 8
- detail: settle holds `plan/pending/212.1.md` back: closing it would leave `plan/212-ps1-stuck-label-clears.md` with no chunk. Fix: give the close an `absorb:` key (where the spec's lasting rules went: `D?<slug>` decisions in the file, a file named, or `none`) so settle retires spec 212, or absorb the spec by hand. See `plan/pending/README.md`. Same shape as #2006 (209.4), which closed once settle retired the spec; verify on `main` first.
- next: /iterate will pick up; reference #2060 in commit body.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/notes.md section=- date=- line=1 -->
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

<!-- plan-prune end -->

<!-- plan-prune begin file=plan/AUDIT.md section=- date=2026-12-22 line=18 -->
### [x] [MED] Charcoal Wood foe test reads its level from the source table (review of #2141, 321.10)
- category: review-finding
- impact: 3
- ease: 8
- next: `axiomancer-mechanics/src/Enemy/e2e/charcoal-wood-foes.engine.test.ts:92` sets `LEVEL` from `CW_ENCOUNTER_FOES['cw-16'].level`, so the scaled-number assertions follow any level; could-not-fail on the parent. Pin the literal level (10) or assert the scaled numbers against fixed values.
- closed 2026-12-22: ticked in 2874bb472.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=- date=2026-12-22 line=25 -->
### [x] [MED] Collier test asserts the door level against the table it read it from (review of #2141, 321.10)
- category: review-finding
- impact: 3
- ease: 8
- next: `axiomancer-mechanics/src/Enemy/e2e/collier.engine.test.ts:57` reads `DOOR_LEVEL` from `CW_ENCOUNTER_FOES['cw-17'].level` and asserts it back; a wrong Collier level passes. Pin 19 as a literal.
- closed 2026-12-22: ticked in 2874bb472.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Top 5 findings (scored) date=2026-11-26 line=96 -->
### [x] [2.4] CRITIQUE pass 100 [LOW]: the critique-drive hazard capture is unseeded (shipped db0dc4f6, `openScreenContext` injects the shared seeds)
- category: external-critique
- impact: 3
- ease: 8
- next: `/iterate`: inject a fixed seed with `minigame-seed-injector.mjs`
- closed 2026-11-26: ticked in 0c8af7a43.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Top 5 findings (scored) date=2026-11-26 line=103 -->
### [x] [2.1] CRITIQUE [LOW]: the opening hand never reaches the fight's event stream (BE2f) (shipped 13312468d, `fightRecorder.ts` stamps one `hand-drawn`)
- category: external-critique
- impact: 3
- ease: 7
- next: `/iterate`: the recorder stamps one `hand-drawn` at ms 0
- closed 2026-11-26: ticked in 0c8af7a43.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-22 line=1746 -->
### [x] [tests] `charcoal-wood-foes.engine.test.ts:92`: `LEVEL` is read from `CW_ENCOUNTER_FOES['cw-16'].level`, so the scaled-number assertions follow… (PR #2141 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2141 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2141#issuecomment-7950092963). `axiomancer-mechanics/src/Enemy/e2e/charcoal-wood-foes.engine.test.ts:92`: [tests] `LEVEL` is read from `CW_ENCOUNTER_FOES['cw-16'].level`, so the scaled-number assertions follow whatever level the source holds; could-not-fail on the parent. The pinned levels are asserted only in the World/e2e tests.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-22 line=1753 -->
### [x] [tests] `collier.engine.test.ts:57`: `DOOR_LEVEL` is read from the source table and asserted back against it, so a wrong Collier level… (PR #2141 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2141 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2141#issuecomment-7950092963). `axiomancer-mechanics/src/Enemy/e2e/collier.engine.test.ts:57`: [tests] `DOOR_LEVEL` is read from the source table and asserted back against it, so a wrong Collier level passes; could-not-fail on the parent. Only `charcoal-wood.engine.test.ts` pins 19.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-22 line=1768 -->
### [x] [tests] `PR body:15`: Acceptance A1 is ticked as proven by `npm run assets:check`, but that script (asset-provenance and… (PR #2140 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2140 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2140#issuecomment-7948292702). `PR body:15`: [tests] Acceptance A1 is ticked as proven by `npm run assets:check`, but that script (asset-provenance and its siblings) checks only that date, tool, license and covers are present; nothing greps for "stand-in", "TEMP" or "no source traced", so the stale labels could return with it green.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-22 line=1775 -->
### [x] [tests] `keepers.test.ts:38`: The test title still says "upgrade screen stand-in figure", and it asserts only that the export is… (PR #2140 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2140 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2140#issuecomment-7948292702). `axiomancer-mobile/assets/images/keepers/__tests__/keepers.test.ts:38`: [tests][control] The test title still says "upgrade screen stand-in figure", and it asserts only that the export is defined and the covers text names the figure; it does not check the stand-in label is gone from `provenance.json`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/notes.md section=- date=- line=1 -->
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

Defaults taken (no question asked; a builder subagent built it, the lead gated it):

- Node levels stay as pinned (bc-8 at 3, bc-11 at 4); the two foes' library levels sit at the Chapter 3 band (Rimed Climber 12, Lightless Brother 13). 321.10 owns the level table.
- NAMES is stored in the Cave Choir's verse count (`enemyRiders.verse`); the pane shows it as a "Names" chip, the Choir still shows "Verse".
- "Gained no GUARD this turn": the foe's turn end records GUARD a held-GUARD card carries over; Ice-Axe counts only GUARD above that mark.
- Fall Together hits for a quarter of the Climber's missing VITAE (rounded down), then it loses a tenth of its current VITAE, never its last point.
- "A status on him" means what SCOUR can strip: LEECH, your INFERNO on him, a STORM or an affliction.
- bc-8 draws the Green Jelly or the Lightless Brother per run (`BC_ELITE_DRAWS`, half each); its node line no longer names anything green.
- No portrait key: the frame engine's fallback shows until T's pick (321.9).
- All new writing (descriptions, journals, mercy entries, spare and finish lines, final-blow and cause lines, the bc-8 node line) is DRAFT for T.
- Seen, not fixed: `moveKeywords` omits WARD for `hoard-ward`, `tide-ward` and `debt-ward` moves.

- Defaults taken: Call It In counts every Pledge played (FREE or PAID); the Tallyman shows a Pledged count, not DEBT; the hot WARD's return of 2 scales with level and skips GUARD; node levels unchanged (321.10 owns them); no portraits (frame fallback); ld-8 and ld-11 carry no node line.
- All names, move names and words for both foes are DRAFT for T.

Defaults taken (no question asked; a builder subagent built it, the lead gated it):

- He is `beaconward`, a region boss at `bc-15`; the Death Beholder stays in the library and still holds `cw-17` and `ld-16` until 321.4 and 321.8. The node keeps its pinned level 3; his library level is 20 (Chapter 3 band). 321.10 owns the level table.
- SIGNAL counts each `die-spent` event of the player's card plays this turn; at the start of his turn it rises by 1 if 3 or more were paid, then the count resets. Four new riders: `signal-hit`, `signal-ask`, `signal-gain`, `signal-call`.
- Have You Seen Him with no die banked on a turn you paid 3 dice raises SIGNAL by 2 (turn-start +1 and the ask's +1), as the table reads.
- The pane shows a Signal chip with "n of 3 dice paid this turn".
- All new writing (description, journal, phase entries, final-blow and death lines, move texts) is DRAFT for T.
- Seen, not fixed: the story overview's Chapter 3 cast table still lists the Beaconward's portrait as `death-beholder` (canon, T's).

- Defaults taken (no question asked; built inline by the pilot worker, gated by it): he is `creditor`, `actBoss: true`, 420 VITAE at library level 8 (the Collier's and the Saint's parity); `ld-16` keeps its pinned level 4 (321.10 owns the level table). No portrait (frame fallback; 321.9).
- Foreclose reuses `strip-wreck` with no Conviction taken (every banked die, WARD 4 per die). Distrain, which the table names without numbers, is 6 damage, +3 per Pledge in your hand (`pledge-hand-hit`). No new rider kind.
- Phase 1's entry, THE BOOKS ARE OPEN, is not authored: the engine plays no entry for the opening phase.
- The Death Beholder is benched: in the library, placed on no map, pinned as a roster-health orphan. Mobile deck-foe tests fight it at `ld-16` through a new `foe` option on `startRealFight` (`DECK_BOSS_FOE`); no assertion loosened.
- The `ld-16` node line is unchanged: it already names the Creditor.
- All new words (description, journal, phase entries, move texts, final-blow and death lines) are DRAFT for T.

- Defaults taken: the credit list is the provenance records and `docs/licences/`; no Credits screen built (#1).
- `UPGRADE_FIGURE_STANDIN` renamed `UPGRADE_FIGURE` across nine files.
- Seven cutscene scenes carry `replace` (2026-12-21), not the five the spec names; the report follows the records.
- Left for a later pass: the `BW_NODE_SCENES` comment in `axiomancer-mechanics/src/World/MapEvents/content.ts` still says "until T supplies art"; `chapter1-missing-content.md` section 3 still says the locket icon is T's pick.

- Defaults taken (no question asked): normals at 10 and 11 (Wood), 12 (Crags), 13 and 14 (Deep); elites at 11, 13 and 14; the Collier at 19, the Beaconward at 20. The lords keep the spec's single values although a full clear now arrives higher.
- The Creditor is pinned at 67: the lowest level with the smallest total shortfall from the band, at the measured report's foe VITAE and the even spread.
- The measured report was rerun in the branch so the retune files no drift rows on main.
- The starting deck cannot beat the Act Boss, so the door-winnability test plays him with the half-upgraded Blood Price deck instead.

- A11 is unmet on the plain half only. The CRITIQUE row 321.10 filed covers it; no second row.
- The test pins the report's boss row and its two Blood Price columns, not the band.

- The draft lane line shows on the post-combat draft only, not on a quest's card draft.
- The line shows whenever a set fills a slot, relics alone included.

Defaults taken: the HazardCard `GOTHIC_CAP_EM` constant is kept (measured, not font-bound); only its comment was reworded.

- Defaults taken: [T to confirm #1] accepted at merge (the canon's R2 draft and one alternative; R2 stays T's to rule in `open.md`); [T to confirm #2] accepted at merge (the folder sits under `axiomancer-mechanics/content/story/canon/`).
- The canon names the Beaconward's master as the Keeper; `open.md` lists the optional swap for "the thing below".
- Swap candidate SC-34 (the Collier's daughter's grave) is a real contradiction, listed in `open.md`, no game line changed.

- Released from Held by T (2026-12-22); 190.7 and 190.8 stay held.
- Result: nothing proposed. The judge is not measurable: the ledgers hold 6 held-out pairs and the floor asks for 20, so no round can propose until more narrator ballots add pairs, however well a candidate scores.
- One candidate scored 80% against the current skill's 40% on 5 held-out slots; it is not proposed, and at 20 points a slot it may be noise. 190.7 reads the drafts in `plan/ballots/tuning/narrate-2026-12-22.md`.
- Defaults taken: a new runner `scripts/skill-tune/narrate-tune.mjs` writes the proposal, leaving the engine trial's report as it was; the judge's agreement is quoted from its 2026-12-06 report, not measured again.

- Defaults: a "both" or multiplier card pills only amounts the PAID line prints (Bristling Blow: one pill); Purifying Light pills "all".

- A11 is met. A12 is not: no searched Creditor setting gives the band on both seeds. He ships at the nearest (VITAE x0.65, digits x3.75) and the CRITIQUE row stays open, as the chunk line allows.

- Defaults: the glossary explains two hexagons before 326.3 draws them; the six "both" cards keep today's pill but box their PAID amounts; a tile's amounts sit toward the split so a fanned neighbour hides less.

<!-- plan-prune end -->

<!-- plan-prune begin file=plan/AUDIT.md section=- date=2026-12-23 line=18 -->
### [x] [MED] No test ties the boss sweep's nearest-band pick to the pinned Act Boss level 67 (review of #2141, 321.10)
- category: review-finding
- impact: 3
- ease: 6
- next: `axiomancer-mechanics/src/CLI/chapter2-4-enemies.engine.test.ts:50` only checks the win rate falls as level rises. Add a case asserting `nearestBandLevel(bossSweep(...))` equals the Creditor's pinned level.
- closed 2026-12-23: ticked in 9d61a447b.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=- date=2026-12-23 line=25 -->
### [x] [MED] The deck-boss fixture's BLIZZARD-cut case could not fail on the Creditor change (review of #2137, 321.8)
- category: review-finding
- impact: 3
- ease: 7
- next: `axiomancer-mobile/state/presenters/__tests__/board-cues.engine.test.ts:103` only gained `foe: DECK_BOSS_FOE`, so it passes at the merge base; it guards the test-only foe swap in `test-utils/realFight.ts`, not the Creditor. Add a case that fails if `startRealFight`'s `foe` option is ignored (assert the staged foe's id), so the swap itself is tested.
- closed 2026-12-23: ticked in ad981c126.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-23 line=1744 -->
### [x] [finding] `keywords.ts:233`: The TWO HEXAGONS entry defines an amount as a number, "all", or "the 1x a bare 'your THORNS'… (PR #2164 review, 2026-12-23) — closed 2026-12-23: the entry now names ½ for "half" and 1× for "=" or a bare stat
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2164 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2164#issuecomment-7978224452). `axiomancer-mobile/state/combat/keywords.ts:233`: [a1:logic][control] The TWO HEXAGONS entry defines an amount as a number, "all", or "the 1x a bare 'your THORNS' means", but Bristling Blow's second hexagon shows `½` (from "half your THORNS"), which the entry never explains; the bare-THORNS 1x sits on the PAID side. "all" shows in no hexagon on the six cards, and the 1x on Thornwall, Mended Wrath and Cool the Burn comes from `=` or a bare BLIZZARD, not THORNS. The legend under the opened face (`FreeFaceMark.tsx:172`) reads this entry, so the weakest blind-read card (Bristling Blow, 3.0) gets the least accurate text.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-23 line=1751 -->
### [x] [tests] `CombatBoard.iron-rules.test.tsx:176`: The new Surge popup and broken-chain cases pass on the merge base (could-not-fail); they pin 327.7… (PR #2179 review, 2026-12-23) — closed 2026-12-23: not reproduced; the Surge popup and broken-chain cases are on main and guard it
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2179 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2179#issuecomment-7986832047). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.iron-rules.test.tsx:176`: [tests] The new Surge popup and broken-chain cases pass on the merge base (could-not-fail); they pin 327.7 behaviour this PR does not change.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-23 line=1774 -->
### [x] [tests] `CombatBoard.iron-rules.test.tsx:68`: The Surge popup's any-order text (`MOMENTUM_ANY_ORDER_GLOSS`, the `momentumGloss` swap, the… (PR #2175 review, 2026-12-23) — closed 2026-12-23: fixed by #2179, the popup tests compare to MOMENTUM_ANY_ORDER_GLOSS and MOMENTUM_GLOSS
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2175 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2175#issuecomment-7985078694). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.iron-rules.test.tsx:68`: [tests] The Surge popup's any-order text (`MOMENTUM_ANY_ORDER_GLOSS`, the `momentumGloss` swap, the any-order broken a11y branch) has no test; reverting the swap leaves every test green
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-23 line=1797 -->
### [x] [finding] `enemy.library.ts:2502`: The comment "authored at library level 8" is wrong: boss move numbers are authored at… (PR #2167 review, 2026-12-23)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2167 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2167#issuecomment-7979740935). `axiomancer-mechanics/src/Enemy/enemy.library.ts:2502`: [a1:logic] The comment "authored at library level 8" is wrong: boss move numbers are authored at `PHASES_AUTHORED_LEVEL.boss` = 2 and scaled to the foe level (`combat.threat.ts:414`); the old "the boss's level 2" was correct. Revert the comment edit.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- fixed 2026-12-23: the comment says the boss's level 2 again (`PHASES_AUTHORED_LEVEL.boss`).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-23 line=1829 -->
### [x] [debt] `chapter2-4-enemies.engine.test.ts:74`: The neighbours test re-runs 5 settings x 2 seeds x 600 runs (about 95 to 140s of sim) in the unit… (PR #2162 review, 2026-12-23)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2162 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2162#issuecomment-7977103776). `axiomancer-mechanics/src/CLI/chapter2-4-enemies.engine.test.ts:74`: [a2:seams][tests] The neighbours test re-runs 5 settings x 2 seeds x 600 runs (about 95 to 140s of sim) in the unit suite and showed a vitest worker onTaskUpdate timeout once, so it can flake CI; it also would not catch BOSS_PICK drifting to another locally nearest cell.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- fixed 2026-12-23: `--write` commits the full search as `chapter2-4-enemies.search.json`; the suite applies the pick rule to all 72 cells and re-measures only the picked one. The file took 60.8s before and 15.1s after on the same machine.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-23 line=1837 -->
### [x] [finding] `FreeFaceMark.tsx:160`: `freeMarkEntry` returns the TWO HEXAGONS legend for a hex with form `both`, which `drawnFreeFace`… (PR #2160 review, 2026-12-23) — RESOLVED 2026-12-23 (branch loop/iterate-free-legend-both: freeMarkEntry narrows through drawnFreeFace; pinned in CombatCardFace.free-mark.test.tsx)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2160 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2160#issuecomment-7976404700). `axiomancer-mobile/components/combat/encounter/FreeFaceMark.tsx:160`: [a1:logic][a1:seams][control] `freeMarkEntry` returns the TWO HEXAGONS legend for a hex with form `both`, which `drawnFreeFace` does not draw (the face keeps the plain pill); the opened card and reward preview print a legend for hexagons that are not there.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-23 line=1876 -->
### [x] [tests] `DeckScreen.directions.test.tsx:95`: The "closes its sheet" test never asserts `deck-sheet` was present after the card press, so… (PR #2157 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2157 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2157#issuecomment-7973635518). `axiomancer-mobile/app/(tabs)/deck/__tests__/DeckScreen.directions.test.tsx:95`: [tests] The "closes its sheet" test never asserts `deck-sheet` was present after the card press, so `queryByTestId('deck-sheet')` being null also passes if the sheet never opened or the testID is wrong.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/notes.md section=- date=- line=1 -->
- 2026-12-23 · 134.7 · T's pick: "ship the Ledger layout". Defaults taken: the list opens with every row closed; Android back keeps the tab navigator's behaviour and does not close an open row; `RarityMark.tsx` had no user before this chunk and is left in place.

- The DRAFT mark for names and item text is in `axiomancer-mechanics/docs/equipment.md`: `Items/` is under the comment ratchet, so the library takes no comment.
- The once-a-turn flags and the unpaid-scrap count are cleared by one shared helper, `Combat/iron/worn.ts`, so no rule file has to.

- The search never takes a lord's VITAE under half of his first number, so he stays a lord's fight.

- A foe that counts spent Conviction reads the drop between two states, so a broken chain's cost is taken off it through `ironConvictionForfeited`.
- `iron.chain` holds the colours under the live Surge chain; `momentumV2` still says whether a chain is live.

- `resolveCombatPhase` resolves the threat without `endTurn`, so like the dice bank, the Harness levy is not paid on that batch path. The app and the sim's play phase call `endTurn`.
- The levy opens no program ledger: a fight with none counts damage taken nowhere either.

- The board asks `secondDieOffer(state, uid, secondDieId, firstDieId, x)` and passes the second die as the seventh argument of `playCombatCard`.
- A gold die the Habit leaves dead is written as a rolled miss, with `deadened: true` to say why.

- For 327.6: seed the Anvil with `ironOfferFor(player, nodeId)` as `createBlacksmithSession`'s sixth argument. At claim call `applyIronTrade(player, outcome.ironTrade)` before taking `outcome.spent`: the swap charges its own price, so `spent` leaves it out.

- The witness adds the Hammer's second die whenever it adds a DEAL, and trades with the Hook only when the top of the discard ranks higher. The other seven policies share the same steps, so no policy plays a piece differently.
- The Rake and the Harness need no step of their own: `endTurn` applies them.
- To count firings, read `iron-fired` off `state.log`. `runOneEncounter` does not return the log, so a report drives `playSimPhase`, `resolveThreatPhase` and `chooseMercyCheck` itself, or the run result grows a field.

- `CombatDieVM.deadened` marks the die the Habit kills; the tray draws a gold bar and DEAD under it. The long-press still opens the MISS gloss (`state/combat/keywords.ts` was closed to this chunk).
- Under the Irons `CombatMomentumV2VM` has `next: null` and the advancing colours in `anyOf`, read from `ironSurgeReading`.
- The gear chips are still hidden (`SHOW_COMBAT_GEAR` false), so the `iron-fired` chip light shows only once they are mounted again.

- `docs/reports/measured/smiths-iron.md`: the Cradle Hammer is over its single-play limit (blood-price and defender at body); the other five are inside. T's to tune.
- A side run with the witness never adding the second die kept both decks under the single-play limit and won no more door fights than with it: the over comes from the second landing, and the weaker win rates from the rest of the swap.

- The board asks `secondDieOffer` through a `secondDie` prop the panel gives only while `vm.takesSecondDie`; `playCombatCard` gets the die as its 7th argument.
- One second die is staged at a time across the board, since the use is once a turn.
- END states no VITAE loss, so it does not name the Harness's turn-end levy; that readout is still only the dead-tray line.

- Blind read (9 Sonnet readers, 3 rounds, HTML replica of the shipped geometry, not the component): round 1 mean 3.50 with two weak cards; the TWO HEXAGONS glossary entry was reworded, rounds 2 and 3 mean 3.94, no confident wrong reading. Weakest: Bristling Blow 3.0, Purifying Light 3.67. A real `verify:visual` screenshot read stays worth doing.
- Defaults: hex 30 pt wide, 2 pt gap, 13 pt text (10 pt past two characters); the glossary, not the hexagons, was the one redraw.
- Bristling Blow has one boxed PAID pill but two hexes (its second amount is the unwritten once of "your THORNS"), so the BOXED NUMBER entry's "a boxed PAID amount is one the FREE hexagon swaps" is not true for that implied amount.

- Proof: backend-deploy run 51694084575 and preview-build run 51694087497, both from main at 1449efecc. T played one fight on that APK: fight row 24790 (human, build 1449efecc), run 7d47f55f2f929d87.
- The old token gets 401 on the four GETs and five POSTs probed; the tester token gets 401 on the GETs and the ballot POST, and passes auth on the five app POSTs. The feedback and run-end POSTs were not probed live (`backend/test/tester-token.test.ts` covers them).

Defaults taken: the guard step sits right after Checkout (it needs the script), before the verify gate and the build; the build's commit is matched on EAS's `gitCommitHash`, full hash only. `release:apk` was not run on v0.7.0: no EAS credentials in the cloud tick.

- On a shared home colour, a set's place is its leftmost worn relic.
- `wornSets`, `ownedSets` and `pieceSet` take optional registry arguments so tests can pass invented sets.

- The sign table moved here from 336.3 (T, 2026-12-25): `components/icons/set-signs.ts`, `setSign(laneId)`; 336.3 reuses it.
- The window's data is `selectSatchelWindow(player, previewRow)`; 336.5 previews by passing a copied player and the row to outline.
- `no-inline-svg.IT2b` exempts `SatchelWindow.tsx`: its glass, arches and lead lines are a surface drawn in code, not an icon.
- Pane names use the card-name face, stepping from 12 down to a floor of 8 on up to three lines.
- The slot rows' "grants" and effect lines left the screen; a long press shows them.
- The draft words ship (Satchel, Empty), and the header's eyebrow and PURSE label are gone.
- The old dock, its slots and the slot banner are unmounted and stay until 336.6, which also edits `scripts/experience-kit.test.mjs`.

Defaults taken under the loop:

- The stray white mark on `saint-beneath.webp` is NOT cleared here. Any byte change to the portrait trips `frame-set-portraits.test.mjs` (the Saint's frame set was drawn from it) and moves the byte totals in `frames.ts` and the anim provenance. Clearing it means retiring or redrawing that set, which is T's art call. Left for a follow-up.
- The `combat-boss` baseline screenshot is not regenerated: no browser in this run. It needs `baseline:approve` where a browser exists.
- A2 is pinned by a layout-props test (hint in flow, after the stage, 44 pt tall); the 360x740 and 390x844 pixels are not measured.

- The satchel opens on Gear; the All tab is gone and the set row's All covers gear.
- On Phials, Sealed or Stuff the set row dims but still answers: a press goes back to the gear with that filter.
- The satchel no longer draws the B-05 vellum tabs; `LOOKS['B-05']` and `HUE.vellumInkQuiet` are left for 336.6.
- `act1-walk-e2e.mjs` taps the Phials tab before it drinks.

- The satchel's `items` hold carried pieces only; ask `equipmentDock.slots` or `player.equipment` what is worn.
- Until 336.5, a tapped phial or sealed thing opens the old expanded card above the grid.
- With nothing carried the grid gives way to "nothing in the satchel.", so `inventory-scroll` is absent; aim a walk at `satchel-drop-zone`.
- A cell stops growing at 72 points and the grid is centred on a wide window.
- The row fields `equipped` and `wornLabel`, and ItemCard's badges, are no longer drawn in the satchel and are left for 336.6.

<!-- plan-prune end -->

<!-- plan-prune begin file=plan/AUDIT.md section=- date=2026-12-24 line=18 -->
### [x] [MED] The "no dangers for a foe without phases" case could not fail on the Creditor change (review of #2137, 321.8)
- category: review-finding
- impact: 3
- ease: 7
- next: `axiomancer-mobile/state/presenters/__tests__/telegraph-kind.engine.test.ts:119` holds on the old code: the Death Beholder had no phases before too. Pair it with a case on a phased foe at the same node (the Creditor at ld-16) that lists its dangers once seen, so the readout is tested on both sides.
- closed 2026-12-24: already fixed on main: the next case lists the live Quay-Crab's DANGER, unnamed and then named, so the readout is tested on both sides.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=- date=2026-12-24 line=32 -->
### [x] [MED] The Act 1 door tests and the door report still use the Death Beholder at cw-17 (review of #2125, 321.4)
- category: review-finding
- impact: 5
- ease: 8
- next: `doorBossSlug` in `axiomancer-mechanics/src/Game/act1-progression.test.ts:11` and `doorBoss()` in `src/CLI/act1-progression.cli.ts:28` return `death-beholder` for every door not on `bw-`. The Collier now holds cw-17, and the Beaconward and the Creditor take bc-15 and ld-16. Map each door to the foe the fight ledger pins there. Closed 2026-12-24: not reproduced, `doorBoss()` already reads the ledger and the test names no Death Beholder.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=- date=2026-12-24 line=38 -->
### [x] [MED] The Pledge's PAID face reads "utility" at non-neutral stats (review of #2115, 321.1)
- category: review-finding
- impact: 6
- ease: 7
- next: the Pledge's PAID line lives only in `paidSummary`, and `scaleCardForStats` (`Combat/stat-scaling.ts`) deletes it at non-neutral stats, so `paidText` falls back to 'utility' (`combat.cards.ts:264`). Keep the summary through scaling, or give the Pledge a paid effect. Add a test that prints the Pledge at non-neutral stats. File: `axiomancer-mechanics/src/Cards/library/enemy-curses.cards.ts:41`. Closed 2026-12-24: `scaleCardForStats` keeps `paidSummary` when the card has no mechanics or effects to scale; pinned in `stat-scaling.engine.test.ts`.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=- date=2026-12-24 line=44 -->
### [x] [MED] No test plays the Pledge under TANGLE or the curfew; the FREE test does not pin GUARD 6 / DEAL 6 (review of #2115, 321.1)
- category: review-finding
- impact: 5
- ease: 8
- next: in `axiomancer-mechanics/src/Enemy/e2e/act-boss.engine.test.ts` (around line 177), play a Pledge under TANGLE and under the curfew and assert it is refused, and assert the FREE line's exact GUARD 6 and DEAL 6.
- closed 2026-12-24: ticked in 017529dc4.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=- date=2026-12-24 line=51 -->
### [x] [MED] act1-elites' table-row case cannot fail (review of #2118, 321.2)
- category: review-finding
- impact: 3
- ease: 7
- next: in `axiomancer-mechanics/src/World/e2e/act1-elites.engine.test.ts:84`, the CW/BC/LD row maps fall back to Float-Eye when empty, so the case passes at the merge base. `benched-foes-home.engine.test.ts` pins the mapping, so this is redundancy. Make the rows fail on the parent, or drop them.
- closed 2026-12-24: fixed: every ordinary fight on every map must have its own table row; the Float-Eye fallback is gone from the test.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1319 -->
### [x] [debt] `CombatBoard.tsx:1544`: `intentShown: !!vm.enemy.intent` is always true: `CombatEncounterVM.intent` is non-optional and… (PR #2268 review, 2026-12-24)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2268 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2268#issuecomment-8029074154). `axiomancer-mobile/components/combat/encounter/CombatBoard.tsx:1544`: [a2:seams][control] `intentShown: !!vm.enemy.intent` is always true: `CombatEncounterVM.intent` is non-optional and `intentVM` always returns an object. Hint 3 ("the foe shows its next move") therefore never gates on an intent and still shows when the Lamplighter's Dark makes every intent read UNKNOWN. It needs a check such as `intent.type !== 'unknown'`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the hint reads `intent.type !== 'unknown'`; `CombatBoard.handfan.test.tsx` covers both sides.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1327 -->
### [x] [tests] `CombatBoard.handfan.test.tsx:77`: parent-tests reports could-not-fail: the only change is passing the new `hintFlags` prop through… (PR #2268 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2268 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2268#issuecomment-8029074154). `axiomancer-mobile/components/combat/encounter/__tests__/CombatBoard.handfan.test.tsx:77`: [tests] parent-tests reports could-not-fail: the only change is passing the new `hintFlags` prop through the fixture. The new behaviour is covered by `play-hints.engine.test.tsx` and `CombatEncounterPanel.play-hint.test.tsx`, and no `[x]` acceptance line names this file.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: no change needed: the row says it, the behaviour is covered by the two hint suites.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1335 -->
### [x] [debt] `chapter2-4-enemies.cli.ts:606`: The report text still says each lord sits at "the level a full clear brings to his door" (also… (PR #2260 review, 2026-12-24)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2260 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2260#issuecomment-8028851192). `axiomancer-mechanics/src/CLI/chapter2-4-enemies.cli.ts:606`: [a5:seams][control] The report text still says each lord sits at "the level a full clear brings to his door" (also lines 574 and 17-19), but the search sections now set the player at `foe.level` (21/27/31) while `chapterRows` and this line's data use 19/26/30. One report prints two player levels under one caption, and the committed generated report was not regenerated.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the caption says which level the doors use and which the searches use, in the generator and the committed report.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1343 -->
### [x] [debt] `build-credits.mjs:114`: `docs/licences/*.md` feeds the generator and `assets:check`, but `verify-mobile.yml` does not… (PR #2257 review, 2026-12-24)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2257 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2257#issuecomment-8027491946). `axiomancer-mobile/scripts/build-credits.mjs:114`: [a1:seams] `docs/licences/*.md` feeds the generator and `assets:check`, but `verify-mobile.yml` does not trigger on that path, so a licences-only change leaves `credits.generated.ts` stale with no red check.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: `docs/licences/**` triggers `verify-mobile.yml`.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1367 -->
### [x] [finding] `CombatBoard.tsx:1696`: The restart notice has no `stagedCards.length === 0` guard, unlike the play hint it replaces. (PR #2252 review, 2026-12-24)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2252 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2252#issuecomment-8024666196). `axiomancer-mobile/components/combat/encounter/CombatBoard.tsx:1696`: [a2:logic][a2:seams][control] The restart notice has no `stagedCards.length === 0` guard, unlike the play hint it replaces. On turn 1 it can stack (up to 2 lines) with the "drag a die onto your card" and second-die hints in the bottom-anchored play region, which the board clips at 375 wide. The reused `stageHint` style has no centred text or padding for a wrapped second line. The spec's "Owns" list for 334.1 also omits `CombatBoard.tsx` and says "above the board".
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the notice leaves once a card is staged, and its text is centred when it wraps; `play-hints.engine.test.tsx` pins it.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1375 -->
### [x] [finding] `check-sync-test-yield.mjs:48`: Two issues. (PR #2267 review, 2026-12-24)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2267 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2267#issuecomment-8026969500). `scripts/check-sync-test-yield.mjs:48`: [a1:logic][a1:seams] Two issues. (1) Line 49: `slice(root.length + 1)` yields backslash paths on Windows, so the forward-slash EXEMPT list never matches and the three exempt files fail there. (2) The guard runs only in root `npm test`, and `verify-root.yml` has no `axiomancer-mechanics/src/**` path filter, so a PR that adds only a mechanics test never runs it in CI.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: paths compare with forward slashes on every platform, and `verify-mechanics.yml` runs the guard.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1383 -->
### [x] [tests] `check-sync-test-yield.test.mjs:28`: The failure path of `run()` is untested; the only `run()` test asserts `[]` on the real tree. (PR #2267 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2267 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2267#issuecomment-8026969500). `scripts/check-sync-test-yield.test.mjs:28`: [tests] The failure path of `run()` is untested; the only `run()` test asserts `[]` on the real tree.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: a scratch tree with a starving test drives `run()`'s failure path.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1391 -->
### [x] [tests] `check-sync-test-yield.test.mjs:24`: The EXEMPT ratchet is only checked for file existence: no test pins the list size, shows an exempt… (PR #2267 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2267 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2267#issuecomment-8026969500). `scripts/check-sync-test-yield.test.mjs:24`: [tests] The EXEMPT ratchet is only checked for file existence: no test pins the list size, shows an exempt file is skipped, or catches a stale entry.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the test caps the list at three, shows an exempt file skipped and fails on a stale entry.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1399 -->
### [x] [tests] `audio.play-effect.test.ts:91`: The rewritten "silent for an id with no file" case is could-not-fail: it forces `card` to null and… (PR #2259 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2259 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2259#issuecomment-8026390755). `axiomancer-mobile/lib/platform/__tests__/audio.play-effect.test.ts:91`: [tests] The rewritten "silent for an id with no file" case is could-not-fail: it forces `card` to null and passes on the parent too. The A2 acceptance line is carried by `asset-provenance.test.mjs`, which fails on the parent.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: no change needed: the case guards the silent path, and `asset-provenance.test.mjs` carries the acceptance line.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1407 -->
### [x] [process] `store-actions.ts:126`: The app's turn-in copies only player, quests and world out of `turnInQuestStep`'s result, so the… (PR #2258 review, 2026-12-24)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2258 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2258#issuecomment-8025882158). `axiomancer-mobile/state/quest/store-actions.ts:126`: [control] The app's turn-in copies only player, quests and world out of `turnInQuestStep`'s result, so the errand entry appended in `questline.ts` is dropped in the app and no errand is logged there. The PR body and its plan edit state this and defer it to 329.3; the file is not in this diff.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: already fixed on main: the turn-in copies `runLog` too.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1424 -->
### [x] [tests] `character-select.test.ts:75`: The stated decision that "Every square is locked." stays after a tap in the all-locked state is not… (PR #2248 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2248 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2248#issuecomment-8024448356). `axiomancer-mobile/state/presenters/__tests__/character-select.test.ts:75`: [tests] The stated decision that "Every square is locked." stays after a tap in the all-locked state is not pinned: the test checks only the initial all-locked VM, and no case passes a `locked-N` pickedId with an empty roster or forceLocked.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: a tapped locked square keeps the all-locked line, for an empty roster and the forced state.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1432 -->
### [x] [tests] `elementalist.engine.test.ts:299`: The P-05 PAID case passes on the base commit (10 damage, STORM left at 5, EXILE). (PR #2240 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2240 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2240#issuecomment-8018523657). `axiomancer-mechanics/src/Cards/e2e/elementalist.engine.test.ts:299`: [tests] The P-05 PAID case passes on the base commit (10 damage, STORM left at 5, EXILE). No test sets WARD or VULNERABLE on the foe, so the stated change (WARD soaks it, VULNERABLE raises it) is unasserted.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: P-05 PAID is played into WARD and into VULNERABLE.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1440 -->
### [x] [tests] `elementalist.engine.test.ts:280`: The new FREE lines for P-05, P-08, P-09 and M-04 are checked only as printed text; no test plays… (PR #2240 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2240 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2240#issuecomment-8018523657). `axiomancer-mechanics/src/Cards/e2e/elementalist.engine.test.ts:280`: [tests] The new FREE lines for P-05, P-08, P-09 and M-04 are checked only as printed text; no test plays them and checks the resulting weather, so a FREE line whose text and program disagree would pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the four FREE lines are played and their weather checked.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1448 -->
### [x] [tests] `PR body:A1`: The A1 line says "from at least 200 runs, proven by" the two test files. (PR #2245 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2245 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2245#issuecomment-8023700172). `PR body:A1`: [tests] The A1 line says "from at least 200 runs, proven by" the two test files. They cover a 5-line fixture ledger and one real run; the 200-run count comes only from the dated report file, which no test reads.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: not actionable: a merged PR's body cannot change, and the 200-run count is a dated measurement.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1456 -->
### [x] [debt] `ADR-0001-api-routes-auth-cors.md:21`: The route table has no `/v1/feedback` rows, and the Auth section (line 44) still lists "the six"… (PR #2244 review, 2026-12-24)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2244 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2244#issuecomment-8023636196). `backend/docs/adr/ADR-0001-api-routes-auth-cors.md:21`: [a1:seams] The route table has no `/v1/feedback` rows, and the Auth section (line 44) still lists "the six" tester-token POST paths without feedback. The PR adds the route with `tester: true` but leaves this ADR stale (the file is outside the diff, so no inline comment).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1463 -->
### [x] [tests] `card-art.test.ts:77`: the facing sweep passes if `artMirrored` always returns the same answer (spec 328 residue, 2026-12-24)
- category: tests
- impact: 3
- ease: 9
- detail: the sweep compares `artMirrored(id)` with `artMirrored(base)` only, so a version that never flips a painting passes. A Stryker run on `components/combat/encounter/card-art-facing.ts` alone left 9 of 10 mutants alive. The shipped function is right; nothing holds it there.
- next: `/iterate`: in the same test, assert that some base cards are mirrored and some are not, and pin one id of each.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1772 -->
### [x] [debt] `measured-truth.mjs:135`: `gh issue list --search` uses the lagging text-search index (loop-issue.mjs lists by `--label` for… (PR #2236 review, 2026-12-24)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2236 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2236#issuecomment-8015895611). `scripts/measured-truth.mjs:135`: [a1:seams] `gh issue list --search` uses the lagging text-search index (loop-issue.mjs lists by `--label` for that reason), so a retry 2 to 16 s later can miss the issue opened on attempt 1 and file a duplicate
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the lookup lists by the `loop:opened` label.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1820 -->
### [x] [tests] `PR body:Validation "Visual check of all nine full 8x3 generated sheets"`: Ticked line names no test or command; it is a manual judgement nothing in the diff encodes. (PR #2200 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2200 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2200#issuecomment-8015775458). `PR body:Validation "Visual check of all nine full 8x3 generated sheets"`: [tests] Ticked line names no test or command; it is a manual judgement nothing in the diff encodes.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: not actionable: a merged PR's body cannot change, and the check was a one-time look at the art.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1828 -->
### [x] [finding] `UpgradeSign.tsx:240`: FoilBand gradient ids ("axmFoilArt", "axmFoilTop", "axmFoilBottom", "axmFoilLeft", "axmFoilRight")… (PR #2198 review, 2026-12-24)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2198 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2198#issuecomment-8015239579). `axiomancer-mobile/components/combat/encounter/UpgradeSign.tsx:240`: [a1:logic][a1:seams][a3:logic][control] FoilBand gradient ids ("axmFoilArt", "axmFoilTop", "axmFoilBottom", "axmFoilLeft", "axmFoilRight") are fixed strings, but each gradient geometry depends on that card width, height and top. On web, SVG ids are document-global, so a second foil card of a different size on screen (hand card beside the large face or a Spoils tile) resolves url(#id) to the first card's gradient and its band is mis-sized or mis-leaned. Suffix the id per instance (useId, as AxmIcon does).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1843 -->
### [x] [process] `measured-truth.yml:145`: The commit step still fails the rebase on any `plan/AUDIT.md` conflict (`*) return 1`). (PR #2204 review, 2026-12-24)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2204 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2204#issuecomment-8015113416). `.github/workflows/measured-truth.yml:145`: [control] The commit step still fails the rebase on any `plan/AUDIT.md` conflict (`*) return 1`). The job left the `nexus-loop` group, so a loop push to `main` can land during the run, and the same AUDIT-append conflict can repeat on all four retries and lose the whole matrix run.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: already fixed on main: the land step makes the report again when another push lands first, and `measured-land.test.mjs` drives that race.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1875 -->
### [x] [tests] `enemy-backings.test.mjs:93`: File is `could-not-fail`: the changed cell-count assertion keys off a hardcoded `stills` set that… (PR #2196 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2196 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2196#issuecomment-8011742415). `axiomancer-mobile/scripts/enemy-backings.test.mjs:93`: [tests] File is `could-not-fail`: the changed cell-count assertion keys off a hardcoded `stills` set that matches no foe on the parent, so it passes without the change.
- since: PR #2200 left `stills` as an empty Set, so its `? 1 : 24` branch is dead. Remove the Set and assert 24 for every foe.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the empty `stills` Set is gone and every foe must draw 24 cells.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1892 -->
### [x] [tests] `PR body:35`: The ticked "Phone captures" acceptance line names no test or command, and the body says screenshots… (PR #2196 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2196 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2196#issuecomment-8011742415). `PR body:35`: [tests] The ticked "Phone captures" acceptance line names no test or command, and the body says screenshots were not attached.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: not actionable: a merged PR's body cannot change.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1916 -->
### [x] [tests] `iron-report.engine.test.ts:72`: The markdown test never checks the inside/over mark on a heading, the firings columns or the limits… (PR #2178 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2178 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2178#issuecomment-7986675218). `axiomancer-mechanics/src/Combat/e2e/iron-report.engine.test.ts:72`: [tests] The markdown test never checks the inside/over mark on a heading, the firings columns or the limits section that A16 names.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: a heading's inside and over, a marked figure, the firings and the limits are asserted.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1924 -->
### [x] [tests] `iron-trade.engine.test.ts:253`: The armor-counter tests assert a bare `toBe(40)` for `shop.price` (and for `bought.spent` at line… (PR #2174 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2174 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2174#issuecomment-7983846695). `axiomancer-mechanics/src/Items/e2e/iron-trade.engine.test.ts:253`: [tests] The armor-counter tests assert a bare `toBe(40)` for `shop.price` (and for `bought.spent` at line 267) instead of `IRON_PRICE`, so the shillings price is a unit-less magic number.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: both assertions read `IRON_PRICE`.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1940 -->
### [x] [tests] `PR body:Acceptance (third [x])`: The "byte-identical to main over 180 seeded fights" line names no test ("a one-time comparison of… (PR #2168 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2168 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2168#issuecomment-7980003157). `PR body:Acceptance (third [x])`: [tests] The "byte-identical to main over 180 seeded fights" line names no test ("a one-time comparison of two trees"); it is the only guard for the combat.engine.ts refactor with no iron worn, and the A2 test asserts only that `iron` is absent.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: not actionable: a one-time comparison of two trees, both now history.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1980 -->
### [x] [tests] `run-driver.test.ts:228`: parent-tests reports the rewritten anvil test `could-not-fail` (it passes on the merge base); it… (PR #2114 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2114 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2114#issuecomment-7973525059). `axiomancer-mobile/sim/run-driver.test.ts:228`: [tests] parent-tests reports the rewritten anvil test `could-not-fail` (it passes on the merge base); it repairs a flaky cross-run comparison rather than guarding the change, and no acceptance line names it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: no change needed: the test repaired a flaky comparison and guards no change.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=1988 -->
### [x] [process] `measured-truth.yml:49`: `timeout-minutes: 40` is unchanged while the PR adds 2 decks and 2 sampled families; the PR body… (PR #2114 review, 2026-12-23)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2114 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2114#issuecomment-7973525059). `.github/workflows/measured-truth.yml:49`: [control] `timeout-minutes: 40` is unchanged while the PR adds 2 decks and 2 sampled families; the PR body says a local run already exceeds 25 minutes. No CI wall-clock was checked, so a cancelled run would write no history line or `latest.md`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: no longer applies: the run is split over a matrix with its own limits, and the last five runs succeeded.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2060 -->
### [x] [tests] `chapter2-4-enemies.engine.test.ts:50`: No test links `nearestBandLevel(bossSweep(...))` to the pinned Act Boss level 67; the sweep test… (PR #2141 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2141 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2141#issuecomment-7950092963). `axiomancer-mechanics/src/CLI/chapter2-4-enemies.engine.test.ts:50`: [tests] No test links `nearestBandLevel(bossSweep(...))` to the pinned Act Boss level 67; the sweep test only checks the win rate falls as level rises.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: superseded: the level sweep is gone; the boss is set by a VITAE and digits search, and a test holds the shipped setting against the nearest one.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2068 -->
### [x] [tests] `board-cues.engine.test.ts:103`: could-not-fail: only adds `foe: DECK_BOSS_FOE`, passes at the merge base; guards the fixture swap… (PR #2137 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2137 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2137#issuecomment-7946135708). `axiomancer-mobile/state/presenters/__tests__/board-cues.engine.test.ts:103`: [tests] could-not-fail: only adds `foe: DECK_BOSS_FOE`, passes at the merge base; guards the fixture swap, not the Creditor change
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: already fixed on main: a case asserts the staged foe is the Death Beholder with the `foe` option and is not without it.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2076 -->
### [x] [tests] `telegraph-kind.engine.test.ts:119`: could-not-fail: the Death Beholder had no phases before the change, so the case holds on the old… (PR #2137 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2137 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2137#issuecomment-7946135708). `axiomancer-mobile/state/presenters/__tests__/telegraph-kind.engine.test.ts:119`: [tests] could-not-fail: the Death Beholder had no phases before the change, so the case holds on the old code
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: already fixed on main, with the #2137 row above: the Quay-Crab case is the other side.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2084 -->
### [x] [tests] `act1-progression.test.ts:73`: File is `could-not-fail` (passes on the merge base); the ledger-lookup edit does not assert that… (PR #2129 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2129 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2129#issuecomment-7943877391). `axiomancer-mechanics/src/Game/act1-progression.test.ts:73`: [tests] File is `could-not-fail` (passes on the merge base); the ledger-lookup edit does not assert that bc-15 resolves to beaconward. Not the test A6 names.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the ledger test pins the four door foes, the Beaconward at bc-15 included.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2100 -->
### [x] [tests] `lantern-deep.engine.test.ts:120`: The loosened portrait check is true for any registered foe and passes on the merge base… (PR #2130 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2130 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2130#issuecomment-7942225911). `axiomancer-mechanics/src/World/e2e/lantern-deep.engine.test.ts:120`: [tests] The loosened portrait check is true for any registered foe and passes on the merge base (could-not-fail); the new nodes are covered by `lantern-deep-fights.engine.test.ts`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: no change needed: `lantern-deep-fights.engine.test.ts` covers the nodes.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2108 -->
### [x] [process] `act1-progression.test.ts:11`: `doorBossSlug` maps every non-`bw-` door to `death-beholder`, but this PR moves `cw-17` to the… (PR #2125 review, 2026-12-22)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2125 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2125#issuecomment-7928810431). `axiomancer-mechanics/src/Game/act1-progression.test.ts:11`: [control] `doorBossSlug` maps every non-`bw-` door to `death-beholder`, but this PR moves `cw-17` to the Collier; the "winnable, not free" and "still free" door tests (lines 76, 87) simulate the Death Beholder at cw-17 and never exercise the new boss. They pass while testing the wrong foe (the Collier shares the Death Beholder's door numbers, so this is a proxy, not a check).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: already fixed on main: the door tests read the foe from the ledger.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2116 -->
### [x] [process] `act1-progression.cli.ts:28`: `doorBoss()` hardcodes `death-beholder` for every non-`bw-` node, so the door win-rate report and… (PR #2125 review, 2026-12-22)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2125 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2125#issuecomment-7928810431). `axiomancer-mechanics/src/CLI/act1-progression.cli.ts:28`: [control] `doorBoss()` hardcodes `death-beholder` for every non-`bw-` node, so the door win-rate report and `printWalk` label cw-17 as the Death Beholder, not the Collier that `act1FightLedger` now pins there.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: already fixed on main: `doorBoss()` reads the foe from the ledger.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2132 -->
### [x] [tests] `act1-elites.engine.test.ts:84`: could-not-fail: the reworked "every other fight is its table row" case passes at the merge base… (PR #2118 review, 2026-12-21)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2118 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2118#issuecomment-7927030301). `axiomancer-mechanics/src/World/e2e/act1-elites.engine.test.ts:84`: [tests] could-not-fail: the reworked "every other fight is its table row" case passes at the merge base, because the CW/BC/LD row maps fall back to Float-Eye when empty. `benched-foes-home.engine.test.ts` does pin the node-to-foe mapping and fails on the parent.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed with the other act1-elites row (review of #2118).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2140 -->
### [x] [finding] `combat.reward-lanes.ts:159`: `lanesOfCard` credits every registered lane that lists the card, including lanes outside the… (PR #2120 review, 2026-12-21)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2120 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2120#issuecomment-7926910515). `axiomancer-mechanics/src/Combat/combat.reward-lanes.ts:159`: [a1:logic] `lanesOfCard` credits every registered lane that lists the card, including lanes outside the state's pool (`unlockedLaneIds`), so `shares` can hold a lane that `lanes` omits.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: a card is credited only to lanes of the state's pool, with a test for a locked lane.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2148 -->
### [x] [tests] `character-roster.engine.test.ts:161`: The two-lane deck-check case passes on the parent (could-not-fail). (PR #2120 review, 2026-12-21)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2120 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2120#issuecomment-7926910515). `axiomancer-mechanics/src/Character/e2e/character-roster.engine.test.ts:161`: [tests] The two-lane deck-check case passes on the parent (could-not-fail). It pins existing behaviour. The acceptance line is still covered by the share-crediting test, which does fail on the parent.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: no change needed: it pins existing behaviour, and the share-crediting test fails on the parent.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2156 -->
### [x] [process] `enemy-curses.cards.ts:41`: The Pledge's PAID line is only a `paidSummary`, and `scaleCardForStats` deletes it at non-neutral… (PR #2115 review, 2026-12-21)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2115 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2115#issuecomment-7925097343). `axiomancer-mechanics/src/Cards/library/enemy-curses.cards.ts:41`: [control] The Pledge's PAID line is only a `paidSummary`, and `scaleCardForStats` deletes it at non-neutral stats, so the PAID face falls back to "utility" instead of "Repay: his debt falls 1".
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed with the other Pledge row (review of #2115): `scaleCardForStats` keeps the authored line.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2164 -->
### [x] [tests] `act-boss.engine.test.ts:177`: No test plays a Pledge under TANGLE or the curfew, and the FREE test does not check GUARD 6 and… (PR #2115 review, 2026-12-21)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2115 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2115#issuecomment-7925097343). `axiomancer-mechanics/src/Enemy/e2e/act-boss.engine.test.ts:177`: [tests] No test plays a Pledge under TANGLE or the curfew, and the FREE test does not check GUARD 6 and DEAL 6.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: already fixed on main: `act-boss.engine.test.ts` plays the Pledge under TANGLE and the curfew and pins GUARD 6 and DEAL 6.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2172 -->
### [x] [tests] `cutscene-view.CU1a.engine.test.ts:17`: The 10 new scene ids live in three hand-typed lists (AUTHORED here, SCENES in cutscenes.test.ts… (PR #2094 review, 2026-12-21)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2094 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2094#issuecomment-7923147398). `axiomancer-mobile/state/e2e/cutscene-view.CU1a.engine.test.ts:17`: [tests] The 10 new scene ids live in three hand-typed lists (AUTHORED here, SCENES in cutscenes.test.ts, PICTURES in narrator-verdicts.test.mjs). No test checks that every `scene:` id in content.ts is a key of CUTSCENE_SCENES, and the mechanics test still pins only the original four. An id in content.ts and PICTURES but missing from the registry would show the fallback picture and pass every test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: every `scene:` id in content.ts must be in the bundled list `cutscenes.test.ts` checks against the registry.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2212 -->
### [x] [tests] `state-fixture.engine.test.ts:122`: No test that an inline JSON fixture returns null with dev tools off; the only off-case uses a… (PR #2101 review, 2026-12-21)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2101 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2101#issuecomment-7921424329). `axiomancer-mobile/state/e2e/state-fixture.engine.test.ts:122`: [tests] No test that an inline JSON fixture returns null with dev tools off; the only off-case uses a registry id.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the inline fixture resolves to null with dev tools off.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2220 -->
### [x] [tests] `DeckScreen.test.tsx:158`: Test is titled "draws the selected one in ivory" but only asserts the selected border differs from… (PR #2099 review, 2026-12-21)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2099 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2099#issuecomment-7921387164). `axiomancer-mobile/app/(tabs)/deck/__tests__/DeckScreen.test.tsx:158`: [tests] Test is titled "draws the selected one in ivory" but only asserts the selected border differs from the idle one; gold or any colour would pass, so the sulfur-to-parchment change is not pinned.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: no longer applies: that test is gone from the deck screen's suite.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2244 -->
### [x] [finding] `2026-12-21_004320ff-cd7a-5c39-8406-77187175466f.md:15`: The diff deletes 24 rows already on main from this shard (the 06:13 to 06:22 pilot, lane-creator… (PR #2112 review, 2026-12-21)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2112 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2112#issuecomment-7921364288). `telemetry/2026-12-21_004320ff-cd7a-5c39-8406-77187175466f.md:15`: The diff deletes 24 rows already on main from this shard (the 06:13 to 06:22 pilot, lane-creator, plot and consolidate rows) and writes 12 new ones in their place, so the append-only log loses the overnight session's rows. The PR body says the shard covers the overnight run and the follow-up, but only the follow-up's rows remain. The new rows should have been appended below the existing ones.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: already fixed on main: 27d56e064 restored the rows.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2276 -->
### [x] [process] Content swaps must run the root `npm test`: #2088 merged green, then turned `main` red on the narrator-verdicts ledger (spec 317, 2026-12-21)
- category: process
- impact: 6
- ease: 7
- detail: `scripts/narrator-verdicts.test.mjs` pins `BW_NODE_SCENES` in content.ts to `plan/ballots/narrator-chapter1.md`, character for character. PR #2088 changed six Breakwater panels. Its checks passed and it merged, then the root lane on `main` failed. #2089 fixed it by carrying CH1-01 to 06 into the ledger. Either the PR lanes do not run that test when only content.ts changes, or they ran before the ledger mismatch existed. Find out which. Then make a content.ts change trigger the root test on the PR, and add the ledger step to the content-swap close-out.
- next: `/iterate`: check the verify-root path filter for content.ts; fix it, or add the ledger step to `skills/next/build.md`.
- closed 2026-12-24: fixed: `verify-mechanics.yml` runs `narrator-verdicts.test.mjs`, so a `content.ts` change meets the ledger on its own PR.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2308 -->
### [x] [finding] Eight smaller gaps the blind read could not close: Abel Corse and the master, the Far Bank, the timeline, the Beaconward's master, the Death Beholder, Dunmore's son, the coastal dead and Ann's brother (blind read, 2026-12-21)
- category: content
- impact: 5
- ease: 5
- detail: `2026-12-20-story-beats.md` § "What I'm unsure of". (1) Abel Corse is named as the master but speaks of the master in the third person (CH1-11 meant him to cover for a living master; the reader did not get it). (2) The Far Bank's black water: homecoming, judgement or salvation? (3) How old the narrator is, and how far the Lamp's fall lies from the harbour sale thirty years ago. (4) Whether the Beaconward serves the giant, the Creditor or the Keeper. (5) Whether the Death Beholder, boss of all three inland chapters, is one creature or three men. (6) What is behind the Keep Gate grate. (7) How the coastal drowned reach the Deep. (8) How Ann's brother came home. The vault door is held for Act 2 and is not counted here.
- next: T marks each as resolve or keep as a mystery; the resolve set goes into the chapter 2 to 4 pass, (1) into a chapter 1 swap.
- answered: T, 2026-12-21: "write whatever keeps everything consistent". Spec 318.1 answers all eight in the canon folder; this row closes when 318.1 merges.
- closed 2026-12-24: done: spec 318.1 merged (#2136) and the canon folder answers all eight.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2349 -->
### [x] [process] `HazardOverlays.tsx:255`: The outcome line is still wrapped in typographic quotes, though the PR rewrote it as Narrator… (PR #2079 review, 2026-12-20)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2079 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2079#issuecomment-7881752099). `axiomancer-mobile/components/hazard/HazardOverlays.tsx:255`: [control] The outcome line is still wrapped in typographic quotes, though the PR rewrote it as Narrator narration (hazard.engine.ts) and dropped the quotes from the village keeper and host lines. The outcome screen now quotes narration.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the quotes are gone; `HazardOverlays.test.tsx` pins the bare line.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2381 -->
### [x] [debt] `keyword-atlas.md:67`: The SACRIFICE row still says "Crimson Return" (now Debt Forgiven); the PR updated combat.md and… (PR #2072 review, 2026-12-20)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2072 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2072#issuecomment-7881230559). `axiomancer-mechanics/docs/keyword-atlas.md:67`: [a1:seams][control] The SACRIFICE row still says "Crimson Return" (now Debt Forgiven); the PR updated combat.md and game-model.md but not this file.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the row names Debt Forgiven and Owed in Blood.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2389 -->
### [x] [debt] `keyword-atlas.md:48`: The LEECH row still says "the Ruby Tithe and Open Vein signatures"; they are now Owed in Blood and… (PR #2072 review, 2026-12-20)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2072 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2072#issuecomment-7881230559). `axiomancer-mechanics/docs/keyword-atlas.md:48`: [a1:seams][control] The LEECH row still says "the Ruby Tithe and Open Vein signatures"; they are now Owed in Blood and Settle Up, and "Open Vein" is also a live Blood Price card, so it reads as the card.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the row names Owed in Blood and Settle Up.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2405 -->
### [x] [finding] `hazard-stakes.engine.ts:19`: `selectCurrentNodePlace` is imported but never used; the place is still computed inline at lines… (PR #2063 review, 2026-12-20)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2063 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2063#issuecomment-7873104308). `axiomancer-mobile/state/presenters/hazard-stakes.engine.ts:19`: [a1:logic][a1:seams][control] `selectCurrentNodePlace` is imported but never used; the place is still computed inline at lines 100 and 139, so the stakes card and board header are not tied to one function
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: both stakes selectors read `selectCurrentNodePlace`.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2413 -->
### [x] [tests] `RouteSelect.tsx:217`: The route select subtitle has no test; dropping it would pass every test (PR #2063 review, 2026-12-20)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2063 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2063#issuecomment-7873104308). `axiomancer-mobile/components/hazard/RouteSelect.tsx:217`: [tests] The route select subtitle has no test; dropping it would pass every test
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the subtitle is asserted, and its absence.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2421 -->
### [x] [tests] `tooltip.engine.test.ts:38`: Acceptance A5 (no tooltip says hp) asserts only 3 of the changed strings and has no sweep of… (PR #2063 review, 2026-12-20)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2063 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2063#issuecomment-7873104308). `axiomancer-mobile/state/presenters/__tests__/tooltip.engine.test.ts:38`: [tests] Acceptance A5 (no tooltip says hp) asserts only 3 of the changed strings and has no sweep of tooltip content
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: a sweep over every static, effect, card and hazard-keyword tooltip finds no hp.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2437 -->
### [x] [finding] `pr-unstick.mjs:81`: `check-runs?filter=all` keeps old failed attempts; `checksGreen` forgives only a replaced… (PR #2048 review, 2026-12-19)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2048 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2048#issuecomment-7872235141). `scripts/pr-unstick.mjs:81`: [a1:logic][a1:seams][control] `check-runs?filter=all` keeps old failed attempts; `checksGreen` forgives only a replaced `cancelled` run, so a failure re-run green on the same head never unsticks (use `filter=latest`)
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: a red run is forgiven once a newer run of its name succeeded.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2445 -->
### [x] [finding] `pr-unstick.mjs:81`: check-runs is read with `filter=all`, but `checksGreen` forgives only a `cancelled` run replaced by… (PR #2048 review, 2026-12-19)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2048 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2048#issuecomment-7860948403). `scripts/pr-unstick.mjs:81`: [a1:logic][a1:seams] check-runs is read with `filter=all`, but `checksGreen` forgives only a `cancelled` run replaced by a later success. A `failure` or `timed_out` run re-run green on the same head (pr-autofix's own `rerun` job does this after a Retro fix) stays in the list, so the result is `keep` and the label never clears. Use `filter=latest` (as `pr-merge.mjs:438` does) or extend the replaced-by-later-success rule to every red conclusion.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed with the row above it: the replaced-by-later-success rule covers every red conclusion.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2453 -->
### [x] [finding] `pr-autofix.yml:225`: The comment at line 188 says the dispatched pr-review "reuses the head's pass by digest", but… (PR #2048 review, 2026-12-19)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2048 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2048#issuecomment-7860948403). `.github/workflows/pr-autofix.yml:225`: [a1:logic] The comment at line 188 says the dispatched pr-review "reuses the head's pass by digest", but `reviewWanted` returns `go: true` for a dispatch before the head and digest reuse checks and before the pass cap, so every unstick starts a fresh full review and the merge job needs a new verdict on that head. Behaviour runs as written; the stated contract and the cost differ.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the comment says a dispatch runs a full review.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2461 -->
### [x] [tests] `loop-pr.test.mjs:107`: The unstick job is pinned only by regex over the job text. (PR #2048 review, 2026-12-19)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2048 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2048#issuecomment-7860948403). `scripts/loop-pr.test.mjs:107`: [tests] The unstick job is pinned only by regex over the job text. Nothing checks the `case`/`read -r _ pr sha` handoff or the order remove-label, comment, dispatch, so a reordered or broken step still passes.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the test pins the early exit, the handoff and the order label, comment, dispatch.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2469 -->
### [x] [debt] `pr-autofix.yml:197`: The `unstick` job's permissions omit `checks: read`, which the check-runs read needs… (PR #2048 review, 2026-12-19)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2048 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2048#issuecomment-7860948403). `.github/workflows/pr-autofix.yml:197`: [a1:seams] The `unstick` job's permissions omit `checks: read`, which the check-runs read needs; `pr-review.yml:323` declares it for the same call. It may work on a public repo, but nothing pins it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the job declares `checks: read`, and a test pins it.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2477 -->
### [x] [process] `131-sb1-set-bonuses.md:90`: Open chunk's verify gate still runs `node scripts/check-deadlines.mjs`, which this PR deletes… (PR #2056 review, 2026-12-19)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2056 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2056#issuecomment-7870990578). `plan/131-sb1-set-bonuses.md:90`: [control] Open chunk's verify gate still runs `node scripts/check-deadlines.mjs`, which this PR deletes (MODULE_NOT_FOUND for the builder).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: no longer applies: spec 131 has retired with its verify gate.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2485 -->
### [x] [process] `119-bv1-ballot-verdicts.md:96`: Chunk 119.3's verify gate still lists the deleted `node scripts/check-deadlines.mjs`. (PR #2056 review, 2026-12-19)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2056 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2056#issuecomment-7870990578). `plan/119-bv1-ballot-verdicts.md:96`: [control] Chunk 119.3's verify gate still lists the deleted `node scripts/check-deadlines.mjs`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: `plan/pending/audit-stale-paths.md` takes the deleted script out of the gate at settle.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2501 -->
### [x] [finding] `check-gate-latch.mjs:15`: LATCH is any `useRef` in the file and NAV matches only the literal `router.push(` or… (PR #2010 review, 2026-12-18)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2010 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2010#issuecomment-7845430858). `scripts/check-gate-latch.mjs:15`: [a2:logic][control] LATCH is any `useRef` in the file and NAV matches only the literal `router.push(` or `router.replace(`. A gate with an unrelated ref still pushing from a `[x, router]` effect passes, and `routerRef.current.push(`, a destructured `push` or `router?.push(` drop a gate out of the lint. The footgun line claims more than the lint checks.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: a latch is a ref read in an `if` and set, and `routerRef.current.push`, `router?.push` and a destructured `push` count as pushes.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2509 -->
### [x] [debt] `check-gate-latch.mjs:32`: The guard reads `axiomancer-mobile/components` but runs only in root `npm test`, whose… (PR #2010 review, 2026-12-18)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2010 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2010#issuecomment-7845430858). `scripts/check-gate-latch.mjs:32`: [a2:seams] The guard reads `axiomancer-mobile/components` but runs only in root `npm test`, whose `verify-root` lane excludes `axiomancer-mobile/**`. A mobile-only PR adding an unlatched `*Gate.tsx` skips it. `check-walk-testids.mjs` gets its own step in `verify-mobile.yml:134` for this reason.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: `verify-mobile.yml` runs the guard beside the walk-testid one.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2517 -->
### [x] [tests] `CacheGate.test.tsx:35`: CacheGate's router mock is stable, so the fresh-router case the latch fixes is never exercised and… (PR #2010 review, 2026-12-18)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2010 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2010#issuecomment-7845430858). `axiomancer-mobile/components/__tests__/CacheGate.test.tsx:35`: [tests] CacheGate's router mock is stable, so the fresh-router case the latch fixes is never exercised and this suite passes without the change.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: `gate-latch.test.tsx` drives the cache gate with a fresh router each render, and its re-arm.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2525 -->
### [x] [tests] `BlacksmithGate.tsx:1`: The new latch has no gate test in the diff or the tree. (PR #2010 review, 2026-12-18)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2010 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2010#issuecomment-7845430858). `axiomancer-mobile/components/BlacksmithGate.tsx:1`: [tests] The new latch has no gate test in the diff or the tree.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: `gate-latch.test.tsx` covers the blacksmith gate.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2533 -->
### [x] [tests] `ItemRewardGate.tsx:1`: The new latch has no gate test in the diff or the tree. (PR #2010 review, 2026-12-18)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2010 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2010#issuecomment-7845430858). `axiomancer-mobile/components/item-reward/ItemRewardGate.tsx:1`: [tests] The new latch has no gate test in the diff or the tree.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: `gate-latch.test.tsx` covers the item-reward gate.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2541 -->
### [x] [tests] `RestGate.test.tsx:119`: The fresh-router test covers one of four gates, and no test covers the re-arm path (slice empties… (PR #2010 review, 2026-12-18)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2010 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2010#issuecomment-7845430858). `axiomancer-mobile/components/__tests__/RestGate.test.tsx:119`: [tests][control] The fresh-router test covers one of four gates, and no test covers the re-arm path (slice empties, refills, pushes again).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: `gate-latch.test.tsx` covers all four session gates and the re-arm path.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2549 -->
### [x] [finding] `review-fix.md:76`: The text says the retro report reads the `NEEDS_T:` line from the PR's commits. (PR #2033 review, 2026-12-18)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2033 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2033#issuecomment-7830544951). `skills/review-fix.md:76`: The text says the retro report reads the `NEEDS_T:` line from the PR's commits. `scripts/plan/retro-report.mjs` reads only commit subjects and the PR body `Retro:` line, so nothing consumes the line.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: already fixed on main: `needsTLines` reads the line from each PR's commit messages.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2557 -->
### [x] [finding] `retro-text.test.mjs:117`: The assertion was loosened and now passes on the merge base (`could-not-fail`). (PR #2033 review, 2026-12-18)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2033 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2033#issuecomment-7830544951). `scripts/retro-text.test.mjs:117`: The assertion was loosened and now passes on the merge base (`could-not-fail`). It does not add the "commit body" check the PR body claims. `loop-pr.test.mjs` does pin the real wording.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: no change needed: `loop-pr.test.mjs` pins the real wording.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2565 -->
### [x] [finding] `check-plan-queues.mjs:197`: A finished-row heading dated after today or not a real calendar date passes `FINISHED_HEAD` and is… (PR #2035 review, 2026-12-18)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2035 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2035#issuecomment-7832749607). `scripts/check-plan-queues.mjs:197`: [a1:logic][a1:seams][control] A finished-row heading dated after today or not a real calendar date passes `FINISHED_HEAD` and is skipped by `undatedFinished`, but `blockDate` returns null for it, so the prune never moves it and nothing reports it. Hand-edited headings only.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: a finished heading with a future or impossible date is a finding.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2597 -->
### [x] [tests] `PR body:A5`: The ticked "CANDIDATES.md under 1700 lines" line names `scripts/check-plan-queues.test.mjs`, but no… (PR #2027 review, 2026-12-17)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2027 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2027#issuecomment-7823104965). `PR body:A5`: [tests] The ticked "CANDIDATES.md under 1700 lines" line names `scripts/check-plan-queues.test.mjs`, but no test asserts the live file's line count; the 1900 budget is only checked as a constant in `scripts/plan-prune.test.mjs:141`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: not actionable: a merged PR's body cannot change; the live budget is `BUDGETS`, which `check-plan-queues` holds.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2605 -->
### [x] [tests] `PR body:A4`: The ticked line "eleven rows are Promoted bullets naming their chunk; three pairs folded" cites… (PR #2027 review, 2026-12-17)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2027 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2027#issuecomment-7823104965). `PR body:A4`: [tests] The ticked line "eleven rows are Promoted bullets naming their chunk; three pairs folded" cites `node scripts/check-plan-queues.mjs`, which checks structure only; nothing checks the promotions or the folds.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: not actionable: a merged PR's body cannot change; the promotions were one-time edits.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2629 -->
### [x] [debt] `telemetry.mjs:238`: `writeState` is a non-atomic `writeFileSync` on one file now shared by every session, and… (PR #2023 review, 2026-12-17)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2023 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2023#issuecomment-7822773155). `.claude/hooks/telemetry.mjs:238`: [a1:seams][a1:logic] `writeState` is a non-atomic `writeFileSync` on one file now shared by every session, and `saveSession` writes back a whole-file read taken earlier; a concurrent hook that reads a truncated file gets an empty state and its next save wipes the other sessions' entries. Write a temp file and rename it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the state is written to a temp file and renamed.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2637 -->
### [x] [finding] `consolidate.md:45`: The text says the prune moves `## Done` rows of CRITIQUE.md and that a ticked row moves "under… (PR #2024 review, 2026-12-17)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2024 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2024#issuecomment-7822756174). `skills/consolidate.md:45`: The text says the prune moves `## Done` rows of CRITIQUE.md and that a ticked row moves "under whatever heading it sits"; `scripts/plan-prune.mjs` moves only CRITIQUE pass banners (`pickCritique`) and ticked rows of AUDIT.md only (`pickAudit`). The 9 ticked CRITIQUE Done rows never move (dry run: 0 rows), and the old delete-by-hand step is gone.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the text says what the prune moves and what `state.mjs compact` drops.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2645 -->
### [x] [finding] `loop-land.mjs:162`: `^\s*Co-Authored-By:` no longer flags a trailer behind a list or quote marker (`- `, `> `), which… (PR #2018 review, 2026-12-17)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2018 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2018#issuecomment-7822622040). `scripts/loop-land.mjs:162`: [a1:logic][a1:seams] `^\s*Co-Authored-By:` no longer flags a trailer behind a list or quote marker (`- `, `> `), which the old unanchored test caught; the "Generated with" pattern allows such prefixes, so the two are inconsistent.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: a trailer behind a list or quote marker is flagged.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2653 -->
### [x] [tests] `loop-pr.test.mjs:1732`: No assertion pins the emoji-led harness footer returning "Generated with" footer; dropping the… (PR #2018 review, 2026-12-17)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2018 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2018#issuecomment-7822622040). `scripts/loop-pr.test.mjs:1732`: [tests] No assertion pins the emoji-led harness footer returning "Generated with" footer; dropping the `^[^\w\n]*` prefix would still pass (the emoji check returns `emoji`).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the emoji-led footer has its own assertion.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2661 -->
### [x] [finding] `loop-land.mjs:187`: The REST fallback runs on any `gh pr create` failure, not only a GraphQL 403, so a non-GraphQL… (PR #1989 review, 2026-12-17)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1989 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1989#issuecomment-7822366869). `scripts/loop-land.mjs:187`: [a1:logic][a1:seams][control] The REST fallback runs on any `gh pr create` failure, not only a GraphQL 403, so a non-GraphQL failure can open a duplicate or 422. If the second labels call throws, the PR exists unlabelled and a rerun never labels or claims it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the fallback first looks for a PR the porcelain already opened, and refused labels are reported while the PR keeps its number.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2669 -->
### [x] [finding] `loop-land.mjs:175`: The REST PR lookup reads only the first 100 open PRs; with more open, the branch's PR is missed and… (PR #1989 review, 2026-12-17)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1989 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1989#issuecomment-7822366869). `scripts/loop-land.mjs:175`: [a1:logic][control] The REST PR lookup reads only the first 100 open PRs; with more open, the branch's PR is missed and a second one is attempted.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the REST lookup asks for the branch's own head, so the page size no longer matters.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2685 -->
### [x] [tests] `loop-pr.test.mjs:1742`: The "printed no PR URL" rethrow and the porcelain-success path through `createPr` are not asserted… (PR #1989 review, 2026-12-17)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1989 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1989#issuecomment-7822366869). `scripts/loop-pr.test.mjs:1742`: [tests] The "printed no PR URL" rethrow and the porcelain-success path through `createPr` are not asserted, nor is the REST POST payload.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the missing-URL throw, the porcelain answer and the POST payload are asserted.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2701 -->
### [x] [tests] `check-e2e-script-paths.test.mjs:13`: The pass case uses `plan-check.mjs` and `nope.mjs`, neither of which matches the `-e2e.mjs` regex… (PR #2000 review, 2026-12-17)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2000 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2000#issuecomment-7813229483). `scripts/check-e2e-script-paths.test.mjs:13`: [tests] The pass case uses `plan-check.mjs` and `nope.mjs`, neither of which matches the `-e2e.mjs` regex, so `!rootHas` and `appHas` are never exercised; dropping either would still pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: both cases now name `-e2e.mjs` files.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2709 -->
### [x] [tests] `check-e2e-script-paths.test.mjs:22`: `run()` and `markdown()` are only tested on the clean real tree; an empty walk or an over-wide SKIP… (PR #2000 review, 2026-12-17)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2000 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2000#issuecomment-7813229483). `scripts/check-e2e-script-paths.test.mjs:22`: [tests] `run()` and `markdown()` are only tested on the clean real tree; an empty walk or an over-wide SKIP would still return `[]` and pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: a scratch tree covers the walk, the line number and the skipped folders.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2725 -->
### [x] [finding] `check-msys-rev-path.mjs:10`: `REV_PATH` misses `HEAD~1:`, `HEAD^:`, `HEAD@{1}:`, quoted refs and `git -C dir show ref:path`… (PR #1987 review, 2026-12-17)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1987 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1987#issuecomment-7800190469). `scripts/check-msys-rev-path.mjs:10`: [a1:logic][a1:seams] `REV_PATH` misses `HEAD~1:`, `HEAD^:`, `HEAD@{1}:`, quoted refs and `git -C dir show ref:path`; green today, misses future writes.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the pattern reads `~1`, `^`, `@{1}`, quoted refs and `git -C`.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2733 -->
### [x] [tests] `check-msys-rev-path.test.mjs:8`: No test pins the `git -C`, `--stat`, `~`/`^` or quoted-ref forms, which the guard misses or only… (PR #1987 review, 2026-12-17)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1987 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1987#issuecomment-7800190469). `scripts/check-msys-rev-path.test.mjs:8`: [tests] No test pins the `git -C`, `--stat`, `~`/`^` or quoted-ref forms, which the guard misses or only passes by accident.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: each form has a case.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2741 -->
### [x] [tests] `check-msys-rev-path.test.mjs:21`: Fence-state toggling is not pinned (no `~~~` or nested-fence case). (PR #1987 review, 2026-12-17)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1987 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1987#issuecomment-7800190469). `scripts/check-msys-rev-path.test.mjs:21`: [tests] Fence-state toggling is not pinned (no `~~~` or nested-fence case).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: a fence closes only on its own marker, with `~~~` and nested cases.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2757 -->
### [x] [finding] `check-checks-registered.mjs:16`: `MARK` matches any `verify-gate` text within 8 lines, so the `# exits 1 on a body the verify-gate… (PR #1985 review, 2026-12-17)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1985 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1985#issuecomment-7795254600). `scripts/check-checks-registered.mjs:16`: [a1:logic] `MARK` matches any `verify-gate` text within 8 lines, so the `# exits 1 on a body the verify-gate would fail` comment near `skills/iterate.lanes.md:528` and `skills/march.lanes.md:254` satisfies it. The two unguarded `--required --watch` lines pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: only the wait itself or the lesson name counts, and the three snippets it had passed now wait for `verify-gate`.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2765 -->
### [x] [process] `review-fix.md:64`: A fix round may rewrite the body's `Retro:` token but touches no `plan/` file; from 2026-12-17… (PR #1962 review, 2026-12-16)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1962 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1962#issuecomment-7760420229). `skills/review-fix.md:64`: [control] A fix round may rewrite the body's `Retro:` token but touches no `plan/` file; from 2026-12-17 `pr-retro.mjs` fails a `footgun` body with no pending file in the PR, so a review-fix cannot file a trap and the skill does not say which token to write.
- evidence (`/oversight`, 2026-12-23): 7 PRs since 2026-12-17 said `Retro: clean` and then had a fix round: #1989, #1990, #2032, #2077, #2080, #2129, #2130.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: already fixed on main: the skill names the two cases and says never to write `footgun`.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2782 -->
### [x] [debt] `DebugTriggerEncounter.tsx:81`: The seeded debug village event (typed `unknown`, unchanged by this PR so no inline comment) has no… (PR #1925 review, 2026-12-16)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1925 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1925#issuecomment-7705571567). `axiomancer-mobile/components/DebugTriggerEncounter.tsx:81`: [a3:seams][control] The seeded debug village event (typed `unknown`, unchanged by this PR so no inline comment) has no `description`; `selectVillageVM` now sets `hostLine`/`body` straight from `event.description`, so the DEBUG VILLAGE button shows an undefined host line at `app/village/index.tsx:112`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the seeded village has a description; `DebugTriggerEncounter.test.tsx` pins its host line.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2822 -->
### [x] [finding] `retro-report.mjs:59`: countPrRetros matches only a bare `^Retro:`; the gate's retroLine (scripts/pr-retro.mjs:30) also… (PR #1954 review, 2026-12-15)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1954 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1954#issuecomment-7745934722). `scripts/plan/retro-report.mjs:59`: [a1:logic][a1:seams] countPrRetros matches only a bare `^Retro:`; the gate's retroLine (scripts/pr-retro.mjs:30) also accepts bullets, bold, any case, so such PRs are counted as none
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: already fixed on main: `countPrRetros` uses the gate's own `retroLine`.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2838 -->
### [x] [tests] `retro-report.mjs:88`: fetchPrs (gh call, parse, null fallback) is untested and no verify-* workflow covers scripts/ (PR #1954 review, 2026-12-15)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1954 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1954#issuecomment-7745934722). `scripts/plan/retro-report.mjs:88`: [tests] fetchPrs (gh call, parse, null fallback) is untested and no verify-* workflow covers scripts/
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: already fixed on main: `fetchPrs` is tested on a stubbed `gh`, and `verify-root` owns `scripts/**`.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2846 -->
### [x] [tests] `foes.entry.screen.test.tsx:106`: `swipeEntryStep` has no direct test and the screen test never drags vertically or diagonally… (PR #1911 review, 2026-12-09)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1911 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1911#issuecomment-7559684468). `axiomancer-mobile/app/__tests__/foes.entry.screen.test.tsx:106`: [tests] `swipeEntryStep` has no direct test and the screen test never drags vertically or diagonally; removing the `dx < dy*SWIPE_DOMINANCE` guard passes every test, though that guard keeps a vertical scroll from stepping the entry.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: `swipeEntryStep` has direct cases for short, vertical and diagonal drags.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2854 -->
### [x] [process] `ballot-kit.js:190`: likedAndReasons reads every `Word: ...` line including the sheet's `general: <text>` line; only… (PR #1916 review, 2026-12-09)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1916 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1916#issuecomment-7558199965). `plan/ballots/ballot-kit.js:190`: [control] likedAndReasons reads every `Word: ...` line including the sheet's `general: <text>` line; only `note:` is guarded, so a general note containing ` | liked: P-01a` or ` | reason: x` makes rowToDraft tick a phantom liked card or write a reason keyed `general`. Accept only slot-id lines.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the parse stops at the sheet's `general:` note, with a case for a note that spans lines.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2862 -->
### [x] [process] `ballot-kit.js:493`: `rowToDraft` carries no liked or reasons and the payload sends none, so applying a newer online row… (PR #1914 review, 2026-12-09)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1914 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1914#issuecomment-7557336837). `plan/ballots/ballot-kit.js:493`: [control] `rowToDraft` carries no liked or reasons and the payload sends none, so applying a newer online row leaves `.like` ticks and reasons as they were. A card can end up with both keep and liked ticked, and a device with no local draft loses them.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: already fixed on main: `rowToDraft` carries the liked ids and the reasons, and a kept card is never also liked.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2878 -->
### [x] [tests] `bestiary.test.ts:24`: `locked`, region `story`/`mercyStory` and cross-region `Bestiary` totals (the API 204.4 and 204.5… (PR #1907 review, 2026-12-09)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1907 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1907#issuecomment-7552561059). `axiomancer-mechanics/src/Game/bestiary.test.ts:24`: [tests] `locked`, region `story`/`mercyStory` and cross-region `Bestiary` totals (the API 204.4 and 204.5 read) are not asserted beyond region 0 with `locked: false`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: `locked`, both stories and the totals across regions are asserted.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=2886 -->
### [x] [tests] `foes-ledger.engine.test.ts:60`: No test starts a new run or round-trips a save to show `codex.foes` survives; only `seedFoesLedger`… (PR #1907 review, 2026-12-09)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1907 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1907#issuecomment-7552561059). `axiomancer-mechanics/src/Game/e2e/foes-ledger.engine.test.ts:60`: [tests] No test starts a new run or round-trips a save to show `codex.foes` survives; only `seedFoesLedger` is tested, not the three load paths that call it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-24: fixed: the counts survive a new run with and without the character, and a save round trip.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=3028 -->
### [x] [finding] `pr-unstick.mjs`: an orphaned `in_progress` check blocks clearing `loop:pr-stuck` for good (PR #2114, 2026-12-23)
- category: finding
- impact: 5
- ease: 6
- detail: `scripts/pr-unstick.mjs` `checksGreen` reads check runs with `filter=all` and keeps the label while any run is not `completed`, though a newer run of the same name succeeded. On #2114 head `dc027523b`, Cloudflare Pages check run 158155499558 stayed `in_progress` while 158155722979 (same name) concluded `success`. Related to the two open `pr-unstick.mjs:81` rows from the #2048 review (red re-runs); this one is an unfinished run.
- next: treat an unfinished run as replaced when a newer run of the same name succeeded, as `checksGreen` already does for cancelled ones. A review-pipeline change: T's to merge.
- closed 2026-12-24: fixed: an unfinished run is replaced by a newer success of its name.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=3052 -->
### [x] [docs] The win-rate report does not say its foes have half the VITAE they have in play (session 004320ff, 2026-12-24)
- category: docs
- impact: 4
- ease: 7
- detail: `combat.measured-truth.ts` fights at the authored VITAE, while the app multiplies it by `LIVE_ENCOUNTER_ENEMY_HP_MULTIPLIER` (2), or 1.5 up to level 3. `docs/reports/measured/latest.md` says neither, so its win rates read as what a player meets.
- next: one line in `renderLatest` (`scripts/measured-compare.mjs`) that says so. Measuring at the app's VITAE as well is T's call.
- closed 2026-12-24: fixed: `renderLatest` says it, and a test pins the line; the next measured run prints it.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=3068 -->
### [x] [finding] `landExtraDeal`: WARD can soak VULNERABLE's extra on the Cradle Hammer's second landing (session 004320ff, 2026-12-24)
- category: finding
- impact: 3
- ease: 6
- detail: `ironSecondLanding` (`Combat/iron/play-rules.ts`) passes the capped `sent` with the uncapped `own.preVuln`, and WARD soaks up to the smaller. With a 20 DEAL, VULNERABLE 50% and a cap of 20, WARD may take all 20, though VULNERABLE's part of a hit is meant to pass it. Found by reading, not reproduced in a fight.
- next: write the failing test, then scale `preVuln` by what the cap left of the hit.
- closed 2026-12-24: fixed: the part WARD can soak shrinks with the cap; `iron-plays.engine.test.ts` failed on the old code (the second landing was soaked whole).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=3083 -->
### [x] [debt] `plan/README.md` points at `plan/deadlines.md`, which does not exist (session ccfe163b, 2026-12-24)
- category: debt
- impact: 2
- ease: 8
- detail: the lanes section says a deadline's date is kept in `plan/deadlines.md`, and the Layout tree lists the file, but there is no such file on main. Found while plotting specs 329 to 335; not a blocker for them.
- next: either add the file with its header, or take the two mentions out of `plan/README.md` (through a pending file).
- closed 2026-12-24: fixed: `plan/pending/audit-stale-paths.md` takes both mentions out at settle.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-24 line=3112 -->
### [x] [docs] Three texts that the Chapter 1 pilot's merges made stale (session ccfe163b, 2026-12-24)
- category: docs
- impact: 2
- ease: 9
- next: correct them. (1) `axiomancer-mobile/docs/save-slots-and-settings.md` still lists the STORY MODE row that 331.1 removed. (2) `plan/333-sn1-fights-make-sound.md` and the `plan/CANDIDATES.md` row "Sound: combat and hazards have no music" say there is no new music, but #2254 gave fights and hazards a track at T's word. (3) `docs/reports/hazard-puzzle-curve.md` calls the chapel's puzzle "a placeholder until T picks its puzzle"; T ruled to keep the stand-in (the sentence comes from the generator in `breakwater-puzzles.ts`).
- closed 2026-12-24: fixed: the settings page, the sound candidate and the chapel sentence are current; spec 333 has since retired.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/notes.md section=- date=- line=1 -->
- The panel is `SatchelPanel.tsx` over `selectSatchelPanel`; the window's preview is `selectSatchelPreview`, a `{ player, row }` handed to `selectSatchelWindow`.
- With a relic place free, a relic fills it and nothing comes off, even with a full pane picked.
- The button says Wear, Equip, Unequip or Drink; "In place of" names the piece it replaces.
- A worn piece cannot be discarded until it comes off.
- A set the swap would stop counting keeps its line at "0 of 5" in the preview.
- Gear, Phials and Sealed are hidden while a weapon, armor or relic is open; the previewed pane cannot be dragged.
- Below 780 points tall the panel closes up, so the swap shows without a scroll.
- Discard takes one tap, as the picture shows it; T is asked on the PR.
- The next tier of a set ("At 3: ...") is no longer said in the satchel; T is asked on the PR.
- For 336.6: `ItemModal`, `EquipmentDetailModal` and the presenter's `expandedItemId` are unused now; keep `phialLines` and `selectEquipmentDetailViewModel`.

Defaults taken: black means max channel 30 or less; edge softened with a Gaussian of sigma 0.8 on the alpha; WebP q80 with lossless alpha; the shadow hides in the card moment's whole picture. The `cache` visual baseline is re-stamped by CI.

- State fixtures gained `character`, `player.gear` and `player.worn`; `satchel-run-start` and `satchel-full` use them.
- The old dock, its slots, the slot banner, both pop-ups, `ItemCard` and `rarityAffordance` are deleted; `ItemCard.tsx` holds only `ItemGlyph`.
- The inventory view model no longer carries the dock or the row fields `equipped`, `wornLabel`, `replacePreview` and `equipDelta`; ask `selectSatchelWindow` or `player.equipment` what is worn.
- `LOOKS['B-04']` is `normal` with no pieces; B-05 stays vellum, because the Foes region tabs draw its piece.
- `selectItemModalViewModel` is now read only by tests; its suite is the broad cover for `phialLines`.
- A comment in `lane-set.copy.ts` still names the dock: that path is game writing, so it was left alone.

- Defaults taken: losses are capped at the VITAE left; a foe hit fully stopped by GUARD or BARRIER is a loss of 0 with its blocked amount; the barrels export CombatTurnRecord and CombatTurnLoss for 337.5.
- Seen outside scope: playCombatCard does not end the fight when the player's own card takes their last VITAE; a lethal foe hit logs its full swing, not the VITAE taken.

- Defaults taken: a tab with nothing in it (Gear all worn while phials are held) also says "nothing here fits."; the asking words are set smaller (13 pt) so Wear does not move.

Defaults taken: open questions 1 and 2 accepted (a far quiet walk goes on one tap; visited places only). `walkTo` also refuses an unvisited target even when a route exists. A6 is only weakly testable on the Breakwater: every place that acts again is a dead end, so no route crosses one. A visited place with no route keeps "walked already" until 338.2.

Built inline by the lead. Defaults taken: "a fight or an owed screen is open" is read from `pendingArrival`, so a hold ends when the place is settled, answered or left. The saved state has no new field and `GAME_STATE_VERSION` did not move. The minigame seed fallback draws from the run's random state, not the clock, or a reload could not deal the same chest, hazard or rest. An open chest, hazard or rest still answers its arrival when it opens; 339.3 keeps it owed. `sim/run-breaks` moved from seed 2 to 3: the new stream loses that seed's run before the river bridge.

Defaults taken: open question 1 accepted (a row waiting on a person gets a dated note and is skipped 30 days). The real sweep (A7) ran in this PR on six mobile rows: two fixed, four noted. Row paths come from the title and body, so a row that names a pipeline file in its detail is held even when its fix is elsewhere.

Built inline by the lead. Defaults taken: a chest, a hazard or a rest counts for a `reach` quest when it is finished, not when it opens. Counting at the opening would count it again on every reload, and a marker for it would be a new save field. No live quest names such a place (both `reach` steps name other kinds). The chest's TAKE pays, spends and saves; MOVE ON only closes. A puzzle hazard is spent when CONFIRM settles it, so closing on its result does not open it again. A fatal crossing still opens its node again, as the death rule says. The dev skip spends the place with nothing paid, as before. The engine-only path (`resolveMapEvent` alone, the CLI) still spends these places as it resolves them. No new save field and `GAME_STATE_VERSION` did not move: an older save taken between the move and the screen still opens it.

<!-- plan-prune end -->

<!-- plan-prune begin file=plan/AUDIT.md section=- date=2026-12-25 line=64 -->
### [x] [MED] The draft screen's lane line has no test from the store to the screen (review of #2122, 320.2)
- category: review-finding
- impact: 4
- ease: 7
- next: `axiomancer-mobile/state/presenters/__tests__/lane-set.engine.test.tsx:155` gives `laneLine` straight to `CombatRewardsOverlay`, and the store test checks `combatReward.laneLine` on its own. Nothing tests the step between them: `CombatEncounterPanel` reads `combatReward.laneLine` and passes it to `VictoryScreen`, which forwards it to the overlay. Add a render test that runs that whole path.
- closed 2026-12-25: fixed: Render test from the store combatReward.laneLine through the panel to the victory screen offer.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1303 -->
### [x] [tests] `hazard-puzzle-node.screen.test.tsx:118`: A18 names the three new lines, but only line 1's text is asserted; lines 2 and 3 are checked only… (PR #2404 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2404 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2404#issuecomment-8098800207). `axiomancer-mobile/state/e2e/hazard-puzzle-node.screen.test.tsx:118`: [tests] A18 names the three new lines, but only line 1's text is asserted; lines 2 and 3 are checked only by pre-existing testIDs, so rewording them would pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: the three lines' own words are asserted.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1311 -->
### [x] [tests] `hazard-puzzle-node.screen.test.tsx:120`: The unlock line now lives on the card, but no test with real store state sees it there (the card… (PR #2404 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2404 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2404#issuecomment-8098800207). `axiomancer-mobile/state/e2e/hazard-puzzle-node.screen.test.tsx:120`: [tests] The unlock line now lives on the card, but no test with real store state sees it there (the card test hand-builds it, the engine test has no `storyLine`/`unlockLine` case); a presenter that dropped `play.unlocks` would pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: the card is mounted from the store with and without an unlock.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1319 -->
### [x] [finding] `hazardBoardFit.ts:57`: ABOVE_PLAY (311) is an estimate below what the siblings render (tray about 97 not 86, meters and… (PR #2414 review, 2026-12-26)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2414 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2414#issuecomment-8098469001). `axiomancer-mobile/components/hazard/hazardBoardFit.ts:57`: [a1:logic][a1:seams][control] ABOVE_PLAY (311) is an estimate below what the siblings render (tray about 97 not 86, meters and ladder 95 to 135) and omits host chrome (node line in app/hazard/index.tsx, puzzle strip in HazardPuzzleDemo.tsx), so at 360x740 with 4 staged the strip is fitted too tall and the play area minHeight still pushes the dock and CONFIRM disc down.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: the estimate is gone with its file. The play area is as tall as what stands in it and never shrinks, and the story strip takes what is left, so the host's own chrome counts too.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1327 -->
### [x] [tests] `hazardBoardFit.test.ts:28`: The A21 proof checks a model built from the same constants it asserts on; the disc sits far below… (PR #2414 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2414 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2414#issuecomment-8098469001). `axiomancer-mobile/components/hazard/__tests__/hazardBoardFit.test.ts:28`: [tests][control] The A21 proof checks a model built from the same constants it asserts on; the disc sits far below the APPLY rects so no-intersect cannot fail, and nothing ties the model to the real styles or to HazardBoard's wiring.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: the model and its test are gone. `scripts/hazard-e2e.mjs` stages four cards and reads the real boxes at 360 by 740, 390 by 844 and 360 by 692, and presses the middle of each APPLY.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1335 -->
### [x] [tests] `PR body:Acceptance`: The [x] A21 line names only hazardBoardFit.test.ts; reverting the HazardBoard.tsx wiring… (PR #2414 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2414 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2414#issuecomment-8098469001). `PR body:Acceptance`: [tests] The [x] A21 line names only hazardBoardFit.test.ts; reverting the HazardBoard.tsx wiring (sceneHeight, minHeight, numberOfLines) leaves every test green, and the body admits no device or screenshot check.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: `HazardBoard.test.tsx` goes red when the board's own layout is reverted, and the browser journey measures it.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1343 -->
### [x] [tests] `hazard-puzzle-node.screen.test.tsx:218`: The reduced-motion case claims he stands at the end with the sign, but only checks the panel is… (PR #2403 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2403 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2403#issuecomment-8097394587). `axiomancer-mobile/state/e2e/hazard-puzzle-node.screen.test.tsx:218`: [tests] The reduced-motion case claims he stands at the end with the sign, but only checks the panel is absent after 1 ms and present after ROAD_STAND_MS; it never reads the `hazard-road-short-*` sign or the figure position.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: the reduced-motion case reads the sign and where he stands.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1351 -->
### [x] [finding] `hand.geometry.ts:115`: `roadShown` is floored at `ROAD_SHOWN * s`, which scales with width only. (PR #2398 review, 2026-12-26)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2398 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2398#issuecomment-8095405813). `axiomancer-mobile/components/hazard/hand/hand.geometry.ts:115`: [a1:logic][control] `roadShown` is floored at `ROAD_SHOWN * s`, which scales with width only. In a short, wide window (1280x720, 1280x800) the post and card area collapses: 4-row written hazards scroll, and stacked dice get a `dieSize` near 2pt. Below that the post height goes negative. The old `handFit` cut the road to fit the cards. The geometry test and `HAND_VIEWPORTS` only render phone sizes plus 1280x800, and the test exempts `width < 520`. At 375x667 written hazards also scroll about 12px; the test skips that size as `small`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: a wide window is drawn no wider than its height allows, the road gives way to four cards to a side, and two always show; tested at 375x667, 320x568, 1280x720 and down to 1280x360.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1359 -->
### [x] [tests] `hazard-hand.engine.test.ts:270`: 'past eight cards a side is full at half of them' passes on the merge base. (PR #2398 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2398 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2398#issuecomment-8095405813). `axiomancer-mobile/state/presenters/__tests__/hazard-hand.engine.test.ts:270`: [tests] 'past eight cards a side is full at half of them' passes on the merge base. It uses all-red `haul` cards, which the old fixed `COLUMN_FULL=4` rule also alternates to the same counts. Reverting `most = max(4, ceil(n/2))` would not fail it. Use mixed kinds so one side reaches 4 while the other is shorter.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: a mixed ten-card hand, which the old fixed four would split otherwise.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1442 -->
### [x] [tests] `pr-resolve.test.mjs:947`: The scan test stubs `headAge` as a constant, so the real `git log %ct` minutes conversion and the… (PR #2407 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2407 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2407#issuecomment-8089580479). `scripts/pr-resolve.test.mjs:947`: [tests] The scan test stubs `headAge` as a constant, so the real `git log %ct` minutes conversion and the new `baseRefName` query field are never exercised.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: `minutesSince` and `RESOLVE_PR_FIELDS` are exported from `pr-resolve.mjs` and tested (the %ct minutes conversion, a real git commit time, the `baseRefName` query field).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1450 -->
### [x] [tests] `loop-pr.test.mjs:395`: The stand-in `gh` test covers only the "unstable" refusal; the `is in clean status` branch and a… (PR #2407 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2407 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2407#issuecomment-8089580479). `scripts/loop-pr.test.mjs:395`: [tests] The stand-in `gh` test covers only the "unstable" refusal; the `is in clean status` branch and a failing plain retry are untested.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: the stand-in `gh` test now drives the `is in clean status` refusal and a failing plain retry (the step exits 1).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1458 -->
### [x] [finding] `combat-playtest.mjs:138`: The built-deck caveat is printed only on the sheet; `renderReport` (line 176) never reads `built`… (PR #2408 review, 2026-12-26)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2408 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2408#issuecomment-8092638006). `scripts/combat-playtest.mjs:138`: [a2:logic][a2:seams] The built-deck caveat is printed only on the sheet; `renderReport` (line 176) never reads `built`, so the committed report shows T's verdict on the Saint row beside the opening-deck new-run number with no note.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: `renderReport` prints the built-deck lines under the chapter line, tested with and without a built row.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1474 -->
### [x] [tests] `hazard-hand.engine.test.ts:189`: A6 branches on `preview.locks`, which the source defines as `effects.length > 0`, so the… (PR #2388 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2388 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2388#issuecomment-8092798045). `axiomancer-mobile/state/presenters/__tests__/hazard-hand.engine.test.ts:189`: [tests] A6 branches on `preview.locks`, which the source defines as `effects.length > 0`, so the expectation comes from the code under test; nothing asserts that a half which draws a card or changes a die is locked, or that both branches run.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: which River meadow halves lock is written out, and a draw or a roll must lock.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1509 -->
### [x] [tests] `iterate.lanes.md:463`: The Sweep-mode branch-date edit (UTC day) is a prose change on a path no `verify-*` workflow… (PR #2396 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2396 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2396#issuecomment-8088367996). `skills/iterate.lanes.md:463`: [tests] The Sweep-mode branch-date edit (UTC day) is a prose change on a path no `verify-*` workflow covers, with no test in the diff. Low risk.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: `audit-sweep-due.test.mjs` pins the lane's branch template and UTC-date wording against `sweepBranch`.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1525 -->
### [x] [tests] `pr-file-meds.test.mjs:455`: The git-reading `ticked()` is imported by no test; `run` tests inject a fake. (PR #2375 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2375 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2375#issuecomment-8084776626). `scripts/pr-file-meds.test.mjs:455`: [tests] The git-reading `ticked()` is imported by no test; `run` tests inject a fake. A wrong merge-subject regex or a swallowed git error disables the feature with every test green.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: a test runs the real `ticked()` over a scratch git repo (squash subject, unknown PR, git error).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1550 -->
### [x] [debt] `iterate.lanes.md:467`: The lane passes the pick's area to `loop-land.mjs open --area`, but the script returns `engine`… (PR #2376 review, 2026-12-26)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2376 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2376#issuecomment-8087284343). `skills/iterate.lanes.md:467`: [a1:seams][control] The lane passes the pick's area to `loop-land.mjs open --area`, but the script returns `engine`, `mobile`, `loop` or `other` and `AREAS` accepts only `combat, cards, ui, mobile, ci, loop`; an `engine` or `other` sweep fails at land time with no mapping given.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: `pick` now returns `landArea` (engine to combat, mobile to ui, loop and other to loop), the lane passes it to `--area`, and a test checks every value is in loop-land's AREAS.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1558 -->
### [x] [tests] `game.cli.ts:763`: The CLI Save and Load tab change has no test beside it; reverting it leaves every test in the diff… (PR #2374 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2374 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2374#issuecomment-8084836689). `axiomancer-mechanics/src/CLI/game.cli.ts:763`: [tests] The CLI Save and Load tab change has no test beside it; reverting it leaves every test in the diff green.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: `game.cli.save-load.engine.test.ts` drives the Save and Load tabs through `runGameCli`: the held random state is written while a place is owed, the live one otherwise, and the hold is neither saved nor kept by a load.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1566 -->
### [x] [tests] `store-actions.ts:231`: No test enters a labyrinth room and reloads; dropping the `holdArrivalRng` call leaves every test… (PR #2374 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2374 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2374#issuecomment-8084836689). `axiomancer-mobile/state/labyrinth/store-actions.ts:231`: [tests] No test enters a labyrinth room and reloads; dropping the `holdArrivalRng` call leaves every test green.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: `labyrinth.flow.engine.test.ts` now enters a room through `labyrinthMoveAction` and checks `arrivalRng` holds the pre-move random state and `savedRngState` returns it; dropping the `holdArrivalRng` call fails it.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1574 -->
### [x] [tests] `walk-back.FW1a.test.tsx:216`: A6 is ticked but cannot exercise its claim: on the Breakwater every acts-again place is a dead end… (PR #2373 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2373 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2373#issuecomment-8083370616). `axiomancer-mobile/state/e2e/walk-back.FW1a.test.tsx:216`: [tests] A6 is ticked but cannot exercise its claim: on the Breakwater every acts-again place is a dead end (the PR body says so), so no walk crosses a village, door or errand. The loop only re-checks the engine's `roadRouteTo`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-26: looked at and left open: still true, and the fix is not in the test. On the Breakwater no acting place is crossed, so the loop proves nothing; a probe over every non-labyrinth map showed routes that do cross an acting place on beacon-crags and lantern-deep (`roadRouteTo` steps through any spent node), so a real A6 test needs the map-engine route rule settled first (World/**, mechanics).
- closed 2026-12-26: fixed: spec 338 settles the rule ("On the way, nothing opens"), and A6 now walks every route on the Beacon Crags and the Lantern Deep that crosses the village in the middle of the road: the walk passes it, opens nothing and leaves it acting.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1583 -->
### [x] [finding] `defeat-screen.engine.ts:112`: `moveHit` sums `amount + blocked`, but the turn record caps each loss at the VITAE left, so an… (PR #2371 review, 2026-12-26)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2371 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2371#issuecomment-8079344696). `axiomancer-mobile/state/presenters/defeat-screen.engine.ts:112`: [a1:logic][a1:seams][control] `moveHit` sums `amount + blocked`, but the turn record caps each loss at the VITAE left, so an overkilling last blow reads low and `eachOf` prints a wrong "N each" and "x N" (5 Curses at 16 with 50 VITAE left prints 10 each), or drops "each" when the capped figure does not divide evenly.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-26: looked at and left open: still true, but the turn record keeps only the capped loss, so the presenter cannot recover the swing; the fix is a record field for the uncapped hit in `combat.turn-records.ts` (mechanics), and hiding "each" on every fatal blow in the presenter would drop the feature the screen is for.
- closed 2026-12-26: fixed: a loss keeps what it swung for past the last VITAE (`CombatTurnLoss.overkill`), and `moveHit` counts it, so five Curses at 16 with 50 VITAE left read 16 each.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1592 -->
### [x] [finding] `defeat-screen.engine.ts:117`: `eachOf` divides the whole swing by the Curses counted, but for the `assess` and `garnish` riders… (PR #2371 review, 2026-12-26)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2371 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2371#issuecomment-8079344696). `axiomancer-mobile/state/presenters/defeat-screen.engine.ts:117`: [a1:logic] `eachOf` divides the whole swing by the Curses counted, but for the `assess` and `garnish` riders the counted Barnacles are Liens in hand and the hit is base + perScrap + perLien x Liens, so "3 Barnacles, 4 each" prints where each added 2.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-26: looked at and left open: still true, but the record's `cursesCounted` ids cannot tell a `curse-count-hit` count from the Barnacles of an `assess` or `garnish` rider (both read as `barnacle`); the fix is the rider kind or the per-Curse hit on the turn record (mechanics), not the presenter.
- closed 2026-12-26: fixed: the turn record says when the counted Curses only added to the move's own hit (`cursesAddOn`, for `assess` and `garnish`), and the screen then names the count with no "each".

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1601 -->
### [x] [tests] `CombatSummaryModal.test.tsx:137`: `parent-tests` reports `could-not-fail` for A14 (this is the only test it names), but A14 claims… (PR #2371 review, 2026-12-26)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2371 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2371#issuecomment-8079344696). `axiomancer-mobile/components/combat/encounter/__tests__/CombatSummaryModal.test.tsx:137`: [tests] `parent-tests` reports `could-not-fail` for A14 (this is the only test it names), but A14 claims the spared ending is unchanged, so passing before and after is expected, hence MED, not HIGH. Nothing here pins the new panel routing that keeps a spared foe off `DefeatScreen`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: the Spare case in `CombatEncounterPanel.aftermath-line.test.tsx` now asserts the summary shows and `defeat-screen` is absent; routing a spared foe to `DefeatScreen` fails it.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1609 -->
### [x] [tests] `turn-records.engine.test.ts:105`: A7 asserts `healed >= 0` only; nothing requires that any turn in the 200 fights healed, so the… (PR #2370 review, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2370 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2370#issuecomment-8076760110). `axiomancer-mechanics/src/Combat/e2e/turn-records.engine.test.ts:105`: [tests] A7 asserts `healed >= 0` only; nothing requires that any turn in the 200 fights healed, so the "plus healing" half of the invariant may never be exercised.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: A7 now requires that more than 50 turns of the 200 fights healed (274 of 807 do), so the healing half of the sum is exercised.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1617 -->
### [x] [tests] `telemetry.test.mjs:480`: The new half-written-state test passes on the merge base and the PR does not change telemetry.mjs… (PR #2366 review, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2366 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2366#issuecomment-8074621481). `.claude/hooks/telemetry.test.mjs:480`: [tests] The new half-written-state test passes on the merge base and the PR does not change telemetry.mjs, so it pins existing behaviour and cannot catch a regression in this change.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: backfill echo of the rows #2366 ticked; the filer now leaves these alone (340.1)

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1625 -->
### [x] [tests] `plan-check.test.mjs:1`: could-not-fail: the new footgun-cap cases pass on the base because no plan-check source is in the… (PR #2366 review, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2366 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2366#issuecomment-8074621481). `scripts/__tests__/plan-check.test.mjs:1`: [tests] could-not-fail: the new footgun-cap cases pass on the base because no plan-check source is in the diff.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: backfill echo of the rows #2366 ticked; the filer now leaves these alone (340.1)

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1633 -->
### [x] [tests] `narrative-extract.test.mjs:1`: could-not-fail: the new --check exit 0/1 case passes on the base; narrative-extract.mjs is… (PR #2366 review, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2366 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2366#issuecomment-8074621481). `scripts/narrative-extract.test.mjs:1`: [tests] could-not-fail: the new --check exit 0/1 case passes on the base; narrative-extract.mjs is unchanged.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: backfill echo of the rows #2366 ticked; the filer now leaves these alone (340.1)

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1641 -->
### [x] [tests] `retro-report.test.mjs:1`: could-not-fail: the merged-PR count cases pass on the base because retro-report.mjs is not in the… (PR #2366 review, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2366 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2366#issuecomment-8074621481). `scripts/plan/retro-report.test.mjs:1`: [tests] could-not-fail: the merged-PR count cases pass on the base because retro-report.mjs is not in the diff; scripts/pr-retro.test.mjs (--dry-run) and scripts/skill-tune/card-reserve.test.mjs (shuffled A/B ballots) have the same result.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: backfill echo of the rows #2366 ticked; the filer now leaves these alone (340.1)

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1658 -->
### [x] [finding] `inventory.engine.ts:665`: The set row still offers sets whose pieces are all worn (`ownedSets` counts worn), but… (PR #2352 review, 2026-12-25)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2352 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2352#issuecomment-8068997660). `axiomancer-mobile/state/presenters/inventory.engine.ts:665`: [a2:logic][a2:seams] The set row still offers sets whose pieces are all worn (`ownedSets` counts worn), but `carriedRows` drops worn rows, so picking such a set shows a blank grid with no empty message.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed in 336.8: the grid says "every piece of this set is worn." for such a set; the set's button stays.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1666 -->
### [x] [tests] The satchel's reviews: ten MEDs in one row (PR #2344, #2345, #2349, #2352 and #2353 reviews, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MEDs from five `pass` verdicts, word for word: `scripts/pr-file-meds.mjs` files a finding again unless its `file:line` and text both stand here, so do not reword them while those merges are recent. From #2344 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2344#issuecomment-8065916590): (1) `axiomancer-mobile/components/inventory/__tests__/SatchelWindow.test.tsx:94`: [tests] A5 (no piece name cut off) is only checked by pane-width arithmetic and a constant `numberOfLines`; nothing measures a name against the pane or the 12pt to 8pt step-down. The browser e2e that does is run by no `verify-*` workflow. (2) `axiomancer-mobile/components/inventory/__tests__/SatchelWindow.test.tsx:63`: [tests] The pane accessibility label and the set-line `a11yLabel` are rendered but never asserted; a wording change or duplicated labels would pass. From #2345 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2345#issuecomment-8067442937): (3) `axiomancer-mobile/state/presenters/inventory.engine.ts:667`: [control] `isEmpty` is still `rows.length === 0` over all tabs, but the satchel now opens on Gear. A player holding only phials, sealed things or stuff, or a set filter that matches nothing, gets empty `items` with `isEmpty` false, so `ItemGrid.tsx:60` draws a blank panel with no empty-sack message. No test or baseline covers it. (4) `axiomancer-mobile/scripts/act1-walk-e2e.mjs:357`: [tests] The new `tab-consumable` tap has no test beside it, and the PR body says the walk never drank, so the added lines never ran. Two readers confirmed the testID matches `InventoryTabs` on reading. From #2349 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2349#issuecomment-8068328991): (5) `axiomancer-mobile/components/inventory/ItemGrid.tsx:100`: [a1:logic][control] The open ItemCard renders above the scroll box as an unconstrained non-scrolling sibling; a tall card at 360/375 can squeeze the grid or push USE/DISCARD under the dock. Untested at small viewports. (6) `axiomancer-mobile/components/inventory/ItemGrid.tsx:90`: [control] The empty line is driven only by the presenter `isEmpty` (all tabs); a tab or set filter with no carried pieces (all gear worn, only phials carried; a set chip whose pieces are all worn) renders a blank panel with no message. (7) `axiomancer-mobile/components/inventory/__tests__/ItemGrid.test.tsx:170`: [tests] A10 "three full rows at 360 by 740" is not derived (panel height hand-set to 3*57), and "36 pieces scroll" is not asserted (RN renders every child). (8) `axiomancer-mobile/components/inventory/__tests__/ItemGrid.test.tsx:140`: [tests] A9 "six across" is checked only via container and cell width; no test shows a seventh cell wrapping to a second row. From #2352 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2352#issuecomment-8068997660): (9) `axiomancer-mobile/components/inventory/__tests__/ItemGrid.test.tsx:1`: [tests] `parent-tests` reports `could-not-fail`: the diff only drops removed props, so the test passes on the old code and pins nothing new. From #2353 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2353#issuecomment-8072939095): (10) `PR body:Acceptance A14`: [tests] The named test (`state-fixture.engine.test.ts`) checks only the two fixtures' contents in the registry. It does not check that `fixture-gallery.mjs`, `smoke-screens.mjs` or `smoke-routes-for.mjs` list them, so dropping either from the gallery or the visual set would still pass. "No file imports a deleted component" is proven only by the typecheck, not by that test.
- next: `/iterate`: verify each finding on `main` (336.5 removed the card in 5; #2352's review found 6 again for a set worn whole), then fix it or close it as not reproduced.
- note 2026-12-25: partly fixed: (1) both verify workflows now run `e2e:dock-drag`; (2) the pane and set-line labels are asserted; (8) the seventh-cell wrap is asserted; (10) both satchel fixtures are pinned in the visual set, the gallery and the route picker; (7) the pieces are asserted to sit in a scroll view with scrolling on. Still open: (3) and (6) wait on the planned panel work and its wording; (4) `mendIfLow` sits in a walk script that runs on import, so a test needs that script split or a browser walk; (7) three full rows at 360 by 740 needs real layout; (5) was already fixed and (9) is not actionable.
- closed 2026-12-26: fixed, the four that were left: (3) and (6) by #2362 (`isEmpty` reads the rows on show and each empty filter says why); (4) the walk's potion stop is `scripts/mend-if-low.mjs`, tested without a browser, and the satchel screen's test drinks a stack by the same taps; (7) `e2e:dock-drag` measures three full rows of six at 360x740 in a real browser. (9) asked for nothing.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1675 -->
### [x] [tests] `CombatEncounterPanel.boss-card.test.tsx:69`: Expected level and VITAE are read from the card's own accessibilityLabel, so the test never checks… (PR #2347 review, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2347 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2347#issuecomment-8068052386). `axiomancer-mobile/components/combat/encounter/__tests__/CombatEncounterPanel.boss-card.test.tsx:69`: [tests] Expected level and VITAE are read from the card's own accessibilityLabel, so the test never checks them against the enemy's real values; `toContain` on single digits is loose.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Level and VITAE are now asserted against the staged enemy's own level and health, exactly, in both label and body.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=1683 -->
### [x] [tests] `CombatEncounterPanel.boss-card.test.tsx:79`: A2 is pinned only by style and child-order props; nothing renders or measures at 360x740 or 390x844. (PR #2347 review, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2347 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2347#issuecomment-8068052386). `axiomancer-mobile/components/combat/encounter/__tests__/CombatEncounterPanel.boss-card.test.tsx:79`: [tests] A2 is pinned only by style and child-order props; nothing renders or measures at 360x740 or 390x844.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- note 2026-12-26: looked at and left open: a measure at 360x740 and 390x844 needs a rendered layout (a browser or a visual baseline); jest's renderer has no layout engine, so a test here can only repeat the style and child-order props it already pins.
- closed 2026-12-26: fixed: the Act 1 browser walk measures the boss's title card at 360x740 and 390x844 (`scripts/boss-card-fit.mjs`) and fails when the hint starts above the foot of the figure's box or the card runs off the screen.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1692 -->
### [x] [finding] `release-apk.mjs:64`: `eas build:list` has no `--limit`, so only about 10 builds are listed; a tag whose production build… (PR #2334 review, 2026-12-25) (shipped: `--limit 100`, pinned by `buildListArgs`)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2334 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2334#issuecomment-8056140939). `scripts/release-apk.mjs:64`: [a1:logic][a1:seams][control] `eas build:list` has no `--limit`, so only about 10 builds are listed; a tag whose production build is older is refused with "no finished Android production build" (fails closed, but refuses older releases).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1699 -->
### [x] [tests] `release-apk.test.mjs:20`: Only the pure helpers are tested; `main()`'s refuse-and-exit-1 path and the upload path are… (PR #2334 review, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2334 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2334#issuecomment-8056140939). `scripts/release-apk.test.mjs:20`: [tests] Only the pure helpers are tested; `main()`'s refuse-and-exit-1 path and the upload path are unpinned.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: main() exported with injectable exec/fetch/log/error and returns the exit code (the CLI sets process.exitCode); refusal, upload, failed download and usage paths are tested.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1716 -->
### [x] [finding] `FeedbackSheet.tsx:57`: An in-flight send is not cancelled when the sheet closes: it resolves after the close reset and… (PR #2332 review, 2026-12-25)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2332 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2332#issuecomment-8054913903). `axiomancer-mobile/components/menu/FeedbackSheet.tsx:57`: [a1:logic][control] An in-flight send is not cancelled when the sheet closes: it resolves after the close reset and sets `failed` on the closed sheet (a reopened empty form shows "Not sent"), and a late `true` closes and thanks a reopened sheet.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: A send that resolves after the sheet was closed is ignored: no status on the reopened sheet, no close or thanks. Consequence: a cancelled send that does succeed shows no thanks.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1733 -->
### [x] [tests] `settings.screen.test.tsx:200`: The sending line and the disabled-while-sending double-post guard are never asserted; the mock… (PR #2332 review, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2332 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2332#issuecomment-8054913903). `axiomancer-mobile/state/e2e/settings.screen.test.tsx:200`: [tests] The sending line and the disabled-while-sending double-post guard are never asserted; the mock resolves at once.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Deferred-promise test: sending line shown, SUBMIT disabled, one post after a second press.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1741 -->
### [x] [tests] `settings.screen.test.tsx:209`: The rejected-promise path of `FeedbackSheet.submit` has no test, and there is no FeedbackSheet unit… (PR #2332 review, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2332 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2332#issuecomment-8054913903). `axiomancer-mobile/state/e2e/settings.screen.test.tsx:209`: [tests] The rejected-promise path of `FeedbackSheet.submit` has no test, and there is no FeedbackSheet unit test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Rejecting-post test: failed line, draft kept, SUBMIT re-armed.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1749 -->
### [x] [tests] `pressable-names.test.tsx:119`: `parent-tests` reports could-not-fail; the edit is a type-only adaptation that asserts nothing… (PR #2332 review, 2026-12-25)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2332 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2332#issuecomment-8054913903). `axiomancer-mobile/components/__tests__/pressable-names.test.tsx:119`: [tests] `parent-tests` reports could-not-fail; the edit is a type-only adaptation that asserts nothing about the change.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: no change needed: the edit is a type cast; the assertions still check the role and label of the kit pressable.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1757 -->
### [x] [debt] `digest.md:79`: The /digest recipe calls `compare()` without `splitExpected` or `expected-drift.json`, so… (PR #2327 review, 2026-12-24)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2327 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2327#issuecomment-8045776346). `skills/digest.md:79`: [a1:seams][control] The /digest recipe calls `compare()` without `splitExpected` or `expected-drift.json`, so `renderDigestSection` (`scripts/measured-compare.mjs:459`) still lists a brief-named drift as "each filed as a `[content]` AUDIT row" when the run filed none. The DevLog is published. Latent while the file is `[]`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: the `/digest` recipe reads `expected-drift.json` and renders only the drifts `splitExpected` leaves to file.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1765 -->
### [x] [tests] `measured-compare.test.mjs:337`: The wiring in `scripts/measured-truth.mjs` (read of `expected-drift.json`, the… (PR #2327 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2327 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2327#issuecomment-8045776346). `scripts/measured-compare.test.mjs:337`: [tests] The wiring in `scripts/measured-truth.mjs` (read of `expected-drift.json`, the `expectedEntryProblem` throw, the `splitExpected` call) is untested; `measured-land.test.mjs` fails in this sandbox before and after.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Tests cover reading expected-drift.json, the bad-entry throw (nothing written) and splitExpected keeping a named drift out of AUDIT.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1773 -->
### [x] [tests] `telemetry.mjs:240`: The temp-file-plus-rename change to `writeState` has no test, and `.claude/hooks/` is covered by no… (PR #2321 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2321 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2321#issuecomment-8045096118). `.claude/hooks/telemetry.mjs:240`: [tests][a3:logic] The temp-file-plus-rename change to `writeState` has no test, and `.claude/hooks/` is covered by no `verify-*` workflow.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: A preload makes the state write die half way; asserts the old state is unchanged and no .tmp is left.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1781 -->
### [x] [tests] `measured-truth.mjs:132`: `openDriftIssues` now lists by `--label loop:opened` and no test in the diff reaches it. (PR #2321 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2321 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2321#issuecomment-8045096118). `scripts/measured-truth.mjs:132`: [tests] `openDriftIssues` now lists by `--label loop:opened` and no test in the diff reaches it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: The gh stub asserts the exact 'issue list ... --label loop:opened' arguments.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1789 -->
### [x] [tests] `check-e2e-script-paths.test.mjs:24`: `parent-tests` reports `could-not-fail`: the new case passes on the merge base because the PR… (PR #2321 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2321 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2321#issuecomment-8045096118). `scripts/check-e2e-script-paths.test.mjs:24`: [tests] `parent-tests` reports `could-not-fail`: the new case passes on the merge base because the PR changes no source in the script.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: no change needed: the case is a real assertion over `run()`; it passes on the merge base only because it adds coverage for unchanged source.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1797 -->
### [x] [tests] `stat-scaling.engine.test.ts:247`: New Pledge case is `could-not-fail`: it passes at the merge base, and the case at line 233 already… (PR #2320 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2320 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2320#issuecomment-8044488630). `axiomancer-mechanics/src/Combat/e2e/stat-scaling.engine.test.ts:247`: [tests][control] New Pledge case is `could-not-fail`: it passes at the merge base, and the case at line 233 already pins the same `paidSummary`; only the `paidFaceLine` assertion is new.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Folded the paidFaceLine assertion into the earlier Pledge case, deleted the duplicate case and its now unused import.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1805 -->
### [x] [process] `stat-scaling.ts:183`: The diff changes only a comment, but the PR body and AUDIT note say `scaleCardForStats` "now keeps"… (PR #2320 review, 2026-12-24)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2320 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2320#issuecomment-8044488630). `axiomancer-mechanics/src/Combat/stat-scaling.ts:183`: [control] The diff changes only a comment, but the PR body and AUDIT note say `scaleCardForStats` "now keeps" the sentence; the guard was already on main.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: not actionable: the finding is about #2320's PR body, which cannot change; the guard it describes is on the tree in `scaleCardForStats`.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1813 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1824 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1835 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1846 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1857 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1868 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1879 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1890 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1901 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1912 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1923 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1934 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1945 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1956 -->
### [x] [content] measured drift: bw-k2/saint-beneath grey+bare meanRounds 32.6 -> 26.3 (even, 2026-12-24)
- issue: #2302
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-k2/saint-beneath with the grey+bare deck (even spread) from 32.6 at a45f47c9f to 26.3 at bd100a8 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 25.8 -> 22.7 at bd100a8
- closed 2026-12-25: explained, not an unplanned drift: the Saint Beneath was rebuilt in 6fba5670 (three Barnacles), and 0f7b4d3c holds his door to a drafted deck; a deliberate change. T, 2026-12-25: close.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1966 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1977 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1988 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=1999 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2010 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2021 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2032 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2043 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2054 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2065 -->
### [x] [content] measured drift: bw-k2/saint-beneath mixed~20of60 meanRounds 10.3 -> 12.4 (body-mind, 2026-12-24)
- issue: #2312
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-k2/saint-beneath with the mixed~20of60 deck (body-mind spread) from 10.3 at a45f47c9f to 12.4 at bd100a8 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body 10.0 -> 12.1 at bd100a8
- closed 2026-12-25: explained, not an unplanned drift: the Saint Beneath was rebuilt in 6fba5670 (three Barnacles), and 0f7b4d3c holds his door to a drafted deck; a deliberate change. T, 2026-12-25: close.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=2075 -->
### [x] [process] `335.3.md:2`: `close: 335.3` closes the chunk, which closes A4 and A5 in spec 335; the PR body leaves A5 (T's… (PR #2266 review, 2026-12-24)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2266 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2266#issuecomment-8033035367). `plan/pending/335.3.md:2`: [control] `close: 335.3` closes the chunk, which closes A4 and A5 in spec 335; the PR body leaves A5 (T's played Saint verdict) open, so settle archives it with A5 unmet.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: not actionable in the plan any more: settle archived 335 and T's played verdict on the Saint is kept open as `saint-played-verdict` in `plan/NEEDS_T.md`.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2083 -->
### [x] [content] measured drift: bw-t1/coralback grey+bare meanRounds 5.0 -> 7.1 (body-mind, 2026-12-24)
- issue: #2274
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-t1/coralback with the grey+bare deck (body-mind spread) from 5.0 at af22bf232 to 7.1 at a45f47c9f (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body 4.5 -> 7.1 at a45f47c9f
- closed 2026-12-25: explained, not a balance drift: Chapter 1 pays less experience since d2125b8d, so this fight is met at player level 3, not 6; a deliberate change. T, 2026-12-25: close.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2093 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2104 -->
### [x] [content] measured drift: bw-t3/brine-widow grey meanRounds 2.5 -> 4.6 (body-mind, 2026-12-24)
- issue: #2276
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-t3/brine-widow with the grey deck (body-mind spread) from 2.5 at af22bf232 to 4.6 at a45f47c9f (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- closed 2026-12-25: explained, not a balance drift: Chapter 1 pays less experience since d2125b8d, so this fight is met at player level 4, not 15; a deliberate change. T, 2026-12-25: close.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2113 -->
### [x] [content] measured drift: bw-h7/brine-widow grey+bare meanRounds 3.0 -> 5.0 (even, 2026-12-24)
- issue: #2277
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-h7/brine-widow with the grey+bare deck (even spread) from 3.0 at af22bf232 to 5.0 at a45f47c9f (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- closed 2026-12-25: explained, not a balance drift: Chapter 1 pays less experience since d2125b8d, so this fight is met at player level 5, not 15; a deliberate change. T, 2026-12-25: close.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2122 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2133 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2144 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2155 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2166 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2177 -->
### [x] [content] measured drift: bw-d1/net-mender grey meanRounds 3.1 -> 5.3 (even, 2026-12-24)
- issue: #2283
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-d1/net-mender with the grey deck (even spread) from 3.1 at af22bf232 to 5.3 at a45f47c9f (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- closed 2026-12-25: explained, not a balance drift: Chapter 1 pays less experience since d2125b8d, so this fight is met at player level 7, not 16; a deliberate change. T, 2026-12-25: close.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2186 -->
### [x] [content] measured drift: bw-d1/net-mender grey+bare meanRounds 3.6 -> 6.9 (even, 2026-12-24)
- issue: #2284
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bw-d1/net-mender with the grey+bare deck (even spread) from 3.6 at af22bf232 to 6.9 at a45f47c9f (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 3.1 -> 5.5 at a45f47c9f
- closed 2026-12-25: explained, not a balance drift: Chapter 1 pays less experience since d2125b8d, so this fight is met at player level 7, not 16; a deliberate change. T, 2026-12-25: close.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2196 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2207 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2218 -->
### [x] [content] measured drift: cw-17/collier blood-price lowestVitaeFractionP10 0.49 -> 0.33 (body, 2026-12-24)
- issue: #2287
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for cw-17/collier with the blood-price deck (body spread) from 0.49 at af22bf232 to 0.33 at a45f47c9f (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- closed 2026-12-25: explained, not a balance drift: Chapter 1 pays less experience since d2125b8d, so this fight is met at player level 19, not 21; a deliberate change. T, 2026-12-25: close.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2227 -->
### [x] [tests] `build-credits.test.mjs:46`: The "no line is caught" test only exercises its own `uncredited` helper; acceptance A3 rests on a… (PR #2257 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2257 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2257#issuecomment-8027491946). `axiomancer-mobile/scripts/build-credits.test.mjs:46`: [tests] The "no line is caught" test only exercises its own `uncredited` helper; acceptance A3 rests on a self-referential test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: no change needed: "the committed data module matches the records in the tree" in the same file runs over the real tree, so a dropped credit is caught.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2235 -->
### [x] [tests] `hazard-puzzle.pick.engine.test.ts:104`: The new rank-19 pin case passes on the merge base (could-not-fail) and is the only test acceptance… (PR #2256 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2256 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2256#issuecomment-8025862825). `axiomancer-mechanics/src/World/Hazard/puzzle/e2e/hazard-puzzle.pick.engine.test.ts:104`: [tests] The new rank-19 pin case passes on the merge base (could-not-fail) and is the only test acceptance line A5 names. That is expected for a pin meant to stay unchanged, but the other half of A5, that the chapel's comment no longer says placeholder, has no test. The Tests lens rated this HIGH under the sole-test rule. I rated it MED because the pin is meant to be unchanged.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: no change needed: the rank-19 pin is a real assertion and the row expects it to pass on the merge base; the other half is comment text, which no test should assert.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2272 -->
### [x] [content] measured drift: cw-17/collier grey winRate 55% -> 87% (even, 2026-12-24)
- issue: #2208
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for cw-17/collier with the grey deck (even spread) from 55% at 00b81fc to 87% at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 21, foe level 19 became player level 21, foe level 21), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2281 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2292 -->
### [x] [content] measured drift: cw-17/collier blood-price+half lowestVitaeFractionP10 0.40 -> 0.25 (even, 2026-12-24)
- issue: #2210
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for cw-17/collier with the blood-price+half deck (even spread) from 0.40 at 00b81fc to 0.25 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body 0.37 -> 0.62 at e1cca02
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 21, foe level 19 became player level 21, foe level 21), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2302 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2313 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2324 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2335 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2346 -->
### [x] [content] measured drift: cw-17/collier grey+bare lowestVitaeFractionP10 0.13 -> 0.30 (body, 2026-12-24)
- issue: #2215
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for cw-17/collier with the grey+bare deck (body spread) from 0.13 at 00b81fc to 0.30 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 21, foe level 19 became player level 21, foe level 21), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2355 -->
### [x] [content] measured drift: bc-15/beaconward grey+bare lowestVitaeFractionP10 0.19 -> 0.04 (even, 2026-12-24)
- issue: #2216
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bc-15/beaconward with the grey+bare deck (even spread) from 0.19 at 00b81fc to 0.04 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 27, foe level 20 became player level 27, foe level 27), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2364 -->
### [x] [content] measured drift: bc-15/beaconward grey+bare meanRounds 7.9 -> 5.7 (even, 2026-12-24)
- issue: #2217
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for bc-15/beaconward with the grey+bare deck (even spread) from 7.9 at 00b81fc to 5.7 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 7.4 -> 5.4 at e1cca02
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 27, foe level 20 became player level 27, foe level 27), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2374 -->
### [x] [content] measured drift: bc-15/beaconward elementalist~20of30 lowestVitaeFractionP10 0.62 -> 0.39 (even, 2026-12-24)
- issue: #2218
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bc-15/beaconward with the elementalist~20of30 deck (even spread) from 0.62 at 00b81fc to 0.39 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 27, foe level 20 became player level 27, foe level 27), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2383 -->
### [x] [content] measured drift: bc-15/beaconward mixed~20of60 lowestVitaeFractionP10 0.35 -> 0.15 (even, 2026-12-24)
- issue: #2219
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for bc-15/beaconward with the mixed~20of60 deck (even spread) from 0.35 at 00b81fc to 0.15 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 27, foe level 20 became player level 27, foe level 27), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2392 -->
### [x] [content] measured drift: ld-16/creditor grey meanRounds 8.2 -> 5.7 (even, 2026-12-24)
- issue: #2220
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for ld-16/creditor with the grey deck (even spread) from 8.2 at 00b81fc to 5.7 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 8.5 -> 6.2 at e1cca02
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 30, foe level 67 became player level 31, foe level 31), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2402 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2414 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2425 -->
### [x] [content] measured drift: ld-16/creditor elementalist winRate 86% -> 47% (even, 2026-12-24)
- issue: #2223
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for ld-16/creditor with the elementalist deck (even spread) from 86% at 00b81fc to 47% at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 89% -> 73% at e1cca02
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 30, foe level 67 became player level 31, foe level 31), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2435 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2446 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2457 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2468 -->
### [x] [content] measured drift: ld-16/creditor grey+bare meanRounds 8.1 -> 5.3 (even, 2026-12-24)
- issue: #2227
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved meanRounds for ld-16/creditor with the grey+bare deck (even spread) from 8.1 at 00b81fc to 5.3 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 8.4 -> 5.9 at e1cca02
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 30, foe level 67 became player level 31, foe level 31), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2478 -->
### [x] [content] measured drift: ld-16/creditor elementalist~20of30 winRate 81% -> 50% (even, 2026-12-24)
- issue: #2228
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for ld-16/creditor with the elementalist~20of30 deck (even spread) from 81% at 00b81fc to 50% at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body-mind 85% -> 62% at e1cca02
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 30, foe level 67 became player level 31, foe level 31), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2488 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2499 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2510 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2521 -->
### [x] [content] measured drift: ld-16/creditor blood-price+half lowestVitaeFractionP10 0.00 -> 0.34 (body-mind, 2026-12-24)
- issue: #2232
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for ld-16/creditor with the blood-price+half deck (body-mind spread) from 0.00 at 00b81fc to 0.34 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body 0.00 -> 0.56 at e1cca02
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 30, foe level 67 became player level 31, foe level 31), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2531 -->
### [x] [content] measured drift: ld-16/creditor grey winRate 0% -> 41% (body, 2026-12-24)
- issue: #2233
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for ld-16/creditor with the grey deck (body spread) from 0% at 00b81fc to 41% at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 30, foe level 67 became player level 31, foe level 31), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2540 -->
### [x] [content] measured drift: ld-16/creditor blood-price lowestVitaeFractionP10 0.00 -> 0.41 (body, 2026-12-24)
- issue: #2234
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved lowestVitaeFractionP10 for ld-16/creditor with the blood-price deck (body spread) from 0.00 at 00b81fc to 0.41 at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 30, foe level 67 became player level 31, foe level 31), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2549 -->
### [x] [content] measured drift: ld-16/creditor grey+bare winRate 0% -> 33% (body, 2026-12-24)
- issue: #2235
- category: content
- impact: 4
- ease: 3
- detail: the measured-truth run moved winRate for ld-16/creditor with the grey+bare deck (body spread) from 0% at 00b81fc to 33% at e1cca02 (`docs/reports/measured/history.jsonl`, `latest.md`).
- next: T's call. A balance drift is fixed by retuning a card, deck or enemy, which `/iterate` may not do (D88, D99); this row waits for a brief T approves. `/iterate` may bisect the commits between the two history lines and add what it finds here, nothing more.
- evidence 2026-12-24: body 33% -> 22% at a45f47c9f
- closed 2026-12-25: explained, not a balance drift: the fight's levels were re-pinned between the two runs (player level 30, foe level 67 became player level 31, foe level 31), a deliberate change, and the numbers here are no longer the current ones. T, 2026-12-25: close.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2559 -->
### [x] [tests] `measured-land.test.mjs:52`: stub `npm` ignores its arguments, so the `--commit=${GITHUB_SHA}` / `--from` flags the workflow… (PR #2236 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2236 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2236#issuecomment-8015895611). `scripts/measured-land.test.mjs:52`: [tests] stub `npm` ignores its arguments, so the `--commit=${GITHUB_SHA}` / `--from` flags the workflow passes are untested
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: The stub npm now records its argv; the test asserts --from=measured-shards and --commit=<sha> on every report call.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2567 -->
### [x] [tests] `measured-compare.test.mjs:329`: only the pure matcher is tested; `openDriftIssues()` and the reuse wiring in `main()` run in no test (PR #2236 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2236 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2236#issuecomment-8015895611). `scripts/measured-compare.test.mjs:329`: [tests] only the pure matcher is tested; `openDriftIssues()` and the reuse wiring in `main()` run in no test
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: measured-truth.mjs is now importable (main guard, main() takes argv/root/spawn/spawnSync/env); tests run main() on a temp repo and check an open drift issue is reused, not reopened.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2575 -->
### [x] [process] `provenance.json:53`: Stale backing_qa after the 2026-12-24 rebuild: backingBytes is 18964 but the 24 backings on disk… (PR #2200 review, 2026-12-24)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2200 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2200#issuecomment-8015775458). `axiomancer-mobile/assets/images/enemies/anim/lightless-brother/provenance.json:53`: [control] Stale backing_qa after the 2026-12-24 rebuild: backingBytes is 18964 but the 24 backings on disk total 19128 B (the other eight foes match disk); minCoverage and the overshoot figures on lines 49-52 likely come from the old bake. No test checks them.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Updated backingBytes to 19128, minCoverage to 0.9980527261833433 and meanOvershoot to 0.0002992678256359695 (maxOvershoot and beyond were already right); added a test that backingBytes matches disk. The QA tool is not in the repo; the formulas were reconstructed and reproduce collier, tallyman, beaconward and creditor minCoverage, and collier's overshoot, before being applied here.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2583 -->
### [x] [tests] `frame-cells.test.mjs:77`: The new sets are only checked for presence, count, naming and the byte ceiling. (PR #2200 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2200 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2200#issuecomment-8015775458). `axiomancer-mobile/scripts/frame-cells.test.mjs:77`: [tests] The new sets are only checked for presence, count, naming and the byte ceiling. The claim that cells 00, 15 and 23 are identical (one-shots return to the first idle cell) and the Lightless Brother noise removal are covered by no test in the diff.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Added byte equality of cells 00/15/23 for the nine newer sets, and a haze check on lightless-brother (share of alpha 1-10 pixels under 5% per cell; about 2% now, about half before the cleanup).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=2591 -->
### [x] [tests] `PR body:Validation "Real fights at phone size (390 x 844)"`: Ticked line names no test or command and has no screenshots, so nothing re-runnable backs the… (PR #2200 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2200 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2200#issuecomment-8015775458). `PR body:Validation "Real fights at phone size (390 x 844)"`: [tests] Ticked line names no test or command and has no screenshots, so nothing re-runnable backs the per-frame observation.
- next: write the check as a script, since the PR body can no longer change. How it was done by hand: boot a fixture with `arrive: true` on the foe's node, enter the fight, and on every animation frame record the `<foe>-NN` image whose opacity, multiplied up through its ancestors, is above 0.5 (all 24 cells stay mounted, so "is in the DOM" proves nothing). Idle must show only 00 to 07, a played Blow must add 08 to 15, and END must add 16 to 23. Sibling scripts: `scripts/fixture-e2e.mjs`, `scripts/combat-round-e2e.mjs`.
- closed 2026-12-26: fixed: `npm run e2e:combat-round` now watches the foe's 24 cells in each fight at 390x844 (`scripts/foe-cells.mjs`) and fails when a resting foe leaves its first row or holds still, a hit shows no struck cell, or the foe never acts.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2599 -->
### [x] [tests] `CombatCardFace.upgrade-sign.test.tsx:68`: A3 "a screen reader says how many" is asserted only on the rarity a11y node; the card button label… (PR #2198 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2198 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2198#issuecomment-8015239579). `axiomancer-mobile/components/combat/encounter/__tests__/CombatCardFace.upgrade-sign.test.tsx:68`: [tests] A3 "a screen reader says how many" is asserted only on the rarity a11y node; the card button label, staged-card labels, Spoils tile, deck row label and `spokenCardName` in the picker have no test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Added upgraded-card assertions for the hand card label, staged label (unarmed and with a die), Spoils tile, deck row label and picker pair labels. The two die-ineligible staged label branches are still not asserted (the upgraded grey card takes any die).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2607 -->
### [x] [tests] `measured-truth.yml:1`: The four-job matrix, the `report` join, the new concurrency group, the artifact handoff and the… (PR #2204 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2204 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2204#issuecomment-8015113416). `.github/workflows/measured-truth.yml:1`: [tests] The four-job matrix, the `report` join, the new concurrency group, the artifact handoff and the `sim-runs.yml` edit have no test or lint beside them; the shard arithmetic is only checked by the join refusing on `main`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Added a text-shape test of measured-truth.yml: concurrency group, matrix against --part=N/of, shard places via the real shardPlan, needs: measure, and the artifact upload/download names and paths. The sim-runs.yml part was comment-only and needs nothing.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2615 -->
### [x] [finding] `measured-truth.mjs:1`: The sharding driver changed (`--shards`, `--part`, `--out-dir`, `--from`, spawn and join) with no… (PR #2204 review, 2026-12-24)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2204 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2204#issuecomment-8015113416). `scripts/measured-truth.mjs:1`: [a2:logic][tests] The sharding driver changed (`--shards`, `--part`, `--out-dir`, `--from`, spawn and join) with no test beside it, and `scripts/` is on no `verify-*` path.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Exported parseFlags, shardPlan and failedShard; tests cover the flags, the --out-dir spawn args and the --from join/--commit path.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2623 -->
### [x] [tests] `measured-truth.cli.ts:67`: The new `--shard=i/n`, `--out` and `--merge` parsing (the `place - 1` conversion) has no test; the… (PR #2204 review, 2026-12-24)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2204 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2204#issuecomment-8015113416). `axiomancer-mechanics/src/CLI/measured-truth.cli.ts:67`: [tests] The new `--shard=i/n`, `--out` and `--merge` parsing (the `place - 1` conversion) has no test; the engine test calls `measuredTruthPart` and `mergeMeasuredTruth` directly, so an off-by-one would pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Exported parseShard from the CLI and added a test of the 1-based to 0-based conversion and the default. --out/--merge file IO is not covered; the finding named the place - 1 conversion.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2631 -->
### [x] [tests] `enemy-backings.test.mjs:278`: No direct test for the new `provenanceEntry` covers-lookup and "Missing provenance" throw, or for… (PR #2196 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2196 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2196#issuecomment-8011742415). `axiomancer-mobile/scripts/enemy-backings.test.mjs:278`: [tests] No direct test for the new `provenanceEntry` covers-lookup and "Missing provenance" throw, or for `bakeAlpha` skipping the close step on planes over 256px.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Added tests for provenanceEntry (covers lookup and throw) and for bakeAlpha skipping the close over 256px.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2639 -->
### [x] [tests] `chapter2-4-enemies.engine.test.ts:84`: The test is marked could-not-fail: the three changed Creditor cases pass on the base. (PR #2195 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2195 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2195#issuecomment-8010885331). `axiomancer-mechanics/src/CLI/chapter2-4-enemies.engine.test.ts:84`: [tests] The test is marked could-not-fail: the three changed Creditor cases pass on the base. The pick-equals-search assertion is now `worstShortfall(held) < 0.05` plus a trivially true `nearestBandSetting <= held`. Nothing here fails if the new FREE lines push the held setting up to 5 points out of its band.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Held boss setting pinned to worst shortfall < 0.044 (recorded 0.0433) instead of < 0.05; trivially true nearest-band line deleted; test title updated.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2647 -->
### [x] [tests] `iron-report.engine.test.ts:62`: The sim's `biggestPlay` has no assertion against a real run; `bigPlayRuns` is never asserted, and… (PR #2178 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2178 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2178#issuecomment-7986675218). `axiomancer-mechanics/src/Combat/e2e/iron-report.engine.test.ts:62`: [tests] The sim's `biggestPlay` has no assertion against a real run; `bigPlayRuns` is never asserted, and the Hammer's "over" verdict rests on it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Added a real-run assertion that biggestPlay equals a Strike's DEAL, and that bigPlayRuns on a real level-1 fight is 0 for grey and strictly between 0 and runs for blood-price.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2655 -->
### [x] [tests] `PR body:Acceptance A13`: A13 (grey wins 25% to 35% against each lord, seeds 1 and 1001) is ticked with no test or command… (PR #2169 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2169 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2169#issuecomment-7982209086). `PR body:Acceptance A13`: [tests] A13 (grey wins 25% to 35% against each lord, seeds 1 and 1001) is ticked with no test or command that re-measures it. The Act Boss gets a recorded-search test plus a live re-measure of its pick; the lords have neither, so a later sim or engine change could leave them out of band with every test still green.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Added a live re-measure (600 runs, seeds 1 and 1001) that each lord's shipped pick keeps the grey deck in the band, yielding between seeds; extracted lordGreyRates from lordSearch so the test skips the lane decks (about 8s total instead of 64s). Measured now: collier 25.3%/26.8%, beaconward 26.8%/27.2%.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2663 -->
### [x] [tests] `iron-seams.engine.test.ts:31`: No test makes a rule act at any of the new seams (scrap, bank, ripen, Surge, levy-before-bank… (PR #2168 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2168 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2168#issuecomment-7980003157). `axiomancer-mechanics/src/Combat/e2e/iron-seams.engine.test.ts:31`: [tests] No test makes a rule act at any of the new seams (scrap, bank, ripen, Surge, levy-before-bank, turn-start gate); only setup, flag clearing and the absent case are tested.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: already fixed on main: `src/Combat/iron/turn-rules.test.ts` drives scrap, bank, ripening and the Surge chain through the engine; `iron-hand-rules.engine.test.ts` pins levy-before-bank and `iron-plays.engine.test.ts` the startTurn gate.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2671 -->
### [x] [tests] `iron-seams.engine.test.ts:65`: The older-save case round-trips `createNewGameState()`, which wears none of the six pieces, and the… (PR #2168 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2168 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2168#issuecomment-7980003157). `axiomancer-mechanics/src/Combat/e2e/iron-seams.engine.test.ts:65`: [tests] The older-save case round-trips `createNewGameState()`, which wears none of the six pieces, and the version case asserts only the constant 41; neither proves a save carrying its pieces loads unchanged.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: not reproduced: the same file's "keeps the rule on a carried piece" case round-trips a save carrying the Boat-Breaker's Hook and asserts it loads unchanged.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2679 -->
### [x] [tests] `PR body:A7`: Ticked, but the one test renders the legend only for Salve (tile) and Siphon (none); the hexagon… (PR #2160 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2160 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2160#issuecomment-7976404700). `PR body:A7`: [tests] Ticked, but the one test renders the legend only for Salve (tile) and Siphon (none); the hexagon, `n\|m`, two-hexagon and boxed-number entries, and the legend mounts in the opened card and reward preview, are never asserted.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Plain HEXAGON legend cases (Brimming, Full Tally); legend mount asserted in the opened card and reward preview (two-hexagon, n|m were already covered).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2687 -->
### [x] [tests] `PR body:A4`: Names `free-face.engine.test.ts`, which classifies faces but never renders a card; the component… (PR #2160 review, 2026-12-23)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2160 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2160#issuecomment-7976404700). `PR body:A4`: [tests] Names `free-face.engine.test.ts`, which classifies faces but never renders a card; the component test draws only three cards by name and its all-cards loop checks boxed text and the label, not that the right mark is present.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: All-lane-cards loop now checks the drawn mark (tile halves, hexagon count, multiplier glyph) against face.mark.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2695 -->
### [x] [tests] `narrate-tune.test.mjs:67`: A7 (the proposal holds diff, scores, agreement, three drafts) is proven only on `renderProposal`… (PR #2155 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2155 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2155#issuecomment-7972473103). `scripts/skill-tune/narrate-tune.test.mjs:67`: [tests] A7 (the proposal holds diff, scores, agreement, three drafts) is proven only on `renderProposal` output from a fake model; no test reads the committed `plan/ballots/tuning/narrate-2026-12-22.md` or `docs/reports/skill-tune/narrate-round.md`, so a malformed or missing staged file would pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Reads every committed narrate-*.md proposal (headings, Result line, three drafts) and checks narrate-round.md names an existing one.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2703 -->
### [x] [tests] `narrate-tune.test.mjs:39`: The only test of the real change set skips when `origin/main` is absent and returns with no… (PR #2155 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2155 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2155#issuecomment-7972473103). `scripts/skill-tune/narrate-tune.test.mjs:39`: [tests] The only test of the real change set skips when `origin/main` is absent and returns with no assertion when no narrate proposal is in the diff; `main()` (the refusal and the file writes) has no test, so A8 is enforced only by the pure `checkChangeSet` unit tests.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: main()'s write step is now writeRound(root, ...); tested in a scratch dir for the skill-changed refusal and for writing exactly the two files.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2727 -->
### [x] [tests] `story-consistency.test.mjs:1`: Acceptance A1 names this test as proof of the seven canon files, but it never reads… (PR #2136 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2136 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2136#issuecomment-7944101294). `scripts/story-consistency.test.mjs:1`: [tests] Acceptance A1 names this test as proof of the seven canon files, but it never reads `axiomancer-mechanics/content/story/canon/` (it checks only `plan/ballots/story-consistency.md` against game sources). It passes 7 of 7 with the canon folder deleted.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Asserts the seven canon files exist and are non-empty and the canon README has a table row for the other six.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2735 -->
### [x] [tests] `plan-check.mjs:1`: Acceptance A2 names `node scripts/plan-check.mjs` as proof the overview links the canon and… (PR #2136 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2136 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2136#issuecomment-7944101294). `scripts/plan-check.mjs:1`: [tests] Acceptance A2 names `node scripts/plan-check.mjs` as proof the overview links the canon and confirms the defaults. That script checks plan and spec shape and never reads `story-overview.md`, so it would not catch a missing link or an unconfirmed default.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: not actionable: the finding faults the proof named on merged #2136's acceptance line, which cannot change; the overview links the canon and carries T's confirmation.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2743 -->
### [x] [tests] `build-title-assets.test.mjs:15`: The test asserts only the exported `WORDMARK_FONT` constant and that a TTF exists; a wrong… (PR #2145 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2145 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2145#issuecomment-7952188717). `axiomancer-mobile/scripts/build-title-assets.test.mjs:15`: [tests] The test asserts only the exported `WORDMARK_FONT` constant and that a TTF exists; a wrong `fontfile` or font family in `renderWordmark` would still pass, and nothing renders or inspects `splash-icon.png`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Extracted wordmarkTextOptions() (same values) and asserted font family/size and fontfile. splash-icon.png's pixels are still not inspected (a byte comparison would depend on the libvips build).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2751 -->
### [x] [tests] `PR body:Acceptance A1`: A1 is ticked as "the splash wordmark is Uncial Antiqua", but the named test never renders the… (PR #2145 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2145 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2145#issuecomment-7952188717). `PR body:Acceptance A1`: [tests] A1 is ticked as "the splash wordmark is Uncial Antiqua", but the named test never renders the wordmark or checks the shipped PNG.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Exported renderWordmark; new test compares a fresh render with the shipped splash-icon.png; added to assets:check.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=2759 -->
### [x] [process] `lantern-deep.layout.ts:82`: The ld-8 blurb still says a Breakwater man "hangs in the jelly", but the node now draws the Green… (PR #2130 review, 2026-12-22)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2130 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2130#issuecomment-7942225911). `axiomancer-mobile/state/exploration-maps/lantern-deep.layout.ts:82`: [control] The ld-8 blurb still says a Breakwater man "hangs in the jelly", but the node now draws the Green Jelly or the Lampwright (`LD_ELITE_DRAWS`), so half of runs show a jelly blurb over a Lampwright fight. This file is not in the diff, so no inline comment.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-26: fixed: the blurb says he "hangs in the water", which fits the Green Jelly and the Lampwright both.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2767 -->
### [x] [tests] `lane-set.engine.test.tsx:155`: The draft-line test hands `laneLine` to `CombatRewardsOverlay` directly, and the store test checks… (PR #2122 review, 2026-12-22)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2122 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2122#issuecomment-7927958494). `axiomancer-mobile/state/presenters/__tests__/lane-set.engine.test.tsx:155`: [tests] The draft-line test hands `laneLine` to `CombatRewardsOverlay` directly, and the store test checks the slice separately. The `CombatEncounterPanel` to `VictoryScreen` to overlay hop is untested, so dropping either leaves every test green.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: the same render test, from the store's combatReward.laneLine through the panel to the victory screen offer, covers it.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2775 -->
### [x] [tests] `item-sprites.test.ts:1`: The two relic sprites moved from the ring placeholder to new PNGs and their labels changed, but no… (PR #2094 review, 2026-12-21)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2094 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2094#issuecomment-7923147398). `axiomancer-mobile/components/icons/__tests__/item-sprites.test.ts:1`: [tests] The two relic sprites moved from the ring placeholder to new PNGs and their labels changed, but no test changed. The existing tests check only that a sprite and a label exist, so they pass with the old relic-disarming-plea.png still wired in.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Pins the two relic labels and that each sprite is its own file.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2783 -->
### [x] [finding] `act1-playtest.ts:60`: The fight key, foe and level name only the first foe of an elite node (`bw-c1`, `bw-l4`, `bw-w5`… (PR #2101 review, 2026-12-21)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2101 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2101#issuecomment-7921424329). `axiomancer-mechanics/src/Game/act1-playtest.ts:60`: [a2:logic] The fight key, foe and level name only the first foe of an elite node (`bw-c1`, `bw-l4`, `bw-w5` draw one of 2 to 3); `arrive` runs the seeded draw, so the sheet can show numbers for a foe that does not open.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: A playtest fixture on a node that draws several foes now stages the ledger foe's payload (stagedEvent), so the fight that opens matches the sheet; new test checks every fight under three draw rolls.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2791 -->
### [x] [finding] `combat-playtest.mjs:220`: `record` rebuilds the rows from the current measured history, not the sheet T played; a refresh in… (PR #2101 review, 2026-12-21)
- category: finding
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2101 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2101#issuecomment-7921424329). `scripts/combat-playtest.mjs:220`: [a1:logic] `record` rebuilds the rows from the current measured history, not the sheet T played; a refresh in between can renumber rows and misattribute verdicts.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: `sheet` saves its rows and stamps to node_modules/.cache/combat-playtest-sheet.json; `record` reads that file (never the engine or the history) and refuses without one. Command doc says so.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2799 -->
### [x] [tests] `combat-playtest.test.mjs:1`: `main()` (sheet and record modes, the CLI spawn, the report write, `--dry-run`) has no test; only… (PR #2101 review, 2026-12-21)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2101 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2101#issuecomment-7921424329). `scripts/combat-playtest.test.mjs:1`: [tests] `main()` (sheet and record modes, the CLI spawn, the report write, `--dry-run`) has no test; only pure helpers are covered.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: main() and loadFights() exported with injectable deps; tests cover sheet, record, --dry-run, report write, missing sheet and flag, usage, and the CLI call/failure.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2807 -->
### [x] [debt] `status.mjs:52`: The `- Ballots seen: <ids>` line a `## Ruling` must carry is documented only in status.mjs and its… (PR #2102 review, 2026-12-21)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2102 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2102#issuecomment-7921407790). `scripts/skill-tune/status.mjs:52`: [a1:seams] The `- Ballots seen: <ids>` line a `## Ruling` must carry is documented only in status.mjs and its tests (not in the spec, `plan/ballots/README.md`, `docs/lane-creator-drafting.md` or the card-round staging). A ruling written without it makes `lastRuledCardProposal` throw and crashes step 5 of /lane-creator; a ruling on the A/B results that omits the two A/B ballot ids counts those slots as new forever.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: step 5 of `.claude/commands/lane-creator.md` says a tuning round's `## Ruling` carries the `- Ballots seen:` line and why.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2815 -->
### [x] [tests] `card-reserve.test.mjs:24`: `parent-tests` reports could-not-fail: the new loop only copies the pages the live ledgers' `page:`… (PR #2102 review, 2026-12-21)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2102 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2102#issuecomment-7921407790). `scripts/skill-tune/card-reserve.test.mjs:24`: [tests] `parent-tests` reports could-not-fail: the new loop only copies the pages the live ledgers' `page:` keys name, adds no assertion, and passes on the parent. No test pins the new A/B keys or pages (id coverage, shuffle, no leaked "new"/"original" or old ids; the Playwright check is not committed).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: One test over both committed A/B pages and keys: half of each slot new, order shuffled, no new/original in shown card text, only known CARDS fields, why not rendered, no old ids.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=2823 -->
### [x] [finding] `content.ts:942`: The Beacon Crags stair prompt says "I have counted them" without placing the count before the fall, as its siblings at 829 and 1137 now do (PR #2088 review, 2026-12-21)
- category: content
- impact: 4
- ease: 9
- detail: LOW from the `pass` verdict on #2088 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2088#issuecomment-7899497267). `axiomancer-mechanics/src/World/MapEvents/content.ts:942`: the narrator never left the Deep (spec 317 ruling R1), so a count made on this stair has to be one he made before the Lamp fell. Swaps CH1-07 and CH1-12 reworded the other two stairs to say so; this one was missed.
- next: `/iterate`: reword in the voice of the CH1-07 and CH1-12 swaps, then update `narrative.md` and `narrative-extract.json`.
- closed 2026-12-26: fixed: "I counted them before the Lamp came down", so the count stands before the narrator stayed in the Deep.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=2831 -->
### [x] [finding] `hazard.content.ts:174`: The Rising Water now comes "in over the rock", but its safe note, route names and id still describe an interior gallery (PR #2088 review, 2026-12-21)
- category: content
- impact: 4
- ease: 7
- detail: LOW from the `pass` verdict on #2088. `axiomancer-mechanics/src/World/Hazard/hazard.content.ts:174`: swap CH1-35 moved the scenario onto the open reef (SC-36), but `safeBoardNote` "wade the long gallery before it fills", `safeRouteName` "THE LONG GALLERY", `riskRouteName` "THE DROWNED DOOR" and the id `flooded-undercroft` still put it indoors. Keep the id, since saves and tests key on it; reword the three display strings only.
- next: `/iterate`: reword the three strings, re-run check-prose and hazard.engine.test.
- closed 2026-12-26: fixed: THE LONG REEF and THE DROWNED GAP, with their note and the one line that still named a door; the id stays.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2839 -->
### [x] [tests] `CombatCombatantPane.lamplighter.test.tsx:31`: The test cannot fail; the #2088 diff only renamed its fixture and titles (PR #2088 review, 2026-12-21)
- category: tests
- impact: 3
- ease: 8
- detail: LOW from the `pass` verdict on #2088. `axiomancer-mobile/components/combat/encounter/__tests__/CombatCombatantPane.lamplighter.test.tsx:31`: the test passes on the merge base too. The Glass-Boy name is pinned by the Enemy engine tests, so this pane test should pin something of its own: the lamp tooltip in `combat-encounter.engine.ts:2238`, read through the pane, or nothing.
- next: `/iterate`: make it fail on the merge base, or delete it.
- closed 2026-12-25: not reproduced: the test asserts the frame rows for idle, attack, struck and reduced motion, so it can fail; only the #2088 rename could not.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2871 -->
### [x] [process] `2026-12-20-oracle-diff.md:56`: NC-06 (class A, Half-Taken spared) has no SC row in the ballot and is not listed under "Findings… (PR #2085 review, 2026-12-20)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2085 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2085#issuecomment-7886919143). `docs/reports/narrative/2026-12-20-oracle-diff.md:56`: [control] NC-06 (class A, Half-Taken spared) has no SC row in the ballot and is not listed under "Findings not filed as rows", so the claim that confirmed findings are rows SC-25 to SC-52 drops it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: NC-06 is listed under "Findings not filed as rows", with CH1-24 as what closed it.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2879 -->
### [x] [tests] `narrative-extract.test.mjs:28`: Nothing runs `--check` against the committed narrative.md or the CLI exit path, and the… (PR #2085 review, 2026-12-20)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2085 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2085#issuecomment-7886919143). `scripts/narrative-extract.test.mjs:28`: [tests] Nothing runs `--check` against the committed narrative.md or the CLI exit path, and the missing-line test has no altered-line case; its escape replace is a no-op, so the "1,341 of 1,341" claim is not guarded.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Escape now reaches missingFrom, added an altered-line case and a --check CLI test (exit 0 and 1) against a temp file.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2887 -->
### [x] [tests] `charcoal-wood.engine.test.ts:165`: The `[content]` sweep is the only check on the tower and hermit cache actions, the cw-6 actions and… (PR #2074 review, 2026-12-20)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2074 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2074#issuecomment-7882626018). `axiomancer-mechanics/src/World/e2e/charcoal-wood.engine.test.ts:165`: [tests] The `[content]` sweep is the only check on the tower and hermit cache actions, the cw-6 actions and the camp, hazard and rest lines; they could be empty, duplicated or swapped and it would pass. Nothing names `CW_TOWER_CACHE_ACTIONS`, `CW_HERMIT_CACHE_ACTIONS` or Caleb Sowerby's camp line.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: cw-2 and cw-13 cache actions are now asserted slot by slot with toEqual, replacing the whole-JSON toContain entries.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2895 -->
### [x] [tests] `charcoal-wood.engine.test.ts:149`: The PR says T's cw-6 cave lines are kept word for word and that T's locked passage is the cw-19… (PR #2074 review, 2026-12-20)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2074 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2074#issuecomment-7882626018). `axiomancer-mechanics/src/World/e2e/charcoal-wood.engine.test.ts:149`: [tests] The PR says T's cw-6 cave lines are kept word for word and that T's locked passage is the cw-19 fight line, but the other fights get only a truthy check, so rewording either would pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Added the cw-19 fight line to the word-for-word table.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2903 -->
### [x] [tests] `village-keepers.test.ts:62`: Per-village lookup is tested only at the selector. (PR #2079 review, 2026-12-20)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2079 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2079#issuecomment-7881752099). `axiomancer-mobile/state/presenters/__tests__/village-keepers.test.ts:62`: [tests] Per-village lookup is tested only at the selector. No screen-level test renders the village counter or blacksmith on a keeper node, so a dropped `world` argument in `useVillageCounter` or the blacksmith screen would pass every test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: already fixed on main: `smiths-iron-trade.SI1f.test.tsx` renders the Shop and Blacksmith screens and asserts each node's own keeper line.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2911 -->
### [x] [tests] `village-keepers.test.ts:100`: `chapterCompleteChapterName` is asserted as a bare function. (PR #2079 review, 2026-12-20)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2079 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2079#issuecomment-7881752099). `axiomancer-mobile/state/presenters/__tests__/village-keepers.test.ts:100`: [tests] `chapterCompleteChapterName` is asserted as a bare function. No test covers the chapter-complete screen calling it with the map being left, so reverting to the fixed constant would pass.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Screen case with the current map charcoal-wood asserts THE CHARCOAL WOOD.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2919 -->
### [x] [tests] `aftermath-lines.engine.test.ts:52`: The full-roster guard checks only that each A7 field is non-empty; spec A7's clause that no foe's… (PR #2078 review, 2026-12-20)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2078 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2078#issuecomment-7881591644). `axiomancer-mechanics/src/Enemy/e2e/aftermath-lines.engine.test.ts:52`: [tests] The full-roster guard checks only that each A7 field is non-empty; spec A7's clause that no foe's lore names another creature has no test.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Added a full-roster case: no foe's lore names another creature, with an exact list of the five existing mentions of the Creditor and the Beaconward.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2927 -->
### [x] [tests] `combat.signature.test.ts:283`: Nothing pins the six new descriptions or the Lee Shore, Borrowed Light and Stand the Tide names… (PR #2072 review, 2026-12-20)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2072 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2072#issuecomment-7881230559). `axiomancer-mechanics/src/Combat/combat.signature.test.ts:283`: [tests] Nothing pins the six new descriptions or the Lee Shore, Borrowed Light and Stand the Tide names; blood-price.engine.test.ts and CombatEncounterPanel.screen-events.test.tsx pass on the parent (could-not-fail).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Table test pins name and description of the three Blood Price and three Defender signatures as they are today.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2935 -->
### [x] [tests] `hazard-stakes.engine.test.ts:43`: The call-site wiring that passes the place in (`app/hazard/index.tsx`, `HazardPuzzleNodeBoard.tsx`)… (PR #2063 review, 2026-12-20)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2063 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2063#issuecomment-7873104308). `axiomancer-mobile/state/presenters/__tests__/hazard-stakes.engine.test.ts:43`: [tests] The call-site wiring that passes the place in (`app/hazard/index.tsx`, `HazardPuzzleNodeBoard.tsx`) is not covered; reverting either leaves tests green
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Three-round board on bw-h4 asserts the place title and hazard subtitle (puzzle half was already covered).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2952 -->
### [x] [tests] `plan-marked-scripts.test.mjs:28`: `parent-tests` reports could-not-fail: all three cases pass on the merge base. (PR #2036 review, 2026-12-18)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2036 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2036#issuecomment-7835132140). `scripts/plan-marked-scripts.test.mjs:28`: [tests] `parent-tests` reports could-not-fail: all three cases pass on the merge base. Acceptance A5 (the deviations row for the settled view's footgun check) names only this test, but `settled.mjs` is already named in two other rows, so the test cannot show that the new row exists. A6 is covered in kind by the scratch-copy case, which does fail when a marked script is unlisted.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Asserts the deviations row for the settled view's footgun check exists and names settled.mjs and footgunsRefusal.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2960 -->
### [x] [tests] `report.test.mjs:27`: A28's "a run writes the report" branch in `run.mjs` (full run writes, chosen ids do not) has no… (PR #2030 review, 2026-12-17)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2030 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2030#issuecomment-7823381928). `scripts/probe/report.test.mjs:27`: [tests] A28's "a run writes the report" branch in `run.mjs` (full run writes, chosen ids do not) has no test; inverting the `only.length` guard passes every test
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: The only.length guard moved into finishRun() in report.mjs, used by run.mjs; both branches are tested and run.mjs is pinned to it.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2977 -->
### [x] [process] `state.mjs:117`: A ticked AUDIT row with no ISO date in its text is now skipped by `compact` and never moved by the… (PR #2021 review, 2026-12-17)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2021 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2021#issuecomment-7822770337). `scripts/plan/state.mjs:117`: [control] A ticked AUDIT row with no ISO date in its text is now skipped by `compact` and never moved by the prune (`blockDate` is null), so it stays forever; `compact` used to delete it by blame date. Two such rows exist today.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: prunesTickedRows now takes the row text and only claims a ticked row that carries an ISO date, so compact drops an undated one by blame date again after 30 days (git keeps it; it is not copied to ARCHIVE-queues.md).

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2985 -->
### [x] [tests] `plan-prune.test.mjs:350`: The A6 test calls `compactText` with `file` directly; no test covers `main`'s `file: rel` argument… (PR #2021 review, 2026-12-17)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2021 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2021#issuecomment-7822770337). `scripts/plan-prune.test.mjs:350`: [tests] The A6 test calls `compactText` with `file` directly; no test covers `main`'s `file: rel` argument, so dropping it would leave every test green.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Runs state.mjs main compact --write on a temp tree and asserts the old ticked AUDIT row stays.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=2993 -->
### [x] [tests] `loop-pr.test.mjs:1732`: The test is titled `land:` but never calls `land`; the call-site wiring and the `!number` guard are… (PR #1989 review, 2026-12-17)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1989 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1989#issuecomment-7822366869). `scripts/loop-pr.test.mjs:1732`: [tests][control] The test is titled `land:` but never calls `land`; the call-site wiring and the `!number` guard are untested.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: already fixed on main: "land: a REST fallback reply with no PR number throws the intended error" calls `land()` and covers the `!number` guard.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=3001 -->
### [x] [tests] `plan-check.test.mjs:316`: Only one pending file edits the list; the carried-forward `list`, the held-file filter and the… (PR #2013 review, 2026-12-17)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #2013 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/2013#issuecomment-7822388112). `scripts/__tests__/plan-check.test.mjs:316`: [tests] Only one pending file edits the list; the carried-forward `list`, the held-file filter and the `catch { continue }` path (missing or doubled old text) are not exercised, so a mutation of any of them stays green.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: New test: two footgun edits where only the carried-forward list trips the cap, a held file with an over-cap edit, and missing/doubled old text.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=3009 -->
### [x] [process] `CRITIQUE.md:495`: 495 of 500 lines, with every remaining banner under MIN_AGE; the next pass goes over budget. (PR #1997 review, 2026-12-17)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1997 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1997#issuecomment-7812791196). `plan/CRITIQUE.md:495`: [control] 495 of 500 lines, with every remaining banner under MIN_AGE; the next pass goes over budget. The spec budget for CANDIDATES (900) disagrees with `BUDGETS` (1900).
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: already fixed on main: CRITIQUE's budget is 700 lines (`BUDGETS` in `scripts/plan-prune.mjs`) and the file stands at 601.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=3017 -->
### [x] [debt] `loop-land.mjs:179`: The guard is only in `land()`; skills/plot.md, iterate.lanes.md and march.lanes.md open PRs with a… (PR #1986 review, 2026-12-17)
- category: debt
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1986 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1986#issuecomment-7797620793). `scripts/loop-land.mjs:179`: [a1:seams][control] The guard is only in `land()`; skills/plot.md, iterate.lanes.md and march.lanes.md open PRs with a raw `gh pr create`, so the footgun is marked guarded while those paths are not.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: New `loop-land.mjs check` subcommand runs attributionIn on a title and body file; every raw gh pr create block in the three skills runs it first with `|| exit 1`. The check is skill-enforced, not a hook.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=3025 -->
### [x] [tests] `pr-retro.test.mjs:191`: `dryRun` changed (label filter dropped, `created: RETRO_ALL_FROM`) and no test covers it; restoring… (PR #1957 review, 2026-12-16)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1957 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1957#issuecomment-7752188913). `scripts/pr-retro.test.mjs:191`: [tests] `dryRun` changed (label filter dropped, `created: RETRO_ALL_FROM`) and no test covers it; restoring the filter would pass the suite.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: New --dry-run test with a stubbed gh: an unlabelled merged PR with no Retro line is reported fail.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=3033 -->
### [x] [tests] `quest.engine.test.ts:58`: The giver-line case asserts the description the fixture already carries, so it passes on the… (PR #1925 review, 2026-12-16)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1925 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1925#issuecomment-7705571567). `axiomancer-mobile/state/presenters/__tests__/quest.engine.test.ts:58`: [tests] The giver-line case asserts the description the fixture already carries, so it passes on the parent; nothing proves the `[content]` fallback is gone.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: no change needed: `QuestPayload.description` is required and `node-lines.test.ts` pins every quest node authoring one; there is no fallback left to test.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=3041 -->
### [x] [tests] `village.engine.test.ts:259`: The `hostLine` assertion passes on the parent because the fixture now supplies a description; no… (PR #1925 review, 2026-12-16)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1925 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1925#issuecomment-7705571567). `axiomancer-mobile/state/presenters/__tests__/village.engine.test.ts:259`: [tests] The `hostLine` assertion passes on the parent because the fixture now supplies a description; no village without one is exercised.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: no change needed: `VillagePayload.description` is required and `node-lines.test.ts` pins every village node; the case asserts two different descriptions pass through.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=3049 -->
### [x] [tests] `node-lines.test.ts:16`: `could-not-fail` against the merge base (declared guard test); it walks pool payloads only and… (PR #1925 review, 2026-12-16)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1925 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1925#issuecomment-7705571567). `axiomancer-mechanics/src/World/MapEvents/node-lines.test.ts:16`: [tests] `could-not-fail` against the merge base (declared guard test); it walks pool payloads only and never calls the presenters, so a returning presenter fallback would not be caught.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Added presenter assertions that a village or quest node with no authored line produces no fallback text.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=3057 -->
### [x] [process] `plot.md:242`: `pr-retro.mjs` reads `lesson:`/`needs-t:` slugs from the checkout holding the script; the snippet… (PR #1955 review, 2026-12-15)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1955 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1955#issuecomment-7748888018). `skills/plot.md:242`: [control] `pr-retro.mjs` reads `lesson:`/`needs-t:` slugs from the checkout holding the script; the snippet creates the branch in a separate worktree with no `cd`, so a new lessons row on the plot branch fails locally while the gate passes it.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: the section 7.1 snippet of `skills/plot.md` moves into the worktree before it runs `pr-retro.mjs`.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=3065 -->
### [x] [tests] `retro-report.test.mjs:93`: No test runs retroReport with prs set or checks describeReport's PR lines or the skipped note (PR #1954 review, 2026-12-15)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1954 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1954#issuecomment-7745934722). `scripts/plan/retro-report.test.mjs:93`: [tests] No test runs retroReport with prs set or checks describeReport's PR lines or the skipped note
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Asserts describeReport's PR lines and the skipped note, and retroReport's prs with and without PRs.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=3073 -->
### [x] [tests] `ballot-kit.test.mjs:432`: The shell's exclusivity `change` handler, the `slotLine` glue and the `mount()` collect and restore… (PR #1914 review, 2026-12-09)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1914 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1914#issuecomment-7557336837). `scripts/ballot-kit.test.mjs:432`: [tests] The shell's exclusivity `change` handler, the `slotLine` glue and the `mount()` collect and restore of liked ticks and reasons have no behavioural test; only `cardVerdictLine` and the draft round trip are covered.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: already fixed on main: `ballot-kit.test.mjs` drives the shell's change handler and `slotLine` on a fake page, and boots `mount()` to assert collect and restore.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=3081 -->
### [x] [process] `card-round.mjs:146`: keptWins judges a 2-card order with no worked examples, not the judge the 50% floor certified; also… (PR #1890 review, 2026-12-07)
- category: process
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1890 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1890#issuecomment-7492650677). `scripts/skill-tune/card-round.mjs:146`: [control][a1:logic] keptWins judges a 2-card order with no worked examples, not the judge the 50% floor certified; also an unparseable reply (-1) counts as "draft not beaten" and inflates scores.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: keptWins passes pickExamples(records, r.family) to the judge, and an unreadable reply stops the round (nothing kept) instead of counting as 'draft not beaten'. Existing fake judges now read only the judged slot and the fixture has a third family.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=3089 -->
### [x] [tests] `status-depth-selectors.engine.test.ts:108`: Only the empty case is pinned; `getActiveDotAmplifications` and the combo path stay but no test… (PR #1861 review, 2026-12-07)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1861 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1861#issuecomment-7464030954). `axiomancer-mechanics/src/Combat/e2e/status-depth-selectors.engine.test.ts:108`: [tests] Only the empty case is pinned; `getActiveDotAmplifications` and the combo path stay but no test drives a live combo.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Added a case that registers a temporary amplify_damage interaction and asserts both getActiveDotAmplifications and getActiveDotTotal; removes it in finally.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=3097 -->
### [x] [tests] `PIERCE"`: The line names no test or script that asserts the engine kind, flag or state is gone; only the… (PR #1861 review, 2026-12-07)
- category: tests
- impact: 5
- ease: 5
- detail: MED from the `pass` verdict on #1861 (https://github.com/no-trbl-2-u/Miserere-mei-deus/pull/1861#issuecomment-7464030954). `PR body:Acceptance "Engine faces RIPOSTE/FORETELL/PIERCE"`: [tests] The line names no test or script that asserts the engine kind, flag or state is gone; only the glossary half is backed (`keywords.test.ts`). The "no `debuff_bleed`" line is likewise unbacked, and `debuff_bleed` strings remain in `hazard-pattern-combat.engine.test.ts:166` and `tooltip.engine.test.ts:200`.
- next: `/iterate`: verify the finding on `main`, fix it or close it as not reproduced.
- closed 2026-12-25: fixed: Replaced the stale debuff_bleed strings in the two named tests, added an assertion that debuff_bleed is not in the library, and removed the orphaned FORETELL comment in actions.ts. The engine-kind half was already backed by keywords.test.ts.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-25 line=3203 -->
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

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=3247 -->
### [x] [contract] Two review-pipeline gaps: a merge-job race, and no checks on a stacked PR (session ccfe163b, 2026-12-24)
- category: contract
- impact: 5
- ease: 5
- next: T call, the pipeline is T's. (1) On #2262 `gh pr merge --auto` failed "Pull request is in unstable status" because the PR's checks had already finished; one re-run merged it; a retry or a plain merge on that refusal would close it. (2) A PR stacked on a branch in review (`skills/next/land.md` §4) gets no verify check and no review when GitHub retargets it to `main` (that fires `edited` only); #2260, #2261, #2263 to #2266 and #2268 each needed a merge of `main` and a push. ([loop-call] for T: a pipeline change.)
- closed 2026-12-26: fixed, held for T's merge: (1) a refused `--auto` whose checks have ended asks for the same merge at once, pinned to the reviewed head; (2) `pr-resolve`'s scan merges `main` once into a PR no review check ever ran on, so its checks start.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/AUDIT.md section=Pending date=2026-12-26 line=3267 -->
### [x] [debt] Three loose ends the Chapter 1 pilot's builders reported (session ccfe163b, 2026-12-24)
- category: debt
- impact: 3
- ease: 6
- next: fix or rule out each. (1) The run log writes a finished errand inside `turnInQuestStep`, so a questline whose last step pays on victory or on arrival would log none (none shipped does; reported by #2258's builder, not checked again). (2) The `/combat-playtest` sheet's link for bw-k2 deals the ten opening cards, which win about 1% against the Saint since #2266, so a verdict from that row misleads: give the row a drafted deck at level 9, as the "Fight the Saint Beneath at level 9" link in #2266's body does. (3) In a cloud session `verify:visual` cannot start (the image lacks `chromium_headless_shell-1228`: the `playtest-chrome-mismatch` trap at a second entry point), and the mobile verify runs past the 600 second foreground limit, so the builders ran its legs one at a time, jest in three shards, and left the pictures to CI.
- note 2026-12-25: partly fixed: (1) ruled out, with a test that every authored questline ends on a turn-in; (3) `smoke-screens` retries once on the image's chromium, with a warning, when the pinned build is missing (the 600 second limit is the session's, untouched). Still open: (2) is T's call: the #2266 link fights the Saint at level 9 but the ledger now meets bw-k2 at level 8, and it would write a deck snapshot into the playtest sheet.
- closed 2026-12-26: fixed, held for T's merge: (2) the sheet's bw-k2 link now deals the 26 cards, stats and gear a simulated run brought to him at level 8, the level the ledger meets him at. The link carries that deck, and the sheet says so.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/notes.md section=- date=- line=1 -->
Defaults taken: a fight Back takes away in a browser starts over, as after a reload; Back out of a won fight's spoils leaves them, as today (339.4 keeps the pick), and now frees the map; Back out of the Labyrinth stays as it is, since the spec does not name it. The saves, settings, foes and story screens' own back buttons get the same way out.

Default taken: the stopped sound is answered in the audio seam, on the player's own element, and not by its message in the crash handler, because Safari gives an aborted request the same words. The crash handler is unchanged.

Built inline by the lead. Defaults taken: open question 2 (a floor of 6 rows) as written. When GitHub does not answer, the lane is not due, since a sweep lands by pull request and a second one could start on a day that had its own. The row count is read before GitHub is asked, so a short queue costs no call. The six rows are counted in the one area the pick would take, not over the whole queue. The day is the UTC day, as the branch name's date is.

Built inline by the lead. Defaults taken: open question 3 (a foe's level counts as a ledger move too) as written. The table has a spread column, since one fight and deck can drift on several spreads. The title counts cells, so two metrics of one cell are one cell and two table lines. The table stops at 100 lines and the commit list at 30, each saying how many it leaves out, so one broad change cannot put AUDIT over its size budget. Merge commits are left out of the commit list. A report made again on a newer main reuses the open issue that names the same measured commit. The workflow's report job now checks out the whole history, which the commit list needs. A history line from before the levels were recorded is compared as before.

Defaults taken: open questions 3 and 4 accepted (damage by card and Best card leave the defeat screen; the new words ship as drafts). The screen keeps the combat-summary and combat-summary-close ids so the walk and e2e drivers still end a fight on them. A turn "the foe lost" reads as a turn the foe did not act. The defeat-panel baseline is re-stamped by CI.

Built inline by the lead. The spec names no screen for a pick with no fight behind it, so a small route (`/card-reward`) shows the same draft the victory screen shows, with no new words. `OwedRewardGate` opens it on the map, or in the Labyrinth for a run saved there, and opens it again if a back press leaves it unanswered. An elite's relic was already kept in the satchel; its screen now comes back too, once. The pick is written when it is rolled, with the win already in the state; a win whose whole reward is a relic now saves as well. A lane piece an elite drops beside the cards is still only kept, not shown again: the spec does not name it. Additive field, `GAME_STATE_VERSION` did not move.

Defaults taken: `ticked` is a `run` dependency (run must know the echoes before it calls `write`); name matching is case-sensitive substring on the test path, base name and tested file. The git lookup in `ticked()` finds the merge by subject in 300 first-parent commits and returns none (files as before) when it cannot. The root test `measured-land` fails only in this sandbox (`safe.bareRepository`), unrelated.

Built inline by the lead. Defaults taken: open question 4 (not draining past 60 open rows with more filed than closed) as written. The last 7 days are the 7 finished UTC days; today's rows so far are printed beside them and not counted in the line. A day needs a commit from before it began, so the day of a clone's first commit is not measured either. A row folded away or cut counts as closed, and a reopened one as filed, so filed less closed is always the move in the open count. The line opens the Needs you panel, which the public site holds back; when the queue is not draining that panel is the entry's first section. The review of 340.3 asked that Sweep mode say its branch date is the UTC day; it does now. If 340.1 merges after this one, its close is the spec's last and has no `absorb:` line, so settle will hold it until it gets one.

Defaults taken: the words and sentences of the spec's table shipped as drafts for T to edit on this PR. Where the engine and the table differ the engine won: TURN counts a blocked die as an unspent one, and a major CONVERT turns every blocked die, spent or not. A yellow die prints "+1 YELLOW DIE" when it is a half's only effect and "+1 ◆" beside others. The close-up now grows to fit its sentences, and the "Play free" rules line under each half may want merging with the new sentence in 341.5.

- One goal with a total below zero: the points owed come off the other kind's pieces, so the road is whole exactly when the goal is reached.
- One goal overfilled: steps keep their ground and lamps give way.

- The undrawn cards of each side sit at its foot, so no gap opens between two named cards.
- A side that already holds four sends its next card across. None of the seven hazards needs it.

- River meadow stands on the toll bridge's painting until T paints a meadow, as the spec says.

Defaults taken: open question 3 accepted (the two lines ship as drafted; T edits them on this PR). "Too far" is said only when a walk from here really reaches the place beside it (the engine's `roadReachable`); with an elite back on the only road, a place beyond it says no road leads there, since "walk to the place beside it" could not be followed. The spoken label of a far visited place now says "a road back", as a neighbour's does, because its tap walks there. The unshown map legend keeps its word SEALED for the mark.

Defaults taken: `bends` holds a list of points for each road, not the one point the contract drew, because the Root Graveyard to Rock Chapel road has to pass two places on opposite sides. Six roads bend: two on the Breakwater, two on the Charcoal Wood, two on the Beacon Crags. Each clears every place by 35 units or more. A road's line is now sampled in one place (`components/exploration/roadPath.ts`, `pointAlong`), so anything set on a road later follows the bend.

Defaults taken: the heal is measured after the mend, so a scarred player at full VITAE gets the limit back filled (95 of 95 becomes 100 of 100). A rest place still measures its heal before the mend; its numbers are unchanged. `villageRestQuote` now takes the run's flags, so no caller can quote a rest without reading the scar. No new words: the counter prints the heal it already printed.

Built inline by the lead. Defaults taken: the card families' lines are empty with nothing in their place (default 3 of the spec). A state chip with no number prints no span line in its popup. ANY/WILD breaks at the slash by a zero-width space. A lingering effect's summary row counts no plays.

- The place's own line and the stat-unlock line show over the stakes card until 341.8 moves them into it.
- A used die already leaves the post; its slot stays until 341.6 closes the gap.
- Card names print in upper and lower case on the flat card, as in the picture.

Built inline by the lead. Defaults taken: `playCombatCard` still refuses a Barnacle, so the app cannot charge the price before 339.6 shows it; the sim's player keeps two Barnacles and does not pay into a lethal hit while a card still fits its hand. With a Barnacle payable at 15 the run-sim bots beat the Saint in nearly every run, so his two late attacks were raised with it: Tithe of the Drowned 3 to 14 damage per card, Pull Under 16 and 24 to 32 and 48. Eight run-sim bots, 799 runs, one retry counted: 69% (main 69%, 15 VITAE without this change 96%). A foe may add at most 3 BARNACLE in one move, or A2 breaks.

Built inline by the lead, on 339.1's branch. Defaults taken: the staged button reads "SACRIFICE 15" without "APPLY", which would not fit the 112pt ribbon (146pt of text in 109pt of room, measured from the font file); the spoken label says Apply. A Barnacle always stages, whatever the tray holds. Its own cost note says it takes what is there and leaves 1, where the SACRIFICE gloss says an unpayable line is refused. The Pledge reached the same placeholder and now prints its own sentence.

- The road's height comes from every card the hazard can show, all of them open, so it does not change while a hazard is played.
- The road shows 294 of its 303 high at its shortest; twelve open cards need the rest.
- A side takes up to half of the cards once there are more than eight, so twelve make two columns of six.
- `crowd` and `crowd-13` in the hand gallery are the test hands of A15.

<!-- plan-prune end -->

<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-12-16 line=64 -->
> **[critique pass 131, 2026-12-16, commit 763296f58] Unattended `/march`
> tick.** `critique:drive` (§3.5), mobile 375x812 and desktop 1280x800,
> 38 screens, 0 nav trouble, 0 console/page errors. Read mobile title,
> onboarding, combat-board, exploration hub, satchel and quest, and the
> desktop combat-board. Only the already-filed hand-card DEAL/GUARD/
> VULNERABLE cut-off at mobile width (whole at desktop) reconfirmed, not
> re-filed; the quest fixture text is known placeholder content.
> `deploy:check`: no verify-* workflow for HEAD (plan-only). Zero fresh
> findings this pass.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-12-14 line=74 -->
> **[critique pass 130, 2026-12-14, commit 1604344c3] Unattended `/march`
> tick.** `critique:drive` (§3.5), mobile 375x812, 19 screens, 0 nav
> trouble, 0 console/page errors. Read the title and combat-board captures.
> Only the already-filed hand-card DEAL/GUARD/VULNERABLE text cut off at
> hand width reconfirmed, not re-filed. `deploy:check`: no verify-* workflow
> for HEAD (plan-only). Zero fresh findings this pass.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-12-04 line=81 -->
> **[critique pass 129, 2026-12-04, commit 9d0d035ce] Unattended `/march`
> tick.** `critique:drive` (§3.5), mobile 375x812 and desktop 1280x800,
> 38 screens, 0 nav trouble, 0 console/page errors. Read mobile combat
> intro, exploration hub and quest; the "[content]" lines and the quest
> fixture text are known placeholder content. Zero fresh findings.

<!-- plan-prune end -->
<!-- plan-prune begin file=plan/CRITIQUE.md section=- date=2026-12-03 line=87 -->
> **[critique pass 128, 2026-12-03, commit 05812a92c] Unattended `/march`
> tick.** `critique:drive` (§3.5), mobile 375x812 and desktop 1280x800,
> 38 screens, 0 nav trouble, 0 console/page errors. Read the desktop
> title and combat-board captures; card text (DEAL/GUARD/VULNERABLE) reads
> whole at desktop width. `deploy:check`: no verify-* workflow for HEAD
> (plan-only). Zero fresh findings this pass.
<!-- plan-prune end -->
