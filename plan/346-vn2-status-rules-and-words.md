# 346 — One rule for effects, the same words for both sides, and an EXILE pile

> Most effects act, then drop by 1. You and the foe use the same keywords and the same rules. Every definition says only what happens. You choose what you DISCARD, you can open the EXILE pile, and a Curse looks like a Curse.

## Why

### Sources

T played v2.0 on 2026-12-27 and 2026-12-28 and answered every point below in the notes chat and on its ballot pages. T's words:

- **Definitions:** "These definitions should ONLY be 'What happens due to this effect'? [...] It should be clear, concise, and player/enemy agnostic since eventually, enemies will be able to cause these status effects."
- **Wording of amounts:** "'1x' makes more sense since that could scale with stats". T picked keyword first: `GUARD 1× your missing VITAE`.
- **LEECH:** T picked decay by 1 over counting turns.
- **DISCARD:** "Yes, the player chooses. For some cards, I still want random, so it'll have to be explicit". T picked: only the two DISCARD 2 cards stay random.
- **Barnacle:** "the player can discard the Barnacles, for the record (without dealing with the barnacle's damage)". T picked: it goes to the discard pile.
- **EXILE:** "we need a pile. It can be a small button near the END button or discard pile. The next Lane I want to work on will interact with the EXILE pile, so we need that built."
- **Foe words:** "Switch theirs to the main Keywords and remove 'ward', 'mend', etc."
- **BRINE:** "we need to make this a universal effect instead of focusing on the coastal theme". T picked the name BRITTLE.
- **INFERNO:** "INFERNO is just like a typical 'burn' effect." T: two cards still burn you, "We can up those numbers a bit for the PAID effect. Only the paid effect burns you as well".
- **Self-Immolation:** a new Elementalist card. T: "SACRIFICE 10, INFERNO 12. EXILE. Also, it's 'Self-Immolation'", with a FREE line "like 'INFERNO 3'".
- **Turns on cards:** "we can say 'for 2 turns' on the PAID line and the hourglass on the FREE line (but I want to have a max of two glyphs on the FREE badge)".
- **Curses:** T picked the Bone look, black ink on a bone card.

Notes 1 and 2 are spec 345.

### What exists (read in code, 2026-12-28)

- **The words** are `KEYWORD_GLOSS` in `axiomancer-mobile/state/combat/keywords.ts`.
- **LEECH** has a potency and a separate turn count, +3 turns each time (`LEECH_TURNS_PER_APPLICATION`, `combat.card-program.ts`). The foe's LEECH on you mirrors it (`combat.enemy-words.resolve.ts`).
- **SHOCK** is `debuff_shock` in `debuffs.library.json`, 3 turns, refreshed by a new one. Only foes lay it.
- **INFERNO** keeps three stacks: both sides, the foe alone, you alone (`combat.elements.ts`). Every card that prints INFERNO lays the both-sides one, which burns you for half. A foe's INFERNO burns only you.
- **THORNS** drops by 1 at each round's end (`combat.spikes.ts`). **BRINE** ends all at once at the start of the foe's next turn. **REFLECT** lasts 2 turns and no card says so.
- **WARD** is the foe's GUARD, except that VULNERABLE's extra damage goes past WARD and not past your GUARD (`wardSoak`, `combat.enemy-words.ts`). **MEND** is a foe's HEAL.
- **DISCARD** is random on all eight Defender cards that print it, and never takes a Curse (`discardPool`). Nothing lets a player pick a card in the middle of a play.
- **EXILE** is already a list on the program ledger (`exiled`). No screen shows it. Rummage's PAID line returns a random card from it.
- **A Curse** is a grey card with a small `CURSE · NO SCRAP` tag. There are two: Barnacle and Grey Curse.
- **"="** is printed on 18 cards, 22 lines.

## Design

### Decisions made upfront (do not ask)

These replace older rulings of T's on the same words (the LEECH, INFERNO, THORNS and DISCARD lines in the lane ledgers). The ledgers are records and stay as written.

**The five kinds of effect**

| Kind | Effects | How it ends |
|---|---|---|
| Acts, then drops by 1 | LEECH, INFERNO, BLIZZARD, BRITTLE, SHOCK, TETHER | at 0 |
| Spent | GUARD, THORNS | when spent; GUARD's rest fades at the start of its owner's next turn |
| Works once | FROZEN, TANGLE, SEIZED, WAIVE, and every "next ..." effect | when used, or where it ends today |
| Grows | STORM | never |
| A number and a timer | MERCY (3), REFLECT (2), VULNERABLE (printed) | when the timer runs out |

