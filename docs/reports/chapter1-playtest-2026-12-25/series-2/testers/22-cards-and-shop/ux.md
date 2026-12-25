# UX
Sev 1-4 (4 worst). SEEN = screenshot or log.
| # | screen | expected | happened | sev | shot | fix |
|---|---|---|---|---|---|---|
| 1 | /character-select | tap or hold the relic to learn what it does | nothing shows; Suppliant's Ring is named only (SEEN) | 2 | 005 | add the satchel relic popup here |
| 2 | /exploration footer | labelled icons | six icons, no labels (SEEN) | 2 | 008 | small labels |
| 3 | /character | HEART/BODY/MIND say what they change | tap and hold do nothing (SEEN) | 2 | 011 | one-line gloss per stat |
| 4 | /deck list | list shows both lines of a card | only the paid line; Siphon reads "LEECH 4" and its free HEAL 3 is hidden (SEEN) | 2 | 017, 024 | show free / paid on each row |
| 5 | /deck card face | badge and footer symbols readable | top badge is an icon plus a number (the free line) with no gloss; tapping it gives nothing (SEEN) | 2 | 019, 020 | gloss or label "no die" |
| 6 | /deck, cards | one spelling of keywords | "Deal 5 VITAE", "DEAL 5", "Deal 2", "Apply Vulnerable" mixed (SEEN) | 1 | 017, 019 | one casing |

## Delighted
- Satchel relic popup: signature, cost, MERCY explained, set progress "1 of 5 worn", what 3 pieces give (SEEN 015).
- Keyword gloss on tap inside an open card (LEECH, THORNS) (SEEN 018, 022).

## From fight 1
| # | screen | expected | happened | sev | shot | fix |
|---|---|---|---|---|---|---|
| 7 | /deck vs combat | same numbers | deck shows Blow DEAL 5 (free 2), combat shows DEAL 3 (free 1); Draw the Fever DEAL 4 vs 2; Word 25% vs 35% (stat scaled only in combat) (SEEN) | 3 | 019, 036 | deck and reward screens print scaled numbers |
| 8 | combat | dragging a card with no usable die asks before playing FREE | drag up plays FREE at once; lost Siphon's paid line (SEEN log: Siphon played, VITAE 156->158) | 3 | 050 | always show APPLY FREE, or an undo |
| 9 | reward | read a card before taking it | no enlarge, no FREE line, no keyword gloss (MERCY, DISCARD, THORNS); tap only selects, hold does nothing (SEEN) | 3 | 070, 071 | tap-to-inspect like the combat card view |
| 10 | mercy check | know what Spare and Finish pay | only "Spare" / "Finish" (SEEN) | 2 | 068 | one line under each |
| 11 | combat, enemy intent icon | tap says what it means | nothing (crossed swords, skull, warning) (SEEN) | 2 | 033, 051 | tooltip |
| 12 | combat, WARD chip | plain words | "intensity 10 · 0 turns left", "BLESSING" (SEEN) | 2 | 049 | hide engine fields |
| 13 | combat, hand | pick the card I aim at | overlapping fan: drags grabbed the neighbour several times (SEEN) | 2 | 045 | more spread / lift on touch |

