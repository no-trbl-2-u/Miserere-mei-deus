# UX
| screen | expected | happened | sev | shot | fix |
|---|---|---|---|---|---|
| map | tapping any node previews it | a visited adjacent node moves at once, no TRAVEL HERE | 2 | 045 | same confirm for every node, or a visible mark |
| hazard | 75 s timer generous enough to read | cards show only numbers, no card text or which die fits; needed image reading; APPLY per card unclear | 2 | 064, 065 | label colour and die fit on each card |
Delight: the converted-die combo to hit 13 exactly; story prose per place.
| card reward | the confirm button is visible | TAKE CARD / TAKE NOTHING sit below the fold, nothing says to scroll | 3 | 101, 102 | pin the buttons |
| combat | one way to play a card | with a fitting die: stage then APPLY; with none: dragging fires it at once, no confirm | 2 | 033 | always stage, or say so |
| level up (Ascend) | Commit visible | the scroll area ends mid-screen, COMMIT is clipped off with black space below; I backed out and lost the choice twice | 3 | 135, 137 | pin Commit, use the full height |
| hazard | APPLY under a staged card is tappable | the fanned hand covers the APPLY buttons; taps did nothing for ~20 s of a 60 s timer and the run fell short | 3 | 149-153 | keep the hand below the play area |
| map | node preview says whether it is cleared | cannot tell; old fight nodes look like new ones | 2 | 148 | mark cleared nodes |
| dead screens | a button back to the map | text only ("Nothing here", "No one is waiting here", black) | 4 | 009, 042, 062, 069, 118 | resume the event, or add a Continue button |

## Delight
- Place text and art on arrival. The "Spare / Finish" choice. "The fight begins again" tells you what reload does.
| rest | full health should say so | "+8 VITAE" shown at 170/170; a tap meant to advance text picked Rest | 1 | 167 | disable or say "full" |
| map | tapping a far node says it is out of reach | nothing happens, no message; I took it for a freeze | 2 | 193 | say "too far", or show the road |
| Keep Gate | a hint where the key is | "you have no key"; no journal entry, no pointer; I wandered and stopped | 4 | 217, 219-222 | add a journal line naming who holds the key |
| quest cards | a quest shown is in the journal | "The Saint Beneath" shown twice, never listed | 3 | 117, 217, 218 | list it, or label it as not yet taken |
| map | hazard/fight APPLY for a second card under a hex | "tangled" text covers the APPLY button, taps do nothing for seconds | 2 | 166 | keep APPLY in one place |
