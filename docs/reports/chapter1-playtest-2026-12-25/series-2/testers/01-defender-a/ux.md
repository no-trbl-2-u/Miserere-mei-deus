# UX

- U1 (sev 2) combat hand: fanned cards overlap; a drag near a card's centre can pick up its neighbour (happened 3 times with the scripted pointer; on touch I cannot judge). Expected: the card under the finger. SEEN log ~11:30-11:35. Fix: lift/highlight the card on touch-down, or less overlap at 6 cards.
- U2 (sev 1) first turn: the FREE line of a card is not printed on the hand card face; only the paid line. SEEN shots/016. Fix: show both.
- Delight: Barnacle drops when a body die is spent, and the foe's telegraph line "BARNACLE if WARD holds" told me why. SEEN shots/019.
- U3 (sev 3) hazard puzzle: first one met has a 60 s clock that runs while you learn it; drawn cards and conjured dice only appear after APPLY under a staged card, which the how-to card (shots/033) does not say. SEEN shots/033, 034. Fix: state "APPLY fires the card's draw/die", or start the clock on first touch.
- U4 (sev 2) combat: the fanned hand makes it easy to stage the neighbour card; dragging the staged card back down returns it (good, but not said on screen). SEEN log ~11:45.
- U5 (sev 1) reward screen says "Merciful set, 1 of 5: one card from Merciful" for a player who did not choose a lane; I did not understand what sets it. SEEN shots/023.
- U6 (sev 3) level-up: COMMIT sits below the fold with no scroll hint; the text list says it is there but the screen ends at "reset". My first level-up (L2) did not apply for the same reason and I did not notice until L3 said "2 levels gained". Expected: pinned COMMIT. SEEN shots/085.
- U7 (sev 3) map: moving back across the map is one tap per node, the camera does not follow a move, roads are hard to read at default zoom, and no marker shows where the current quest target is ("dark tower"). About 10 minutes of my run went to finding the next node. SEEN log 12:20-12:32, shots/098-105. Fix: quest pin and tap-any-visited-node travel.
- U8 (sev 2) hazard: a short tap on a hand card opens a full-screen card sheet while the 60 s clock runs. SEEN log ~12:31.
- Delight: the Anvil shows the die's six faces and says what MANA, BOON and MISS do. SEEN shots/112.
- U9 (sev 1) village REMOVE/BUY flow: "1 of 5" carousel shows 3 cards at a time; SOLD state is clear.
- U10 (sev 1) a browser restart mid-fight replays the fight from the start; the game says so ("The fight begins again. What was done before is undone."). SEEN log 12:40.
- U11 (sev 2) six dice wrap to a second row that pushes the hand down and covers the foe; cards sit lower than usual. SEEN shots/118.
- U12 (sev 3) combat: dragging Briar Surge up with no die it accepts (PAID-only card) does not stage it; the card leaves the hand (scrapped or lost), no confirm. Happened twice (Town Gate, Upper Town). GUESS that it is the scrap zone. SEEN log 12:53 and 13:00.

## U13 - map: "walked already" toast (severity 3)
Screen: /exploration. Expected: tapping a visited node either moves me or says how to get there. Happened: the node looked joined to my position by a long road (the line passes close to the windmill node but runs from the Gallows), and the toast said only "walked already". I read it as the only road to the keep being closed and nearly stopped the run. Screenshot: shots/140. Fix: toast "Not next to you", or walk the path, or route lines clear of nodes they do not join.

## U14 - combat: staged Barnacle (severity 3)
Screen: /combat-encounter, boss. Expected: with 7+ cards I can pick the one I want. Happened: the fanned hand hid Blow and Deep Well behind Barnacles; drags staged a Barnacle (two at once) which offers "APPLY - FREE" though it cannot be played; I lost one turn's cards. The small X unstages it. Screenshot: shots/150. Fix: Barnacles never stage; spread or scroll a large hand.

## Delights
- The Keep Gate serjeant and the Far Bank ending: short, clear, earned. SEEN shots/144, shots/157.
- THORNS answering one boss attack with 462 damage felt great once. SEEN shots/149.
