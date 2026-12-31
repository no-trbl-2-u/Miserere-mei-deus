/**
 * Hermetic E2E — the Blood Price trial set and the program runtime it rides.
 *
 * The set's own test (the only test that names its card ids). Pins:
 *   · the set: 30 lane cards (11 red / 8 blue / 11 purple), the grey Curse
 *     kept out of every lane, deck and reward pool, the lane and its 20-card
 *     test deck (built by role: SACRIFICE sources behind every payoff);
 *   · the rulings: SACRIFICE as an unscaled cost with a 1-VITAE floor, WAIVE,
 *     HEAL capped at max VITAE, "heal the damage dealt" unscaled, EXILE, the
 *     Global lifecycle (FREE 3 turn starts, PAID rest of combat; copies
 *     stack as independent instances, experimental), Global triggers, the Curse (cannot be scrapped), TETHER, LEECH
 *     as a stacking debuff (turns and potency), the next-DEAL bonus, the
 *     death ward, the delayed HEAL;
 *   · printed equals applied: every plain line lands the numbers its face
 *     prints, at neutral stats and at raised stats;
 *   · every card has a line that can be played in some state.
 */

import { describe, it, expect } from 'vitest';

import { Player } from '../../Character/characters.mock';
import { Sandbag_01, FloatEye } from '../../Enemy/enemy.library';
import type { Enemy } from '../../Enemy/types';
import { getCardById, cardLibrary } from '../cards.library';
import { CARD_RANK_NAMES, rankToRarity } from '../types';
import { canUpgrade, upgradeCard, upgradeLimit } from '../card-upgrades';
import { programLineBlock, programLineShortfall } from '../../Combat/combat.engine';
import { getCardLane, CARD_LANES } from '../card.lanes';
import { BLOOD_PRICE_SET } from '../library/blood-price.cards';
import { deepClone } from '../../Utils';
import { COMBAT_REWARD_POOL } from '../../Combat/combat.rewards';
import { dropUnknownCardIds } from '../../Game/game.migrate';
import type { GameState } from '../../Game/types';
import {
    initializeCombatEncounter, rollEncounterDice, playCombatCard, discardCombatCard,
    startTurn, resolveThreatPhase, handCards, PROGRAM_KIT, playSignatureSkill, getSignatureSkill,
} from '../../Combat/combat.engine';
import {
    programIllegalReason, programXRange, programDrawFallback, programLineValue,
    programRecordDamage, programRollRound, initProgramLedger, type ProgramLedger,
} from '../../Combat/combat.card-program';
import { runOneEncounter } from '../../Combat/combat.encounter.sim';
import type { CombatEncounterState } from '../../Combat/combat.encounter.types';
import type { BaseStats } from '../../Character/types';

const CURSE = 'bp-curse';
const FILLER = 'grey-strike';
const LANE_CARDS = BLOOD_PRICE_SET.cards.filter(c => c.cardType !== 'curse');
const WILD = { id: 'w', color: 'wild' as const, state: 'available' as const, temporary: false, face: 'mana' as const };

/** A fight against a 500-VITAE sandbag with `hand` in hand, the player at
 *  `vitae`, one wild die on the table. */
function fight(hand: string[], vitae = 100, stats?: BaseStats, foe: Enemy = Sandbag_01): CombatEncounterState {
    const enemy = { ...deepClone(foe), health: 500, maxHealth: 500 };
    const player = { ...deepClone(Player), ...(stats ? { baseStats: stats } : {}) };
    let s = initializeCombatEncounter(player, enemy, [...hand, ...Array(10).fill(FILLER)], 7);
    s = rollEncounterDice(s).state;
    return {
        ...s,
        hand: hand.map((cardId, i) => ({ uid: `t${i}`, cardId })),
        player: { ...s.player, health: vitae },
        dice: [{ ...WILD }],
        reserve: [],
        guard: 0,
        conviction: 0,
    };
}

const vulnerable = (s: CombatEncounterState): number | undefined =>
    s.enemy.effects.find(e => e.effectId === 'debuff_vulnerable')?.intensity;

const play = (s: CombatEncounterState, uid: string, paid: boolean, x?: number): CombatEncounterState =>
    playCombatCard({ ...s, dice: [{ ...WILD }] }, { uid }, paid, paid ? 'w' : undefined, undefined, x).state;

/** The five Curse cards revision 2 cut. */
const CUT = ['bp-e-01a', 'bp-e-05c', 'bp-e-08b', 'bp-m-04c', 'bp-e-09c'];

/** Cards whose lines SACRIFICE (or whose Global does). */
function sacrifices(id: string): boolean {
    return /SACRIFICE (\d|any)/.test(JSON.stringify([
        getCardById(id)?.program?.free?.text, getCardById(id)?.program?.paid?.text, getCardById(id)?.program?.global?.text,
    ]));
}

