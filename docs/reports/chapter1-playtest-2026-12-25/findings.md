These are 24 single plays by AI testers: they show friction and patterns, not true win rates, and a web build cannot judge touch feel, sound or phone speed.

# Chapter 1 playtest findings

Severity 4 is worst: the highest rating any tester gave the problem, or my grade where marked or unrated. SEEN means a tester observed it; GUESS marks an inferred cause or reach. None of the 24 finished Chapter 1; some were stopped by order. Scores out of 10: fun 5 to 7, clarity 2 to 5, difficulty 2 to 5.

## Severity 4

### 1. Timed hazard: a new mode under a 60-75 s clock with no practice
Severity 4 | UX | 24 of 24 testers (01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24) | SEEN

Proof: [22 ux.md](testers/22-cards-and-shop/ux.md), [02 093-hazard-intro](testers/02-defender-b/shots/093-hazard-intro.webp), [15 044-hazard-intro-foothills](testers/15-new-to-deckbuilders/shots/044-hazard-intro-foothills.webp)

The clock starts at once on new cards, two meters, die powering and APPLY. Testers ran out of time while reading or working out controls. Several say agent latency makes the clock harsher for them than for a person (GUESS). 23 mainly complains that the cards cannot be read in the time given.

### 2. No pointer to the next step; the chapter's end cannot be found
Severity 4 | UX | 20 of 24 testers (01, 02, 03, 04, 07, 08, 09, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 24) | SEEN

Proof: [12 276-gate-screen](testers/12-rusher/shots/276-gate-screen.webp), [18 131-quest-after-wreck](testers/18-reads-everything/shots/131-quest-after-wreck.webp), [01 238-map-far-bank-shut](testers/01-defender-a/shots/238-map-far-bank-shut.webp)

No quest marker or place name. Errands did not change after The Wreck was cleared (01, 12, 18, 21). Testers asked for a key or 'The Paid Key' and were not told where to look. No tester finished Chapter 1.

### 3. Map taps on far, closed or unconnected nodes do nothing and say nothing
Severity 4 | UX | 20 of 24 testers (01, 02, 03, 04, 05, 07, 08, 09, 10, 11, 12, 13, 14, 15, 16, 18, 19, 21, 22, 23) | SEEN (why a road is shut: GUESS)

Proof: [21 223-map-west-blocked](testers/21-navigation/shots/223-map-west-blocked.webp), [12 256-map-at-windmill](testers/12-rusher/shots/256-map-at-windmill.webp), [19 193-map-windmill-westroad](testers/19-small-phone/shots/193-map-windmill-westroad.webp)

Testers could not tell unreachable, locked, hidden and frozen apart, and probed node by node. A few sealed roads do explain themselves (14, 19).

### 4. Fanned hand overlaps: cards cannot be read and drags pick the neighbour
Severity 4 | UX | 18 of 24 testers (01, 02, 03, 05, 06, 07, 08, 09, 12, 13, 16, 17, 18, 19, 20, 21, 22, 24) | SEEN (on real touch: GUESS)

Proof: [19 029-fight-wrong-card-overlap](testers/19-small-phone/shots/029-fight-wrong-card-overlap.webp), [19 019-fight-quay-crab-turn1](testers/19-small-phone/shots/019-fight-quay-crab-turn1.webp), [02 037-fight2-guard12](testers/02-defender-b/shots/037-fight2-guard12.webp)

Accidental plays followed, often Rose Wrap, which costs the player VITAE every turn (02, 13, 16, 20).

### 5. Junk Barnacle cards pile up and the hand locks
Severity 4 | bug | 16 of 24 testers (03, 04, 05, 06, 08, 09, 12, 13, 14, 15, 16, 18, 19, 22, 23, 24) | SEEN (intended or not: GUESS)

Proof: [05 076-fight8-seven-barnacles](testers/05-merciful-a/shots/076-fight8-seven-barnacles.webp), [24 137-fight8-all-barnacle-hand](testers/24-breaker-input/shots/137-fight8-all-barnacle-hand.webp), [04 167-fight-boss-barnacle-lock](testers/04-blood-price-b/shots/167-fight-boss-barnacle-lock.webp)

APPLY often appears to do nothing and Barnacles stay between turns. 05 called one fight unwinnable and 13 lost the only fight to it. 13 found the removal rule (spend a body die) only in the combat LOG.

### 6. Foe intent is a bare icon with no number or explanation
Severity 4 | UX | 16 of 24 testers (01, 02, 03, 04, 06, 08, 09, 11, 12, 13, 15, 17, 18, 20, 21, 22) | SEEN

Proof: [20 020-fight1-crab-start](testers/20-readability/shots/020-fight1-crab-start.webp), [03 023-fight1-intent](testers/03-blood-price-a/shots/023-fight1-intent.webp), [17 014-fight-crab-turn1](testers/17-genre-expert/shots/014-fight-crab-turn1.webp)

Tap and hold show nothing, so the coming hit cannot be read.

### 7. A drag sometimes plays a card at once, sometimes stages it
Severity 4 | UX | 14 of 24 testers (01, 04, 05, 07, 08, 09, 12, 13, 15, 16, 17, 20, 23, 24) | SEEN (the rule behind it: GUESS)

Proof: [20 085-fight4-bash-autoplayed](testers/20-readability/shots/085-fight4-bash-autoplayed.webp), [16 010-fight2-coralback-accidental-rosewrap](testers/16-skips-text/shots/010-fight2-coralback-accidental-rosewrap.webp)

With no matching die, or a release too high, the card fires its weak line with no confirm or undo. 20 reproduced it with the last card in hand while a matching die was live.

### 8. Barnacle card shows placeholder text
Severity 4 | bug | 13 of 24 testers (02, 03, 05, 06, 08, 09, 13, 14, 15, 18, 20, 22, 24) | SEEN

