/**
 * Hermetic E2E: the Charcoal Wood's own foes. The Night-Seller (a normal at
 * the rock chapel and the east cave) and the Root-Wife (the root graveyard's
 * elite, drawn per run against the Green Jelly) play exactly their tables'
 * moves, in order, with each rider resolved by the engine
 * (`Combat/combat.enemy-riders.ts`). Then every Wood fight node is fought
 * through the map's own event resolver.
 *
 * Numbers are the tables' scaled with `scaleMoveNumber` from the authored
 * level (2 for a normal, 3 for an elite) to the node's level. Fixed RNG; no
 * disk / network / TTY.
 */

import { describe, it, expect } from 'vitest';

import { Player } from '../../Character/characters.mock';
import type { Character } from '../../Character/types';
import type { Enemy } from '../types';
import { ENEMY_REGISTRY, GreenJelly, NightSeller, RootWife } from '../enemy.library';
import { PHASES_AUTHORED_LEVEL } from '../enemy-phases';
import { enemyPhaseKeywords } from '../enemy-keywords';
import { deepClone } from '../../Utils';
import { scaleEnemyToLevel } from '../../World/encounter';
import { payloadDifficulty } from '../../World/encounter-tier';
import { isEliteNode } from '../../World/elite-respawn';
import { CW_ELITE_DRAWS, CW_ENCOUNTER_FOES } from '../../World/MapEvents/content';
import { createMapState, getMapDefinition, getNodeEventPool } from '../../World';
import { createNewGameState } from '../../Game/game.reducer';
import type { GameState } from '../../Game/types';
import { resolvePastScene } from '../../test-utils/past-scene';
import { registerSandboxCards } from '../../Cards/cards.sandbox';
import {
    initializeCombatEncounter, rollEncounterDice, resolveThreatPhase, threatHits,
} from '../../Combat/combat.engine';
import { scaleMoveNumber } from '../../Combat/combat.threat';
import { buriedCards, carriesBury, scaleRider } from '../../Combat/combat.enemy-riders';
import { foeInferno, initElementState } from '../../Combat/combat.elements';
import type { CombatEncounterState, CombatEvent } from '../../Combat/combat.encounter.types';

const rng = (): number => 0.5;

registerSandboxCards([
    {
        id: 'qa-wood-free', name: 'QA Wood', color: 'body',
        description: 'wood fixture', tier: 1, targetType: 'enemy', rank: 1, cardType: 'spell',
        free: { damage: 1 },
    },
    {
        id: 'qa-wood-top', name: 'QA Wood Top', color: 'heart',
        description: 'wood fixture, the top of the discard', tier: 1, targetType: 'enemy', rank: 1, cardType: 'spell',
        free: { damage: 1 },
    },
]);
const DECK = ['qa-wood-free'];
const CARD = 'qa-wood-free';
const TOP = 'qa-wood-top';

function makePlayer(): Character {
    const p = deepClone(Player);
    p.knownCards = [CARD, TOP];
    p.baseStats = { heart: 5, body: 5, mind: 5 };
    p.health = 500; p.maxHealth = 500;
    p.effects = [];
    return p;
}

/** The foe as its Wood node fights it. */
function atLevel(foe: Enemy, level: number): Enemy {
    return { ...scaleEnemyToLevel(foe, level), effects: [] };
}

/** Opens the fight with the foe about to play `move` (in `phase`, 0 = the opening loop). */
function at(foe: Enemy, move: string, phase = 0): CombatEncounterState {
    const s = rollEncounterDice(initializeCombatEncounter(makePlayer(), foe, DECK, 7), rng).state;
    const idx = s.threatPhases.findIndex(p => p.enemyMove?.name === move && p.enemyMove.phase === phase);
    expect(idx, `${foe.id} has no ${move} in phase ${phase}`).toBeGreaterThanOrEqual(0);
    return { ...s, currentPhaseIndex: idx, hand: [], guard: 0, conviction: 0 };
}