describe('the Blood Price set', () => {
    it('holds 30 cards (10 red, 9 blue, 11 purple) and the grey Curse', () => {
        expect(LANE_CARDS).toHaveLength(30);
        const by = (c: string) => LANE_CARDS.filter(card => card.color === c).length;
        expect([by('body'), by('mind'), by('heart')]).toEqual([10, 9, 11]);
        expect(getCardById(CURSE)?.cardType).toBe('curse');
        expect(getCardById(CURSE)?.color).toBe('any');
        expect(LANE_CARDS.filter(c => c.cardType === 'global').map(c => c.id).sort())
            .toEqual(['bp-e-03d', 'bp-e-09n', 'bp-m-08d', 'bp-p-10c']);
    });

    it('revision 2: the five Curse cards are gone, five named SACRIFICE cards take their slots', () => {
        for (const id of CUT) expect(getCardById(id), id).toBeUndefined();
        const added = ['bp-e-01n', 'bp-e-05n', 'bp-e-08n', 'bp-e-09n', 'bp-m-04n'];
        expect(added.map(id => getCardById(id)?.name))
            .toEqual(['Bloodletting', 'Open Vein', 'Blood for Blood', 'Crimson Pact', 'Transfusion']);
        for (const id of added) expect(sacrifices(id) || getCardById(id)?.program?.global?.trigger === 'sac', id).toBe(true);
        // No card left in the lane names a Curse.
        for (const card of LANE_CARDS) expect(JSON.stringify(card.program), card.id).not.toMatch(/Curse/);
    });

    it('every lane card carries a real name: none still reads "Blood Price <slot>", and no two library cards share one', () => {
        for (const card of LANE_CARDS) {
            const name = getCardById(card.id)?.name ?? '';
            expect(name, card.id).not.toMatch(/^Blood Price /);
            expect(name.trim().length, card.id).toBeGreaterThan(0);
        }
        const names = cardLibrary.map(c => c.name);
        expect(new Set(names).size).toBe(names.length);
    });

    it('the grey Curse stays defined but sits in no lane, deck or reward pool', () => {
        for (const lane of CARD_LANES) {
            expect(lane.cardIds).not.toContain(CURSE);
            expect(lane.testDeck).not.toContain(CURSE);
        }
        expect(COMBAT_REWARD_POOL).not.toContain(CURSE);
    });

    it('a save that still names a cut card drops it on load', () => {
        const state = {
            version: 0,
            player: { ...deepClone(Player), knownCards: ['bp-e-01a', 'bp-p-01a', 'bp-m-04c'], combatRewardCards: ['bp-e-09c'] },
        } as unknown as GameState;
        const out = dropUnknownCardIds(state);
        expect(out.player.knownCards).toEqual(['bp-p-01a']);
        expect(out.player.combatRewardCards).toEqual([]);
    });

    it('registers the lane with the 30 cards and the 20-card test deck', () => {
        const lane = getCardLane('blood-price');
        expect(lane?.name).toBe('Blood Price');
        expect(lane?.cardIds).toEqual(LANE_CARDS.map(c => c.id));
        expect(lane?.testDeck).toHaveLength(20);
        expect(new Set(lane?.testDeck).size).toBe(20);
        for (const id of lane!.testDeck) expect(lane!.cardIds).toContain(id);
    });

    it('the test deck is built by role: 9+ SACRIFICE cards behind every payoff, 5+ of each colour, no Curse or half-VITAE cards', () => {
        const deck = getCardLane('blood-price')!.testDeck;
        expect(deck.filter(sacrifices).length).toBeGreaterThanOrEqual(9);
        const by = (c: string) => deck.filter(id => getCardById(id)?.color === c).length;
        for (const c of ['body', 'mind', 'heart']) expect(by(c), c).toBeGreaterThanOrEqual(5);
        for (const id of deck) {
            const text = JSON.stringify(getCardById(id)?.program);
            expect(text, id).not.toMatch(/Curse|half VITAE/);
        }
    });

    it('a fight without program cards carries no ledger', () => {
        const plain = initializeCombatEncounter(deepClone(Player), deepClone(Sandbag_01), ['grey-strike', 'grey-ward'], 1);
        expect(plain.program).toBeUndefined();
    });
});

describe('SACRIFICE, WAIVE, HEAL, EXILE', () => {
    it('SACRIFICE is an unscaled cost; DEAL lands its printed number', () => {
        const s = play(fight(['bp-p-01a']), 't0', false);
        expect(s.player.health).toBe(98);
        expect(s.enemy.health).toBe(493);
        expect(s.program!.sacrificePaid).toBe(2);
        expect(s.discard).toContain('bp-p-01a');
    });

    it('a line whose SACRIFICE would leave less than 1 VITAE cannot be played, and says why', () => {
        const before = fight(['bp-p-01a'], 2);
        expect(programIllegalReason(before, 't0', false, PROGRAM_KIT)).toMatch(/below 1 VITAE/);
        const after = playCombatCard(before, { uid: 't0' }, false);
        expect(after.events.some(e => e.kind === 'effect-fizzled')).toBe(true);
        expect(after.state.player.health).toBe(2);
        expect(after.state.hand).toHaveLength(1);
    });

    it('P-04c plays at any VITAE: FREE heals, PAID heals three times the VITAE lost this round, its own SACRIFICE included', () => {
        // No half-VITAE gate on either line any more.
        expect(programIllegalReason(fight(['bp-p-04c'], 100), 't0', false, PROGRAM_KIT)).toBeNull();
        expect(programIllegalReason(fight(['bp-p-04c'], 100), 't0', true, PROGRAM_KIT)).toBeNull();
        expect(play(fight(['bp-p-04c'], 50), 't0', false).player.health).toBe(60);
        // Nothing lost earlier this round: SACRIFICE 10, then HEAL 3 x 10.
        expect(play(fight(['bp-p-04c'], 50), 't0', true).player.health).toBe(70);
        // 15 lost earlier this round: SACRIFICE 10, then HEAL 3 x 25.
        const hit = fight(['bp-p-04c'], 50);
        const s = play({ ...hit, program: { ...hit.program!, lostThisRound: 15 } }, 't0', true);
        expect(s.player.health).toBe(115);
        expect(s.program!.exiled).toContain('bp-p-04c');
        expect(s.program!.exiled).toContain('bp-p-04c');
        // The SACRIFICE floor still applies: at 10 VITAE the PAID line cannot be paid.
        expect(programIllegalReason(fight(['bp-p-04c'], 10), 't0', true, PROGRAM_KIT)).toMatch(/below 1 VITAE/);
    });

    it('VITAE lost this round counts damage and SACRIFICE, and resets at the round boundary', () => {
        const l = programRecordDamage(initProgramLedger(), 7);
        expect(l.lostThisRound).toBe(7);
        expect(programRollRound(l).lostThisRound).toBe(0);
        expect(play(fight(['bp-p-01a'], 50), 't0', false).program!.lostThisRound).toBe(2);
    });

    it('HEAL is capped at max VITAE; healing past it becomes GUARD on M-09a', () => {
        const max = fight([]).player.maxHealth;
        expect(play(fight(['bp-m-01d'], max - 1), 't0', false).player.health).toBe(max);
        const s = play(fight(['bp-m-09a'], max - 1), 't0', false);
        expect(s.player.health).toBe(max);
        expect(s.guard).toBe(8);
    });

    it('"HEAL all the damage dealt" heals the actual amount, unscaled', () => {
        const s = play(fight(['bp-m-02b'], 100, { body: 10, mind: 10, heart: 5 }), 't0', true);
        // DEAL 6 at body 10 is 12; the heal copies all of it (no cap), and mind does not rescale it.
        expect(500 - s.enemy.health).toBe(12);
        expect(s.player.health).toBe(112);
        // A hit past the foe's last VITAE heals only what it had left.
        const low = fight(['bp-m-02b'], 100);
        const finisher = play({ ...low, enemy: { ...low.enemy, health: 5 } }, 't0', true);
        expect(finisher.enemy.health).toBe(0);
        expect(finisher.player.health).toBe(105);
    });

    it('M-02b FREE heals what its DEAL took, and no more than the foe had left', () => {
        const s = play(fight(['bp-m-02b'], 100, { body: 10, mind: 10, heart: 5 }), 't0', false);
        expect([500 - s.enemy.health, s.player.health]).toEqual([4, 104]);
        const low = fight(['bp-m-02b'], 100);
        expect(play({ ...low, enemy: { ...low.enemy, health: 1 } }, 't0', false).player.health).toBe(101);
    });

    it('P-09b DEALs on both lines: Body raises it, GUARD soaks it, and its own VULNERABLE lands after', () => {
        const body = (n: number) => fight(['bp-p-09b'], 100, { body: n, mind: 5, heart: 5 });
        for (const [n, free, paid] of [[5, 6, 17], [10, 12, 34]] as const) {
            expect(500 - play(body(n), 't0', false).enemy.health).toBe(free);
            const s = play(body(n), 't0', true);
            expect(500 - s.enemy.health).toBe(paid);
            expect([s.player.health, vulnerable(s)]).toEqual([92, 35]);
            expect(s.program!.exiled).toContain('bp-p-09b');
        }
        const warded = body(5);
        const s = play({ ...warded, enemyWords: { ward: 4, brittle: 0, leech: 0 } }, 't0', false);
        expect([500 - s.enemy.health, s.player.health]).toEqual([2, 96]);
    });

    it('M-07a FREE puts VULNERABLE up first, so its own DEAL takes it', () => {
        const s = play(fight(['bp-m-07a'], 100, { body: 50, mind: 5, heart: 5 }), 't0', false);
        expect([vulnerable(s), 500 - s.enemy.health]).toEqual([10, 33]);
    });

    it('M-05b FREE raises GUARD and CONVICTION together', () => {
        const s = play(fight(['bp-m-05b']), 't0', false);
        expect([s.guard, s.conviction]).toEqual([3, 1]);
    });

    it('P-07b deals the VITAE you lost, unscaled, with no cap', () => {
        const raised = { body: 19, mind: 5, heart: 5 };
        const lost = (n: number) => {
            const s = fight(['bp-p-07b'], 100, raised);
            return { ...s, program: { ...s.program!, lostThisCombat: n } };
        };
        expect(500 - play(lost(20), 't0', true).enemy.health).toBe(20);
        expect(500 - play(lost(200), 't0', true).enemy.health).toBe(200);
        expect(500 - play(lost(15), 't0', false).enemy.health).toBe(7);
        expect(500 - play(lost(200), 't0', false).enemy.health).toBe(100);
    });

    it('EXILE on a PAID line removes the card from combat', () => {
        const s = play(fight(['bp-m-06c']), 't0', true);
        expect(s.discard).not.toContain('bp-m-06c');
        expect(s.program!.exiled).toContain('bp-m-06c');
    });

    it('WAIVE: the next SACRIFICE pays nothing but still counts and fires 🩸 Globals', () => {
        let s = play(fight(['bp-p-10c', 'bp-e-04c', 'bp-p-01a']), 't0', false);
        s = play(s, 't1', true);
        s = play(s, 't2', false);
        expect(s.player.health).toBe(100);
        expect(s.program!.sacrificeCount).toBe(1);
        // P-10c's DEAL X fires for the WAIVED SACRIFICE 2, beside the line's DEAL 7.
        expect(s.enemy.health).toBe(500 - 7 - 2);
        expect(s.conviction).toBe(2);
    });
});

