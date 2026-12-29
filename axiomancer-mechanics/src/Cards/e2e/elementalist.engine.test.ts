/**
 * Hermetic E2E — the Elementalist trial set (Phase EL1c, acceptance A5, A6,
 * A7 of `plan/phases/phase_EL1_elementalist_trial_set.md`).
 *
 * The set's own test (the only test that names its card ids). Pins:
 *   · the set: 30 cards (9 red / 11 blue / 10 purple), each under its action
 *     name (phase CA3e), upgrades by rank (common 1, uncommon 2, rare 3);
 *   · the lane `elementalist`: all 31 as its reward pool, and T's 20-card
 *     test deck (the sims' best-played, 7 red / 7 blue / 6 purple);
 *   · the sims' adjusted numbers on the faces, and printed equals applied
 *     for DEAL, GUARD, HEAL and the elements;
 *   · the cards play the weather as ruled (a few by card), every card has a
 *     playable line, and the test deck fights to an outcome, plain and
 *     upgraded;
 *   · the six cards an upgrade leaves alone (only formulas or resolved
 *     numbers), and a save naming a removed card drops it.
 */

import { describe, it, expect } from 'vitest';

import { Player } from '../../Character/characters.mock';
import { FloatEye, GreenJelly, DeathBeholder, Sandbag_01 } from '../../Enemy/enemy.library';
import type { BaseStats } from '../../Character/types';
import { getCardById, cardLibrary } from '../cards.library';
import { getCardLane, laneRewardPool } from '../card.lanes';
import { canUpgrade, upgradeCard, UPGRADE_LIMITS, upgradeLimit } from '../card-upgrades';
import { rankToRarity } from '../types';
import { ELEMENTALIST_SET } from '../library/elementalist.cards';
import { deepClone } from '../../Utils';
import { dropUnknownCardIds } from '../../Game/game.migrate';
import type { GameState } from '../../Game/types';
import {
    initializeCombatEncounter, rollEncounterDice, playCombatCard, resolveThreatPhase, startTurn,
    handCards, PROGRAM_KIT,
} from '../../Combat/combat.engine';
import { programIllegalReason, programLineValue } from '../../Combat/combat.card-program';
import { runOneEncounter } from '../../Combat/combat.encounter.sim';
import { weatherReading, type ElementState } from '../../Combat/combat.elements';
import type { CombatEncounterState } from '../../Combat/combat.encounter.types';

const CARDS = ELEMENTALIST_SET.cards;
const FILLER = 'grey-strike';
const WILD = { id: 'w', color: 'wild' as const, state: 'available' as const, temporary: false, face: 'mana' as const };

/** T's test deck (2026-10-24), by ledger slot. */
const TEST_DECK_SLOTS = {
    red: ['P-10', 'P-02', 'P-07', 'P-05', 'E-02', 'P-04', 'P-09'],
    blue: ['M-10', 'E-07', 'M-09', 'P-03', 'P-06', 'M-05', 'M-06'],
    purple: ['M-08', 'E-09', 'M-04', 'P-08', 'E-04', 'E-05'],
};

/** A card's id from its ledger slot (`P-01` reads the id `el-p-01<option>`). */
const idOf = (slot: string): string => {
    const card = CARDS.find(c => c.id.startsWith(`el-${slot.toLowerCase()}`));
    if (!card) throw new Error(`no card for ${slot}`);
    return card.id;
};

/** A fight against a 500-VITAE sandbag with `hand` in hand and one wild die. */
function fight(hand: string[], vitae = 100, stats?: BaseStats): CombatEncounterState {
    const enemy = { ...deepClone(Sandbag_01), health: 500, maxHealth: 500 };
    const player = { ...deepClone(Player), ...(stats ? { baseStats: stats } : {}) };
    let s = initializeCombatEncounter(player, enemy, [...hand, ...Array(10).fill(FILLER)], 7);
    s = rollEncounterDice(s).state;
    return {
        ...s,
        hand: hand.map((cardId, i) => ({ uid: `t${i}`, cardId })),
        player: { ...s.player, health: vitae, maxHealth: Math.max(vitae, s.player.maxHealth) },
        dice: [{ ...WILD }], reserve: [], guard: 0, conviction: 0,
    };
}

const withWeather = (s: CombatEncounterState, patch: Partial<ElementState>): CombatEncounterState =>
    ({ ...s, program: { ...s.program!, el: { ...s.program!.el, ...patch } } });

