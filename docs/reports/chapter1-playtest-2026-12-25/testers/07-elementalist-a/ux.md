# UX
## Spare/Finish has no consequence text (sev 2)
Screen: fight end. Expected: what each gives. Happened: two buttons, flavour only; payout shown after. SEEN shots/029. Fix: one line under each.
## Die colours not explained (sev 3)
Screen: combat. Expected: colour = HEART/BODY/MIND legend. Happened: card shows only a small die icon; learned only from "APPLY · BODY DIE" after staging. SEEN shots/024, 025. Fix: label dice / colour names on cards.
## SCRAP target not visible (sev 2)
"drag a card onto SCRAP" but no SCRAP zone shown on the board at rest. SEEN shots/026. Fix: draw the zone.
## Dead dice in tray look like usable dice (sev 1)
Dim die vs gold/lit die hard to tell at phone size. SEEN shots/027.
## Delights
Cutscene art and writing (shots/007, 018). Card detail shows free vs die effect clearly (shots/021).
## Hand re-flows after each play (sev 2)
Cards slide to new positions after each play; SCRAP target invisible. SEEN shots/026. Fix: keep slots steady.
## Dev wording on card detail (sev 2)
Screen: reward card detail. "Defender trial card, Engine sub-lane." SEEN shots/038. Fix: hide designer notes.
## Reward: single tap selects, second tap opens detail (sev 1)
SEEN log 09:0x. Fix: add an info button.
## A released card can play itself free with no APPLY (sev 3)
Dragging Studded Guard up (release at y 250) twice played it free at once, leaving a usable blue die. Expected: staged like other cards. SEEN log ~09:35. GUESS on cause. Fix: always stage, require APPLY.
## Leech/poison victory is slow and silent (sev 1)
Fight 4 ends on a tick at turn start; no notice of what killed. SEEN shots/050.
## Level-up stats have no explanation (sev 3)
Screen: Ascend. Expected: what HEART/BODY/MIND do. Happened: only a MAX VITAE number. SEEN shots/059. Fix: one line per stat.
## COMMIT on level-up is off-screen (sev 3)
Screen: Ascend 390x844. Expected: confirm button visible. Happened: hidden below a clipped scroll area with empty space beneath; no scroll hint. SEEN shots/059 vs 061. Fix: size the list to the screen or pin COMMIT.
## Die faces explained only at the blacksmith (sev 3)
MANA/BOON/MISS and the colour of a card are first explained after six fights. SEEN shots/078. Fix: show on first fight.
## Blacksmith exit button below the fold (sev 2)
The only leave buttons need a scroll; "TAKE THEM AND GO" and "LET THE COALS DIE" do not say which keeps work. SEEN shots/078.
## Shop remove list hidden under LEAVE button (sev 2)
Draw the Fever and Studded Guard sit under LEAVE THE SHOP until scrolled. SEEN shots/076.
## Delight
Shop, smith and innkeeper voices are distinct and funny. SEEN shots/069, 070.
## Hazard is a timed, different game with no tutorial (sev 4)
Screen: /hazard. Expected: time to learn. Happened: 60 s clock, new meters (FORCE/ESCAPE), new die symbols (eye, moon), four APPLY buttons that did nothing visible; ran out of understanding. SEEN shots/090-093. Fix: no timer on the first hazard, or a one-screen how-to before the clock.
## Die drop target moves with tray layout (sev 2)
With banked dice the tray wraps to two rows and positions change mid-fight. SEEN shots around fight 9.
## Delight
Glass-Boy's hidden intents and "tangled" made the only fight that needed real planning. SEEN shots/108.
## Accepted quests missing from Errands (sev 3)
The Saint Beneath and The Paid Key were given (quest screens, +20 XP, rewards shown) but the Book of Deeds lists only The Boat on the Rocks, and the map banner never changes. SEEN shots/063, 111, memoir shot. Fix: list every open quest and mark its map node.
## Delight: hazard is solvable once understood
Second hazard cleared exactly. SEEN shots/121.
## Hazard card totals are hard to predict (sev 3)
Manor Road: adding a die to Breakneck Haul showed LOCKED but the total did not rise (10 -> 10); ended 12/13. SEEN log ~10:35. GUESS on cause (two-axis values net out). Fix: show each card's contribution.
## Finding the way on the map (sev 4)
No quest marker, no legend for black vs white roads, no "you cannot go there, because" message; a locked or far node gives no response to a tap. I spent much of the run tapping for roads and never reached a boss. SEEN shots/089, 132, 133. Fix: mark the quest goal, explain locked roads on tap.
## Map tap moves or ignores with no rule shown (sev 3)
Tapping some nodes moves you at once, others open a panel, others do nothing. SEEN log 09:55-10:40.