describe('Globals', () => {
    it('a FREE Global fires on 3 turn starts, then goes to discard', () => {
        let s = play(fight(['bp-e-03d']), 't0', false);
        expect(s.program!.globals).toEqual([{ uid: 'g1', cardId: 'bp-e-03d', paid: false, turnsLeft: 3 }]);
        for (let turn = 1; turn <= 3; turn++) {
            s = startTurn({ ...s, turnTakenThisPhase: false }).state;
            // LEECH drops on the foe's turn, which this test never plays.
            expect(s.program!.leech).toBe(2 * turn);
            expect(s.player.health).toBe(100 - 2 * turn);
        }
        expect(s.program!.globals).toEqual([]);
        expect(s.discard).toContain('bp-e-03d');
    });

    it('a PAID Global stays for the rest of combat', () => {
        let s = play(fight(['bp-e-03d']), 't0', true);
        expect(s.program!.globals).toEqual([{ uid: 'g1', cardId: 'bp-e-03d', paid: true, turnsLeft: null }]);
        for (let turn = 1; turn <= 5; turn++) s = startTurn({ ...s, turnTakenThisPhase: false }).state;
        expect(s.program!.globals).toHaveLength(1);
        expect(s.program!.leech).toBe(10);
    });

    it('a SACRIFICE fires the 🩸 Globals: P-10c deals X, played FREE or PAID', () => {
        const free = play(play(fight(['bp-p-10c', 'bp-p-01a']), 't0', false), 't1', false);
        expect(free.guard ?? 0).toBe(0);
        expect(free.enemy.health).toBe(500 - 7 - 2);
        const paid = play(play(fight(['bp-p-10c', 'bp-p-01a']), 't0', true), 't1', false);
        expect(paid.enemy.health).toBe(500 - 7 - 2);
    });

    it('M-08d: each SACRIFICE applies LEECH 1', () => {
        let s = play(fight(['bp-m-08d', 'bp-e-02d']), 't0', false);
        s = play(s, 't1', false);
        expect(s.program!.leech).toBe(2);
    });

    it('a ⟳ Global whose SACRIFICE cannot be paid does not resolve', () => {
        let s = play(fight(['bp-e-03d'], 2), 't0', false);
        s = startTurn({ ...s, turnTakenThisPhase: false }).state;
        expect(s.player.health).toBe(2);
        expect(s.program!.leech).toBe(0);
    });
});

