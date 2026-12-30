/**
 * The defeat screen's view model: the turn records of a lost fight, made into
 * the rows the screen draws. Every row's move, loss and VITAE left is read off
 * its own record; the last row is set apart and names what took the last
 * VITAE, or that the turns ran out.
 */

import { describe, expect, it } from '@jest/globals';
import type { CombatTurnRecord } from '@mechanics';

import {
    DEFEAT_BOOTS_LINES, DEFEAT_NO_MOVE, DEFEAT_NOTHING_BLOCKED, DEFEAT_TURNS_RAN_OUT,
} from '@/state/presenters/defeat-screen.copy';
import { DEFEAT_EARLIER_TURNS, DEFEAT_CURSE_PICTURES, selectDefeatVM, type DefeatInput } from '@/state/presenters/defeat-screen.engine';

const rec = (over: Partial<CombatTurnRecord> & { turn: number }): CombatTurnRecord => ({
    move: null, vitaeStart: 100, vitaeEnd: 100, healed: 0, losses: [], cursesCounted: [], barnaclesGained: 0, ...over,
});

const hit = (name: string, amount: number, blocked = 0) => ({ source: 'foe' as const, name, amount, blocked });
const COMMUNION = { name: 'Communion', kind: 'attack' };

const input = (records: CombatTurnRecord[], over: Partial<DefeatInput> = {}): DefeatInput => ({
    foeName: 'The Saint Beneath', turn: records.length ? records[records.length - 1].turn : 1,
    foeVitae: 143, foeMaxVitae: 640, playerMaxVitae: 200, records, cause: 'vitae', ...over,
});

/** The Saint fight in T's picture: turns 10 to 14, the last a Barnacle count. */
const SAINT: CombatTurnRecord[] = [
    rec({ turn: 9, move: COMMUNION, vitaeStart: 220, vitaeEnd: 197, losses: [hit('Communion', 23)] }),
    rec({ turn: 10, move: COMMUNION, vitaeStart: 197, vitaeEnd: 169, losses: [hit('Communion', 28, 4)] }),
    rec({ turn: 11, move: { name: 'Swell', kind: 'curse' }, vitaeStart: 169, vitaeEnd: 169, barnaclesGained: 3 }),
    rec({
        turn: 12, move: COMMUNION, vitaeStart: 169, vitaeEnd: 105, losses: [hit('Communion', 64)],
        cursesCounted: ['barnacle', 'barnacle', 'barnacle', 'barnacle'],
    }),
    rec({ turn: 13, move: { name: 'Tithe of the Drowned', kind: 'attack' }, vitaeStart: 105, vitaeEnd: 80, losses: [hit('Tithe of the Drowned', 25, 7)] }),
    rec({
        turn: 14, move: COMMUNION, vitaeStart: 80, vitaeEnd: 0, losses: [hit('Communion', 80)],
        cursesCounted: ['barnacle', 'barnacle', 'barnacle', 'barnacle', 'barnacle'],
    }),
];

describe('selectDefeatVM: the top (A10)', () => {
    it('names the turn and what the foe had left', () => {
        const vm = selectDefeatVM(input(SAINT));
        expect(vm.turnLine).toBe('Turn 14 · 143 of 640 left');
    });

    it('shows up to four earlier turns, oldest first, and the last blow set apart', () => {
        const vm = selectDefeatVM(input(SAINT));
        expect(DEFEAT_EARLIER_TURNS).toBe(4);
        expect(vm.rows.map(r => r.turn)).toEqual([10, 11, 12, 13]);
        expect(vm.last?.turn).toBe(14);
        expect(vm.rows.map(r => r.turn)).not.toContain(14);
    });

    it('shows fewer when the fight was short, and nothing when no turn was written', () => {
        const short = selectDefeatVM(input(SAINT.slice(-2)));
        expect(short.rows.map(r => r.turn)).toEqual([13]);
        expect(short.last?.turn).toBe(14);
        const none = selectDefeatVM(input([], { turn: 3 }));
        expect(none.rows).toEqual([]);
        expect(none.last).toBeNull();
        expect(none.turnLine).toBe('Turn 3 · 143 of 640 left');
    });
});

