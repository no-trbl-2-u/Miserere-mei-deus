# UX

## U1 (sev 3) A release with no matching die plays the card at once, no confirm
- Screen: combat. Expected: card stages, APPLY to commit. Happened: Ward and Siphon played FREE on release (log 2026-12-25 ~16:5x). Sometimes it stages with "APPLY - FREE" instead (Blow with an off-colour-capable die on the tray), so the rule is not predictable.
- Fix: always stage and ask.

## U2 (sev 2) Hand fan overlaps and reorders; a drag can take the neighbour card
- Screen: combat, hand of 5-6. Expected: drag the card I see. Happened: a drag aimed inside one card's area played another (Draw the Fever instead of Word; Ward instead of Blow). Partly my driver aiming by rectangle; the fan leaves narrow visible strips. Fix: wider spacing or lift on touch before drag.

## U3 (sev 2) Card long-press gives no help
- Screen: combat. Expected: held card shows both FREE and PAID text. Happened: nothing changed while held (shots/013). PAID/FREE split only visible after staging.

## Delight
- Opening cutscene and the Crossroads scene: strong writing, each node has a reason to exist. Quay-Crab death line is good.

## U4 (sev 3) Momentum meter is unreadable
- Screen: combat, row under the dice. Expected: to see which colour comes next. Happened: pips with a lightning, a star and a heart; playing purple/red/blue paid cards did not move it as I predicted; "MOMENTUM BROKEN" appears with no explanation. Fix: show the next colour.

## U5 (sev 2) The Open Hand's price is not obvious
- Long-press says it heals the foe; the only payoff is a burst "when the clock runs out". As a signature on turn 1 it reads like a trap.

## U6 (sev 3) Hazard timer is brutal for a first try
- Screen: /hazard. 60 s to read an unfamiliar 5-card board with no example; the card text is tiny (shots/019). Card die colour is shown only by a small icon; a die that does not fit simply stays put with no message.
- Fix: longer first hazard or pause on the first one; highlight valid cards when a die is picked up.

## U7 (sev 2) Each staged hazard card has its own APPLY button
- Not stated on the rules card; unclear whether unapplied cards count.

## U8 (sev 4) A wrong drag in a timed hazard cannot be undone
- Screen: /hazard. Expected: take a staged card back. Happened: once powered it shows LOCKED (Pawned Breath, -2/-2) with no undo while the clock runs. Fix: allow unstage until CONFIRM.

## U9 (sev 2) Hazards with no winnable line feel like a tax
- Manor Road: 0 reserve cards, one missed die, cost cards in hand; I could not see a path to 13. GUESS: a solver line exists (the reroll card), not discoverable in 75 s.

## U10 (sev 2) Paid rest does not say it clears the max-VITAE scar
- Screen: village rest. It says "restores 5 VITAE" while max is scarred by -10 from hazards. Fix: say whether the scar lifts.

## Delight
- Anvil: dice honing shows the faces before and after; the reckoning screen is clear.

## U12 (sev 2) Level up is not prompted on the map
- After the victory screen says LEVEL 2, nothing on the map points to the character tab's ASCEND row. Found it by checking the tabs.

## Delight
- Anvil limits are explained on screen ("a die must keep at least 1 miss face"). The reckoning lists everything before paying.
## U13 (sev 2) Gear counter shows one item with arrows hidden
- Screen: village shop GEAR. Swiping did not move the carousel; only tapping the side slivers did. Fix: swipe + dots.

## U14 (sev 2) Bought weapon is not worn and nothing says so
- Screen: shop, satchel. Expected: an equip prompt on purchase. Happened: the old weapon stayed; the new one sits below the fold.

## U15 (sev 3) Arriving at the Lighthouse early gives no hint why nothing happens
- Screen: quest page "The Paid Key", only LEAVE, "has no word for one who brings him no question". The tracker still says The Boat on the Rocks. Expected: "finish The Boat on the Rocks first". Fix: say which quest blocks it.

## U16 (sev 3) The next quest road is hard to find
- The Cliff Crossroads says "three roads part" but on a 390px map the third road is off screen to the right, with no edge indicator and the tracker gives only "past the wreck, through the sea cave". I spent about 20 map taps re-walking dead ends. Fix: arrow to unexplored neighbours / quest marker.
| Memoir (Book of Deeds) | tap on the pinned quest card | opens the journal; story entries (lamp, harbour light, boat, what the master did) are the best writing so far. The journal chronicle is only repeated "a foe falls." lines | 1 | log line "read memoir story" | collapse or vary kill lines |
| Story reader | close it after scrolling down | BACK sits only at the top of the scroll and scrolls away; no tab bar, so at the bottom there is no visible way out | 2 | see output at 19:00 | pin BACK |
| Map travel | walking back from the far sea cave to the Lighthouse | dozens of single hops; only some nodes (villages, uncleared) show a name or TRAVEL HERE; no way to name a cleared node or see which are neighbours; took ~10 minutes | 3 | shots/146-149 | name label on tap for any node; fast travel to any cleared node |
| Card reward | pick a rare card | card text is unreadably small at 390 wide and a long press selects the card without enlarging it | 3 | log line "take Steady Pulse" | tap/hold to zoom |
| Keep road | follow the drawn road to the Keep Gate | the road is drawn straight through a node it does not join, the real start is one node further and its first stop is off screen; I declared the game stuck | 4 | shots/149; log 19:1x-19:28 | do not draw a road under an unrelated node; point to the next quest node |
| Boss fight | play a Barnacle card ("utility") with a die and press APPLY | the card stays in hand; nothing says what it does or that it cannot be removed; three of them fill the hand | 3 | log 19:4x | say what Barnacle does on the card |
