# Skill: consolidate

> **The memory curator.** One tick a month: compact the loop's
> durable memory (`plan/bearings.md`, `plan/CRITIQUE.md`,
> `plan/reflexes.md`, and a read of `identity/footguns.md`) so the context tax of
> "read first" files stays flat while the project grows.
> Curation only — meaning is never changed, decisions are never
> re-litigated, and anything ambiguous stays put.

For this verb that means: compaction records the revamp's
decisions (D46–D83) and R11's (D84–D90) as standing, and never trims
a passage in a way that revives a retired steward, agent or content
route. Its commits are plan-only and land as a `review:plan-only` PR (Step 7).

## 1. Purpose

Every skill's Step 0 reads `plan/bearings.md` and
`plan/reflexes.md`; `/iterate` drains `plan/CRITIQUE.md`;
`/expand` mines it. These files only ever grow — resolved
critique rows pile up, bearings prose gets superseded a
paragraph at a time, footguns duplicate each other in different
words. Unbounded growth is a tax on every future tick. This
verb is the garbage collector: it merges and prunes
**without changing what the memory says**.

## 2. Invocation

```
/consolidate                 # the full monthly pass
```

Runs from `.github/workflows/consolidate.yml` (monthly) or by
hand. Never dispatched by `/march` — like `/digest`, it is its
own loop shape with its own cadence.

## 3. The procedure

1. **Sync:** `git pull --ff-only`. Record the before-sizes:

   ```bash
   wc -l plan/bearings.md plan/CRITIQUE.md identity/footguns.md plan/reflexes.md
   ```

2. **CRITIQUE.md — prune the closed.** The old pass banners are
   moved by the scripted prune below. It leaves `## Done` rows
   alone: `node scripts/plan/state.mjs compact --write` drops
   those closed more than 30 days ago (git keeps them).
   Nothing is deleted by hand. The
   `## Pending` section's open rows are never pruned. Recurring findings (same defect observed
   across ≥3 passes, e.g. a spacing nit that re-fires every
   pass) are collapsed to ONE row: keep the latest
   observation and the suggested fix, fold the prior
   occurrences into a single `- history:` line of pass numbers
   and commits. The metadata header (`> Last pass / Pass
   count`) is `/critique`'s — do not touch it.

   <!-- miserere:local: the queue-file prune is scripted, never a model's judgment (spec 209, 209.3), kept by every sync -->
   **Queue files — run the scripted prune.** `node scripts/plan-prune.mjs --dry-run`
   prints the counts; then `node scripts/plan-prune.mjs` moves, byte for byte, the
   finished and old rows (ticked `plan/AUDIT.md` rows, `plan/CANDIDATES.md` items under
   Rejected and Considered, `plan/CRITIQUE.md` pass banners, the oldest lines of
   `plan/notes.md` past 150) to `plan/ARCHIVE-queues.md`. Never move one by hand: an open
   row and a row with no readable date never move; a ticked AUDIT row moves once old enough,
   under whatever heading it sits. This is the one
   exception to rule 4 (git is the archive): `plan/ARCHIVE-queues.md` is append-only and
   exempt from every size budget. The budgets and ages are exported constants of the
   script (`BUDGETS`, `AGES`, `NOTES_CAP`). `node scripts/check-plan-size.mjs` (in the root `npm test`) fails a queue file over its `BUDGETS` line count and says "run /consolidate"; the lint runs through `scripts/check-plan-size.test.mjs` in the root suite. Put the script's counts in the pass log (step 6).
   `.github/workflows/plan-prune.yml` runs the same script weekly with no model and commits only when something moved, so a pass here finds the queue files already pruned.
   <!-- /miserere:local -->

