# Bugs

## B1. Reload during a cutscene gives a black dead screen
- Steps: New game, confirm The Chosen, tap once in the opening cutscene (page 2), reload the page.
- Expected: cutscene resumes, or the map.
- Actual: black screen "Nothing here. The road went on." No button, taps do nothing (SEEN shots/009). The browser Back button returns to the map (shots/010). The opening cutscene is not replayed; the first quest is still given.
- How often: 1/1 so far.
- Screenshot: shots/009-bug-reload-cutscene-blank.webp
- Page error: see log.jsonl

## B2. Browser Back during a battle node's arrival scene skips the battle
- Steps: travel to The Gallows Crossroads (BATTLE), press Back while its intro scene is up.
- Expected: the scene stays, or the fight starts.
- Actual: the map, player standing on the node, no fight, no scene. XP unchanged (0/70). SEEN shots/016 (scene), shots/017 (map).
- How often: 1/1. Retested below.
- Retest: after B2 I travelled to The Field Road (BATTLE). No fight opened and the map stayed up (SEEN log 11:27:27). A page reload then showed the fight screen (Coralback, level 2) (SEEN shots/020). So Back leaves the app with a hidden pending encounter; which node the Coralback belongs to is GUESS.

## B3. Reload on the victory screen loses the card reward
- Steps: win a fight, on "Add a card to your deck" (3 offers) reload the page.
- Expected: the reward screen returns.
- Actual: map; XP (14) and shillings (6) are kept, the card pick is gone for good. SEEN shots/024 (offer: Absolve at Dawn, Blood for Blood, Brimming), shots/025 (map), shots/026 (satchel 6 shillings).
- How often: 1/1. Severity 3.

## B4. Browser Back flees any live fight (severity 4)
- Steps: enter a fight, play turns, press Back.
- Expected: blocked, or a confirm, or a counted flee.
- Actual: the map, VITAE back to full (158/158), no penalty. The fight stays pending (a reload reopens its prompt, SEEN log about 11:45), but without reloading I travelled to another node (The Harbour Steps) and played its scene; after the next reload the prompt was the new node's Coralback (level 4), and the Net-Mender (81 VITAE, level 3, down to 49) was gone. SEEN shots/029, 030, 031, 032.
- Also: after such a Back, the next node's fight does not open by itself (map stays; needs a reload). Same as B2.
- How often: fight flee 1/1; missing next fight 2/2.
- B3 also via browser Back (second win, Coralback level 4): offer Purifying Light / Mend the Shell / Repaid in Kind gone for good after Back; Forward does not restore it (SEEN shots/034, log ~11:55). Shillings 18 and XP +29 kept. 2/2.

## B5. Fights open with the same dice and hand (severity 2, GUESS on cause)
- Three fights in a row (Coralback L2, Net-Mender L3, Coralback L4) started with the identical hand (Blow, Blow, Blow, Word, Draw the Fever) and the identical dice (red, miss, purple, gold). Each was entered after a page reload, so a reload may reseed the fight roll. Makes openings solvable.

## B6. Reload inside a village strands the player (severity 3)
- Steps: Harbour Town, SHOP, BUY, reload.
- Expected: the shop or village returns.
- Actual: dim blank screen with no buttons (SEEN shots/047), then "No settlement here. Only the road." with no button (shots/048). Browser Back reaches the map. The purchase was kept (48 to 42 shillings, shots satchel). 1/1.
- Same shape as B1: every non-combat event screen dies on reload.

## B7. Browser Back on the Anvil result dialog rolls back the Anvil visit (severity 3)
- Steps: Harbour Town, BLACKSMITH, UPGRADE A CARD (Blood for Blood), GOOD, HONE heart, press Back on "The edge takes".
- Expected: both changes kept (or an explicit cancel).
- Actual: village shows 37 shillings (was 29 after both); deck shows plain Blood for Blood (SEEN shots/052, 053, deck screen about 12:00). Both purchases refunded and lost with no message. Shop purchases, by contrast, survive a reload. 1/1.