const play = (s: CombatEncounterState, uid: string, paid: boolean): CombatEncounterState =>
    playCombatCard({ ...s, dice: [{ ...WILD }] }, { uid }, paid, paid ? 'w' : undefined).state;

const weather = (s: CombatEncounterState) => weatherReading(s.program!.el);

describe('the Elementalist set', () => {
    it('holds the 30 kept cards and Self-Immolation, 9 red, 11 blue, 11 purple, each under its action name', () => {
        expect(CARDS).toHaveLength(31);
        const by = (c: string) => CARDS.filter(card => card.color === c).length;
        expect([by('body'), by('mind'), by('heart')]).toEqual([9, 11, 11]);
        for (const card of CARDS) {
            expect(card.name, card.id).toMatch(/^[A-Z][A-Za-z -]+$/);
            expect(card.name, card.id).not.toMatch(/^Elementalist /);
            expect(card.id, card.id).toMatch(/^el-[pem]-\d{2}[a-z]$/);
            expect(getCardById(card.id), card.id).toBe(card);
        }
        expect(CARDS.filter(c => c.cardType === 'global').map(c => c.name).sort())
            .toEqual(['Bind the Three', 'Bring the Hail', 'Draw the Lightning', 'Drink the Rain', 'Turn with the Wind']);
        // T's own card keeps the `n` suffix.
        expect(idOf('M-10')).toBe('el-m-10n');
    });

    it('takes as many upgrades as its rank\'s rarity allows (common 1, uncommon 2, rare 3)', () => {
        for (const card of CARDS) {
            const limit = UPGRADE_LIMITS[rankToRarity(card.rank)];
            expect(upgradeLimit(card), card.id).toBe(limit);
            expect(canUpgrade(card), card.id).toBe(true);
            const top = `${card.id}${'+'.repeat(limit)}`;
            expect(getCardById(top)?.id).toBe(top);
            expect(getCardById(`${top}+`)).toBeUndefined();
        }
    });

    it('prints the sims\' adjusted numbers', () => {
        const free = (slot: string) => getCardById(idOf(slot))!.program!.free!.text;
        const paid = (slot: string) => getCardById(idOf(slot))!.program!.paid!.text;
        expect(free('P-01')).toBe('DEAL {deal:3}');
        expect(paid('P-02')).toBe('DEAL {deal:9}, INFERNO 5, INFERNO 3 on you');
        // The Spells' PAID lines, a step up and EXILEd (the Spell law, T, 2026-10-24).
        expect(paid('E-01')).toBe('INFERNO 6, GUARD {guard:7}. EXILE');
        expect(paid('E-05')).toBe('STORM 4, DRAW 3. EXILE');
        expect(free('M-07')).toBe('STORM 1');
        expect(paid('M-07')).toBe('VULNERABLE {vuln:14}% for 2 turns, for each STORM the foe has. EXILE');
        expect(free('E-08')).toBe('BLIZZARD 2, INFERNO 1');
        expect(paid('E-08')).toBe('Spend all your INFERNO. For each: BLIZZARD 2, INFERNO 2. EXILE');
        expect(getCardById(idOf('P-10'))!.program!.global!.text).toBe('DEAL {deal:3} if the foe has 2 or more elements');
    });

    it('a Global has one effect: playing it PAID only makes it permanent', () => {
        for (const card of CARDS.filter(c => c.program?.global)) {
            expect(Object.keys(card.program!.global!).filter(k => k !== 'stormGrowth').sort(), card.id).toEqual(['run', 'text', 'trigger']);
        }
    });

    it('a save that names a removed Elementalist card drops it on load', () => {
        const state = {
            version: 0,
            player: { ...deepClone(Player), knownCards: ['el-p-01b', 'el-p-01z'], combatRewardCards: ['el-x-99q'] },
        } as unknown as GameState;
        const out = dropUnknownCardIds(state);
        expect(out.player.knownCards).toEqual(['el-p-01b']);
        expect(out.player.combatRewardCards).toEqual([]);
    });
});

