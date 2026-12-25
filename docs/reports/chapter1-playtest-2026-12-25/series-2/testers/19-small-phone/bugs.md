# Bugs

## B1. Barnacle card shows placeholder text (SEEN)
Steps: fight Quay-Crab, let Shell Up's WARD hold, tap the Barnacle in hand.
Expected: says what it does and how to remove it (spend a body die on a card).
Actual: face "utility"; detail "no effect" / "This effect — minor for now."
How often: 1/1. Shots: 026, 027. Page error: none.

## B2. "ANY/WILD" breaks mid-word in card detail at 360px (SEEN)
Steps: tap a grey card (Blow) in a fight.
Expected: die-cost label on whole words. Actual: "+DIE · / ANY/WIL / D".
How often: 2/2 (Blow, Barnacle). Shots: 024, 027.

## B3. "IN PLAY" label hidden under momentum chips (SEEN)
Steps: put a Global (Rose Wrap) in play; next turn.
Expected: label readable. Actual: only "LAY" shows. Shots: 021, 028.

## B4. Card detail shows developer glossary text (SEEN)
Steps: tap Purifying Light in a fight.
Expected: player rules text. Actual: "TWO HEXAGONS: Two corner hexagons replace two amounts of the PAID line, in print order. An amount is a number, 'all', '1/2' for 'half', or 1x for '=' or a bare stat." Also "BODY/WILD" broken mid-word.
How often: 1/1. Shot: 038.

## B5. "MOMENTUM BROKEN" after heart then body die (SEEN, rule reading is GUESS)
Steps: Coralback turn 4: Rose Wrap with "APPLY HEART DIE", then Word with "APPLY BODY DIE".
Expected: chain step 2 of 3 (heart, body, mind per the game model). Actual: "MOMENTUM BROKEN".
How often: 1/1. Shot: 042.

## B6. Hazard: CONFIRM sits on top of the fourth staged/hand card (SEEN)
Steps: Back Lanes hazard at 360x740, stage four cards, then drag the rightmost card.
Expected: CONFIRM clear of cards. Actual: the CONFIRM disc covers the right card and its APPLY button; my drag starting there ended the round early ("FELL SHORT", 0:15 left).
How often: 1/1. Shots: 123, 124. (That the drag triggered CONFIRM is GUESS; the overlap is SEEN.)

## B7. Removal list and buttons crowd at 360px (SEEN)
Village shop "Remove a card": only 3.5 rows of the list fit above LEAVE THE SHOP, no scroll cue. Shot: 112.

## B8. Scene text does not match the foe (SEEN)
Upper Town: cutscene says a grandmother "has come back up the hill changed"; the fight is a Coralback (coral crab). Shot: prelude-uppertown-mismatch.

## B9. "NOT THIS ONE" clipped on the upgrade screen at 360x740 (SEEN)
Steps: rest site > Upgrade a card. Expected: button fully visible. Actual: cut by the bottom edge. Shot: 128.

## B10. Developer text in the quest popup (SEEN)
Steps: pilgrim tab > book of deeds > scroll to ERRANDS > tap "The Boat on the Rocks".
Expected: quest text. Actual: "ACTIVE QUEST ... progress lives in player.quests". Shot: 136.

## B11. Road from The Wreck to the sea cave answers "sealed" (SEEN)
Steps: play Chapter 1; fail The Wreck hazard (51%); stand on The Wreck; tap the marker to the south-west ruin.
Expected (corrected HOWTOPLAY): the road past the Wreck leads to the cave mouth and camp. Actual: "This path is sealed. I will not say for how long." The windmill's west road answers the same. Quest step 1 cannot be finished.
How often: every try in one run. Shots: 137, 138. Page error: none seen.
Cause: GUESS (confidence 30/100) that the failed hazard keeps the onward road shut. Not proven: the tapped marker may not be the Wreck's direct neighbour (no road line is drawn to it; no other marker near the Wreck opened a panel).

## B12. Lighthouse Path offers a new elite after its elite was beaten (SEEN)
Steps: beat The Wrecker on Lighthouse Path, reach the lighthouse, leave, return later via the Cliff Road.
Expected: cleared node. Actual: node shows ELITE BATTLE again and stages The Glass-Boy (level 7). How often: 1/1. Shot: 148.
