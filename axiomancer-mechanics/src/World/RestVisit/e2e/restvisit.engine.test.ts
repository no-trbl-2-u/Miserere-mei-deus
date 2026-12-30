/**
 * Night visitors: who comes and when, the heal, and the saved open visit.
 * Driven through the public barrel with test visitors.
 */

import { describe, it, expect } from 'vitest';

import {
    createCharacter,
    createGameStore,
    createNewGameState,
    rollRestVisit,
    openRestVisit,
    answerRestVisit,
    pickInRestVisit,
    closeRestVisit,
    visitorsFor,
    HAZARD_SCAR_FLAG_PREFIX,
} from '../../../index';
import type {
    GameState,
    RestNight,
    VisitHost,
    VisitNight,
    VisitOutcome,
    VisitResultHandlers,
    Visitor,
    NightRoller,
} from '../../../index';

const outcome = (id: string, extra: Partial<VisitOutcome> = {}): VisitOutcome => ({ id, line: id, results: [], ...extra });

const night = (id: string, extra: Partial<VisitNight['answers']> = {}): VisitNight => ({
    arriving: id,
    answers: { rest: outcome(`${id}-rest`), attack: outcome(`${id}-attack`), greet: outcome(`${id}-greet`), ...extra },
});

const camp = (id: string, nodeId: string): Visitor => ({ id, name: id, kind: 'camp', nodeId, nights: [night(id)] });
const own = (id: string, nodeId: string): Visitor => ({
    id, name: id, kind: 'village', nodeId, bootsId: `${id}-boots`,
    nights: [night(`${id}-1`), night(`${id}-2`), night(`${id}-3`)],
});
const common = (id: string): Visitor => ({ id, name: id, kind: 'common', nights: [night(id)] });

const ROSTER: readonly Visitor[] = [
    camp('bearer', 'bw-w4'), camp('swimmer', 'bw-h5'), camp('taker', 'bw-l3'),
    own('stakeholder', 'bw-t4'), own('seller', 'bw-m5'),
    common('pedlar'), common('lodger'), common('lookout'),
];

function host(runId = 'run', over: Partial<VisitHost> = {}): VisitHost {
    const player = createCharacter({ name: 'P', level: 1, baseStats: { heart: 1, body: 1, mind: 1 } });
    return { runId, player: { ...player, maxHealth: 100, health: 40, currency: 50 }, flags: [], ...over };
}

const atCamp = (nodeId = 'bw-w4', over: Partial<RestNight> = {}): RestNight =>
    ({ nodeId, place: 'camp', choice: 'rest', roster: ROSTER, healAmount: 25, price: 0, ...over });
const atVillage = (nodeId = 'bw-t4', over: Partial<RestNight> = {}): RestNight =>
    ({ nodeId, place: 'village', roster: ROSTER, healAmount: 25, price: 6, ...over });

const SEEDS = Array.from({ length: 4000 }, (_, i) => `run-${i}`);

/** Sleeps the night, answers and closes, so the next night can be slept. */
function sleep(state: VisitHost, rest: RestNight): { state: VisitHost; who: string | null } {
    const rolled = rollRestVisit(state, rest);
    const who = rolled.visit?.visitorId ?? null;
    return { state: closeRestVisit(answerRestVisit(rolled.state, rest.roster, 'greet'), rest.roster), who };
}

/** The first run whose night brings a visit. */
function visited(rest: RestNight, over: Partial<VisitHost> = {}): VisitHost {
    for (const seed of SEEDS) {
        const rolled = rollRestVisit(host(seed, over), rest);
        if (rolled.visit) return rolled.state;
    }
    throw new Error('no seed brought a visit');
}

const slept = (healShare: number): NightRoller => () => ({ healShare, results: [], own: true });

