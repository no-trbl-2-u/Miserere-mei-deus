/**
 * Hermetic E2E — the Lantern Deep's own foes: the Tallyman and
 * the Lampwright play exactly their table's moves.
 *
 *   The Tallyman (normal, `ld-11`): A Chalk 5, +2 per Pledge in your hand ·
 *   S Advance: a Pledge into your hand · D Close the Book GUARD 8, UNBROKEN:
 *   BARNACLE 1 · X (30%) Call It In: 5 per Pledge you played this fight.
 *
 *   The Lampwright (elite, `ld-8`): A Hammer 8 · D Quench GUARD 12; each DEAL
 *   into it returns 2 to you · S Stamp: SHOCK 2 on you · X (60%) Pour the
 *   Cradle: INFERNO 4 on both · X (30%) Number It: 10, +3 per status on him.
 *
 * Each foe fights at its node's level, so every number is the table's scaled
 * with `scaleMoveNumber` from its tier's authored level. Counts stay as printed.
 * Fixed RNG; no disk / network / TTY.
 */

import { describe, it, expect } from 'vitest';

import { Player } from '../../Character/characters.mock';
import type { Character } from '../../Character/types';
import type { Enemy } from '../types';
import { Lampwright, Tallyman } from '../enemy.library';
import { PHASES_AUTHORED_LEVEL } from '../enemy-phases';
import { deepClone } from '../../Utils';
import { scaleEnemyToLevel } from '../../World/encounter';
import { LD_ELITE_DRAWS, LD_ENCOUNTER_FOES } from '../../World/MapEvents/content';
import { registerSandboxCards } from '../../Cards/cards.sandbox';
import { PLEDGE_ID } from '../../Cards/library/enemy-curses.cards';
import {
    initializeCombatEncounter, playCombatCard, rollEncounterDice, resolveThreatPhase, threatHits,
} from '../../Combat/combat.engine';
import { canAskMercy } from '../../Combat/combat.mercy-check';
import { scaleMoveNumber } from '../../Combat/combat.threat';
import {
    carriesDebt, countsPledgesPlayed, hotWardOf, pledgesInHand, pledgesPlayedOf, statusesOnFoe,
} from '../../Combat/combat.enemy-riders';
import { initProgramLedger } from '../../Combat/combat.card-program';
import { initElementState } from '../../Combat/combat.elements';
import type { CombatEncounterState, CombatEvent, CombatManaDie } from '../../Combat/combat.encounter.types';

const rng = (): number => 0.5;

registerSandboxCards([
    {
        id: 'qa-deep-strike', name: 'QA Deep Strike', color: 'body',
        description: 'deep fixture', tier: 1, targetType: 'enemy', rank: 1, cardType: 'spell',
        free: { damage: 3 },
    },
    {
        id: 'qa-deep-guard', name: 'QA Deep Guard', color: 'body',
        description: 'deep fixture', tier: 1, targetType: 'self', rank: 1, cardType: 'skill',
        free: { guard: 3 },
    },
]);
const DECK = ['qa-deep-strike'];

function makePlayer(): Character {
    const p = deepClone(Player);
    p.knownCards = DECK.slice();
    p.baseStats = { heart: 5, body: 5, mind: 5 };
    p.health = 500; p.maxHealth = 500;
    p.effects = [];
    return p;
}

const TALLY_LEVEL = LD_ENCOUNTER_FOES['ld-11']!.level;
const LAMP_LEVEL = LD_ELITE_DRAWS['ld-8']!.find(f => f.slug === 'lampwright')!.level;
const tally: Enemy = { ...scaleEnemyToLevel(Tallyman, TALLY_LEVEL), effects: [] };
const lamp: Enemy = { ...scaleEnemyToLevel(Lampwright, LAMP_LEVEL), effects: [] };
const sT = (n: number) => scaleMoveNumber(n, TALLY_LEVEL, PHASES_AUTHORED_LEVEL.normal);
const sL = (n: number) => scaleMoveNumber(n, LAMP_LEVEL, PHASES_AUTHORED_LEVEL.elite);

/** The fight with `foe` about to play `move` (in `phase`, 0 = the opening loop). */
function at(foe: Enemy, move: string, phase = 0): CombatEncounterState {
    const s = rollEncounterDice(initializeCombatEncounter(makePlayer(), foe, DECK, 7), rng).state;
    const idx = s.threatPhases.findIndex(p => p.enemyMove?.name === move && p.enemyMove.phase === phase);
    expect(idx, `${foe.name} has no ${move} in phase ${phase}`).toBeGreaterThanOrEqual(0);
    return { ...s, currentPhaseIndex: idx, hand: [], guard: 0 };
}

const pledge = (uid: string) => ({ uid, cardId: PLEDGE_ID });
const strike = (uid: string) => ({ uid, cardId: 'qa-deep-strike' });
const die = (id: string, color: CombatManaDie['color']): CombatManaDie =>
    ({ id, color, face: 'mana', state: 'available', temporary: false });
