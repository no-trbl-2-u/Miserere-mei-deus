# Bugs

## B1. Reload during the intro cutscene: dead screen (severity 4). SEEN
- Steps: New game, Confirm, on cutscene page "1 of 9" reload the page.
- Expected: cutscene resumes or the map shows.
- Actual: black screen "Nothing here. The road went on." with nothing to tap. Tap and wait do nothing. Back shows the map; forward returns to the dead screen; reopen + Continue gets to the map. The rest of the 9-page intro is lost.
- How often: 1/1. Shot: shots/009-bug-reload-intro-stuck.webp. log.jsonl 2026-12-25T08:50:25Z (reload). No page error.

## B2. Back on the encounter screen dodges the fight (severity 4). SEEN
- Steps: travel to a battle node, reach "ENTER COMBAT / WITHDRAW", press browser/system Back.
- Expected: stay in the encounter, or Back = Withdraw with its cost.
- Actual: map, character standing on the battle node, can walk to the next node and leave the fight behind (shots 020, 021, 022). 
- How often: 1/1 (Quay-Crab at Gallows Crossroads). No page error.

B1 also happens on a node arrival cutscene (Gallows Crossroads, shot 019): 2/2.
Follow-up on B2: travelling back to the Gallows Crossroads later gave no fight; XP stayed 0/70. The encounter is consumed for free. SEEN (log 08:53-08:55, shot 024).
Note on B1: Journal > Story "The one lamp" holds a one-paragraph summary, so the premise can be re-read (shot 025).

## B3. SKIP on an arrival cutscene drops the fight (severity 4). SEEN
- Steps: travel to a battle node, press SKIP on the arrival text.
- Expected: the encounter screen.
- Actual: the map, no fight (Field Road 1/1, South Fork 1/1). Tapping through the same text does show the fight (South Fork after reopen + Continue). Shots 022, 026. log 08:53:05 and 08:56.
- After Reopen the skipped South Fork text came back; after walking on (Field Road) it never did.

## B4. Mid-fight reload restarts the whole fight (severity 2). SEEN
- Reload with a staged card, and at start of turn 2: back to ENTER COMBAT, both sides at full, same hand and dice. Text "The fight begins again. What was done before is undone." (shots 030, 032). 2/2.
- Intended message, but it is a free retry: a bad line costs nothing, and the deal repeats so it can be rehearsed. Fix: resume the turn, or charge something / reseed.

## B5. Reload on the victory screen loses the card reward (severity 4). SEEN
- Steps: win a fight, on "Add a card to your deck" reload.
- Expected: reward screen returns.
- Actual: map. XP (+14) and 6 shillings kept, card pick gone, deck still 10 (shots 035 to 039). 1/1 so far.

## B6. Reload on the hazard intro: black screen forever (severity 4). SEEN
- Steps: travel to The Foothills (hazard), on "FACE IT" reload.
- Actual: empty black /hazard, nothing to tap after 10 s+. Back gives the map; Forward is black again; Reopen + Continue gives the map with no hazard (shots 042, 043). 1/1. No page error.
Follow-up on B6: walking off and back to The Foothills gives no hazard; it is consumed. SEEN (shot 045).

## B7. Reload on the treasure choice destroys the treasure (severity 4). SEEN
- Steps: The High Pass, reach "Take one, leave the other", reload.
- Actual: "The hollow is empty. Whatever lay here is gone." No buttons; Back gives the map. Neither card nor goods received (shots 047 to 049). 1/1.
B6 again mid-round (River Meadow, card staged): reload gives black screen (shot 055). 2/2.
B7 again (Riverbank): TAKE A CARD showed "What Grace Owes" (SETTLED, shot 060), reload before MOVE ON: "hollow is empty", deck still 10 (shots 062, 063). 2/2. Back then Forward on this screen kept it and did not double it (shot 061).
SKIP works on a village intro (Walled Manor, shot 068), so B3 is about fight nodes.

## B8. Reload in a village: dead screen (severity 3). SEEN
- Steps: Walled Manor menu (Rest/Shop/Blacksmith), reload.
- Actual: "No settlement here. Only the road." no buttons; Back gives the map. Village re-enterable by walking off and back (shots 069 to 072), so nothing lost but it looks broken. 1/1.
Shop: a bought card survives reload (shot 079). Reload in the shop shows the B8 screen; Back from it goes to the earlier village history entry (still empty), twice Back to the map.
Blacksmith: reload on "Worked sharper" before GOOD rolls back both the upgrade and the 5 shillings (deck unchanged, purse 12). No loss; SEEN shot 082 + deck shot.
Correction to B2 (09:2x): a later TRAVEL HERE to the Gallows Crossroads offered the Quay-Crab again, so the dodge postpones the fight rather than always deleting it. Severity 3.