describe('Globals stack as independent instances (experimental, T 2026-10-14)', () => {
    it('a second copy is playable and enters as its own instance', () => {
        let s = play(fight(['bp-p-10c', 'bp-p-10c']), 't0', false);
        expect(programIllegalReason(s, 't1', false, PROGRAM_KIT)).toBeNull();
        expect(programIllegalReason(s, 't1', true, PROGRAM_KIT)).toBeNull();
        s = play(s, 't1', false);
        expect(s.program!.globals).toEqual([
            { uid: 'g1', cardId: 'bp-p-10c', paid: false, turnsLeft: 3 },
            { uid: 'g2', cardId: 'bp-p-10c', paid: false, turnsLeft: 3 },
        ]);
    });

    it('each copy fires its own trigger: one SACRIFICE, two P-10c, DEAL X twice', () => {
        let s = play(fight(['bp-p-10c', 'bp-p-10c', 'bp-p-01a']), 't0', false);
        s = play(s, 't1', false);
        s = play(s, 't2', false);
        expect(s.enemy.health).toBe(500 - 7 - 2 - 2);
    });

    it('two ⟳ copies apply their SACRIFICE 2 and LEECH 2 twice per turn', () => {
        let s = play(fight(['bp-e-03d', 'bp-e-03d']), 't0', false);
        s = play(s, 't1', false);
        for (let turn = 1; turn <= 3; turn++) {
            s = startTurn({ ...s, turnTakenThisPhase: false }).state;
            expect(s.program!.leech).toBe(4 * turn);
            expect(s.player.health).toBe(100 - 4 * turn);
        }
        expect(s.program!.globals).toEqual([]);
        expect(s.discard.filter(id => id === 'bp-e-03d')).toHaveLength(2);
    });

    it('each copy leaves on its own expiry: the FREE copy goes, the later PAID copy stays', () => {
        let s = play(fight(['bp-e-03d', 'bp-e-03d']), 't0', false);
        s = startTurn({ ...s, turnTakenThisPhase: false }).state;
        s = play(s, 't1', true);
        expect(s.program!.globals.map(g => [g.uid, g.turnsLeft])).toEqual([['g1', 2], ['g2', null]]);
        s = startTurn({ ...s, turnTakenThisPhase: false }).state;
        s = startTurn({ ...s, turnTakenThisPhase: false }).state;
        expect(s.program!.globals).toEqual([{ uid: 'g2', cardId: 'bp-e-03d', paid: true, turnsLeft: null }]);
        expect(s.discard.filter(id => id === 'bp-e-03d')).toHaveLength(1);
    });

    it('the draw fallback takes one deck copy out per instance in play', () => {
        let s = play(fight(['bp-p-10c', 'bp-p-10c']), 't0', false);
        s = play(s, 't1', false);
        expect(s.deck.filter(id => id === 'bp-p-10c')).toHaveLength(2);
        expect(programDrawFallback(s).filter(id => id === 'bp-p-10c')).toHaveLength(0);
        const one = { ...s, program: { ...s.program!, globals: s.program!.globals.slice(1) } };
        expect(programDrawFallback(one).filter(id => id === 'bp-p-10c')).toHaveLength(1);
    });

    it('the witness values a copy with one already in play, and a stacked deck sims to an outcome', () => {
        const s = play(fight(['bp-p-10c', 'bp-p-10c', 'bp-e-03d', 'bp-e-03d']), 't0', false);
        const v = programLineValue(s, 't1', false, PROGRAM_KIT);
        expect(Number.isFinite(v)).toBe(true);
        expect(v).toBeGreaterThan(0);
        const deck = [
            'bp-p-10c', 'bp-p-10c', 'bp-p-10c', 'bp-e-03d', 'bp-e-03d', 'bp-e-03d',
            'bp-p-01a', 'bp-p-01a', 'bp-e-02d', 'bp-e-02d', ...Array(6).fill(FILLER),
        ];
        const player = { ...deepClone(Player), knownCards: [...new Set(deck)] };
        for (const seed of [1, 2, 3]) {
            const run = runOneEncounter(deepClone(player), deepClone(FloatEye), seed, 'greedy', { deck });
            expect(['victory', 'defeat']).toContain(run.outcome);
        }
    });
});

describe('Crimson Pact: the next DEAL this turn deals +n', () => {
    it('a SACRIFICE n adds +n to the next DEAL, unscaled; the card\'s own DEAL takes it', () => {
        let s = play(fight(['bp-e-09n', 'bp-p-01a'], 100, { body: 10, mind: 5, heart: 5 }), 't0', false);
        s = play(s, 't1', false);
        // SACRIFICE 2 → +2; DEAL 7 at body 10 is 14, plus 2.
        expect(500 - s.enemy.health).toBe(16);
        expect(s.program!.nextDealBonus).toBe(0);
    });

    it('stacks across SACRIFICES, is spent by one DEAL, and what is left expires at the turn\'s end', () => {
        let s = play(fight(['bp-e-09n', 'bp-e-02d', 'bp-e-06b']), 't0', false);
        s = play(s, 't1', false);
        expect(s.program!.nextDealBonus).toBe(2);
        s = play(s, 't2', false);
        // DEAL 6 + 2, then E-06b's own SACRIFICE 2 leaves +2 waiting.
        expect(s.enemy.health).toBe(492);
        expect(s.program!.nextDealBonus).toBe(2);
        s = startTurn({ ...s, turnTakenThisPhase: false }).state;
        expect(s.program!.nextDealBonus).toBe(0);
    });

    it('a grey Blow\'s DEAL takes the bonus and spends it, as a program card\'s DEAL does', () => {
        const owned = (s: CombatEncounterState): CombatEncounterState =>
            ({ ...s, player: { ...s.player, knownCards: [...s.player.knownCards, FILLER] } });
        const armed = (third: string): CombatEncounterState =>
            play(play(owned(fight(['bp-e-09n', 'bp-e-02d', third])), 't0', false), 't1', false);
        const hitOf = (third: string, withPact: boolean, paid = true): number => {
            const before = withPact ? armed(third) : play(owned(fight(['bp-e-02d', third])), 't0', false);
            const after = play(before, withPact ? 't2' : 't1', paid);
            return before.enemy.health - after.enemy.health;
        };
        // The Pact is armed (+2) when the card is played; a grey Blow's DEAL takes it, unscaled, and spends it.
        expect(armed(FILLER).program!.nextDealBonus).toBe(2);
        expect(hitOf(FILLER, true) - hitOf(FILLER, false)).toBe(2);
        expect(hitOf('bp-e-06b', true, false) - hitOf('bp-e-06b', false, false)).toBe(2);
        expect(play(armed(FILLER), 't2', true).program!.nextDealBonus).toBe(0);
    });

    it('TETHER\'s hit is a DEAL: it takes the bonus', () => {
        let s = play(fight(['bp-e-09n', 'bp-e-10d']), 't0', false);
        s = play(s, 't1', false);
        // TETHER 1, SACRIFICE 2: the bonus (+2) lands on TETHER's DEAL 2.
        expect(s.enemy.health).toBe(496);
    });
});

