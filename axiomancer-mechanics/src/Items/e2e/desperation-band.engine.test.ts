import { describe, it, expect } from 'vitest';

import {
    DESPERATION_HP_FRACTION,
    isDesperate,
    resolveConsumableHeal,
    useConsumableEffect,
} from '../equipment.engine';
import { consumableLibrary } from '../consumable.library';
import { createCharacter } from '../../Character/index';
import { Consumable } from '../types';

const buildPlayer = () => createCharacter({
    name: 'TestDrinker',
    level: 1,
    baseStats: { heart: 4, body: 3, mind: 2 },
});

const at = (hp: number) => ({ ...buildPlayer(), health: hp });

const bandedPotion: Consumable = {
    id: 'csl_banded',
    name: 'Banded Draught',
    description: 'Twenty, or thirty to the badly wounded.',
    category: 'consumable',
    healAmount: 20,
    healAmountBelowHalf: 30,
    quantity: 1,
};

const flatPotion: Consumable = {
    id: 'csl_flat',
    name: 'Flat Draught',
    description: 'Twenty, always.',
    category: 'consumable',
    healAmount: 20,
    quantity: 1,
};

const bandOnlyPotion: Consumable = {
    id: 'csl_band_only',
    name: 'Bandless Draught',
    description: 'A band with nothing under it.',
    category: 'consumable',
    healAmountBelowHalf: 30,
    quantity: 1,
};

const noEffects = () => undefined;

describe('isDesperate', () => {
    it('is true strictly below the threshold', () => {
        expect(isDesperate({ health: 49, maxHealth: 100 })).toBe(true);
        expect(isDesperate({ health: 1, maxHealth: 100 })).toBe(true);
        expect(isDesperate({ health: 0, maxHealth: 100 })).toBe(true);
    });

    it('is FALSE at exactly the threshold — the band is the half below it', () => {
        expect(isDesperate({ health: 50, maxHealth: 100 })).toBe(false);
    });

    it('is false above the threshold', () => {
        expect(isDesperate({ health: 51, maxHealth: 100 })).toBe(false);
        expect(isDesperate({ health: 100, maxHealth: 100 })).toBe(false);
    });

    it('never reads a degenerate record as desperate', () => {
        expect(isDesperate({ health: 0, maxHealth: 0 })).toBe(false);
        expect(isDesperate({ health: 10, maxHealth: -5 })).toBe(false);
    });

    it('uses the documented threshold constant', () => {
        expect(DESPERATION_HP_FRACTION).toBe(0.5);
    });
});

describe('resolveConsumableHeal', () => {
    it('pays the flat amount above the band', () => {
        const player = { health: 100, maxHealth: 100 };
        expect(resolveConsumableHeal(player, bandedPotion))
            .toEqual({ amount: 20, desperate: false });
    });

    it('pays the larger amount inside the band, and flags it', () => {
        const player = { health: 10, maxHealth: 100 };
        expect(resolveConsumableHeal(player, bandedPotion))
            .toEqual({ amount: 30, desperate: true });
    });

    it('pays the flat amount at exactly half', () => {
        const player = { health: 50, maxHealth: 100 };
        expect(resolveConsumableHeal(player, bandedPotion))
            .toEqual({ amount: 20, desperate: false });
    });

    it('is unchanged for a band-less consumable at any HP', () => {
        expect(resolveConsumableHeal({ health: 100, maxHealth: 100 }, flatPotion))
            .toEqual({ amount: 20, desperate: false });
        expect(resolveConsumableHeal({ health: 1, maxHealth: 100 }, flatPotion))
            .toEqual({ amount: 20, desperate: false });
    });

    it('ignores a band with no flat heal under it', () => {
        expect(resolveConsumableHeal({ health: 1, maxHealth: 100 }, bandOnlyPotion))
            .toEqual({ amount: 0, desperate: false });
    });

    it('ignores a non-positive band', () => {
        const zeroBand: Consumable = { ...bandedPotion, healAmountBelowHalf: 0 };
        expect(resolveConsumableHeal({ health: 1, maxHealth: 100 }, zeroBand))
            .toEqual({ amount: 20, desperate: false });
    });
});