describe('the lane', () => {
    const lane = getCardLane('elementalist')!;

    it('lists all 31 cards, so the reward-pool box offers all 31', () => {
        expect(lane.name).toBe('Elementalist');
        expect(lane.cardIds).toEqual(CARDS.map(c => c.id));
        expect(laneRewardPool(['elementalist'])).toEqual(CARDS.map(c => c.id));
    });

    it('deals T\'s 20-card test deck: 7 red, 7 blue, 6 purple, one copy each', () => {
        const want = [...TEST_DECK_SLOTS.red, ...TEST_DECK_SLOTS.blue, ...TEST_DECK_SLOTS.purple].map(idOf);
        expect(lane.testDeck).toEqual(want);
        expect(new Set(lane.testDeck).size).toBe(20);
        const colour = (ids: string[]) => ids.map(id => getCardById(id)!.color);
        expect(new Set(colour(TEST_DECK_SLOTS.red.map(idOf)))).toEqual(new Set(['body']));
        expect(new Set(colour(TEST_DECK_SLOTS.blue.map(idOf)))).toEqual(new Set(['mind']));
        expect(new Set(colour(TEST_DECK_SLOTS.purple.map(idOf)))).toEqual(new Set(['heart']));
    });

    it('the test deck fights each Act 1 foe to an outcome, plain and upgraded', () => {
        for (const deck of [[...lane.testDeck], lane.testDeck.map(id => `${id}+`)]) {
            for (const foe of [FloatEye, GreenJelly, DeathBeholder]) {
                const player = { ...deepClone(Player), knownCards: deck };
                const run = runOneEncounter(player, deepClone(foe), 3, 'greedy', { deck });
                expect(['victory', 'defeat'], `${foe.name}`).toContain(run.outcome);
                expect(run.plays).toBeGreaterThan(0);
            }
        }
    });
});

describe('the cards play the weather', () => {
    it('P-02 PAID: the hit, INFERNO 5 on the foe and 3 on you; its FREE line burns no one', () => {
        const paid = play(fight([idOf('P-02')]), 't0', true);
        expect(weather(paid)).toMatchObject({ 'foe-inferno': 5, 'your-inferno': 3 });
        const free = play(fight([idOf('P-02')]), 't0', false);
        expect(weather(free)).toMatchObject({ 'foe-inferno': 0, 'your-inferno': 0 });
    });

    it('only P-02 and P-09 put INFERNO on you, only PAID, and each prints it', () => {
        const burnsYou: string[] = [];
        for (const card of CARDS) {
            if (card.program?.global) continue;
            for (const paid of [false, true]) {
                const s = withWeather(fight([card.id]), { blizzard: 3, storm: 2 });
                if (programIllegalReason(s, 't0', paid, PROGRAM_KIT) !== null) continue;
                const mine = weather(play(s, 't0', paid))['your-inferno'];
                const printed = /INFERNO (\d+) on you/.exec((paid ? card.program?.paid : card.program?.free)?.text ?? '');
                expect(mine, `${card.name} ${paid ? 'PAID' : 'FREE'}`).toBe(printed ? Number(printed[1]) : 0);
                if (mine > 0) burnsYou.push(`${card.name} ${paid ? 'PAID' : 'FREE'}`);
            }
        }
        expect(burnsYou.sort()).toEqual(['Burn Together PAID', 'Hurl Your Fire PAID']);
    });

    it('P-09 PAID burns you 3, then hits for it: 4, your INFERNO and the STORM, never the foe\'s INFERNO (A8)', () => {
        const hit = (el: Parameters<typeof withWeather>[1]) => {
            const s = withWeather(fight([idOf('P-09')]), el);
            const after = play(s, 't0', true);
            return [s.enemy.health - after.enemy.health, weather(after)['your-inferno']];
        };
        const [base] = hit({});
        expect(hit({})).toEqual([base, 3]);
        expect(hit({ infFoe: 9 })).toEqual([base, 3]);
        expect(hit({ infSelf: 2, storm: 5 })).toEqual([base! + 7, 5]);
        // The witness reads the same hit: 2 more INFERNO on you is 2 more damage.
        const s = fight([idOf('P-09')]);
        expect(programLineValue(s, 't0', true, PROGRAM_KIT)).toBeLessThan(programLineValue(withWeather(s, { storm: 4 }), 't0', true, PROGRAM_KIT));
    });

    it('Douse, Spit Fire and Boil to Steam do nothing with the foe\'s INFERNO (A8)', () => {
        for (const slot of ['M-01', 'M-09', 'E-08']) {
            const s = withWeather(fight([idOf(slot)], 60), { infFoe: 6 });
            const after = play(s, 't0', true);
            expect([slot, after.player.health, weather(after)['foe-inferno'], weather(after).blizzard]).toEqual([slot, 60, 6, 0]);
        }
    });

    it('P-01 PAID doubles its hit on a burning foe', () => {
        const cold = fight([idOf('P-01')]);
        const hot = withWeather(cold, { infFoe: 1 });
        const hitCold = cold.enemy.health - play(cold, 't0', true).enemy.health;
        const hitHot = hot.enemy.health - play(hot, 't0', true).enemy.health;
        expect(hitCold).toBeGreaterThan(0);
        expect(hitHot).toBe(2 * hitCold);
    });

    it('M-06 doubles its GUARD while the foe is FROZEN', () => {
        const plain = play(fight([idOf('M-06')]), 't0', false);
        const frozen = play(withWeather(fight([idOf('M-06')]), { blizzard: 9, frozen: true }), 't0', false);
        expect(plain.guard).toBeGreaterThan(0);
        expect(frozen.guard).toBe(2 * (plain.guard ?? 0));
    });

    it('M-04 PAID puts all three elements up at 5, and EXILEs', () => {
        const s = play(fight([idOf('M-04')]), 't0', true);
        expect(weather(s)).toMatchObject({ 'foe-inferno': 5, blizzard: 5, storm: 5 });
        expect(s.program!.exiled).toContain(idOf('M-04'));
    });

    it('E-06 in play makes the STORM grow by 1 extra', () => {
        let s = play(fight([idOf('E-06'), idOf('E-05')]), 't0', false);
        s = play(s, 't1', false);
        expect(weather(s).storm).toBe(1);
        s = startTurn(resolveThreatPhase(s).state).state;
        // 1, then +1 growth, +1 from E-06.
        expect(weather(s).storm).toBe(3);
    });

    it('E-08 PAID spends your INFERNO for twice that much BLIZZARD and INFERNO on the foe', () => {
        const s = play(withWeather(fight([idOf('E-08')]), { infSelf: 3 }), 't0', true);
        expect(weather(s)).toMatchObject({ 'your-inferno': 0, blizzard: 6, 'foe-inferno': 6 });
    });
});

