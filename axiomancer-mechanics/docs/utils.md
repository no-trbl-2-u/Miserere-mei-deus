# Utilities

> Core utility functions used throughout the axiomancer-mechanics engine.
> Math, string, dice rolling, and stat calculation helpers.

## Overview

The `Utils` module provides fundamental utilities used across the engine:

- **Math utilities**: clamp, randomInt, average, sum, min/max, range checks
- **String utilities**: capitalize, formatPercent  
- **Dice system**: createDie, createDieRoll, advantage/disadvantage rolling
- **Max VITAE**: calculateMaxHealth
- **General**: deepClone for immutable operations

All utilities follow the engine's RNG conventions — die rolls use `getRng()` instead of `Math.random` for deterministic testing.

## Public API

### Math utilities

#### `clamp(value: number, min: number, max: number): number`

Constrains a value to a range.

```typescript
clamp(15, 0, 10)  // 10
clamp(-5, 0, 10)  // 0  
clamp(7, 0, 10)   // 7
```

#### `randomInt(min: number, max: number): number`

Generates a random integer in the inclusive range [min, max]. Uses the engine's `getRng()` for consistent seeding.

```typescript
randomInt(1, 6)    // 1-6 (like a d6)
randomInt(10, 20)  // 10-20 inclusive
```

#### `average(...numbers: number[]): number`

Calculates the arithmetic mean of the provided numbers.

```typescript
average(1, 2, 3, 4, 5)  // 3
average()               // 0
```

#### `sum(arr: number[]): number`

Sums all values in an array.

```typescript
sum([1, 2, 3, 4])  // 10
sum([])            // 0
```

#### `max(arr: number[]): number` / `min(arr: number[]): number`

Returns the largest or smallest value in an array.

```typescript
max([1, 5, 3])  // 5
min([1, 5, 3])  // 1
```

#### `inRange(value: number, min: number, max: number): boolean`

Tests if a value falls within an inclusive range.

```typescript
inRange(5, 1, 10)   // true
inRange(15, 1, 10)  // false
```

### String utilities

#### `capitalize(str: string): string`

Capitalizes the first letter of a string.

```typescript
capitalize("hello")  // "Hello"
capitalize("")       // ""
```

#### `formatPercent(value: number, decimals: number = 0): string`

Formats a number as a percentage string.

```typescript
formatPercent(75)      // "75%"
formatPercent(33.333, 1)  // "33.3%"
```

### Dice system

#### `createDie(sides: number, timesRolled: number, func?: (arr: number[]) => number, rng?: Rng)`

Creates a customizable die-rolling function.

```typescript
const d6 = createDie(6, 1);        // Standard d6
const d20Adv = createDie(20, 2, max);  // Advantage: 2d20, keep higher
const d20Dis = createDie(20, 2, min);  // Disadvantage: 2d20, keep lower

d6()       // 1-6
d20Adv()   // 1-20 (best of 2 rolls)
```

#### `createDieRoll(advantage: Advantage)`

Creates a d20 roll with advantage/disadvantage/neutral mechanics following D&D conventions.

```typescript
import { createDieRoll } from 'axiomancer-mechanics';

const neutralRoll = createDieRoll('neutral');      // 1d20
const advRoll = createDieRoll('advantage');        // 2d20, keep higher  
const disRoll = createDieRoll('disadvantage');     // 2d20, keep lower

neutralRoll()  // 1-20
advRoll()      // 1-20 (best of 2)
disRoll()      // 1-20 (worst of 2)
```

#### `determineRollAdvantageModifier(advantage: Advantage): (arr: number[]) => number`

Returns the appropriate function to apply advantage/disadvantage to a roll array.

```typescript
const advMod = determineRollAdvantageModifier('advantage');  // returns max
const neutralMod = determineRollAdvantageModifier('neutral'); // returns sum
const disMod = determineRollAdvantageModifier('disadvantage'); // returns min
```

### Max VITAE

#### `calculateMaxHealth(healthStats: BaseStats): number`

Calculates maximum VITAE from the base stats.

```typescript
const maxHP = calculateMaxHealth({ body: 10, heart: 8, mind: 12 });
// Formula: PLAYER_VITAE_BASE + 12*body + 6*mind + 6*heart
```

### General utilities

#### `deepClone<T>(obj: T): T`

Creates a deep copy of an object using JSON serialization. Does not preserve functions, symbols, undefined values, or circular references.

```typescript
const original = { a: 1, b: { c: 2 } };
const copy = deepClone(original);
copy.b.c = 99;  // original.b.c is still 2
```

## Usage patterns

### RNG consistency

All dice utilities use `getRng()` instead of `Math.random`, ensuring deterministic behavior when the RNG is seeded (critical for testing and replays).

```typescript
// In tests, control the RNG:
import { setRng, mockSequentialRng } from 'axiomancer-mechanics/test-utils';
setRng(mockSequentialRng([1, 2, 3, 4, 5, 6]));

const roll = randomInt(1, 6);  // Will return 1, then 2, then 3...
```

### Max VITAE

`createCharacter` and `allocateStatPoint` both derive `maxHealth` from the
base stats through `calculateMaxHealth` (`allocateStatPoint` adds back any
worn armor relic's `maxHp` bonus):

```typescript
import { calculateMaxHealth } from 'axiomancer-mechanics';

const baseStats = { body: 10, heart: 8, mind: 12 };
const maxHealth = calculateMaxHealth(baseStats);
```

## Testing

Utilities are covered by hermetic tests in `src/Utils/e2e/rng.engine.test.ts` and unit tests throughout the engine. The RNG-dependent functions are tested with controlled `mockFixedRng` and `mockSequentialRng` instances to ensure deterministic behavior.