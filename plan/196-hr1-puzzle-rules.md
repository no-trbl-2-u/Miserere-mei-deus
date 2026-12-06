# 196 — The hazard puzzle says how it plays

> Chapter 1's seven hazard puzzles tell the player, in plain rules words, what FORCE and ESCAPE are, how dice power cards and what CONFIRM does, before and on the board. T approves the words on a ballot first.

## Why

### Sources

- **T, 2026-12-05** (after the audit of `main` at `1bbc3decf`, on the Chapter 1 content review page): "Plot both". Asked who writes the words: "I draft, you ballot" (plain instructions, not the Narrator; the chunk ships placeholders until T approves).
- **The audit** (2026-12-05, every Breakwater hazard node read through its render path): all seven puzzles (`bw-h4`, `bw-m2`, `bw-p1`, `bw-m4`, `bw-t5`, `bw-l2`, `bw-d4`) print a stakes card (place, `Goal: FORCE + ESCAPE N`, the time) and a dice and cards hint, but nothing says what FORCE and ESCAPE are or how a die powers a card.
- **The 2026-12-04 real-play run:** the wreck puzzle (`bw-h4`) was lost to its clock in one round, partly because the board was hard to read (defect D4 in that run's report).

### What exists today

- `axiomancer-mobile/components/hazard/StakesCard.tsx` and `state/presenters/hazard-stakes.engine.ts`: the stakes card before FACE IT.
- `axiomancer-mobile/app/hazard/index.tsx` and `state/presenters/hazard.engine.ts`: the board, its FORCE and ESCAPE meters and its foot hint.
- `axiomancer-mobile/state/presenters/hazard-puzzle.copy.ts`: the puzzle copy, including the goal line (`FORCE + ESCAPE N in one round`) and `HAZARD_PUZZLE_RESOLVE_HINT` ("drop dice to power cards — CONFIRM resolves the round").
- Spec 177 (the Narrator) does not take this: its "Decisions made upfront" exclude rules text. NV1t (177.20) adds each node's hazard line above the board; this spec's text sits with it and does not replace it.

## Design

- **Where:** a short "how it plays" block on the stakes card, read before FACE IT, and the board's foot hint. At most three lines on the card and one on the board.
- **What it says:** what FORCE and ESCAPE are and that the goal needs them; that a die dropped on a card powers it; that CONFIRM resolves the round; that the clock confirms the board as it stands when it runs out.
- **Voice:** the Rulebook voice (T, 2026-11-08: the Rulebook covers cards and rules), plain and short; canonical terms keep their spelling (`FORCE`, `ESCAPE`, `CONFIRM`).
- **Words:** `[content]` placeholders until T approves drafts on a ballot (196.2, 196.3); 196.4 lands the approved words exactly.
- **Fit:** the card and the board are checked at 390 px with the longest approved line; nothing is shortened without T.

### Decisions made upfront (do not ask)

- Chapter 1's seven hazard puzzles only. The five later hazards keep the old three-round board.
- No change to the puzzles, their clock or their goals.

### Out of scope

- An interactive tutorial or a practice board.
- The timer's length (`HAZARD_PUZZLE_CLOCK_SECONDS`).

## Acceptance

- **A1** The stakes card shows a "how it plays" block of at most three lines, and the board shows one rules line in its foot, for every Breakwater hazard puzzle. Their text lives in one copy file and is `[content]` until T approves it. A screen test pins both.
- **A2** Drafts for every rules line (two candidates each) are on a ballot page T can tick, note or redraw, with a ledger in `plan/ballots/`.
- **A3** T's verdict on the drafts is in the ledger (attended).
- **A4** Every approved line is in the game exactly as approved, unclipped at 390 px; an unapproved line keeps its placeholder.

## Open questions

- [T to confirm #1] The block shows on every puzzle's stakes card, not only the first one the player meets. Or: only on the wreck (`bw-h4`), the first puzzle on the quest route.

## Chunks

Measure: 4 open · 0 closed · next A5

- [ ] **196.1** The puzzle's stakes card and board make room for rules text · S · closes A1 · needs — · alias: HR1a
  - `components/hazard/StakesCard.tsx`, `state/presenters/hazard-stakes.engine.ts`, `app/hazard/index.tsx`, `state/presenters/hazard-puzzle.copy.ts` (or a new `hazard-rules.copy.ts`), a screen test.
  - Measure: the screen test shows the block and the foot line on `bw-h4`; a 390 px screenshot of both is in the PR.
- [ ] **196.2** The rules lines drafted for T's ballot · S · closes A2 · needs 196.1 · alias: HR1b
  - Two plain drafts per slot from 196.1's copy file, in the Rulebook voice; `plan/ballots/puzzle-rules.md` (ledger) and `puzzle-rules.ballot.html` (from `ballot-shell.html`), listed in `plan/ballots/index.html`.
  - Measure: the ballot page opens with every slot and its two drafts; `node scripts/check-prose.mjs` passes on the drafts.
- [ ] **196.3** T rules on the puzzle rules drafts (attended) · S · closes A3 · needs 196.2 · alias: HR1c
  - Measure: every slot in the ledger is approved, redrawn or left for later, by T's word.
- [ ] **196.4** The approved rules lines in the game · S · closes A4 · needs 196.3 · alias: HR1d
  - The copy file from 196.1; the screen test updated to the approved text.
  - Measure: grep finds no `[content]` in the rules copy for an approved slot; a 390 px screenshot with the longest line is in the PR.
