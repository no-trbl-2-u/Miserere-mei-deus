/**
 * Hermetic E2E — the Act Boss tier, DEBT and the Pledge.
 *
 * A fixture foe carries the tier (`actBoss: true` beside `difficulty: 'boss'`)
 * and every DEBT rider, laid out as the spec's Creditor table so a later
 * chunk can drop the real foe in. No live foe moves here.
 *
 * DEBT is fight state (`enemyRiders.debt`) and opens at 0 whatever the
 * player carries. The Pledge is a foe-placed card: FREE it lends (GUARD 6,
 * DEAL 6, DEBT +1), PAID with any die it repays (DEBT -1, never below 0),
 * unplayed it holds its hand slot, and it can be scrapped. The deep stair
 * (`ld-18`) cannot be reached before the ruined city (`ld-16`) is won.
 *
 * The fixture fights at level 8, so every move number is the table's scaled
 * with `scaleMoveNumber` from the boss's authored level 2. Counts (DEBT,
 * Pledges, percentages) stay as printed. Fixed RNG; no disk / network / TTY.
 */

import { describe, it, expect } from 'vitest';

import { Player } from '../../Character/characters.mock';
import type { Character } from '../../Character/types';
import type { Enemy } from '../types';
import { TollKeeper } from '../enemy.library';
import { PHASE_LINES, PHASES_AUTHORED_LEVEL, enemyPhaseTier } from '../enemy-phases';
import { deepClone } from '../../Utils';
import { scaleEnemyToLevel } from '../../World/encounter';
import { registerSandboxCards } from '../../Cards/cards.sandbox';
import { getCardById } from '../../Cards/cards.library';
import { BARNACLE_ID, PLEDGE_ID } from '../../Cards/library/enemy-curses.cards';
import {
    discardCombatCard, initializeCombatEncounter, playCombatCard, rollEncounterDice, resolveThreatPhase, threatHits,
} from '../../Combat/combat.engine';
import { canAskMercy } from '../../Combat/combat.mercy-check';
import { isCurseCard } from '../../Combat/combat.card-program';
import { scaleMoveNumber } from '../../Combat/combat.threat';
import { CURFEW_REFUSAL, carriesDebt, debtOf, pledgesInHand } from '../../Combat/combat.enemy-riders';
import { TANGLE_FREE_REFUSAL } from '../../Combat/combat.enemy-words';
import type { CombatEncounterState, CombatManaDie } from '../../Combat/combat.encounter.types';
import { getMapDefinition, createMapState } from '../../World/map.registry';
import { legalMovesFrom } from '../../World/world.reducer';

const rng = (): number => 0.5;

registerSandboxCards([
    {
        id: 'qa-act-boss-free', name: 'QA Act Boss', color: 'body',
        description: 'act boss fixture', tier: 1, targetType: 'enemy', rank: 1, cardType: 'spell',
        free: { damage: 1 },
    },
]);
const DECK = ['qa-act-boss-free'];

function makePlayer(currency = 0): Character {
    const p = deepClone(Player);
    p.knownCards = DECK.slice();
    p.baseStats = { heart: 5, body: 5, mind: 5 };
    p.health = 500; p.maxHealth = 500;
    p.effects = [];
    p.currency = currency;
    return p;
}