describe('selectDefeatVM: each row matches its record (A11)', () => {
    const vm = selectDefeatVM(input(SAINT));
    const row = (turn: number) => vm.rows.find(r => r.turn === turn)!;

    it('a hit: the move, the VITAE it took in red, what was blocked and the VITAE left', () => {
        expect(row(10)).toMatchObject({ title: 'Communion', lost: 28, lossLabel: '−28', vitaeLeft: 169, detail: '4 blocked' });
    });

    it('a turn with no attack: a grey 0 and what the move did', () => {
        expect(row(11)).toMatchObject({ title: 'Swell', lost: 0, lossLabel: '0', vitaeLeft: 169, detail: '3 Barnacles into your hand' });
    });

    it('a counting hit: how many Curses and what each dealt', () => {
        expect(row(12)).toMatchObject({ title: 'Communion', lost: 64, vitaeLeft: 105, detail: '4 Barnacles, 16 each' });
    });

    it('a full block: a 0 and what the wall stopped', () => {
        const blocked = selectDefeatVM(input([
            rec({ turn: 1, move: COMMUNION, vitaeStart: 50, vitaeEnd: 50, losses: [hit('Communion', 0, 9)] }),
            rec({ turn: 2, move: COMMUNION, vitaeStart: 50, vitaeEnd: 0, losses: [hit('Communion', 50)] }),
        ]));
        expect(blocked.rows[0]).toMatchObject({ title: 'Communion', lost: 0, lossLabel: '0', vitaeLeft: 50, detail: '9 blocked' });
    });

    it('a turn the foe lost: no move, a 0, and anything else that took VITAE by name', () => {
        const lostTurn = selectDefeatVM(input([
            rec({ turn: 1, move: null, vitaeStart: 50, vitaeEnd: 47, losses: [{ source: 'own', name: 'Spoiled Poultice', amount: 3, blocked: 0 }] }),
            rec({ turn: 2, move: null, vitaeStart: 47, vitaeEnd: 47 }),
            rec({ turn: 3, move: COMMUNION, vitaeStart: 47, vitaeEnd: 0, losses: [hit('Communion', 47)] }),
        ]));
        expect(lostTurn.rows[0]).toMatchObject({ title: DEFEAT_NO_MOVE, lost: 3, vitaeLeft: 47, detail: '3 from Spoiled Poultice' });
        expect(lostTurn.rows[1]).toMatchObject({ title: DEFEAT_NO_MOVE, lost: 0, lossLabel: '0', vitaeLeft: 47, detail: '' });
    });

    it('the small line keeps its order: Curses, blocked, Barnacles added, then the rest by name', () => {
        const busy = selectDefeatVM(input([
            rec({
                turn: 1, move: COMMUNION, vitaeStart: 100, vitaeEnd: 70,
                losses: [
                    { source: 'own', name: 'Spoiled Poultice', amount: 2, blocked: 0 },
                    hit('Communion', 24, 6),
                    { source: 'status', name: 'Bleed', amount: 4, blocked: 0 },
                ],
                cursesCounted: ['barnacle', 'pledge'], barnaclesGained: 1,
            }),
            rec({ turn: 2, move: COMMUNION, vitaeStart: 70, vitaeEnd: 0, losses: [hit('Communion', 70)] }),
        ]));
        expect(busy.rows[0].detail).toBe('2 Curses, 15 each · 6 blocked · 1 Barnacle into your hand · 2 from Spoiled Poultice · 4 from Bleed');
        expect(busy.rows[0].lost).toBe(30);
    });

    it('no "each" when the hit does not divide evenly', () => {
        const odd = selectDefeatVM(input([
            rec({ turn: 1, move: COMMUNION, vitaeStart: 100, vitaeEnd: 90, losses: [hit('Communion', 10)], cursesCounted: ['barnacle', 'barnacle', 'barnacle'] }),
            rec({ turn: 2, move: COMMUNION, vitaeStart: 90, vitaeEnd: 0, losses: [hit('Communion', 90)] }),
        ]));
        expect(odd.rows[0].detail).toBe('3 Barnacles');
    });

    it('no "each" when the counted Curses only added to the move\'s own hit, even if it divides evenly', () => {
        // Assess: 6 of its own and 2 for each Lien in hand. 12 over 3 is 4, and none of the three dealt 4.
        const assess = { name: 'Assess', kind: 'attack' };
        const blow = { move: assess, losses: [hit('Assess', 12)], cursesCounted: ['barnacle', 'barnacle', 'barnacle'], cursesAddOn: true as const };
        const vm = selectDefeatVM(input([
            rec({ turn: 1, vitaeStart: 24, vitaeEnd: 12, ...blow }),
            rec({ turn: 2, vitaeStart: 12, vitaeEnd: 0, ...blow }),
        ]));
        expect(vm.rows[0].detail).toBe('3 Barnacles');
        expect(vm.last?.detail).toBe(`3 Barnacles · ${DEFEAT_NOTHING_BLOCKED}`);
        expect(vm.last?.curses).toMatchObject({ pictures: ['barnacle', 'barnacle', 'barnacle'], each: null });
    });

    it('the VITAE bar: what is left and what the turn took, as parts of the whole', () => {
        expect(row(10).barLeft).toBeCloseTo(169 / 200);
        expect(row(10).barLost).toBeCloseTo(28 / 200);
        expect(row(11).barLost).toBe(0);
    });

    it('each row reads as one sentence', () => {
        expect(row(12).a11yLabel).toBe('Turn 12: Communion, 4 Barnacles, 16 each. 64 VITAE lost, 105 left.');
        expect(row(11).a11yLabel).toBe('Turn 11: Swell, 3 Barnacles into your hand. 0 VITAE lost, 169 left.');
    });
});

