# UX

## Problems
- [Combat] Dragging a card with no usable die plays its FREE line at once, with no confirm; with a usable die it stages. Same gesture, two outcomes. Severity 2. SEEN log 11:28. Fix: stage both, or say so on first use.
- [Level up] COMMIT sits below the fold with no scroll cue; it took two drags to find. Severity 2. SEEN shots/026. Fix: pin COMMIT to the bottom.
- [Combat] A card can be left in the staging slot with a die that does nothing for it; Barnacle accepted a wild die with "APPLY - WILD DIE". Severity 2. SEEN shots/023. Fix: refuse dice on curses.
- [Combat] APPLY - FREE stays active when the die missed the card, so a slip spends the card for its weak line. Severity 2. SEEN log 11:4x. Fix: confirm or undo.
## Delights
- [Hazard] "1 CARD IN RESERVE / DRAW 2" did not draw when staged; unclear when draws happen with a 60 s clock. Severity 2. SEEN shots/030. Fix: say when DRAW resolves.
- [Hazard] After staging several cards, an APPLY button appears under each. The intro never mentions it; I could not tell whether a staged card already counted or when DRAW fires, with the clock running. Severity 3. SEEN shots/035-036, log 12:02. Fix: show per-card status, explain APPLY in the intro, pause the clock on the first hazard.
- [Hazard] APPLY locks a card with its free line even while a matching die is unused; no undo. Expected: confirm or unlock until CONFIRM. Severity 3. SEEN shots/038-039, log 12:04.
- [Map] Nodes are unlabelled icons. No way to tell visited from unvisited, or where a road goes, without tapping each; dark fog hides the rest; a tap on a non-neighbour does nothing and says nothing. A completionist has to probe node by node. Severity 3. SEEN shots/057-060, log 12:10-12:15. Fix: mark visited, name nodes on tap even when not adjacent, say "no road from here".
- [Hazard] APPLY under a staged card sometimes ignores taps and gives no message saying why. Severity 2. SEEN shots/094-096.
- [Hazard] Clifftop Chapel: 17 of 19 force, escape -3, result "0% OF THE GOAL", -12 VITAE and a -5 max scar. 0% reads as nothing done. Severity 2. SEEN shots/138 and the result shot. Fix: score each meter and show both.
- [Satchel] A bought armor is not worn and sits below three others in a tiny inner scroll area that ignored several drags; I nearly left it. Severity 2. SEEN shots/157. Fix: offer "wear now" at purchase, make the whole page scroll.
- [Combat] Signatures never usable in the boss fight: Conviction stayed 0. The hint says "drag a card onto SCRAP" but I saw no SCRAP target; dragging onto the CONVICTION box played the card free. Severity 3. SEEN log, Wreckmaster/boss fights. Fix: draw a visible SCRAP zone.
- [Combat] Hand cards overlap so much that a drag aimed at one card often grabbed its neighbour (Blood for Blood+ vs Blow, Word vs Forfeit Strike+). Severity 3, several times. SEEN log, boss fight. Fix: lift the card under the finger before it stages; make X large.
- [Quest] After the last turn-in there is no "chapter complete" screen. The way on is a node across the bridge, off screen, under fog; I found it by panning. Severity 3. SEEN shots/150 and log 13:45. Fix: centre the map on PATH ONWARD after the turn-in.
- [Map] The ◎ recentre and the drag offsets move nodes between looks; returning from the keep to the bridge took about 10 single steps with no route preview. Severity 2. SEEN log 13:36-13:42. Fix: tap a visited node to walk there.

## Delights
- Node cutscenes (the sold lamp at Harbour Light Pier, the drowned mender) give each fight a reason. SEEN log.
- The Paid Key errand and Serjeant Dunmore's orders; the drowned lamp under the keep. SEEN log 13:2x.
- Momentum chain (heart, body, mind earns a die) makes card order a real choice. SEEN boss fight.
- Win screen text for the boss: the room goes dark around him. SEEN shots/149.
