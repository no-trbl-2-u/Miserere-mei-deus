# UX (screen 390x844, web)

1. [sev 3] Combat. Dice with a blank circle face cannot power any card; nothing says so. I read "no die matches your hand" with ANY-colour cards (Blow) in hand. Expected a "blank face" hint or long-press. Fix: tap die shows its colour and face. SEEN shots/023.
2. [sev 3] Combat. Die colours are never named (red=BODY, blue=MIND, purple=HEART, gold=WILD learned by tapping). Fix: stat glyph or label on die. SEEN shots/013.
3. [sev 2] Combat. Dragging a die onto a card does nothing, yet the hint says "drag a die onto your card"; only tapping attached it (web mouse/touch emulation; GUESS that a real finger differs). SEEN shots/013, log 06:3x.
4. [sev 2] Combat. With no usable die a card drag plays it at once, weak effect, no confirm. SEEN log (Word on turn 4).
5. [sev 2] Combat. Foe intent icon shows no number; tapping it opens nothing. SEEN shots/013.
6. [sev 2] Combat. "BARNACLE 1 if WARD holds" is hard to parse: WARD is the foe's guard, and the card deck also has a "Ward" card. SEEN shots/021.

## Delights
- WARD help popup is short and tells what gets past it (shots/022).
- Spare/Finish moment and the line after it (shots/025, 026).
- Cutscene art and prose (shots/004, 011).
7. [sev 3] Combat hand. Six cards overlap; a drag from a card's middle often picks its neighbour (Ward for Word, Barnacle for Fever). Tap-to-unstage works but is not told. SEEN fight 2, log.
8. [sev 2] Card reward. Tapping or holding an offer shows no keyword help (MERCY, SACRIFICE, EXILE unexplained there). SEEN shots/036-038.
9. [sev 3] Hazard. 60 s clock starts at FACE IT with a new screen of rules never shown before (cards, APPLY, die drop, two meters). Expected the clock to start on first move, or a first-time untimed round. SEEN shots/041.
10. [sev 2] Hazard. APPLY buttons under staged cards are 24 px tall (below a thumb target) and crowd the hand. SEEN 041/042, log.
11. [sev 2] Cache. "Take a card" / "Take the goods" hide what you get; the card shows only after the choice. SEEN shots/044.
12. [sev 3] Hazard. Cards with negative free values can be locked with one APPLY and not taken back; the running "FORCE -1" is easy to miss. Fix: warn or allow unlock before CONFIRM. SEEN shots/047, log.
13. [sev 2] Shop carousel. Fast swipes often do nothing; only a slow 600 ms drag moves it (web). SEEN shots/052-059, log.
14. [sev 2] Village. Rest price (6 sh) is visible only inside Rest; I spent to 0 first. Fix: show prices on the village buttons. SEEN shots/051, 065.
15. [sev 3] Combat. APPLY moves with the screen state (y 396-405 or 365) and can sit exactly where the momentum wheel is; a tap there opened the MOMENTUM help instead. SEEN shots/073, log.
16. [sev 2] Combat. Two cards can end up staged side by side; then tapping a die does nothing and it must be dragged. SEEN log fight 3.
17. [sev 2] Combat. The momentum wheel's lit nodes do not say which card gives which colour; the surge felt random. SEEN shots/082, 085.
18. [sev 3] Level up. The only visible effect of HEART/BODY/MIND is MAX VITAE; nothing says what each stat does. Fix: one line per stat. SEEN shots/101.
19. [sev 2] Map. Which nodes are reachable is unmarked; I tapped node after node to find roads (20+ dead taps), and tapping a visited neighbour moves at once with no panel. SEEN log throughout.
20. [sev 3] Level up. COMMIT and "keep deliberating" sit below the fold; nothing hints the ledger scrolls. I first reported it as a dead button (my error). Fix: pin COMMIT or fit one screen. SEEN shots/103, 107.
21. [sev 2] Reward screen at level up pushes TAKE CARD below the fold with no scroll hint. SEEN shots/133.
22. [sev 2] Shop. A bought weapon is not equipped and nothing says so; I found it only in Inventory > WEAPON slot. SEEN shots/141, 151.
23. [sev 2] Village (web). A browser "back" gesture drops you to the map and tapping the town node does not reopen it; only browser "forward" did. SEEN log 07:41-07:42.
24. [sev 2] Elite reward "UPGRADE INSTEAD" picks the card by chance; I did not expect that from the button. SEEN shots/202, 203.
25. [sev 3] Combat help popups (card, combo, status) close only on a small X near the END button; a second tap there ends the turn. It did (turn 14). Fix: tap anywhere closes, or move X away from END. SEEN log 08:2x.
26. [sev 2] TANGLE tag "2 plays left"/"CAN'T PLAY" is small and easy to miss. SEEN shots/176.
## Delight
- Potion dialog shows "VITAE 41 -> 116 (+75)" before drinking.
27. [sev 4] Map, finding the way. After the Wreck I could not find a road to the keep: nodes on the keep path are drawn but tapping them gives no panel and no reason. The only reason given anywhere is at The Far Bank ("THE ROAD IS SHUT ... Held by: The Saint Beneath"). The Saint Beneath quest is not listed under ERRANDS. The finished-looking errand "The Boat on the Rocks" keeps the same hint after the Wreck was cleared. No zoom in the web build ("drag . pinch"), so the map cannot be read as a whole. SEEN shots/235, 237, 238.
28. [sev 2] Map. Travel works only one hop at a time; recrossing the chapter costs many taps. SEEN log 08:3x.
