# UX

1. [sev 2] Deck view vs combat: Blow reads "Deal 5 VITAE" in the Deck list, "DEAL 3" (die) / "Deal 1" (no die) in combat. Expected one number. SEEN shots/012-menu-icon5.webp, shots/025-fight1-blow-inspect.webp. Fix: show both values in the Deck list.
2. [sev 2] Card corner badges ("3", "1", "14%", "2") have no legend on the card inspect screen; I could not learn what they mean. SEEN shots/024-fight1-card-inspect.webp. Fix: label in inspect.
3. [sev 2] Barnacle inspect says "This effect — minor for now." and "no effect": reads like placeholder text; does not say how to get rid of it. SEEN shots/028-fight1-barnacle-card.webp.
4. [sev 2] Foe intent icons (swords, shield, skull, warning) carry no number or text; tap and hold show nothing. SEEN shots/023-fight1-intent.webp, 029-fight1-turn5.webp. Fix: tap shows the move.
5. [sev 1] Dragging a die onto a card needs the card's current position, which moves up or down by 60 px as the HUD reflows. SEEN shots/026-fight1-rosewrap-die-refused.webp (die did not attach on first drag; a driver drag, not a finger: GUESS whether a player hits this).

## Delights
- Cards can be staged, then die, then APPLY: clear and undoable. SEEN shots/026.
- "only a HEART or WILD die can power Rose Wrap" states the rule at the moment it matters.
- Map node preview with BACK / TRAVEL HERE stops mis-moves. SEEN shots/018-node-first-fight.webp.

6. [sev 3] Card rewards after both fights were "Merciful set" only; a player wanting another family cannot tell how to get it. SEEN shots/032, 040. (Feel note, not a bug.)
7. [sev 2] A staged card can be undone by tapping it, but no on-screen text says so. SEEN turn 2 of fight 2 (log).
8. [sev 2] Hand cards overlap; dragging the middle of a visible card picked its neighbour several times (driver drag; GUESS for a finger). SEEN log, shots/030.

9. [sev 3] Momentum: I could not tell what colour a card counts as. Rose Wrap (heart die), Draw the Fever (body die), Word (mind die) lit only two nodes, no surge. The popup says HEART, BODY, MIND but cards show no stance colour. SEEN shots/046-fight3-surge.webp, log fight 3 turn 3. GUESS: momentum reads card colour, not die colour.
10. [sev 1] Delight: the Thornwall inspect screen explains the corner hexagon numbers ("TWO HEXAGONS"); ux #2 is only true of cards without that note. SEEN shots/044-fight3-thornwall-inspect.webp.

11. [sev 2] Level-up: the COMMIT button sits below the fold with nothing showing the page scrolls; I believed there was no confirm and tried to leave. SEEN shots/065 and 066 (no COMMIT), 067 (after scrolling).
12. [sev 1] Staging a card and then a die works, but a card keeps no die if it was not staged first: "no staged card can take this die". Clear message. SEEN log, fight 4.

13. [sev 2] After a level-up victory, the card-reward TAKE CARD button falls below the fold with no scroll hint. SEEN shots/085-style screen at fight 6; log (tap "TAKE CARD" failed: no visible text).

14. [sev 2] Shop card carousel: swipes and taps move unpredictably (a swipe can land back on card 1); only one card is readable at a time, so comparing five cards is slow. SEEN log, shots/091-093.
15. [sev 3] Smith upgrade picker shows small round icons with no names; I had to tap through to find a card. SEEN shots/097.
16. [sev 1] Delight: the shop says price, what the next removal costs (5, then 10) and the VITAE in the header. SEEN shots/095.

17. [sev 3] Hazard: 60 s timer starts on FACE IT, a new rule set (mana dice, ◆, blank, per-card APPLY) appears with no practice. Which die powers which card is not labelled; I ran out of time. SEEN shots/102, 103, log 09:35.
18. [sev 2] Hazard: "Your stats unlock nothing here" and "A matching die powers a card" do not say what matching means (colour? symbol?). SEEN shots/102.
19. [sev 1] Exploration screen: a "Rose Wrap" card text sits under the bottom bar area (off-screen or behind it) on the map. SEEN log see output y822; not visible in screenshot.