- Delighted: "BARNACLE 1 if WARD holds" chip says the enemy's threat in words (SEEN 048). Card view in combat shows both lines and ANY/WILD (SEEN 036).
- Delighted: combat card view explains split corner badges ("A card's corner is its FREE play... left one first") and glosses THORNS, DISCARD (SEEN 083). Should also be on /deck and reward.
- THORNS total on screen grew past the card number (chip reads 14 at turn 6) with no gloss of the sum (SEEN 090).
| 14 | combat momentum | rules say heart, body, mind DICE chain | the wheel counts the CARD colour, grey cards count nothing (heart die on grey Word counted; mind die on grey Blow did not) (SEEN 099, 107; GUESS on cause) | 2 | 107 | say "card colour" in the modal and doc |
| 15 | combat, staged card | easy unstage | dragging down does not unstage; tapping the card does; no hint (SEEN) | 2 | 109 | ✕ on the staged card |
| 16 | reward after long flavour text | TAKE CARD visible | button below the fold; cards look like the end of the screen (SEEN 112) | 2 | 112 | pin the two buttons |
| 17 | level up | what each stat changes | only numbers and MAX VITAE delta after tapping +; no mention of damage/guard/status scaling (SEEN 132) | 3 | 132 | one line per stat |
| 18 | shop card tab | read a card before buying | art and one line only; no FREE line, no type, no rarity, no keyword gloss, tap and hold do nothing (SEEN 172-180) | 3 | 172, 180 | same inspect view as combat |
| 19 | shop card tab | know how many offers and see them side by side | one card at a time, 5 offers ("1 of 5"), drag stops, only side peek taps move it (SEEN) | 2 | 174 | list or arrows |
| 20 | shop remove | see the card and confirm | name-only list, one tap removes, no confirm, list sits under LEAVE button (SEEN 185) | 3 | 185 | card preview + confirm; "REMOVE Blow for 5?" |
| 21 | shop gear | buying gear asks to wear it | "SOLD" only; the Mace stays unworn until found in the satchel below the fold (SEEN 197) | 2 | 197 | "Wear now?" |
| 22 | anvil exit | one clear way out | "TAKE THEM AND GO" and "LET THE COALS DIE", then a summary and "PAY AND POCKET THEM" after coins already left the purse (SEEN 194, 195) | 2 | 194 | "Done" / "Undo changes" |

