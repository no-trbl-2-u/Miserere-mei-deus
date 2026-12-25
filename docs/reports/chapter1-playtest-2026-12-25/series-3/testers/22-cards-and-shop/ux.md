# UX (severity 1-4)

1. **Deck: card detail opens below the list, behind the tab bar.** /deck, tap Rose Wrap. Expected a popup or auto-scroll; got a clipped panel at the screen bottom that must be found by scrolling. Sev 3. shots/010, 011. Fix: open as a sheet, or scroll to it.
2. **Deck list shows only the paid line.** The FREE (no-die) line and the die colour (thin stripe only) are hidden until a tap. Sev 2. shots/009. Fix: print "free / die" on each row with a die icon.
3. **Relic text gives no number or cost.** Suppliant's Ring popup: "MERCY on the foe. It heals that much, and its MERCY grows". No amount (6), no Conviction cost (4), "It heals" reads as the relic or me. Sev 3. shots/008. Fix: "Spend 4 Conviction: heal the FOE 6 ...".
4. **Satchel relic slot does not open the relic.** Tapping RELIC I only filters the grid; a second tap on the small card opens the text. Sev 1. shots/007.
5. **"Merciful ◆◇◇◇◇" on the satchel is unexplained.** Sev 2. shots/006.
6. **Weapon/armor text is clipped/faint in the worn slots** ("Special: +2 Conviction" runs off the small card). "Special" is not the word the dice use. Sev 2. shots/006.

## Delights
- Satchel: paper-doll plus slot cards is clear at a glance. shots/006.
- Card detail shows "No die: Deal 2 / +Die: Deal 5" side by side: the best explanation of the two lines so far. shots/012.

## Fight 1 and first reward
7. **Uncial font: HEAL reads as DEAL on small card faces** (Steady Pulse reward thumbnail looks like "DEAL 2 or 5"). Sev 3. shots/029 vs 031. Fix: plain capitals for keywords.
8. **Debug text on reward card detail:** "Merciful trial card, Misc sub-lane.", "Defender trial card, Payoff sub-lane." Sev 3. shots/031, 033.
9. **Deck screen shows unscaled numbers** (Blow "Deal 5", Word 25%); the hand in the same run shows Blow DEAL 3, Word 35%. Sev 3. shots/009, 015. Fix: scale the deck screen too.
10. **VULNERABLE gloss says 25% while the card says 35%.** Sev 2. shots/017.
11. **Signature (dove) fires on one tap**, no text, no confirm; I tapped to read it and spent 4 Conviction and healed the foe. Sev 3. shots/026. Fix: tap shows the text and a CAST button.
12. **Fanned hand overlaps:** with 5-6 cards a drag grabbed the neighbour twice (staged a second Word instead of Blow). Sev 3. shots/019.
13. **A card with no usable die plays its FREE line on release**, no APPLY step, unlike the staged state when a die exists. Sev 2.
14. **Barnacle face says ": utility"**; its detail has "NO DIE: no effect" and a "+DIE ANY/WILD" row for a card that cannot be played. Sev 2. shots/025. Fix: "Dead card. Spend a BODY die to shed."
15. **Reward long-press is inconsistent:** first hold on an unselected card sometimes only selects. Sev 1. shots/032.
16. **Chips over the foe** (LEECH, MERCY, VULNERABLE totals) are tiny icons with numbers; the momentum hearts/bolt/star have no words. Sev 2. shots/022.

## Delights (more)
- Card detail in fight: keyword glosses on top, NO DIE / +DIE rows below. Very clear. shots/021, 023.
- "APPLY · MIND DIE" says which die is being spent.
- The reward says which set it feeds ("Merciful set, 1 of 5").

17. **"MOMENTUM BROKEN" and the heart/bolt/star meter are unexplained** on the board. Sev 2. shots/038.
18. **Rewards can be dead at full VITAE** (RADIANCE "deals nothing"); the card face does not say so, only the long-press gloss. Sev 2. shots/042.
19. **Reward detail needs a select-tap then long-press**; nothing on screen says long-press exists. Sev 2.

## Delights (more)
- Brimming detail explains the hexagon icon; keyword glosses stack above the card. shots/043.
- TAKE NOTHING is offered plainly.
20. **Keyword gloss box clips** on reward detail (EXILE text cut at the second line). Sev 2. shots/057.
21. **Staging the wrong card is hard to undo**: dragging it back down did not unstage; APPLY then spent my die on it (Rose Wrap instead of Word). Sev 3. shots/049-050.
22. **Dice boon vs mana faces look alike** on the tray. Sev 1. GUESS.