/** The spec's Creditor table on a fixture foe (Foreclose and Distrain belong to the real foe's chunk). */
const FIXTURE: Enemy = {
    id: 'enemy-qa-act-boss', name: 'QA Act Boss', description: 'fixture', level: 2,
    health: 420, maxHealth: 420, baseStats: { heart: 5, body: 5, mind: 5 },
    mapName: 'lantern-deep', logic: 'boss', difficulty: 'boss', actBoss: true, effects: [],
    phases: [
        {
            moves: [
                { name: 'Advance', kind: 'status', text: 'A Pledge into your hand.', rider: { kind: 'pledge-advance', pledges: 1 } },
                { name: 'Audit', kind: 'attack', text: '8, +2 per DEBT.', damage: 8, rider: { kind: 'debt-hit', damage: 2 } },
                { name: 'The Books', kind: 'defend', text: 'GUARD 6, +3 per DEBT.', ward: 6, rider: { kind: 'debt-ward', ward: 3 } },
            ],
        },
        {
            danger: { name: 'Call the Note', kind: 'danger', text: '4 per DEBT, then DEBT halves.', rider: { kind: 'debt-call', damage: 4 } },
            moves: [
                { name: 'Advance', kind: 'status', text: 'A Pledge into your hand.', rider: { kind: 'pledge-advance', pledges: 1 } },
                { name: 'Compound', kind: 'status', text: 'DEBT +1 per Pledge in your hand.', rider: { kind: 'debt-compound', per: 1 } },
            ],
        },
        {
            danger: { name: 'Foreclose', kind: 'danger', text: 'stand-in', damage: 4 },
            moves: [
                { name: 'Audit', kind: 'attack', text: '8, +2 per DEBT.', damage: 8, rider: { kind: 'debt-hit', damage: 2 } },
            ],
        },
        {
            danger: {
                name: "Every Lamp's Debt", kind: 'danger', text: '16, +6 per DEBT; at DEBT 0, VULNERABLE 50% for 2 turns instead.',
                damage: 16, rider: { kind: 'debt-every-lamp', damage: 6, pct: 50, turns: 2 },
            },
            moves: [
                { name: 'Audit', kind: 'attack', text: '8, +2 per DEBT.', damage: 8, rider: { kind: 'debt-hit', damage: 2 } },
            ],
        },
    ],
};

const boss: Enemy = { ...scaleEnemyToLevel(FIXTURE, 8), effects: [] };
const s8 = (n: number) => scaleMoveNumber(n, 8, PHASES_AUTHORED_LEVEL.boss);

function open(currency = 0): CombatEncounterState {
    return rollEncounterDice(initializeCombatEncounter(makePlayer(currency), boss, DECK, 7), rng).state;
}

/** The fight with the boss about to play `move` (in `phase`, 0 = the opening loop). */
function at(move: string, phase = 0): CombatEncounterState {
    const s = open();
    const idx = s.threatPhases.findIndex(p => p.enemyMove?.name === move && p.enemyMove.phase === phase);
    expect(idx, `the fixture has no ${move} in phase ${phase}`).toBeGreaterThanOrEqual(0);
    return { ...s, currentPhaseIndex: idx, hand: [], guard: 0 };
}

const withDebt = (s: CombatEncounterState, debt: number): CombatEncounterState =>
    ({ ...s, enemyRiders: { ...s.enemyRiders, debt } });
const pledge = (uid: string) => ({ uid, cardId: PLEDGE_ID });
const die = (id: string, color: CombatManaDie['color']): CombatManaDie =>
    ({ id, color, face: 'mana', state: 'available', temporary: false });
const lost = (s: CombatEncounterState) => s.player.health - resolveThreatPhase(s, rng).state.player.health;
const vulnerableOn = (e: Enemy): number => e.effects.find(ae => ae.effectId === 'debuff_vulnerable')?.intensity ?? 0;

describe('A1 — the Act Boss tier', () => {
    it('fights as a boss: four phases on the boss lines, and it never asks for mercy', () => {
        expect(boss.actBoss).toBe(true);
        expect(enemyPhaseTier(boss.difficulty)).toBe('boss');
        expect(boss.phases).toHaveLength(PHASE_LINES.boss.length + 1);
        expect(canAskMercy(boss)).toBe(false);
        // The tier alone refuses mercy, even on a foe staged at another difficulty.
        expect(canAskMercy({ difficulty: 'normal', actBoss: true })).toBe(false);
        expect(canAskMercy({ difficulty: 'normal' })).toBe(true);
    });

    it('carries DEBT; a foe with no DEBT rider does not', () => {
        expect(carriesDebt(boss)).toBe(true);
        expect(carriesDebt(TollKeeper)).toBe(false);
    });

    it('opens at DEBT 0, whatever the player carries', () => {
        expect(debtOf(open(0))).toBe(0);
        expect(debtOf(open(9999))).toBe(0);
        expect(open(9999).enemyRiders?.debt).toBeUndefined();
    });
});

