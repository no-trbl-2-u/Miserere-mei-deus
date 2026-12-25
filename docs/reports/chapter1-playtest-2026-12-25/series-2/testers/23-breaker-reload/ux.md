# UX

## U1. Momentum tutorial reappears and swallows APPLY (severity 2)
- Screen: combat. Expected: tutorial once; my APPLY goes through. Actual: the popup opened on APPLY, the card stayed staged, needed a second APPLY; popup opened more than once in one fight (SEEN log 11:33-11:35, shots/023). Its button reads "COMBO". Fix: show once per save, label "GOT IT", apply the card first.
## U2. Delight
- Reload mid-fight restarts the fight with the same dice and hand and says "The fight begins again. What was done before is undone." Clear, and no reroll exploit.
## U3. Momentum wheel reads as broken without reason (severity 2)
- Dice used body, mind, heart in order lit only one node in one turn; the screen then said "MOMENTUM BROKEN" or "no momentum" without saying which colour was wrong. Fix: show the next colour wanted. (GUESS whether my order was legal.)
## U4. REMOVE A CARD acts on one tap (severity 2)
- Shop, remove list: tapping a row deletes the card at once, no confirm, no undo. Expected a confirm. Actual "Removed Ward for 5 shillings." (SEEN shots/050).
## U5. Blood for Blood's X is never shown or chosen (severity 3)
- Screen: combat, PAID line with a body die. Expected: a choice of X, or the card saying what X will be. Actual: VITAE went 158 to 157 and the foe 28 to 24, so X seems to have been 1 (GUESS), with max 12 printed. SEEN log about 12:10.
## U6. Hazard "Fell Short" pays rewards anyway (severity 2)
- 16/17, "FELL SHORT", then "GAINED +10 XP, Minor and Greater Healing Potion", "LOST Nothing lost". Reads as a win. SEEN shots/065. Say what falling short cost.
## U7. Hazard puzzle timer (severity 2)
- 75 seconds with cards that need long-press to read. Text on the cards is unreadable at 390x844 (SEEN shots/064).
## U8. Reload on the Spare/Finish prompt discards a won fight (severity 3)
- Screen: mercy prompt after about 14 rounds against the Glass-Boy (240 VITAE). Reload restarts the fight from the Enter Combat prompt; the win is gone (SEEN shots/076, 077). Expected: the prompt returns. Every mid-fight reload costs the whole fight; long fights make this expensive.
## U9. Map taps that do nothing (severity 3)
- Screen: map at the windmill and at the wreck. Expected: a panel, or "This path is sealed". Actual: tapping several drawn nodes west and north gave no response at all, and I could not find the road to the quest goal. GUESS whether they are not adjacent or locked. Fix: any tapped node names itself and says why it cannot be walked to; the quest tracker points a direction.
## U10. Map nodes and pan (severity 2)
- At the default zoom most of the map is off screen; the tracker's ◎ recentres but gives no bearing to the quest. SEEN shots/035, 078, 093.
## U11. Delight
- Victory text written per foe and per place; the mercy screen's damage-by-card table (shots/092); art for foes and scenes.

## U9 correction (after re-test with the updated HOWTOPLAY)
- Taps on far nodes DO answer: "This path is sealed..." or "walked already" in the quest card, but the message is gone within about 1 to 2 seconds, so my earlier "no response" was mostly that. Severity 2: it also says "sealed" for "not next to you", which reads as locked.
- The quest card and dock cover map nodes underneath; a tap there opens the card or Book instead (node at 365,683).

## U12 Map: unvisited and walked nodes are hard to tell apart, and lit state changes with position
Road bends look like corners but are nodes; I stood one node short of the windmill for several attempts.

## U13 Five stat points sat unspent with no prompt on the map
Found only by opening the hero screen at level 6. SEEN.

## U14 (delight) Elite demands (end the turn with GUARD up) are readable and change the turn.