Proof: [22 038-fight1-barnacle-card](testers/22-cards-and-shop/shots/038-fight1-barnacle-card.webp), [08 020-bug-barnacle-placeholder-text](testers/08-elementalist-b/shots/020-bug-barnacle-placeholder-text.webp), [24 052-fight1-barnacle-text](testers/24-breaker-input/shots/052-fight1-barnacle-text.webp)

'utility', 'no effect', 'This effect - minor for now.' It does not say what the card does or how to be rid of it.

### 9. Visited neighbours move on one tap; new nodes ask first
Severity 4 | UX | 12 of 24 testers (01, 03, 04, 07, 10, 14, 15, 16, 20, 21, 22, 23) | SEEN

Proof: [22 046-map-moved-without-confirm](testers/22-cards-and-shop/shots/046-map-moved-without-confirm.webp), [21 118-map-instant-travel-back](testers/21-navigation/shots/118-map-instant-travel-back.webp)

Testers moved by accident and found tap behaviour unpredictable.

### 10. Quest cards do not reach Errands and offer no accept button
Severity 4 | bug | 12 of 24 testers (01, 03, 07, 11, 15, 16, 17, 18, 19, 21, 22, 23) | SEEN (offer or bug: GUESS)

Proof: [21 112-quest-saint-beneath](testers/21-navigation/shots/112-quest-saint-beneath.webp), [22 135-bridge-pease-quest](testers/22-cards-and-shop/shots/135-bridge-pease-quest.webp), [11 101-memoir-after-tolliver](testers/11-completionist/shots/101-memoir-after-tolliver.webp)

'The Saint Beneath' shows a reward and only LEAVE, then is missing from Errands; some say the same of 'The Paid Key'. 23 reloaded on the card and was not offered the quest again.

### 11. Die colours are not named; the die a card needs is hard to tell
Severity 4 | UX | 11 of 24 testers (01, 05, 07, 08, 11, 14, 15, 17, 18, 20, 22) | SEEN

Proof: [20 040-fight1-turn5-start](testers/20-readability/shots/040-fight1-turn5-start.webp), [14 017-fight1-wrong-colour-refused](testers/14-spender/shots/017-fight1-wrong-colour-refused.webp), [22 032-fight1-die-refused](testers/22-cards-and-shop/shots/032-fight1-die-refused.webp)

The stat name shows only after a die is placed or refused.

### 12. 'Drag a card onto SCRAP' but no SCRAP target is visible
Severity 4 | bug | 11 of 24 testers (02, 04, 05, 06, 07, 13, 15, 17, 19, 20, 21) | SEEN

Proof: [17 019-fight-scrap-target-not-found](testers/17-genre-expert/shots/019-fight-scrap-target-not-found.webp), [05 025-fight2-scrap-miss](testers/05-merciful-a/shots/025-fight2-scrap-miss.webp), [04 163-fight-boss-barnacle](testers/04-blood-price-b/shots/163-fight-boss-barnacle.webp)

Drags aimed at it played the card instead, or did nothing.

### 13. The dove signature button spends Conviction on one tap, unlabelled
Severity 4 | UX | 10 of 24 testers (02, 04, 10, 12, 13, 14, 17, 19, 20, 21) | SEEN

Proof: [14 021-fight1-after-dove-button-foe-healed](testers/14-spender/shots/021-fight1-after-dove-button-foe-healed.webp), [02 022-fight1-after-dove-tap](testers/02-defender-b/shots/022-fight1-after-dove-tap.webp), [19 050-fight-dove-button-effect](testers/19-small-phone/shots/050-fight-dove-button-effect.webp)

No name, preview or confirm. Testers tapping to learn what it was spent 4 Conviction and saw the foe healed.

### 14. Die faces (blank, BOON, MANA, MISS) are not explained in combat
Severity 4 | UX | 9 of 24 testers (01, 07, 09, 14, 15, 16, 17, 18, 22) | SEEN

Proof: [16 006-fight1-crab-blank-dice-turn4](testers/16-skips-text/shots/006-fight1-crab-blank-dice-turn4.webp), [01 023-fight1-turn4-free-plays](testers/01-defender-a/shots/023-fight1-turn4-free-plays.webp)

Dim or blank dice read as broken; several first understood them at the blacksmith, many fights in.

### 15. Blacksmith: leaving the wrong way silently drops the work
Severity 4 | UX | 7 of 24 testers (03, 07, 09, 14, 16, 18, 20) | SEEN (cart design intended: GUESS)

Proof: [07 083-village-after-smith](testers/07-elementalist-a/shots/083-village-after-smith.webp), [09 093-bug-purse-58-after-smith-showed-34](testers/09-cautious/shots/093-bug-purse-58-after-smith-showed-34.webp), [03 201-smith-exit-offscreen](testers/03-blood-price-a/shots/201-smith-exit-offscreen.webp)

'LET THE COALS DIE' cancels confirmed work with no warning; 'TAKE THEM AND GO' sits below the fold; browser Back also discards it (14, 16). 14 first read the returned shillings as a money bug.

### 16. Crash-report screen traps the player or leads to New Game
Severity 4 | bug | 7 of 24 testers (01, 03, 05, 10, 14, 18, 24) | SEEN (web build)

Proof: [18 139-bug-close-goes-to-newgame](testers/18-reads-everything/shots/139-bug-close-goes-to-newgame.webp), [05 079-reload-crash-report](testers/05-merciful-a/shots/079-reload-crash-report.webp), [24 083-crash-report](testers/24-breaker-input/shots/083-crash-report.webp)

No usable close or back; Back or close landed some testers on 'Who walks' with a dead X. A tester could think the run was lost.

