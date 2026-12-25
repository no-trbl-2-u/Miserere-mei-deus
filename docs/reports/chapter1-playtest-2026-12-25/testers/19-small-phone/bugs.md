# Bugs
1. Journal tooltip shows developer text. Steps: journal tab, tap the active quest. Expected: player text. Actual: "progress lives in player.quests". Seen once (tried once). shots/079. Page error: none seen.
2. Cannot equip bought gear at 360x740. Steps: buy Siphoning Blade, open satchel, tap WEAPON slot. Expected: list of weapons to pick. Actual: the list is squeezed to a sliver under the Fitting Slot panel and category tabs; cards not visible, dragging does not reveal them, taps do nothing. Seen at default text size. shots/100, 101, 102. No page error seen. Workaround: Settings text size SMALL makes the list partly visible and equipping works (shots/105-107).
3. Shop: after buying, the "Bought ..." line pushes the REMOVE A CARD price under the LEAVE THE SHOP button. shots/094.
4. Shop gear carousel does not respond to swipe (card carousel does); only tapping the neighbour card works. shots/092, 093.
5. Briar Surge (die) refused "not enough other cards in hand to discard" while 2 Barnacle cards were in hand. Once. shots/118. May be by design (Barnacle undiscardable) but nothing says so.
(5 update) Briar Surge needs 2 other non-Barnacle cards to discard; playing it first works. No on-card hint.
6. After closing and reopening the browser, title shows "previous session crashed": unhandled-rejection "The play() request was interrupted by a call to pause()" (audio). Once. shots/151, 152. May be caused by the driver stopping the browser (GUESS).
7. Hazard Clifftop Chapel: tapping the card area (my tap at y=690, where staged cards overlap CONFIRM's row) ended the round early with 25s left and only one die used. Once. shots/291 run; log.jsonl 11:00. Possibly my tap hit CONFIRM (GUESS).
