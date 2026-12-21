# 317 — Chapter 1 tightened: the continuity swaps and a blind retelling

> The Breakwater, and every line T's 2026-12-20 rulings reach, is made consistent with itself and with The Carried Light. Then a reader who sees only the gathered text tells the story back in its own words, so T can check the story as a player receives it.

## Why

### Sources

- **T, 2026-12-20 (attended):** "Let's do a round to tighten up the story for more consistency and determine all the content changes needed. (The focus is primarily on chapter 1) Then plot the swaps, merge it, then heads down a few sonnet subagents to make the swaps. Lastly, in your words (not the actual narrative or the voice), do another 'gather the narrative, give to a blind opus agent, and give me back the story' pass. But in the agents own words, no narrative used, give me the story beats (again only using the gathered narrative)."
- **The findings:** the blind read of 2026-12-20 (`docs/reports/narrative/2026-12-20-oracle-diff.md`, `2026-12-20-inconsistencies.md`) and the open rows SC-25 to SC-52 of `plan/ballots/story-consistency.md` (PR #2085).
- **The swap list:** `docs/reports/narrative/2026-12-20-ch1-swaps.md`, written by a continuity editor against the overview, the voice law (`axiomancer-mechanics/docs/narrative/`, the narrate skill) and `docs/reports/narrative/narrative.md`. It has 41 text swaps (CH1-01 to CH1-41) and one comment swap (CH1-42), and its overview block.
- **The story:** `axiomancer-mechanics/content/story/story-overview.md`. The precedent for writing without a ballot is spec 316 (T, 2026-12-20).

### The rulings

- **R1, Confirmed by T (2026-12-20):** the Keeper never left the Deep after he followed the Lamp down. What he knows of the surface since the fall, he knows from the tally.
- **R2** [T to confirm #1]: the Lamp needed no tending and left no soot. The lamplighters kept its chain, its glass and the winch.
- **R3** [T to confirm #2]: the whole Lamp hung over the Crags' mountain. It was lowered on its chain down through the mountain into the Deep and broken there.
- **R4** [T to confirm #3]: the Keeper says his name, "the Keeper", once, in the deep-stair reveal.

## Design

- **The swaps are applied as written** in the swap list, verbatim. A swap that cannot apply because its old text has moved is re-quoted against main, never rewritten.
- **The parallel groups share no file.** Each group's files come from the swap list's `## Groups`:
  - A: `MapEvents/content.ts`.
  - B: `Enemy/enemy.library.ts`, plus the tests that look up the renamed foe by name. The Breakwater's "Lamplighter" foe becomes "The Glass-Boy" (SC-31).
  - C: `Story/story-beats.ts`.
  - D: `Hazard/hazard.content.ts` and `MapEvents/arrival-lines.ts`.
  - E: `breakwater.layout.ts` and `lantern-deep.layout.ts`.
  - F (the lead, after A to E): the overview block, the SC rows flipped to `fixed` with their New lines, and `narrative.md` regenerated and re-checked with `scripts/narrative-extract.mjs --check`.
- **One PR for 317.1:** the SC ledger's test requires every fixed row's Old string to be gone, so the rows and the swaps land together.
- **The retelling (317.2)** follows the 2026-12-20 method: extract the strings, gather them in player order, then give them to one blind reader who sees only `narrative.md`. This time the reader writes the story's beats **in its own words**, quoting no line and imitating no voice. That file is what T reads.

## Acceptance

- **A1** Every swap CH1-01 to CH1-42 is in the game. The overview records R1 to R4. SC-25 to SC-33, SC-35 to SC-39, SC-41 to SC-44, SC-48, SC-51 and SC-52 are `fixed`. `story-consistency.test.mjs`, `check-prose` and the touched engine and mobile tests pass.
- **A2** `docs/reports/narrative/narrative.md` is regenerated from the swapped main, and the check finds every string present. A blind reader's beats file, in its own words with no line quoted, is `docs/reports/narrative/<date>-story-beats.md`.

## Open questions

- [T to confirm #1] R2: no soot. Or: the soot is the copies', which the Keeper also tended.
- [T to confirm #2] R3: the Lamp hung over the Crags' mountain. Or: it hung over the world, in no place the text names.
- [T to confirm #3] R4: he says "the Keeper" once at the deep stair. Or: a chapter 1 person names him; or: he is never named in the game.
- [T to confirm #4] The deep stair keeps "he saw each one" of the penitent's mercies, though the Keeper never left the Deep. The default is that he saw them as the one witness left, and no line says how. Or: the tally's eyes (the float-eyes) carried them to him, said in one line.

## Chunks

Measure: 2 open · 0 closed · next A3

- [ ] **317.1** The chapter 1 swaps, the rulings in the overview, the SC rows closed · L · closes A1 · needs — · alias: CH1Ta
  - Sonnet agents apply groups A to E in parallel in one worktree. The lead applies F, then runs the gate and opens one `loop:pr`.
  - Measure: grep finds no swap's old text in its file; the story-consistency, check-prose, narrator-verdicts and touched-surface tests pass.
- [ ] **317.2** The story told back blind, in the reader's own words · S · closes A2 · needs 317.1 · alias: CH1Tb
  - Re-extract, re-gather, and give `narrative.md` to one blind Opus reader. It writes the beats with no quotation and no voice.
  - Measure: `--check` finds 0 missing, and a quote scan of the beats file finds no run of 8 or more words copied from `narrative.md`.

**Gate note:** tests run capped (vitest `--maxWorkers=2`, jest `--maxWorkers=1`), never a bare `npm run verify`. CI runs the full verify.