### 17. Browser Back or a sideways swipe leaves the current screen
Severity 4 | bug | 5 of 24 testers (01, 11, 14, 16, 24) | SEEN (Android back doing the same: GUESS)

Proof: [11 151-bug-newgame-popup](testers/11-completionist/shots/151-bug-newgame-popup.webp), [24 bugs.md](testers/24-breaker-input/bugs.md)

A pan or swipe jumped to character select (11) or dropped the opening cutscene (24); Back closed a village or forge (01, 14, 16).

### 18. Some hazard goals looked out of reach with the hand and dice dealt
Severity 4 | tuning | 5 of 24 testers (06, 14, 17, 21, 22) | GUESS

Proof: [22 212-hazard-chapel](testers/22-cards-and-shop/shots/212-hazard-chapel.webp), [14 207-hazard-river-result](testers/14-spender/shots/207-hazard-river-result.webp), [21 tuning.md](testers/21-navigation/tuning.md)

Testers could not see any line to the goal, and 21 found no way to withdraw.

### 19. Reload, Back or reopen loses rewards and leaves dead screens
Severity 4 | bug | 3 of 24 testers (03, 14, 23) | SEEN (web build)

Proof: [23 049-bug-treasure-empty](testers/23-breaker-reload/shots/049-bug-treasure-empty.webp), [23 009-bug-reload-intro-stuck](testers/23-breaker-reload/shots/009-bug-reload-intro-stuck.webp), [23 042-bug-hazard-reload-black](testers/23-breaker-reload/shots/042-bug-hazard-reload-black.webp)

23 lost card rewards, treasure, a hazard and whole won fights, and found several screens with no button. 14 hit an empty village screen; 03 had a finished hazard offered again after closing the app.

### 20. 360x740: gear list and village BLACKSMITH button are hidden
Severity 4 | bug | 1 of 24 testers (19) | SEEN

Proof: [19 101-sheet-weapon-list](testers/19-small-phone/shots/101-sheet-weapon-list.webp), [19 244-town-manor-hall2](testers/19-small-phone/shots/244-town-manor-hall2.webp), [19 274-town-harbour-scrolled](testers/19-small-phone/shots/274-town-harbour-scrolled.webp)

Bought weapons could not be equipped at default text size, and the blacksmith went unseen for two hours.

## Severity 3

### 21. Ordinary fights and most elites were never dangerous
Severity 3 | tuning | 24 of 24 testers (01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24) | SEEN (my grade)

Proof: [20 tuning.md](testers/20-readability/tuning.md), [12 tuning.md](testers/12-rusher/tuning.md), [08 tuning.md](testers/08-elementalist-b/tuning.md)

Difficulty scores ran 2 to 5 of 10. Exceptions are listed under 'Testers disagree'.

### 22. Fights run long or turn into pressing END once decided
Severity 3 | tuning | 23 of 24 testers (01, 02, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24) | SEEN (my grade)

Proof: [13 tuning.md](testers/13-saver/tuning.md), [06 tuning.md](testers/06-merciful-b/tuning.md), [09 tuning.md](testers/09-cautious/tuning.md)

Examples: 13 to 19 rounds against ordinary foes, many turns with nothing useful to play.

### 23. Level-up COMMIT sits below the fold with no scroll cue
Severity 3 | UX | 22 of 24 testers (01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 15, 17, 18, 19, 20, 21, 22, 23, 24) | SEEN

Proof: [08 044-bug-ascend-commit-invisible](testers/08-elementalist-b/shots/044-bug-ascend-commit-invisible.webp), [24 079-char-commit-invisible](testers/24-breaker-input/shots/079-char-commit-invisible.webp), [13 287-ascend-commit-button-invisible](testers/13-saver/shots/287-ascend-commit-button-invisible.webp)

Points looked spent but were not saved. 10 played from level 2 to 6 with 4 unspent points.

### 24. Healing or one stacking combo wins fights with little input
Severity 3 | tuning | 20 of 24 testers (01, 02, 03, 04, 05, 06, 07, 08, 09, 11, 13, 14, 15, 16, 17, 19, 20, 21, 22, 24) | SEEN (overtuned: GUESS)

Proof: [17 121-combat-glassboy-mercy47-vuln200](testers/17-genre-expert/shots/121-combat-glassboy-mercy47-vuln200.webp), [09 136-combat-wrecker-leech-stack](testers/09-cautious/shots/136-combat-wrecker-leech-stack.webp), [24 tuning.md](testers/24-breaker-input/tuning.md)

Reported engines: Leech, Rose Wrap thorns, Vulnerable with stored MERCY, Guard with Shield Bash, and healing that outpaces damage. 17 saw one card take 237 VITAE from a 264 elite.

### 25. Hazard APPLY buttons are unclear, small or seem to do nothing
Severity 3 | UX | 20 of 24 testers (01, 02, 03, 04, 06, 07, 08, 09, 10, 11, 12, 14, 17, 18, 19, 20, 21, 22, 23, 24) | SEEN (some may be bugs: GUESS)

Proof: [23 149-hazard-back-lanes-round](testers/23-breaker-reload/shots/149-hazard-back-lanes-round.webp), [09 101-hazard-back-lanes-board](testers/09-cautious/shots/101-hazard-back-lanes-board.webp), [12 197-hazard2-result](testers/12-rusher/shots/197-hazard2-result.webp)

Taps gave no visible change, buttons were covered by cards or CONFIRM, or a card locked without its die. Read the Wind's CONVERT never visibly fired for 14 and 22.

### 26. Level-up does not say what HEART, BODY or MIND do
Severity 3 | UX | 18 of 24 testers (01, 02, 04, 05, 06, 07, 08, 09, 10, 11, 13, 15, 17, 18, 19, 20, 21, 22) | SEEN