/** The foe's turn: what the player lost, what the foe healed, and the state after. */
function foeTurn(s: CombatEncounterState, roll: () => number = rng) {
    const res = resolveThreatPhase(s, roll);
    return {
        lost: s.player.health - res.state.player.health,
        healed: res.events.filter((e): e is Extract<CombatEvent, { kind: 'enemy-healed' }> => e.kind === 'enemy-healed')
            .reduce((n, e) => n + e.amount, 0),
        next: res.state, events: res.events,
    };
}

const pile = (n: number) => Array.from({ length: n }, () => CARD);
/** Pinned literal: the scaled numbers below must not follow whatever level the source table holds. */
const LEVEL = 11;
const n3 = (n: number) => scaleMoveNumber(n, LEVEL, PHASES_AUTHORED_LEVEL.normal);
const e3 = (n: number) => scaleMoveNumber(n, LEVEL, PHASES_AUTHORED_LEVEL.elite);

/** Every foe's phases as `kind name` lines, and its DANGERs. */
function shape(foe: Enemy): { moves: string[][]; dangers: (string | undefined)[] } {
    return {
        moves: (foe.phases ?? []).map(p => p.moves.map(m => `${m.kind} ${m.name}`)),
        dangers: (foe.phases ?? []).map(p => p.danger && `${p.danger.kind} ${p.danger.name}`),
    };
}

describe('A3 — the Wood\'s two foes play exactly their tables', () => {
    it('the Night-Seller: Rake the Clamp, Bank, Sell the Night, and The Morning Fee at 30%', () => {
        expect(NightSeller.difficulty).toBe('normal');
        expect(shape(NightSeller)).toEqual({
            moves: [
                ['attack Rake the Clamp', 'defend Bank', 'status Sell the Night'],
                ['attack Rake the Clamp', 'defend Bank', 'status Sell the Night'],
            ],
            dangers: [undefined, 'danger The Morning Fee'],
        });
        const [rake, bank, sell] = NightSeller.phases![0]!.moves;
        expect(rake).toMatchObject({ damage: 6, rider: { kind: 'round-bonus', damage: 2, after: 3 } });
        expect(bank).toMatchObject({ ward: 9, unbroken: { barnacle: 1 } });
        expect(sell!.rider).toEqual({ kind: 'inferno-both', amount: 2 });
        expect(NightSeller.phases![1]!.danger!.rider).toEqual({ kind: 'round-fee', damage: 4, cap: 24 });
        expect(enemyPhaseKeywords(NightSeller)).toEqual(['guard', 'barnacle', 'unbroken']);
    });

    it('the Root-Wife: Grasp, Graft, Bury; Harvest at 60%, Felled for Fire at 30%, and Tend joins the last loop', () => {
        expect(RootWife.difficulty).toBe('elite');
        expect(shape(RootWife)).toEqual({
            moves: [
                ['attack Grasp', 'defend Graft', 'status Bury'],
                ['attack Grasp', 'defend Graft', 'status Bury'],
                ['attack Grasp', 'defend Graft', 'status Bury', 'attack Tend'],
            ],
            dangers: [undefined, 'danger Harvest', 'danger Felled for Fire'],
        });
        const [grasp, graft, bury] = RootWife.phases![0]!.moves;
        expect(grasp).toMatchObject({ damage: 6, rider: { kind: 'seize-if-through', die: 'body' } });
        expect(graft).toMatchObject({ ward: 10, unbroken: { barnacle: 1 } });
        expect(bury!.rider).toEqual({ kind: 'bury', cards: 1 });
        expect(RootWife.phases![1]!.danger!.rider).toEqual({ kind: 'bury-mend', mend: 5, returns: true });
        expect(RootWife.phases![2]!.danger!.rider).toEqual({ kind: 'hoard-return', damage: 4 });
        expect(RootWife.phases![2]!.moves[3]!.rider).toEqual({ kind: 'bury-mend', mend: 3 });
        expect(enemyPhaseKeywords(RootWife)).toEqual(['guard', 'heal', 'seized', 'barnacle', 'unbroken']);
        expect(carriesBury(RootWife)).toBe(true);
        expect(carriesBury(NightSeller)).toBe(false);
    });

    it('the new riders scale their level-bound numbers and keep their counts', () => {
        const x10 = (n: number) => n * 10;
        expect(scaleRider({ kind: 'round-bonus', damage: 2, after: 3 }, x10)).toEqual({ kind: 'round-bonus', damage: 20, after: 3 });
        expect(scaleRider({ kind: 'round-fee', damage: 4, cap: 24 }, x10)).toEqual({ kind: 'round-fee', damage: 40, cap: 240 });
        expect(scaleRider({ kind: 'bury-mend', mend: 5, returns: true }, x10)).toEqual({ kind: 'bury-mend', mend: 50, returns: true });
        expect(scaleRider({ kind: 'bury', cards: 1 }, x10)).toEqual({ kind: 'bury', cards: 1 });
        expect(scaleRider({ kind: 'seize-if-through', die: 'body' }, x10)).toEqual({ kind: 'seize-if-through', die: 'body' });
    });
});