describe('the revision 2 cards', () => {
    it('Bloodletting: SACRIFICE 3 for 2 Conviction, 6 for 5 (the Spell law)', () => {
        const free = play(fight(['bp-e-01n']), 't0', false);
        expect([free.player.health, free.conviction]).toEqual([97, 2]);
        const paid = play(fight(['bp-e-01n']), 't0', true);
        expect([paid.player.health, paid.conviction]).toEqual([94, 5]);
        expect(paid.program!.exiled).toContain('bp-e-01n');
    });

    it('Open Vein: TETHER comes first, so its own SACRIFICE lands on the foe; PAID adds LEECH 5', () => {
        const free = play(fight(['bp-e-05n']), 't0', false);
        expect(free.player.health).toBe(98);
        expect(free.enemy.health).toBe(498);
        expect(free.program!.tetherUntil).toBe(free.round + 1);
        const paid = play(fight(['bp-e-05n']), 't0', true);
        expect(paid.player.health).toBe(96);
        expect(paid.enemy.health).toBe(496);
        expect(paid.program!.tetherUntil).toBe(paid.round + 2);
        expect(paid.program!.leech).toBe(5);
    });

    it('Blood for Blood: FREE SACRIFICE 3, DEAL 9; PAID SACRIFICE X (max 12), DEAL 3X body-scaled', () => {
        const free = play(fight(['bp-e-08n']), 't0', false);
        expect([free.player.health, free.enemy.health]).toEqual([97, 491]);
        expect(programXRange(fight(['bp-e-08n']), 't0', true, PROGRAM_KIT)).toEqual({ min: 1, max: 12 });
        const paid = play(fight(['bp-e-08n']), 't0', true, 5);
        expect([paid.player.health, paid.enemy.health]).toEqual([95, 485]);
        const strong = play(fight(['bp-e-08n'], 100, { body: 10, mind: 5, heart: 5 }), 't0', true, 5);
        expect(strong.enemy.health).toBe(470);
    });

    it('Scar Tissue and Siphon print the balanced numbers (2026-12-30)', () => {
        const scar = getCardById('bp-p-02a')!.program!;
        expect(scar.free!.text).toBe('SACRIFICE 2, GUARD {guard:10}');
        expect(scar.paid!.text).toBe('SACRIFICE 4, GUARD {guard:22}');
        expect(getCardById('bp-m-01d')!.program!.paid!.text).toBe('LEECH {leech:5}');
    });

    it('the five cards raised beside the harder elites print their numbers (2026-12-30)', () => {
        const line = (id: string) => getCardById(id)!.program!;
        expect(line('bp-e-05n').paid!.text).toBe('TETHER 3, SACRIFICE 4, LEECH {leech:5}');
        expect(line('bp-e-03d').global!.text).toBe('SACRIFICE 2, LEECH {leech:2}');
        expect(line('bp-m-03d').paid!.text).toBe('LEECH {leech:5} or {leech:9} at half your VITAE');
        expect(line('bp-m-04n').free!.text).toBe('SACRIFICE 3, HEAL {heal:10} at the start of your next turn');
        expect(line('bp-m-04n').paid!.text).toBe('SACRIFICE 5, HEAL {heal:20} at the start of your next turn');
        expect(line('bp-m-09a').free!.text).toBe('HEAL {heal:9}, GUARD 1× the HEAL over max VITAE');
        expect(line('bp-m-09a').paid!.text).toBe('HEAL {heal:20}, GUARD 1× the HEAL over max VITAE');
    });

    it('Blood for Blood is the first rare (UP1 A5): Skull, bigger than its Ash numbers, three upgrades and no fourth', () => {
        const card = getCardById('bp-e-08n')!;
        expect(card.rank).toBe(5);
        expect(CARD_RANK_NAMES[card.rank]).toBe('Skull');
        expect(rankToRarity(card.rank)).toBe('rare');
        // Before UP1c: rank 1, FREE DEAL 6, PAID DEAL 2X.
        expect(card.program!.free!.text).toBe('SACRIFICE 3, DEAL {deal:9}');
        expect(card.program!.paid!.text).toBe('SACRIFICE X (max 12), DEAL 3× X');
        // A rare among the library's rares (the other Skulls earn theirs by text).
        expect(cardLibrary.filter(c => rankToRarity(c.rank) === 'rare').map(c => c.id)).toContain('bp-e-08n');

        expect(upgradeLimit(card)).toBe(3);
        const ups = ['bp-e-08n+', 'bp-e-08n++', 'bp-e-08n+++'].map(id => getCardById(id));
        expect(ups.map(c => c?.id)).toEqual(['bp-e-08n+', 'bp-e-08n++', 'bp-e-08n+++']);
        expect(ups.map(c => c!.program!.free!.text)).toEqual([
            'SACRIFICE 3, DEAL {deal:13}',
            'SACRIFICE 3, DEAL {deal:18}',
            'SACRIFICE 3, DEAL {deal:25}',
        ]);
        expect(canUpgrade(ups[2]!)).toBe(false);
        expect(upgradeCard(ups[2]!)).toBeUndefined();
        expect(getCardById('bp-e-08n++++')).toBeUndefined();

        // PAID (T, 2026-10-23): X's cap +3 per upgrade, and the third upgrade is 4X.
        expect(ups.map(c => c!.program!.paid!.text)).toEqual([
            'SACRIFICE X (max 15), DEAL 3× X',
            'SACRIFICE X (max 18), DEAL 3× X',
            'SACRIFICE X (max 21), DEAL 4× X',
        ]);
        const ids = ['bp-e-08n', ...ups.map(c => c!.id)];
        expect(ids.map(id => programXRange(fight([id]), 't0', true, PROGRAM_KIT)?.max)).toEqual([12, 15, 18, 21]);

        const hit = (id: string, paid: boolean) => 500 - play(fight([id]), 't0', paid, paid ? 5 : undefined).enemy.health;
        expect(ids.map(id => hit(id, false))).toEqual([9, 13, 18, 25]);
        expect(ids.map(id => hit(id, true))).toEqual([15, 15, 15, 20]);
    });

    it('Transfusion: SACRIFICE now, HEAL (mind-scaled) at the start of your next turn', () => {
        let s = play(fight(['bp-m-04n'], 100, { body: 5, mind: 10, heart: 5 }), 't0', false);
        expect(s.player.health).toBe(97);
        s = startTurn({ ...s, turnTakenThisPhase: false }).state;
        expect(s.player.health).toBe(97 + 20);
        let p = play(fight(['bp-m-04n']), 't0', true);
        expect(p.player.health).toBe(95);
        p = startTurn({ ...p, turnTakenThisPhase: false }).state;
        expect(p.player.health).toBe(115);
    });
});

