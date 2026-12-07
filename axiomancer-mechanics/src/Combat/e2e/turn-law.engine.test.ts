/**
 * Hermetic E2E — the ROUND-TURN LAW as an engine invariant.
 *
 *   - `startTurn` refuses a SECOND tray roll inside one threat phase: the
 *     tray/draft/turn are untouched and a `turn-law-blocked` event records
 *     the attempt (no re-roll farm for Conviction).
 *   - `resolveThreatPhase` re-arms the law at the phase boundary: the next
 *     phase gets exactly one fresh tray.
 *   - THE WATCH RULE: the law caps TRAY ROLLS, not card plays — a multi-float
 *     turn (ALL floating dice spent in one round) still resolves every float.
 *   - The sim policies play legally: a seeded run produces ZERO
 *     `turn-law-blocked` events (the law never binds on legal play).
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
    initializeCombatEncounter, rollEncounterDice, playCombatCard,
    startTurn, endTurn, resolveThreatPhase,
} from '../combat.engine';
import { SURGE_DIE_PREFIX } from '../combat.upgradeable-dice';
import { runHazardCombatAutoEncounter } from '../../test-utils/combat-autoplay';
import { runOneEncounter } from '../combat.encounter.sim';
import { COMBAT_SIM_POLICY_ORDER } from '../combat.sim-policies';
import type { CombatEncounterState } from '../combat.encounter.types';

afterEach(() => vi.restoreAllMocks());

// One simple DoT card per stance color so a multi-float turn always has a
// color-legal paid play for every float in the tray.
registerSandboxCards([
    {
        id: 'qa-law-heart', name: 'QA Law Heart',
        color: 'heart', description: 'turn-law heart fixture',
        tier: 1, targetType: 'enemy', rank: 1, cardType: 'spell',
        combatEffects: [{ effectId: 'debuff_poison', appliedTo: 'opponent', intensity: 1, duration: 2 }],
    },
    {
        id: 'qa-law-body', name: 'QA Law Body',
        color: 'body', description: 'turn-law body fixture',
        tier: 1, targetType: 'enemy', rank: 1, cardType: 'spell',
        combatEffects: [{ effectId: 'debuff_poison', appliedTo: 'opponent', intensity: 1, duration: 2 }],
    },
    {
        id: 'qa-law-mind', name: 'QA Law Mind',
        color: 'mind', description: 'turn-law mind fixture',
        tier: 1, targetType: 'enemy', rank: 1, cardType: 'spell',
        combatEffects: [{ effectId: 'debuff_confusion', appliedTo: 'opponent', duration: 2 }],
    },
]);

const rng = (): number => 0.5;

function makePlayer(cards: string[], floating: ('heart' | 'body' | 'mind' | 'wild')[] = []): Character {
    const p = deepClone(Player);
    p.knownCards = cards.slice();
    p.baseStats = { heart: 8, body: 8, mind: 8 };
    p.health = 400; p.maxHealth = 400;
    p.effects = [];
    p.floatingDice = floating.slice();
    return p;
}

function makeEnemy(): Enemy {
    const e = deepClone(FloatEye);
    e.id = 'enemy-turn-law-dummy';
    e.health = 500; e.maxHealth = 500; e.effects = [];
    return e;
}

const LAW_DECK = ['qa-law-heart', 'qa-law-heart', 'qa-law-body', 'qa-law-body', 'qa-law-mind', 'qa-law-mind'];

function open(floating: ('heart' | 'body' | 'mind' | 'wild')[] = []): CombatEncounterState {
    let s = initializeCombatEncounter(makePlayer(LAW_DECK, floating), makeEnemy(), LAW_DECK, 7);
    s = rollEncounterDice(s, rng).state;
    return s;
}

describe('Gate 0 — the round-turn law (one tray roll per threat phase)', () => {
    it('refuses a second startTurn inside one phase: tray untouched + turn-law-blocked', () => {
        const s = open();
        expect(s.turnTakenThisPhase).toBe(true); // the opening roll IS the phase's turn

        const second = startTurn(s, rng);
        expect(second.events).toEqual([
            { kind: 'turn-law-blocked', turn: s.turn, phaseIndex: s.currentPhaseIndex },
        ]);
        // The refusal is a no-op on the game state: same tray, same turn.
        expect(second.state.dice).toEqual(s.dice);
        expect(second.state.turn).toBe(s.turn);
    });

    it('kills the Conviction farm: endTurn → startTurn is blocked mid-phase', () => {
        let s = open();
        s = endTurn(s).state; // banks one unspent die (if any) — legal, once
        expect(s.dice).toHaveLength(0);
        const convictionAfterEnd = s.conviction;

        const farmed = startTurn(s, rng);
        expect(farmed.events.map(e => e.kind)).toEqual(['turn-law-blocked']);
        expect(farmed.state.dice).toHaveLength(0); // no fresh tray
        expect(farmed.state.turn).toBe(s.turn);
        // No new dice ⇒ no new special-face Conviction income.
        expect(farmed.state.conviction).toBe(convictionAfterEnd);
    });

    it('resolveThreatPhase re-arms the law: the next phase rolls exactly one fresh tray', () => {
        let s = open();
        const blockedBefore = startTurn(s, rng);
        expect(blockedBefore.events.some(e => e.kind === 'turn-law-blocked')).toBe(true);

        const resolved = resolveThreatPhase(s, rng);
        s = resolved.state;
        expect(s.phase).toBe('phase-play');
        expect(s.turnTakenThisPhase).toBe(false); // re-armed
        expect(s.dice).toHaveLength(0);

        const turnBefore = s.turn;
        const first = startTurn(s, rng);
        expect(first.events.some(e => e.kind === 'turn-dice-rolled')).toBe(true);
        expect(first.state.turn).toBe(turnBefore + 1);
        expect(first.state.turnTakenThisPhase).toBe(true);

        const second = startTurn(first.state, rng);
        expect(second.events.map(e => e.kind)).toEqual(['turn-law-blocked']);
    });

    it('THE WATCH RULE: a multi-float turn still resolves ALL floats in one round', () => {
        let s = open(['heart', 'body', 'mind']);
        expect((s.floatingDice ?? []).map(d => d.color).sort()).toEqual(['body', 'heart', 'mind']);

        // Play one paid card of each GHOST die's colour — all inside the
        // one legal turn (no startTurn between plays; the law is never touched).
        let floatsSpent = 0;
        for (const color of ['heart', 'body', 'mind'] as const) {
            const float = s.dice.find(d => d.floating && d.state === 'available' && d.color === color);
            expect(float).toBeDefined();
            const cardInHand = s.hand
                .map(h => ({ uid: h.uid, cardId: h.cardId }))
                .find(h => h.cardId === `qa-law-${color}`);
            expect(cardInHand).toBeDefined();
            const res = playCombatCard(s, { uid: cardInHand!.uid }, true, float!.id, rng);
            expect(res.events.some(e => e.kind === 'effect-fizzled')).toBe(false);
            expect(res.events.some(e => e.kind === 'floating-die-spent')).toBe(true);
            s = res.state;
            floatsSpent++;
        }
        expect(floatsSpent).toBe(3);
        // The original 3 forged floats are all spent; the sequence (heart ->
        // body -> mind, in chain order) also legitimately completes the spec-33
        // momentum 3-chain, minting ONE SURGE float that this test never
        // spends. Assert the ORIGINAL pool is empty, not the whole array (the
        // surge is a real, separate mechanic this test doesn't exercise further).
        expect((s.floatingDice ?? []).filter(d => !d.id.startsWith(SURGE_DIE_PREFIX))).toHaveLength(0);
        expect(s.round).toBe(1);                      // still the same round
        expect(s.log.some(e => e.kind === 'turn-law-blocked')).toBe(false);
    });

    it('a third, fourth, ... startTurn call is equally refused (no farm, however long)', () => {
        // The refusal is not a one-shot — every subsequent illegal roll inside the phase no-ops.
        let s = open();
        const trayAfterFirstTurn = s.dice;
        for (let i = 0; i < 10; i++) {
            const attempt = startTurn(s, rng);
            expect(attempt.events.every(e => e.kind === 'turn-law-blocked')).toBe(true);
            s = attempt.state;
        }
        expect(s.dice).toEqual(trayAfterFirstTurn);
    });

    it('the live mobile map auto-runner never rolls more than one tray per resolved phase', () => {
        // The auto-runner that drives REAL map encounters obeys the law, not just the sim policies.
        const result = runHazardCombatAutoEncounter(
            makePlayer(LAW_DECK), makeEnemy(), { seed: 11, policy: 'status', maxTurns: 20 },
        );
        expect(result.phaseCount).toBeGreaterThan(1); // a multi-phase fight, not a one-shot

        const trayRolls = result.state.log.filter(e => e.kind === 'turn-dice-rolled').length;
        const resolvedPhases = result.state.phaseResults.length;
        // At most one tray per resolved phase, plus (at most) one for whatever
        // phase was still in progress when the encounter ended.
        expect(trayRolls).toBeLessThanOrEqual(resolvedPhases + 1);
    });

    it('sim policies play legally: zero turn-law-blocked events across seeded runs', () => {
        for (const policy of COMBAT_SIM_POLICY_ORDER) {
            for (const seed of [1, 2, 3, 11]) {
                const p = deepClone(Player);
                const e = deepClone(FloatEye);
                const run = runOneEncounter(p, e, seed, policy);
                expect(run.outcome).toBeDefined();
                // The law never binds on legal play — the guards exist, the
                // policies just never hit them.
                expect({ policy, seed, blocked: run.turnLawBlocked })
                    .toEqual({ policy, seed, blocked: 0 });
            }
        }
    });
});
