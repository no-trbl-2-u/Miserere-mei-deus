# Bugs
## B1 Barnacle offers APPLY · BODY DIE and does nothing
- Steps: hold Barnacle in hand with a body die lit; drag Barnacle up; drag the red die on it; tap "APPLY · BODY DIE".
- Expected: no APPLY for a card that "cannot be played or scrapped".
- Actual: button shown; tapping does nothing, no message. (SEEN shots 055, 056; log ~11:4x "tried APPLY body die on Barnacle")
- How often: 1/1. Page error: none seen.
- Also: the card face reads ": utility" (SEEN 052), its detail says "+DIE · ANY/WILD" (SEEN 053).

## B2 Momentum did not surge after heart, body, mind (question)
- Steps: fight 1 round 7: Word with heart die, Ward with banked red die, Blow with mind die.
- Expected: GHOST die (chain heart, body, mind).
- Actual: "no momentum", no extra die (SEEN 064). GUESS: a banked die does not count, or the Barnacle play breaks it. Not documented on screen.

## B3 (question) Village card shop shows 5 offers
docs/game-model.md says three cards per village; screen shows "1 of 5" (SEEN 172-180). Gear counter shows 3 pieces (doc: two, plus Harness in the harbour town = 3: consistent).

## B4 Unhandled rejection "play() request was interrupted by a call to pause()"
- Console error on many screen changes (map to combat, combat). No visible effect. (SEEN log.jsonl 11:36, 11:40, 11:41, 11:45, 11:46)

## B5 "previous session crashed" banner after a plain reload
- Steps: play normally, reload the page.
- Actual: banner "previous session crashed"; report: "unhandled-rejection: The play() request was interrupted by a call to pause()". Nothing crashed. (SEEN shots bug-crash-banner/report) How often: 1/1. Severity 2.

## B6 (blocker) West road from the start node does not respond; quest step 1 unreachable
- Steps: stand on the start node (windmill). Tap the node west of it (screen 17,404 at default centre; also after panning, pinching, reload, hold, double tap).
- Expected: confirm panel, or a move, or a reason why the road is shut.
- Actual: nothing at all. The east neighbour moves at once. SEEN shots 339, 416-422; log 12:37-13:05. Also SEEN at game start (shot 027: west tap, no panel).
- Why it matters: the only drawn line to the cave node (The Boat on the Rocks) runs through it (SEEN from the High Pass view, shot 394+). GUESS: the second west node (48,351) is equally dead.
- How often: every try (about 15). Page error: none besides B4. Severity 4.
- Caveat: a driver or tap-target cause is possible (GUESS). Please check by hand.

## B6 RETRACTED (13:10 UTC)
- Not a bug. Unresponsive nodes are simply not adjacent (rule added to HOWTOPLAY.md). The real road: Harbour Light Pier / Wreck to The Moored Ship, off-screen east. The west windmill node is the far end of the sea cave road, not adjacent to the start.
- What stands as UX: a non-adjacent tap does nothing at all (no "This path is sealed" seen in about 15 tries), and lines near the edge hide the next node.

## B7 Cards would not stage late in the Tithe-Collector fight
- Fight 12, rounds 7-8, foe 39 then 7 VITAE, second row of dice (6+ dice). Dragging any card up did nothing for two turns; tap still opened the card. (SEEN fight12 shots, log about 13:2x). No page error noted. No clear message on screen (GUESS: a foe card limit; a red line flashed over the momentum strip and could not be read). Severity 3.

## B7 CORRECTION
- Mostly input position: with a second dice row (6+ dice) a card released on the dice row does not stage, and the staged card sits higher than usual. Releasing higher works. Stays as UX: nothing on screen says where to drop; red text "the staged card can't take that die" flashes over the momentum strip. Severity 2.

## B8 Quest step 2 pays a weapon already carried
- Steps: buy Siphoning Blade at the Walled Manor (40 sh), then reach the Lighthouse.
- Expected: a weapon I do not have (or shillings).
- Actual: reward is "Siphoning Blade"; "Wearing this takes off Siphoning Blade, which returns to the satchel". (SEEN shot bug-duplicate-blade) 1/1. Severity 3: quest reward worthless, shop money wasted.

## B8 second case
- Quest 4 pays Scavenger's Coat, already taken from the Wreckmaster and worn: "Wearing this takes off Scavenger's Coat, which returns to the satchel". (SEEN) Severity 3.

## B9 (UX bug) Drawn road passes under a node it does not connect
- West Cliff Road connects to the windmill hub; the line runs under the node just west of the hub. From that node every road node reads "This path is sealed". (SEEN) Severity 3.
