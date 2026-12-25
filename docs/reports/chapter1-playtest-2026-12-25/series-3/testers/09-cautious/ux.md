# UX

## U1 Drag-up plays a card FREE at once (severity 3)
- Screen: combat. Expected: card stages for a die. Got: a drag released above the card row but high played Siphon free and it was gone. Releasing lower (y about 380-420) stages it; no visible line marks the boundary. SEEN log 16:44 (Siphon drag to y300), shot 014 area.
- Fix: always stage; play only on APPLY.

## U2 Scrap drag played a Global instead (severity 3)
- Screen: combat. Dragged Rose Wrap left toward the edge to scrap ("drag a card onto SCRAP"); it played FREE (Global, costs 3 VITAE a turn). No SCRAP target was visible before the drag. SEEN log about 16:45, VITAE later fell 3 per turn.
- Fix: show the SCRAP zone at all times during combat; never play on a drag to the side.

## U3 Cards overlap heavily (severity 2)
- A 5-card hand overlaps so a tap/drag on one card often takes its neighbour. SEEN shot 013.

## Delights
- Crab art and the defeat line are good. The momentum dots and dice colours read well once learned.

## U4 "MOMENTUM BROKEN" with no clear rule on screen (severity 2)
- Momentum row shows icons (heart, bolt, dot, arrow, star) and no words. I played a blue then purple die expecting a surge; got "MOMENTUM BROKEN". I could not learn the order from the screen. SEEN log about 16:56.
- Fix: print the order (HEART, BODY, MIND) on the row and mark the next colour.

## U5 Card ids by position shift after every play (severity 2)
- Cards re-centre after each play, so the next drag often takes another card. SEEN 3 times in Coralback.

## U6 TANGLE gives no feedback on a normal drag (severity 4)
- See bugs.md B1. I believed the game had frozen and reloaded. Fix: always stage under TANGLE and print the refusal on the card.

## U7 A die will not attach to a staged card and nothing says why (severity 3)
- Studded Guard staged, gold and blue dice dragged onto it, no attach, no message (discard cost likely unpayable, GUESS). SEEN about 17:25.
- Fix: print the refusal reason on the card.

## U8 Dice positions move when the ghost or banked die leaves (severity 2)
- Banked dice jump rows, so a drag aimed at a die takes another. SEEN Net-Mender at the pier.

## U9 Hazard clock is very short for reading five cards (severity 3)
- The Wreck: 60 s to read 5 two-line cards with signed values. I finished with about 9 s. One die landed on the wrong card. SEEN shots 040-042.
- Fix: more time or pause while reading a card.

## Delight 2
- "CLEARED" screen and the wreck scene art.

## U10 Upgrade confirm is a press-and-hold labelled only "HOLD" (severity 2)
- Tapping does nothing and nothing says to keep holding. SEEN shot 046.
- Fix: "HOLD TO CONFIRM" with a fill on touch.

## U11 Map gives no road back list (severity 2)
- "Walked already. Not next to you" appears, but which node is adjacent is not marked; drawn roads run off screen and under panels. SEEN about 17:30.
- Fix: mark the nodes you can step to.

## U12 Hazard APPLY buttons look the same before and after applying (severity 3)
- Back Lanes: four cards each kept a green APPLY; I could not tell which was applied; the clock ran out. SEEN shot 083.
- Fix: show LOCKED clearly.

## Delight 3
- Spare screen: per-card damage table and the Coralback line are excellent.

## U13 Banked dice add a second row and move the whole tray (severity 3)
- Cliff Crossroads: dice moved from y~500 to y~394 mid-fight and a third row appeared; cards then sometimes played free when released, not staged. SEEN shot 089 area.
- Fix: keep the tray fixed; put banked dice beside it.

## U14 A foe move limiting plays ("2 of 2 plays left") has only a tiny label (severity 2)
- SEEN shot 089.

## U15 Hazard die drop target is unclear (severity 3)
- River Meadow: purple die dragged onto the staged card four times, never attached; no message. SEEN shot after result. Force 10/18 as a result.

## U16 Finding the next quest place (severity 4)
- "Ready to turn in at The Keep Gate" with no marker, arrow or distance. I walked about 20 hops and reloads to find the road. SEEN log 18:40-18:55.
- Fix: mark the quest node on the map and let the player tap to route.

## U17 Keep Gate could not be found (severity 4)
- Quest says "Ready to turn in at The Keep Gate". The only road is via a cliff-road node whose icon is only visible from one neighbouring node. About 25 minutes spent searching. SEEN log 18:45-19:15.

## U18 Barnacle says "utility" but cannot be played (severity 3)
- Screen: combat, boss. The card stages and shows "APPLY · FREE"; dice mostly do not take; nothing says it cannot be played. The manual says a BODY die spent on a card sheds one; the card does not. SEEN shots 135-144.
- Fix: print "Cannot be played. Falls off when you spend a BODY die."

## U19 "CAN'T PAY" on Studded Guard with a matching die on the table (severity 2)
- SEEN shot 138, log about 19:35. Cause unknown to me.
- Fix: name what is missing (die colour or discard).

## U20 Boss intent is an icon only (severity 2)
- Swords, heart, skull, warning triangle. Tapping or holding the icon showed no text. SEEN shots 130, 136. I could not tell how big the DANGER hit was.
- Fix: tap the icon to read the move.

## Delight 4
- Boss prelude and the Tolliver Pease ending lines. The boss fight had a readable arc.