describe('night visitors — how often', () => {
    it('brings a camp its own visitor half the time', () => {
        const came = SEEDS.map(s => rollRestVisit(host(s), atCamp('bw-h5')).visit).filter(v => v !== null);
        expect(came.length / SEEDS.length).toBeCloseTo(0.5, 1);
        expect(came.every(v => v.visitorId === 'swimmer')).toBe(true);
    });

    it('brings a village someone 35% of the time, half its own and half a common one', () => {
        const came = SEEDS.map(s => rollRestVisit(host(s), atVillage()).visit?.visitorId).filter(Boolean) as string[];
        expect(Math.abs(came.length / SEEDS.length - 0.35)).toBeLessThan(0.03);
        const owns = came.filter(id => id === 'stakeholder').length;
        expect(Math.abs(owns / came.length - 0.5)).toBeLessThan(0.05);
        expect(new Set(came)).toEqual(new Set(['stakeholder', 'pedlar', 'lodger', 'lookout']));
    });

    it('brings no one to an upgrade, to a quiet sleeper or to a chapter with no visitors', () => {
        for (const rest of [atCamp('bw-w4', { choice: 'upgrade' }), atVillage('bw-t4', { quiet: true }), atCamp('bw-w4', { roster: [] })]) {
            for (const seed of SEEDS.slice(0, 200)) {
                const start = host(seed);
                const rolled = rollRestVisit(start, rest);
                expect(rolled.visit).toBeNull();
                expect(rolled.state).toBe(start);
            }
        }
        expect(visitorsFor('charcoal-wood')).toEqual([]);
    });
});

describe('night visitors — who', () => {
    it('never brings the same common visitor twice running, and never a camp visitor to a village', () => {
        let state = host();
        const commons: string[] = [];
        for (let i = 0; i < 600; i++) {
            const slept = sleep(state, atVillage(i % 2 ? 'bw-t4' : 'bw-m5'));
            state = slept.state;
            expect(['bearer', 'swimmer', 'taker']).not.toContain(slept.who);
            if (slept.who && ['pedlar', 'lodger', 'lookout'].includes(slept.who)) commons.push(slept.who);
        }
        expect(commons.length).toBeGreaterThan(100);
        expect(commons.filter((id, i) => id === commons[i - 1])).toEqual([]);
    });

    it('gives a village visitor each night once, in an order the run shuffles, then its half to the common ones', () => {
        const orders = new Set<string>();
        for (const runId of SEEDS.slice(0, 20)) {
            let state = host(runId);
            const nights: number[] = [];
            for (let i = 0; i < 80; i++) {
                const rolled = rollRestVisit(state, atVillage());
                if (rolled.visit?.visitorId === 'stakeholder') {
                    nights.push(rolled.visit.night);
                    expect(openRestVisit(rolled.state, ROSTER)!.night.arriving).toBe(`stakeholder-${rolled.visit.night + 1}`);
                }
                state = closeRestVisit(answerRestVisit(rolled.state, ROSTER, 'greet'), ROSTER);
            }
            expect([...nights].sort()).toEqual([0, 1, 2]);
            expect(state.visitors!.villageNights).toEqual({ stakeholder: 3 });
            orders.add(nights.join());
        }
        expect(orders.size).toBeGreaterThan(3);
    });

    it('stops a village visitor once its boots are taken', () => {
        const visitors = { met: [], nights: 0, villageNights: {}, boots: ['stakeholder'] };
        const came = SEEDS.slice(0, 1000).map(s => rollRestVisit(host(s, { visitors }), atVillage()).visit?.visitorId);
        expect(came).not.toContain('stakeholder');
        expect(came.filter(Boolean).length / came.length).toBeGreaterThan(0.3);
    });

    it('draws a common visitor where the village has none of its own yet', () => {
        const roster = ROSTER.filter(v => v.kind !== 'village');
        const came = SEEDS.slice(0, 1000).map(s => rollRestVisit(host(s), atVillage('bw-t4', { roster })).visit?.visitorId);
        expect(Math.abs(came.filter(Boolean).length / came.length - 0.35)).toBeLessThan(0.05);
    });

    it('brings a camp visitor once a run, and a new run can meet them again', () => {
        const state = visited(atCamp());
        expect(state.visitors!.met).toEqual(['bearer']);
        const closed = closeRestVisit(answerRestVisit(state, ROSTER, 'attack'), ROSTER);
        for (let i = 0; i < 200; i++) {
            const again = { ...closed, visitors: { ...closed.visitors!, nights: i } };
            expect(rollRestVisit(again, atCamp()).visit).toBeNull();
        }
        const store = createGameStore({ load: () => null, save: () => {} }, { visitors: closed.visitors });
        store.getState().resetRun({ keepCharacter: true });
        expect(store.getState().visitors).toBeUndefined();
    });
});

