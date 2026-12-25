---
date: 2026-12-25
---
## Add plan/336-sw1-satchel-window.md
~~~ section Design
### The panel, tidied (336.?panel-tidy)

T, 2026-12-25, once 336.1 to 336.6 had merged: "Second tap" for Discard, and "Yes, plot it" for the two faults the build's reviews and shots found.

- **Discard asks once.** On a carried weapon, armor or relic, the first tap changes the word to "Discard for good?" and destroys nothing. A second tap on it destroys the piece. Any other tap in the satchel, opening another piece, closing the panel or leaving the screen puts the word back. There is no timer and no pop-up. A phial's Discard stays at one tap.
- **An empty filter says why.** The grid's message shows today only when the whole satchel is empty (`isEmpty` in `inventory.engine.ts`), so a set whose pieces are all worn opens a ruled blank. When the filters leave nothing, the panel says so: "every piece of this set is worn." for a set filter when that is the reason, else "nothing here fits." An empty satchel keeps "nothing in the satchel." The set's button stays, because the row lists every set the player owns.
- **The cost of a swap is always in view.** The "In place of" row and its losses leave the panel's scroll and stand just above the buttons. What scrolls is the text above them. At 360 by 740 with three relics worn, every loss line can be read without scrolling.
- `GridLines` in `ItemGrid.tsx` draws nothing for a width of 0, so a hidden tab cannot ask for an endless list of lines.
~~~
~~~ acceptance
- **A?discard-twice** One tap on Discard for carried gear destroys nothing and asks; the second destroys the piece; any other tap in between puts the question away.
- **A?empty-filter** A set filter or a picked pane that leaves no pieces shows a line saying so, never a blank grid.
- **A?cost-in-view** At 360 by 740, with a carried relic open and three relics worn, the relic choices, every loss line, Wear and Discard are all in view without scrolling, measured in a browser on the `satchel-full` fixture.
~~~
~~~ questions
- [T to confirm #4] The new words: "Discard for good?", "every piece of this set is worn." and "nothing here fits." Default: ship them as drafts T can edit on the build's own PR.
- [T to confirm #5] Does a phial's Discard ask too? Default: no, only weapons, armor and relics ask.
~~~
~~~ chunks
- [ ] **336.?panel-tidy** Discard asks once, an empty filter says why, and a swap's cost stays in view · S · closes A?discard-twice, A?empty-filter, A?cost-in-view · needs — · alias: SW1h
  - The words go in `axiomancer-mobile/state/presenters/satchel-panel.copy.ts`, a content path, so T merges the PR by hand.
  - Every filter case that can leave the grid empty has a test: a set worn whole, a picked pane, both together, and No set.
  - Closes the AUDIT row from PR #2352 on `inventory.engine.ts:665`: tick it in the same PR.
~~~

## Edit plan/336-sw1-satchel-window.md
~~~ old
T opens the satchel on a preview build at the start of a run and with a full bag, and says whether it feels right.
~~~
~~~ new
T opens the satchel on a preview build at the start of a run and with a full bag, and says whether it feels right. T also rules there on one line the panel left out: what a set gives next, such as "At 3: two of the three card rewards are Blood Price." (T, 2026-12-25: "Decide after phone test").
~~~
