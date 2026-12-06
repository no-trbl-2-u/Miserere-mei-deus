# The hazard puzzle: how it plays, the ledger

> HR1b (chunk 196.2, closes A2). Two drafts for each of the four rules lines
> of Chapter 1's hazard puzzles, in the Rulebook voice, for T's ballot. Ballot:
> `puzzle-rules.ballot.html` (`puzzle-rules-2026-12-06`). T's verdict is
> HR1c's (196.3); HR1d (196.4) lands the approved lines in
> `hazard-rules.copy.ts`. Nothing below is in the game, and nothing below is a
> verdict.

## What is on it

Two tabs and four slots. The three card slots are the lines under the stakes
card's "Goal: Force 18 | Escape 10" and "Time: 60 secs"; the board slot is the
line in the board's foot, above the hint "drop dice to power cards - CONFIRM
resolves the round", which it must not repeat. Voice: the Rulebook (plain
rules words; `FORCE`, `ESCAPE` and `CONFIRM` keep their spelling). Card lines
aim at 48 characters or fewer (390 px); the board line at 60 or fewer.

| Slot | Copy slot | Job |
|---|---|---|
| C-1 | `RULES_CARD_1` | What FORCE and ESCAPE are, and that the goal needs both |
| C-2 | `RULES_CARD_2` | A die dropped on a card powers it |
| C-3 | `RULES_CARD_3` | CONFIRM resolves the round |
| B-1 | `RULES_BOARD_1` | The clock running out confirms the board as it stands |

## Drafts

- **C-1a** (43 chars) FORCE and ESCAPE are two meters. Fill both.
- **C-1b** (48 chars) Cards add FORCE and ESCAPE. The goal needs both.
- **C-2a** (34 chars) A die dropped on a card powers it.
- **C-2b** (33 chars) Drop a die on a card to power it.
- **C-3a** (27 chars) CONFIRM resolves the round.
- **C-3b** (36 chars) Press CONFIRM when the board is set.
- **B-1a** (50 chars) If the clock runs out, CONFIRM is pressed for you.
- **B-1b** (45 chars) Time up: the board is confirmed as it stands.

## Unsure, for T

- **Safe route.** The goal line on a safe-route puzzle reads "Force +
  Escape N" (one combined meter), so "fill both" in C-1a and "needs both" in
  C-1b are exact only on the risk route's two goals. The Breakwater's
  puzzles each play one graded route, so check that none is the combined one.
- **What a die does.** A die powers a card only when its colour matches (a
  yellow die powers any colour; blank dice power nothing). The drafts say "a
  die" and leave the matching to the board. A powered card swaps in its
  stronger line, which on a puzzle's cost cards can also lower a number
  (BREAKNECK HAUL), so "powers it" is kept and "boosts" avoided.
- **Cards count without a die.** A card pays its own numbers unpowered; a die
  only changes them. No draft says a card needs a die to count.
- **B-1a "pressed for you".** The clock expiring confirms the board as it
  stands (`hazardPuzzleClockExpired`), which B-1a words as pressing CONFIRM.
  B-1b states the same fact without the button. Pick by which reads truer.
- **C-3 and the hint.** C-3a repeats the board hint's "CONFIRM resolves the
  round" on purpose: the card is read before the board, and the spec asks for
  the rule there. C-3b says when to press instead.
- **Fit.** Character counts are not pixel widths; the 390 px check is 196.4's.

## Checks

- Every draft is plain prose with no exclamation mark, semicolon or dash.
- `node --test scripts/ballot-kit.test.mjs` passes.

## Verdicts

None yet.
