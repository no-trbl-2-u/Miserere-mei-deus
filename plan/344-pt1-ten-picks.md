# 344 — Ten picked designs: the fight's five, the smith's bench, true card numbers, and what mercy gave

> A tap on the foe's sign says what it means. A card you cannot play goes grey and says why. A Signature skill is spent by a hold, never a tap. The Conviction box takes your scraps, and END's hourglass runs before a long fight is lost. The smith has one bench, one bill and one way out. Cards wear their lane's seal and print the number the fight will use. A spared foe's gift stands beside the card you left.

## Why

### Sources

T picked each design from drawings, in a channel thread, on 2026-12-26. T's words, whole:

- **The foe's next move** (P07): "For the pitch: 1 is the best".
- **A card that cannot be played** (P12): "I actually like a mix between 5 and 4. Grey it out, no icons on the card corners, show the message on stand. Auto stand with the message if the player drags it into play."
- **Signature skills** (P05): "Okay, for 1, I choose hold to spend. so tap for details. These are called "Signature skills" by the way. Relics and weapons add them to the character". Asked whether weapons that add one go in this plan: "No, that's fine, we'll keep it to 3 max signature skills for now".
- **The smith** (P16): "#2 is perfect! Can we have the next pitch be a redesign of the two hone and temper screens?" Then the pick: "Let's do the bench, but since they're the same pretty much, let's just combine hone and temper".
- **A long fight** (P18): "But, 5".
- **Reward cards** (P14): "Yeah, 3 looks great! On that note, we'll need to make sure every lane has an icon/symbol."
- **One number per card** (P10): "5 looks great". The same message asked for a card details screen; T then parked it: "Let's just skip this for now. I think it's too much."
- **SCRAP** (P11): "P11: 1 is fine. Why does it have the 2 diamonds there that get filled in our emptied? Can you only earn 2 conviction a turn from discarding cards?"
- **Spare or finish** (P13): "2 looks good".
- **What these replace:** "Flight screen stays the same" (T, 2026-12-24, on the fight), for the parts named here only.
- **The playtests of 2026-12-25** (findings branch, PR #2336), by AI testers, out of 24: 15 could not read the foe's sign, 12 lost plays to TANGLE, 11 were caught out by a Signature skill's one touch, 13 saw a card's numbers disagree, 11 could not tell which lane a reward fits, 11 did not know what sparing gave, 9 looked for SCRAP, 5 were unsure or lost work at the smith, and 1 lost three fights to round 60.

### The pictures

Mocks at 390 by 844, drawn with the game's fonts, paintings and icons. Nothing here has run on a phone. The pale "Tap" and "Drag" bubbles are notes on the drawing, not part of the game. Names, counts and stats in them are examples.

- [`foe-sign.webp`](../docs/reports/ten-picks/foe-sign.webp): the slip for four kinds of move.
- [`grey-cards.webp`](../docs/reports/ten-picks/grey-cards.webp): TANGLE lands, a grey card stands, is dragged in, and is paid for.
- [`signature-skills.webp`](../docs/reports/ten-picks/signature-skills.webp): tap, hold, let go early, spent, short, and three worn.
- [`scrap-and-hourglass.webp`](../docs/reports/ten-picks/scrap-and-hourglass.webp): the Conviction box taking a card, and END at rounds 45, 58 and 60.
- [`smith.webp`](../docs/reports/ten-picks/smith.webp): the bill and the bench.
- [`lane-seals.webp`](../docs/reports/ten-picks/lane-seals.webp): the seals on an offer, and the five drafts.
- [`deck-and-gift.webp`](../docs/reports/ten-picks/deck-and-gift.webp): the deck in two columns, and the spared end.

### What exists (read in code, 2026-12-26, at 5c998fb7)

- **The sign** is `IntentIcon` in `CombatCombatantPane.tsx`. For a foe with `phases` it is one large icon by the foe, a kind and never a number (D116), with an `onPress` that nothing passes. A DANGER is unnamed until it has fired once (D117). `INTENT_ICONS` holds five kinds, UNKNOWN too.
- **The line under the sign** is a chip's caption (`unbrokenCaption`). It tells of the WARD the foe holds **now**, not of the move the sign shows.
- **TANGLE** refuses the FREE line only. A PAID play takes one off, and the rest lifts at the start of the foe's turn, so ending the turn clears it. A dropped card with a blocked FREE line and no die stages today and then cannot be applied.
- **The other refusals** come through the same `play.freeBlock` and `play.paidBlock`: a foe's limit on cards a turn (`playLimitBlock`), and a card's own cost. A Barnacle is outside all of them.
- **A Signature skill** is cast by one tap in `SignatureColumn` (`CombatBoard.tsx`); a 350 ms hold opens its details in a full overlay. Twelve relics add one, no weapon does, and the relic slots cap it at three.
- **SCRAP** is a bin that shows only while a card is dragged. The first two scraps a turn pay 1 Conviction (`SCRAP_CONVICTION_CAP_PER_TURN`), the total stops at 12 (`CONVICTION_CAP`), and the Boat-Breaker's Hook makes the first scrap of a turn an unpaid trade that uses neither of the two. The Conviction box sits inside the play area, so today a card dropped on it is played.
- **Round 60** is `MAX_PHASES` in `combat.engine.ts`, private to it: ending round 60 is a defeat. The defeat screen already names the cause.
- **The smith** (`app/blacksmith/index.tsx`, `World/Blacksmith/`): every hone, temper, card upgrade and trade opens a notice with GOOD on it. TAKE THEM AND GO opens a second page, WORK DONE, that pays. LET THE COALS DIE undoes everything and does not ask. The visit is not saved, but the village around it is. A die holds counts of faces, not places. No smith offers a gear swap (`BLACKSMITH_WITNESS_VARIANTS` is empty).
- **Lane signs** exist for four of the five lanes (`components/icons/set-signs.ts`), borrowed from status icons and used by the satchel. The grey office has none.
- **Card numbers:** the fight scales them by the stats with worn gear (`statsWithWorn`). The deck, the shop and the upgrade pickers pass no stats, so they print the written number. The card reward passes the stats without worn gear.
- **A spared foe** ends on `CombatSummaryModal`: a damage list, then "Mercy pays:" in small print. Sparing gives half more shillings and one of six things: shillings, a potion, gear, a relic, a card upgrade or a changed card. Elites can be spared too; a finished elite may give a relic in place of a card.

## Design

No card, foe, price, reward or rule changes. Every chunk leaves a whole, playable game. "Default" marks what the agents chose; the rest is T's pick or the drawing T picked from.

### Tap the foe's sign (344.1)

- **At rest nothing changes.** No word, no light.
- **A tap on the sign** opens a small slip under it, its point on the sign. A tap anywhere closes it, and so does lifting a card or a die.
- **The slip** names the kind and says in one line what it means and what answers it. Under it, the enemy words that move carries (WARD, TANGLE and so on), never a number. [T to confirm #1]
- **DANGER** not yet seen: "Its worst move. You have not seen this one yet.", and no words. Once seen, the slip names it.
- **What the foe holds now** comes last, under a rule: the line that sits under the sign today, such as a Barnacle if its WARD holds. Its chip stays where it is and loses the line. It is kept apart from the next move, because it is not part of it.
- **The hint** that says "the foe shows its next move" becomes "tap the foe's sign to read its next move · END ends your turn". Nothing else on screen says the sign can be tapped. [T to confirm #2]
- A foe still on the older badge keeps it.

### A card you cannot play is grey and says why (344.2)

- **Grey** means neither line can be played now: the FREE line is shut and no die in the tray fits. Cards a die fits keep their colour. The whole card greys, its corner badge too, and no icon is added.
- **This covers TANGLE, a foe's limit on cards a turn, and a card whose own cost cannot be paid.** T picked it for TANGLE. [T to confirm #3]
- **It stands** on a tap, still grey, with a red tag that says why. A second tap does nothing. A hold still opens its details.
- **Dragged into play** it goes back to the hand, stands by itself and shows the tag. This replaces staging a card that could not be applied, and the line that is cut off today.
- **It can still be scrapped.** A Barnacle never greys.
- **The tag** (drafts, T's): "Tangled: needs a purple die", "Tangled: needs a die", "No die left. It lifts when you end your turn.", "No more cards this turn". A cost keeps its reason of today.
- A die that starts to fit, a spent die or a lifted TANGLE changes the grey at once. Nothing is grey before the dice have landed.
- TANGLE's own help says how it ends: "until that many cards are paid for, or your turn ends".

### Hold to spend a Signature skill (344.3)

| Touch on a skill | What happens |
|---|---|
| Tap | Its details open beside it: name, price, what it does, and "Hold to spend 4" |
| Hold | A ring round the skill and the bar in the details fill together, over about one second. Full, it is spent |
| Let go early | The fill drains. Nothing is spent: "Let go early: nothing spent" |
| Hold without enough Conviction | Nothing fills: "Needs 4. You have 2." |
| Hold one refused for another reason | Nothing fills, and it says that reason |

- **Every Signature skill** works this way, whatever adds it and whoever it lands on. Nothing is dragged.
- **One second** is a guess for the phone try to settle. [T to confirm #4]
- **Each skill shows its name** under it. Three fit with their names; when a short screen has no room, the names go and nothing else moves.
- The details sit beside the column in place of today's full overlay. A tap anywhere closes them. The word on them is SIGNATURE SKILL.
- A finger that slides off, a call or the app going away counts as letting go.
- A screen reader gets two actions, read and spend, and needs no hold.
- The cap stays three. A weapon that adds a skill is not in this plan.

### The Conviction box takes a scrap (344.4)

- **At rest** the box looks as it does today.
- **While a card is in the air** the box grows, turns gold and says "SCRAP HERE" and how many scraps still pay this turn: "2 left", then "1 left", "0 left". The count takes the place of the two diamonds T asked about.
- **Let go on it** and the card is scrapped, "+1" rises, and the box closes. With 0 left the card still goes and nothing rises, as now.
- **The number is what the engine would pay:** 0 left at 12 Conviction, and with the Boat-Breaker's Hook's trade still to come this turn the box says "trades" first (default).
- **A Curse** leaves the box shut, and dropping one there says why, as now (default).
- **The bin over the hand goes.** A drop on the box is never read as a drop into play.
- The hint says "drag a card to Conviction to scrap it" (draft). Conviction's own help says that the first two scraps a turn pay 1 each.
- For a screen reader each card has a scrap action.

### The hourglass on END (344.5)

- **Up to round 44** END looks as it does today.
- **From round 45** its hourglass grows and runs, and the rounds left after this one stand beside it, from 15 down. [T to confirm #5]
- **With 2 left** it turns red. At 0 the sand is out: this is the last turn.
- **Holding END** opens a line that says every fight is lost at round 60 (default). A hold never ends the turn. A screen reader hears the rounds left with END's name.
- With reduced motion the glass stands still and the number does the work. The button keeps its size.

### One bill, one way out (344.6)

- **Everything bought goes on a bill** at the foot of the smith's screen, always in view. One line for each die, one for the card, one for the iron: six at most.
- **Each line has a cross** that takes back the last thing done to that die, then the one before. The card's and the iron's line go whole. The shillings come back at once.
- **One button** under it: "PAY 14 AND GO", or "LEAVE" when nothing was bought. It pays and leaves in one tap.
- **Gone:** TAKE THEM AND GO, LET THE COALS DIE, the WORK DONE page, and the notices with GOOD on them. The card's and the iron's notices go too, because the bill says the same. [T to confirm #6]
- Handing over a weapon still asks first. A work that cannot be done says why in its place, as now.
- The purse shows what is left after the bill.

### One bench for the dice (344.7)

- **Three tabs:** DICE (draft name), CARD and IRON. HONE and TEMPER have none of their own. IRON shows only where the smith sells some. CARD and IRON hold what the screen has for them today.
- **All four dice lie open** on the bench, six faces each. The faces are the fight's own: an empty circle, a crystal, a crystal with sparks.
- **Tap a dark face** and it is honed, for 3. **Tap a bright one** and it is tempered, for 5. The face turns over where it lies.
- **A strip on top** shows both trades with their prices.
- **A face that can be worked stands up** from the bench. A finished one lies flat, and so does the nailed one: the dark face that must stay on every die.
- **Holes beside each die** show how many tempers it takes, and fill.
- **Too few shillings:** that price turns red and those faces lie flat (default).
- **A face just honed** ignores a touch for half a second, so a double tap never tempers it by mistake (default).
- **The bill folds to one row** here: a small die for each die worked, its count, its cross, and the sum. A tap opens it to 344.6's lines.
- **The smith's own line** stands over his picture when he is first met and goes at the first touch. The line that explains MISS, MANA and BOON goes from this screen; holding a face says what it does, as in a fight. [T to confirm #7]
- Everything is in view at 390 by 844 and 360 by 740 with no scrolling. His picture shortens first, then the rows; a face stays at least 44 across.
- Every limit and price is the engine's. The screen decides none.
- For a screen reader each face says its die, what it is, and what a tap does and costs.

### The bill waits for you (344.8)

- Closing the game in the middle of a visit keeps the bill. Coming back opens the same smith with the same work on it, still unpaid. [T to confirm #8]

### Every lane has a seal (344.9)

- **One sign for each lane**, pressed in the same gold wax so it never reads as a die's colour: a dove for Merciful, a shield for Defender, a drop for Blood Price, a flame for the Elementalist, a candle for the grey office. These five are drafts. T's own replace them in one table. [T to confirm #9]
- **The satchel's set signs become the same five**, so a lane has one sign everywhere.
- **A lane with no sign fails a test.** T: "we'll need to make sure every lane has an icon/symbol".
- **Where:** a card in the deck, the shop and a reward. Not in a fight, where T changed only what is named above (default).
- **A Barnacle** has no lane and no seal.
- Holding a seal says the lane's name.

### How many of that lane you hold (344.10)

- **On every card offer** the seal has a number beside it: the cards of that lane in the deck now, before this one. Upgraded copies count. 0 is shown.
- Holding it says "3 Merciful in your deck". The rarity word stays, and the finishing buttons are never covered.

### The number the fight will use (344.11)

- **Every card outside a fight** prints the number that card would have at the start of one, worn gear counted: the deck, the shop, the smith's and the rest's upgrade pickers, and every card offer.
- What only a fight can know stays out: a foe's VULNERABLE, or a piece that adds to the first DEAL of a turn.
- **An upgrade that rounds away** shows the same number before and after, and one line says so (draft): "The same for now, at BODY 3". [T to confirm #10]

### The deck in two columns (344.12)

- **Each row:** the name and its copies, then what the card does with no die on the left and with one on the right, the die's colour beside it.
- The column heads are "No die" and "With a die", once for each group. A long line takes a second row; no word is cut.
- A card with one line only (a Barnacle, a card whose two lines are the same) uses the column it belongs to.
- The opened card keeps its face and its two lines. There is **no DETAILS button**: T parked that screen.

### The gift, and the card you left (344.13)

- **The choice stays blind** (D129, D159). This speaks only after it.
- **On the spared end**, over CONTINUE: the gift stands lit on the left with its name. On the right lies a card, face down: "The card you left". After about three seconds it burns away and only its outline stays. What it was is never shown.
- **Every gift has a picture:** gear, a relic or a potion its own; shillings a small heap with the amount; an upgraded or changed card the new card, with both names.
- **A spared elite** says "What you left", because finishing one may give a relic in place of a card (default).
- The "Mercy pays:" line goes, since the panel says it. The damage list, the shillings, the journal and the foe's own line stay, and scroll above the panel when the screen is short.
- A tap skips to the end. With reduced motion only the outline is drawn. A screen reader hears the gift, then that a card was passed on.
- A finished foe's end does not change.

### T's phone (344.14, attended)

T plays one fight with TANGLE in it, spends a Signature skill, scraps two cards, visits a smith and spares a foe on a preview build, then says what feels wrong. The two things only a phone can settle: whether one second is the right hold, and whether the Conviction box is too far for a right thumb.

### Decisions made upfront (do not ask)

- **The look is the picture's.** Sizes are for 390 by 844. Narrower phones scale.
- The fight mocks show 342's shelf and standing card. Where that work differs from the mock, that work wins.
- The rest of the fight screen stays as it is.
- Counts use the count face (footgun `smallcaps-zero-reads-o`). Every text goes through its type role.
- A press right after a drag is the drag's release, not a tap (footgun `web-press-after-drag`).
- All new words are drafts for T. They go in a copy file, so T merges those builds by hand, and each PR lists its own words: 344.1 to 344.7, 344.10, 344.11 and 344.13. [T to confirm #11]

### Out of scope

- The card details screen, weapons that add a Signature skill, and a warning about round 60 before round 45.
- The lane ballot's icon tab (PR #2415). When T picks a sign there, it goes in the table 344.9 makes.
- Redrawing CARD and IRON, new paintings, and tuning.

## Contracts

- `intentSlip(intent, now)` in the fight's presenter returns `{ kind, name, line, words, holding }`; `name` and `words` are empty for a DANGER not yet seen.
- `cardStuck(card, dice)` beside `resolveCardDrop` returns the reason a card can be played by neither line, or `null`. `CardDropVerdict` gains `'stand'`. A tap, a drop and the grey all read it.
- `scrapOffer(state)` in the engine returns `{ paying: number, trades: boolean }`, and `discardCombatCard` uses the same rule.
- `ROUND_LIMIT` is exported from the engine in place of the private constant, and `roundsLeft` is on the board's view model.
- `BlacksmithSession` gains `work`, the ordered list of what was done; `billOf(session)` returns its lines; `undoBlacksmith(session, line)` takes back the last on that line; `settleBlacksmith(session)` pays and closes in one step. The `outcome` phase and the success cards go. The bots' anvil and the dev skip use the same calls.
- `LANE_SIGNS` replaces `SET_SIGNS`: one row for every id in `CARD_LANES`. `LaneSeal` draws it at any size.
- `cardVMsFor(player, ids)` is the one way a screen outside a fight asks for card numbers. It passes `statsWithWorn(player)`.

## Acceptance

- **A1** For each of the five kinds a tap opens the slip with its name and line, and a second tap closes it. No slip holds a digit, for every move of every foe in play. A DANGER not yet seen gives no name and no word.
- **A2** With a clause armed on the foe's WARD, the slip shows it apart from the next move, and the line under the sign is gone.
- **A3** With TANGLE on, a card is grey exactly when neither line would be accepted by the engine, for every die set in the drop test's table. Playing a matching die ungreys the hand when TANGLE reaches 0. A Barnacle is never grey.
- **A4** A tap stands a grey card with its tag, a second tap plays nothing, and a drop into play leaves it in the hand, standing, with the same tag. Dropping it on the Conviction box scraps it.
- **A5** The tag names the colour that is missing, says so when no die is left, and fits the card at 360 wide.
- **A6** A tap on a Signature skill never spends. A full hold spends once. Letting go, sliding off, a drag, or the app going away before that spends nothing. Driven through the real gesture.
- **A7** With too little Conviction or another refusal, a hold fills nothing and the details say why.
- **A8** Three skills with their names clear the dice and the foe's sign at 390 by 844. At 375 by 667 the names go first and every skill keeps its 44 points.
- **A9** The box's number equals what the next scraps would pay, at every count from 0 to 12 Conviction, with and without the Hook.
- **A10** A card dropped on the box is scrapped and never played, for each place in the hand. No bin shows over the hand. A Curse is refused with its reason.
- **A11** END shows no number at round 44, 15 at 45, 2 in red at 58 and 0 at 60, and ending round 60 is the defeat. Holding END does not end the turn.
- **A12** After any mix of works and undos, the bill's sum, the purse and the dice equal a fresh visit that did only what is left. The bill never has more than six lines.
- **A13** One tap on the button pays exactly the bill and closes the visit. With an empty bill it changes nothing. No control on the screen throws work away without its own cross.
- **A14** On the bench, tapping any standing face does the trade its look says, for every state a die can reach, and a flat face does nothing. Two taps within half a second hone once and temper never.
- **A15** The bench, the bill row and the button are whole at 390 by 844 and 360 by 740 with nothing scrolling, in a browser picture, with an empty and a full bill.
- **A16** The act 1 walk and the bots still work the smith, and spend what they spent before on the same seed.
- **A17** Closing and reopening the game in the middle of a visit gives the same bill, purse and dice, and paying then charges once. A save from before this change still opens.
- **A18** Every registered lane has a sign, and a lane without one fails. The satchel and the seal draw the same one. The five differ in shape in grey tones at the smallest size drawn.
- **A19** The number beside a seal equals the cards of that lane in the deck, upgraded copies too, on the victory screen, a reopened pick, a cache and a quest's offer.
- **A20** For every card in play and stats from 1 to 12, with and without worn stats, the deck, the shop, both pickers and an offer print the number the fight's hand prints on turn one.
- **A21** Every card's deck row shows both lines uncut at 390 and 360 wide.
- **A22** For all six gifts the spared end shows a picture and a name, the outline after the burn, and CONTINUE in view at 360 by 740 with the longest page the fixtures make. Nothing before the choice hints at any of it.
- **A23** Every new control has a name, and an action a screen reader can use without a hold or a drag.
- **A24** (attended) T says the fight, the smith and the spared end feel right on a phone.

## Open questions

Each has a default. T's merge accepts the default.

1. [T to confirm #1] Whether the slip also names the words the next move carries, such as WARD. Default: yes, never a number.
2. [T to confirm #2] Whether the end-of-turn hint says the sign can be tapped. Default: yes, in place of today's words. Or: nothing says it.
3. [T to confirm #3] Whether grey is only for TANGLE. Default: no, for any card that cannot be played now. Or: TANGLE only.
4. [T to confirm #4] How long the hold is. Default: one second.
5. [T to confirm #5] When the hourglass starts. Default: round 45.
6. [T to confirm #6] Whether the card's and the iron's GOOD notices go too. Default: yes, the bill says it. Or: they stay.
7. [T to confirm #7] What happens to the smith's own line. Default: it greets once and goes at the first touch. Or: it stays on the CARD tab.
8. [T to confirm #8] Whether an unpaid bill survives closing the game. Default: yes. Or: nothing was paid, so nothing is kept.
9. [T to confirm #9] The five signs. Default: ship the drafts until T picks or draws others.
10. [T to confirm #10] Whether the pickers say when an upgrade changes nothing yet. Default: yes, one short line. Or: only the two equal numbers.
11. [T to confirm #11] The new words. Default: ship them as drafts T can edit on each build's own PR.
12. [T to confirm #12] The order. Default: the end of the table, after 342 and 343, whose builds five of these wait for. Or: the smith first, because it is the one that loses paid work.

## Chunks

Measure: 24 open · 0 closed · next A25

- [ ] **344.1** A tap on the foe's sign says what it means · S · closes A1, A2 · needs 342.7 · alias: PT1a
  - Owns: the tap and the slip in `CombatCombatantPane.tsx` and `IntentIcon.tsx`, the new slip component, its words in a copy file, the end-of-turn hint.
- [ ] **344.2** A card that cannot be played goes grey and says why · M · closes A3, A4, A5 · needs 342.7, 342.8 · alias: PT1b
  - Owns: `cardStuck` and the new verdict in `CombatBoard.tsx`, the grey face, 342.8's tag with its new reasons, TANGLE's span text, `docs/playtest-guides/combat.md`.
- [ ] **344.3** A Signature skill is spent by a hold · M · closes A6, A7, A8 · needs 342.7 · alias: PT1c
  - Owns: `SignatureColumn`, moved to its own file, the details beside it, the end of the overlay in `CombatEncounterPanel.tsx`, and the combat walk's cast.
- [ ] **344.4** The Conviction box takes a scrap · M · closes A9, A10 · needs 342.7, 344.3 · alias: PT1d
  - Owns: the box, the drop in `resolveDrop`, the end of the bin, `scrapOffer`, the scrap hint, Conviction's help.
- [ ] **344.5** END's hourglass runs from round 45 · S · closes A11 · needs — · alias: PT1e
  - Owns: `EndPhaseButton` in `CombatFooterDock.tsx`, `ROUND_LIMIT`, `roundsLeft`, the line a hold opens.
- [ ] **344.6** The smith has one bill and one way out · M · closes A12, A13, A16 · needs — · alias: PT1f
  - Owns: the session's work list, undo and settle in `World/Blacksmith/`, the store glue, the foot of `app/blacksmith/index.tsx`, the bots' anvil, the dev skip, the act 1 walk's smith step, the Anvil lines of `docs/game-model.md`.
- [ ] **344.7** Hone and temper are one bench · M · closes A14, A15 · needs 344.6 · alias: PT1g
  - Owns: the tabs, the bench, the strip, the folded bill and the smith's greeting in `app/blacksmith/` and a new `components/blacksmith/`. Removes the net, the two offer plates and the words only they used.
- [ ] **344.8** An unpaid bill waits when the game is closed · S · closes A17 · needs 344.6 · alias: PT1h
  - Owns: one optional field beside the saved village visit, written after each work, and the smith's reopening. No save version change (footgun `version-bump-deletes-saves`).
- [ ] **344.9** Every lane has a seal · M · closes A18 · needs — · alias: PT1i
  - Owns: `LANE_SIGNS` and its test, the five drawn drafts in the icon registry, `LaneSeal`, its place on the deck's, the shop's and an offer's card.
- [ ] **344.10** An offer says how many of that lane you hold · S · closes A19 · needs 342.6, 344.9 · alias: PT1j
  - Owns: the count and its hold in `CombatRewardsOverlay.tsx`, for every screen that uses it.
- [ ] **344.11** Every card prints the number the fight will use · M · closes A20 · needs — · alias: PT1k
  - Owns: `cardVMsFor` and its callers in the deck, village, cache, quest, card-reward and card-upgrade presenters, and the pickers' line.
- [ ] **344.12** The deck shows a card with and without a die · S · closes A21 · needs 344.9, 344.11 · alias: PT1l
  - Owns: the rows and heads in `components/deck/`, and the row's lines in `deck.engine.ts`.
- [ ] **344.13** The spared end shows the gift and the card you left · M · closes A22 · needs — · alias: PT1m
  - Owns: a new panel in `CombatSummaryModal.tsx`, `spare-reward.engine.ts`, its words, a dev preview for each gift.
- [ ] **344.14** T tries the ten on a phone (attended) · S · closes A23, A24 · needs 344.1, 344.2, 344.4, 344.5, 344.7, 344.8, 344.10, 344.12, 344.13 · alias: PT1n
  - T plays one fight, visits a smith and spares a foe on a preview build. The builder checks A23 on the same build first.