describe('the Blood Price signatures on the trial cards (LR1d)', () => {
    /** Nothing Wasted (🩸: LEECH 1) in play, then Pinpricks PAID (TETHER 2,
     *  SACRIFICE 1 three times), Forfeit Strike left in hand. */
    function tethered(): CombatEncounterState {
        let s = play(fight(['bp-m-08d', 'bp-e-02d', 'bp-p-01a'], 80), 't0', false);
        s = play(s, 't1', true);
        expect(s.player.health).toBe(77);
        expect(s.program!.tetherUntil).toBeGreaterThanOrEqual(s.round);
        return s;
    }

    it('Debt Forgiven: the SACRIFICE heals instead, and still fires TETHER and the 🩸 Global', () => {
        const base = tethered();
        const cost = getSignatureSkill('sig-crimson-circlet')!.cost;
        const armed = playSignatureSkill({ ...base, conviction: cost }, 'sig-crimson-circlet').state;
        const healed = play(armed, 't2', false);
        const paid = play(base, 't2', false);
        expect(paid.player.health).toBe(75);
        expect(healed.player.health).toBe(79);
        // TETHER dealt the 2 it would have cost, then DEAL 7, either way.
        expect(paid.enemy.health).toBe(base.enemy.health - 2 - 7);
        expect(healed.enemy.health).toBe(paid.enemy.health);
        // The 🩸 Global's LEECH fired, and the count moved, either way.
        expect(healed.program!.leech).toBe(paid.program!.leech);
        expect(healed.program!.leech).toBeGreaterThan(base.program!.leech);
        expect(healed.program!.sacrificeCount).toBe(paid.program!.sacrificeCount);
    });

    it('Owed in Blood: the SACRIFICE adds LEECH equal to the VITAE paid, beside the 🩸 Global\'s', () => {
        const base = tethered();
        const armed = playSignatureSkill({ ...base, conviction: 3 }, 'sig-ruby-signet').state;
        const after = play(armed, 't2', false);
        const plain = play(base, 't2', false);
        expect(after.program!.leech).toBe(plain.program!.leech + 2);
    });
});

describe('the grey Curse', () => {
    it('cannot be scrapped; FREE costs 5, PAID costs 10 and EXILEs', () => {
        const s = fight([CURSE]);
        const scrap = discardCombatCard(s, 't0');
        expect(scrap.events.some(e => e.kind === 'effect-fizzled')).toBe(true);
        expect(scrap.state.hand).toContainEqual({ uid: 't0', cardId: CURSE });
        const free = play(s, 't0', false);
        expect(free.player.health).toBe(95);
        expect(free.discard).toContain(CURSE);
        const paid = play(fight([CURSE]), 't0', true);
        expect(paid.player.health).toBe(90);
        expect(paid.program!.exiled).toContain(CURSE);
    });
});

describe('TETHER, LEECH and the wards', () => {
    it('TETHER: each SACRIFICE instance deals what it paid; a WAIVED one deals 0', () => {
        const s = play(fight(['bp-e-02d']), 't0', true);
        expect(s.player.health).toBe(97);
        expect(s.enemy.health).toBe(497);
        let t = play(fight(['bp-e-04c', 'bp-e-10d']), 't0', true);
        t = play(t, 't1', false);
        expect(t.enemy.health).toBe(500);
        expect(t.program!.sacrificeCount).toBe(1);
    });

    it('LEECH: each application adds n to the number, the first included', () => {
        let s = play(fight(['bp-m-01d', 'bp-m-01d']), 't0', true);
        expect(s.program!.leech).toBe(5);
        s = play(s, 't1', true);
        expect(s.program!.leech).toBe(10);
    });

    it('LEECH: each foe turn the foe loses its LEECH, you heal what it lost, then it drops by 1; at 0 it is gone', () => {
        let s = play(fight(['bp-m-01d'], 90), 't0', true);
        const vitae0 = s.player.health;
        let foe = s.enemy.health;
        for (const amount of [5, 4, 3, 2, 1]) {
            const r = resolveThreatPhase(s);
            const leeched = r.events.find(e => e.kind === 'damage-dealt' && e.target === 'enemy');
            expect(leeched && leeched.kind === 'damage-dealt' ? leeched.amount : 0).toBe(amount);
            expect(r.events.some(e => e.kind === 'player-healed' && e.amount === amount)).toBe(true);
            s = r.state;
            expect(foe - s.enemy.health).toBeGreaterThanOrEqual(amount);
            foe = s.enemy.health;
            expect(s.program!.leech).toBe(amount - 1);
            s = startTurn(s).state;
        }
        expect(s.program!.leechCardId).toBeNull();
        expect(vitae0).toBe(90);
    });

    it('LEECH 3 on the foe takes 3, 2, 1 and heals you the same, then ends; a second LEECH adds', () => {
        const base = fight(['bp-m-01d'], 50);
        let s: CombatEncounterState = { ...base, program: { ...base.program!, leech: 3, leechCardId: 'leech' } };
        const taken: number[] = [];
        const healed: number[] = [];
        for (let turn = 0; turn < 4; turn++) {
            const r = resolveThreatPhase(s);
            for (const e of r.events) {
                if (e.kind === 'damage-dealt' && e.target === 'enemy') taken.push(e.amount);
                if (e.kind === 'player-healed') healed.push(e.amount);
            }
            s = startTurn(r.state).state;
        }
        expect(taken).toEqual([3, 2, 1]);
        expect(healed).toEqual([3, 2, 1]);
        expect(s.program!.leech).toBe(0);

        const stacked = play({ ...base, program: { ...base.program!, leech: 3 } }, 't0', true);
        expect(stacked.program!.leech).toBe(8);
    });

    it('LEECH is heart-scaled when applied', () => {
        const s = play(fight(['bp-m-01d'], 100, { body: 5, mind: 5, heart: 10 }), 't0', true);
        expect(s.program!.leech).toBe(7);
    });

    it('the death ward keeps VITAE at 1 this turn; the delayed HEAL lands next turn', () => {
        const unwarded = resolveThreatPhase(fight(['bp-m-06c'], 2, undefined, FloatEye)).state;
        expect(unwarded.finalOutcome).toBe('defeat');
        let s = play(fight(['bp-m-06c'], 2, undefined, FloatEye), 't0', true);
        s = resolveThreatPhase(s).state;
        expect(s.player.health).toBe(1);
        expect(s.finalOutcome).toBeNull();
        const low = s.player.health;
        s = startTurn(s).state;
        expect(s.player.health).toBe(low + 5);
    });

    it('E-07b doubles the next SACRIFICE: cost and what it counts as', () => {
        let s = play(fight(['bp-e-07b', 'bp-p-01a']), 't0', false);
        s = play(s, 't1', false);
        expect(s.player.health).toBe(96);
        expect(s.program!.sacrificeCount).toBe(2);
    });

    it('SACRIFICE any amount takes the player\'s X, capped by the printed max and the 1-VITAE floor', () => {
        const s = fight(['bp-e-10d'], 10);
        expect(programXRange(s, 't0', true, PROGRAM_KIT)).toEqual({ min: 1, max: 9 });
        expect(programXRange(fight(['bp-e-10d'], 100), 't0', true, PROGRAM_KIT)).toEqual({ min: 1, max: 21 });
        expect(programXRange(s, 't0', false, PROGRAM_KIT)).toBeNull();
        const after = play(fight(['bp-e-10d'], 100), 't0', true, 7);
        expect(after.player.health).toBe(93);
        expect(after.enemy.health).toBe(493);
        expect(programIllegalReason(s, 't0', true, PROGRAM_KIT, 10)).toMatch(/below 1 VITAE/);
    });
});

