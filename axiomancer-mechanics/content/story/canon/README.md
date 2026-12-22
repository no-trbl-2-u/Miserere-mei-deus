# The story canon

The canon is the backstory behind the game's lines: who people are, what
happened when, how the Lamp came apart, and where Act 1 is going. It holds
facts, not text for a screen. It exists so that a writer drafting a new line
has one place to check that line against, and so that the answers to
questions the shipped lines raise but never settle are written down once.

It was started by spec 318 (`plan/318-sc1-story-canon.md`) on T's word of
2026-12-21: "For now write whatever keeps everything consistent. (We can
start a directory/part of the repo focused on Story that contains
non-narrative parts of the story as well in order for consistency or
backstory to pull from for future pieces)".

The summary of record is `../story-overview.md`. The canon holds the detail
behind it.

## The files

| File | What it holds |
|---|---|
| `timeline.md` | The order of events from the Lamp's hanging to the penitent's arrival, with the Keeper's age at each. |
| `the-lamp.md` | What the Lamp is and does, who bought it and why, and how it was broken and scattered (the R2 draft and one alternative). |
| `people.md` | The Keeper, the penitent, and each person and foe the blind read asked about. |
| `places.md` | The routes and places whose geography the lines lean on: the coast, the reef, the black water, the stair on the southern cliff, the shaft, the Deep. |
| `act1-ending.md` | The brief for the end of Act 1 (R1). Direction, not locked. |
| `open.md` | What T has not decided, and the shipped lines a canon fact disagrees with (swap candidates). |

## Precedence

When two sources disagree, the higher one wins:

1. **T's rulings.** The rulings in `../story-overview.md` and in the specs
   (spec 318's R1 to R5 among them), and any later word from T.
2. **The overview,** `../story-overview.md`: its rulings, beat sheets, casts
   and the Continuity rulings of 2026-12-20.
3. **The canon,** this folder.
4. **A shipped line,** as `docs/reports/narrative/narrative.md` records it.

A shipped line that disagrees with the canon is not fixed by bending the
canon. It is listed in `open.md` as a swap candidate, and a spec decides
whether the line changes.

## How to use it

- **Canon is never pasted onto a screen.** A line may reveal a canon fact
  only when a spec says it may. Much of what is here is meant to stay
  unsaid: the Keeper leaves things out (overview, ruling 5), and the game
  works by what it withholds.
- **Check before you write.** A new line should not contradict anything
  here. If it must, raise it with T first; the line and the canon change
  together or not at all.
- **Add facts with a source.** Every fact here cites where it comes from, or
  says `(canon, 2026-12-21)` when it was added for consistency and no line
  states it. A later addition carries its own date.
- **This folder is plain prose,** not the Narrator's voice. The voice law is
  `axiomancer-mechanics/docs/narrative/` (`NARRATOR.md`,
  `STYLE_CONSTITUTION.md`) and the `/narrate` skill.

## Citation keys

- `N:<line>` is a line of `docs/reports/narrative/narrative.md` (every line a
  player can read, in player order). The symbol after it names the source,
  which is the durable anchor if that report is regenerated and its line
  numbers move.
- `Overview` cites `../story-overview.md`, by section and item.
- `R1` to `R5` are spec 318's rulings (`plan/318-sc1-story-canon.md`).
- `Beats` is the blind read, `docs/reports/narrative/2026-12-20-story-beats.md`.
- `SC-<n>` is a row of `plan/ballots/story-consistency.md`.
