# UX (severity 1-4)

## Delights
- Map move needs TRAVEL HERE confirm: a stray tap does not move (SEEN).
- Load Game greys out with no save (SEEN shots/003).

## Problems
1. Hazard: CONFIRM disc covers part of the right-hand card (Iron Grip). Expected: card fully visible. Sev 3. SEEN shots/*hazard-board*. Fix: move CONFIRM above or beside the fan.
2. Hazard: after dropping a die, APPLY buttons appear; tapping APPLY changed nothing visible (the X die stayed X). Expected: a visible effect or a message. Sev 3. SEEN (screens 0:34 and 0:24; note line 09:0x). GUESS on whether it is a bug.
3. Hazard: a die that matches no card just snaps back, no message. Sev 2. SEEN. Fix: say "no card takes this colour".
4. Hazard: 60 s timer starts with the first rules; no time to learn dice and APPLY. Sev 2. SEEN.
5. Settings TEXT SIZE LARGER: inventory slot cards overlap and clip ("WEAPON" label cut, "Suppliant's Ri..."), map title reads "The Breakwa...". Sev 3. SEEN shots/*menu-bar4*, *map-first*. Fix: wrap, let rows grow.
6. Map panel and quest card cut long text with "..." even at DEFAULT text ("Ann Greave's brot..."). Sev 2. SEEN shots/*map-default-size*.
7. Map: nodes labelled BATTLE (Gallows Crossroads, Field Road, Quay End, Harbour Steps, Bridge Approach, Town Gate) started no fight on arrival, and nothing said why. Sev 2. SEEN log /exploration 08:52-08:58. GUESS: fights are chance-based.
8. Rules glossary ends an entry with "(experimental)": developer wording. Sev 1. SEEN shots/*glossary-first*.
9. Card reward shows internal text "Defender trial card, Payoff sub-lane." and a long "TWO HEXAGONS" note. Sev 3. SEEN shots/*reward-devtext*. Fix: remove the trial line.
10. Barnacle junk card: "utility" / "This effect — minor for now". Sev 3 (see bugs 3).
11. Word: card says Vulnerable 14% free / 35% with die, deck and keyword say 25%; Blow says Deal 3 here, "Deal 5 VITAE" in the deck screen. Sev 2. SEEN shots/*deck-first*, *blow-inspect*.
12. Momentum wheel (heart, body, mind) does not say which colour a card or die is; my die order never lit the third node. Sev 2. SEEN.
13. APPLY button moves (y 342 without die, 365 with) so a learned tap misses. Sev 2. SEEN.
14. END tap during card animation is swallowed. Sev 1. SEEN log ~09:05.

## More delights
- Drag a staged card back down to cancel.
- The Open Hand button explains itself and states the Conviction need.
- Victory screen: foe epitaph, XP bar, card choice with a greyed TAKE CARD until one is picked.
15. Hand fan: cards overlap; a drag at the listed centre of a card picks up its right neighbour. Sev 2. SEEN fight 2 (meant Rose Wrap, got Blow). Fix: wider gaps or lift the card under the finger before drag.
16. Several dragged cards can sit staged at once; they cover the foe HP bar and status icons. Sev 2. SEEN shots/*four-staged-cover-hp*.
17. Turn-limit text "2 of 2 plays left" and crescent icon appear with no explanation. Sev 2. SEEN shots/*plays-limit*.
18. Crash report overlay has one "close" at the very bottom of a long log; browser back changes the page under it but keeps it open. Sev 2. SEEN shots/*crash-report*.
19. Numbers disagree: Bristling Blow shows DEAL 2 in a fight, "DEAL 4 to 6" on upgrade; Word upgrade reads Vulnerable 25% to 26% while the card shows 14% / 35%. Sev 2. SEEN shots/*upgrade*.
20. Closing the app mid-fight restarts it (screen says "What was done before is undone") with a new hand and full foe VITAE: a bad opening can be re-rolled. Sev 2. SEEN shots/*fight5-restart*.
21. A die drag that misses leaves APPLY reading FREE; a global like Rose Wrap+ then plays as the 3-turn version with no warning. Sev 2. SEEN fight 6 (hourglass 2 by the card name).
22. With banked dice the tray wraps to a second row and the hand shifts; dice move under the thumb from turn to turn. Sev 2. SEEN shots/*banked-dice-wrap*.
23. Five banked dice wrap into two rows that cover the foe art and momentum wheel. Sev 2. SEEN shots/*dice-cover-foe*.
24. Open Hand button did nothing on tap, double tap and hold for one turn with 8 Conviction (needs 4), with no message; it worked the next turn. Sev 2. SEEN shots/*open-hand-dead*. GUESS why.
25. Journal: the chronicle of felled foes grows above ERRANDS and pushes the current errand below the fold; no hint where the Paid Key is. Sev 2. SEEN shots/*memoir-keep*.
26. The staging slot sits at a different height depending on how many dice rows are banked (y 190 to 313 for the die target); APPLY moves with it. Sev 2. SEEN fight 12.
27. Hazard: play area holds only 3 cards, not stated; cards with negative free values look like normal picks. Sev 3. SEEN shots/*wreck*.
28. Hazard: after APPLY the card says "LOCKED" and new cards draw, but no free slot opens. A 60 s clock leaves no time to work this out. Sev 3. SEEN.
29. Hazard fan: cards overlap, drags pick the neighbour. Sev 2. SEEN.