Proof: [17 060-level-ascend](testers/17-genre-expert/shots/060-level-ascend.webp), [02 061-ascend-screen](testers/02-defender-b/shots/061-ascend-screen.webp), [08 043-ascend-open](testers/08-elementalist-b/shots/043-ascend-open.webp)

Only MAX VITAE visibly changes, so the choice is blind.

### 27. Hazard cards: unlabelled numbers, tiny text, hidden negatives
Severity 3 | UX | 17 of 24 testers (01, 02, 05, 06, 07, 08, 09, 10, 11, 14, 15, 16, 19, 21, 22, 23, 24) | SEEN

Proof: [14 122-chapel-hand](testers/14-spender/shots/122-chapel-hand.webp), [09 101-hazard-back-lanes-board](testers/09-cautious/shots/101-hazard-back-lanes-board.webp), [22 152-hazard-cards](testers/22-cards-and-shop/shots/152-hazard-cards.webp)

It is not clear which number is Force and which Escape, or that a card will lower the total.

### 28. Hazard does not show which die fits which card
Severity 3 | UX | 16 of 24 testers (02, 03, 04, 05, 08, 09, 10, 13, 14, 15, 17, 18, 19, 20, 21, 24) | SEEN

Proof: [20 160-hazard-board](testers/20-readability/shots/160-hazard-board.webp), [17 102-hazard-backlanes-board](testers/17-genre-expert/shots/102-hazard-backlanes-board.webp), [14 088-hazard-wreck-intro](testers/14-spender/shots/088-hazard-wreck-intro.webp)

A wrong-colour die just bounces back with no message.

### 29. Limits on plays ('tangled', play caps) are explained late or not at all
Severity 3 | UX | 16 of 24 testers (01, 02, 03, 04, 06, 09, 10, 11, 12, 14, 16, 18, 19, 20, 21, 24) | SEEN

Proof: [20 218-fight11-tangled](testers/20-readability/shots/218-fight11-tangled.webp), [11 130-fight-bilge-locked](testers/11-completionist/shots/130-fight-bilge-locked.webp), [12 056-fight5-tangled](testers/12-rusher/shots/056-fight5-tangled.webp)

The warning appears only after staging, as small or cut-off red text; cards grey out as CAN'T PLAY.

### 30. A second dice row shifts dice, hand and drop zone
Severity 3 | UX | 16 of 24 testers (02, 03, 04, 07, 08, 09, 10, 11, 14, 15, 16, 19, 20, 21, 22, 24) | SEEN

Proof: [09 106-combat-dice-tray-overflow](testers/09-cautious/shots/106-combat-dice-tray-overflow.webp), [04 046-fight-two-row-dice-no-apply](testers/04-blood-price-b/shots/046-fight-two-row-dice-no-apply.webp), [08 038-bug-banked-dice-overlap](testers/08-elementalist-b/shots/038-bug-banked-dice-overlap.webp)

Banked dice cover the foe art and momentum wheel; drags that worked a turn earlier then do nothing (03, 14, 20, 21, 22).

### 31. A false 'previous session crashed' banner after reload or reopen
Severity 3 | bug | 14 of 24 testers (01, 03, 05, 08, 10, 13, 14, 15, 16, 18, 19, 22, 23, 24) | SEEN (web build; phone behaviour: GUESS)

Proof: [16 038-bug-crash-banner](testers/16-skips-text/shots/038-bug-crash-banner.webp), [10 071-bug-crashed-banner-after-reload](testers/10-reckless/shots/071-bug-crashed-banner-after-reload.webp), [18 137-bug-crash-banner](testers/18-reads-everything/shots/137-bug-crash-banner.webp)

The report is only an audio error, 'play() request was interrupted by a call to pause()'.

### 32. Momentum wheel: unclear what lights it or why it breaks
Severity 3 | UX | 12 of 24 testers (01, 03, 05, 06, 11, 13, 14, 15, 18, 22, 23, 24) | SEEN (counts card colour: GUESS)

Proof: [05 014-fight1-momentum-help](testers/05-merciful-a/shots/014-fight1-momentum-help.webp), [13 035-fight2-turn3](testers/13-saver/shots/035-fight2-turn3.webp), [24 061-fight1-momentum-check](testers/24-breaker-input/shots/061-fight1-momentum-check.webp)

Testers could not tell whether die colour or card colour counts. 14 worked out by trial that it is the card's.

### 33. No way to walk back to a far known place; one hop per tap
Severity 3 | UX | 12 of 24 testers (01, 03, 08, 09, 10, 11, 12, 13, 17, 19, 20, 21) | SEEN

Proof: [21 153-map-stuck-back-to-steps](testers/21-navigation/shots/153-map-stuck-back-to-steps.webp), [09 144-map-zoomed-walkback](testers/09-cautious/shots/144-map-zoomed-walkback.webp)

Backtracking between quest points took many single taps and recentring.

### 34. Map node types: no legend, tiny icons, crowded when zoomed out
Severity 3 | UX | 11 of 24 testers (04, 07, 08, 11, 15, 16, 18, 19, 20, 21, 22) | SEEN

Proof: [21 014-map-zoomed-out](testers/21-navigation/shots/014-map-zoomed-out.webp), [19 186-map-far-overview](testers/19-small-phone/shots/186-map-far-overview.webp), [11 013-map-zoomed-out](testers/11-completionist/shots/013-map-zoomed-out.webp)

Press-and-hold preview exists but is found by accident. 28 px targets (04, 19, 20).

### 35. Turns with no usable die
Severity 3 | tuning | 11 of 24 testers (02, 05, 08, 09, 12, 14, 15, 16, 17, 22, 23) | SEEN

Proof: [08 037-problem-no-usable-dice](testers/08-elementalist-b/shots/037-problem-no-usable-dice.webp), [16 011-fight2-coralback-blank-dice-again](testers/16-skips-text/shots/011-fight2-coralback-blank-dice-again.webp)