## B9. Back on the victory screen loses the card reward (severity 4). SEEN
- Back, then Forward: map, no reward screen (shots 087 to 089). 1/1. Same loss as B5 by the phone's own back button.
B4 addendum (Coralback): reload right after END restarted the fight with a DIFFERENT hand and dice (shot 094: Blow x3, Cracking Swing, Word; shot 096: Ward x2, Rose Wrap, Word, Blow). A further reload without playing repeated the new hand (097). Quay-Crab restarts kept the same hand. So reload can re-roll an opening. Severity 3. SEEN.

## B10. Double tap on "Choose this" taps through to the card behind (severity 2). SEEN
- Card reward, open Steady Pulse, double tap CHOOSE THIS: the dialog closes and the second tap selects Returned Twofold (check mark on the wrong card, shots 100, 101). 1/1.

## B11. Back during a fight leaves the fight to the map, no confirm (severity 3). SEEN
- Net-Mender: ENTER COMBAT, press Back: map, standing on the node (shot 106). Forward returns to ENTER COMBAT with a full-health foe (107). Same family as B2 and B4: a free exit/retry at any moment.

## B12. Close and reopen on the victory screen rolls the whole win back (severity 4). SEEN
- Net-Mender won (XP +22, shillings +9 shown, shot 109). Close browser, reopen, Continue: ENTER COMBAT again, foe at 81. Sheet: XP 46/70, 19 shillings, 131 VITAE, as before the fight (shots 111 to 113). 1/1.
- Differs from B5: a page reload there kept XP and money and lost only the card. Nothing was doubled.

## B13. Reload on a dialogue / quest card: dead screen "No one is waiting here." (severity 3). SEEN
- River Bridge, Tolliver Pease, quest card "The Saint Beneath" + LEAVE: reload. No buttons; Back gives the map. See the correction at the end (shots 117 to 120). 1/1.
Card removal at the shop survives reopen (13 cards). No bug.

## B14. Back then Forward mid-hazard restarts it with a full timer (severity 2). SEEN
- Back Lanes: FACE IT, Back, Forward: the rules card again, then the same hand and dice with 60 s again (shots 149 to 152). Free time and a free look.

## B15. Reload on the Spare / Finish choice throws the won fight away (severity 3). SEEN
- Coralback L5 downed, "Spare / Finish" shown, reload: ENTER COMBAT again, foe at 105 (shots 155, 156). 5 turns of play lost. 1/1.

## Corrections after review
- B3: the Field Road fight skipped by SKIP was offered again on a later visit (Coralback). So SKIP postpones the fight rather than deleting it: severity 3, not 4.

## Summary (lost / doubled / stuck)
- Doubled: nothing seen (card take, level point, treasure card, rewards).
- Lost: card reward (B5 reload, B9 Back), whole win (B12 reopen, B15 reload on Spare/Finish), treasure (B7), hazard (B6).
- Stuck (no button, needs browser Back): B1, B6, B7, B8, B13.
- Free escape or retry: B2, B4, B11, B14.
- A browser Back button is how I left the dead screens. On a phone app without it they may be hard locks: GUESS.

## B16. Reload on a relic drop: dead screen (severity 3, relic NOT lost: it is in the satchel, shot 175). SEEN
- The Wrecker killed, "Crimson Circlet: Wear it now / To the satchel" (says "Leaving this page puts it in the satchel"), reload: "Nothing is waiting to change hands." no button (shots 171, 172).

## B17. "Previous session crashed" banner after reload (severity 2). SEEN
- Report: unhandled "AbortError: The play() request was interrupted by a call to pause()" (shot 173, log 10:09:18). Raised during audio play on map; surfaced as a crash on next load.

## B13 correction (severity 4). SEEN
- The quest "The Saint Beneath" (+20 XP, Scavenger's Coat) is NOT in the journal after the reload (shot 201; errands show only The Boat on the Rocks). Shots 119/120 labelled "journal" are still the quest card (log screen /quest). My earlier "quest was already in the journal" was wrong.
- Revisiting The River Bridge gives nothing: Tolliver does not offer it again (shot 206). The quest is lost for this run. Whether tapping LEAVE (instead of reload) records it: GUESS yes.

## B13 second correction (severity 3, dead screen only). SEEN
- The Keep Gate (Serjeant Dunmore) shows the same "The Saint Beneath" card; after a normal LEAVE it is still not in the journal (errands: only The Boat on the Rocks). So the reload did not cause the missing quest. Disregard "the quest is lost" above.
- Separate issue: a quest card with title and reward that never appears in the journal; I could not tell whether I had the quest (clarity, severity 2).
