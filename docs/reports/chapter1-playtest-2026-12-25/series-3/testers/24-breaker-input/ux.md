# UX (tester 24, breaker). SEEN = shot or log; GUESS = inferred.
Severity 1 (worst) to 4.

| # | Screen | Expected | Happened | Sev | Shot | Fix |
|---|---|---|---|---|---|---|
|1|Combat hand|Card under finger is picked|Fan hit areas are offset from the art; drag picks the neighbour, many times. SEEN|1|096,108,109|Hit area = visible art|
|2|Combat|Releasing a card with no die does nothing or asks|Plays the FREE line at once. SEEN|2|-|Confirm, or return to hand|
|3|Combat|Signature asks or explains|Fires on one tap; long hold shows nothing. SEEN|2|123,124|Hold = text, tap = confirm|
|4|Hazard|Apply is reversible and its effect visible|APPLY locks a card at FREE; sometimes no visible change. SEEN|2|140,142|Show the effect; allow undo|
|5|Hazard result|Partial credit reads true|Force 16/19, escape 0/1 shows "0% of the goal". SEEN|2|137|Show each meter|
|6|World map|Direction to the objective|No node names, no objective marker; non-neighbour tap gives no feedback. Keep Gate very hard to find. SEEN|1|141,143|Mark the objective; show the route|
|7|World map|A tap previews|Tap on a cleared neighbour moves at once. SEEN|3|-|Preview first|
|8|Shop|Swipe scrolls the carousel|Right swipe closed the shop. SEEN|3|-|Block back-swipe on carousels|
|9|Combat|SCRAP target visible|"drag a card onto SCRAP" but no target seen; drag only staged the card. SEEN|3|-|Draw the target|
|10|Combat|Momentum readable|Widget hidden behind IN PLAY bar. SEEN|3|038|Move the bar|
|11|Forge|Clear exit|"TAKE THEM AND GO" vs "LET THE COALS DIE". SEEN|3|-|Say Leave / Cancel|
|12|Rest upgrade|Tap confirms|Button reads HOLD; short tap does nothing. SEEN|3|085|Say "press and hold"|
|13|Blood for Blood|Fast X choice|Starts at 1; up to 14 taps; no hold-repeat. SEEN|3|128|MAX button|
|14|Reward|Buttons visible|TAKE CARD / TAKE NOTHING below the fold. SEEN|3|044|Pin them|
|15|Card face|Both lines readable|Only PAID line printed; FREE is an unlabeled corner badge. SEEN|3|-|Label it|

## Delighted
Art and cutscenes; die and card hold-glossary; TANGLE refusal message; "only a BODY or WILD die can power X"; double tap on buy, rest, hone, +BODY charged once; hazard timer fair.

## Added late
| # | Screen | Expected | Happened | Sev | Shot | Fix |
|---|---|---|---|---|---|---|
|16|After final turn-in|A chapter-complete screen|Back on the map with a generic hint; only a Memoir story entry. SEEN|2|147|Add a chapter-end screen|
|17|Boss fight|Deck pollution is manageable|Barnacles filled whole hands; turns with nothing to do. SEEN|3|145|Let Barnacles be scrapped for something|
|18|Combat|Reason shown for a blocked card|Shield Bash showed "CAN'T PLAY" with no reason. SEEN|3|145|Say why|
