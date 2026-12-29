/**
 * Hermetic E2E: Obadiah Strand, the Creditor, the Lantern Deep's lord and
 * the Act Boss at the Ruined City (`ld-16`). He plays exactly his table:
 * four HP phases on the boss lines, each DANGER opening its phase with its
 * entry line. He lends: Advance puts a Pledge in your hand, a Pledge played
 * FREE raises his DEBT and played PAID lowers it, and his Audit, his Books
 * and every DANGER read it. He opens at DEBT 0. Foreclose takes your banked
 * dice for GUARD; Distrain hits harder for each Pledge you still hold. Then
 * the door fight is fought from the map through all four phases, borrowing
 * on his Pledges through the real card play, and his death line hands over
 * the last piece.
 *
 * Numbers are the table's scaled with `scaleMoveNumber` from the boss's
 * authored level 2 to the node's level; counts (DEBT, Pledges, dice,
 * percentages) stay as printed. Fixed RNG; no disk / network / TTY.
 */

import { describe, it, expect } from 'vitest';

import { Player } from '../../Character/characters.mock';
import type { Character } from '../../Character/types';
import type { Enemy } from '../types';
import { Creditor, DeathBeholder, ENEMY_REGISTRY, Tallyman } from '../enemy.library';
import { PHASE_LINES, PHASES_AUTHORED_LEVEL, enemyPhaseTier } from '../enemy-phases';
import { enemyPhaseKeywords } from '../enemy-keywords';
import { deepClone } from '../../Utils';
import { scaleEnemyToLevel } from '../../World/encounter';
import { LD_ENCOUNTER_FOES } from '../../World/MapEvents/content';
import { createMapState, getMapDefinition, getNodeEventPool } from '../../World';
import { legalMovesFrom } from '../../World/world.reducer';
import { createNewGameState } from '../../Game/game.reducer';
import type { GameState } from '../../Game/types';
import { resolvePastScene } from '../../test-utils/past-scene';
import { PLEDGE_ID } from '../../Cards/library/enemy-curses.cards';
import { canAskMercy } from '../../Combat/combat.mercy-check';
import {
    initializeCombatEncounter, playCombatCard, rollEncounterDice, resolveThreatPhase, threatHits,
} from '../../Combat/combat.engine';
import { scaleMoveNumber } from '../../Combat/combat.threat';
import { carriesDebt, debtOf, pledgesInHand } from '../../Combat/combat.enemy-riders';
import type { CombatEncounterState, CombatManaDie } from '../../Combat/combat.encounter.types';

const rng = (): number => 0.5;

function makePlayer(): Character {
    const p = deepClone(Player);
    p.knownCards = ['grey-strike'];
    p.baseStats = { heart: 5, body: 5, mind: 5 };
    p.health = 5000; p.maxHealth = 5000;
    p.effects = [];
    return p;
}

/** The Ruined City's level (the Deep's pinned door level). */
const DOOR_LEVEL = LD_ENCOUNTER_FOES['ld-16']!.level;
const door: Enemy = { ...scaleEnemyToLevel(Creditor, DOOR_LEVEL), effects: [] };
const c = (n: number) => scaleMoveNumber(n, DOOR_LEVEL, PHASES_AUTHORED_LEVEL.boss);

/** Opens the fight (round 1) with the Creditor about to play `move` (in `phase`, 0 = the opening loop). */
function at(move: string, phase = 0): CombatEncounterState {
    const s = rollEncounterDice(initializeCombatEncounter(makePlayer(), door, ['grey-strike'], 7), rng).state;
    const idx = s.threatPhases.findIndex(p => p.enemyMove?.name === move && p.enemyMove.phase === phase);
    expect(idx, `the Creditor has no ${move} in phase ${phase}`).toBeGreaterThanOrEqual(0);
    return { ...s, currentPhaseIndex: idx, hand: [], reserve: [], guard: 0, conviction: 0 };
}

