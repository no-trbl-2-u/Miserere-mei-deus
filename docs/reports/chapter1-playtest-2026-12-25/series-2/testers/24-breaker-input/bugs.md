# Bugs

## B1 Double tap on ENTER COMBAT leaks into the fight board (SEEN shots/021)
- Steps: double-tap ENTER COMBAT on the prelude.
- Expected: fight board. Actual: fight board with a card detail popup (Ward) already open.
- Seen 1/1.

## B2 Double tap on TAKE CARD leaks to the bottom nav (SEEN shots/050)
- Steps: scroll victory screen, double-tap TAKE CARD.
- Expected: map. Actual: SETTINGS tab (icon sits under the button).
- Seen 1/1.

## B3 Audio AbortError on re-entering a fight (SEEN log)
- Steps: WITHDRAW from a prelude, travel to the node again. Page error: "AbortError: The play() request was interrupted by a call to pause()". 1/1. No visible effect.

## B4 Die dropped on a hazard card can silently not apply (GUESS: my coordinates; SEEN values unchanged, log 12:4x)
- Steps: hazard, drag a die onto a staged card; card stayed unpowered with no message. Seen 2 times. May be a near-miss drop; no refusal text either way.

## B5 (possible) Dove signature raised foe VITAE
- Steps: fight Bilge-Stalker L6, tap the dove signature with 6 conviction.
- Expected: a stated effect before or after. Actual: foe VITAE 116 -> 128, foe got a "peace 3t 12" chip. No confirm, no text. May be intended mercy design (GUESS).
- How often: 1 of 1. Screenshot: shots/147-combat-dove-signature-foe-116-to-128.webp. Page error: none.

## B6 reload after a normal session shows "previous session crashed"
Steps: play fights with sound on, then reload the page on the satchel. Expected: no banner. Actual: "previous session crashed - view / copy report"; the report says unhandled-rejection "The play() request was interrupted by a call to pause()" (B3). SEEN log.jsonl 14:07, 1 of 1 reload after that error. A player is told the game crashed when it did not.

## B7 quest "The Paid Key" says "Ready to turn in" but nothing takes it
Steps: accept The Paid Key from Enoch Marrable at the Lighthouse; visit the camp (Abel Corse), the Lighthouse again (twice, once after a reload), the River Bridge (Tolliver, met before). Expected: a turn-in. Actual: no turn-in screen or button anywhere; satchel key has no use action. SEEN log.jsonl 13:21-14:06. Whether it blocks the chapter: GUESS, not yet proven.
- B4 again (Clifftop chapel hazard): three die drags from the dice row onto staged cards did nothing, dice stayed "3 ready". SEEN log.jsonl 14:09, 2 of 2 attempts with staged row at y611. GUESS: drop target offset.
- B8 (GUESS): in the Hamlet Rise fight, after turn 8 hand cards stopped staging by drag (6 drags from y630-690, nothing staged; END still worked). SEEN log.jsonl 14:20-14:21.

## B9 keep road sealed from the node it leaves from (blocks chapter)
Steps: hold the Paid Key; stand on the windmill node the dark keep road starts at; tap the first dark node west. Expected: TRAVEL HERE. Actual: "This path is sealed. I will not say for how long." SEEN log.jsonl 14:30-14:33, every try, including after a reload and by double tap; shots/151-map-keep-road-from-windmill.webp. HOWTOPLAY says non-neighbours show the same line; the road is drawn from my node with no node between (GUESS 70 that the node tapped is a true neighbour). Zoomed fully out, the only dark roads are this one and the one past the bridge.
