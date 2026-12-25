# UX

## Small phone (360x740)
1. Hand of 5-6 cards overlaps: most cards show a 25-50px strip; card names and text clipped. Expected: readable or scrollable hand. I mis-grabbed the wrong card twice (Blow for Draw the Fever). Sev 3. shots 012, 029, 030. Fix: tap-to-fan / larger spread.
2. Drag release played a Global (Rose Wrap, costs 3 VITAE a turn) with no confirm. Expected: stage + APPLY. Sev 3. shot 016. Fix: always stage.
3. Signature button (dove) casts on one tap, no preview or confirm (wanted to read it). Sev 3. shot 022.
4. "drag a card onto SCRAP" prompt, but no SCRAP target visible at rest; 4 drop spots failed. Sev 3. shot 023-024.
5. Card zoom: "+DIE - HEART/WILD" wraps as "HEART/W ILD"; keyword panel clipped, needs scroll. Sev 1. shot 013.
6. Barnacle card face reads ": utility" (meaningless). Sev 2. shot 029.
7. Reward cards show only the die line; FREE line needs a long press nothing hints at. Sev 2. shots 037, 040.
8. Map opens with a 190px story banner over the map. Sev 1. shot 007.

## Delight
- Card zoom with keyword glossary; momentum explainer (shot 025) is clear.
- Engraved art, narrator lines, mercy prompt.
9. Reward screen header "Merciful set, 1 of 5: one card from Merciful" reads like a puzzle; shots 041, 059. Sev 2.
10. Two cards can be staged at once, each with its own APPLY; on a narrow screen the second staging looked like a mistake (shot 055). Sev 1.
11. HAZARD on small screen, sev 4: 60 s clock; five cards overlap and cover the dice area below the CONFIRM button; a drag that is slightly short/held opens a card detail popup instead of staging (cost ~25 s); card text unreadable at this size; CONFIRM overlaps the right card. Result: failed, -5 max VITAE. shots 062-063. Fix: bigger cards/2 rows, pause clock while a popup is open, tap-to-stage.
12. INVENTORY, sev 4 on 360x740: the item list viewport is about 70px tall (below the worn panel and above the nav); slot-filtered list is a 15px sliver; scrolling stops at 73px; a found armor is hard to reach to wear/compare. shots 068-075. Fix: collapse the worn panel on short screens, or let the page scroll.
13. Item card text truncated ("Special: +2 ...", "grants The Open H..."). Sev 2. shot 068.
14. Card faces show base numbers, not weapon bonuses (Blow "DEAL 3" hit 5 first time: Opening Blade "First DEAL +2"). Sev 2.
15. Momentum: a die on an "any" card does not advance the wheel, gold dice neither; nothing on screen says so (I expected them to). Sev 2. shot 082.
16. A staged card sits on top of the foe VITAE number. Sev 2. shot 084.
17. The dove (signature) button moves down when the foe gains a second status row; a tap on the old spot does nothing. Sev 2. shot 106.
18. Free-play drags sometimes fire and sometimes stage (two "APPLY - FREE" cards at once); overlapped cards make it unclear which was grabbed. Sev 2.
19. Level-up screen: MIND row clipped behind the COMMIT bar; no text says what a stat scales. Sev 2. shot 112.
20. Upgrade picker: cards are an icon carousel with no names on the icons; finding a card took ~12 drags/taps; "NOT THIS ONE" sits on the screen edge. Sev 2. shot 126.
21. Relic screen: title "Bleeding Signet" runs into the frame at 360 wide ("Signec"). Sev 1. shot 132.
22. Quest turn-in: after wearing the relic the page is long; ACCEPT sits below the fold with no scroll hint (needed a drag). Sev 2. shot 134.
23. Relic names clipped by the frame at 360 ("Ruby Signet" reads "Signec"). Sev 1.
24. VILLAGE, sev 3: on 360x740 the BLACKSMITH button sits under TAKE THE ROAD (needs a 77px scroll with no cue). A tap on the visible BLACKSMITH area left the village; the Anvil was lost for this visit. shot 140. Fix: don't overlap the footer button; show scroll fade.
25. Shop: removed card message and next price are clear (delight). Card list to remove runs below the fold (506px scroll). Sev 1. shot 143.
26. HAZARD, sev 4: second timed hazard lost purely to input (60 s): 6 drags to stage a card opened card popups or did nothing; 0% of goal; -12 VITAE, -5 max VITAE. Popups do not pause the clock. shots 062, 146. Fix: tap-to-stage and tap-a-die-then-card as alternatives to drag; pause on popup.
27. Elite reward: after the upgrade hold I landed on the Book of Deeds screen rather than the map; no confirmation of the upgrade shown. Sev 2.
28. /hazard | APPLY buttons under staged cards | unclear whether free values count without tapping APPLY; ran out of the 60 s clock working it out | 3 | (look only) | say "staged = counted" or drop the buttons.
29. /exploration | quest "Ready to turn in at The Keep Gate" should point to the node | tapping the quest card opens the memoir; no marker on the map, about 40 taps of searching the road on a 360 px screen | 3 | (look only) | tap the quest to centre the map on the target.
30. /hazard | the two black (blank) dice and APPLY buttons | a CONVERT free effect showed no result and APPLY did nothing visible; stopped at 12/13 | 3 | (look only) | show what APPLY did; say why a die cannot drop.
31. /rest | upgrade picker shows one card at a time with 5 tiny circles | finding one card in a 16-card deck takes many taps; no list view | 3 | (look only) | list all upgradable cards with before/after.
32. /exploration | nothing marks which node is the Keep Gate; about 40 minutes of map search; far nodes give no panel, thick lines and fog read as dead ends | the keep road (West Cliff Road) is only visible after zooming out | 4 | (look only) | marker or arrow for the quest target.
33. /combat-encounter | under TANGLE a dragged card should say why it will not play | short drags are silently ignored | 3 | (log 19:05) | show the tangle line on any attempted drag.
34. /combat-encounter | staging should pick the card I touched | with 5 cards the fan overlaps and a neighbour is staged; a tangled card cannot be dragged back | 3 | (look only) | wider strips or tap-to-lift; let staged cards be returned.
- Delight: the boss lines and art land well on a small screen; the payoff of THORNS under VULNERABLE is very satisfying.