/** Every number a plain line prints, summed per kind. */
const PLAIN = /^(?:(?:SACRIFICE \d+|DEAL \d+|GUARD \d+|HEAL \d+|CONVICTION \d+|the foe loses \d+ VITAE|EXILE)[,.;]?\s*)+$/i;

function printedEqualsApplied(stats: BaseStats): { checked: number; mismatches: string[] } {
    const mismatches: string[] = [];
    let checked = 0;
    for (const card of LANE_CARDS) {
        if (card.program?.global) continue;
        for (const paid of [false, true]) {
            const before = fight([card.id], 100, stats);
            const hand = handCards(before).find(h => h.uid === 't0')!.card;
            const face = (paid ? hand.bottomActionText : hand.topActionText)
                .replace(/^(FREE|PAID) — /, '').replace(/ \((Ash|Tooth|Splinter|Rib|Skull|Saint)\)$/, '').replace(/\. Costs 1 die\.$/, '');
            if (!PLAIN.test(face)) continue;
            checked++;
            const sum = (re: RegExp): number => [...face.matchAll(re)].reduce((a, m) => a + Number(m[1]), 0);
            const want = {
                enemy: sum(/DEAL (\d+)/g) + sum(/loses (\d+) VITAE/g),
                player: -sum(/SACRIFICE (\d+)/g) + sum(/HEAL (\d+)/g),
                guard: sum(/GUARD (\d+)/g),
                conviction: sum(/CONVICTION (\d+)/g),
            };
            const after = play(before, 't0', paid);
            const got = {
                enemy: before.enemy.health - after.enemy.health,
                player: after.player.health - before.player.health,
                guard: (after.guard ?? 0) - (before.guard ?? 0),
                conviction: after.conviction - before.conviction,
            };
            if (JSON.stringify(got) !== JSON.stringify(want)) {
                mismatches.push(`${card.id} ${paid ? 'PAID' : 'FREE'} "${face}" want ${JSON.stringify(want)} got ${JSON.stringify(got)}`);
            }
        }
    }
    return { checked, mismatches };
}

describe('printed equals applied', () => {
    it('every plain line lands the numbers its face prints, at neutral stats', () => {
        const r = printedEqualsApplied({ body: 5, mind: 5, heart: 5 });
        expect(r.checked).toBeGreaterThanOrEqual(15);
        expect(r.mismatches).toEqual([]);
    });

    it('and at raised stats (the face prints the scaled number)', () => {
        const r = printedEqualsApplied({ body: 8, mind: 7, heart: 9 });
        expect(r.checked).toBeGreaterThanOrEqual(15);
        expect(r.mismatches).toEqual([]);
    });

    it('a VULNERABLE face prints the heart-scaled percent it lands', () => {
        const s = fight(['bp-m-07a'], 100, { body: 5, mind: 5, heart: 10 });
        const face = handCards(s)[0].card.topActionText;
        expect(face).toContain('VULNERABLE 20%');
        const after = play(s, 't0', false);
        expect(after.enemy.effects.find(e => e.effectId === 'debuff_vulnerable')?.intensity).toBe(20);
    });

    it('every card has a line that can be played in some state', () => {
        const never: string[] = [];
        for (const card of LANE_CARDS) {
            const states = [fight([card.id], 170), fight([card.id], 40)];
            const ok = states.some(s => [false, true].some(p => programIllegalReason(s, 't0', p, PROGRAM_KIT) === null));
            if (!ok) never.push(card.id);
        }
        expect(never).toEqual([]);
    });
});

describe('the SACRIFICE floor, as a number', () => {
    it('P-01a PAID at 4 VITAE cannot pay its SACRIFICE 4; at 5 it can', () => {
        const low = fight(['bp-p-01a'], 4);
        expect(programLineShortfall(low, 't0', true)).toEqual({ cost: 4, vitae: 4 });
        expect(programLineShortfall(low, 't0', false)).toBeNull();
        expect(programLineShortfall(fight(['bp-p-01a'], 5), 't0', true)).toBeNull();
    });

    it('a "SACRIFICE any amount" line falls short only past the floor', () => {
        const s = fight(['bp-e-10d'], 10);
        expect(programLineShortfall(s, 't0', true, 9)).toBeNull();
        expect(programLineShortfall(s, 't0', true, 10)).toEqual({ cost: 10, vitae: 10 });
    });

    it('is null for a card that is not in hand or has no program', () => {
        const s = fight([FILLER], 1);
        expect(programLineShortfall(s, 't0', true)).toBeNull();
        expect(programLineShortfall(s, 'nope', true)).toBeNull();
    });

    it('is non-null exactly when the line is refused at the floor', () => {
        const mismatch: string[] = [];
        for (const card of LANE_CARDS) {
            for (const vitae of [1, 3, 6, 12, 40]) {
                const s = fight([card.id], vitae);
                for (const paid of [false, true]) {
                    const atFloor = /below 1 VITAE/.test(programLineBlock(s, 't0', paid) ?? '');
                    if (atFloor !== (programLineShortfall(s, 't0', paid) !== null)) mismatch.push(`${card.id}@${vitae}/${paid}`);
                }
            }
        }
        expect(mismatch).toEqual([]);
    });
});