Blank or wrong-colour dice leave only weak free plays and END.

### 36. Hazard result can read '0% of the goal' with a meter part full
Severity 3 | UX | 11 of 24 testers (02, 03, 05, 06, 08, 11, 13, 14, 17, 18, 22) | SEEN (both meters required: GUESS)

Proof: [14 123-chapel-result](testers/14-spender/shots/123-chapel-result.webp), [05 085-hazard-chapel-result](testers/05-merciful-a/shots/085-hazard-chapel-result.webp), [11 152-hazard-chapel-result](testers/11-completionist/shots/152-hazard-chapel-result.webp)

The screen does not say which meter failed or how close the run was.

### 37. A staged hazard card is hard or impossible to take back
Severity 3 | UX | 11 of 24 testers (01, 02, 03, 08, 12, 14, 15, 16, 17, 21, 22) | SEEN

Proof: [02 132-hazard-manor-cannot-unstage](testers/02-defender-b/shots/132-hazard-manor-cannot-unstage.webp), [17 037-hazard-result](testers/17-genre-expert/shots/037-hazard-result.webp)

One mis-drag under the clock could decide the run. Testers differ on whether a tap or drag returns a card.

### 38. The same card shows different numbers on different screens
Severity 3 | bug | 11 of 24 testers (02, 03, 05, 09, 11, 14, 17, 18, 20, 22, 24) | SEEN (weapon or stat bonus as cause: GUESS)

Proof: [20 290-manor-smith-upgrade](testers/20-readability/shots/290-manor-smith-upgrade.webp), [18 012-menu-icon3](testers/18-reads-everything/shots/012-menu-icon3.webp), [18 024-fight1-card-blow](testers/18-reads-everything/shots/024-fight1-card-blow.webp)

Blow reads 'Deal 5' in the deck and 'DEAL 3' in a fight; the smith, reward and deck values also differ.

### 39. Internal developer text is shown to players
Severity 3 | bug | 10 of 24 testers (02, 07, 08, 09, 11, 14, 19, 20, 22, 24) | SEEN

Proof: [09 059-bug-searing-mend-dev-text](testers/09-cautious/shots/059-bug-searing-mend-dev-text.webp), [08 061-bug-shop-raw-id](testers/08-elementalist-b/shots/061-bug-shop-raw-id.webp), [22 041-reward-overflowing-cup-devtext](testers/22-cards-and-shop/shots/041-reward-overflowing-cup-devtext.webp)

'trial card, Payoff sub-lane', card id 'df-e-09c', 'progress lives in player.quests', '(experimental)'.

### 40. Shop carousel often ignores swipes and shows one card at a time
Severity 3 | UX | 10 of 24 testers (01, 02, 03, 05, 12, 15, 17, 18, 19, 22) | SEEN (on real touch: GUESS)

Proof: [05 059-shop-collect-debt](testers/05-merciful-a/shots/059-shop-collect-debt.webp), [17 087-village-shop](testers/17-genre-expert/shots/087-village-shop.webp), [15 082-shop-cards](testers/15-new-to-deckbuilders/shots/082-shop-cards.webp)

Tapping the side card works where swiping fails; comparing stock is slow.

### 41. Spare or Finish does not say what either choice pays or costs
Severity 3 | UX | 9 of 24 testers (05, 06, 07, 13, 14, 15, 17, 18, 22) | SEEN

Proof: [17 031-fight-spare-or-finish](testers/17-genre-expert/shots/031-fight-spare-or-finish.webp), [22 091-fight5-spare-or-finish](testers/22-cards-and-shop/shots/091-fight5-spare-or-finish.webp)

Sparing can mean no card reward; 05 saw it replace an upgraded card unannounced.

### 42. Card family cannot be identified or aimed for
Severity 3 | UX | 8 of 24 testers (03, 04, 05, 06, 07, 08, 18, 22) | SEEN

Proof: [08 041-reward-fight4-levelup](testers/08-elementalist-b/shots/041-reward-fight4-levelup.webp), [05 027-fight2-victory-reward](testers/05-merciful-a/shots/027-fight2-victory-reward.webp), [04 096-reward-offer-crab-bp](testers/04-blood-price-b/shots/096-reward-offer-crab-bp.webp)

Cards, gear and reward offers carry no family tag. 07 and 08 saw no Elementalist card offered at all.

### 43. Upgrade picker is unnamed round icons; hold-to-confirm surprises
Severity 3 | UX | 8 of 24 testers (02, 03, 06, 11, 14, 18, 19, 20) | SEEN

Proof: [20 149-smith-upgrade-list](testers/20-readability/shots/149-smith-upgrade-list.webp), [03 097-blacksmith-upgrade](testers/03-blood-price-a/shots/097-blacksmith-upgrade.webp)

Finding a card means tapping each icon; 18 upgraded the wrong one. A plain tap on HOLD does nothing.

### 44. Foe rule lines (BARNACLE if WARD holds, GUARD anchor) are unclear
Severity 3 | UX | 8 of 24 testers (01, 03, 06, 12, 13, 15, 18, 21) | SEEN

Proof: [21 031-fight-turn3](testers/21-navigation/shots/031-fight-turn3.webp)

Testers could not tell whose ward or guard is meant, or what happens on failure.

### 45. Reward screens: buttons below the fold, tiny text, keywords hard to open
Severity 3 | UX | 7 of 24 testers (01, 03, 15, 19, 20, 22, 23) | SEEN

Proof: [20 044-reward1-choice](testers/20-readability/shots/044-reward1-choice.webp), [23 101-reward-chosen](testers/23-breaker-reload/shots/101-reward-chosen.webp)