describe('the Night-Seller\'s riders (level 3)', () => {
    const seller = atLevel(NightSeller, LEVEL);

    it('Rake the Clamp: 6, and +2 for every round past the third', () => {
        const s = at(seller, 'Rake the Clamp');
        for (const round of [1, 2, 3]) expect(threatHits({ ...s, round }), `round ${round}`).toEqual([n3(6)]);
        expect(threatHits({ ...s, round: 4 })).toEqual([n3(6) + n3(2)]);
        expect(threatHits({ ...s, round: 7 })).toEqual([n3(6) + n3(2) * 4]);
        expect(foeTurn({ ...s, round: 5 }).lost).toBe(n3(6) + n3(2) * 2);
    });

    it('Bank: GUARD 9 with UNBROKEN BARNACLE 1', () => {
        const res = foeTurn(at(seller, 'Bank'));
        expect(res.lost).toBe(0);
        expect(res.next.enemyWords?.ward).toBe(n3(9));
        expect(res.next.enemyWords?.unbroken).toMatchObject({ barnacle: 1 });
    });

    it('Sell the Night: INFERNO 2 on both sides', () => {
        const res = foeTurn(at(seller, 'Sell the Night'));
        expect(res.lost).toBe(0);
        expect(res.next.program?.el).toMatchObject({ infFoe: 2, infSelf: 2 });
        expect(foeInferno(res.next.program?.el ?? initElementState())).toBeGreaterThan(0);
    });

    it('The Morning Fee: 4 for every round so far, never past 24', () => {
        const s = at(seller, 'The Morning Fee', 1);
        expect(threatHits({ ...s, round: 1 })).toEqual([n3(4)]);
        expect(threatHits({ ...s, round: 3 })).toEqual([n3(4) * 3]);
        expect(threatHits({ ...s, round: 40 })).toEqual([n3(24)]);
        expect(foeTurn({ ...s, round: 2 }).lost).toBe(n3(4) * 2);
    });
});

