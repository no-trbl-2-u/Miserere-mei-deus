# Bugs (tester 23, breaker, 390x844, build c7e3b65b)

## B1. Reload during the opening cutscene leaves a dead screen (severity 3) SEEN
- Steps: New game, BEGIN, CONFIRM The Chosen, reload within ~3 s (cutscene open).
- Expected: cutscene replays, or the map.
- Actual: `/cutscene` shows only "Nothing here. The road went on." No button, tap does nothing. Browser Back recovers to the map. The opening scene is never shown.
- How often: 1 of 1. Shots 005, 006, 007. Log 16:43:04 to 16:43:23. No page error logged.

## B2. Reload on the victory screen forfeits the card reward (severity 4) SEEN
- Steps: win a fight (Quay-Crab), on "Add a card to your deck" reload the page.
- Expected: reward screen again, or an unclaimed reward waiting.
- Actual: map. XP 14 and 6 shillings kept, card offer (Call Back a Kindness / Rummage / Scar Tissue) gone for good. No warning.
- How often: 1 of 1. Shots 034, 035, 036.
- Browser Back on the same screen does the same (shots 055, 056).

## B3. Browser Back during TRAVEL skips the fight and lets the player walk on (severity 4) SEEN
- Steps: on the map tap a BATTLE node, TRAVEL HERE, press Back within ~0.3 s.
- Actual: the player stands on the battle node on the map, no encounter screen. Adjacent nodes offer TRAVEL HERE and the player walks on. Character tab shows a "!" badge.
- A reload on the unfought node brings the encounter prelude back (Coralback, shot 041). Walking on without reload leaves it behind.
- How often: 2 of 2 (Field Road). Shots 039, 040, 042, 043, 044.
- Next node (Quay End): its scene played, then the map with no fight; a reload opened the Net-Mender prelude (shot 047). GUESS: the skipped encounter state breaks the next one.
- Field Road later still reads BATTLE: the node stays uncleared (avoided, not deleted).

## B4. Reload during a hazard puzzle: black screen, then the hazard is skipped (severity 4) SEEN
- Steps: enter the Wreck (hazard), FACE IT, reload while the clock runs.
- Expected: the puzzle resumes, restarts, or resolves as a fail.
- Actual: `/hazard` is solid black with no controls; a second reload is the same. Browser Back goes to the map with the player standing on the Wreck, no VITAE or maximum lost, no puzzle. A further reload keeps it that way.
- Walking off and tapping the Wreck again moves there at once (cleared): the hazard is gone for good, at no cost (shot 078).
- How often: black screen 2 of 2 reloads. Shots 072-078. No page error logged.

## B5. Reload on the rest screen loses the rest (severity 4) SEEN
- Steps: arrive at a rest node (The Moored Ship), on REST / UPGRADE A CARD reload.
- Actual: "No fire here. The night moved on." with no controls. Back goes to the map; no heal, no upgrade, node spent.
- How often: 1 of 1. Shots 080-082. Same family as B1 and B4: a reload on an event route drops the event's state.

## B6. Reload on the elite item screen loses the elite's card reward (severity 4) SEEN
- Steps: beat the Tithe-Collector, on "TAKEN FROM..." (Flame Guard) reload.
- Actual: "Nothing is waiting to change hands.", no controls; Back goes to the map. Flame Guard is in the satchel (as the screen promised). No card or upgrade offer ever appears; deck stays 11.
- Expected: the elite card reward (best 3 cards or an upgrade) follows. GUESS that it would have followed: game model says an elite pays both.
- How often: 1 of 1. Shots 091-094.

## B7. Reload on quest cutscene / quest screen: dead screen (severity 3) SEEN
- Steps: at the Fishermen's Camp, reload during the cutscene, or on the turn-in screen.
- Actual: "Nothing here. The road went on." / "No one is waiting here.", no controls. Browser Back restores the turn-in screen, so the quest is not lost. On a phone app with no Back this may strand the player (GUESS).
- Shots 099-104.

## B8. Reload on a treasure cache loses the loot (severity 4) SEEN
- Steps: enter The Pier End, on TAKE ONE, LEAVE THE OTHER reload.
- Actual: "The hollow is empty. Whatever lay here is gone.", no controls. Back: map, 60 shillings unchanged, no card, node spent.
- How often: 1 of 1. Shots 113-115.

## Pattern (B1, B4, B5, B6, B7, B8)
Any event route (/cutscene, /hazard, /rest, /item-reward, /quest, /cache) reloaded shows an empty-state line with no button; the event's state is not saved. Fix: persist the pending event like the encounter prelude does (it survives reload), or give every empty state a RETURN TO MAP button that re-queues the event.

## B9. Reload inside the village blacksmith: dead screens and a crash banner (sev 3)
- Steps: Harbour Town > blacksmith > hone dice > reload.
- Expected: smith or village reopens.
- Actual: /blacksmith shows "The forge is cold. Nothing keeps you here." plus banner "previous session crashed: unhandled-rejection, The play() request was interrupted by a call to pause()". Second reload: /village shows "No settlement here. Only the road." No button on either. Browser Back returns to the map (SEEN).
- Frequency: 1 of 1. Shots 124-127.
- Note: the crash banner is player-facing text and a COPY log for an audio autoplay rejection.

## B4 addendum: reload on the hazard RESULT screen
- Reload on "TIME RAN OUT / CLAIM AND LEAVE" (Back Lanes): black empty /hazard screen, Back returns to map. VITAE loss applied (193 > 189) (SEEN, shot 130).

## B9 addendum: smithy work lost by the reload (sev 4)
- Before reload: smithy showed 59 shillings after one card upgrade (5) and several hones (shot 123; log 17:49-17:50). After reload: satchel shows 85 shillings (shot 137) and the deck screen shows no upgraded card (shots 131-132). Next fight shows Forfeit Strike DEAL 22 while the deck screen says DEAL 16, so whether the upgrade was lost is UNKNOWN.
- GUESS: smithy changes save only on leaving by the button; most were dropped and refunded, 91 > 85 so some hones may have stayed. Dice not re-checked.
- Expected: each paid hone/upgrade saved at once, or a warning.
- CONFIRMED later: a rest-site upgrade shows as "Double-Edged+" in the deck and survives reload (shot 142, log 18:0x). No "+" card existed after the smithy reload, so the paid smithy upgrade was lost (SEEN). Combat's higher numbers were stat scaling, not the upgrade.

## B10. Elite killed by THORNS: no Spare/Finish choice, no XP (sev 3)
- First run: killing The Wrecker with Double-Edged+ opened "It lies still and does not ask. Spare / Finish" (shot 144).
- Retry after reload: the Rose Wrap thorns killed it at END. Went straight to the relic screen. No Spare/Finish, victory screen shows "Shillings +21" only, XP bar unchanged (18 XP to level 6 before and after) (SEEN).
- GUESS: thorns/turn-end kills skip the mercy branch. Elite may award no XP in any case (first run not reached).
- Frequency: 1 of 1.
- PROVEN at the next smithy (Walled Manor): the smith offered "Forfeit Strike 16 → 22" again and the HEART die was back to 1 BOON 2 MANA 3 MISS. All smithy work from Harbour Town was lost to the reload. Money was refunded for it (SEEN).

## B11. Reload on the "Move to The Charcoal Wood?" screen: dead screen (sev 3)
- Steps: after the chapter-end cutscene, reload.
- Expected: the MOVE / STAY choice again.
- Actual: "The road is quiet." and no button. Browser Back returns to the map (SEEN, log 19:22).
- Frequency: 1 of 1.