TAKE CARD can be off screen with no scroll hint; MERCY, EXILE and other terms are not explained there.

### 46. APPLY moves or hides; taps open the Momentum help instead
Severity 3 | UX | 7 of 24 testers (01, 02, 04, 10, 20, 22, 24) | SEEN

Proof: [02 035-fight2-apply-button-missing](testers/02-defender-b/shots/035-fight2-apply-button-missing.webp), [04 047-fight-apply-hidden-behind-sprite](testers/04-blood-price-b/shots/047-fight-apply-hidden-behind-sprite.webp), [01 073-fight3-apply-hidden](testers/01-defender-a/shots/073-fight3-apply-hidden.webp)

Its position changes between turns, and it can be drawn behind the foe art or hint text.

### 47. Several staged cards cover the foe's VITAE and each other
Severity 3 | UX | 7 of 24 testers (01, 04, 09, 14, 19, 22, 24) | SEEN

Proof: [24 073-fight2-four-staged-cover-hp](testers/24-breaker-input/shots/073-fight2-four-staged-cover-hp.webp), [09 107-bug-staged-card-over-hp-bar](testers/09-cautious/shots/107-bug-staged-card-over-hp-bar.webp), [19 117-fight-three-staged-overlap](testers/19-small-phone/shots/117-fight-three-staged-overlap.webp)

It is unclear which staged card a die will go to.

### 48. Text is clipped, truncated or broken mid-word
Severity 3 | bug | 7 of 24 testers (02, 18, 19, 20, 21, 22, 24) | SEEN

Proof: [19 011-sheet-inventory](testers/19-small-phone/shots/011-sheet-inventory.webp), [24 005-settings-larger-text](testers/24-breaker-input/shots/005-settings-larger-text.webp), [21 007-map-first-arrival](testers/21-navigation/shots/007-map-first-arrival.webp)

Die labels ('WIL / D'), item text, quest banner and keyword boxes; worse at 360 px and at larger text size.

### 49. Shop 'Remove a card': rows under LEAVE, one tap removes
Severity 3 | UX | 7 of 24 testers (03, 07, 08, 12, 19, 20, 22) | SEEN

Proof: [22 118-shop-remove-list](testers/22-cards-and-shop/shots/118-shop-remove-list.webp), [12 218-town2-remove](testers/12-rusher/shots/218-town2-remove.webp), [07 076-shop-remove](testers/07-elementalist-a/shots/076-shop-remove.webp)

22 lost the wrong card to a scrolled list. 08 hit a raw card id when refused.

### 50. A staged combat card is hard to take back
Severity 3 | UX | 6 of 24 testers (01, 02, 03, 08, 12, 20) | SEEN

Proof: [20 070-fight3-staged-ward](testers/20-readability/shots/070-fight3-staged-ward.webp), [12 056-fight5-tangled](testers/12-rusher/shots/056-fight5-tangled.webp)

The only control found by some is a tiny unlabelled corner mark.

### 51. Small tap targets (APPLY, X steppers, settings, node markers)
Severity 3 | UX | 6 of 24 testers (01, 03, 04, 17, 19, 20) | SEEN

Proof: [20 ux.md](testers/20-readability/ux.md), [17 072-fight-blood-x12](testers/17-genre-expert/shots/072-fight-blood-x12.webp)

Targets of 18 to 34 px. Blood for Blood starts at X = 1 and its tiny stepper led to weak plays (03, 17).

### 52. A die drag can fail or spend the die with no effect
Severity 3 | bug | 5 of 24 testers (01, 04, 07, 21, 24) | GUESS (web drag timing may be involved)

Proof: [07 bugs.md](testers/07-elementalist-a/bugs.md), [24 bugs.md](testers/24-breaker-input/bugs.md)

APPLY stays FREE after the drag; 07 saw the die dim and the free line run.

### 53. MERCY and its 'clock' are not understandable
Severity 3 | UX | 5 of 24 testers (06, 08, 13, 15, 18) | SEEN

Proof: [15 023-combat-open-hand-signature](testers/15-new-to-deckbuilders/shots/023-combat-open-hand-signature.webp), [08 150-combat-half-taken-r2](testers/08-elementalist-b/shots/150-combat-half-taken-r2.webp)

It heals the foe and bursts later; testers did not know what clock, or read the Conviction cost as their stock.

### 54. Satchel: potion USE and DISCARD open below the fold or under the nav
Severity 3 | UX | 4 of 24 testers (03, 04, 09, 22) | SEEN

Proof: [03 135-inventory-potions](testers/03-blood-price-a/shots/135-inventory-potions.webp), [04 170-inventory-after-defeat](testers/04-blood-price-b/shots/170-inventory-after-defeat.webp)

USE appeared to do nothing until scrolled to.

### 55. Bought gear is not equipped and nothing says so
Severity 3 | UX | 4 of 24 testers (01, 11, 18, 22) | SEEN

Proof: [01 151-inventory-with-mace](testers/01-defender-a/shots/151-inventory-with-mace.webp), [11 065-village-manor-bought](testers/11-completionist/shots/065-village-manor-bought.webp)

Testers nearly fought without it.

### 56. Banked level points are easy to miss
Severity 3 | UX | 4 of 24 testers (06, 10, 13, 21) | SEEN

Proof: [13 284-quests-badge](testers/13-saver/shots/284-quests-badge.webp), [06 101-character-level2](testers/06-merciful-b/shots/101-character-level2.webp)

Only a small badge or number changes on level-up.

### 57. Bottom-bar icons have no labels
Severity 3 | UX | 3 of 24 testers (15, 20, 21) | SEEN

Proof: [21 007-map-first-arrival](testers/21-navigation/shots/007-map-first-arrival.webp), [20 009-map-first](testers/20-readability/shots/009-map-first.webp)

