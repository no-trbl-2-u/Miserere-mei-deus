# 327 — The smiths' own iron: six weapons and armor that each bend a rule of the turn

> Four region smiths sell one weapon each at the Anvil for 40 shillings and a weapon you hand over, two shopkeepers sell one armor each, and every one of the six gives something and takes something.

## Why

### Sources

- **T's approval, 2026-12-23:** plot "The Smiths' Own Iron" and build it the same night. The proposal is the third section of T's page "Miserere proposals 2026-12-22"; the other two proposals on that page are not approved and are not planned here.
- **Decisions:** D88 and D99 (weapons and armor are content, built only from what T wrote or approved), D105 (one weapon, one armor, three relic slots), D100 and D104 (worn pieces and lane card slots), D57 (a measurement is not a gate).
- **Locked systems** (`plan/bearings.md`): Conviction, the Surge meter and the dice stay. Cards and gear may read, feed, spend, block or amplify them.

### What exists (read in code, 2026-12-23)

- `Items/equipment.library.ts` holds ten pieces. Four of the five weapons add 2 to a DEAL, the fifth heals 3 per DEAL. Every effect is upside.
- `Items/types.ts`: an effect is a trigger with a payoff or a condition with a bonus, plus an optional die change and weapon special. There is no named rule.
- `EQUIPMENT_LANE` decides what drops, what the equipment counter sells and what counts toward a lane. A piece absent from it does none of those (`equipment-drop.ts`, `relic-lanes.ts`).
- A save holds a full copy of each carried piece. `game.migrate.ts` loads only the current save version and offers every other save for deletion only.
- The Anvil (`World/Blacksmith/`) is a session: a budget of shillings, verbs while `forging`, and an outcome the host applies at claim. Every village has one (`villagePool`).
- The hand is `COMBAT_HAND_SIZE` = 5 at the opening and at each refill; drawn and retrieved cards can put it higher. Two Reserve dice (`RESERVE_MAX`), one banked a turn, each ripening 1 pip a round. Two scraps a turn pay 1 Conviction.

## Design

### The six pieces (DRAFT names and text, T's to rewrite)

| Id | Name (DRAFT) | Slot | Sold by, node | Item text (DRAFT) |
|---|---|---|---|---|
| `weapon-boat-breakers-hook` | Boat-Breaker's Hook | weapon | Osric Kell, `bw-t4` | Once a turn, a card you scrap trades places with the top card of your discard. That scrap pays no Conviction. Your special pays +2 Conviction. |
| `weapon-colliers-rake` | Collier's Rake | weapon | Amos Wray, `cw-18` | At turn end you bank up to two unspent dice. Banked dice never gain pips. Your special pays +2 Conviction. |
| `weapon-climbers-irons` | Climber's Irons | weapon | Jory Hale, `bc-12` | The Surge chain takes any three colours in any order. A broken chain costs 1 Conviction. Your special pays +2 Conviction. |
| `weapon-cradle-hammer` | Cradle Hammer | weapon | Ivo Bask, `ld-14` | Once a turn, a second die makes a PAID attack's DEAL land twice (the second DEAL 16 at most). You draw up to 4. Your special pays +2 Conviction. |
| `armor-wreck-salvors-harness` | Wreck-Salvor's Harness | armor | Verity Scole, `bw-t4` | You draw up to 6. At turn end each card left in your hand costs 1 VITAE, never your last. |
| `armor-dark-rule-habit` | The Dark-Rule Habit | armor | Mags Prowse, `bc-12` | Your first FREE Attack or Skill each turn lands twice. Your gold die powers a card only on its special face. |

The walled manor's smith (`bw-m5`) sells no iron. None of the six is in `EQUIPMENT_LANE`: they never drop, never enter a reward pool or the random equipment counter, and count toward no lane. Wearing one in place of a lane piece loses that piece's lane count (`wornSetCounts`), which can cost a guaranteed lane card. The four weapons carry the grey special (Conviction 2); the two armors carry no die change.

### The six rules, with their edges

A "turn" is one round: the flags below reset when the dice are rolled.

**Boat-Breaker's Hook.** The first scrap of the turn made while the discard holds at least one card is the Hook's scrap: the top card of the discard (the last one put there) goes to your hand, then the scrapped card goes to the discard. It is automatic.
- Empty discard: nothing happens, the scrap pays as usual, and the Hook is still ready this turn.
- That scrap pays no Conviction and does not use one of the two paying scraps.
- It is still a scrap: a card's "if scrapped" line fires and a foe that counts scraps counts it.
- A Curse or Barnacle still cannot be scrapped. A Curse on top of the discard comes back to your hand like any card.
- Hand size does not change, so no limit is crossed.

