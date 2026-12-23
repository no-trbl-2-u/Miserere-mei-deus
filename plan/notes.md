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
