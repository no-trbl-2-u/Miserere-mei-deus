import { afterEach, describe, expect, it, vi } from 'vitest';

import { createCharacter } from '../../Character';
import { createEnemy } from '../../Enemy';
import { mockSequentialRng } from '../../test-utils';
import { restoreOriginalRng } from '../../test-utils/rng';
import { executeCard } from '../card.engine';
import { Card } from '../types';
import { CombatState } from '../../Combat/types';
afterEach(() => {
    vi.restoreAllMocks();
    restoreOriginalRng();
});

/**
 * Fixtures — these carry no damage magnitude (direct damage lives in the
 * combat-engine-owned `deal` mechanic): the fallacy card applies a DoT, the paradox card a self-buff. Combat-engine-owned verbs (guard etc.) no-op here.
 */
const dotCard: Card = {
    id: 'sk_erode',
    name: 'Test Erosion',
    color: 'body',
    description: 'A wound of reasoning.',
    tier: 1,
    rank: 1,
    cardType: 'spell',
    targetType: 'enemy',
    free: { damage: 1 },
    combatEffects: [{ effectId: 'debuff_poison', appliedTo: 'opponent', intensity: 2, duration: 2 }],
};

const buffCard: Card = {
    id: 'sk_resolve',
    name: 'Self-Resolve',
    color: 'heart',
    description: 'A heartening certainty.',
    tier: 1,
    rank: 1,
    cardType: 'spell',
    targetType: 'self',
    free: { guard: 2 },
    combatEffects: [{ effectId: 'debuff_mark', appliedTo: 'self', intensity: 1, duration: 2 }],
};

const debuffCard: Card = {
    id: 'sk_doubt',
    name: 'Sow Doubt',
    color: 'mind',
    description: 'Plants a seed of doubt.',
    tier: 1,
    rank: 1,
    cardType: 'spell',
    targetType: 'enemy',
    free: { damage: 2 },
    combatEffects: [
        { effectId: 'debuff_poison', appliedTo: 'opponent' },
    ],
};

const fixturePlayer = () => createCharacter({
    name: 'P', level: 1,
    baseStats: { heart: 4, body: 6, mind: 4 },
    knownCards: [dotCard.id, buffCard.id, debuffCard.id],
});

const fixtureEnemy = () => createEnemy({
    id: 'e1', name: 'E', description: 'd', level: 1,
    baseStats: { heart: 3, body: 3, mind: 3 },
    mapName: 'breakwater', logic: 'random',
});

const combatState = (player: CombatState['player'], enemy: CombatState['enemy']): CombatState => ({
    round: 1, player, enemy,
});

const fixtureState = (): CombatState => combatState(fixturePlayer(), fixtureEnemy());

const lookup = (id: string): Card | undefined =>
    [dotCard, buffCard, debuffCard].find(s => s.id === id);

describe('executeCard — no direct HP movement (spec 32 v3)', () => {
    it('an enemy-target card leaves HP untouched', () => {
        mockSequentialRng(0.05); // land the tiered resist roll
        const state = fixtureState();
        const enemyHpBefore = state.enemy.health;
        const { state: next } = executeCard(state, dotCard.id, lookup);

        // HP falls to DoT ticks / payoffs / drips / reflect — never to the play.
        expect(next.enemy.health).toBe(enemyHpBefore);
        // But the affliction lands — the efficient path.
        expect(next.enemy.effects.some(e => e.effectId === 'debuff_poison')).toBe(true);
    });

    it('a self-target card no longer heals from stats; it lands its status', () => {
        mockSequentialRng(0.5);
        const player = fixturePlayer();
        const state = combatState({ ...player, health: player.maxHealth - 10 }, fixtureEnemy());
        const hpBefore = state.player.health;
        const { state: next } = executeCard(state, buffCard.id, lookup);

        expect(next.player.health).toBe(hpBefore); // no stat-scaled self-heal
        expect(next.player.effects.some(e => e.effectId === 'debuff_mark')).toBe(true);
    });
});

describe('executeCard — debuff (effect application)', () => {
    it('routes the effect through the resist pipeline and lands it on the enemy', () => {
        // Tier 2 debuff resist roll → land guaranteed by stubbing nat-2 (low resist roll).
        mockSequentialRng(0.05);
        const state = fixtureState();
        const { state: next, events } = executeCard(state, debuffCard.id, lookup);

        expect(next.enemy.effects.some(e => e.effectId === 'debuff_poison')).toBe(true);
        expect(events.find(e => e.kind === 'effect-applied')).toBeDefined();
    });
});

describe('executeCard — guards', () => {
    it('throws when card is not known', () => {
        const state = fixtureState();
        const player = { ...state.player, knownCards: [] };
        expect(() => executeCard({ ...state, player }, dotCard.id, lookup))
            .toThrow(/not known/);
    });

    it('throws when card id is unknown', () => {
        const state = fixtureState();
        const player = { ...state.player, knownCards: ['sk_unknown'] };
        expect(() => executeCard({ ...state, player }, 'sk_unknown', () => undefined))
            .toThrow(/not found/);
    });

    it('accepts a card owned via combatRewardCards but not knownCards', () => {
        // Reward-pool pickups enter the deck without joining knownCards (they
        // bypass the learning gate). The player-caster guard must treat them as
        // owned — otherwise playing a dealt reward card crashes combat.
        mockSequentialRng(0.05);
        const state = fixtureState();
        const player = { ...state.player, knownCards: [], combatRewardCards: [dotCard.id] };
        expect(() => executeCard({ ...state, player }, dotCard.id, lookup))
            .not.toThrow();
    });
});