describe('Self-Immolation (spec 346 A9)', () => {
    const id = 'el-e-11n';

    it('is a purple Spell in the lane\'s reward pool, outside the 20-card test deck', () => {
        const card = getCardById(id)!;
        expect([card.name, card.cardType, card.color]).toEqual(['Self-Immolation', 'spell', 'heart']);
        expect(laneRewardPool(['elementalist'])).toContain(id);
        expect(getCardLane('elementalist')!.testDeck).not.toContain(id);
        expect([card.program!.free!.text, card.program!.paid!.text]).toEqual(['INFERNO 3', 'SACRIFICE 10, INFERNO 12. EXILE']);
    });

    it('FREE lays INFERNO 3 on the foe and costs nothing', () => {
        const after = play(fight([id], 40), 't0', false);
        expect([after.player.health, weather(after)['foe-inferno'], weather(after)['your-inferno']]).toEqual([40, 3, 0]);
        expect(after.program!.exiled).not.toContain(id);
    });

    it('PAID pays 10 VITAE, lays INFERNO 12 on the foe alone, and EXILEs', () => {
        const after = play(fight([id], 40), 't0', true);
        expect([after.player.health, weather(after)['foe-inferno'], weather(after)['your-inferno']]).toEqual([30, 12, 0]);
        expect(after.program!.exiled).toContain(id);
    });

    it('PAID is refused when the SACRIFICE cannot be paid, and 11 VITAE is enough', () => {
        expect(programIllegalReason(fight([id], 10), 't0', true, PROGRAM_KIT)).not.toBeNull();
        expect(programIllegalReason(fight([id], 10), 't0', false, PROGRAM_KIT)).toBeNull();
        expect(play(fight([id], 11), 't0', true).player.health).toBe(1);
    });

    it('INFERNO 12 burns 50 over five foe turns', () => {
        let s = play({ ...fight([id]), guard: 0 }, 't0', true);
        const start = s.enemy.health;
        for (let k = 0; k < 5; k++) s = startTurn({ ...resolveThreatPhase({ ...s, player: { ...s.player, health: 100 } }).state }).state;
        expect(start - s.enemy.health).toBe(50);
    });
});

/** A face made only of DEAL / GUARD / HEAL / INFERNO / BLIZZARD / STORM numbers. */
const PLAIN = /^(?:(?:DEAL \d+|GUARD \d+|HEAL \d+|INFERNO \d+|BLIZZARD \d+|STORM \d+)[,.;]?\s*)+$/;

