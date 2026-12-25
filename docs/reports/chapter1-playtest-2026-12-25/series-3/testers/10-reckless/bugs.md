# Bugs
## 1. Long runs of all-blank dice (bug or luck: GUESS)
- Steps: fight 8 (Coralback) after turn 3; fight 10 (Brine-Widow) turns 2-3.
- Expected: blank faces are 50% per colour die, 67% gold, so all four blank about 8%.
- Actual: fight 8 four turns in a row with no usable die ("no die matches your hand"). Fight 10 two in a row.
- How often: twice in 10 fights. Shots: fight8-all-miss-again, fight8-all-miss-4th, fight10-all-blank. Page errors: none seen.

## 2. Hazard: APPLY did nothing on two staged cards (Back Lanes)
- Steps: hazard2; stage Read the Wind, stage Sure Footing, put purple die on Sure, tap APPLY under either card (by text and by position, several times).
- Expected: card locks (LOCKED) as in the Wreck hazard.
- Actual: both APPLY buttons stayed; no LOCKED; Read the Wind never converted. Clock ran; fell short at 66%.
- How often: 1 of 2 hazards. Shots: hazard2-rules; log lines ~17:5x. GUESS: taps may have landed on a layout that shifted.
