# Bugs

1. Map: the node left of the starting windmill does nothing on tap, double tap or hold.
   - Steps: new run, from the windmill (start node) tap the left neighbour (screen 83,421 at first view; 17,404 after reload, partly off screen).
   - Expected: a node panel, a move, or the "No road reaches this" line (other far nodes show it).
   - Actual: nothing at all.
   - How often: every try (about 8, before and after reload, at three zoom levels).
   - Shot: shots/030-map-coast-west.webp. Page error: none seen.
   - GUESS: could be the current node drawn twice or a hit area covered by another.

2. Audio play() rejection reported as a crash on reload.
   - Steps: play several screens with cutscenes, then reload the page.
   - Expected: normal map. Actual: red banner "previous session crashed"; report: "The play() request was interrupted by a call to pause()" (unhandled-rejection).
   - How often: the rejection is logged 3 times in my session (17:03, 17:07, 17:11 UTC; log.jsonl lines ~696, 826, 961); banner after the next reload.
   - Shots: 076, 077. Page error: AbortError.

3. Map: nodes with a green marker ignore taps (no panel, no "No road" line), e.g. the moored ship from the Harbour Light Pier and the node west of the windmill. Same symptom as bug 1. Shots 074, 075. GUESS: they are not adjacent and give no message.

4. Cannot walk back from the Moored Ship to the Wreck or the Harbour Light Pier.
   - Steps: reach the Moored Ship via the Wreck, later return there from the Sea Cave Mouth, tap the Wreck (94,446) or the pier node (302,502); tap, hold, after reload.
   - Expected: cleared neighbour moves at once. Actual: nothing, no panel, no message. Unvisited Long Pier and the Sea Cave Mouth do open panels.
   - How often: every try (6). Shot 112. GUESS: rest-node or one-way edge; the screen says nothing.