function printedEqualsApplied(stats: BaseStats): { checked: number; mismatches: string[] } {
    const mismatches: string[] = [];
    let checked = 0;
    for (const card of CARDS) {
        if (card.program?.global) continue;
        for (const paid of [false, true]) {
            const before = fight([card.id], 100, stats);
            const hand = handCards(before).find(h => h.uid === 't0')!.card;
            const face = (paid ? hand.bottomActionText : hand.topActionText)
                .replace(/^(FREE|PAID) — /, '').replace(/ \((Ash|Tooth|Splinter|Rib|Skull|Saint)\)$/, '').replace(/ Costs 1 die\.$/, '')
                // A Spell's PAID ends in EXILE: a lifecycle word, no number.
                .replace(/ EXILE\.$/, '');
            if (!PLAIN.test(face)) continue;
            checked++;
            const sum = (re: RegExp): number => [...face.matchAll(re)].reduce((a, m) => a + Number(m[1]), 0);
            const want = {
                enemy: sum(/DEAL (\d+)/g), heal: sum(/HEAL (\d+)/g), guard: sum(/GUARD (\d+)/g),
                inferno: sum(/INFERNO (\d+)/g), blizzard: sum(/BLIZZARD (\d+)/g), storm: sum(/STORM (\d+)/g),
            };
            const after = play(before.player.health > 60 ? { ...before, player: { ...before.player, health: 60 } } : before, 't0', paid);
            const w = weather(after);
            const got = {
                enemy: before.enemy.health - after.enemy.health, heal: after.player.health - 60,
                guard: (after.guard ?? 0) - (before.guard ?? 0),
                inferno: w['foe-inferno'], blizzard: w.blizzard, storm: w.storm,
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
        expect(r.checked).toBeGreaterThanOrEqual(10);
        expect(r.mismatches).toEqual([]);
    });

    it('and at raised stats (the face prints the scaled number; the elements stay unscaled)', () => {
        const r = printedEqualsApplied({ body: 8, mind: 7, heart: 9 });
        expect(r.checked).toBeGreaterThanOrEqual(10);
        expect(r.mismatches).toEqual([]);
    });

    it('every card has a line that can be played in some state', () => {
        const never: string[] = [];
        for (const card of CARDS) {
            const states = [fight([card.id], 100), withWeather(fight([card.id], 40), { infFoe: 4, infSelf: 2, blizzard: 3, storm: 2 })];
            const ok = states.some(s => [false, true].some(p => programIllegalReason(s, 't0', p, PROGRAM_KIT) === null));
            if (!ok) never.push(card.id);
        }
        expect(never).toEqual([]);
    });
});