describe('useConsumableEffect — desperation band', () => {
    it('heals the flat amount above the band', () => {
        const player = at(buildPlayer().maxHealth);
        const hurt = { ...player, health: player.maxHealth - 5 };
        const result = useConsumableEffect(hurt, bandedPotion, 1, noEffects);
        expect(result.healed).toBe(5);
        expect(result.desperate).toBe(false);
    });

    it('heals the larger amount inside the band and reports desperate', () => {
        const base = buildPlayer();
        const hurt = { ...base, health: 1 };
        const result = useConsumableEffect(hurt, bandedPotion, 1, noEffects);
        const expected = Math.min(base.maxHealth, 1 + 30) - 1;
        expect(result.healed).toBe(expected);
        expect(result.desperate).toBe(true);
    });

    it('reads the band BEFORE healing — a drink that lifts you out still pays desperation rates', () => {
        const base = buildPlayer();
        const justUnderHalf = Math.floor(base.maxHealth / 2) - 1;
        const hurt = { ...base, health: justUnderHalf };
        const result = useConsumableEffect(hurt, bandedPotion, 1, noEffects);

        const expected = Math.min(base.maxHealth, justUnderHalf + 30) - justUnderHalf;
        expect(result.healed).toBe(expected);
        expect(result.desperate).toBe(true);
        expect(result.player.health).toBeGreaterThan(justUnderHalf);
    });

    it('never overheals past maxHealth even on the larger band', () => {
        const base = buildPlayer();
        const hurt = { ...base, health: 1 };
        const huge: Consumable = { ...bandedPotion, healAmountBelowHalf: 9_999 };
        const result = useConsumableEffect(hurt, huge, 1, noEffects);
        expect(result.player.health).toBe(base.maxHealth);
    });

    it('is byte-identical to pre-Phase-96 behaviour for a band-less consumable', () => {
        const base = buildPlayer();
        const hurt = { ...base, health: 1 };
        const result = useConsumableEffect(hurt, flatPotion, 1, noEffects);
        expect(result.healed).toBe(Math.min(base.maxHealth, 1 + 20) - 1);
        expect(result.desperate).toBe(false);
    });

    it('leaves the drinker untouched when the item has no heal payload at all', () => {
        const base = buildPlayer();
        const hurt = { ...base, health: 1 };
        const result = useConsumableEffect(hurt, bandOnlyPotion, 1, noEffects);
        expect(result.healed).toBe(0);
        expect(result.desperate).toBe(false);
        expect(result.player.health).toBe(1);
    });
});

describe('consumable library — every healing potion carries the band', () => {
    const HEALERS = [
        'healing-potion',
        'minor-healing-potion',
        'greater-healing-potion',
    ];

    it.each(HEALERS)('%s pays 1.5x its flat heal below half', id => {
        const item = consumableLibrary.find(c => c.id === id);
        expect(item, `${id} missing from the library`).toBeDefined();
        const flat = item!.healAmount!;
        expect(flat).toBeGreaterThan(0);
        expect(item!.healAmountBelowHalf).toBe(flat * 1.5);
    });

    it('leaves every non-healing consumable band-less', () => {
        const stray = consumableLibrary.filter(
            c => (c.healAmountBelowHalf ?? 0) > 0 && !(c.healAmount! > 0),
        );
        expect(stray).toEqual([]);
    });

    it('never bands an item below its own flat heal', () => {
        for (const c of consumableLibrary) {
            if ((c.healAmountBelowHalf ?? 0) > 0) {
                expect(c.healAmountBelowHalf!).toBeGreaterThan(c.healAmount!);
            }
        }
    });
});