describe('selectDefeatVM: the last blow (A12)', () => {
    it('counted Curses: how many and what each dealt, each drawn with its card', () => {
        const last = selectDefeatVM(input(SAINT)).last!;
        expect(last).toMatchObject({ title: 'Communion', cause: 'foe', lost: 80, vitaeLeft: 0 });
        expect(last.detail).toBe(`5 Barnacles, 16 each · ${DEFEAT_NOTHING_BLOCKED}`);
        expect(last.curses).toEqual({ pictures: ['barnacle', 'barnacle', 'barnacle', 'barnacle', 'barnacle'], more: null, each: '× 16' });
    });

    it('a blow past the last VITAE: each Curse says what it dealt, and the row what was lost', () => {
        const five = Array<string>(5).fill('barnacle');
        const last = (amount: number, overkill: number, blocked = 0) => selectDefeatVM(input([
            rec({ turn: 1, move: COMMUNION, vitaeStart: amount, vitaeEnd: 0, losses: [{ ...hit('Communion', amount, blocked), overkill }], cursesCounted: five }),
        ])).last!;
        // Five at 16 against 50 left: 16 each, not 10.
        expect(last(50, 30)).toMatchObject({ lost: 50, detail: `5 Barnacles, 16 each · ${DEFEAT_NOTHING_BLOCKED}`, curses: { each: '× 16' } });
        // Against 47 left the capped loss divides by nothing: still 16 each.
        expect(last(47, 33)).toMatchObject({ lost: 47, curses: { each: '× 16' } });
        expect(last(47, 26, 7)).toMatchObject({ lost: 47, detail: '5 Barnacles, 16 each · 7 blocked', curses: { each: '× 16' } });
    });

    it('seven Curses draw five pictures and "+2"', () => {
        const seven = ['barnacle', 'pledge', 'barnacle', 'barnacle', 'pledge', 'barnacle', 'barnacle'];
        const last = selectDefeatVM(input([
            rec({ turn: 1, move: COMMUNION, vitaeStart: 70, vitaeEnd: 0, losses: [hit('Communion', 70)], cursesCounted: seven }),
        ])).last!;
        expect(DEFEAT_CURSE_PICTURES).toBe(5);
        expect(last.curses?.pictures).toEqual(seven.slice(0, 5));
        expect(last.curses?.more).toBe('+2');
        expect(last.curses?.each).toBe('× 10');
        expect(last.detail).toBe(`7 Curses, 10 each · ${DEFEAT_NOTHING_BLOCKED}`);
    });

    it('a blocked last blow says what was blocked, and a move that counted nothing draws no Curses', () => {
        const last = selectDefeatVM(input([
            rec({ turn: 1, move: COMMUNION, vitaeStart: 30, vitaeEnd: 0, losses: [hit('Communion', 30, 5)] }),
        ])).last!;
        expect(last.detail).toBe('5 blocked');
        expect(last.curses).toBeNull();
    });
});