const lost = (s: CombatEncounterState) => s.player.health - resolveThreatPhase(s, rng).state.player.health;
const withPlayed = (s: CombatEncounterState, n: number): CombatEncounterState =>
    ({ ...s, enemyRiders: { ...s.enemyRiders, pledgesPlayed: n } });
const ironEvents = (events: readonly CombatEvent[]) =>
    events.filter(e => e.kind === 'enemy-rider' && e.rider === 'hot-ward');

describe('A7 — the Tallyman plays his table', () => {
    it('is a normal of two phases: Chalk, Advance, Close the Book, and Call It In at his 30% line', () => {
        expect(Tallyman.difficulty).toBe('normal');
        expect(canAskMercy(Tallyman)).toBe(true);
        expect(Tallyman.phases).toHaveLength(2);
        expect(Tallyman.phases![0]!.moves.map(m => [m.name, m.kind])).toEqual([
            ['Chalk', 'attack'], ['Advance', 'status'], ['Close the Book', 'defend'],
        ]);
        expect(Tallyman.phases![1]!.danger).toMatchObject({ name: 'Call It In', kind: 'danger' });
        expect(Tallyman.phases![1]!.moves.map(m => m.name)).toEqual(['Chalk', 'Advance', 'Close the Book']);
        expect(Tallyman.portraitAsset).toBe('tallyman');
    });

    it('Chalk: 5, +2 for each Pledge in your hand', () => {
        expect(threatHits(at(tally, 'Chalk'))).toEqual([sT(5)]);
        const two = { ...at(tally, 'Chalk'), hand: [pledge('p1'), pledge('p2')] };
        expect(threatHits(two)).toEqual([sT(5) + 2 * sT(2)]);
        expect(lost(two)).toBe(sT(5) + 2 * sT(2));
    });

    it('Advance: a Pledge goes into your hand, and it keeps no DEBT on its pane', () => {
        const next = resolveThreatPhase(at(tally, 'Advance'), rng).state;
        expect(pledgesInHand(next)).toBe(1);
        expect(carriesDebt(Tallyman)).toBe(false);
        expect(countsPledgesPlayed(Tallyman)).toBe(true);
    });

    it('Close the Book: GUARD 8, and UNBROKEN: BARNACLE 1 armed', () => {
        const next = resolveThreatPhase(at(tally, 'Close the Book'), rng).state;
        expect(next.enemyWords?.ward).toBe(sT(8));
        expect(next.enemyWords?.unbroken).toEqual({ barnacle: 1 });
        expect(Tallyman.phases![0]!.moves[2]!.unbroken).toEqual({ barnacle: 1 });
    });

    it('every Pledge you play counts, FREE or PAID', () => {
        const s = { ...at(tally, 'Chalk'), hand: [pledge('p1'), pledge('p2')], dice: [die('d1', 'mind')] };
        const lent = playCombatCard(s, { uid: 'p1' }, false, undefined, rng).state;
        expect(pledgesPlayedOf(lent)).toBe(1);
        const repaid = playCombatCard(lent, { uid: 'p2' }, true, 'd1', rng).state;
        expect(pledgesPlayedOf(repaid)).toBe(2);
    });

    it('Call It In: 5 for each Pledge you played this fight; none played, no hit', () => {
        const owed = withPlayed(at(tally, 'Call It In', 1), 3);
        expect(threatHits(owed)).toEqual([3 * sT(5)]);
        expect(lost(owed)).toBe(3 * sT(5));
        expect(threatHits(at(tally, 'Call It In', 1))).toEqual([]);
        expect(lost(at(tally, 'Call It In', 1))).toBe(0);
    });
});

