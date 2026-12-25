# Bugs / near-bugs
1. Blood for Blood X stepper: the + and - buttons are 18x18 px and sit directly above APPLY (tappable 156,342 and 234,342; APPLY starts at y351). A tap 9 px low-right of + applied the card at X=1 (DEAL 3) and spent the rare card and the gold die. Cave Choir, round 3, log.jsonl. Once; no page error. Expected: 44 px stepper, no overlap risk.
2. SEVERE (near-blocker): from the start windmill node, tapping the adjacent west node (The West Cliff Road, the only road to the Keep Gate) does nothing: no panel, no "path sealed". Tried 8+ taps, double-tap, drag-and-tap, reload; long-press shows the REST tooltip. The node draws as an unrevealed dark dot while adjacent, but as a green rest icon from the node one hop east. Workaround: walk one hop east, tap the (non-adjacent) west node, TRAVEL HERE: it travels. How often: every time (first seen at t+0, map start, and again after step 2). log.jsonl 18:1x-18:3x; shots/092, 093-095.
3. Page error "AbortError: The play() request was interrupted by a call to pause()" (unhandled rejection), at least twice (combat, map); after reload the game shows a "previous session crashed" banner. shots/093, 094.
4. Half-Taken (Keep Causeway) fight, round 3: after END the hand stopped taking drags (3 drags on Blood for Blood staged nothing, no message; screen looked normal). I reloaded; the fight restarted from the prelude with the foe at full 264 (mid-fight state is not saved). Once. log.jsonl ~18:3x. A reload also undoes a fight going badly (save-scum, GUESS it applies to losses too).

## 5. SEVERE: boss hand locks again (same as #4), twice in one Saint Beneath fight
- Steps: Saint Beneath, deck with Mirror Brooch worn. Play turns normally; on turns where a second row holding a banked die shows under the dice tray, cards ignore drags (tap still opens card detail). SEEN: shots/105, 106.
- Expected: cards drag. Actual: no drag moves any card. Turn 3: one END restored drags. Turn 6: still locked after END.
- Workaround: reload; the fight restarts at full foe HP ("The fight begins again").
- Link between the extra die row and the lock: GUESS (confidence 40; correlation in 2 of 2 locks).
- Page error seen: none new (only the earlier play()/pause() rejection).
- Later same boss (replay): a turn with the extra banked-die row dragged fine, so the die-row link above is disproved (SEEN ~18:49).

## Correction to #4 and #5 (SEEN ~18:52, boss replay)
- On a "locked" turn, the same card dragged and staged when dropped at y=200 instead of y=300.
- So the hand is not locked: some turns refuse a drop at mid-screen. Severity drops from SEVERE to 2.
- Cause unknown. GUESS (confidence 30): the drop zone ends higher when extra dice rows or an in-play strip are shown.
- Both reloads (Half-Taken, Saint) were unnecessary and restarted those fights at full foe HP.

## 6. Map ignores node taps after panning (SEEN ~19:00)
- Steps: on the map, drag to pan, then tap a node (connected neighbour, quest node). Nothing happens; ◎ does not restore. A reload does; taps then work.
- Probably the same root as #2. GUESS (confidence 55: several tries, pan preceded each).
- Correction (SEEN ~19:05): a tap after a pan did move the player, so the pan cause is disproved. Real pattern as in #2: some nodes ignore taps while others, even farther, respond. Cause unknown.
