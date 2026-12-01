# ADR-0015 — Character progression: XP, stat points, die gear, the roster

Status: Accepted (moved from code comments by `/delete-comments`)  
Date: 2026-12-01  
Code: `axiomancer-mechanics/src/Character/` (`index.ts`, `experience.ts`, `dieGear.reducer.ts`, `roster.ts`, `presets.ts`, `types.ts`, `characters.mock.ts`)  

## Decision

- **Ids** come from `getRng()` (8-char base36), so seeded tests are
  deterministic; no `crypto` import, because the engine ships into React Native.
  Pass an id when a test pins `ActiveEffect.sourceId`.
- **XP.** Level 2 costs `EXPERIENCE_BASE`; each later step costs the previous
  times its band's `EXPERIENCE_GROWTH`, so levels come fast, then slow after 20
  and again after 40. `experience` is a running total; `experience.ts` is the
  one place a threshold is computed (level 2 at 70, 5 at 325, 10 at 950, 20 at
  3,582).
- **Stat points.** `allocateStatPoint` raises one base stat, recomputes max
  VITAE (keeping worn bonuses) and grows current VITAE by the delta: not a free
  heal, but never left below a raised ceiling. With no points it returns the
  character unchanged. `previewStatAllocation` exists so the app never copies
  the VITAE formula.
- **Optional and sparse fields.** Run state added after saves existed
  (`combatRewardCards`, `floatingDice`, `bankedSouls`, `dieGear`,
  `bonusTurnDice`, `dieUpgradeLevel`, `cardRemovals`, `characterId`,
  `startingLaneIds`, `devRewardLaneIds`) is optional; absent means none or 0.
  Read `cardRemovals` through `cardRemovalsOf`, so an absent field and a
  migrated 0 answer the same. Floating dice and banked Souls are written back
  at combat end on every outcome. `cardRemovals` counts this run, not this node
  or all runs.
- **Die gear** is its own colour-keyed rail, never `Equipment`. The dice are
  fixed six-siders; all progression is on the gear. HONE adds a mana face (never
  below one miss: a whiff cannot be forged away); TEMPER turns a mana face into a
  special (cap 2 on a coloured die, 1 on the gold). `validateDieGear` is the only
  place caps are checked. A refusal returns the character unchanged with a
  reason. Every write materialises the full four-colour rail, so the frozen
  `DEFAULT_DIE_GEAR` is never mutated. An authored `dieGear` beats the honed
  default from `dieUpgradeLevel`. Act reward dice (`bonusTurnDice`) are extra copies of a colour
  rolled every round on top of the four.
- **Roster.** A character is a starting point: portrait, a starting relic worn
  from the first node, a stat spread totalling `FRESH_RUN_STAT_BUDGET`, two
  starting lanes (registered, not grey, not the relic's, different), and three
  starting lane cards (one per starting lane and one from the relic's lane; no
  Spell or Curse). `characterProblems` checks every rule. A save with
  no `characterId` predates characters and is offered only for deletion.
- **Presets** are dev and CLI shortcuts, not roster characters; each starts on
  two explicit lanes. A preset's stats total what its level can bank (15 at
  level 1 plus `STAT_POINTS_PER_LEVEL` per level after), guarded by the
  "stat curve" test. The level ladder (L1/L15/L30/L50) is kept apart from the
  picker's three archetypes; `getPresetById` searches both.
- **Fixtures.** The fixture player wears the Suppliant's Ring so combat
  fixtures have a signature to spend Conviction on, and has 5/5/5 stats, which
  are neutral under stat scaling, so fixture plays land their printed numbers.
