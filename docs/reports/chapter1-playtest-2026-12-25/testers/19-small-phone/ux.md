# UX (severity 1-4). All SEEN unless marked.
1. Map: nodes 28x28 tap targets, several near each other. Expected >=44px. Sev 2. shots/015. Fix: larger hit areas.
2. Map: first-visit place text covers ~40% of map until tapped away. Sev 1. shots/007. Fix: clear "continue" cue.
3. Map: quest objective truncated ("Ann Greave..."); tap opens the journal (works). Sev 2. shots/015.
4. Inventory: weapon/armor/relic text truncated with "..." ("Special: +2 ...", "grants The Open H..."). Sev 3. shots/011. Fix: wrap or show two more lines.
5. Inventory: "WEAPON"/"ARMOR"/"RELIC" labels overlap the slot frame top border. Sev 2. shots/011.
6. Inventory: gear grid starts at bottom edge; only icon tops visible above nav bar, no scroll cue. Sev 3. shots/011.
7. Deck: tapping the last card (Rose Wrap) opens detail below the fold, behind the nav bar; needs manual scroll. Sev 2. shots/013. Fix: auto-scroll to the detail.
8. Deck: list text truncated ("THORNS..." in Rose Wrap). Sev 1. shots/012.
9. Fight: hand of 5-6 cards fans so tightly that names and rules text are unreadable (~40px slivers). Sev 4. shots/019, 023, 027. Fix: two rows, or raise/magnify on press.
10. Fight: tapping a card's visible area can open/stage its neighbour (wanted Siphon got Rose Wrap; wanted Word got Ward). Sev 3. shots/029. Fix: larger exposed strips.
11. Fight: detail-view close (X) sits on top of END; a second tap ends the turn (I did this by accident: lost the turn, took 7). Sev 3. shots/021 (X position) vs 019 (END). Fix: move X or block input briefly.
12. Fight: enemy status line ("BARNACLE 1 if WARD holds") runs under the intent icon. Sev 2. shots/032.
13. Fight: hint lines ("no die matches", "unusable dice discarded") overlap art and cards. Sev 2. shots/019.
14. Card detail: die label "+DIE · ANY/WILD" wraps into an orphan "D". Sev 1. shots/021.
15. Reward: card choices are below the fold, no scroll cue; card text tiny. Sev 2. shots/033, 034.
16. Fight: die assignment (drag card up, then drag die onto it, then APPLY) is not explained by the "drag a card up to play it" hint; my first die drags failed. Sev 2.
17. Fight: dragging a card up sometimes plays it free at once (no die step), sometimes stages it with APPLY. Once Siphon went free with a matching die ready. Sev 3. shots/042. Fix: always stage, then confirm.
18. Fight: banked die adds a second dice row and moves the others up ~85px mid-fight; muscle memory breaks. Sev 1.
19. Fight: the dove button (left, small, no label) spends all 4 Conviction on one tap, no confirm, no label; it applies MERCY (heals foe 7, later bursts for twice the total). The only explanation is a long-press on the status icon afterwards. Sev 3. shots/050. Fix: label + confirm sheet.
20. Level-up (Ascend): COMMIT is off-screen with no scroll cue while a ~90px blank band sits above the nav bar. Sev 3. shots/062 vs 063. Fix: pin COMMIT or use the full height.
21. Level-up: no text on what HEART/BODY/MIND do (only MAX VITAE updates). Sev 2. shots/061.
22. Fight: cards picked by drag often are not the card under the finger (overlap; see #10): happened 5+ times across fights 3-5. Sev 3. log.jsonl notes.
23. Fight: a "play limit" effect greys cards with "CAN'T PLAY"; the small counter text ("0 if 2 plays kept") overlaps the status icons at this width. Sev 2. shots/069.
24. Inventory gear list unusable at 360x740 (bug 2). Sev 4. shots/101. Fix: make the whole page scroll, or open the list as a full sheet.
25. Shop: card removal list shows about 3 rows; long deck needs scroll inside a small box. Sev 2. shots/096 run (095).
26. Shop (delight): money and VITAE in the header; card carousel reads well at this size.
27. Hazard (timed 60s): 4 cards' text is unreadable (tiny, fanned); APPLY buttons under staged cards, one hidden under CONFIRM; die dropped on wrong-colour card does nothing, no feedback. Sev 3. shots/112 and log.
28. Hazard: flavour text overlaps the timer/header band at the top (long paragraph pushes into it). Sev 2.
29. Hazard: rules card before start is clear and fits (delight).
30. Fight: "drag a card onto SCRAP" hint, but no SCRAP zone is visible on screen; drag up just plays the card. Sev 3. shots/118, 116 run.
31. Fight: three staged cards at once cover the foe, conviction box and each other. Sev 2. shots/117.
32. Rest upgrade picker: thumbnails have no card names, and "NOT THIS ONE" is clipped at the bottom edge. Sev 2. shots/130.
33. Map: tapping a non-adjacent node does nothing (no message). Backtracking across the town is many single taps, and which nodes are linked is hard to read at 360px. Sev 3. shots/145-146. Fix: tap-to-walk over cleared nodes, or dim unreachable ones with a toast.
33b. Hazard "The Wreck": six cards, two rows of staged cards collide with CONFIRM and the fifth card's APPLY is off the grid; card values unreadable at this size; ran short (33%). Sev 3. shots/164, 165.
35. Map fully zoomed out at 360px: node icons grow relative to the map and pile on each other (shots/186); it is the only view that shows where roads go. Sev 3. Fix: shrink icons with zoom.
36. Map: a road is drawn from the windmill toward the keep quest marker, but tapping its next node does nothing and nothing says it is closed or why. Sev 3. shots/193. Fix: show a lock and a line of text.
37. Hazard: dice sit where easy to miss and only attach on an exact drag (my earlier misses were partly my aim; SEEN attaching on Manor Road); a fifth/sixth staged card drops below the grid; 60-75s timer. Sev 3. shots/198, 203.
38. Village: the third option (BLACKSMITH) is clipped under TAKE THE ROAD, label invisible, no scroll cue (55px scroll). I visited two villages and missed it for 2 hours. Sev 4. shots/208, 244. Fix: fit three options at 360x740.
39. Delight: a shut road explains itself ("The road is shut... Held by: The Saint Beneath"), shots/264. But "The Saint Beneath" is not in the journal and nothing says how to start it. Sev 2.
40. Quest talk screen: four progress dots with one lit, but the screen does not swipe; meaning unclear. Sev 1. shots/262.
38b. Confirmed in Harbour Town too: BLACKSMITH hidden until a 77px scroll (shots/274).
41. Map: tapping a non-adjacent or closed node is silent; at default zoom neighbours are hard to tell. I read several as dead taps before zooming in (shots/279, 283). Sev 3.
