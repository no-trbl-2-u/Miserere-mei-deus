# Bugs

## B1 With TANGLE up, cards silently refuse to stage (looks like a freeze)
- Steps: Net-Mender puts TANGLE 1 on you; drag a card from the hand to the usual staging height (release y about 380-420). Also: drag a die onto a card in hand.
- Expected: card stages (dice are the stated counter to TANGLE), or a message.
- Actual: nothing, no message. A release much higher (y 200) stages it and only then shows the "tangled" note.
- How often: 2 of 2 TANGLE turns (log about 16:58 and 17:05). SEEN shots 023, 028. The rule is a GUESS from the two cases.
- Page error: none at that moment.

## B2 Reload mid-fight restarts the fight and shows "previous session crashed"
- Steps: reload during combat (I did it because of B1).
- Actual: fight restarts from the prelude at full foe VITAE, banner "previous session crashed" with an unhandled rejection "The play() request was interrupted by a call to pause()". SEEN shots 025-027. The audio error itself may be a headless-browser artefact (GUESS).

## B3 Map does not redraw after some moves
- Steps: zoom out the map, then travel to a cleared neighbour (or tap one). Actual: the view and avatar stayed; after reload the avatar was on the new node. Also the banner "previous session crashed" on reload. 3+ times, about 18:05-18:15 (log). SEEN shots 081; the redraw claim is GUESS about the cause (pinch).

## B4 Quest pays a weapon the player already owns
- Steps: buy Siphoning Blade at Harbour Town; later arrive at the Lighthouse (step 2 reward).
- Expected: a weapon I do not have, or shillings.
- Actual: a second Siphoning Blade; the page says wearing it "takes off Siphoning Blade, which returns to the satchel". 1 of 1. SEEN shots 070, 098.

## B5 (high) Exploration map does not redraw after moving
- Steps: tap a cleared neighbour, or walk several hops.
- Expected: map recentres on the new node.
- Actual: screen still shows the old position; hit areas move; only a reload shows the true place. Happened dozens of times 18:00-19:15 (log). The reload banner once said "previous session crashed". SEEN shots 081, 115-119.
- Also B3 above is the same fault.