describe('selectDefeatVM: the cause in the last row (A13)', () => {
    it('a card\'s own cost: the card is named', () => {
        const last = selectDefeatVM(input([
            rec({
                turn: 1, move: COMMUNION, vitaeStart: 20, vitaeEnd: 0,
                losses: [hit('Communion', 15), { source: 'own', name: 'Blood Oath', amount: 5, blocked: 0 }],
            }),
        ])).last!;
        expect(last).toMatchObject({ title: 'Blood Oath', cause: 'own', lost: 20, vitaeLeft: 0 });
        expect(last.detail).toBe('15 from Communion · 5 from Blood Oath');
    });

    it('a status that ticked: the status is named', () => {
        const last = selectDefeatVM(input([
            rec({ turn: 1, move: null, vitaeStart: 4, vitaeEnd: 0, losses: [{ source: 'status', name: 'Bleed', amount: 4, blocked: 0 }] }),
        ])).last!;
        expect(last).toMatchObject({ title: 'Bleed', cause: 'status', lost: 4, vitaeLeft: 0 });
        expect(last.curses).toBeNull();
    });

    it('the turn limit: says the turns ran out and shows the VITAE left', () => {
        const last = selectDefeatVM(input([
            rec({ turn: 20, move: COMMUNION, vitaeStart: 60, vitaeEnd: 48, losses: [hit('Communion', 12, 3)] }),
        ], { cause: 'turn-limit' })).last!;
        expect(last).toMatchObject({ title: DEFEAT_TURNS_RAN_OUT, cause: 'turn-limit', lost: 12, vitaeLeft: 48 });
        expect(last.detail).toBe('3 blocked · 12 from Communion');
        expect(last.a11yLabel).toBe(`Turn 20: ${DEFEAT_TURNS_RAN_OUT}, 3 blocked · 12 from Communion. 12 VITAE lost, 48 left.`);
    });
});

describe('the defeat screen names the boots the run died in (347 A12)', () => {
    const boots = (worn: string) => ({ worn, left: {}, used: [] }) as unknown as DefeatInput['boots'];

    it('reads the worn pair\'s line, the same words as the copy', () => {
        expect(selectDefeatVM(input(SAINT, { boots: boots('sea') })).bootsLine).toBe(DEFEAT_BOOTS_LINES.sea);
        expect(DEFEAT_BOOTS_LINES.sea.startsWith('You fell in a drowned man')).toBe(true);
    });

    it('says nothing in the penitent\'s own boots, or with no boots saved', () => {
        expect(selectDefeatVM(input(SAINT, { boots: boots('own') })).bootsLine).toBeNull();
        expect(selectDefeatVM(input(SAINT)).bootsLine).toBeNull();
    });

    it('has one line for each of the nine pairs', () => {
        expect(Object.keys(DEFEAT_BOOTS_LINES).sort()).toEqual(
            ['carrier', 'gambler', 'lamplighter', 'pass', 'patron', 'quiet', 'sea', 'shepherd', 'warden'],
        );
    });
});