function foeTurn(s: CombatEncounterState) {
    const res = resolveThreatPhase(s, rng);
    return { lost: s.player.health - res.state.player.health, next: res.state, events: res.events };
}

const withDebt = (s: CombatEncounterState, debt: number): CombatEncounterState =>
    ({ ...s, enemyRiders: { ...s.enemyRiders, debt } });
const pledges = (n: number) => Array.from({ length: n }, (_, i) => ({ uid: `p${i}`, cardId: PLEDGE_ID }));
const die = (id: string): CombatManaDie => ({ id, color: 'wild', face: 'mana', state: 'available', temporary: false });
const vulnerableOn = (e: Enemy): number => e.effects.find(ae => ae.effectId === 'debuff_vulnerable')?.intensity ?? 0;

function shape(foe: Enemy) {
    return (foe.phases ?? []).map(p => ({
        entry: p.entry?.name,
        danger: p.danger && `${p.danger.kind} ${p.danger.name}`,
        moves: p.moves.map(m => `${m.kind} ${m.name}`),
    }));
}

describe('A8 — the Creditor plays exactly his table', () => {
    it('the Act Boss: a boss with the tier, four phases on the boss lines, each DANGER with its entry', () => {
        expect(Creditor).toMatchObject({ difficulty: 'boss', actBoss: true, mapName: 'lantern-deep', maxHealth: 273 });
        expect(enemyPhaseTier(Creditor.difficulty)).toBe('boss');
        expect(Creditor.phases).toHaveLength(PHASE_LINES.boss.length + 1);
        expect(shape(Creditor)).toEqual([
            { entry: undefined, danger: undefined, moves: ['status Advance', 'attack Audit', 'defend The Books'] },
            {
                entry: 'HE READS YOU LIKE AN ACCOUNT', danger: 'danger Call the Note',
                moves: ['status Advance', 'attack Audit', 'defend The Books', 'status Compound'],
            },
            { entry: 'FORECLOSURE', danger: 'danger Foreclose', moves: ['status Advance', 'attack Audit', 'attack Distrain'] },
            {
                entry: 'HE TAKES UP THE PLEDGE', danger: "danger Every Lamp's Debt",
                moves: ['attack Audit', 'attack Audit', 'status Advance'],
            },
        ]);
        const [advance, audit, books] = Creditor.phases![0]!.moves;
        expect(advance!.rider).toEqual({ kind: 'pledge-advance', pledges: 1 });
        expect(audit).toMatchObject({ damage: 30, rider: { kind: 'debt-hit', damage: 8 } });
        expect(books).toMatchObject({ ward: 23, rider: { kind: 'debt-ward', ward: 11 } });
        expect(Creditor.phases![1]!.moves[3]!.rider).toEqual({ kind: 'debt-compound', per: 1 });
        expect(Creditor.phases![1]!.danger!.rider).toEqual({ kind: 'debt-call', damage: 15 });
        expect(Creditor.phases![2]!.danger!.rider).toEqual({ kind: 'strip-wreck', conviction: 0, ward: 15 });
        expect(Creditor.phases![2]!.moves[2]).toMatchObject({ damage: 23, rider: { kind: 'pledge-hand-hit', damage: 11 } });
        expect(Creditor.phases![3]!.danger).toMatchObject({
            damage: 60, rider: { kind: 'debt-every-lamp', damage: 23, pct: 50, turns: 2 },
        });
        expect(enemyPhaseKeywords(Creditor)).toEqual(['guard']);
    });

    it('carries a journal and the aftermath lines, and no mercy: the Act Boss is never spared', () => {
        expect(Creditor.description).toBe('He holds the debt of every lamp in the land, and he will lend you more.');
        expect(Creditor.journalEntry?.title).toBe('Obadiah Strand, the Creditor');
        expect(Creditor.mercyLines).toBeUndefined();
        expect(Creditor.mercyEntry).toBeUndefined();
        expect(canAskMercy(Creditor)).toBe(false);
    });

    it('his death line hands you the last piece, however the blow lands', () => {
        for (const line of Object.values(Creditor.finalBlowLines!)) {
            expect(line).toMatch(/pledge/i);
            expect(line).toMatch(/yours|You take it up|You take the pledge/);
        }
    });

    it('carries DEBT from the first turn, and opens at DEBT 0', () => {
        expect(carriesDebt(Creditor)).toBe(true);
        expect(carriesDebt(Tallyman)).toBe(false);
        expect(debtOf(at('Advance'))).toBe(0);
    });
});

