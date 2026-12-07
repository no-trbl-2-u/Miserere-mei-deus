/**
 * Hermetic E2E — combat MOMENTUM, engine-native (the null-reset chain
 * `momentumV2`).
 *
 * The chain's own truth table (start / advance / break-to-null / surge) lives
 * in `upgradeable-dice.engine.test.ts`; this file pins:
 *   - a FIZZLED play does NOT advance momentum;
 *   - a FREE line never touches momentum;
 *   - the temporary momentum die never survives to the character save.
 *
 * Pure math + a fixed RNG only; no disk / network / TTY.
 */

import { describe, it, expect, afterEach, vi } from 'vitest';

import { Player } from '../../Character/characters.mock';
import type { Character } from '../../Character/types';
import type { Enemy } from '../../Enemy/types';
import { FloatEye } from '../../Enemy/enemy.library';
import { deepClone } from '../../Utils';
import { registerSandboxCards } from '../../Cards/cards.sandbox';
import {
    initializeCombatEncounter, rollEncounterDice, playCombatCard, getFloatingDiceColors,
} from '../combat.engine';
import { SURGE_DIE_PREFIX } from '../combat.upgradeable-dice';
import { runOneEncounter } from '../combat.encounter.sim';
import { COMBAT_SIM_POLICY_ORDER } from '../combat.sim-policies';
import type { CombatEncounterState } from '../combat.encounter.types';

afterEach(() => vi.restoreAllMocks());

// One riderless spell per stance color, so these fixtures isolate the
// momentum reducer from every other play concern.
registerSandboxCards([
    {
        id: 'qa-wheel-heart', name: 'QA Wheel Heart',
        color: 'heart', description: 'wheel-test heart fixture',
        tier: 1, targetType: 'enemy', rank: 1, cardType: 'spell',
        combatEffects: [{ effectId: 'debuff_poison', appliedTo: 'opponent', intensity: 1, duration: 2 }],
    },
    {
        id: 'qa-wheel-body', name: 'QA Wheel Body',
        color: 'body', description: 'wheel-test body fixture',
        tier: 1, targetType: 'enemy', rank: 1, cardType: 'spell',
        combatEffects: [{ effectId: 'debuff_poison', appliedTo: 'opponent', intensity: 1, duration: 2 }],
    },
    {
        id: 'qa-wheel-mind', name: 'QA Wheel Mind',
        color: 'mind', description: 'wheel-test mind fixture',
        tier: 1, targetType: 'enemy', rank: 1, cardType: 'spell',
        combatEffects: [{ effectId: 'debuff_confusion', appliedTo: 'opponent', duration: 2 }],
    },
    // A FREE-line rider fixture for the regression below
    // ("FREE lines never touch momentum").
    {
        id: 'qa-wheel-free-rider', name: 'QA Wheel Free Rider',
        color: 'heart', description: 'wheel-test FREE-rider fixture',
        tier: 1, targetType: 'enemy', rank: 1, cardType: 'spell',
        combatEffects: [{ effectId: 'debuff_poison', appliedTo: 'opponent', intensity: 1, duration: 2 }],
        free: { applyEffect: { effectId: 'debuff_mark', intensity: 1, duration: 1 } },
    },
]);

const rng = (): number => 0.5;

function makePlayer(cards: string[]): Character {
    const p = deepClone(Player);
    p.knownCards = cards.slice();
    p.baseStats = { heart: 8, body: 8, mind: 8 };
    p.health = 400; p.maxHealth = 400;
    p.effects = [];
    p.floatingDice = [];
    return p;
}

function makeEnemy(): Enemy {
    const e = deepClone(FloatEye);
    e.id = 'enemy-wheel-dummy';
    e.health = 500; e.maxHealth = 500; e.effects = [];
    return e;
}

const WHEEL_DECK = ['qa-wheel-heart', 'qa-wheel-heart', 'qa-wheel-body', 'qa-wheel-body', 'qa-wheel-mind', 'qa-wheel-mind'];

