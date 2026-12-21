/**
 * Lane sets: a lane's three relics, its weapon and its armor are one set of
 * five, and the weapon and armor count toward the lane's reward slots while a
 * relic of that lane is worn (spec 320, A1 to A3).
 *
 * The contract this file pins, against the live libraries:
 *   · one lane relic plus the lane's weapon and armor give 2 lane slots; three
 *     relics plus both give 3 (A1);
 *   · the weapon and armor with no relic of their lane give no lane slots and
 *     open no lane in the pool; a weapon of lane A beside a relic of lane B
 *     gives lane B 1 slot (A1);
 *   · `setProgress` reports the worn count, the total of 5 and whether the
 *     pieces count, and the package root exports it (A2);
 *   · the roster guard fails on a relic with no lane or no signature, and on a
 *     lane missing a piece of its five, and passes on the live libraries (A3).
 */

import { describe, it, expect } from 'vitest';

import * as engine from '../../index';
import { rewardLaneSlots, rollCombatCardRewards, rewardPoolFor, unlockedLaneIds } from '../../Combat/combat.rewards';
import { setProgress, setRosterGaps, wornSetCounts, SET_SIZE } from '../relic-lanes';
import { relicLibrary } from '../relic.library';
import { EQUIPMENT_LANE, equipmentLibrary, greyPair } from '../equipment.library';
import { getCardLane } from '../../Cards/card.lanes';
import { Player } from '../../Character/characters.mock';
import { deepClone } from '../../Utils';
import type { Character } from '../../Character/types';
import type { Equipment } from '../types';

const BLOOD = 'blood-price';
const EMBER = 'elementalist';

const relicsOf = (laneId: string): Equipment[] => relicLibrary.filter(r => r.laneId === laneId).map(r => deepClone(r));
const pieceOf = (laneId: string, slot: 'weapon' | 'armor'): Equipment =>
    deepClone(equipmentLibrary.find(p => p.slot === slot && EQUIPMENT_LANE[p.id] === laneId)!);

const BLOOD_CARDS = new Set(getCardLane(BLOOD)!.cardIds);

/** A player wearing `relics` and the given weapon and armor, starting in `startingLaneIds`. */
function wearer(
    relics: Equipment[],
    weapon: Equipment | null,
    armor: Equipment | null,
    startingLaneIds: string[] = [],
): Character {
    return {
        ...deepClone(Player),
        inventory: [...relics, ...(weapon ? [weapon] : []), ...(armor ? [armor] : [])],
        equipment: { weapon, armor, relics: [...relics, null, null, null].slice(0, 3) },
        startingLaneIds,
        devRewardLaneIds: undefined,
    };
}

const SEEDS = Array.from({ length: 40 }, (_, i) => (i + 1) * 104729);

function seededRng(seed: number): () => number {
    let state = seed % 2147483647 || 1;
    return () => {
        state = (state * 48271) % 2147483647;
        return state / 2147483647;
    };
}