describe('A1 — the Pledge', () => {
    it('is a foe-placed card, not a Curse and outside the player library, that the engine resolves', () => {
        const card = getCardById(PLEDGE_ID)!;
        expect(card).toMatchObject({ name: 'Pledge', color: 'any', free: { guard: 6, damage: 6 } });
        expect(isCurseCard(PLEDGE_ID)).toBe(false);
    });

    it('Advance puts a Pledge in your hand', () => {
        const next = resolveThreatPhase(at('Advance'), rng).state;
        expect(pledgesInHand(next)).toBe(1);
        expect(debtOf(next)).toBe(0);
    });

    it('FREE: GUARD and DEAL, and DEBT +1', () => {
        const s = { ...at('Audit'), hand: [pledge('p1')] };
        const res = playCombatCard(s, { uid: 'p1' }, false, undefined, rng);
        expect(debtOf(res.state)).toBe(1);
        expect(res.state.guard).toBeGreaterThan(0);
        expect(res.state.enemy.health).toBeLessThan(s.enemy.health);
        expect(pledgesInHand(res.state)).toBe(0);
        expect(res.state.discard).toContain(PLEDGE_ID);
    });

    it('FREE lends exactly the printed GUARD 6 and DEAL 6', () => {
        const s = { ...at('Audit'), hand: [pledge('p1')] };
        const res = playCombatCard(s, { uid: 'p1' }, false, undefined, rng);
        expect(res.state.guard).toBe(6);
        expect(s.enemy.health - res.state.enemy.health).toBe(6);
    });

    it('under TANGLE the FREE line is refused, the Pledge stays and DEBT does not move; PAID still works', () => {
        const base = at('Audit');
        const s = { ...base, hand: [pledge('p1')], dice: [die('d1', 'mind')], enemyWords: { ...base.enemyWords!, tangle: 1 } };
        const refused = playCombatCard(s, { uid: 'p1' }, false, undefined, rng);
        expect(refused.events.some(e => e.kind === 'effect-fizzled' && e.message === TANGLE_FREE_REFUSAL)).toBe(true);
        expect(pledgesInHand(refused.state)).toBe(1);
        expect(debtOf(refused.state)).toBe(0);
        const paid = playCombatCard(withDebt(s, 2), { uid: 'p1' }, true, 'd1', rng);
        expect(debtOf(paid.state)).toBe(1);
        expect(pledgesInHand(paid.state)).toBe(0);
    });

    it('under the curfew both lines are refused once its limit is played, and DEBT does not move', () => {
        const base = withDebt({ ...at('Audit'), hand: [pledge('p1')], dice: [die('d1', 'mind')] }, 2);
        const s = { ...base, enemyRiders: { ...base.enemyRiders, curfew: 1, played: 1 } };
        for (const [useBottom, dieId] of [[false, undefined], [true, 'd1']] as const) {
            const res = playCombatCard(s, { uid: 'p1' }, useBottom, dieId, rng);
            expect(res.events.some(e => e.kind === 'effect-fizzled' && e.message === CURFEW_REFUSAL), String(useBottom)).toBe(true);
            expect(pledgesInHand(res.state), String(useBottom)).toBe(1);
            expect(debtOf(res.state), String(useBottom)).toBe(2);
        }
    });

    it('PAID with any die: DEBT -1, the die spent, no damage dealt', () => {
        for (const color of ['heart', 'body', 'mind', 'wild'] as const) {
            const s = withDebt({ ...at('Audit'), hand: [pledge('p1')], dice: [die('d1', color)] }, 2);
            const res = playCombatCard(s, { uid: 'p1' }, true, 'd1', rng);
            expect(debtOf(res.state), color).toBe(1);
            expect(res.state.dice.find(d => d.id === 'd1')?.state, color).not.toBe('available');
            expect(res.state.enemy.health, color).toBe(s.enemy.health);
        }
    });

    it('PAID never takes DEBT below 0', () => {
        const s = { ...at('Audit'), hand: [pledge('p1')], dice: [die('d1', 'mind')] };
        expect(debtOf(playCombatCard(s, { uid: 'p1' }, true, 'd1', rng).state)).toBe(0);
    });

    it('PAID with a body die knocks a Barnacle off, as any card does', () => {
        const s = { ...at('Audit'), hand: [pledge('p1'), { uid: 'b1', cardId: BARNACLE_ID }], dice: [die('d1', 'body')] };
        const res = playCombatCard(s, { uid: 'p1' }, true, 'd1', rng);
        expect(res.state.hand.some(h => h.cardId === BARNACLE_ID)).toBe(false);
    });

    it('unplayed it stays in your hand through the foe turn; it can be scrapped, and the scrap moves no DEBT', () => {
        const s = withDebt({ ...at('Audit'), hand: [pledge('p1')] }, 2);
        const after = resolveThreatPhase(s, rng).state;
        expect(after.hand.some(h => h.uid === 'p1')).toBe(true);
        const scrapped = discardCombatCard({ ...s, phase: 'phase-play' }, 'p1');
        expect(pledgesInHand(scrapped.state)).toBe(0);
        expect(scrapped.state.conviction).toBe(s.conviction + 1);
        expect(debtOf(scrapped.state)).toBe(2);
    });
});