describe('the lines T voted on 2026-12-23', () => {
    const lines = (slot: string, ups = 0) => {
        const p = getCardById(idOf(slot) + '+'.repeat(ups))!.program!;
        return [p.free!.text, p.paid!.text];
    };

    it('print as voted, and an upgrade grows the element counts only', () => {
        expect(lines('P-05')).toEqual(['STORM 2', "DEAL 2× foe's STORM. EXILE"]);
        expect(lines('P-05', 1)).toEqual(['STORM 3', "DEAL 2× foe's STORM. EXILE"]);
        expect(lines('P-08')).toEqual(['BLIZZARD 2, STORM 1', "2× foe's BLIZZARD, 2× foe's STORM"]);
        expect(lines('P-08', 2)).toEqual(['BLIZZARD 4, STORM 3', "2× foe's BLIZZARD, 2× foe's STORM"]);
        expect(lines('P-09')[0]).toBe('INFERNO 2, STORM 1');
        expect(lines('P-09', 2)[0]).toBe('INFERNO 4, STORM 3');
        for (const ups of [0, 1, 2]) {
            expect(lines('M-01', ups)).toEqual(['HEAL 1× your INFERNO, remove your INFERNO', 'HEAL 2× your INFERNO, remove your INFERNO']);
            expect(lines('M-09', ups)).toEqual([
                'HEAL = half your INFERNO, move half your INFERNO to the foe', 'HEAL = your INFERNO, move 1× your INFERNO to the foe',
            ]);
        }
        expect(lines('M-04')[0]).toBe('INFERNO 1, BLIZZARD 1, STORM 1');
    });

    it('P-05 PAID is a DEAL of twice the STORM, leaves the STORM up, and EXILEs', () => {
        const s = withWeather(fight([idOf('P-05')]), { storm: 5 });
        const after = play(s, 't0', true);
        expect(s.enemy.health - after.enemy.health).toBe(10);
        expect(weather(after).storm).toBe(5);
        expect(after.program!.exiled).toContain(idOf('P-05'));
    });

    it('P-05 PAID is soaked by WARD and raised by VULNERABLE, as any DEAL', () => {
        const dealt = (patch: (s: CombatEncounterState) => CombatEncounterState) => {
            const s = patch(withWeather(fight([idOf('P-05')]), { storm: 5 }));
            return s.enemy.health - play(s, 't0', true).enemy.health;
        };
        expect(dealt(s => ({ ...s, enemyWords: { ...s.enemyWords!, ward: 4 } }))).toBe(6);
        const vulnerable = { effectId: 'debuff_vulnerable', remainingDuration: 2, intensity: 50, appliedAt: 1, tier: 1 as const };
        expect(dealt(s => ({ ...s, enemy: { ...s.enemy, effects: [vulnerable] } }))).toBe(15);
    });

    it('the FREE lines lay on the foe the weather they print', () => {
        const laid = (slot: string) => {
            const w = weather(play(fight([idOf(slot)]), 't0', false));
            return { inferno: w['foe-inferno'], blizzard: w.blizzard, storm: w.storm };
        };
        expect(laid('P-05')).toEqual({ inferno: 0, blizzard: 0, storm: 2 });
        expect(laid('P-08')).toEqual({ inferno: 0, blizzard: 2, storm: 1 });
        expect(laid('P-09')).toEqual({ inferno: 2, blizzard: 0, storm: 1 });
        expect(laid('M-04')).toEqual({ inferno: 1, blizzard: 1, storm: 1 });
    });

    it('P-08 PAID doubles both and is not EXILEd', () => {
        const after = play(withWeather(fight([idOf('P-08')]), { blizzard: 3, storm: 2 }), 't0', true);
        expect([weather(after).blizzard, weather(after).storm]).toEqual([6, 4]);
        expect(after.program!.exiled ?? []).not.toContain(idOf('P-08'));
    });

    it('M-01 FREE and M-09 FREE heal off your INFERNO, then take it away; half rounds down', () => {
        const burning = (slot: string) => {
            const s = withWeather(fight([idOf(slot)]), { infSelf: 5 });
            return { ...s, player: { ...s.player, health: 60 } };
        };
        const doused = play(burning('M-01'), 't0', false);
        expect([doused.player.health, weather(doused)['foe-inferno']]).toEqual([65, 0]);
        const half = play(burning('M-09'), 't0', false);
        expect([half.player.health, weather(half)['foe-inferno']]).toEqual([62, 2]);
        const all = play(burning('M-09'), 't0', true);
        expect([all.player.health, weather(all)['foe-inferno']]).toEqual([65, 5]);
    });
});

describe('no caps (Phase NC1)', () => {
    it('P-06b and P-09a PAID read the whole stack (T, 2026-10-26)', () => {
        expect(getCardById('el-p-06b')?.program?.paid?.text).toBe("GUARD {guard:5} + the foe's STORM, DRAW 1");
        expect(getCardById('el-p-09a')?.program?.paid?.text).toBe("INFERNO 3 on you, DEAL {deal:4} + your INFERNO + the foe's STORM");
    });

    it("P-06b PAID adds the whole STORM to its GUARD, past the old 12", () => {
        const guardAt = (storm: number) => play(withWeather(fight(['el-p-06b']), { storm }), 't0', true).guard ?? 0;
        expect(guardAt(20) - guardAt(0)).toBe(20);
    });
});

describe('the upgrade', () => {
    it('leaves alone only the five cards whose numbers are formulas or read off the fight', () => {
        const same = CARDS.filter(card => {
            const up = upgradeCard(card)!;
            const text = (c: typeof card) => JSON.stringify([c.program?.free?.text, c.program?.paid?.text, c.program?.global?.text]);
            return text(up) === text(card);
        }).map(c => c.name);
        expect(same.sort()).toEqual(['Bring the Hail', 'Douse the Flames', 'Raise the Drift', 'Scatter the Pages', 'Spit Fire']);
    });

    it('grows a hit by MAGNITUDE and an element by 1', () => {
        const up = getCardById(`${idOf('P-02')}+`)!;
        expect(up.program!.paid!.text).toBe('DEAL {deal:13}, INFERNO 6, INFERNO 3 on you');
        expect(getCardById(`${idOf('E-06')}+`)!.program!.global!.stormGrowth).toBe(2);
    });

    it('the library holds no placeholder "Elementalist <slot>" name', () => {
        expect(cardLibrary.filter(c => c.name.startsWith('Elementalist ')).length).toBe(0);
    });
});
