/**
 * Blacksmith ("The Anvil") engine — hermetic unit suite.
 *
 * Seeded RNG only; no timers, no network, no Math.random. Covers the upgrade
 * verbs (HONE / TEMPER / gear SWAP), shilling pricing + budget gating,
 * LOUD refusals for cap violations and unaffordable spends, invalid-call
 * no-ops, and the outcome a settled visit hands the host. The bill and the
 * undo have their own suite (`blacksmith-bill.engine.test.ts`).
 */

import { describe, it, expect } from 'vitest';

import {
    createBlacksmithSession,
    beginBlacksmith,
    honeBlacksmith,
    temperBlacksmith,
    swapBlacksmith,
    continueBlacksmithCard,
    billTotal,
    settleBlacksmith,
    ANVIL_VERB_PRICING as P,
} from '../blacksmith.engine';
import { BLACKSMITH_WITNESS_VARIANTS } from '../blacksmith.content';
import { concreteDefaultRail, dieGearMissFaces } from '../../../Character/dieGear.reducer';
import type { BlacksmithSession, BlacksmithVariantOffer } from '../blacksmith.types';

/** A local fixture: the shipped list is empty, the swap verb is still generic machinery. */
const FIXTURE_VARIANT: BlacksmithVariantOffer = Object.freeze({
    id: 'fixture-heart-wide-mana',
    name: 'Fixture Fitting (3 MANA)',
    gear: Object.freeze({ dieColor: 'heart', specialFaces: 1, manaFaces: 3 }),
});

const forging = (budget = 100, variants = [FIXTURE_VARIANT]): BlacksmithSession =>
    beginBlacksmith(createBlacksmithSession(1, concreteDefaultRail(), budget, variants));

describe('blacksmith — lifecycle + invalid calls', () => {
    it('intro → forging only via beginBlacksmith', () => {
        const s = createBlacksmithSession(1, concreteDefaultRail(), 100);
        expect(s.phase).toBe('intro');
        expect(honeBlacksmith(s, 'heart')).toBe(s); // invalid while intro — no-op
        expect(beginBlacksmith(s).phase).toBe('forging');
    });

    it('an unknown swap offer is a silent no-op', () => {
        const s = forging();
        expect(swapBlacksmith(s, 'no-such-variant')).toBe(s);
    });
});

describe('blacksmith — HONE', () => {
    it('charges the shilling price and adds a mana face', () => {
        const s = honeBlacksmith(forging(100), 'heart');
        // A finished work opens no card: the bench stays open for the next one.
        expect(s.phase).toBe('forging');
        expect(s.card).toBeNull();
        expect(billTotal(s)).toBe(P.hone);
        expect(s.budget).toBe(100 - P.hone);
        expect(s.rail.heart.manaFaces).toBe(3);
        expect(dieGearMissFaces(s.rail.heart)).toBe(2);
        expect(s.work.map(w => w.verb)).toEqual(['hone']);
    });

    it('refuses LOUDLY at the 1-miss floor, leaving rail + budget untouched', () => {
        let s = forging(100);
        // Hone wild 3× to the 1-miss floor.
        for (let i = 0; i < 3; i++) {
            s = honeBlacksmith(s, 'wild');
        }
        expect(dieGearMissFaces(s.rail.wild)).toBe(1);
        const refused = honeBlacksmith(s, 'wild');
        expect(refused.phase).toBe('card');
        expect(refused.card?.reason).toMatch(/miss/i);
        expect(refused.work).toEqual(s.work);
        expect(refused.budget).toBe(s.budget);
        expect(refused.rail.wild).toEqual(s.rail.wild);
        // Hearing the smith out returns the visit exactly as it stood.
        expect(continueBlacksmithCard(refused)).toEqual(s);
    });

    it('refuses LOUDLY when the budget cannot cover the price', () => {
        const s = honeBlacksmith(forging(P.hone - 1), 'heart');
        expect(s.phase).toBe('card');
        expect(s.card?.reason).toMatch(/cost/i);
        expect(s.work).toEqual([]);
        expect(s.budget).toBe(P.hone - 1);
    });
});

describe('blacksmith — TEMPER', () => {
    it('upgrades a mana face to a special face', () => {
        const s = temperBlacksmith(forging(100), 'body');
        expect(s.phase).toBe('forging');
        expect(s.rail.body.specialFaces).toBe(2);
        expect(s.rail.body.manaFaces).toBe(1);
        expect(billTotal(s)).toBe(P.temper);
    });

    it('refuses above the colored special cap', () => {
        const s = temperBlacksmith(forging(100), 'mind'); // 2 special
        const refused = temperBlacksmith(s, 'mind');
        expect(refused.phase).toBe('card');
        expect(refused.card?.reason).toMatch(/cap/i);
    });

    it('refuses to temper the wild die past 1 special', () => {
        const refused = temperBlacksmith(forging(100), 'wild');
        expect(refused.phase).toBe('card');
        expect(refused.card?.reason).toMatch(/cap/i);
    });
});

describe('blacksmith — the shipped variant list', () => {
    it('is empty: the +3 fitting is retired and the anvil offers no swap', () => {
        expect(BLACKSMITH_WITNESS_VARIANTS).toEqual([]);
    });
});

describe('blacksmith — SWAP (gear change)', () => {
    it('swaps in an offered variant piece and charges swap price', () => {
        const s = swapBlacksmith(forging(100), FIXTURE_VARIANT.id);
        expect(s.phase).toBe('forging');
        expect(s.rail.heart.manaFaces).toBe(3);
        expect(billTotal(s)).toBe(P.swap);
        expect(s.work.map(w => w.verb)).toEqual(['swap']);
    });
});

describe('blacksmith — the outcome', () => {
    it('accumulates upgrades and hands them over in the one step that closes the visit', () => {
        let s = forging(100);
        s = honeBlacksmith(s, 'heart');
        s = temperBlacksmith(s, 'body');
        s = swapBlacksmith(s, FIXTURE_VARIANT.id);
        expect(s.outcome).toBeNull();
        const done = settleBlacksmith(s);
        expect(done.phase).toBe('done');
        const o = done.outcome!;
        expect(o.honed).toBe(1);
        expect(o.tempered).toBe(1);
        expect(o.swapped).toBe(1);
        expect(o.spent).toBe(P.hone + P.temper + P.swap);
        expect(o.rail.body.specialFaces).toBe(2);
        expect(o.rail.heart.manaFaces).toBe(3);
    });
});
