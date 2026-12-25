# Chapter 1 playtest: comments by screen

Sources: `ux.md`, `bugs.md`, `tuning.md` and `verdict.md` of the 24 folders under `testers/`. Numbers in brackets are tester numbers (the folder prefix). Testers played the web build at 390x844, except 19 (360x740). "Guess", "once" and "withdrawn" are the testers' own qualifiers.

Screens: [Title](#title) · [Saves and reload](#saves-and-reload) · [Character select](#character-select) · [Cutscene](#cutscene-and-story-text) · [Map](#map) · [Encounter preview](#encounter-preview) · [Fight](#fight) · [Card detail](#card-detail) · [Spare or finish](#spare-or-finish) · [Reward](#reward-and-fight-summary) · [Level up](#level-up) · [Character sheet](#character-sheet-and-tab-bar) · [Deck](#deck) · [Satchel](#satchel-and-inventory) · [Book of Deeds](#book-of-deeds) · [Quest](#quest-cards-and-turn-in) · [Village, inn](#village-and-inn) · [Shop](#shop) · [Forge](#forge) · [Hazard](#hazard) · [Camp](#camp-rest) · [Cache](#cache-and-treasure) · [Relic and gear drop](#relic-and-gear-drop) · [Death](#death) · [Settings](#settings) · [Help and glossary](#help-popups-and-glossary) · [Crash report](#crash-banner-and-report) · [Dead screens](#dead-screens) · [Whole game](#whole-game)

## Title

| First screen | At 360x740 |
|---|---|
| ![Title](testers/01-defender-a/shots/001-title-first-look.webp) | ![Title, small phone](testers/19-small-phone/shots/001-title-start.webp) |

Praise
- Title and art are strong (22).

Comments
- "Load Game" greyed out is shown only by dim colour (20). The same greying with no save is listed as a delight (24).
- The opening line "Your road begins on the coast, at a windmill above the breakwater, where a woman waits in the door." is quoted in text notes without complaint (18).
- A sideways swipe on the title left a white page (browser back); forward restored it (24, once; guess: web artifact).

## Saves and reload

| Load game | Load game |
|---|---|
| ![Load game](testers/03-blood-price-a/shots/162-title-load-game.webp) | ![Load game from menu](testers/18-reads-everything/shots/140-menu-load-game.webp) |

Praise
- Reload left the save intact after a softlocked fight (05), and after the crash-report dead end (03).
- "The fight begins again" tells you what a reload does (23).
- A card bought in the shop and a card removal both survive reload (23). Nothing was ever doubled (23).

Comments
- A claimed hazard was offered again after the app process was killed, and was played twice (03, once of one kill; guess: save not flushed).
- Reload mid-fight restarts the whole fight, both sides full: a free retry (23, 24). The new hand can differ, so an opening can be re-rolled (23, 24).
- Reload on the victory screen loses the card reward; XP and shillings are kept (23). Back then Forward there also loses it (23).
- Close and reopen on the victory screen rolls the whole win back (23).
- Reload on Spare / Finish throws the won fight away (23).
- Back on the encounter screen or during a fight leaves the fight, a free exit or retry (23).
- SKIP on an arrival cutscene drops the fight; it was offered again on a later visit (23).
- Back then Forward mid-hazard restarts it with a full timer (23).
- Reload right after "Worked sharper" at the smith rolls back the upgrade and the money, with no loss (23).
- "Interrupting the game is not safe" (23).
- After reopening, character select appeared and its close button did nothing; reopen plus Continue recovered (08, once).

## Character select

| Who walks | Who walks |
|---|---|
| ![Character select](testers/01-defender-a/shots/003-charselect-the-chosen.webp) | ![Character select](testers/16-skips-text/shots/002-charselect-first.webp) |

Comments
- The relic (Suppliant's Ring) cannot be inspected by tap or hold, and its effect is not shown before confirm (02, 15, 20).
- HEART, BODY and MIND have no explanation (15).
- "Fumbling Squire trying to hold the line" lacks a full stop, its comic tone clashes with the psalm and intro, and the same hero is called "The Chosen" (18).
- Browser Back after the crash report lands here over a running game; its X does nothing (03, 10, 14, 18). A mis-tap on Confirm there could overwrite the run (11, 18; guess).
- A map pan to the right went browser-back to this screen; forward restored the run (11, once; guess: swipe-back gesture).

## Cutscene and story text

| Intro | Arrival |
|---|---|
| ![Intro](testers/01-defender-a/shots/004-cutscene-intro-1.webp) | ![Bridge arrival](testers/01-defender-a/shots/109-cutscene-bridge.webp) |

Praise
- Art, prose and narrator voice (01, 02, 07, 09, 11, 12, 13, 17, 21, 24). "Cutscenes are short, one line per panel, and the art sets the place" (06). Large story text is good (20).
- Lines singled out: the gallows "walking in file toward a fire" text, the Quay text about the mender, the lighthouse log ("best writing in the chapter"), the manor writing about the candle and the smith, "I cannot be bought. I have been bought already and the man was prompt.", "No one. So it is you.", the Cliff Crossroads voice, the Back Lanes text (18).
- Place narration, foe death lines and per-place pictures (08, 23).

Comments
- "Ann Greave says, You are going down. Am I wrong. I am not." has no quote marks or question mark; two reads to see who speaks (18).
- "thirty one" should be hyphenated; "those yet upon the heath" reads oddly; "Between the grey fields lie the old who walked out" is hard to parse (18).
- "Holds the road to Lighthouse" looks truncated or broken (18).
- The "I" narrator voice appears only in the Cliff cutscene (18).
- The Field cutscene and Upper Town cutscene set up people, then the foe is a Coralback crab (18).
- A sideways swipe on the first cutscene dropped the other panels (24, once; guess: web artifact).
- Reload during a cutscene gives a dead screen (23; see [Dead screens](#dead-screens)).
- A tap meant for the last narration card landed on REST at the camp, which acts at once (09, 23).
- After the lighthouse cutscene no quest was added (11; guess: SKIP or a last tap dismissed the offer).
- A key lead ("drowned rowed to the sea door of the keep") appears once in a skippable cutscene and is not recorded (21).

## Map

| Start | Node preview | Zoomed out |
|---|---|---|
| ![Map start](testers/01-defender-a/shots/005-map-start.webp) | ![Preview](testers/15-new-to-deckbuilders/shots/014-map-preview-gallows.webp) | ![Zoomed out](testers/13-saver/shots/012-map-zoomed-out.webp) |

Praise
- Tapping a node previews name, description and BACK / TRAVEL HERE before moving (03, 06, 15, 18, 21, 24). Road previews liked (15).
- Long-press on a node explains it in plain words, including whether it commits to combat (05, 11).
- Map art and place pictures (05, 08, 14, 21, 24). Zoomed-out view shows the whole road network (12) and reads as terrain (21).
- A sealed road explains itself: "Held by: The Saint Beneath" (19).

Finding the way
- No marker, direction or route for the quest target (01, 02, 03, 04, 07, 08, 10, 11, 14, 15, 16, 17, 21, 22). "Climb to the dark tower" has no marker (04, 10, 22).
- No road found to the keep or boss; nothing says where the key is (01, 03, 09, 12, 14, 15, 16, 18, 21).
- Keep-path nodes are drawn but give no panel or reason (01, 03, 19, 21). Dark or black roads did not answer taps (03, 13; 13 unverified).
- Errand banner does not change after the Wreck is cleared (01, 12, 18, 21).
- This was the named quit point or run-ender (01, 02, 03, 07, 08, 10, 12, 14, 15, 16, 17, 18, 19, 21, 22).

Taps and movement
- Tapping a non-adjacent, locked or far node does nothing and says nothing (02, 05, 07, 08, 09, 10, 11, 12, 14, 16, 18, 19, 21, 22, 23). One tester took it for a freeze (23); another logged and then withdrew it as a bug (10).
- "This path is sealed. I will not say for how long." gives no hint what opens it (14).
- A visited or cleared neighbour moves you at once on one tap, with no preview (01, 03, 04, 07, 10, 14, 16, 20, 21, 22, 23). Some taps preview, some travel, some say "walked already", some do nothing (15).
- Travel is one hop at a time; walking back costs many taps, with no fast travel (01, 03, 08, 09, 11, 12, 13, 19, 21).
- Which nodes are reachable is unmarked (01, 19). 20 or more dead taps to find roads (01).
- The line from Gallows Crossroads to the West Cliff Road passes under the windmill and looks connected (12).
- Where BACK was, a quest card now sits; a stray tap opens the journal (21).

Reading the map
- Node icons have no legend; type only shows on tap or long-press, which is never taught (11, 15, 18, 20, 21). Long-press was found by accident (08).
- Nodes are 28 px targets (04, 19, 20); icons about 16 px, told apart by ring colour and tiny glyph (20).
- "drag . pinch" hint and VITAE figure are tiny (20). No zoom in the web build, so the map cannot be read as a whole (01).
- Visited, unvisited, cleared and locked nodes look nearly alike (09, 15, 23).
- A gold marker means quest at one node and treasure at another (21).
- Fully zoomed out, icons pile on each other (19); it is mostly fog and icons are unreadable (22).
- Map text and quest line are cut off ("Ann Greave's brot...") (18, 19, 21, 24). The intro text panel covers a quarter to 40% of the map until tapped or travel (19, 21).
- "The jar holds 2 souls" under the map is never explained (18).
- The bottom errand bar opens the book, not the map (02, 22).
- Health on the map is below the end-of-fight figure with no explanation (14, once; 21).
- The beaten Lighthouse Path elite is back on the way up with no map sign (20).
- "BATTLE" nodes started no fight and nothing said why (24; guess: chance-based).
- Avatar faded and neighbour taps stopped until reload (10, once; later judged probably not a bug).
- After taking the River Bridge quest and leaving, the quest card came back over map taps (06, once).

## Encounter preview

| Quay-Crab | Net-Mender |
|---|---|
| ![Quay-Crab](testers/01-defender-a/shots/012-encounter-quay-crab.webp) | ![Net-Mender](testers/07-elementalist-a/shots/041-fight3-intro.webp) |

Comments
- "LEVEL 3 81 VITAE" is tiny grey and WITHDRAW looks disabled, dim brown on brown (20).
- Browser or system Back here dodges the fight (23).
- Double tap WITHDRAW taps through to the tab bar and opened Inventory (24, once).
- Double tap ENTER COMBAT opens the fight with a card inspector already open (24, once).
- The Wrecker's "End your turn with GUARD up" gives no word on what happens otherwise (03).
- The Glass-Boy is drawn as an old woman in a red hood while the text says "He" (18).
- Quay-Crab at South Fork showed the Gallows Crossroads victory text (18, 2 of 2). Field Road and Harbour Steps flavour does not match the crab foe (22).

## Fight

| Start | Turn | Banked dice, two rows |
|---|---|---|
| ![Fight start](testers/13-saver/shots/017-fight1-start.webp) | ![Turn with no matching die](testers/01-defender-a/shots/019-fight1-turn1-after-plays.webp) | ![APPLY hidden](testers/01-defender-a/shots/073-fight3-apply-hidden.webp) |

Praise
- Stage, then die, then APPLY is clear and undoable (03, 18). "drag a die onto your card" plus an APPLY label naming the die; drag down cancels (22, 24).
- Wrong-die message says exactly which die is needed (03, 14, 22).
- Free plays mean a bad roll is never a dead turn (16, 17). Free line versus die line is a good choice (07).
- WARD bypassed by Vulnerable and LEECH is a real decision each turn (17). Spiked Shell and Riposte make a clear blocking plan; Thorns form a clear engine (02).
- MERCY burst is strong, distinct and fun (01, 05, 06, 09, 10, 11). Momentum surge felt great and the ghost die is easy to spot (15, 18).
- Barnacle can be free-played to soak Tangle (18).
- The Wrecker's Bait forced a real choice (01, 02, 09). The Glass-Boy's hidden intents and "tangled" made a fight that needed planning (07).
- Painted foe art (04).

Hand
- Cards overlap; a drag or tap picks or stages a neighbour (01, 02, 03, 05, 06, 08, 09, 12, 13, 15, 16, 17, 18, 19, 20, 21, 22, 24).
- Names and rules text are unreadable in the fan (19, 20).
- Rose Wrap (self-damage) entered play by accident (02, 05, 08, 13, 16, 20). It also did so from a drag on empty area near it (13; guess: hit box larger than the card).
- The hand re-flows after every play (07, 16).

Staging, playing, undoing
- With no matching die a drag plays the card at once, with no confirm; with a die it stages (01, 04, 05, 07, 08, 09, 12, 13, 15, 16, 17, 19, 20, 23, 24).
- A card played free although a die was live, losing the die effect (05, 12, 19, 20). The last card in hand plays free the moment it is dragged up (20).
- How to unstage is not told or is hard to find: tap, a tiny corner circle or hexagon, or dragging far down (01, 02, 03, 08, 12, 16, 20).
- Two or more cards can sit staged, covering the foe or leaving it unclear which applies (01, 04, 09, 19, 22, 24). They cover the foe's VITAE bar (09, 14, 24).
- A die dragged onto a card does nothing or misses, with no feedback (01, 04, 24). A die dims but the button stays APPLY FREE and the free version runs (07, 24).
- APPLY HEART DIE may spend the die without playing the card (07, once; guess).
- APPLY moves up and down between states (01, 04, 20, 22, 24). It is drawn behind foe art or hint lines and cannot be seen (02, 04, 20).
- A tap aimed at APPLY opens the MOMENTUM help (01, 02, 04, 20, 22).
- One card is two drags and a tap, about 20-30 actions a turn (10); long turns of dragging die by die (09).
- The drag, die, APPLY sequence is not explained by "drag a card up to play it" (15, 19).
- After a surge or in one banked-dice turn, short drags did nothing (11, 16, 22).

Dice
- Die colours and names are never stated on the dice; learned by trial or from the APPLY button (01, 05, 07, 08, 11, 14, 17, 18, 20, 22).
- Which die a card needs shows only by a tiny coloured square or cube (07, 17, 20).
- Blank dice are only dimmed and never explained; dead and live dice are hard to tell apart (01, 07, 14, 16, 17, 22).
- Whole turns with no usable die (02, 08, 09, 12, 15, 16, 19, 22, 23).
- Die faces (MANA / BOON / MISS) are first explained at the blacksmith (07, 09, 15, 17, 18, 22).
- Banked dice wrap to two rows, covering the momentum wheel and foe (08, 09, 15, 20, 24). Dice and the drop zone move, and drags that worked stop working without a hint (02, 03, 04, 07, 09, 10, 14, 19, 20, 21, 22, 24). The right die is cut at the screen edge (20).
- Honed or ghost dice gave six on screen, a resource glut (09).

Foe intent and foe text
- The intent icon has no number or text; tap and hold show nothing (01, 02, 03, 04, 06, 08, 09, 11, 12, 15, 17, 18, 20, 21, 22).
- "BARNACLE 1 if WARD holds" is hard to parse; WARD is confused with the Ward card (01, 12, 13, 15, 18, 21). It runs under the intent icon (19, 20).
- The elite's anchor and "?" intent are unexplained (06, 12).
- A foe healing or LEECH vanishing between turns has no message (13, 22).

Momentum
- "MOMENTUM BROKEN" with no reason (05, 06, 11, 14, 15, 22).
- Not said whether die colour or card colour moves the wheel, and cards show no stance colour (01, 03, 05, 06, 11, 13, 14, 22, 24). Grey cards never light it (13).
- HEART, BODY, MIND are named but not tied to colours (15).
- The momentum help opens by itself again and again (09).
- The surge die never appeared (23; guess).

SCRAP, Barnacle and junk
- "drag a card onto SCRAP for Conviction" with no SCRAP target visible (02, 04, 05, 06, 07, 08, 13, 15, 17, 19, 20, 21).
- Barnacles fill the hand, crowding or locking it (04, 05, 06, 09, 12, 13, 14, 15, 19, 22, 23, 24). One softlock at 90/170 VITAE (05); VITAE fell 142 to 98 before the rule was found (13); the boss was lost (04).
- APPLY on a Barnacle does nothing (04, 05, 06, 08, 16).
- The only explanation, spending a body die to knock it off, is in the combat LOG (13).
- Studded Guard and Briar Surge refuse for lack of cards to discard, with Barnacles in hand or no on-card hint (07, 19).
- Unplayed cards with no effect stayed in hand for rounds (06).

Signature (dove) button
- One tap spends 4 Conviction and heals the foe, with no name, preview or confirm (02, 04, 10, 12, 13, 14, 15, 17, 19, 20, 21).
- The "4" read as Conviction owned rather than cost (06).
- MERCY healing first then bursting, and "the clock", are not understood (08, 15, 18, 19).
- The button did nothing with 8 Conviction for one turn, with no message (24; guess).
- The Open Hand button explains itself and states the need (24, praise).

Statuses and limits
- "Tangled" appears only after a card is picked up or staged; small or cut-off red text; the icon gives no hint (02, 03, 06, 10, 14, 16, 20, 21). It blocks play and the way back is an unlabelled icon (12).
- Play limits ("2 of 2 plays left", "CAN'T PLAY") are small and appear with no explanation of cause (01, 02, 04, 11, 18, 19, 24).
- "intensity 10 . 0 turns left" reads as contradictory or developer talk (18, 20, 22).
- Status chips are 34x34 with about 9 px numbers (20).
- Thorn Lash and Cracking Swing discard with no choice (09, 11).
- END is sometimes swallowed during an animation and needs a second tap (14, 24).
- Blood for Blood: X starts at 1, buttons are tiny, and it once fired at X=1 (03, 17). Damage was less than the text three times (17; guess). The X picker is also named as the best thing (04).
- Wreck-Salvor's Harness says hand 6 but 5 were dealt (17, once).
- Fight summary play counts do not match plays (07).

Difficulty and pace
- Too easy, VITAE barely moves, including elites (01, 02, 03, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24).
- Harder or real pressure: The Wrecker elite (01, 03); Half-Taken medium (04); the Saint Beneath boss hard or unfair, 18 rounds, first loss (04); one Coralback defeat from Barnacles (13).
- Long and boring once the outcome is clear: LEECH or Thorns win while END is pressed (07, 09, 10, 13, 14, 16, 24).
- Long fights with little risk (01, 02, 06, 09, 11, 15, 17, 18, 20, 21, 23).
- The same foes repeat (02, 09, 10, 11, 12, 15, 16, 19, 20, 21, 22).
- Strongest or overtuned combinations: Thorns (03, 24); LEECH (13, 14); Vulnerable stacking with MERCY burst, elites dead in 2-3 turns (17); Rose Wrap scaling without limit (22); Guard with Shield Bash (20); attack upgrades outrunning foe VITAE (12).
- Thorns and Reflect matter only when the foe strikes (01). Playing every card free has almost no downside (19: guess; 05).
- Healing outpaces costs, so "missing VITAE" payoffs never switch on (04). Potions never used (07, 10, 18).

## Card detail

| Blow inspect | Barnacle card |
|---|---|
| ![Card inspect](testers/03-blood-price-a/shots/025-fight1-blow-inspect.webp) | ![Barnacle](testers/05-merciful-a/shots/035-fight3-barnacle-card.webp) |

Praise
- Shows no-die and with-die lines side by side (02, 04, 05, 07). Card zoom is big and helpful (20, 15).
- Keyword tooltips are short and plain (04, 15, 17). Thornwall explains its corner hexagons (03).

Comments
- Barnacle reads "utility", "no effect", "This effect - minor for now.": placeholder text (02, 03, 05, 06, 08, 09, 13, 14, 15, 18, 20, 21, 22, 24).
- Corner badges and icons have no legend (03, 15, 22). Free value versus die value is not stated (10, 03).
- "+DIE . ANY/WILD" wraps mid-word (18, 19, 20, 22).
- "Deal 1" and "DEAL 3" styles are mixed on one card (18).
- Keyword boxes clip mid-sentence or cover the card top (02, 22).
- LEECH glossary is hard to parse (18, 22). The Open Hand text repeats itself and is unclear (18).
- The close X sits over END; a second tap ends the turn (01, 04, 19).
- Draw the Fever art is bright anime while the rest is dark engraving (18).

## Spare or finish

| Prompt | Prompt |
|---|---|
| ![Spare or finish](testers/01-defender-a/shots/025-fight1-spare-or-finish.webp) | ![Spare or finish](testers/18-reads-everything/shots/077-fight6-spare-choice.webp) |

Praise
- A strong moment and good writing (01, 06, 11, 16, 18, 19, 23, 24). "Best moment so far" (18). Large, worded, high contrast, not colour alone (20).
- "Mercy pays: Blow becomes Blow+" (13).

Comments
- Neither button says what it pays or costs (06, 07, 13, 14, 15, 17, 22).
- Sparing gives no card offer and this is not said (06, 17, 18).
- Sparing replaced an upgraded card (Vigil+) without saying so beforehand (05).

## Reward and fight summary

| Card reward | Spared summary | Level-up reward |
|---|---|---|
| ![Reward](testers/08-elementalist-b/shots/022-reward-fight1.webp) | ![Spared](testers/01-defender-a/shots/026-fight1-spared-summary.webp) | ![Level up reward](testers/08-elementalist-b/shots/041-reward-fight4-levelup.webp) |

Praise
- Damage-by-card table and "Best card" (12, 13, 14, 15, 16, 18, 22).
- Victory epitaph and lines (09, 10, 14, 18). Foe epitaph, XP bar, greyed TAKE CARD until one is picked (24).
- Holding a reward shows both values (15, 22).

Comments
- "Merciful set, 1 of 5: one card from Merciful" does not mark which card, is circular, or does not match the offers (05, 06, 18, 22).
- Only "Merciful set" offered; no way to seek another family; no Elementalist card in the whole run; a "Blood Price set" showed Mercy cards (03, 04, 07, 08).
- "Merciful set" offers only self-harm cards (18).
- Developer text "trial card, ... sub-lane" on card detail (02, 07, 08, 09, 11, 14, 20, 22, 24).
- Keywords (MERCY, SACRIFICE, EXILE, TETHER, WAIVE) have no help or only partial help here (01, 15).
- Card faces tiny and unreadable until long-press (19, 20). A tap only ticks; a second tap or hold opens detail, and nothing says so (07, 20, 22).
- TAKE CARD falls below the fold, mostly after a level up (01, 03, 19, 23).
- Double tap on CHOOSE THIS taps through and selects the card behind (23, once).
- The best-card table shows only on the Mercy screen; "Word 0 dmg . 5 plays" (18).
- Net-Mender victory text repeats word for word (18).
- Beating The Half-Taken gave no XP (10; guess: may be intended).

## Level up

| Ledger as it opens | After scrolling |
|---|---|
| ![Ascend](testers/20-readability/shots/099-ascend-screen.webp) | ![Scrolled, COMMIT](testers/03-blood-price-a/shots/067-levelup-scrolled.webp) |

Comments
- COMMIT sits below the fold with no scroll cue (01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 15, 17, 18, 19, 20, 21, 22, 23, 24).
- Nothing says what HEART, BODY or MIND do; only MAX VITAE changes (01, 02, 04, 05, 06, 07, 08, 09, 10, 11, 13, 15, 17, 18, 19, 20, 21, 22).
- Points looked spent but were not saved; a level or more was played without them (02, 06, 09, 10, 17, 21, 23). Four levels of stats lost (10).
- Taken for a dead or broken button (01, 13).
- COMMIT needs a long press, a tap does nothing and nothing says so (06).
- Only a drag starting in the upper panel scrolls (10, 18).
- A banked point or level up is easy to miss: only a small badge or a band on the character page (06, 13, 21).
- "reset" and "from 7" captions are tiny (20).
- Praise: "the page turned itself." is nice (18).

## Character sheet and tab bar

| Character sheet | Character sheet |
|---|---|
| ![Sheet](testers/01-defender-a/shots/006-character-sheet.webp) | ![Sheet](testers/04-blood-price-b/shots/006-character-sheet.webp) |

Comments
- "1 point unspent" is only a band on this page (06).
- Bottom tab icons have no labels (15, 20, 21).
- No tutorial or help in the menus (15).

## Deck

| Deck list | Card expanded |
|---|---|
| ![Deck](testers/01-defender-a/shots/009-deck-start.webp) | ![Detail](testers/22-cards-and-shop/shots/014-deck-card-detail.webp) |

Praise
- Groups by type with counts; one tap expands both die versions side by side (22).

Comments
- Numbers differ from combat: Blow "Deal 5" against 3, Draw the Fever and Word likewise (02, 03, 09, 11, 14, 18, 22, 24).
- The list shows only the with-die version (22).
- A reward or new card's number differs in the deck list (05, 11, 17).
- List text truncates ("THORNS ...") (19, 20).
- The bottom row or opened detail sits under the nav bar (19, 22).
- Card type is shown by a thin coloured side bar only (20).
- Keyword link tap area is 52x21 (20).
- Long-press opens nothing until release; tap expands (04).
- Nothing says which family a card belongs to (06, 03).

## Satchel and inventory

| Starting gear | Small phone, weapon slot |
|---|---|
| ![Inventory](testers/01-defender-a/shots/008-inventory-start-gear.webp) | ![Weapon list](testers/19-small-phone/shots/101-sheet-weapon-list.webp) |

Praise
- The potion dialog shows "VITAE 41 -> 116 (+75)" before drinking (01).

Comments
- At 360x740 the gear list is squeezed to a sliver and bought gear cannot be equipped at default text size (19).
- Phials and the USE / DISCARD buttons open below the fold or under the nav bar; a tap there opened the map (03, 04, 09, 22).
- Gear text is truncated; slot labels overlap the frame; gear grid starts at the bottom edge with no cue (19). Potion name truncated (22).
- Tapping an item opens "Unequip?"; there is no read-only inspect (22).
- Item terms are not explained ("+2 Conviction", "Gold die", "First DEAL") (22).
- Potion text "Restores a little VITAE" gives no number (22).
- Only here is there a "Merciful" pip row, and the Siphoning Blade did not move it (06). The pips are unexplained (18).
- Stray card text stays in the page under the nav bar, text only (03).

## Book of Deeds

| Errands | Chronicle |
|---|---|
| ![Deeds, empty](testers/01-defender-a/shots/007-memoir-empty.webp) | ![Chronicle](testers/13-saver/shots/266-memoir-errands.webp) |

Praise
- Errand, story and felled log in one place (21).

Comments
- Quests heard (The Saint Beneath, The Paid Key, the Keep Gate) are not listed (01, 03, 07, 11, 15, 16, 17, 18, 19, 21, 22, 23).
- The errand text never updates or ticks after the Wreck; no next step or place (01, 12, 18, 21). Clues such as the buckle are not recorded (21).
- Every kill reads "a foe falls." (02, 18).
- The chronicle grows above ERRANDS and pushes the current errand below the fold (24).
- Tooltips show developer text, "progress lives in player.quests" (19, 20).
- The active objective is drawn struck through with a tick (20).

## Quest cards and turn-in

| The Saint Beneath | The Paid Key | Turn-in |
|---|---|---|
| ![Saint Beneath](testers/01-defender-a/shots/120-quest-saint-beneath.webp) | ![Paid Key](testers/02-defender-b/shots/122-quest-lighthouse-paid-key.webp) | ![Turn in](testers/22-cards-and-shop/shots/166-camp-turnin.webp) |

Comments
- Only LEAVE, no accept and no reason; unclear whether the quest was taken (03, 11, 18, 21, 22).
- "Bring: The Paid Key" gives no place or hint (02, 15, 17, 18, 21, 24).
- "You have no key" or "Not while he sits in that house" without saying where to go (03, 09, 12, 14, 15, 16).
- Reload on the Saint Beneath card loses the quest for the run (23; guess that tapping LEAVE would record it).
- The turn-in gave a second Siphoning Blade identical to the worn one (04, once).
- The bridge dialogue has no quotation marks (18). Quest art crops the figure's head (18).
- Four progress dots with one lit, but no swipe; meaning unclear (19).

## Village and inn

| Village | Inn |
|---|---|
| ![Village](testers/01-defender-a/shots/051-village-walled-manor.webp) | ![Inn](testers/14-spender/shots/101-inn-rest.webp) |

Praise
- Inn, shop and forge in one screen (14). Shopkeeper, smith and innkeeper voices are distinct and funny (07, 18).
- Greyed Rest with "your VITAE is already full" is clear (13).

Comments
- At 360x740 the BLACKSMITH button is hidden under TAKE THE ROAD; missed for two hours (19).
- Rest price shows only inside Rest (01).
- Rest repeats after stepping one node away and back (13).
- Inn rest does not clear the hazard scar (14, 18).
- 6 shillings for 16 VITAE is weak value (22).
- Browser back drops to the map and the town node will not reopen (01). After a back from the forge the town buttons did not respond (14).
- Reload here gives a dead screen (14, 23).

## Shop

| Cards | Remove a card |
|---|---|
| ![Shop](testers/08-elementalist-b/shots/056-shop-cards1.webp) | ![Remove list](testers/03-blood-price-a/shots/095-shop-remove.webp) |

Praise
- Price, next removal cost and VITAE shown up front (03, 19, 22). "Bought ..." and "SOLD" states (22). Card carousel reads well at 360 wide (19).

Comments
- The carousel swipe fails or behaves unpredictably; only tapping the side card works (01, 02, 03, 05, 12, 18, 19 gear only, 22).
- One card readable at a time; arrows cut off (03, 15, 17).
- Shop cards cannot be opened for detail before buying (22).
- No family tag on cards or gear (05, 06).
- No comparison with worn gear; "Special" terms, SACRIFICE and similar unexplained (15, 22). Harness text does not say lose or gain VITAE (11).
- A bought weapon or armor is not equipped and nothing says so (01, 11, 18, 22).
- The remove list sits under LEAVE THE SHOP (03, 07, 12, 19). The list is about 3 rows or 35 px rows (19, 20).
- Removal is one tap with no confirm; a wrong card was removed (03, 20, 22).
- Removing at the 10-card floor shows an internal id, "df-e-09c" (08).
- Card stock identical on the second visit (22; guess: intended).

## Forge

| Anvil | Upgrade picker |
|---|---|
| ![Anvil](testers/15-new-to-deckbuilders/shots/084-blacksmith-anvil.webp) | ![Upgrade](testers/22-cards-and-shop/shots/123-blacksmith-upgrade-bash.webp) |

Praise
- Die faces read at a glance; "the clearest screen in the game" (05, 13, 14, 15, 20, 22). HONE is disabled with a reason (09, 15).
- Before and after numbers on upgrades (05, 12, 14, 16, 22). Upgrades well liked (09, 11).

Comments
- "LET THE COALS DIE" discards or refunds all work with no warning; it is not clear which exit keeps work (07, 09, 18, 20).
- Browser Back silently discards the purchases (14, 16). 14 reported it as refunded money; 16 corrected it to an unpaid cart.
- TAKE THEM AND GO is off screen or below the fold (03, 07, 16).
- Payment happens only at the final step, after "Good" popups; repeated confirms read as a second charge (14, 16, 22).
- Picker icons have no names; each must be tapped (02, 03, 18, 20).
- HOLD needs a long press and nothing says so (06, 11, 14). Hold commits with no confirm or undo; wrong card upgraded (18).
- Weight of Grace+ showed no changed number; Offer of Peace could not be picked, with no reason (17).
- Numbers differ from combat (20). Word upgrade 25% to 26% reads as too small (08, 20, 24).
- Which die tab is which needs noticing; die grid small (12, 13).

## Hazard

| Intro | Board | Fell short | Cleared |
|---|---|---|---|
| ![Intro](testers/01-defender-a/shots/041-hazard-river-meadow-intro.webp) | ![Board](testers/03-blood-price-a/shots/185-hazard4-board.webp) | ![Fell short](testers/01-defender-a/shots/042-hazard-river-meadow-result.webp) | ![Cleared](testers/14-spender/shots/089-hazard-wreck-cleared.webp) |

Praise
- The rules card is clear and fits (19). Tense and clear once the bar moves (06, 16). Live "n / 27" bar (22).
- Fair and fun once learned (07, 09). A real puzzle with a clear CLEARED screen (14, 20). The converted-die combo to hit 13 exactly (23). Read the Wind turning a blank into a wild die is satisfying (02). Rewards are clear (22). Text and art (14). "SCARRED" wording is clear (18). The "66% OF THE GOAL" result is clear (20).

Timer and teaching
- A 60-75 s timer starts at once on a new mode never taught, with no practice (01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24). A slow or careful player cannot pass (09, 14).
- Card detail or popup covers the board while the clock runs (05, 11, 15).
- No way to withdraw once opened (21).

Cards, dice, controls
- Card text is tiny, fanned, overlapping or truncated (02, 05, 06, 09, 19, 22, 24). Drags pick the neighbour (13, 15, 24).
- The two numbers per line have no labels (02, 10, 11, 14, 15, 16, 21, 22).
- Which die fits which card is unclear; colour only (02, 03, 10, 15, 18, 20, 23).
- A refused die snaps back with no message (02, 04, 08, 13, 17, 21, 24).
- APPLY is unexplained, small or appears to do nothing (01, 02, 04, 06, 07, 08, 09, 10, 11, 12, 15, 17, 18, 21, 24). A tap on APPLY with no die locks or removes the card (06, 12).
- The fanned hand, CONFIRM or other cards cover APPLY buttons, or CONFIRM covers a card (11, 18, 19, 20, 23, 24).
- Staged or locked cards cannot be taken back, including negative ones (01, 02, 08, 14, 16, 17, 21). Some could by tap or slow drag (16, 17, 22).
- Negative cards look like normal cards and lower the total without warning (01, 09, 15, 24). "DEBT" unexplained (13).
- The play-area limit is not stated; extra cards cannot be staged (08, 18, 21, 24). A sixth card drops below the grid (19).
- A short drag opens detail; only drops inside the lower box stage (11).
- CONVERT (Read the Wind) visibly did nothing or is unclear (04, 05, 14, 16, 22).
- Wayfarer's Tithe DRAW 2 drew nothing (06). A locked card did not raise the total (07; guess).
- Dice can be dragged only exactly; misses partly own aim (13, 19).
- A tap near CONFIRM ended the round early (19; guess).
- Flavour text overlaps the timer band (15, 19). "Your stats unlock nothing here" reads as an error or debug text (13, 18).

Result and stakes
- "0% OF THE GOAL" with the Force bar part filled; which meter failed is not said (02, 03, 05, 06, 08, 11, 13, 14, 17, 18, 22).
- A goal that the hand could not reach (06, 14, 21, 22).
- Much harder than fights; most or all failed (01, 02, 03, 04, 05, 07, 08, 09, 11, 14, 15, 16, 17, 18, 19, 20, 21, 24). Testers 01, 04, 08, 17 note their own input delay makes this a weak or partly inflated signal; 19 guesses screen fit.
- Failing costs little and still pays XP and potions, so stakes feel flat (03, 10, 11, 12, 14, 16, 18, 20).

## Camp rest

| Sleep or work | Upgrade by the fire |
|---|---|
| ![Camp](testers/18-reads-everything/shots/105-rest-choice.webp) | ![Upgrade](testers/19-small-phone/shots/130-rest-upgrade-list.webp) |

Praise
- The choice reads at once (08).

Comments
- Thumbnails have no card names; "NOT THIS ONE" is clipped (19).
- HOLD needs a long press; a tap does nothing (06).
- REST acts at once with no confirm; a stray tap chose it (09, 23). "+8 VITAE" offered at full health (23).
- Camp rest gave 1 VITAE (22). Never resting had no cost (10).
- A whole rest for Word's +1 point is too weak (08).

## Cache and treasure

| Choice | Choice |
|---|---|
| ![Cache](testers/01-defender-a/shots/044-cache-riverbank-choice.webp) | ![Treasure](testers/10-reckless/shots/066-treasure-pier-end.webp) |

Praise
- "Card or goods" is liked (11).

Comments
- Neither option says what you get before choosing (01, 03, 22).
- The card is one fixed card, with no preview or decline (03, 05, 08).
- "Read the last page of the watch log" gave a card and showed no log (21).
- Reload on the choice, or before MOVE ON, destroys the treasure (23).

## Relic and gear drop

| Wreck drop | Errand payment |
|---|---|
| ![Loot](testers/21-navigation/shots/280-reward-wrecker-loot.webp) | ![Signet](testers/22-cards-and-shop/shots/167-loot-ruby-signet.webp) |

Praise
- Says what wearing replaces and where the old item goes, with two clear buttons: "the clearest item screen" (22).

Comments
- "Lane: Blood Price while worn" is unexplained jargon (22).
- "UPGRADE INSTEAD" picked the card by chance, unexpectedly (01).
- Reload here gives a dead screen; the relic was still in the satchel (23).

## Death

| Defeat | You fell |
|---|---|
| ![Defeat](testers/13-saver/shots/163-fight10-after-death.webp) | ![You fell](testers/13-saver/shots/164-defeat1-after-continue.webp) |

Praise
- Lists damage by card, and "what you carried is still yours" is clear (13).

Comments
- Only two testers reported a defeat: 13 (Coralback, the Barnacle flood; named as the quit point) and 04 (the Saint Beneath boss).

## Settings

| Settings | Settings, small targets noted |
|---|---|
| ![Settings](testers/10-reckless/shots/138-settings-top.webp) | ![Settings](testers/20-readability/shots/003-settings-top.webp) |

Comments
- Radios are 24 px tall, +/- 34x34, toggles 36x34 (20).
- Text size LARGER overlaps and clips inventory slot cards and truncates the map title (24).
- Text size SMALL made the gear list partly usable at 360x740 (19).

## Help popups and glossary

| Keyword popup | Rules glossary |
|---|---|
| ![WARD](testers/01-defender-a/shots/022-fight1-ward-help.webp) | ![Glossary](testers/20-readability/shots/005-glossary-top.webp) |

Praise
- Popups are short, large, high contrast and plain (01, 04, 09, 13, 17, 20, 22). The glossary text answers the question (17).

Comments
- Popups close only on a small X near END; a second tap ended the turn (01).
- A glossary entry ends with "(experimental)" (24).
- The Conviction popup's GLOSSARY button seemed to open nothing (15).

## Crash banner and report

| Banner | Report |
|---|---|
| ![Banner](testers/01-defender-a/shots/105-character-crash-banner.webp) | ![Report](testers/01-defender-a/shots/106-crash-report.webp) |

Comments
- "previous session crashed" after a harmless audio play()/pause() rejection (01, 03, 05, 08, 10, 13, 14, 15, 16, 18, 19, 22, 23, 24). 19 guesses the driver stopping the browser may cause it; 01 and 13 guess a phone build may differ.
- The same page error fires often in play (01, 03, 08, 17, 21, 24).
- The report has no close or back control, or only one at the bottom of a long log (01, 03, 05, 10, 24).
- Leaving it can land on New Game character select or an empty town with no exit (03, 10, 14, 18).

## Dead screens

| Reload during intro | Reload in a village | Reload on a dialogue |
|---|---|---|
| ![Intro](testers/23-breaker-reload/shots/009-bug-reload-intro-stuck.webp) | ![Village](testers/23-breaker-reload/shots/069-village-after-reload.webp) | ![Dialogue](testers/23-breaker-reload/shots/118-bridge-after-reload.webp) |

Comments
- "Nothing here", black hazard screen, "hollow is empty", "No settlement here", "No one is waiting here", "Nothing is waiting to change hands": no button to get out; browser Back was the way out, and on a phone these may be hard locks (23; guess on the last point).
- The empty settlement screen also seen after a reload (14).

## Whole game

Praise
- Writing (01, 02, 03, 05, 07, 09, 10, 11, 12, 13, 14, 15, 16, 18, 21, 23, 24). "The best part" (18).
- Art and atmosphere (02, 04, 05, 08, 09, 10, 11, 12, 14, 15, 19, 21, 23, 24).

Scores out of 10, from each `verdict.md`
- Fun: 5 to 7.
- Clarity: 2 to 5.
- Difficulty: 2 to 5 overall; hazards rated separately as high as 9.

Other comments
- Money piles up with little to buy (02, 10, 20). It is never short (03). The town, smith and dice forging give money a real use early (14).
- Touch feel, sound and phone speed were not judged (stated by many testers).