describe('A8 — the Creditor\'s moves (at the Ruined City\'s level)', () => {
    it('Advance: a Pledge into your hand, DEBT untouched', () => {
        const res = foeTurn(at('Advance'));
        expect(res.lost).toBe(0);
        expect(pledgesInHand(res.next)).toBe(1);
        expect(debtOf(res.next)).toBe(0);
    });

    it('Audit: 30, +8 per DEBT', () => {
        expect(threatHits(at('Audit'))).toEqual([c(30)]);
        expect(foeTurn(withDebt(at('Audit'), 3)).lost).toBe(c(30) + 3 * c(8));
    });

    it('The Books: GUARD 23, +11 per DEBT', () => {
        expect(foeTurn(at('The Books')).next.enemyWords?.ward).toBe(c(23));
        expect(foeTurn(withDebt(at('The Books'), 2)).next.enemyWords?.ward).toBe(c(23) + 2 * c(11));
    });

    it('Compound: DEBT +1 for each Pledge in your hand', () => {
        const s = { ...withDebt(at('Compound', 1), 1), hand: pledges(2) };
        expect(debtOf(foeTurn(s).next)).toBe(3);
        expect(debtOf(foeTurn(withDebt(at('Compound', 1), 1)).next)).toBe(1);
    });

    it('Distrain: 23, +11 for each Pledge in your hand', () => {
        expect(foeTurn(at('Distrain', 2)).lost).toBe(c(23));
        expect(foeTurn({ ...at('Distrain', 2), hand: pledges(2) }).lost).toBe(c(23) + 2 * c(11));
    });

    it('Call the Note: 15 per DEBT, then DEBT halves (round down)', () => {
        const res = foeTurn(withDebt(at('Call the Note', 1), 5));
        expect(res.lost).toBe(5 * c(15));
        expect(debtOf(res.next)).toBe(2);
        expect(threatHits(at('Call the Note', 1))).toEqual([]);
    });

    it('Foreclose: takes every banked die, GUARD 15 per die; with none banked, nothing', () => {
        const res = foeTurn({ ...at('Foreclose', 2), reserve: [die('a'), die('b'), die('c')], conviction: 3 });
        expect(res.lost).toBe(0);
        expect(res.next.reserve ?? []).toEqual([]);
        expect(res.next.enemyWords?.ward).toBe(3 * c(15));
        expect(res.next.conviction).toBe(3);
        const none = foeTurn(at('Foreclose', 2));
        expect(none.next.enemyWords?.ward ?? 0).toBe(0);
    });

    it("Every Lamp's Debt: 60, +23 per DEBT; at DEBT 0, no hit and he is VULNERABLE 50% instead", () => {
        const owed = foeTurn(withDebt(at("Every Lamp's Debt", 3), 2));
        expect(owed.lost).toBe(c(60) + 2 * c(23));
        expect(vulnerableOn(owed.next.enemy)).toBe(0);
        const clear = foeTurn(at("Every Lamp's Debt", 3));
        expect(clear.lost).toBe(0);
        expect(vulnerableOn(clear.next.enemy)).toBe(50);
    });
});