describe('A7 — the Lampwright plays his table', () => {
    it('is an elite of three phases: Hammer, Quench, Stamp, then Pour the Cradle at 60% and Number It at 30%', () => {
        expect(Lampwright.difficulty).toBe('elite');
        expect(canAskMercy(Lampwright)).toBe(true);
        expect(Lampwright.phases).toHaveLength(3);
        for (const p of Lampwright.phases!) {
            expect(p.moves.map(m => [m.name, m.kind])).toEqual([['Hammer', 'attack'], ['Quench', 'defend'], ['Stamp', 'status']]);
        }
        expect(Lampwright.phases![1]!.danger).toMatchObject({ name: 'Pour the Cradle', kind: 'danger' });
        expect(Lampwright.phases![2]!.danger).toMatchObject({ name: 'Number It', kind: 'danger' });
        expect(Lampwright.portraitAsset).toBe('lampwright');
    });

    it('Hammer: 8', () => {
        expect(threatHits(at(lamp, 'Hammer'))).toEqual([sL(8)]);
        expect(lost(at(lamp, 'Hammer'))).toBe(sL(8));
    });

    it('Stamp: SHOCK 2 on you', () => {
        const res = resolveThreatPhase(at(lamp, 'Stamp'), rng);
        expect(res.events).toContainEqual({ kind: 'enemy-word', word: 'shock', op: 'gained', amount: 2 });
        expect(res.state.player.effects.find(e => e.effectId === 'debuff_shock')?.intensity).toBe(2);
    });

    it('Pour the Cradle: INFERNO 4 on both sides', () => {
        const res = resolveThreatPhase(at(lamp, 'Pour the Cradle', 1), rng);
        expect(res.state.program?.el).toMatchObject({ infFoe: 4, infSelf: 4 });
    });

    it('Number It: 10, +3 for each status on him', () => {
        expect(threatHits(at(lamp, 'Number It', 2))).toEqual([sL(10)]);
        const s = at(lamp, 'Number It', 2);
        const marked: CombatEncounterState = {
            ...s,
            enemy: {
                ...s.enemy,
                effects: [{ effectId: 'debuff_vulnerable', intensity: 25, remainingDuration: 2, appliedAt: 1, sourceId: 'player' } as Enemy['effects'][number]],
            },
            program: { ...initProgramLedger(), leechTurns: 2, leechPotency: 1, el: { ...initElementState(), infFoe: 3 } },
        };
        expect(statusesOnFoe(marked)).toBe(3);
        expect(threatHits(marked)).toEqual([sL(10) + 3 * sL(3)]);
    });
});

describe('A7 — hot GUARD: each DEAL into the Lampwright\'s Quench returns 2', () => {
    /** Quench has fired: his GUARD is up and hot, and it is your turn. */
    function quenched(): CombatEncounterState {
        const res = resolveThreatPhase(at(lamp, 'Quench'), rng).state;
        return { ...res, phase: 'phase-play', hand: [strike('c1'), strike('c2')] };
    }

    it('Quench: GUARD 12, and the iron is hot until his next turn', () => {
        const s = quenched();
        expect(s.enemyWords?.ward).toBe(sL(12));
        expect(hotWardOf(s)).toBe(sL(2));
    });

    it('each DEAL the GUARD soaks costs you its VITAE, past your GUARD', () => {
        const s = { ...quenched(), guard: 50 };
        const one = playCombatCard(s, { uid: 'c1' }, false, undefined, rng);
        expect(one.state.enemyWords!.ward).toBeLessThan(sL(12));
        expect(one.state.player.health).toBe(s.player.health - sL(2));
        expect(one.state.guard).toBe(50);
        expect(ironEvents(one.events)).toEqual([{ kind: 'enemy-rider', rider: 'hot-ward', amount: sL(2) }]);
        const two = playCombatCard(one.state, { uid: 'c2' }, false, undefined, rng);
        expect(two.state.player.health).toBe(s.player.health - 2 * sL(2));
    });

    it('a play that deals nothing into the GUARD costs nothing', () => {
        const s = { ...quenched(), hand: [{ uid: 'g1', cardId: 'qa-deep-guard' }] };
        const res = playCombatCard(s, { uid: 'g1' }, false, undefined, rng);
        expect(res.state.player.health).toBe(s.player.health);
        expect(ironEvents(res.events)).toEqual([]);
    });

    it('once the GUARD is gone the iron touches nothing', () => {
        const s = { ...quenched(), enemyWords: { ...quenched().enemyWords!, ward: 0 } };
        expect(hotWardOf(s)).toBe(0);
        const res = playCombatCard(s, { uid: 'c1' }, false, undefined, rng);
        expect(res.state.player.health).toBe(s.player.health);
    });

    it('the iron cools at his next turn', () => {
        const s = quenched();
        const after = resolveThreatPhase({ ...s, phase: 'phase-play' }, rng).state;
        expect(after.enemyRiders?.hotWard).toBeUndefined();
    });

    it('a GUARD that is not hot burns nobody (the Tallyman\'s Close the Book)', () => {
        const res = resolveThreatPhase(at(tally, 'Close the Book'), rng).state;
        const s = { ...res, phase: 'phase-play' as const, hand: [strike('c1')] };
        const played = playCombatCard(s, { uid: 'c1' }, false, undefined, rng);
        expect(played.events.some(e => e.kind === 'enemy-word' && e.word === 'ward' && e.op === 'soaked')).toBe(true);
        expect(played.state.player.health).toBe(s.player.health);
    });

    it('the iron can kill you: at its number or under, the DEAL into it ends the fight in defeat', () => {
        const s = quenched();
        const low = { ...s, player: { ...s.player, health: sL(2) } };
        const res = playCombatCard(low, { uid: 'c1' }, false, undefined, rng);
        expect(res.state.player.health).toBe(0);
        expect(res.state.finalOutcome).toBe('defeat');
        expect(res.events).toContainEqual({ kind: 'combat-ended', outcome: 'defeat' });
    });
});
