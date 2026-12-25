# Bugs
1. SEEN shots/028 and 027: reward card detail for Absolve at Dawn shows internal text "Merciful trial card, Payoff sub-lane." Steps: win first fight, open the rare card. Expected: flavour or nothing. Actual: designer note. Always (1/1). No page error seen. Severity 2.
2. SEEN shots/010, 018: card numbers differ between Deck screen and combat (Blow "Deal 2/5" vs "Deal 1/3"; Word "+25%" vs "35%"). No explanation shown. Absolve: "RADIANCE 6" on reward, "RADIANCE 5" in deck list (log ~08:59). GUESS: stat scaling.
3. SEEN shots/031, log 09:03-09:06: tapping a visible REST node that is not next to the player does nothing: no panel, no message. Later play showed only adjacent nodes react (GUESS: by design). The fault is the silence. Severity 2.
4. SEEN log ~09:35: Cracking Swing "DISCARD 2" discards cards with no choice; here it threw away Dawn Bulwark and Quiet Breath. Expected: choose or be warned. GUESS: by design. Severity 2.
5. SEEN shots/101, 102, log ~09:44: River Bridge quest node shows a "The Saint Beneath" card (+20 XP, Scavenger's Coat) with only LEAVE; no accept button; not listed under Errands after. Revisiting the node does not reopen it. Severity 3 (GUESS: the quest may be offered later).
6. SEEN shots/130: Bilge-Stalker caps plays ("0 of 2 plays left"); cards read CAN'T PLAY while dice remain. GUESS intended; no explanation on screen.
7. SEEN shots/145: Mending Vestments bought for 40 shillings was not worn (no prompt to equip at the shop); popup from the Glass-Boy still said Flame Guard "takes off Bracing Coat". Severity 2 (GUESS: intended, but easy to miss).
8. SEEN log ~10:43: Lighthouse QUEST node: cutscene (Enoch Marrable) then back to the map; no quest added to Errands, no reward, and tapping the node again does nothing. GUESS: the SKIP or last tap dismissed the offer. Severity 3.
9. SEEN shots/151, log 10:44:22-25: on the map, a touch drag to the right (80,450 to 320,450, to pan) went browser-back to "NEW GAME / WHO WALKS" character select. `forward` restored the run. Once. Severity 4 (GUESS: swipe-back gesture; a mis-tap on CONFIRM there could overwrite the run).
10. SEEN shots/152 (hazard chapel result): result says "0% OF THE GOAL" although the Force bar was part filled; Escape had gone negative. GUESS: both meters required, so percent is the lower one. Severity 2.

Page errors: none seen in log.jsonl. Other 'ERROR' lines in the log are the tester's own taps on text not on screen.