describe('A1 · the weapon and armor count toward the lane slots', () => {
    it('one lane relic with its weapon and armor gives 2 lane slots', () => {
        const p = wearer(relicsOf(BLOOD).slice(0, 1), pieceOf(BLOOD, 'weapon'), pieceOf(BLOOD, 'armor'));
        expect(wornSetCounts(p).get(BLOOD)).toBe(3);
        expect(rewardLaneSlots(p, seededRng(1))).toEqual({ laneId: BLOOD, slots: 2 });
    });

    it('one lane relic alone still gives 1 lane slot', () => {
        const p = wearer(relicsOf(BLOOD).slice(0, 1), null, null);
        expect(rewardLaneSlots(p, seededRng(1))).toEqual({ laneId: BLOOD, slots: 1 });
    });

    it('three relics with the weapon and armor give all 3 lane slots', () => {
        const p = wearer(relicsOf(BLOOD), pieceOf(BLOOD, 'weapon'), pieceOf(BLOOD, 'armor'));
        expect(wornSetCounts(p).get(BLOOD)).toBe(SET_SIZE);
        expect(rewardLaneSlots(p, seededRng(1))).toEqual({ laneId: BLOOD, slots: 3 });
    });

    it('the weapon and armor with no relic of their lane give no slots and open no lane', () => {
        const p = wearer([], pieceOf(BLOOD, 'weapon'), pieceOf(BLOOD, 'armor'), [EMBER]);
        expect(wornSetCounts(p).size).toBe(0);
        expect(rewardLaneSlots(p, seededRng(1))).toBeNull();
        expect(unlockedLaneIds(p)).toEqual([EMBER]);
        expect(rewardPoolFor(p).some(id => BLOOD_CARDS.has(id))).toBe(false);
    });

    it('a weapon of one lane beside a relic of another gives the relic\'s lane 1 slot', () => {
        const p = wearer(relicsOf(EMBER).slice(0, 1), pieceOf(BLOOD, 'weapon'), null);
        expect([...wornSetCounts(p)]).toEqual([[EMBER, 1]]);
        expect(rewardLaneSlots(p, seededRng(1))).toEqual({ laneId: EMBER, slots: 1 });
    });

    it('the grey pair belongs to no set', () => {
        const { weapon, armor } = greyPair();
        const p = wearer(relicsOf(BLOOD).slice(0, 1), weapon, armor);
        expect(rewardLaneSlots(p, seededRng(1))).toEqual({ laneId: BLOOD, slots: 1 });
    });

    it('at the combat reward roll: the full set fills every offer from its lane, beside another starting lane', () => {
        const p = wearer(relicsOf(BLOOD), pieceOf(BLOOD, 'weapon'), pieceOf(BLOOD, 'armor'), [EMBER]);
        for (const seed of SEEDS) {
            const offers = rollCombatCardRewards(p, seededRng(seed));
            expect(offers).toHaveLength(3);
            expect(offers.every(id => BLOOD_CARDS.has(id))).toBe(true);
        }
    });

    it('at the combat reward roll: one relic with the weapon and armor fills the first two offers from its lane', () => {
        const p = wearer(relicsOf(BLOOD).slice(0, 1), pieceOf(BLOOD, 'weapon'), pieceOf(BLOOD, 'armor'), [EMBER]);
        for (const seed of SEEDS) {
            const offers = rollCombatCardRewards(p, seededRng(seed));
            expect(offers.slice(0, 2).every(id => BLOOD_CARDS.has(id))).toBe(true);
        }
    });

    it('at the combat reward roll: the weapon and armor alone offer nothing from their lane', () => {
        const p = wearer([], pieceOf(BLOOD, 'weapon'), pieceOf(BLOOD, 'armor'), [EMBER]);
        for (const seed of SEEDS) {
            expect(rollCombatCardRewards(p, seededRng(seed)).some(id => BLOOD_CARDS.has(id))).toBe(false);
        }
    });
});

describe('A2 · setProgress, the read for screens', () => {
    it('counts relics, weapon and armor, and says whether they count', () => {
        const keyed = wearer(relicsOf(BLOOD).slice(0, 2), pieceOf(BLOOD, 'weapon'), null);
        expect(setProgress(keyed, BLOOD)).toEqual({ laneId: BLOOD, worn: 3, total: 5, counted: true });
        const unkeyed = wearer([], pieceOf(BLOOD, 'weapon'), pieceOf(BLOOD, 'armor'));
        expect(setProgress(unkeyed, BLOOD)).toEqual({ laneId: BLOOD, worn: 2, total: 5, counted: false });
        expect(setProgress(unkeyed, EMBER)).toEqual({ laneId: EMBER, worn: 0, total: 5, counted: false });
    });

    it('is exported from the package root', () => {
        expect(engine.setProgress).toBe(setProgress);
        expect(engine.wornSetCounts).toBe(wornSetCounts);
        expect(engine.SET_SIZE).toBe(5);
    });
});

describe('A3 · the roster guard: every lane is a set of five', () => {
    it('passes on the live libraries', () => {
        expect(setRosterGaps()).toEqual([]);
        expect(setRosterGaps(relicLibrary, equipmentLibrary, EQUIPMENT_LANE)).toEqual([]);
    });

    it('fails on a relic with no lane or no signature', () => {
        const noLane = { ...deepClone(relicLibrary[0]), id: 'fx-no-lane', laneId: undefined };
        const noSig = { ...deepClone(relicLibrary[1]), id: 'fx-no-sig', grantsSignature: undefined };
        expect(setRosterGaps([...relicLibrary, noLane])).toContain('fx-no-lane: no lane');
        expect(setRosterGaps([...relicLibrary, noSig])).toEqual(
            expect.arrayContaining(['fx-no-sig: no signature']),
        );
    });

    it('fails on a lane missing a relic, its weapon or its armor', () => {
        const twoRelics = relicLibrary.filter(r => r.id !== relicsOf(BLOOD)[0].id);
        expect(setRosterGaps(twoRelics)).toEqual([`${BLOOD}: 2 relics, not 3`]);
        const noWeapon = equipmentLibrary.filter(p => p.id !== pieceOf(BLOOD, 'weapon').id);
        expect(setRosterGaps(relicLibrary, noWeapon)).toEqual([`${BLOOD}: 0 weapon, not 1`]);
        const { [pieceOf(EMBER, 'armor').id]: _dropped, ...noArmorLane } = EQUIPMENT_LANE;
        expect(setRosterGaps(relicLibrary, equipmentLibrary, noArmorLane)).toEqual([`${EMBER}: 0 armor, not 1`]);
    });
});
