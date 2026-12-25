# UX
## Problems
1. [sev 2] Deck list shows only the with-die version of a card ("DEAL 4, LEECH 2", "Apply Vulnerable +25% · 2 turns", "In play for the rest of combat"); without a die the card is much weaker (2/1, +10% 1 turn, 3 turns). Expected: list shows both or marks it "with die". SEEN shots/013, 016, 017. Fix: prefix the list line with the die glyph or show the no-die value.
2. [sev 2] LEECH glossary text is hard to parse ("adds 3 turns and its number to the potency... race a LEECH on you"). Expected: one plain sentence. SEEN shots/015.
3. [sev 2] Card popover shows two icons top-left with numbers and no legend (cost/level?). SEEN shots/014. Fix: label or long-press help.
4. [sev 2] Inventory: tapping an item opens an "Unequip?" dialog; there is no read-only inspect. Risk of accidental unequip. SEEN shots/011.
5. [sev 2] Item text uses terms not yet explained ("Special: +2 Conviction", "Gold die", "First DEAL", "MERCY bursts for twice its total"). SEEN shots/010, 011.
6. [sev 1] Deck screen: bottom row (Rose Wrap) sits under the nav bar; a tap there opens Satchel. SEEN log 08:5x, shots/013.
## Delighted
- Deck groups by type with counts; one tap expands both die versions side by side. SEEN shots/014, 016.
- Art and title are strong. SEEN shots/001, 005.

## More (fight 1, reward)
7. [sev 3] Foe intent circles (sword, shield, skull, warning) show no number and no tooltip on tap or hold. Expected: damage or effect preview. SEEN shots/022, 036, 039, log. Fix: show value, long-press explains.
8. [sev 3] "Momentum broken" without saying why; wheel is HEART/BODY/MIND but dice carry no words. SEEN shots/035.
9. [sev 3] Die refusal text is good ("only a HEART or WILD die can power Rose Wrap") but dice are unlabelled: player cannot tell which die is Heart. SEEN shots/032. Fix: word under each die.
10. [sev 3] Reward cards: detail only by long-press or second tap; popup keyword boxes cover the card top and are cut off. SEEN shots/043, 044.
11. [sev 2] Fanned hand: the exposed strip is narrow; a drag staged Ward instead of Blow. SEEN log ~09:00.
12. [sev 2] Tap on a staged-card APPLY button moves with layout; when nothing is staged the same spot opens the Momentum help. SEEN log.
13. [sev 2] "HEART/WILD" wraps to "HEART/W ILD" in card popup. SEEN shots/026.
## Delighted
- "drag a die onto your card · APPLY to commit" + APPLY label naming the die; drag-down cancels. SEEN shots/030.
- Status icons explain themselves well on tap (WARD, UNBROKEN). SEEN log.

## More (fight 2, reward 2)
14. [sev 3] Blank dice (hollow ring) are only dimmed; nothing says "blank". In fight 2 turn 1 three of four dice were unusable with no explanation. SEEN shots/050.
15. [sev 2] Status "intensity 10 · 0 turns left" on the foe's WARD reads as contradictory. SEEN log.
16. [sev 2] Two staged cards are possible; a die drops on one of them without choice, and dragging the die between them does nothing. SEEN shots/052 area, log.

## More (fight 3)
17. [sev 3] Momentum: HEART die then BODY die lit only one node, no surge; player cannot tell whether the die colour or card colour counts. SEEN shots/061 area.
18. [sev 2] A foe healing (27 to 33 between turns) has no on-screen message. SEEN log.
19. [sev 2] "+1 BANKED" die appears without explanation. SEEN shots/banked-die.

## More (fight 4)
20. [sev 3] No card detail on reward screen says "why this set"; three-family offers each tagged "trial card" (developer text). SEEN shots/082.
21. [sev 3] Level-up (ASCEND) screen does not say what HEART, BODY or MIND affect. SEEN shots/084. Fix: one line under each.
22. [sev 2] COMMIT sits below the fold under the nav bar; needs a scroll. SEEN shots/084.

## More (fight 5, satchel)
23. [sev 3] Spare/Finish popup states no consequence (reward, Mercy, card offer). SEEN shots/091.
24. [sev 2] Potion name is truncated "Minor Healing ..." in the tile; "Restores a little VITAE" gives no number. SEEN shots/094, 095.
25. [sev 2] In Satchel, USE/DISCARD open below the fold under the nav bar. SEEN shots/095.
## Delighted (fight 5)
- After a fight: damage-by-card list with plays and "Best card". SEEN shots/092.