15 also found no help or tutorial in the menus.

### 58. Card close button sits over END; a second tap ends the turn
Severity 3 | UX | 3 of 24 testers (01, 04, 19) | SEEN

Proof: [19 021-fight-card-detail-blow](testers/19-small-phone/shots/021-fight-card-detail-blow.webp)

It cost testers a turn.

### 59. Max VITAE scar not cleared by rest
Severity 3 | bug | 2 of 24 testers (14, 18) | SEEN (intended or not: GUESS)

Proof: [18 181-rest-manor-2-night](testers/18-reads-everything/shots/181-rest-manor-2-night.webp), [14 bugs.md](testers/14-spender/bugs.md)

The screen said 'until you rest'; an inn rest then reported VITAE full.

### 60. Back, SKIP or reload gives a free escape or retry of a fight
Severity 3 | bug | 2 of 24 testers (23, 24) | SEEN (web build)

Proof: [23 022-bug-walked-past-fight-field-road](testers/23-breaker-reload/shots/022-bug-walked-past-fight-field-road.webp), [23 bugs.md](testers/23-breaker-reload/bugs.md)

A fight can be postponed, or restarted with full VITAE and sometimes a new hand.

### 61. Blood for Blood seemed to deal less than its text
Severity 3 | bug | 1 of 24 testers (17) | GUESS

Proof: [17 bugs.md](testers/17-genre-expert/bugs.md)

Three sightings of damage well under the chosen X times three; no reducer visible.

## Severity 2

### 62. The same few foes repeat
Severity 2 | tuning | 12 of 24 testers (02, 09, 10, 11, 12, 15, 16, 18, 19, 20, 21, 22) | SEEN (my grade)

Proof: [09 tuning.md](testers/09-cautious/tuning.md), [12 tuning.md](testers/12-rusher/tuning.md)

Quay-Crab, Coralback, Net-Mender and Bilge-Stalker recur along the roads.

### 63. Failing a hazard costs little and still pays
Severity 2 | tuning | 8 of 24 testers (03, 10, 11, 12, 14, 16, 18, 20) | SEEN

Proof: [10 141-hazard-back-lanes-end](testers/10-reckless/shots/141-hazard-back-lanes-end.webp), [12 197-hazard2-result](testers/12-rusher/shots/197-hazard2-result.webp)

XP and potions are still given. Testers called the stakes flat next to the harsh clock.

### 64. Cache and treasure choices do not show what you get
Severity 2 | UX | 6 of 24 testers (01, 03, 05, 08, 21, 22) | SEEN

Proof: [05 031-treasure-choice](testers/05-merciful-a/shots/031-treasure-choice.webp), [01 044-cache-riverbank-choice](testers/01-defender-a/shots/044-cache-riverbank-choice.webp), [08 138-treasure-card-offer](testers/08-elementalist-b/shots/138-treasure-card-offer.webp)

A card can be granted with no preview and no way to decline.

### 65. Shillings pile up and healing potions go unused
Severity 2 | tuning | 6 of 24 testers (02, 03, 07, 10, 18, 20) | SEEN (my grade)

Proof: [10 tuning.md](testers/10-reckless/tuning.md), [20 tuning.md](testers/20-readability/tuning.md)

Little to spend on, and no need to drink.

### 66. Other one-off faults
Severity 2 | bug | 6 of 24 testers (04, 07, 10, 17, 19, 24) | SEEN once each (causes: GUESS)

Proof: [04 150-quest-lighthouse-turnin](testers/04-blood-price-b/shots/150-quest-lighthouse-turnin.webp), [07 030-fight1-reward](testers/07-elementalist-a/shots/030-fight1-reward.webp), [24 141-fight9-open-hand-dead](testers/24-breaker-input/shots/141-fight9-open-hand-dead.webp)

Duplicate weapon reward (04), wrong play counts in the fight summary (07), no XP from an elite (10), 'Hand 6' dealing 5 (17), a die-card refusal with no hint (19), dead Open Hand button for a turn (24).

### 67. Keyword and item wording is jargon or hard to parse
Severity 2 | UX | 4 of 24 testers (01, 15, 18, 22) | SEEN

Proof: [22 ux.md](testers/22-cards-and-shop/ux.md), [01 036-reward-card-65](testers/01-defender-a/shots/036-reward-card-65.webp)

LEECH glossary, SACRIFICE, TETHER, 'Lane:' and item specials.

### 68. Card corner badges and free-versus-die values are unlabelled
Severity 2 | UX | 4 of 24 testers (03, 10, 15, 22) | SEEN

Proof: [03 025-fight1-blow-inspect](testers/03-blood-price-a/shots/025-fight1-blow-inspect.webp), [10 014-combat-quaycrab-turn1](testers/10-reckless/shots/014-combat-quaycrab-turn1.webp)

Testers could not tell which number applies without a die.

### 69. Status popup reads 'intensity N, 0 turns left'
Severity 2 | UX | 3 of 24 testers (18, 20, 22) | SEEN

Proof: [18 ux.md](testers/18-reads-everything/ux.md), [20 ux.md](testers/20-readability/ux.md)

Reads as contradictory engine talk.

### 70. Foe healing, cleansing or dying to Leech happens silently
Severity 2 | UX | 3 of 24 testers (07, 13, 22) | SEEN (cause: GUESS)

Proof: [13 ux.md](testers/13-saver/ux.md), [22 ux.md](testers/22-cards-and-shop/ux.md)

VITAE or statuses change between turns with no message.

### 71. A double tap passes through to the screen behind
Severity 2 | bug | 3 of 24 testers (09, 23, 24) | SEEN

Proof: [24 043-fight1-doubletap-opened-card](testers/24-breaker-input/shots/043-fight1-doubletap-opened-card.webp), [23 100-reward-after-doubletap](testers/23-breaker-reload/shots/100-reward-after-doubletap.webp)

