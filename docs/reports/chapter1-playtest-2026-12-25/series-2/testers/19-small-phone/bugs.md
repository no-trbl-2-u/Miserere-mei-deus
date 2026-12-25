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