describe('the Root-Wife\'s riders (level 3, staged as the elite she is)', () => {
    const wife = atLevel(RootWife, LEVEL);
    const SEIZED = { kind: 'enemy-rider', rider: 'seize-if-through', amount: 1 };

    it('Grasp: 6, and SEIZED body only when a hit gets through your GUARD', () => {
        const s = at(wife, 'Grasp');
        expect(threatHits(s)).toEqual([e3(6)]);
        const through = foeTurn(s);
        expect(through.lost).toBe(e3(6));
        expect(through.next.enemyWords?.undertow).toBe('body');
        expect(through.events).toContainEqual(SEIZED);
        const blocked = foeTurn({ ...s, guard: 100 });
        expect(blocked.lost).toBe(0);
        expect(blocked.next.enemyWords?.undertow).toBeUndefined();
        expect(blocked.events).not.toContainEqual(SEIZED);
    });

    it('Grasp holds a second die beside one already SEIZED, and never the same die twice', () => {
        const s = at(wife, 'Grasp');
        const mind = foeTurn({ ...s, enemyWords: { ...s.enemyWords!, undertow: 'mind' } }).next.enemyWords;
        expect(mind).toMatchObject({ undertow: 'mind', undertowAlso: 'body' });
        const again = foeTurn({ ...s, enemyWords: { ...s.enemyWords!, undertow: 'body' } });
        expect(again.next.enemyWords?.undertowAlso).toBeUndefined();
        expect(again.events).not.toContainEqual(SEIZED);
    });

    it('Graft: GUARD 10 with UNBROKEN BARNACLE 1', () => {
        const res = foeTurn(at(wife, 'Graft'));
        expect(res.next.enemyWords?.ward).toBe(e3(10));
        expect(res.next.enemyWords?.unbroken).toMatchObject({ barnacle: 1 });
    });

    it('Bury: the top card of your discard is buried in her, nothing from an empty discard', () => {
        const s = { ...at(wife, 'Bury'), discard: [CARD, CARD, TOP] };
        const res = foeTurn(s);
        expect(res.lost).toBe(0);
        expect(res.next.enemyRiders?.hoard).toEqual([TOP]);
        expect(buriedCards(res.next)).toBe(1);
        expect(res.events).toContainEqual({ kind: 'enemy-rider', rider: 'bury', amount: 1 });
        const empty = foeTurn({ ...s, discard: [] });
        expect(empty.next.enemyRiders?.hoard).toBeUndefined();
        expect(buriedCards(empty.next)).toBe(0);
    });

    it('Harvest: HEAL 5 per buried card, then they come back to your hand', () => {
        const s = at(wife, 'Harvest', 1);
        const hurt = { ...s, enemy: { ...s.enemy, health: 10 }, enemyRiders: { hoard: [CARD, TOP] } };
        const res = foeTurn(hurt);
        expect(res.lost).toBe(0);
        expect(res.healed).toBe(e3(5) * 2);
        expect(res.next.enemyRiders?.hoard).toBeUndefined();
        expect(res.next.hand.map(h => h.cardId)).toEqual(expect.arrayContaining([CARD, TOP]));
        expect(res.events).toContainEqual({ kind: 'enemy-rider', rider: 'bury-mend', amount: 2 });
        // Nothing buried: nothing mended, nothing returned.
        const bare = foeTurn({ ...hurt, enemyRiders: {} });
        expect(bare.healed).toBe(0);
    });

    it('Felled for Fire: 4 per buried card, then they come back to your hand', () => {
        const s = { ...at(wife, 'Felled for Fire', 2), enemyRiders: { hoard: [CARD, CARD, TOP] } };
        expect(threatHits(s)).toEqual([e3(4) * 3]);
        const res = foeTurn(s);
        expect(res.lost).toBe(e3(4) * 3);
        expect(res.next.enemyRiders?.hoard).toBeUndefined();
        expect(res.next.hand.filter(h => h.cardId === TOP)).toHaveLength(1);
    });

    it('Tend: HEAL 3 per buried card, and the buried cards stay buried', () => {
        const s = at(wife, 'Tend', 2);
        const res = foeTurn({ ...s, enemy: { ...s.enemy, health: 10 }, enemyRiders: { hoard: pile(3) } });
        expect(res.lost).toBe(0);
        expect(res.healed).toBe(e3(3) * 3);
        expect(res.next.enemyRiders?.hoard).toEqual(pile(3));
    });
});