## B8. Anvil purchases do not survive leaving the village (severity 4)
- Steps: close and reopen the browser, CONTINUE, walk to Harbour Town, BLACKSMITH, UPGRADE A CARD (Blood for Blood+, toast "UPGRADED"), TAKE THEM AND GO, TAKE THE ROAD.
- Expected: Blood for Blood+ in the deck, 32 shillings.
- Actual: deck shows plain Blood for Blood, purse 37 shillings (SEEN deck and satchel screens, log about 12:04). Same result in all 2 full tries (also hone + upgrade). Shop buy and card removal do persist. GUESS: the village writes back its arrival state; may depend on an earlier Back press in the session history, though a reopen did not clear it.
- After a Back press on the Anvil result dialog, the BLACKSMITH button also goes dead until a page reload (seen twice).

## B9. Reload on a hazard skips the hazard (severity 3)
- Steps: travel to The Back Lanes (HAZARD), on the intro card reload the page.
- Expected: the hazard returns.
- Actual: black screen with no text (SEEN shots/057); Back shows the map standing on the node; a further reload does not reopen the hazard. VITAE unchanged (157/158), so it is dodged for free. SEEN shots/056, 057. 1/1.

## B10. Blood for Blood PAID uses X = 1 (severity 3)
- Steps: stage Blood for Blood, drag a body or gold die onto it, APPLY.
- Expected: a way to choose X (max 12), or X = max affordable.
- Actual: VITAE drops 1 and the foe loses about 1 (SEEN 148 to 147, foe 139 to 138; earlier 155 to 154, 93 to 90, and 158 to 157, 28 to 24). FREE (SACRIFICE 3, DEAL 9) is far better than PAID. No stepper seen. 3/3.

## B11. "Previous session crashed" after a reload, report screen has no way out (severity 2)
- Steps: finish a hazard (Fell Short screen), reload before CLAIM AND LEAVE.
- Expected: claim screen or map, no crash.
- Actual: a banner "previous session crashed"; tapping it opens "the previous chronicle's tear" (unhandled-rejection: The play() request was interrupted by a call to pause()). No close button; browser Back changes the address but the report stays; only a reload leaves it (SEEN shots/066, 067). Rewards had already been granted (XP +10, two potions). The report's RECENT LOG also appears to a player.

## B12. Reload on a treasure choice destroys the treasure (severity 3)
- Steps: travel to The Old Watchtower (TREASURE), on "Take one, leave the other" reload.
- Expected: the choice returns.
- Actual: "The hollow is empty. Whatever lay here is gone." with no button; card and pay both lost (SEEN shots/069, 070). Back returns to the map. 1/1.

## B13. Reload on a rest node destroys the rest (severity 3)
- Steps: travel to The Cliff Road (REST), open UPGRADE A CARD, reload.
- Expected: the rest screen returns.
- Actual: "No fire here. The night moved on." with no button; neither the heal nor the upgrade is given (SEEN shots/072-074). Back returns to the map. 1/1.

## B11 addition
- The "previous session crashed" banner came back on later plain reloads of the map (about 13:01 and 13:19 UTC, SEEN shots/100), with no new crash visible.

## B14 (severity 4, blocks the chapter) Keep road sealed while holding The Paid Key
- Steps: finish the Lighthouse (key is in Satchel, Sealed tab; tracker says "The Paid Key: Ready to turn in"). Stand on the windmill node. Tap the first node on the black road west.
- Seen: toast "This path is sealed. I will not say for how long." The gate has no other drawn road. Same after reload, close/reopen, Harbour Town visit.
- Expected: walk to the Keep Gate.
- SEEN. Cause unknown (GUESS: road lock not released). Confidence that it is a game bug, not my error: 55.
- B1 also repeated at the River Bridge (reload mid-scene, black "Nothing here"; reopen recovers). B10 repeated: tapping + on Blood for Blood played it at X=1.