describe('night visitors — closing the game', () => {
    function saving() {
        let saved: GameState | null = null;
        return {
            load: () => (saved ? (JSON.parse(JSON.stringify(saved)) as GameState) : null),
            save: (s: GameState) => { saved = s; },
        };
    }

    it('brings back the same open visit', () => {
        const state = visited(atVillage());
        const adapter = saving();
        createGameStore(adapter, { visitors: state.visitors, runId: state.runId }).getState().save();
        const loaded = createGameStore(adapter).getState();
        expect(loaded.visitors).toEqual(state.visitors);
        const again = rollRestVisit(loaded, atVillage());
        expect(again.visit).toEqual(state.visitors!.open);
        expect(again.state).toBe(loaded);
    });

    it('does not change the roll of a night not yet slept', () => {
        for (const seed of SEEDS.slice(0, 50)) {
            const start = JSON.stringify(host(seed));
            expect(rollRestVisit(JSON.parse(start), atVillage()).visit)
                .toEqual(rollRestVisit(JSON.parse(start), atVillage()).visit);
        }
    });

    it('loads a save written before visitors', () => {
        const old = createNewGameState();
        expect(old.visitors).toBeUndefined();
        const adapter = saving();
        adapter.save(old);
        const store = createGameStore(adapter);
        store.getState().save();
        expect('visitors' in adapter.load()!).toBe(false);
    });
});

describe('night visitors — the heal', () => {
    const rest = (share: number, over: Partial<VisitHost> = {}) =>
        answerRestVisit(visited(atVillage(), { dying: true, ...over }), ROSTER, 'rest', {}, slept(share));

    it('heals the share its night rolls, takes the price and clears dying', () => {
        const half = rest(0.5);
        expect([half.player.health, half.player.currency, half.dying]).toEqual([53, 44, undefined]);
        expect(half.visitors!.open!.answered!.chips).toEqual([{ kind: 'heal', gained: true, amount: 13 }]);
    });

    it('takes no price and leaves dying on a night with no heal', () => {
        const none = rest(0);
        expect([none.player.health, none.player.currency, none.dying]).toEqual([40, 50, true]);
    });

    it.each(['attack', 'greet'] as const)('gives %s no heal, though the scar still mends', (answer) => {
        const state = visited(atVillage(), { dying: true, flags: [`${HAZARD_SCAR_FLAG_PREFIX}10`] });
        const after = answerRestVisit(state, ROSTER, answer);
        expect([after.player.health, after.player.currency, after.dying]).toEqual([40, 50, true]);
        expect([after.player.maxHealth, after.flags]).toEqual([110, []]);
    });

    it('runs what the night does, and drops the visitor\'s own result when it says so', () => {
        const roster = [{ ...camp('bearer', 'bw-w4'), nights: [night('n', { rest: outcome('r', { results: [{ kind: 'lose-card' }] }) })] }] as Visitor[];
        const seen: string[] = [];
        const handlers: VisitResultHandlers = {
            'lose-vitae': (state) => { seen.push('lose-vitae'); return { status: 'done', state, chips: [] }; },
            'lose-card': (state) => { seen.push('lose-card'); return { status: 'done', state, chips: [] }; },
        };
        const open = visited(atCamp('bw-w4', { roster }));
        answerRestVisit(open, roster, 'rest', handlers, () => ({ healShare: 0, results: [{ kind: 'lose-vitae', percent: 10 }], own: false }));
        expect(seen).toEqual(['lose-vitae']);
    });

    it('gives a camp visitor\'s own result after CONTINUE RESTING half the time, and always to the other answers', () => {
        const results: VisitOutcome['results'] = [{ kind: 'lose-card' }];
        const roster = [{ ...camp('bearer', 'bw-w4'), nights: [night('n', { rest: outcome('r', { results }), greet: outcome('g', { results }) })] }] as Visitor[];
        let runs = 0;
        const handlers: VisitResultHandlers = { 'lose-card': (state) => { runs += 1; return { status: 'done', state, chips: [] }; } };
        const opens = SEEDS.map(s => rollRestVisit(host(s), atCamp('bw-w4', { roster })).state).filter(s => s.visitors!.open);
        // A night with nothing of its own, so only the visitor's result is counted.
        opens.forEach(open => answerRestVisit(open, roster, 'rest', handlers, () => ({ healShare: 1, results: [], own: true })));
        expect(Math.abs(runs / opens.length - 0.5)).toBeLessThan(0.04);
        runs = 0;
        opens.forEach(open => answerRestVisit(open, roster, 'greet', handlers));
        expect(runs).toBe(opens.length);
    });
});