describe('A3 — the Wood\'s nodes bind them, and an e2e fights each Wood fight node', () => {
    it('the rock chapel and the east cave hold the Night-Seller at their level', () => {
        for (const id of ['cw-16', 'cw-19']) {
            expect(CW_ENCOUNTER_FOES[id], id).toMatchObject({ slug: 'night-seller', level: LEVEL });
            const pool = getNodeEventPool('coastal-continent', 'charcoal-wood', id)!;
            expect(pool.entries.map(e => (e.payload as { enemySlug?: string }).enemySlug)).toEqual(['night-seller']);
        }
    });

    it('the root graveyard draws the Green Jelly or the Root-Wife, both as elites, a half each', () => {
        expect(CW_ELITE_DRAWS['cw-12']!.map(f => f.slug)).toEqual(['green-jelly', 'root-wife']);
        const entries = getNodeEventPool('coastal-continent', 'charcoal-wood', 'cw-12')!.entries;
        expect(entries.map(e => e.weight)).toEqual([1, 1]);
        for (const e of entries) {
            const p = e.payload as Parameters<typeof payloadDifficulty>[0] & { level?: number; description?: string };
            expect(payloadDifficulty(p)).toBe('elite');
            expect(p.level).toBe(LEVEL);
            expect(p.description).not.toMatch(/green/i);
        }
        expect(isEliteNode('coastal-continent', 'charcoal-wood', 'cw-12')).toBe(true);
    });

    const map = getMapDefinition('coastal-continent', 'charcoal-wood');

    /** The node's fight, answered where the map answers it, with the map's pool roll at `roll`. */
    function fightAt(node: string, roll: number): CombatEncounterState {
        const fresh = createNewGameState();
        const state: GameState = {
            ...fresh,
            player: { ...fresh.player, health: 5000, maxHealth: 5000 },
            world: { ...fresh.world, currentMap: { ...createMapState(map), currentNode: node } },
        };
        const { event } = resolvePastScene(state, () => roll);
        expect(event.kind, node).toBe('encounter');
        if (event.kind !== 'encounter') throw new Error(node);
        return rollEncounterDice(initializeCombatEncounter(state.player, event.encounter.enemies[0]!, undefined, 7), rng).state;
    }

    const fightNodes = map.nodes.filter(n =>
        getNodeEventPool('coastal-continent', 'charcoal-wood', n.id)?.entries[0]?.payload.kind === 'encounter').map(n => n.id);

    it('the Wood\'s fight nodes are the seven the tables name', () => {
        expect([...fightNodes].sort()).toEqual(Object.keys(CW_ENCOUNTER_FOES).sort());
    });

    it('every Wood fight node meets its foe, which plays its turns on the player', () => {
        const met = new Set<string>();
        for (const node of fightNodes) {
            for (const roll of [0.1, 0.9]) {
                let s = fightAt(node, roll);
                const slug = (Object.keys(ENEMY_REGISTRY) as (keyof typeof ENEMY_REGISTRY)[])
                    .find(k => ENEMY_REGISTRY[k].id === s.enemy.id)!;
                met.add(`${node} ${slug}`);
                const row = CW_ELITE_DRAWS[node]?.find(f => f.slug === slug) ?? CW_ENCOUNTER_FOES[node]!;
                expect(row.slug, node).toBe(slug);
                expect(s.enemy.level, node).toBe(row.level);
                const start = s.player.health;
                let fired = 0;
                for (let turn = 0; turn < 4; turn++) {
                    const res = resolveThreatPhase({ ...s, enemy: { ...s.enemy, health: s.enemy.maxHealth } }, rng);
                    fired += res.events.filter(e => e.kind === 'threat-fired').length;
                    s = res.state;
                }
                expect(fired, node).toBe(4);
                expect(s.phase, node).not.toBe('complete');
                expect(s.player.health, node).toBeLessThan(start);
            }
        }
        expect([...met].filter(m => m.startsWith('cw-12 ')).sort()).toEqual(['cw-12 green-jelly', 'cw-12 root-wife']);
        expect(met).toContain('cw-16 night-seller');
        expect(met).toContain('cw-19 night-seller');
    });

    it('the Green Jelly still stands in the library as the root graveyard\'s other draw', () => {
        expect(ENEMY_REGISTRY['green-jelly']).toBe(GreenJelly);
        expect(ENEMY_REGISTRY['root-wife']).toBe(RootWife);
        expect(ENEMY_REGISTRY['night-seller']).toBe(NightSeller);
    });
});
