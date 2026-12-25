# Bugs

1. Barnacle card shows ": utility" as rules text. Steps: fight Quay-Crab, fail to break its WARD, tap the Barnacle. Expected: dead-card text. 1/1. shots/025. No page error.
2. Trial-card developer notes on reward detail. Steps: win, long-press a reward. Expected: no "sub-lane" text. 3/3 cards opened. shots/031, 033. No page error.
3. A Barnacle can be staged with a die: the board shows "APPLY · MIND DIE"; tapping it silently returns it. Expected: refusal text, or cannot stage. 1/1. shots/065. No page error.
4. Hazard APPLY button is half covered by the hand fan on two-meter (risk) routes at 390x844: taps on its centre do nothing. Steps: Clifftop Chapel (or Back Lanes), stage a card, drop a die, tap APPLY at centre (y682): nothing; tap its top edge (y673): locks. 2 hazards of 2 risk routes. shots/184. No page error. Cost: Chapel failed (-12 VITAE, scar).
5. After an elite reward UPGRADE INSTEAD + HOLD the screen is /memoir instead of the map. 2/2 (Wrecker, Half-Taken). shots/179. No page error.
6. Map: taps on some drawn road ends show no panel (west of the windmill, sea cave chain); no "sealed" message. Seen several times, log 18:03-18:09. GUESS whether fog or a shut road.
7. After a reload the game shows "previous session crashed": report = unhandled-rejection "The play() request was interrupted by a call to pause()" (audio). No crash was seen. 1/1. shots/129, 130.
8. Browser Back from the error-report view lands on NEW GAME "Who walks"; its X does nothing, reload stays there. 1/1. log 18:2x. No page error.

## Level-up COMMIT lost on reload
- Steps: after a win that levels you (8), character tab, ASCEND, +BODY, COMMIT (BODY 9, VITAE 247/256 SEEN). Open the map, make no move, reload the page, LOAD GAME, JOURNEY ON.
- Expected: BODY 9, VITAE 247/256.
- Actual: BODY 8, VITAE 235/244, "1 point unspent" again (SEEN shots/*levelup-lost-after-reload).
- How often: 1 of 1. Page error: none seen. Severity 3 (the point can be spent again).

## Beaten elite on a quest road is offered again (GUESS: bug or design)
- Steps: beat The Wrecker at Lighthouse Path (fights.csv row 11), leave, later walk back to the node for quest step 2.
- Expected: the road is clear.
- Actual: node reads "ELITE · BATTLE", The Wrecker, level 7, 240 VITAE, fresh (SEEN log 18:5x, screen /encounter).
- How often: 1 of 1. Page error: none seen. Severity 3 if unintended.

## Non-neighbour map taps give no feedback (mostly my adjacency errors, not lost input)
- Steps: on a fully walked part of the map, tap the node boxes the page exposes next to the current node.
- Expected: move, or a message that the node cannot be reached.
- Actual: nothing at all happens (SEEN log about 18:52 and 19:1x). After reload and LOAD GAME some of the same area moved again.
- How often: several. Page error: none seen. Severity 3. Non-neighbour taps give no feedback, so a player cannot tell a dead tap from a broken one.

## A drawn road does not move on tap (GUESS: bug, or a node that only looks joined)
- Steps: stand on the windmill-side node with the road running west toward the second castle, tap the node at the far end of the drawn line. Repeated after reload and LOAD GAME.
- Expected: move, or a panel.
- Actual: nothing. Taps to the east from the same area worked (SEEN log about 19:19-19:22).
- How often: several. Page error: none seen. Severity 3. A longer way round reached the same place. The same edge did not move from either end.
- Confidence this is a game bug: low to medium; a seal I did not see is possible.
