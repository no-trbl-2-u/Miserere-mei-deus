# UX
1. [3] Combat: the dove button under Conviction has no label; one tap spends 4 Conviction, no confirm, hold shows nothing. Expected a description. shots/025. Fix: label + hold text.
2. [3] Combat, staging a card with a die: the APPLY button is drawn behind the hint line ("the foe shows its next move...") and sometimes unreadable; its height moves between turns (y343 to y400); a tap near it opened the MOMENTUM help. shots/022, 026. Fix: hide hint while staged, fixed APPLY position.
3. [2] Combat: intent icon (sword/skull) gives nothing on tap or hold. Fix: show the number and effect.
4. [2] Deck screen: long-press opens nothing until release; tap expands. Map nodes have no hold info.
## Delights
- Painted foe art, readable status popups (LEECH, WARD, MERCY, VULNERABLE) in plain words.
- Card zoom shows both no-die and +die values.
5. [2] Combat: a card dragged up sometimes plays free at once (no die can be added), sometimes stages with APPLY. Expected one behaviour, or an undo. SEEN: Siphon and Rose Wrap, log about 09:10-09:15.
6. [2] Combat: die tray positions shift with the number of dice; a die drag that misses gives no feedback.
7. [2] Reward: offers labelled "Merciful set" gave no Blood Price card in 2 offers; the screen never says how to get other sets. SEEN shots/038, 042.
8. [3] Combat: with two rows of banked dice, the APPLY button moves up behind the foe art and is invisible; the card can't be applied by eye. SEEN shots/046, button at y255. Fix: keep APPLY above art with solid backing.
9. [3] Level-up ledger: COMMIT is below the fold with no scroll cue; the screen looks finished with 0/1 points. SEEN shots/051-052. Fix: pin COMMIT.
10. [2] Level-up: no text says what Heart, Body, Mind do (only Max VITAE delta shows).
11. [3] Hazard: new ruleset (negative values, APPLY vs die, LOCKED, reserve) under a 60 s clock on first sight; rules card is 5 lines. Expected an untimed first hazard. SEEN shots/055-057. (The clock is harsher for me than for a touch player; tooling latency.)
12. [3] Combat: the close (X) button of the card zoom sits over END; a second tap or a mis-timed close ends the turn. Happened once. SEEN shots/085, log 09:44. Fix: move X or ignore taps briefly.
13. [2] Reward labelled "Blood Price set" showed two Mercy cards (Grace Called Due, Call Back a Kindness). Expected Blood Price cards. SEEN shots/096.
14. [2] Quest "climb to the dark tower": no marker or hint on the map for where it is; unexplored roads are black dots that cannot be tapped. Cost me many probe taps. SEEN shots/082, 091-093.
15. [3] Map: tapping an adjacent visited node travels at once, no preview or confirm; nodes are 28 px. I moved by accident more than once. SEEN log about 09:28.
16. [3] Hazard: dragging a die onto a card gives no feedback on colour mismatch; APPLY looks enabled but does nothing; "CONVERT" effect unclear; 60 s clock keeps running. SEEN shots/130.
17. [3] Combat: with free cards staged, taps on the top-row APPLY toggle a help popup or nothing; stale staged cards cover the foe. Also "2 plays left / curfew" appears with no explanation of the cause. SEEN shots/136-137.
18. [2] Quest reward was a second Siphoning Blade, identical to the weapon already worn; the screen says "takes off Siphoning Blade". Expected a different reward. SEEN shots/150.
19. [4] Boss: "drag a card onto SCRAP for Conviction" but no SCRAP target is visible anywhere; Barnacles stay in hand, play does nothing, and the hand locks. I tried 6 drop points. Expected a visible SCRAP zone. SEEN shots/163-167, log 10:45-10:52. Fix: draw the zone; let Barnacles be discarded.
20. [2] Satchel: potion USE opens a sheet far below the slot; the first tap on USE appeared to do nothing until the confirm dialog showed. SEEN shots/170.