## Shop
26. [sev 3] Shop cards cannot be opened: no tap or long-press detail, so the with-die / no-die lines and keywords cannot be read before buying. SEEN shots/106, 113.
27. [sev 3] Gear shop shows no comparison with what is worn, and "Special", "Blue die: 1 hit becomes special" are unexplained. SEEN shots/114, shop gear.
28. [sev 2] Card carousel did not respond to swipe after the first move; tapping the side card works. SEEN log.
29. [sev 2] Remove list shows names only. SEEN shots/118.
## Delighted (shop)
- "Bought Bulwark Mace for 40 shillings", "SOLD" state, and next removal price shown up front. SEEN shots/117.

## Forge and inn
30. [sev 3] The forge is the first place that explains dice faces (BOON / MANA / MISS). Combat never says it; blank dice read as broken until here. SEEN shots/121. Fix: show in combat help.
31. [sev 1] Forge "Pay and pocket them" confirm after each service already charged reads as a second charge. SEEN shots/129.
## Delighted
- Forge die faces grid and "MISS face to MANA" price buttons are the clearest screen in the game. SEEN shots/121.
- Upgrade picker shows the change ("GUARD 8 to 11") and hold-to-confirm. SEEN shots/123.
32. [sev 3] A bought weapon is not equipped and nothing says so; the shop toast only says "Bought". I would have fought without it. SEEN Satchel after shop (shots/equip-mace). Fix: offer equip on buy.

## Hazard (The Wreck)
33. [sev 4] 60 s timer on a screen never seen before: new cards, new numbers (FORCE/ESCAPE), no card names readable in the fan, no tutorial. I cleared it with about 2 s left; GUESS that many fail on the first try. SEEN shots/150-152. Fix: untimed first hazard, or timer starts after first play.
34. [sev 3] Card names truncated and overlapping in the fan ("HEADLONG ONG", "UNBR KEN"). SEEN shots/152.
35. [sev 3] No obvious way to unstage a card: tap does nothing; only a slow drag to the hand worked. SEEN log.
36. [sev 2] The number pairs on cards have no labels (which is FORCE, which ESCAPE). SEEN shots/152.
## Delighted
- Live "n / 27" bar makes the sum easy. Hazard rewards (2 potions, shillings, XP) are clear.
## Loot
## Delighted
- Loot screen says what wearing replaces and where the old item goes, with two clear buttons (shots/161). This is the clearest item screen; the shop should use it (see 32).
37. [sev 2] Ruby Signet: "Lane: Blood Price while worn" is unexplained jargon. SEEN shots/167.

## Map and quests
38. [sev 3] "The Light He Saw" says "climb to the dark tower" but the map has no marker, label or route for it. Tapping the quest banner opens the journal, not the map. SEEN shots/169, 170. Fix: mark the target node.
39. [sev 2] Tapping a far node does nothing and says nothing; only adjacent nodes preview. SEEN log, end of run.
40. [sev 2] Map zoomed out is mostly fog and node icons are unreadable. SEEN shots/170, 171.
41. [sev 2] Cache choice "Take the goods" does not say what the goods are before taking. SEEN shots/180.
42. [sev 2] Shop card stock identical on the second visit (same 5 cards, gear changed). SEEN shop second. GUESS intended.
43. [sev 3] "Fell short" shows rewards and "-N VITAE" but no explanation of what was missing. SEEN shots/193.
44. [sev 4] Hazard with ESCAPE requirement: the starting hand (5 cards, 3 dice) could not reach FORCE 19 while keeping ESCAPE 1; failure scars max VITAE and the node is on the quest road. SEEN shots/212. Result screen says "00f the goal" although FORCE was 12 to 14 of 19.
45. [sev 3] APPLY button and dice row change height with hand size and banked dice (APPLY y about 352/405/430; dice y about 400/497/511). Expected: fixed. SEEN log boss fight.
46. [sev 3] Fanned hand overlaps: dragging one card stages a neighbour (Ward/Word/Shield Bash). SEEN log. Fix: raise the touched card first.
47. [sev 3] Boss warning icon fills the hand with junk; nothing on screen says the icon means that. SEEN shots boss five-barnacles; GUESS on icon meaning.
48. [sev 3] No quest marker or text says where to turn in "The Saint Beneath"; scroll marker on a node is hidden by the hero token when standing on it. SEEN shots/272, 274.
49. [delight] Potion confirm shows "VITAE 1 -> 76". SEEN shots/257.
50. [delight] Defeat screen lists damage by card and best card; "You fell" says what is kept. SEEN shots/252, 253.
51. [delight] Zoomed-out map shows all roads and quest scrolls clearly. SEEN shots/272. Not hinted beyond "drag - pinch".