describe('A8 — the Creditor fights at the Ruined City (ld-16)', () => {
    it('the door holds the Creditor, the Act Boss, at the door\'s level; the Death Beholder stays in the library, placed nowhere on the map', () => {
        expect(LD_ENCOUNTER_FOES['ld-16']).toMatchObject({ slug: 'creditor', isBoss: true });
        const entries = getNodeEventPool('northern-continent', 'lantern-deep', 'ld-16')!.entries;
        expect(entries.map(e => (e.payload as { enemySlug?: string }).enemySlug)).toEqual(['creditor']);
        expect(ENEMY_REGISTRY.creditor).toBe(Creditor);
        expect(ENEMY_REGISTRY['death-beholder']).toBe(DeathBeholder);
        expect(Object.values(LD_ENCOUNTER_FOES).some(f => f.slug === 'death-beholder')).toBe(false);
    });

    it('the deep stair waits for him: ld-18 opens only once the Ruined City is won', () => {
        const def = getMapDefinition('northern-continent', 'lantern-deep');
        const standing = (completed: string[]) => ({ ...createMapState(def), currentNode: 'ld-16', completedNodes: completed });
        expect(legalMovesFrom(standing([]))).not.toContain('ld-18');
        expect(legalMovesFrom(standing(['ld-16']))).toContain('ld-18');
    });

    it('fought from the map, through all four phases, borrowing on his Pledges', () => {
        const map = getMapDefinition('northern-continent', 'lantern-deep');
        const fresh = createNewGameState();
        const game: GameState = {
            ...fresh,
            player: { ...fresh.player, health: 5000, maxHealth: 5000, knownCards: ['grey-strike'] },
            world: { ...fresh.world, currentMap: { ...createMapState(map), currentNode: 'ld-16' } },
        };
        const { event } = resolvePastScene(game, () => 0.5);
        expect(event.kind).toBe('encounter');
        if (event.kind !== 'encounter') throw new Error('ld-16');
        const foe = event.encounter.enemies[0]!;
        expect(foe.id).toBe(Creditor.id);
        expect(foe.actBoss).toBe(true);
        expect(foe.level).toBe(DOOR_LEVEL);
        let s = rollEncounterDice(initializeCombatEncounter(game.player, foe, ['grey-strike'], 7), rng).state;

        const entered: number[] = [];
        const stages: string[] = [];
        let maxDebt = 0;
        let borrowed = 0;
        // Each line crossed in turn; every Pledge in hand is played FREE (borrowed).
        for (const line of [...PHASE_LINES.boss, null]) {
            for (let turn = 0; turn < 3; turn++) {
                s = { ...s, phase: 'phase-play' };
                for (const card of s.hand.filter(h => h.cardId === PLEDGE_ID)) {
                    const before = debtOf(s);
                    s = playCombatCard(s, { uid: card.uid }, false, undefined, rng).state;
                    expect(debtOf(s)).toBe(before + 1);
                    borrowed++;
                }
                const res = resolveThreatPhase(s, rng);
                for (const e of res.events) {
                    if (e.kind === 'enemy-phase-entered') entered.push(e.phase);
                    if (e.kind === 'stage-entered') stages.push(e.name);
                }
                s = res.state;
                maxDebt = Math.max(maxDebt, debtOf(s));
                expect(s.phase).not.toBe('complete');
            }
            if (line !== null) s = { ...s, enemy: { ...s.enemy, health: Math.floor(s.enemy.maxHealth * line) } };
        }
        expect(entered).toEqual([1, 2, 3]);
        expect(stages).toEqual(['HE READS YOU LIKE AN ACCOUNT', 'FORECLOSURE', 'HE TAKES UP THE PLEDGE']);
        expect(borrowed).toBeGreaterThanOrEqual(3);
        expect(maxDebt).toBeGreaterThanOrEqual(2);
        expect(s.threatPhases[s.currentPhaseIndex]!.enemyMove?.phase).toBe(3);
        expect(s.player.health).toBeLessThan(5000);
    });
});