**Rules**

- **LEECH:** one number. At the start of the bearer's turn it loses that much VITAE, the other side heals what was lost, then LEECH drops by 1. A new LEECH adds to the number. Settle Up still triggers it without the drop. Lamprey-Knot's Unravel reads "4 damage per LEECH on you, then it lets go."
- **SHOCK:** one number. Each hit on the bearer does that much more; it drops by 1 at the end of the opponent's turn. A new SHOCK adds.
- **INFERNO:** one stack a side. At the start of the bearer's turn it loses that much VITAE, then INFERNO drops by 1. INFERNO burns only the side it is on; a line that also burns the caster prints it. The both-sides stack is gone. It stays plain VITAE loss, which GUARD does not stop and which can kill.
- **Burn Together** PAID: `DEAL 9, INFERNO 5, INFERNO 3 on you`. **Hurl Your Fire** PAID: `INFERNO 3 on you, DEAL 4 + your INFERNO + the foe's STORM`. Their FREE lines burn only the foe. Confirmed by T (2026-12-28): "Whatever you recommend", so these numbers. Every other INFERNO card keeps its number and burns only the foe.
- **THORNS** drops by 1 each time it answers a hit, and no longer at the round's end. Confirmed by T (2026-12-28): "THORNS are triggered every hit, not every card", so a move of three hits answers three times and takes 3.
- **BRITTLE** is BRINE renamed. It drops by 1 at the end of the opponent's turn. The Brine-Widow keeps its name.
- **GUARD and HEAL for both sides.** WARD and MEND leave the game's text; a foe gains GUARD and HEALs. GUARD stops every DEAL, VULNERABLE's extra included, on both sides. It fades at the start of its owner's next turn, after an UNBROKEN payout has hit it and before that turn's Globals add any. An UNBROKEN hit already meets the GUARD left over (`guardLeft`, `combat.engine.ts`), and this rule makes that the plain case. The foe's already does; yours moves there from the end of the foe's turn, so a hit or a Global meets the same GUARD as today. T, 2026-12-28: "Apply to self, end turn, (it doesn't fade). Opponent acts, they end turn, remaining GUARD does fade." A card that keeps GUARD past the foe's turn still does.
- **TANGLE** is unchanged: a PAID card takes 1 off, the rest ends where it does today.
- **"The next status lasts 1 turn longer"** (Float-Eye, Coralback): for an effect with no timer, 1 is added to its number.

**DISCARD, Barnacle and EXILE**

- **You choose** the card unless the line says "at random". Cracking Swing and Briar Surge print `DISCARD 2 at random`. Shield Bash, Mirror Barb, Studded Guard, Thorn Lash and Prickly Resolve let you choose. Shed the Shell discards the hand, as now.
- **The choice** comes after the die is placed and before the line resolves: the hand lifts, you touch a card, it goes. Backing out takes the play back, die included. With no other card in hand the line behaves as it does today.
- **A Barnacle can be discarded**, chosen or at random, for no VITAE. It goes to the discard pile and can be drawn again. Its other two ways out (SACRIFICE 15, or a body die spent on any card) now put it in EXILE. The Grey Curse still cannot be discarded.
- **Rummage** never returns a Curse from EXILE.
- **The EXILE pile** is a small button by the END button and the discard count. It shows how many cards are in it and opens a list of them to read. It is hidden at 0. The engine gives the list through a selector, so the next lane can read it.

**Amounts.** `=` becomes `1×` after the keyword, by T's pick; "half" stays the word "half". Three lines read badly that way and are worded by hand [T to confirm #3]:

| Card | Today | New |
|---|---|---|
| Repaid in Kind, FREE | The foe loses VITAE = the damage you took last turn | The foe loses 1× the damage you took last turn |
| Repaid in Kind, PAID | The foe loses VITAE = 2× damage you took last turn. EXILE | The foe loses 2× the damage you took last turn. EXILE |
| Brimming, both | HEAL n, GUARD = HEAL over max VITAE | HEAL n, GUARD 1× the HEAL over max VITAE |
| Mend the Shell, PAID | HEAL = your GUARD + your THORNS | HEAL 1× your GUARD and THORNS |