describe('no caps (Phase NC1)', () => {
    it('the two SACRIFICE X caps stay (T, 2026-10-26)', () => {
        expect(getCardById('bp-e-08n')?.program?.paid?.text).toContain('SACRIFICE X (max 12)');
        expect(getCardById('bp-e-08n+')?.program?.paid?.text).toContain('(max 15)');
        expect(getCardById('bp-e-10d')?.program?.paid?.text).toContain('SACRIFICE X (max 21)');
    });

    it('Collect the Debt PAID leeches 1 per 10 VITAE missing, past the old 8', () => {
        const max = fight([]).player.maxHealth;
        const missing = (n: number) => play(fight(['bp-p-06d'], max - n), 't0', true).program!.leech;
        expect(missing(60)).toBe(6);
        expect(missing(100)).toBe(10);
    });

    it('Repaid in Kind: FREE takes the damage you took last turn, PAID twice it, past the old 5 and 15', () => {
        const took = (n: number) => {
            const s = fight(['bp-m-10a'], 100);
            return { ...s, program: { ...s.program!, takenLastRound: n } };
        };
        expect(500 - play(took(12), 't0', false).enemy.health).toBe(12);
        expect(500 - play(took(12), 't0', true).enemy.health).toBe(24);
    });
});

describe('Blood Price upgrades (Phase UP1b)', () => {
    it('an upgraded line prints and applies the bigger payoff, and keeps its SACRIFICE', () => {
        const up = getCardById('bp-p-01a+');
        expect(up?.program?.free?.text).toBe('SACRIFICE 2, DEAL {deal:10}');
        expect(up?.program?.paid?.text).toBe('SACRIFICE 4, DEAL {deal:22}');
        expect(getCardById('bp-p-07b')?.program?.free?.text).toBe('DEAL half the VITAE you lost this combat');
        expect(getCardById('bp-p-07b+')?.program?.free?.text).toBe('DEAL half the VITAE you lost this combat +2');
        expect(getCardById('bp-p-06d+')?.program?.paid?.text).toBe('LEECH 1 for each 10 VITAE missing, +1');
        expect(getCardById('bp-m-10a+')?.program?.paid?.text)
            .toBe('The foe loses 2× the damage you took last turn +2. EXILE');
        expect(getCardById('bp-e-01n+')?.program?.paid?.text).toBe('SACRIFICE 6, CONVICTION 6. EXILE');
        expect(getCardById('bp-m-06c')?.program?.paid?.text)
            .toBe('VITAE cannot go below 1 this turn, HEAL {heal:5} next turn. EXILE');
    });

    it('the voted FREE lines print at every upgrade', () => {
        const free = (id: string, n: number) => getCardById(`${id}${'+'.repeat(n)}`)?.program?.free?.text;
        const card = (id: string) => LANE_CARDS.find(c => c.id === id)!;
        const lines = (id: string) => Array.from({ length: upgradeLimit(card(id)) + 1 }, (_, n) => free(id, n));
        expect(lines('bp-p-09b')).toEqual([6, 8, 11].map(n => `SACRIFICE 4, DEAL {deal:${n}}`));
        expect(lines('bp-m-02b')).toEqual([2, 4].map(n => `DEAL {deal:${n}}, HEAL damage dealt`));
        expect(lines('bp-m-05b')).toEqual([[3, 1], [5, 2], [7, 3]].map(([g, c]) => `GUARD {guard:${g}}, CONVICTION ${c}`));
        expect(lines('bp-m-07a')).toEqual([[10, 3], [14, 5], [20, 7]]
            .map(([v, d]) => `VULNERABLE {vuln:${v}}% for 1 turn, DEAL {deal:${d}}`));
        expect(getCardById('bp-m-02b')?.program?.paid?.text).toBe('DEAL {deal:6}, HEAL damage dealt');
        expect(getCardById('bp-p-09b')?.program?.paid?.text)
            .toBe('SACRIFICE 8, DEAL {deal:17}, VULNERABLE {vuln:35}% for 1 turn. EXILE');
    });

    it('a Global adds to its trigger amount', () => {
        expect(getCardById('bp-p-10c+')?.program?.global?.text).toBe('DEAL X +2');
        expect(getCardById('bp-e-09n+')?.program?.global?.text).toBe('+X +2 to your next DEAL this turn');
    });

    it('Pinpricks and Name Your Price print no payoff, so their upgrade changes no number', () => {
        expect(getCardById('bp-e-02d')?.program?.free?.text).toBe('SACRIFICE 1, SACRIFICE 1');
        for (const id of ['bp-e-02d', 'bp-e-10d']) {
            const base = getCardById(id)?.program;
            const up = getCardById(`${id}+`)?.program;
            expect([up?.free?.text, up?.paid?.text]).toEqual([base?.free?.text, base?.paid?.text]);
        }
    });

    it('every lane card takes as many upgrades as its rank\'s rarity allows (common 1, uncommon 2, rare 3)', () => {
        for (const card of LANE_CARDS) {
            const top = `${card.id}${'+'.repeat(upgradeLimit(card))}`;
            expect(getCardById(top)?.id).toBe(top);
            expect(getCardById(`${top}+`)).toBeUndefined();
        }
    });
});

describe('the Cradle Hammer on the set’s uncapped lines', () => {
    /** The PAID line with the Cradle Hammer worn and a second gold die, at `body`. */
    function hammered(cardId: string, body: number, program: Partial<ProgramLedger>, x?: number): number[] {
        const s = fight([cardId], 100);
        const worn = { rule: 'second-die' as const, itemId: 'weapon-cradle-hammer', itemName: 'Cradle Hammer' };
        const state: CombatEncounterState = {
            ...s,
            iron: { worn: [worn], turn: {} },
            program: { ...initProgramLedger(), ...s.program, ...program },
            player: { ...s.player, baseStats: { ...s.player.baseStats, body, heart: 5, mind: 5 } },
            enemy: { ...s.enemy, health: 100000, maxHealth: 100000 },
            dice: [{ ...WILD }, { ...WILD, id: 'w2' }],
        };
        const played = playCombatCard(state, { uid: 't0' }, true, 'w', undefined, x, 'w2');
        return played.events.flatMap(e => (e.kind === 'damage-dealt' ? [e.amount] : []));
    }

    it.each([
        ['bp-e-08n', 12, 8, 57, 25],
        ['bp-e-08n', 12, 34, 244, 108],
        ['bp-e-08n+++', 21, 8, 134, 25],
        ['bp-e-08n+++', 21, 34, 571, 108],
    ])('holds Blood for Blood (%s, X %i, body %i) to %i then %i', (cardId, x, body, first, second) => {
        expect(hammered(cardId, body, {}, x)).toEqual([first, second]);
    });

    it('holds Full Tally to DEAL 16 at your body', () => {
        expect(hammered('bp-p-07b', 5, { lostThisCombat: 90 })).toEqual([90, 16]);
    });
});