## Delights (more)
- TANGLE refusal text ("tangled, the next cards cannot use their FREE line, pay with a die") is excellent. shots/049.
- "no die matches your hand — FREE plays still work" is a good hint.
23. **Barnacle (unplayable) stages with a die and offers APPLY**, then silently does nothing. Sev 2. shots/065.
24. **"Merciful set, 1 of 5" line** sits over offers that include Defender and Blood Price cards; I could not tell what it counts. Sev 2. shots/056, 070.
25. **Level up does not say what HEART, BODY, MIND do.** Three numbers and +/-. Sev 3. shots/074. Fix: one line per stat ("BODY: your DEAL amounts").
26. **Deck screen numbers disagree with the hand:** Briar Surge THORNS 8 in deck, THORNS 9 in hand; Blow "Deal 5" at body 4. Sev 3. shots/076 vs 062.
27. **Deck screen keeps scroll position and the open card from last visit.** Sev 1. shots/076.

## Hazard and satchel
28. **Potions give no number:** "Restores moderate VITAE" (rules say 20/30). Sev 3. shots/090. Fix: print the amount.
29. **Potion name truncated** "Greater Healing ..." on the grid card. Sev 2. shots/089.
30. **Satchel keeps a stale slot filter** (RELIC I) from the last visit. Sev 1. shots/088.
31. **Hazard 60 s clock:** reading six cards with two-sided numbers is tight; the route says "either type counts" clearly. Sev 2 (GUESS on human speed). shots/086.

## Mercy and relic
32. **Spare/Finish shows no consequences** (no card vs more shillings + loot). Sev 3. shots/099.
33. **Relic offers a signature my deck cannot use** (Eye of the Storm needs STORM) without saying so. Sev 2. shots/101.

## Delights (more)
- Relic screen is excellent: grants, signature cost, "If you wear it" before/after, "Nothing is given up". shots/101.
- Spare summary lists damage by card and best card. shots/100.
- Hazard cards and "PASSAGE" meter with PASS 27 read clearly; Apply locks visibly.

## Village shop
34. **Shop cards cannot be inspected:** tap or long-press does nothing; only the paid line shows, no free line, no keyword gloss. Sev 4. shots/122-125. Fix: same detail sheet as rewards.
35. **Shop card numbers are unscaled:** Siphon "LEECH 4" in shop, "LEECH 6" in my hand. Sev 3. shots/123 vs 111.
36. **Gear carousel does not swipe;** only tapping the clipped side tile advances (card carousel swipes). Sev 2. shots/128-130.
37. **Gear text is cryptic:** "Hand 6. Turn end: 1 VITAE per card held, never last", "Blue die: 1 hit becomes special". No compare with worn piece. Sev 3. shots/127, 131.
38. **Remove a card happens on one tap, no confirm, no card text in the list.** Sev 3. shots/133-134. Fix: confirm sheet showing the card.
39. **No "wear it now?" after buying armor.** Sev 2. shots/132.

## Delights (shop)
- Price on every button, purse and VITAE always at top, toast "Bought X for 40 shillings", "5 shillings, the next 10" removal price is clear.
40. **Anvil "HONE" reads as "DONE"** in the uncial font: I would tap it to leave and pay 3 shillings. Sev 4. shots/135, 141. Fix: non-uncial font on buttons.
41. **Two exit buttons "TAKE THEM AND GO" / "LET THE COALS DIE"** with no word on which keeps the purchases. Sev 3. shots/141.
42. **Upgrade picker shows one card face plus unlabeled icon dots;** finding Siphon meant tapping icons until it appeared. Sev 2. shots/136-138.

## Delights (anvil)
- Dice faces drawn on a grid with a one-line rule (MANA/BOON/MISS): best dice teaching in the game. shots/135.
- Upgrade preview "LEECH 4 -> 5", HOLD to confirm, "Worked sharper: -5 shillings, upgraded Siphon -> Siphon+". shots/138-139.
43. **Hazard: after dropping a die on READ THE WIND, APPLY would not lock it** (three taps, clock ran from 0:38 to 0:27). Sev 3, GUESS whether my tap or the game. shots/149.
44. **Hazard dice icons (eye, moon) are not tied to card colours anywhere on screen.** Sev 2.
45. **Level-up rewards push TAKE NOTHING / TAKE CARD / UPGRADE below the fold** with no scroll hint. Sev 3. shots/157, 176.
46. **After UPGRADE INSTEAD + HOLD the app lands on the Book of Deeds (memoir), not the map.** Sev 2, 2 of 2. shots/179.