**Self-Immolation**, the Elementalist's 31st card: a purple Spell. FREE `INFERNO 3`. PAID `SACRIFICE 10, INFERNO 12. EXILE`. Its rank comes from `rankForCard`. T's picture is on `main` (#2483): `art-department/masters/cards/elementalist/self-immolation.png`, with its provenance beside it. The build encodes it as the lane's other cards, registers it in `assets/images/cards/index.ts` and records it in that directory's `provenance.json`. The painting sits in the middle of a larger black square and its flames stop at a flat edge about 153 px from the top, so the build crops to the painting and lets that edge meet the top of the art window; it also leaves out the faint sliver near 867 px. Nothing is repainted. Hold for T: INFERNO 12 burns for 78 over a long fight and 50 in five turns, against foes of about 69 VITAE in Chapter 1. T has the number and kept it.

**The definitions**, T's words, final:

| Word | Definition |
|---|---|
| GUARD | Prevents 1 DEAL damage per stack of GUARD. Fades at the start of your next turn. |
| HEAL | Restore VITAE equal to HEAL. |
| SACRIFICE | Pay VITAE as a casting cost equal to SACRIFICE. |
| WAIVE | The next SACRIFICE this turn costs no VITAE. SACRIFICE triggers still activate. |
| EXILE | Send the card to the EXILE pile instead of the discard. |
| DRAW | DRAW cards from the top of your deck equal to DRAW. |
| DISCARD | Remove a card from the hand. |
| RETRIEVE | Add a random card from the discard pile to your hand. |
| VULNERABLE | Take extra damage equal to the percentage of VULNERABLE. |
| SHOCK | When dealt damage from DEAL, take additional damage equal to SHOCK. SHOCK is decremented by 1 each turn. |
| LEECH | Lose VITAE equal to the stack of LEECH each turn. The opponent HEALS the amount lost and LEECH is decremented by 1. |
| STORM | Lose VITAE equal to STORM each turn. STORM is then incremented by 1. |
| INFERNO | Lose VITAE equal to INFERNO at the start of the turn. INFERNO is then decremented by 1. |
| BLIZZARD | Each attack deals less damage equal to BLIZZARD. BLIZZARD is decremented by 1 each turn. |
| FROZEN | Take double damage from the next DEAL. Triggers when BLIZZARD blocks the whole attack. |
| TETHER | Each SACRIFICE also damages the opponent equal to the VITAE paid. TETHER is decremented by 1 each turn. |
| THORNS | When attacked, DEAL damage equal to THORNS. THORNS is decremented by 1 each attack. |
| REFLECT | When attacked, DEAL damage equal to the percentage of REFLECT applied to the attack's value before GUARD. Damage is not prevented. |
| RADIANCE | Restore VITAE equal to RADIANCE, then DEAL the amount restored. |
| MERCY | The opponent HEALS equal to MERCY then increase the MERCY stack. Set a timer for 3 turns. Each turn decrement the counter. When the timer ends, DEAL damage equal to 2× the MERCY stack. |
| SCOUR | Remove statuses from yourself equal to SCOUR. |
| BRITTLE | Each GUARD gained is reduced by BRITTLE. Decrement BRITTLE at the end of the opponent's turn. |
| TANGLE | The next cards you play cannot be FREE, equal to TANGLE. Each PAID card removes 1. The rest ends with the opponent's turn. |
| SEIZED | The named die does not roll next turn. |
| BARNACLE | Add a Barnacle to your hand. Barnacle: SACRIFICE 15 or spend a body die on any card to EXILE this card. |
| UNBROKEN | If any GUARD remains after the opponent's turn, trigger the effect that follows. |
| PIP | Adds 2 intensity, or 5 GUARD, per PIP. A Reserve die gains 1 PIP each turn, up to 2. |
| BOON | Powers a card of the die's color and triggers your weapon. |
| HONE | Add a mana face to a die. Upgrade acquired at the Blacksmith. |
| TEMPER | Turn a mana face into a BOON face. Upgrade acquired at the Blacksmith. |

WARD and MEND have no row.

**Turns on cards**

- A PAID line with a timer prints it: the REFLECT cards gain "for 2 turns". VULNERABLE already does.
- The FREE corner never holds more than two glyphs. Confirmed by T (2026-12-28): an hourglass with the turns where it fits, so a card with one FREE effect wears it, and the seven cards whose corner already holds two effects do not. Those say their turns on the opened card's FREE line. FREE REFLECT stays 2 turns.
- The board's badges say which kind an effect is. Confirmed by T (2026-12-28): one mark for each kind. Plain: the number is what is left (it drops by 1, or is spent). Hourglass with the turns left: a timer. Up arrow: grows. Dotted edge: works once.

**The dotted edge means "one time use"** (T, 2026-12-28: "the dotted lines just mean 'One time use'. So 'Next <KEYWORD> is <effect>' cards should use the dotted line and if they don't appear have an icon, they should now"). GUARD and THORNS are spent over several hits, so they are plain. The effects it covers:

| Effect | From | Icon today |
|---|---|---|
| FROZEN: the next DEAL is doubled | BLIZZARD | yes |
| TANGLE: the next n cards cannot be FREE | foes | yes |
| SEIZED: a die sits out the next roll | foes | yes |
| WAIVE: the next SACRIFICE is free | Remission | none |
| The next SACRIFICE is doubled | Raised Stakes | none |
| More on the next DEAL | Crimson Pact | none |
| The next SACRIFICE heals you | Debt Forgiven | none |
| The next SACRIFICE adds LEECH | Owed in Blood | none |
| HEAL at the start of your next turn | Transfusion, Not Yet | none |
| The foe's next attack deals less | Stay the Hand | none |
| The next status on the foe lasts longer | Float-Eye, Coralback | none |
| More on the foe's next attack, or a hit waiting for its next turn | Bilge-Stalker, Gallows Crow, Crane-Hook | none |

- A new icon is the glyph of the keyword it changes (the drop for SACRIFICE, the sword for DEAL, the heart for HEAL) with its amount (`2×`, `+3`, `−5`) in the badge's number place. No new glyph is drawn unless a blind read confuses two of them.
- It stands on the side it helps or hurts, appears when the effect is armed, and leaves when it is used or lapses. A touch opens its sentence, as other badges do.
- The build lists every armed "next" field in the engine's state and covers each, so one the table misses still gets its icon.

**The Bone look:** a Curse is black ink on a bone card, its art in a dark window, at every size: hand, opened card, piles. It follows `docs/design-direction.md`'s tokens, and text on it passes contrast. The `CURSE · NO SCRAP` tag stays.

### Measuring

Each rule chunk plays the lane bots that build their own decks, 300 runs a lane, one retry, against the numbers 346.1 records, and puts both in its PR. T merges those PRs, so T sees the change first. It is a measurement and not a gate (D57). A preset deck is not tuning evidence (T, 2026-12-25). Blood Price is the one to watch: T's picks page gave it 58 clears in 100, near his floor of 50, and LEECH gets weaker below 5. No chunk moves a number to answer a measurement; that is T's.

### Not changed

Any card, foe or number not named here; MERCY's rule; STORM; the hazards; the dice.

## Acceptance

- **A1** A dated report holds the four lane bots' chapter clears before any rule here changes, with commit and seeds.
- **A2** No card prints "=" for an amount; the 22 lines read as above, and each deals what it prints.
- **A3** No player-facing text says WARD or MEND; a foe's move prints GUARD and HEAL, and the glossary has neither old word.
- **A4** A foe with GUARD 15 hit for 10 with VULNERABLE 50% loses 0 VITAE, as you do; GUARD left over is gone at the start of its owner's next turn, on both sides, before that turn's Globals add any.
- **A5** LEECH 3 takes 3, then 2, then 1, heals the other side the same, and ends, on either side; a second LEECH adds to the number.
- **A6** SHOCK 2 adds 2 on one foe turn, 1 on the next, then ends.
- **A7** INFERNO 3 laid by a card burns the foe 3, 2, 1 and you nothing; Burn Together's PAID line burns you as printed; its FREE line does not.
- **A8** Douse the Flames, Spit Fire, Boil to Steam and Hurl Your Fire read only the INFERNO on you.
- **A9** Self-Immolation is an Elementalist reward, prints and does both its lines, and is refused when its SACRIFICE cannot be paid; it wears T's picture, with no flat edge or stray sliver showing in the hand or opened.
- **A10** THORNS 3 hit three times in one move answers 3, 2, 1 and ends; THORNS not hit does not drop.
- **A11** No player-facing text says BRINE for the effect; BRITTLE 3 cuts GUARD gains by 3, then 2, then 1 on following turns.
- **A12** Playing a chosen DISCARD asks for the card and discards that one; backing out restores hand and die; a line that says "at random" does not ask.
- **A13** A Barnacle can be discarded for no VITAE and is in the discard pile after; paid off or knocked off it is in EXILE.
- **A14** The bots choose their discards and no simulated run sticks.
- **A15** The EXILE button shows the count, opens the list, and is not there at 0; Rummage never returns a Curse.
- **A16** Every definition in the app reads as the table above, and each is true of the engine.
- **A17** A Curse shows the Bone look in the hand, opened, and in a pile, beside a grey card that does not.
- **A18** Every timed effect says its turns on the PAID line, no FREE corner holds more than two glyphs, and a badge's mark matches its kind.
- **A19** A dated report sets the four lane bots after every rule here beside A1's numbers, for T.
- **A20** T plays a run with it and says so.
- **A21** Every armed "next ..." effect has a dotted icon on the side it touches, from the moment it is armed until it is used or lapses; GUARD and THORNS are not dotted.

## Open questions

One, with its default above: three wordings (#3).

## Chunks

Measure: 21 open · 0 closed · next A22

- [ ] **346.1** The lane bots' numbers before the change · S · closes A1 · needs 345.2
  - alias: VN2a
  - 300 runs a lane, one retry, decks built in play; a report under `docs/reports/sim/`.
- [ ] **346.2** "=" becomes "1×" on 18 cards · M · closes A2 · needs —
  - alias: VN2b
  - Card files only, and the FREE mark's reading of the lines (`free-face.engine.ts`). T merges.
- [ ] **346.3** Foes use GUARD and HEAL, one GUARD rule · M · closes A3, A4 · needs 346.1
  - alias: VN2c
  - Foe move text, `keywords.ts`, the intent slip, the glyphs, `docs/game-model.md`, the keyword atlas. Rules change: T merges.
- [ ] **346.4** LEECH and SHOCK drop by 1 · M · closes A5, A6 · needs 346.1
  - alias: VN2d
  - Both sides, the bot's valuation, Settle Up, Owed in Blood, Unravel. Rules change: T merges.
- [ ] **346.5** INFERNO burns only the side it is on · L · closes A7, A8 · needs 346.1
  - alias: VN2e
  - `combat.elements.ts`, the ten Elementalist cards that lay or read it, the foes that lay or strip it, the bot's valuation. Rules change: T merges.
- [ ] **346.6** Self-Immolation, the Elementalist's 31st card · S · closes A9 · needs 346.5
  - alias: VN2f
  - Content from T's words and T's picture; T merges.
- [ ] **346.7** THORNS drops when hit, BRINE becomes BRITTLE · M · closes A10, A11 · needs 346.1
  - alias: VN2g
  - Rules change: T merges.
- [ ] **346.8** The engine takes a chosen DISCARD, and a Barnacle can go · L · closes A13, A14 · needs 346.1
  - alias: VN2h
  - A play carries the chosen cards; the bots choose; two cards print "at random". Rules change: T merges.
- [ ] **346.9** Choosing the card to DISCARD, on the board · M · closes A12 · needs 346.8
  - alias: VN2i
- [ ] **346.10** The EXILE pile · M · closes A15 · needs 346.8
  - alias: VN2j
  - The selector, the button, the list, and Rummage skipping Curses.
- [ ] **346.11** The new definitions · M · closes A16 · needs 346.3, 346.4, 346.5, 346.7, 346.8, 346.10
  - alias: VN2k
  - Last of the words, so each is true when it ships. Until then a rule chunk edits the row it makes false.
- [ ] **346.12** The Bone look for Curses · M · closes A17 · needs —
  - alias: VN2l
- [ ] **346.13** Turns on cards and marks on badges · M · closes A18 · needs 346.4, 346.5, 346.7
  - alias: VN2m
- [ ] **346.16** One-time effects get a dotted icon · M · closes A21 · needs 346.13
  - alias: VN2p
  - Reads the armed fields of the program ledger and the foe riders; presenter and board only, no rule changes.
- [ ] **346.14** The lane bots' numbers after · S · closes A19 · needs 346.6, 346.9, 346.13
  - alias: VN2n
  - Before and after in one table, and what moved. No number changes here.
- [ ] **346.15** T tries it on a phone (attended) · S · closes A20 · needs 346.11, 346.12, 346.14, 346.16
  - alias: VN2o