**Collier's Rake.** At turn end you bank every unspent mana or special die, special faces first, until the Reserve holds two.
- A full Reserve banks nothing; one held banks one.
- A miss, a spent die, a floating die and a die the Habit has deadened are never banked.
- No die in your Reserve gains a pip while the Rake is worn, however it got there.

**Climber's Irons.** The chain remembers the colours in it. A PAID play of a colour not yet in the chain advances it; the third surges exactly as today. A colour already in it breaks the chain, and the breaking card builds nothing.
- Cards with no chain colour (grey) neither advance nor break it, as today.
- A break takes 1 Conviction if you have any; at 0 nothing is taken and nothing is owed. The loss is not "spending": nothing that counts spent Conviction reads it.
- The surge die, and its overflow into Conviction on a full table, are unchanged.

**Cradle Hammer.** Once a turn, when you play an Attack's PAID line that deals damage right now, you may add a second die. The second die obeys the colour law (the card's colour or gold).
- The line runs once. Costs, SACRIFICE, discards, EXILE, HEAL, GUARD, statuses and every other word happen once. Only the DEAL lands again.
- The second landing is one extra DEAL: everything the card's own DEALs sent at the foe, before WARD, up to **DEAL 16 scaled by your body** (printed like any DEAL). WARD then soaks its share. No FROZEN, SHOCK, VULNERABLE or gear bonus is added again, and "HEAL = the damage dealt" reads the first landing only.
- TETHER, Globals, THORNS, REFLECT and weapon specials are not the card's DEAL and do not land twice.
- An attack with no DEAL right now (for example Overflowing Cup below the foe's maximum VITAE) cannot take the second die: it is refused, loudly, and nothing is spent.
- A grey Strike is an Attack and takes the second die. A Skill or Spell never does, even one that deals damage.
- The second die is spent as any die (a Reserve or surge die is gone). Only the first die fires its special, moves the Surge chain, feeds resonance or adds pips.
- Your hand fills to 4 at the opening and at each refill. Cards drawn or retrieved by a line can take it above 4; nothing is discarded.
- The flag is used only when a second die is actually spent. A kill on the first landing ends the fight as today.

**Wreck-Salvor's Harness.** Your hand fills to 6 at the opening and at each refill. Hand modifiers add, so with the Cradle Hammer it fills to 5.
- At turn end, before dice bank, you lose 1 VITAE for every card in your hand, Curses and Barnacles included, stopping at 1 VITAE.
- A hand above 6 pays for every card. An empty hand pays nothing.
- It is VITAE lost, not damage taken and not a SACRIFICE: cards that read VITAE lost this combat count it; nothing that reads hits taken or SACRIFICE does. GUARD does not stop it.
- A scrap takes a card out of your hand before the count.

**The Dark-Rule Habit.** The first FREE line of an Attack or Skill card you play each turn lands twice. Spells, Globals and Curses never do, and do not use it up.
- The line runs a second time, reading the fight as it then stands. SACRIFICE and discard costs on it are paid once, and SACRIFICE triggers fire once. Everything it gives happens twice.
- A FREE line that needs a target hits the same one (there is one foe, and you). If the first landing ends the fight, there is no second.
- A FREE line whose condition fails twice still used the turn's doubling. A refused play (TANGLE, a cost you cannot pay) uses nothing.
- One card play: the foe, the Pledge and the card count see one card.
- A rolled gold die showing a mana face is dead: it powers nothing, is not banked and cannot be OVERHEATed. A second gold die from a permanent pair follows the same rule. The surge die and the coveted die are not rolled, so they work as today. Honing the gold die does nothing while the Habit is worn; tempering it helps.

### With upgrades and relics

- An upgraded card doubles under the Hammer or Habit like any card: its printed numbers are the upgraded ones, and the Hammer's cap still holds.
- A card upgraded at the Anvil, honed or tempered dice and relic signatures work as today. Signatures are not card plays: nothing doubles them.
- A worn lane armor still fires on the Hammer's and Habit's landings (for example first-GUARD once, each SACRIFICE per SACRIFICE actually made). A worn lane weapon cannot be worn with an iron weapon.

### The Hammer's cap, in numbers

DEAL scales by body: `base × body / 5`. Player body is 5 + points spent; an Act 1 clear ends near level 21 and the Act Boss is measured at level 30.

Blood for Blood (rare, three upgrades: SACRIFICE X max 21, DEAL 4X) is the largest printed DEAL in the library.

| Case | First landing | Second, uncapped | Second, capped at DEAL 16 | Total, capped |
|---|---|---|---|---|
| Base card (X 12, 3X = 36), body 8 (level 8, even) | 57 | 57 | 25 | 82 |
| Base card, body 34 (level 30, all body) | 244 | 244 | 108 | 352 |
| `+++` (X 21, 4X = 84), body 8 | 134 | 134 | 25 | 159 |
| `+++`, body 34 | 571 | 571 | 108 | 679 (uncapped 1142) |

VULNERABLE and FROZEN raise the first landing but never the cap. Lines with no printed ceiling are worse than Blood for Blood (Full Tally deals the VITAE lost this combat, Weight of Grace deals twice the foe's MERCY, Mended Wrath twice the VITAE healed): the same cap holds them. **The Hammer never adds more than DEAL 16 at your body, once a turn.** 16 is Forfeit Strike's PAID DEAL, the largest single fixed DEAL on an unupgraded attack, so ordinary attacks double in full.

### The trade and the shops

- **At the Anvil** (the smiths' four nodes): one entry, the region's piece, always in stock unless you carry it. Price 40 shillings (`IRON_PRICE`) **and one weapon you carry**, worn or in the satchel, the Opening Blade and other iron included. He keeps it.
- **Steps:** offer, pick the weapon to hand over, confirm (the text names both pieces and says he keeps yours), done. Cancel at any step costs nothing. It is a session verb, so shillings come from the same budget as the other services and the change is applied at claim with them.
- **Where the iron goes:** if you hand over your worn weapon, or wear none, the iron is worn. If you hand over a satchel weapon while wearing one, the iron goes to the satchel. A player with only the worn weapon therefore walks out wearing the iron and is never unarmed.
- **Refusals** (loud, nothing moves): no weapon to hand over; short of 40; you already carry this piece; one iron a visit.
- A weapon handed over is gone for the run. A handed iron piece can be bought again from its smith.
- **The two armors** are an extra entry on Verity Scole's and Mags Prowse's equipment counter, beside the usual random pair, at the counter's price (40), unworn into the satchel, sold while you do not carry them.

### Engine shape

- `EquipmentDiceFields` gains `rule?: EquipmentRule`, one of `scrap-recall`, `bank-two`, `any-order-surge`, `second-die`, `big-hand`, `free-twice`. It sits beside today's trigger, condition, die and special.
- Numbers (cap 16, hand +1 and -1, levy 1, break cost 1) are constants in code, never in the save.
- The worn rules are read once at fight setup into an optional `CombatEncounterState` field, absent with no rule worn, so a fight without iron is byte-for-byte today's.
- The engine calls rule functions at fixed seams; the functions live in three files so chunks can run side by side:
  - `Combat/iron/turn-rules.ts`: scrap, banking, ripening, the Surge chain.
  - `Combat/iron/hand-rules.ts`: the hand target and the turn-end levy.
  - `Combat/iron/play-rules.ts`: the turn-start die gate, the second die, the FREE echo.

### Save compatibility

- **`GAME_STATE_VERSION` does not move.** A bump would make every existing save deletable only. Every added field is optional.
- An old save loads unchanged and keeps its pieces. No piece is granted, swapped or removed on load.
- A saved iron piece stores the rule's name; its numbers come from code, so a later tuning reaches it.

### Art

None is made. The six wear the category glyph (`ItemGlyph`'s fallback). The sprite test gets an explicit list of the six as awaiting art, and fails if a listed id gains a sprite, so the list cannot go stale. **Awaiting T: six pictures.**

### Measurement

A new report, `docs/reports/measured/smiths-iron.md`, written by its own command; `latest.md` and its history are untouched.
- **Loadouts:** the grey pair (control); each iron weapon with the grey armor; each iron armor with the grey weapon.
- **Decks:** the five measured lane test decks. **Spreads:** `even` and `body`. **Fights:** the Act 1 ledger at its levels. 300 runs, seed 1.
- **A piece is too strong** if, against the control on the same deck and spread: the mean win rate over the door fights and the Act Boss rises by more than 10 points; or the mean rounds over all fights fall by more than 25%; or the mean lowest-VITAE p10 over all fights rises by more than 0.15 of max VITAE. For the Hammer, also if any single play takes more than half of a boss's VITAE in more runs than it does without the Hammer by 5 points.
- The report states, per piece, how often its rule fired. A rule that never fired is "not measured", not "fine".
- The report records and flags. It changes no number, no card and no piece: tuning is T's.

### Decisions made upfront

- **Spec 131 (set bonuses) and 134.2 (relic pass) do not conflict.** Sets count lane pieces (`sets.md`: three relics plus the lane's weapon and armor); the six have no lane, so no set, roster check or relic changes. A later T session may add them to a set.
- **The second landing is capped, not the card list.** A rarity limit would still double Full Tally. [T to confirm #1]
- **Costs are paid once** on both doublings. [T to confirm #2]
- **Hand modifiers add** (Harness and Hammer fill to 5) and apply to the opening hand. [T to confirm #3]
- **The Hook with an empty discard does nothing and is not spent.** [T to confirm #4]
- **The Habit deadens only rolled gold dice,** not the surge or coveted die. [T to confirm #5]
- **Only the first die fires its special under the Hammer,** so the Conviction economy does not move. [T to confirm #6]
- **The Opening Blade can be handed over,** behind the confirm step. [T to confirm #7]
- **The Harness charges for every card,** Curses and Barnacles included. [T to confirm #8]
- **The Hammer's second die obeys the colour law.** The dice are locked; no new colour rule.
- No new card, relic, enemy or keyword. Persona and lane run bots do not buy iron (out of scope).

### Shop lines (DRAFT, T writes the real ones)

- Osric Kell: `Osric Kell says, Leave me the old one. Iron is iron and I have none.`
- Amos Wray: `Amos Wray says, A collier's rake. It keeps what is still hot. Give me yours.`
- Jory Hale: `Jory Hale says, Climbing irons. They hold on any rock and they do not forgive a slip.`
- Ivo Bask: `Ivo Bask says, Two thousand and seven. This one strikes twice. Once for the cradle, once for the number.`
- Verity Scole: `Verity Scole says, A salvor's harness. Carry more. What you leave on the rocks you pay for.`
- Mags Prowse: `Mags Prowse says, A brother's habit. It came down the stair without its brother.`

## Contracts

`EquipmentRule` (the six names above), the three rule files' exported functions as 327.1 writes them, and the event kind `iron-fired { rule, itemId, itemName, amount }` for every rule that acts.

## Acceptance

- **A1** The library holds the six pieces with the ids, slots, rules and weapon special above; none is in `EQUIPMENT_LANE`; none appears in the drop pool, the random equipment counter, spare rewards, quest rewards or a lane set count.
- **A2** A save written before this spec, at the same `GAME_STATE_VERSION`, loads unchanged; a fight with no iron worn produces the same state and events as before for the same seed.
- **A3** Hook: tests pin the trade, the empty discard, once a turn, no Conviction and the two paying scraps intact.
- **A4** Rake: tests pin two dice banked, one into a part-full Reserve, none into a full one, and no pips after a round.
- **A5** Irons: tests pin a surge in a non-cycle order, a break on a repeat, 1 Conviction lost, and none at 0.
- **A6** Hand rules: tests pin 6 with the Harness, 4 with the Hammer, 5 with both, the levy per card with its floor at 1 VITAE, and no discard of a hand above the target.
- **A7** Hammer: tests pin costs paid once, DEAL twice, the cap on Blood for Blood `+++` and on Full Tally, once a turn, on both the program path and the grey Strike.
- **A8** Hammer refusals: a Skill, Spell, a wrong-colour die and an attack with no DEAL refuse the second die and spend nothing.
- **A9** Habit: tests pin the FREE line twice with a SACRIFICE paid once, a grey card, a Spell that does not use it up, a dead gold mana face and a working surge die.
- **A10** Trade engine: tests pin the worn-only swap, the satchel swap, each refusal, cancel, and that the weapon count never drops to zero.
- **A11** `bw-t4` and `bc-12` sell their armor beside the usual counter; no other village does; a carried armor is not offered.
- **A12** The Anvil screen at the four nodes offers the iron, picks the weapon, confirms and shows the result; a component test walks it and a screenshot is in the PR.
- **A13** The board reads the four passive rules: the Surge chip's next colours under the Irons, the dead gold die under the Habit, hands of 4 to 6 without clipping, and a log line for every `iron-fired`.
- **A14** The player can add the second die on the board, sees both dice staged and the capped second number before APPLY, and can take it back.
- **A15** The sim's witness uses the Hook, the Hammer, the Irons' order and the Habit's dice; a test shows each rule firing in a seeded fight.
- **A16** `smiths-iron.md` is written with the loadouts, decks and limits above, each piece marked inside or over, with how often its rule fired.

## Open questions

(The calls marked `[T to confirm #n]` above; their defaults stand as T's stand-in for the night.)

## Chunks

Measure: 16 open · 0 closed · next A17

- [ ] **327.1** The rule shape, six pieces, seams and save pin · M · closes A1, A2 · needs — · alias: SI1a
  - Owns: `Items/types.ts`, `Items/equipment.library.ts`, `Items/index.ts`, `index.ts` (additive), `Combat/combat.encounter.types.ts`, the seam calls in `Combat/combat.engine.ts`, the three new `Combat/iron/*.ts` files as pass-throughs, the equipment-library tests; mobile `state/presenters/equipment-effect-line.ts` and its test, the `iron-fired` log case in `combat-encounter.engine.ts`, `components/icons/__tests__/item-sprites.test.ts`.
  - Seams: scrap, turn-end bank, ripen, Surge advance, hand target (opening and refill), turn-end levy, turn start.
- [ ] **327.2** Hook, Rake and Irons · S · closes A3, A4, A5 · needs 327.1 · alias: SI1b
  - Owns: `Combat/iron/turn-rules.ts` and its test.
- [ ] **327.3** Hand sizes and the Harness levy · S · closes A6 · needs 327.1 · alias: SI1c
  - Owns: `Combat/iron/hand-rules.ts` and its test. The levy adds to the program ledger's VITAE lost this combat and this round, never to damage taken.
- [ ] **327.4** The Hammer and the Habit · M · closes A7, A8, A9 · needs 327.1 · alias: SI1d
  - Owns: `Combat/iron/play-rules.ts` and its tests, the play paths of `Combat/combat.engine.ts` (`playCombatCard` and below), `Combat/combat.card-program.ts`.
  - `playCombatCard` gains an optional second die; no other signature moves. A pure "may this card take a second die, and what would it add" is exported for the board.
- [ ] **327.5** The trade and the two armor counters, engine · M · closes A10, A11 · needs 327.1 · alias: SI1e
  - Owns: new `Items/iron-trade.ts` (the node table, the price, the atomic swap), `World/Blacksmith/blacksmith.engine.ts` and `blacksmith.types.ts`, `World/Village/village.engine.ts`, their tests. Not `blacksmith.content.ts`.
- [ ] **327.6** The Anvil's trade on screen · M · closes A12 · needs 327.5 · alias: SI1f
  - Owns: mobile `state/blacksmith/store-actions.ts`, `state/presenters/blacksmith.engine.ts`, `state/presenters/blacksmith.copy.ts`, `state/presenters/village.copy.ts`, `app/blacksmith/`.
  - It adds keeper lines in `.copy.ts` files, so its PR waits for T's merge as game writing.
- [ ] **327.7** The board reads the passive rules · M · closes A13 · needs 327.2, 327.3, 327.4 · alias: SI1g
  - Owns: mobile `state/presenters/combat-encounter.engine.ts`, `state/combat/momentum.ts`, `components/combat/encounter/CombatBoard.tsx`, `CombatEncounterPanel.tsx`.
  - If PR #2164 (326.3) is still open, keep off the files it changes (`FreeFaceMark.tsx`, `state/combat/keywords.ts`).
- [ ] **327.8** The second die on the board · M · closes A14 · needs 327.7 · alias: SI1h
  - Owns: the same mobile files as 327.7, after it.
- [ ] **327.9** The sim witness knows the rules · S · closes A15 · needs 327.2, 327.3, 327.4 · alias: SI1i
  - Owns: `Combat/combat.encounter.sim.ts`, `Combat/combat.sim-policies.ts`, their new tests.
- [ ] **327.10** Measure the six · S · closes A16 · needs 327.9 · alias: SI1j
  - Owns: new `Combat/combat.iron-report.ts`, `CLI/iron-report.cli.ts`, one `package.json` script, `docs/reports/measured/smiths-iron.md`. Not `combat.measured-truth.ts`.