function open(): CombatEncounterState {
    let s = initializeCombatEncounter(makePlayer(WHEEL_DECK), makeEnemy(), WHEEL_DECK, 7);
    s = rollEncounterDice(s, rng).state;
    // Keep-hand rule: the opening hand is 5 cards, one short of the 6-card
    // fixture deck — pin the hand so every wheel scenario (two hearts, one of
    // each stance) is present regardless of which card the shuffle leaves out.
    const pinned = ['qa-wheel-heart', 'qa-wheel-heart', 'qa-wheel-body', 'qa-wheel-mind', 'qa-wheel-body'];
    s = {
        ...s,
        hand: pinned.map((cardId, i) => ({ uid: `w${i}`, cardId })),
        drawPile: ['qa-wheel-mind'],
    };
    return s;
}

/** Plays `cardId`'s PAID line powered by a fresh wild MANA die pinned into
 *  the tray (the rolled faces are left out of it), asserting it LANDED. The
 *  previous pinned die (spent) is dropped first so the tray stays under the
 *  7-object table ceiling and a surge die has room to join. */
function playPaid(s: CombatEncounterState, cardId: string): CombatEncounterState {
    const entry = s.hand.find(h => h.cardId === cardId);
    expect(entry).toBeDefined();
    const dieId = `wheel-wild-${s.log.length}`;
    const powered: CombatEncounterState = {
        ...s,
        dice: [
            ...s.dice.filter(d => !d.id.startsWith('wheel-wild-')),
            { id: dieId, color: 'wild', face: 'mana', state: 'available', temporary: false },
        ],
    };
    const res = playCombatCard(powered, { uid: entry!.uid }, true, dieId, rng);
    expect(res.events.some(e => e.kind === 'card-played')).toBe(true);
    return res.state;
}

describe('Phase 31 — momentum (engine-native)', () => {
    it('a fizzled play does not advance momentum (fizzle-gates-advance correction)', () => {
        let s = open();
        const entry = s.hand.find(h => h.cardId === 'qa-wheel-heart')!;
        // No powering die named — a bottom-action attempt fizzles ("choose a
        // die to power this card"), never pushing card-played.
        const res = playCombatCard(s, { uid: entry.uid }, true, undefined, rng);
        expect(res.events.some(e => e.kind === 'effect-fizzled')).toBe(true);
        expect(res.events.some(e => e.kind === 'card-played')).toBe(false);
        expect(res.state.momentumV2 ?? null).toBeNull();
    });

    it('spec 33 §3 rule 5 regression — a FREE-line play never mutates momentumV2', () => {
        // `applyBoonAndMomentumV2` (the momentum chain) is only
        // invoked on `useBottom` (PAID) plays — a FREE-line
        // rider is structurally momentum-safe already; this proves it rather
        // than just asserting it.
        let s = open();
        s = {
            ...s,
            momentumV2: { color: 'heart', length: 2 },
            hand: [...s.hand, { uid: 'rider-free', cardId: 'qa-wheel-free-rider' }],
        };
        const res = playCombatCard(s, { uid: 'rider-free' }, false, undefined, rng);
        expect(res.events.some(e => e.kind === 'card-played')).toBe(true);
        expect(res.state.momentumV2).toEqual({ color: 'heart', length: 2 });
    });

    it('the momentum die never survives to the character save (getFloatingDiceColors excludes temporary floats)', () => {
        let s = open();
        s = playPaid(s, 'qa-wheel-heart');
        s = playPaid(s, 'qa-wheel-body');
        s = playPaid(s, 'qa-wheel-mind'); // heart → body → mind SURGES
        expect((s.floatingDice ?? []).some(d => d.id.startsWith(SURGE_DIE_PREFIX) && d.temporary)).toBe(true);
        expect(getFloatingDiceColors(s)).toEqual([]);
    });

    it('sim policies never crash on momentum state across every policy and seed', () => {
        for (const policy of COMBAT_SIM_POLICY_ORDER) {
            for (const seed of [1, 2, 3, 11]) {
                const p = deepClone(Player);
                const e = deepClone(FloatEye);
                const run = runOneEncounter(p, e, seed, policy);
                expect(run.outcome).toBeDefined();
            }
        }
    });
});