- Delighted: anvil explains MANA/BOON/MISS in one line (SEEN 189); upgrade screen shows DEAL 5 → 7 before paying (SEEN 190); shop purse and VITAE always on top.
| 23 | /hazard | learn without a clock, or a pause | 60 s limit on first ever puzzle, one round, no practice (SEEN 208) | 3 | 208 | no timer the first time |
| 24 | /hazard staged cards | APPLY reachable, staged counts clear | APPLY buttons sit under/against the hand cards; staged-not-applied cards show on meters partly and count 0 at CONFIRM (SEEN 209-214; 22% result) | 3 | 213 | auto-apply free line on CONFIRM |
| 25 | /hazard | meters and dice explained | "✕→◆" convert text only as icons; blank die meaning only in the header line (SEEN 208) | 2 | 208 | plain words |
- Victory flavour text repeats word for word on a second fight with the same foe (SEEN 129, 225). Severity 1.
- Delighted: rest screen states exact effect of both options ("Restores 11 VITAE") (SEEN 239).
- hazard 2: rewards and penalty identical in shape whether 0% or 22% (GUESS); no reason to try once it looks impossible (SEEN 247). Severity 2.
| 26 | combat | "drag a card onto SCRAP" hint and the momentum wheel do not overlap | the hint sits under the wheel icons, both unreadable (SEEN 269) | 2 | 269 | stack them |
| 27 | /hazard | layout stays put | dice tray jumps up about 40px when the first card is staged; die drags aimed at the old spot miss while the clock runs (SEEN 284, 287) | 3 | 287 | fix tray position |
| 28 | combat hand | drag picks the card under my finger | five/six-card fan overlaps so much that the neighbour is staged; unstage only by tapping the upper part of the staged card (SEEN 300 fight, log 12:4x) | 3 | 298 | bigger gaps, or raise the card on touch before drag |
| 29 | combat, Barnacle | no APPLY on a curse | APPLY with HEART DIE offered again (SEEN) | 2 | - | hide |
| 30 | map | tap on a far or blocked node says why | nothing happens at all; finding the sea cave took about 15 minutes of blind tapping (SEEN log 12:37-12:52, shot 339) | 4 | 339 | tap any node: name + "no road from here"; mark quest node or route on the map |
| 31 | map | pan and recentre behave predictably | at max zoom-out the map is mostly fog; node taps open nothing (SEEN 338) | 2 | 338 | - |
| 33 | cache | what "the goods" may hold before choosing | only flavour "Empty the jar" (SEEN 352) | 2 | 352 | "potions, shillings, maybe gear" |
| 34 | satchel armor | Mail text "Red die: 1 hit becomes special" understandable | unclear wording (SEEN 354) | 2 | 354 | "Red die: a miss face becomes BOON" or what it does |
| 37 | satchel | "choose a slot" filter closes by itself or is obvious | after opening the satchel a FITTING SLOT filter (RELIC II) was already active and hid the new weapon (SEEN 381, 382) | 2 | 382 | open with ALL |
| 39 | /hazard | sixth staged card stays inside the play area | it wraps below the area, over the hand; cannot receive a die or be APPLIed (SEEN hazard6) | 3 | - | shrink cards |
| 42 | elite reward | UPGRADE INSTEAD visible | below the fold, under TAKE CARD; easy to miss (SEEN) | 3 | - | put it beside the cards |
| 43 | combat | a readable reason when a card will not go up | red text flashes behind the wheel and dice (SEEN) | 3 | - | fixed message line |
- #44 (sev 2, SEEN) Victory reward: TAKE CARD / TAKE NOTHING sit below the fold at 390x844; needs a scroll. Holding a reward card selects it instead of showing detail. Fix: pin buttons, add hold-to-inspect. shots/*reward*
- #45 (sev 2, SEEN) Reward "Remission: WAIVE, CONVICTION 2. EXILE": WAIVE has no visible explanation on the reward screen. Fix: tap keyword for definition.
- #46 (sev 2, SEEN) A card dragged to the middle with no die sometimes waits (APPLY FREE) and sometimes resolves at once (Draw the Fever+, Searing Mend, T1-T2 vs Bilge-Stalker). Unpredictable. shots/*rise*
- #47 (sev 3, SEEN) Hazard cards: staging then APPLY without a die locks the card at the FREE value with no warning; a die can no longer be added. Scramble +6 lost this way; fell short 14/17. Fix: keep APPLY·FREE distinct, allow adding a die until CONFIRM. shots/*switch*
- #48 (sev 2, SEEN) Watchtower "Take a card / Read the last page": card (Remission) is granted unseen, no choice and no decline. shots/*tower-card*
- #49 (sev 3, SEEN) Keep road: the drawn line runs from the windmill hub under the node just west of it. From that west node every road node says "This path is sealed"; only from the hub does it open. Cost ~10 min and reads as a locked quest. Fix: route the line around the node.
- #50 (sev 2, SEEN) Upgrade carousel: unlabeled round icons, one tap per card to find a name; icons wrap with no end mark. shots/*upg*
- #51 (sev 3, SEEN) Conviction powers (dove, gem) are unlabeled; one tap spends Conviction at once; hold shows nothing. Fix: tap opens description with USE button. shots/*conviction*
- #52 (sev 2, SEEN) Staging: overlapping fanned cards mean a drag grabs the neighbour (Gorge, Remission, Rose Wrap, Ward grabbed by mistake); a staged card cannot be dragged back reliably.
- delight: gear reward screen states what comes off and where it goes (SEEN, shots/*wreck*).
| # | screen | expected | happened | sev | shot | fix |
|---|---|---|---|---|---|---|
| 53 | after the last turn-in | a "Chapter 1 complete" moment | back on the map with a walk hint; the ending only starts after walking to The Far Bank (SEEN) | 3 | - | play the ending from the turn-in |
| 54 | boss fight | junk cards stay a nuisance | hand filled with Barnacles; several turns had no real choice (SEEN) | 3 | - | cap Barnacles in hand |
- Delighted: chapter-end cutscene pays off the lamp story (SEEN).
