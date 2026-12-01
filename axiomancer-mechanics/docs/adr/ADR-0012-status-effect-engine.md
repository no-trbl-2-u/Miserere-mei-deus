# ADR-0012 — How status effects stack, tick and amplify

- Status: accepted (moved from code comments by `/delete-comments`)
- Date: 2026-12-01
- Code: `axiomancer-mechanics/src/Effects/` (`index.ts`, `types.ts`, `interactions.ts`, `amplification.registry.ts`), `Combat/effects.ts`, `Combat/effect-modifiers.ts`
- Related: `docs/game-model.md` (the numbers players see)

## Decision

### The split

`Effects/` holds pure functions that build and change `ActiveEffect[]`.
Combatant-side helpers (regen, thorns, mark intensity) live in
`Combat/effects.ts`. `lookupEffect` is the O(1) registry by id.

### Applying

- Stacking modes: `none` (the strongest instance wins; reapplication is
  ignored), `intensity` (intensity grows, capped; duration resets or extends),
  `duration` (base duration adds to what remains).
- `applyEffect` overrides: `intensityDelta` (per application and the starting
  intensity, default 1), `durationMode` `reset` (default) or `additive` (adds
  `durationDelta`, default `intensityDelta`), `uncapped` (skips
  `MAX_EFFECT_INTENSITY`: set on the player's stat-scaled applications; enemy
  applications keep the clamp), `sourceId`.
- `sourceId` answers "who applied this": `player.id` on the card path,
  `actor.id` on the proc path, never equipment (equipment is stat-only), and
  absent for hazards. On a restack the last supplied `sourceId` wins; an
  omitted one keeps the old.
- `refreshOnStack` (VULNERABLE): a reapplication adds its intensity and
  refreshes the clock to the longer of what is left and what the new one
  brings, never past that.
- POISON ramp reset: an `escalatesPerTurn` DoT re-stamps `appliedAt` on
  reapplication, so the ramp (`round − appliedAt`) restarts while intensity
  climbs. Other effects keep their first `appliedAt`.
- Tiers: 1 auto-applies; 2 is an opposed roll; 3 is repelled only by a
  critical resist (natural 20). Tier 2 and 3 declare `resistedBy` and
  `resistDR`. A tiered cleanse (`maxTier`) leaves effects above that tier.

### Ticking

- A DoT deals `damagePerRound × intensity` as raw VITAE loss and bypasses
  defense. `damageType` is a UI accent only.
- A DoT ticks at round start unless it names an event `trigger`; an
  event-clocked DoT never ticks at the round boundary and is advanced by
  `fireDotTrigger` (`card-played` counts player card plays only).
- POISON ramps: `tick = base × (1 + turnsSurvived × rampFactor)`. BLEED loses 1
  intensity per tick and goes at 0. An effect with the round-end countdown
  turned off ends only by its own decay or the end of combat. Doom (card-local,
  not a keyword) gains 1 intensity each time the enemy acts.
- MARK: every DoT tick on the bearer deals `tickAmplifyFlat × intensity` extra,
  and MARK counts as an affliction for RUPTURE, SOUL and REAP payoffs.
- SHOCK adds flat damage per intensity to each DEAL the bearer takes, before
  VULNERABLE. VULNERABLE multiplies damage taken (`1.5` = +50%), additive
  across the bearer's payloads, uncapped. QUARTER cuts damage the bearer
  deals, additive across stacks.
- A worn stat line folds `maxHp` into max VITAE on equip, and adds heart, body
  and mind at combat start (`wornStatBonus`), so worn stats feed scaling.

### Interactions

- An interaction fires when its primary effect is present (with an optional
  minimum duration), every secondary is present, and the combined intensity
  meets its minimum. Triggered results sort by priority, then id, so the order
  is deterministic.
- Only `amplify_damage` results are consumed (`Combat/effect-modifiers.ts`), so
  the registry uses that type only. Multipliers clamp to
  `INTERACTION_AMPLIFICATION.MAX_DAMAGE_MULTIPLIER`. The registry: POISON +
  BLEED = Hemorrhage; BLEED + MARK = Opened Veins. Every id it names must
  exist in the library (a test fails a dead combo).