It chose the wrong reward card, opened a card or a tab, or took a rest.

### 72. Rest price hidden; rest acts at once, even at full health
Severity 2 | UX | 3 of 24 testers (01, 09, 23) | SEEN

Proof: [01 065-village-rest-too-poor](testers/01-defender-a/shots/065-village-rest-too-poor.webp), [23 167-rest-cliff-road](testers/23-breaker-reload/shots/167-rest-cliff-road.webp)

01 spent below the 6 shilling price before seeing it.

### 73. Word+ upgrade reads as almost no gain
Severity 2 | tuning | 3 of 24 testers (08, 20, 24) | SEEN

Proof: [08 184-rest-upgrade2-selected](testers/08-elementalist-b/shots/184-rest-upgrade2-selected.webp), [20 bugs.md](testers/20-readability/bugs.md)

Vulnerable 25% to 26%.

### 74. VITAE on arrival differs from the value after the last fight
Severity 2 | bug | 2 of 24 testers (14, 21) | GUESS

Proof: [21 071-map-after-netmender](testers/21-navigation/shots/071-map-after-netmender.webp), [14 bugs.md](testers/14-spender/bugs.md)

Drops of about 35 (14) and 13 (21) with no visible cause.

### 75. END tap is sometimes swallowed
Severity 2 | bug | 2 of 24 testers (14, 24) | SEEN (cause: GUESS)

Proof: [14 bugs.md](testers/14-spender/bugs.md), [24 ux.md](testers/24-breaker-input/ux.md)

A second tap was needed, apparently during an animation.

### 76. Discard effects take cards with no choice
Severity 2 | UX | 2 of 24 testers (09, 11) | SEEN

Proof: [09 ux.md](testers/09-cautious/ux.md), [11 bugs.md](testers/11-completionist/bugs.md)

Thorn Lash and Cracking Swing threw cards away unasked.

### 77. Story text and art mismatches
Severity 2 | bug | 2 of 24 testers (18, 22) | SEEN

Proof: [18 bugs.md](testers/18-reads-everything/bugs.md), [22 bugs.md](testers/22-cards-and-shop/bugs.md)

A repeated gallows victory line at the South Fork, a crab on roads that promise people, a 'He' drawn as an old woman, and a broken sentence.

## Testers disagree

- **Difficulty.** Most found fights safe, but 04 lost to the last boss ([04](testers/04-blood-price-b/tuning.md)), 13 lost once to Coralback's Barnacles ([13](testers/13-saver/verdict.md)), and 01 met real danger at The Wrecker ([01](testers/01-defender-a/tuning.md)).
- **The Wrecker.** It forced a real choice for 01, 02 and 09 (09 still found it never close); no danger for 06 ([06](testers/06-merciful-b/tuning.md)) and others.
- **Barnacles.** A run-stopping lock for 05 and 13; 'harmless' to 01 ([01](testers/01-defender-a/tuning.md)); 18 saw a real choice in using one to soak Tangle ([18](testers/18-reads-everything/ux.md)).
- **Hazards.** Unfair or opaque to many; yet 09 found the second fair and fun ([09](testers/09-cautious/ux.md)), 16 cleared The Wreck with 27 s left ([16](testers/16-skips-text/ux.md)), 20 and 22 praised parts of them ([20](testers/20-readability/ux.md), [22](testers/22-cards-and-shop/ux.md)).
- **Free play with no die.** 16 and 17 like that a bad roll is never a dead turn ([17](testers/17-genre-expert/ux.md)); others report dead turns and accidental plays.
- **Die refusal.** 03, 14 and 22 praise the combat message naming the die needed ([14](testers/14-spender/ux.md)); hazard drops give none.
- **Taking back a staged card.** 22 and 24 found drag-down works ([24](testers/24-breaker-input/ux.md)); 02 and 08 could not do it that way.
- **The dove button.** 24 says it explains itself and states its need ([24](testers/24-breaker-input/ux.md)); ten testers fired it without knowing what it did.
- **Move confirmation.** 18 and 24 praise TRAVEL HERE ([18](testers/18-reads-everything/ux.md)); others dislike that visited nodes skip it.
- **Upgrades and shop.** 05, 12 and 22 found the upgrade preview clear ([05](testers/05-merciful-a/ux.md)), 19 liked the card carousel ([19](testers/19-small-phone/ux.md)); others struggled with both.
- **Money.** 14 says it has a real use early ([14](testers/14-spender/verdict.md)); 02, 10 and 20 finished with plenty unspent.

## What delighted testers

- Writing, narrator voice, shopkeepers and foe death lines: the most common praise ([18](testers/18-reads-everything/verdict.md), [08](testers/08-elementalist-b/ux.md)).
- Engraving art, cutscenes and the zoomed-out map ([02](testers/02-defender-b/ux.md), [21](testers/21-navigation/ux.md)).
- Spare or Finish, and the damage-by-card summary after sparing ([18](testers/18-reads-everything/ux.md), [16](testers/16-skips-text/ux.md)).
- MERCY bursts set up over several turns ([06](testers/06-merciful-b/verdict.md), [10](testers/10-reckless/verdict.md)).
- The Wrecker's Bait as a forced choice, and the Glass-Boy's hidden intents ([01](testers/01-defender-a/verdict.md), [07](testers/07-elementalist-a/verdict.md)).
- Short plain keyword and status popups, and card zoom showing both values ([17](testers/17-genre-expert/ux.md), [03](testers/03-blood-price-a/ux.md)).
- Node previews, and the blacksmith's die-face view and before/after upgrades ([03](testers/03-blood-price-a/ux.md), [22](testers/22-cards-and-shop/ux.md)).