3. **bearings.md — compact the prose, not the contract.**
   Three legal moves, applied section by section:

   - **Merge** — two passages saying the same thing in
     different words become one (keep the clearer phrasing).
   - **Prune** — passages describing things that no longer
     exist (check against the tree before deleting; a stale
     path reference is prunable, a decision record is not).
   - **Tighten** — narrative that has become common knowledge
     (already restated in `AGENTS.md` or a skill's contract)
     becomes a one-line pointer to the canonical home.

   Sections marked **locked** (`Stack`, `URL / API / CLI
   contract`) and `## Decisions standing for the autonomous
   loop` are load-bearing records: entries there may be
   *reformatted*, never merged away, weakened, or summarized
   into ambiguity. When in doubt, leave the passage alone —
   an over-long bearings file is a tax; a lossy one is a bug.

4. **footguns.md + reflexes.md — one memory (D212).** What a Retro
   learns is a line of `identity/footguns.md`; there is no other
   lessons list. Settle writes that file and keeps its budgets (Open
   at most 30, Watch at most 60), and plots the automation of an open
   line seen twice, so this pass never edits it by hand.

   - Find duplicate footguns (same behavioral change, different
     incidents) and merge each pair through a pending file's
     `## Edit` (`plan/pending/README.md`): one line citing both,
     the other taken out.
   - Promotion into `plan/reflexes.md` is not this pass's call: a
     rule enters it only at `/oversight`, with T, for an Open
     footgun no test, hook or lint can hold. This pass checks the
     file still lints (`node scripts/check-lessons.mjs`).
   - Flag drained reflexes: a reflex that has become an
     enforced rule (guard hook, CI job, deny wall) no longer
     needs to be read every tick — move it to the Drain log
     citing the enforcement point. `reflexes.md` stays ≤50
     lines; if it is over, draining is the pass's priority.

5. **Terminology sweep — the janitor mandate.** `check-lexicon`
   is CI-enforced and should already be green; that's not the
   pass's job. The pass's job is the unknown-unknowns it can't
   catch on its own:

   - Run `node scripts/check-lexicon.mjs`. A finding here means
     CI's own gate has a hole (an exemption zone/banner/pragma
     hiding a real regression) — treat it as a bug in the gate,
     not just a doc fix.
   - Skim the live doc surfaces changed since the last consolidate
     pass (`git log --since="<last pass>" --name-only -- '*.md'`,
     excluding the lexicon's own zoned paths) for claims that
     contradict the current engine or the revamp plan
     (`plan/revamp/`; e.g. a doc still teaching the preset
     library, enemy keywords or a steward rotation the revamp
     removed).
   - **Newly-dead concept found** → add a row to
     `axiomancer-mechanics/docs/lexicon.json` (the registry
     `check-lexicon` enforces; + a table row in
     `axiomancer-mechanics/docs/LEXICON.md` if load-bearing) and
     fix/banner/pragma the flags it produces in the same pass.
     The registry grows via the curator, not via ad-hoc 3-day
     cleanups. (`axiomancer-mechanics/docs/narrative/LEXICON.md`
     is the narrative vocabulary guide, not the retired-terms
     registry; this sweep does not touch it.)
   - **Dated doc posing as current law** → add a `**Status:**
     HISTORICAL` banner at its head (the convention is
     `axiomancer-mechanics/docs/LEXICON.md` → "Exempt by
     banner").
   - **Suspected-dead agent-facing file** (references a removed
     system, e.g. an engine path deleted per a lexicon row) →
     flag it as a `plan/AUDIT.md` finding. Do not delete it —
     that call belongs to whoever owns the surface it documents.

6. **Log the pass** in the commit body, one entry:

   ```
   - <YYYY-MM-DD>: bearings <N>→<M> lines, CRITIQUE <N>→<M>,
     footguns <N>→<M>; <K> rows pruned, <J> merged; terminology
     sweep <clean | K lexicon rows added | K files banked/flagged>.
     <one-line note>
   ```

7. **Retro, then gate + commit + land.** First run the Retro (`skills/march.lanes.md`, the "Retro" note),
   before the PR is opened: its outcome is the body's
   `Retro:` line, and a commit it makes goes on
   `loop/consolidate-<YYYY-MM-DD>` before the push. Then
   `npm run verify` foreground, then
   one commit `consolidate: <YYYY-MM-DD>` on `loop/consolidate-<YYYY-MM-DD>`
   (cut from a fresh `origin/main` before the first edit). Same
   single-invocation warning as `/digest` §3.6: never end the
   turn with the commit pending on a backgrounded command.
   <!-- miserere:local: queue-only verbs land by a review:plan-only PR (T, 2026-11-25), kept by every sync; docs/nexus-deviations.md § Carried -->
   Land it with `node scripts/loop-land.mjs open --verb consolidate --slug
   <YYYY-MM-DD> --size S --area loop --review plan-only --title "consolidate:
   <YYYY-MM-DD>" --body-file <body>` (the body's `Retro:` line is the outcome of the Retro above; `open` refuses a body without one), never a push to `main`. The PR is
   `loop:pr`; the review merges it on a pass. With no
   `gh`, land on `main` by a direct push, as before.
   <!-- /miserere:local -->

## 4. Hard rules

1. **Curation, never authorship.** This verb adds no new
   decisions, rules, findings, or opinions. Its entire output
   is the same memory, smaller. Narrow exception: the
   terminology sweep (§3.5) may add a
   `axiomancer-mechanics/docs/lexicon.json` row or a
   `HISTORICAL` banner — that's recording a fact already true of
   the code (a concept is dead, a doc is dated), not authoring a
   new one.
2. **Locked sections and standing decisions are immutable in
   meaning.** Reformat yes; merge away, weaken, or summarize
   into ambiguity, no.
3. **Pending work is untouchable.** `## Pending` critique
   rows, open AUDIT rows, and `[ ]` build-plan rows are the
   dispatcher's queue, not clutter.
4. **Git is the archive** (D66). Prose you remove from a live
   file is deleted; never recreate `plan/archive/`. The commit
   that removes it names what went. A queue-file row is never
   removed by hand: the scripted prune moves it to
   `plan/ARCHIVE-queues.md`.
5. **When in doubt, leave it.** A passage whose staleness you
   cannot verify against the tree stays put.
6. One commit; the standing rules (no `Co-Authored-By`, no
   emojis, foreground verify, atomic commit and landing) apply.

## 5. Failure modes

1. **A compaction changes a sentence's meaning and you notice
   mid-pass** — revert that hunk; note it in the pass log.
2. **bearings.md references something you can't verify**
   (external service, user preference) — leave it; flag it as
   a question in the pass-log note for `/oversight`.
3. **Verify gate red on the consolidate commit** — only
   possible if archiving broke a path some check reads; fix
   the reference or revert the move. ≤3 iterations, then stop
   loud.
4. **`git pull` divergence** — stop.

## 6. Quick reference

```bash
plan/bearings.md                      # compact prose, never contracts
plan/CRITIQUE.md                      # scripted prune moves old ticked rows, collapse recurrences
identity/footguns.md · plan/reflexes.md  # merge dupes by a pending Edit, drain enforced reflexes
node scripts/check-lexicon.mjs        # terminology sweep — should be green; hunt unknown-unknowns
plan/AUDIT.md                         # suspected-dead files land here, not deleted
npm run verify
git commit -m "consolidate: <YYYY-MM-DD>" && node scripts/loop-land.mjs open --verb consolidate --slug <YYYY-MM-DD> --size S --area loop --review plan-only ...
```
