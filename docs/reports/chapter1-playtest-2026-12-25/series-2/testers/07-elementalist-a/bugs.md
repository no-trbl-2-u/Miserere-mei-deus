# Bugs

- Fight 1: tapped END (344,804) with an empty hand after FREE plays; board did not advance for 7.5 s; second tap on END advanced it. Once. Shot 012. Page error: none seen. GUESS: input ignored during an animation.
- Fight 3 (second time, SEEN shot 025): after the hand is emptied, one tap on END did nothing (cards empty, Rose Wrap counter unchanged, dice dimmed); a second tap advanced. Repeats whenever an earlier tap on the momentum popup/card area preceded. Severity 2 if real touch behaves the same (GUESS: could be the tap right after a tap elsewhere being swallowed).
- Fight 6 (SEEN, shot barnacle-apply-offer): dragging the Barnacle curse up with a heart die shows "APPLY · HEART DIE" although it cannot be played (game-model: cannot be played or scrapped). Offer should be refused with a reason. Not confirmed what APPLY would do (I did not press it).