20. [sev 3] Blood for Blood: the SACRIFICE X stepper starts at 1 and sits inside the small staged card; APPLY is right below. I paid 1 and dealt about 4 where 36 was possible. SEEN fight 7 turn 1 (shots/106-108), corrected turn 6 (shots with 12). Fix: default X to the max affordable, or a bigger stepper with the damage preview.
21. [sev 2] Blood for Blood's no-die line reads "SACRIFICE 3, DEAL 5" while the card face shows "-3 / 5" corners; the split corner is unreadable without the inspect screen. SEEN shots/107.
22. [sev 2] Barnacle junk cards pile up (up to 3 in one hand) with no on-screen way to clear them. SEEN shots around fight 7 turn 8.

23. [sev 2] "tangled, the next cards cannot use their FREE line, pay with a die" appears as a small line only after staging; the debuff icon was not explained before. SEEN shots/124.

24. [sev 3] Hazard, second time: after a card is staged the die slot moves with the row, and a staged card locks without a die; my die drags failed with no message. The fan hides which card a drag will pick (I staged the negative "Pawned Breath" twice). SEEN shots/133-134, log 10:01-10:02. Driver drags; GUESS how a finger fares.

25. [sev 3] Inventory: with the ALL filter the phials sit under the bottom nav; a tap on them opens the map. Choosing PHIALS helps, but the potion's USE button is still below the fold and only a drag from the screen's left edge scrolled to it. SEEN shots/135-137.
26. [sev 2] Stray card text ("Crimson Pact ... In play for the rest of combat", earlier "Rose Wrap ...") stays in the page under the nav on map and inventory after a fight. SEEN log see output (text only, not visible).

27. [sev 2] The Wrecker's rule "End your turn with GUARD up" has no word on what happens if not. SEEN fight11 intro.
28. [sev 2] Die positions move when the tray changes (banked dice, staged cards), so a remembered spot misses. SEEN fight 11 turn 8 (die not taken until re-found).

29. [sev 4] After the elite and both quest givers, nothing says where to go next: no marker for the keep or the quest target, and fogged map beyond known nodes. I walked back and forth over visited nodes. SEEN shots/154-165.
30. [sev 3] Walking back is one tap per node, with no "travel to" for a visited place. SEEN log 10:21-10:26.
31. [sev 2] Visited nodes move you on a single tap (no preview), unlike new ones; one tap moved me by surprise. SEEN log fight 9/10 walk.

32. [sev3] Anvil after upgrades: TAKE THEM AND GO is pushed below the 844px screen by the extra cap and "one card a visit" lines; only reachable by scrolling, nothing says it scrolls. shots: smith exit-offscreen. Fix: pin the exit button.
33. [sev2] Shop REMOVE A CARD list opens under the fixed LEAVE button and removes on one tap with no confirm. Fix: confirm step, list above the button.
34. [sev2] Cache "Take a card / Take the goods": neither side says what you get; card is a single forced Salve added with no decline. Fix: preview the card, allow decline. shot: pass card.
35. [sev3] Hazard with two required meters (Clifftop chapel): Force stood at 14/19 and Escape at -2/1, result screen says "0% OF THE GOAL". Expected a number that matches the bars, or which meter failed. Time 0:44 to 0:31. shot: chapel result. APPLY buttons under staged cards with no matching die did nothing when tapped, no message.
36. [sev4] Chapter route: Tolliver Pease says "Not while he sits in that house" and offers no accept; the Saint Beneath quest sends you "down under the keep", the keep sits on dark water paths that cannot be tapped, and Deeds lists only "The Boat on the Rocks" with no location. After 2h+ and nearly every node I could not find the next step. Fix: marker or hint for the next objective; list every quest heard.