describe('night visitors — the answer and its results', () => {
    const withResults = (answers: Partial<VisitNight['answers']>): Visitor[] =>
        [{ id: 'bearer', name: 'bearer', kind: 'camp', nodeId: 'bw-w4', nights: [night('n', answers)] }];

    it('rolls one of two outcomes, the same after a reload', () => {
        const roster = withResults({ greet: [outcome('a'), outcome('b')] });
        const rolled = new Set<string>();
        for (const seed of SEEDS.slice(0, 200)) {
            const state = rollRestVisit(host(seed), atCamp('bw-w4', { roster })).state;
            if (!state.visitors!.open) continue;
            const first = answerRestVisit(state, roster, 'greet').visitors!.open!.answered!.outcomeId;
            expect(answerRestVisit(JSON.parse(JSON.stringify(state)), roster, 'greet').visitors!.open!.answered!.outcomeId).toBe(first);
            rolled.add(first);
        }
        expect(rolled).toEqual(new Set(['a', 'b']));
    });

    it('runs the second result when the first cannot happen, waits on an ask, and cannot be skipped', () => {
        const roster = withResults({
            greet: outcome('g', {
                results: [
                    { kind: 'lose-card', second: { kind: 'shillings', amount: 3 } },
                    { kind: 'remove-card', count: 1 },
                ],
            }),
        });
        const handlers: VisitResultHandlers = {
            'lose-card': () => ({ status: 'cannot' }),
            shillings: (state, result) => ({
                status: 'done',
                state: { ...state, player: { ...state.player, currency: state.player.currency + result.amount } },
                chips: [{ kind: 'shillings', gained: true, amount: result.amount }],
            }),
            'remove-card': (state, _result, { pick }) => (pick
                ? { status: 'done', state, chips: [{ kind: 'remove-card', gained: false, cardId: pick.cardId }] }
                : { status: 'ask', ask: { kind: 'remove-card', cardIds: ['x'] } }),
        };
        const open = visited(atCamp('bw-w4', { roster }));
        expect(closeRestVisit(open, roster)).toBe(open);

        const asked = answerRestVisit(open, roster, 'greet', handlers);
        expect(asked.player.currency).toBe(53);
        expect(asked.visitors!.open!.answered!.ask).toEqual({ kind: 'remove-card', cardIds: ['x'] });
        expect(closeRestVisit(asked, roster)).toBe(asked);
        expect(answerRestVisit(asked, roster, 'rest', handlers)).toBe(asked);

        const done = pickInRestVisit(asked, roster, { cardId: 'x' }, handlers);
        expect(done.visitors!.open!.answered!.chips.map(c => c.kind)).toEqual(['shillings', 'remove-card']);
        expect(done.visitors!.open!.answered!.ask).toBeUndefined();
        expect(closeRestVisit(done, roster).visitors!.open).toBeUndefined();
    });

    it('closes a visit whose visitor is no longer in the game', () => {
        expect(closeRestVisit(visited(atCamp()), []).visitors!.open).toBeUndefined();
    });
});