describe('A1 — the DEBT riders', () => {
    it('Audit: 8, +2 per DEBT', () => {
        expect(threatHits(at('Audit'))).toEqual([s8(8)]);
        expect(threatHits(withDebt(at('Audit'), 3))).toEqual([s8(8) + 3 * s8(2)]);
        expect(lost(withDebt(at('Audit'), 3))).toBe(s8(8) + 3 * s8(2));
    });

    it('The Books: GUARD 6, +3 per DEBT', () => {
        expect(resolveThreatPhase(at('The Books'), rng).state.enemyWords?.ward).toBe(s8(6));
        expect(resolveThreatPhase(withDebt(at('The Books'), 2), rng).state.enemyWords?.ward).toBe(s8(6) + 2 * s8(3));
    });

    it('Compound: DEBT +1 per Pledge in your hand', () => {
        const s = withDebt({ ...at('Compound', 1), hand: [pledge('p1'), pledge('p2')] }, 1);
        expect(debtOf(resolveThreatPhase(s, rng).state)).toBe(3);
        expect(debtOf(resolveThreatPhase(withDebt(at('Compound', 1), 1), rng).state)).toBe(1);
    });

    it('Call the Note: 4 per DEBT, then DEBT halves (round down)', () => {
        const s = withDebt(at('Call the Note', 1), 5);
        expect(threatHits(s)).toEqual([5 * s8(4)]);
        expect(lost(s)).toBe(5 * s8(4));
        expect(debtOf(resolveThreatPhase(s, rng).state)).toBe(2);
        expect(threatHits(at('Call the Note', 1))).toEqual([]);
    });

    it("Every Lamp's Debt: 16, +6 per DEBT; at DEBT 0 no hit, and the boss is VULNERABLE 50% instead", () => {
        const owed = withDebt(at("Every Lamp's Debt", 3), 2);
        expect(threatHits(owed)).toEqual([s8(16) + 2 * s8(6)]);
        expect(lost(owed)).toBe(s8(16) + 2 * s8(6));
        expect(vulnerableOn(resolveThreatPhase(owed, rng).state.enemy)).toBe(0);
        const clear = at("Every Lamp's Debt", 3);
        expect(threatHits(clear)).toEqual([]);
        expect(lost(clear)).toBe(0);
        expect(vulnerableOn(resolveThreatPhase(clear, rng).state.enemy)).toBe(50);
    });
});

describe('A1 — the deep stair waits for the Act Boss', () => {
    const def = getMapDefinition('northern-continent', 'lantern-deep');
    const standing = (completed: string[]) => ({ ...createMapState(def), currentNode: 'ld-16', completedNodes: completed });

    it('the ruined city holds its road to the deep stair until its fight is won', () => {
        expect(legalMovesFrom(standing([]))).not.toContain('ld-18');
        expect(legalMovesFrom(standing(['ld-16']))).toContain('ld-18');
    });

    it('the ruined city is the deep stair\'s only way in', () => {
        const ways = def.nodes.filter(n => n.connectedNodes.includes('ld-18')).map(n => n.id);
        expect(ways).toEqual(['ld-16']);
        expect(def.nodes.find(n => n.id === 'ld-18')?.connectedNodes).toEqual([]);
    });
});
