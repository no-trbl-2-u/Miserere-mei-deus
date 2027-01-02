---
date: 2027-01-01
---
## Edit plan/346-vn2-status-rules-and-words.md
~~~ old
| SCOUR | Remove statuses from yourself equal to SCOUR. |
~~~
~~~ new
| SCOUR | Remove statuses from the caster equal to SCOUR. |
~~~

## Edit plan/346-vn2-status-rules-and-words.md
~~~ old
| BLIZZARD | Each attack deals less damage equal to BLIZZARD. BLIZZARD is decremented by 1 each turn. |
~~~
~~~ new
| BLIZZARD | Each attack deals less damage equal to BLIZZARD. BLIZZARD is decremented by 1 each turn after its first. |
~~~

## Edit plan/346-vn2-status-rules-and-words.md
~~~ old
| MERCY | The opponent HEALS equal to MERCY then increase the MERCY stack. Set a timer for 3 turns.
~~~
~~~ new
| MERCY | The opponent HEALS equal to MERCY then increase the MERCY stack. The first MERCY sets a timer for 3 turns.
~~~

## Edit plan/346-vn2-status-rules-and-words.md
~~~ old
| BOON | Powers a card of the die's color and triggers your weapon. |
~~~
~~~ new
| BOON | Powers a card of the die's color and triggers your weapon special, if you wear one. |
~~~

## Add plan/346-vn2-status-rules-and-words.md
~~~ section Three rules T changed on the words PR
T read the words on PR #2543 (2027-01-01) and changed three rules instead of their words. T's words: "SCOUR should remove statuses from the caster equal to SCOUR, regardless of the effect"; "FROZEN is weird, why wouldn't it work with grey cards?"; "PIP, we're going to remove that entire mechanic". UNBROKEN and VULNERABLE keep their words as they are, still untrue of the engine ("Leave Unbroken", "Leave vulnerable"); nothing here changes them.

- **SCOUR** strips any status from the foe that moves, BLIZZARD, MERCY and FROZEN included, up to its number. Today `scour` in `combat.enemy-words.resolve.ts` never takes those three. Each of them counts as one status. Which go first when SCOUR is smaller than what is held: the order it strips in today, with BLIZZARD, FROZEN and MERCY after the rest [T to confirm #1].
- **FROZEN** doubles, and is spent by, the next DEAL of any card, the three greys included. A grey card has no program, so its DEAL takes the plain damage path and never reads the ledger's `frozen` (the program's `deal` in `combat.card-program.ts` and TETHER's hit do). The word stays "Take double damage from the next DEAL." A THORNS answer already doubles and spends it, as the word says.
- **PIP goes.** A Reserve die no longer gains pips and no card gets a pip bonus: the `pips` field, the `die-ripened` and `pips-cashed` events, the pip numbers on the board and the PIP keyword and its gloss all leave. The Reserve itself stays: up to 2 dice held between phases, played later at their face [T to confirm #2]. This lifts "the dice" from this spec's Not changed line for PIP alone. A save or play log carrying `pips` is read without it (a migration in `game.migrate.ts` with a test if saved state holds it; the play-log contract drops the field).
~~~
~~~ acceptance
- **A?scour** SCOUR on a foe holding BLIZZARD, MERCY or FROZEN takes them off, one per point of SCOUR, and the SCOUR row of the definitions test reads true.
- **A?frozen** A grey card's DEAL on a FROZEN foe is doubled and ends FROZEN, PAID or FREE, and the FROZEN row reads true.
- **A?pip** No die gains or spends a pip and no screen or definition shows PIP; an older save still loads.
~~~
~~~ chunks
- [ ] **346.?scour** SCOUR takes any status · S · closes A?scour · needs —
  - alias: VN2q
  - Flip the `UNTRUE:` SCOUR tests in `axiomancer-mechanics/src/Combat/e2e/definitions.engine.test.ts` (BLIZZARD and MERCY, FROZEN) to true ones, and drop SCOUR from the `UNTRUE` map in `axiomancer-mobile/state/__tests__/keywords.definitions.test.ts`.
  - Measure per this spec's Measuring section: the lanes against the foes that SCOUR.
- [ ] **346.?frozen** A grey card's DEAL meets FROZEN · S · closes A?frozen · needs —
  - alias: VN2r
  - The grey Blow's DEAL, PAID and FREE, doubles on FROZEN and spends it, with SHOCK and VULNERABLE after the doubling as on a program card. Flip the `UNTRUE:` grey Blow test and drop FROZEN from the mobile `UNTRUE` map.
- [ ] **346.?pip** PIP leaves the game · M · closes A?pip · needs —
  - alias: VN2s
  - Engine: `combat.dice.ts`, `combat.engine.ts`, `iron/turn-rules.ts`, the encounter types and the play-log contract; mobile: the board's pip marks and the PIP gloss. The PIP tests in the definitions file go, and the `has a row for every registered keyword` test loses PIP. Run the mobile gate (the `@mechanics` alias).
~~~