## Delights (elite)
- UPGRADE INSTEAD with the card named; BAIT warning "End your turn with GUARD up" is plain. shots/177, 170.
47. **Hazard APPLY under the hand fan** (see bugs 4). Sev 4. shots/184.
48. **Cache "take a card" adds a random card with no preview or decline**, and "ledger" text does not say what each branch gives. Sev 3. shots/199-200.
49. **"Previous session crashed" banner after a normal reload** (audio rejection). Sev 3. shots/129.
50. **The quest road is nearly impossible to find.** Objective says "past the wreck and the moored ship"; no road is drawn visibly from the Wreck until the map is dragged, and the moored ship is off-screen. About 45 minutes of blind walking. Sev 4. shots/134. Fix: a marker or arrow to the active objective, or keep its road on screen.
51. **Visited map nodes and roads are hard to read; the map recentres on every move.** Sev 3.
- Reward rares use undefined terms (SEEN shots/140): "Bind the Three: if the foe has 2 or more elements" does not say what an element on a foe is; "Blood for Blood: SACRIFICE X (max 12)" does not say from what. Severity 2. Fix: tappable keyword help on the reward screen.
- Quest relic card (Ruby Signet, SEEN shots/*reward-ruby-signet) says "Lane: Blood Price (while worn)"; "Lane" is never explained. Severity 2. Fix: say what the lane adds to rewards or shops.
- Delight: the camp scene (boy called the rocks, the master coils the bow line) is short, clear and gives a reason for the quest. SEEN shots/*camp-arrival.
- Reward header "Merciful set, 2 of 3: one card from Merciful." (SEEN log): the word "set" is not explained on the reward screen. Severity 2.
- Treasure "Take a card / Take the goods" (Pier End, SEEN log): neither option states what you get (no card name, no shilling amount) before TAKE. Severity 2.
- Shop gear (Harbour Town, SEEN log): "Bulwark Mace: DEAL +2 while GUARD holds · Special: GUARD 6" does not say what a Special is or when it fires. No comparison with the worn weapon. Severity 2.
- Weapon reward (Siphoning Blade, SEEN log, Lighthouse): says it "takes off Opening Blade" but does not show what Opening Blade does; "Your special heals 4" does not say what the special is. Severity 3. Fix: old and new side by side.
- Delight: the warden of the lighthouse (log of thirty years, "Remark the hand") is strong writing.
- Hazard cards (Tower Switchbacks, SEEN log 19:1x): card faces are about 100px wide with four overlapping lines of numbers; negative and positive values are not readable at 390x844. Staging two more cards moved the tally from 6/17 to 1/17 with no explanation. Severity 4. Fix: one large number per card for "powered" and one for "free", and a preview of the total.
- Hazard entry says "Your stats unlock nothing here" with no hint of what would. Severity 1.
- Hazard meters "BOTH REQUIRED" (River Meadow) are clear; the card numbers are still unreadable (SEEN log 19:13). The APPLY row stays tappable after dice are spent, with no hint what it then does. Severity 2.
- Walled Manor, remove a card (SEEN log 19:16): works in one tap with a confirm line "Removed Gentle Debt for 10 shillings"; but the list extends under LEAVE THE SHOP (the two hit boxes overlap at y 788) and needs a scroll nothing signals. Severity 3.
- Blacksmith die faces use MANA, BOON, MISS and "fires your weapon's special" (SEEN log): four new terms on one screen. Severity 3.
- Map (SEEN log 18:40-19:22): finding the next quest node took about 40 minutes of this run. No quest marker off screen, no list of places, no route. Zooming out leaves nodes a few pixels wide. Tapping a node that is not a neighbour gives no feedback. Severity 4. Fix: tap the quest banner to centre the target and draw the route.
- Delight: the Mirror Brooch relic card shows the swap clearly (stats and signature gained and lost, SEEN log 19:32). The weapon and Ruby Signet cards should match it. "Lane: Defender" and REFLECT are still unexplained (severity 2).
- Boss (SEEN log 19:36): the deck fills with "Barnacle : utility" cards. The card says only "utility": no text on what it does or how to remove it. Severity 3. Fix: one line on the card.
- Delight: the boss entry card and the far-bank ending scene land well (SEEN log 19:33, 19:50).
