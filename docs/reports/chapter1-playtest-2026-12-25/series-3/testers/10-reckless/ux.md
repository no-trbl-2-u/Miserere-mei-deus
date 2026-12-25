# UX

- [3] Combat hand: a drag up on Rose Wrap played its FREE line at once, no staging or APPLY. Other drags staged the card. Expected: same behaviour every time. SEEN log 16:44, shot 013 then see. Fix: always stage, require APPLY.
- [2] Barnacle can be staged and shows APPLY · FREE although it cannot be played. SEEN shots/015. Fix: refuse the stage with the reason.
- [3] Signature button (dove): one tap casts, no name, description or confirm. It healed the foe 48 to 55 (MERCY) although I thought it was an attack. SEEN shots/021 then log 'tap 44 204'. Fix: first tap shows the text, second casts.
- [2] A banked die adds a 5th die and re-spaces the dice row; a drag from the old die spot silently does nothing, and APPLY then reads APPLY FREE. SEEN fight 2 turn 3. Fix: keep die slots fixed.
- [3] Blood for Blood: X defaults to 1, needs 11 taps on a small + button to reach the max of 12. SEEN shot blood-for-blood-x12. Fix: default to max, or hold-to-repeat.
- [1] Delight: Blood for Blood X=12 took 39 VITAE in one hit; the stepper shows the price before APPLY.
- [2] Hazard: cards fan over each other, so a drag aimed at Iron Grip picked up Sure Footing. With a 60 s clock this matters. SEEN hazard1. Fix: more spacing or raise the card under the finger before drag.
- [1] Delight: The Wreck clear screen lists exactly what was gained and lost.
- [2] Upgrade screen: card picker is unlabeled round icons; you must tap each to learn which card it is. SEEN shot upgrade-bfb. Fix: card names under icons.
- [3] Four turns in a row every die rolled blank: nothing to decide, only drag free lines. SEEN shots fight8 all-miss-again, all-miss-4th. Fix: guarantee at least one usable die or offer a reroll.
- [2] A card with no usable die plays its FREE line the moment it is dragged up, without confirm; with a usable die it stages. SEEN fight 6 and 8. Fix: same stage step always.
- [2] Satchel phial: USE sits partly behind the footer bar at 390x844; my first tap on it did nothing visible. SEEN shot potion. Fix: scroll padding above footer.
- [1] Delight: drink confirm shows exact math (VITAE 52 -> 127, +75).
- [3] Map: a new node tap did not replace the open node panel; TRAVEL HERE then went to the old node (meant Harbour Town, went to Back Lanes). SEEN log. Fix: tapping another node swaps the panel.
- [2] Shop remove list: the LEAVE THE SHOP button overlaps the card rows (Mended Wrath, Blood for Blood+), risk of a wrong tap. SEEN shot village-remove-card. Fix: scroll area above the button.
- [3] Rest screen: one stray tap (advancing the arrival cutscene) took REST at once, no confirm. I meant to upgrade. SEEN at the Cliff Road, shot rest cliff-road. Fix: confirm the rest, or ignore taps for a moment after a cutscene.
- [2] Delight/surprise: rest says an elite came back ("The Cave Choir is back at The Sea Cave").
- [3] Hazard "0% of the goal" though FORCE was 13/19 and ESCAPE met. SEEN hazard3 fell-short. Expected partial percent (the earlier hazard said 66%). Fix: show the real percentage.
