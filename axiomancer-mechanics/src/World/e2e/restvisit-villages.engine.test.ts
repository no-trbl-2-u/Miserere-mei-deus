/** The two who come back: a different night each time, and their boots. */
import { describe, expect, it } from 'vitest';
import {
    answerRestVisit, closeRestVisit, createNewGameState, leftBoots, openRestVisit, pickInRestVisit,
    rollRestVisit, settleVisitFight, visitorsFor, wornBoots, VISIT_RESULT_HANDLERS,
    type GameState, type VisitAnswerId, type VisitResult, type VisitResultHandlers, type Visitor,
} from '../..';
import { bootsResult } from '../RestVisit/results-boots';

const ROSTER = visitorsFor('breakwater');
const VILLAGES = [
    { id: 'stakeholder', nodeId: 'bw-t4', boots: 'gambler' },
    { id: 'night-seller', nodeId: 'bw-m5', boots: 'lamplighter' },
] as const;
const ANSWERS: readonly VisitAnswerId[] = ['rest', 'attack', 'greet'];

const own = (id: string): Visitor & { kind: 'village' } => {
    const visitor = ROSTER.find(v => v.id === id);
    if (visitor?.kind !== 'village') throw new Error(`no village visitor ${id}`);
    return visitor;
};

/** The other kinds of result are their own chunks' work: here they do nothing. */
const inert = (<S>(state: S) => ({ status: 'done' as const, state, chips: [] })) as never;
const HANDLERS: VisitResultHandlers = {
    shillings: inert, flask: inert, upgrade: inert, 'hone-die': inert, 'remove-card': inert,
    'free-card': inert, 'next-fight': inert, fight: inert, 'lose-vitae': inert,
    boots: bootsResult,
};

function sleeper(nodeId: string, currency = 100): GameState {
    const base = createNewGameState({ characterId: 'the-chosen' });
    return {
        ...base,
        player: { ...base.player, currency },
        world: { ...base.world, currentMap: { ...base.world.currentMap, currentNode: nodeId } },
    };
}

/** Sleeps paid nights until the village's own visitor comes, or `limit` nights pass. */
function nextCall(state: GameState, id: string, nodeId: string, limit = 200): GameState | null {
    let next = state;
    for (let i = 0; i < limit; i++) {
        const rolled = rollRestVisit(next, {
            nodeId, place: 'village', roster: ROSTER, healAmount: 10, price: 6,
        });
        next = rolled.state;
        if (rolled.visit?.visitorId === id) return next;
        if (rolled.visit) next = closeRestVisit(next, []);
    }
    return null;
}

function answer(state: GameState, how: VisitAnswerId): GameState {
    return answerRestVisit(state, ROSTER, how, HANDLERS);
}

/** Declines anything on sale and ends the night. */
function decline(state: GameState): GameState {
    const asked = state.visitors?.open?.answered?.ask;
    return closeRestVisit(asked ? pickInRestVisit(state, ROSTER, { skip: true }, HANDLERS) : state, ROSTER);
}

const resultsOf = (visitor: Visitor, night: number, how: VisitAnswerId): readonly VisitResult[] => {
    const outcome = visitor.nights[night]!.answers[how];
    if (!('results' in outcome)) throw new Error('a village answer is one outcome');
    return outcome.results;
};

const boots = (result: VisitResult) =>
    result.kind === 'boots' ? result : result.kind === 'fight' && result.prize?.kind === 'boots' ? result.prize : null;

/** An answer tonight that neither gives the boots nor offers them. */
const quietAnswer = (state: GameState): VisitAnswerId => {
    const { visitorId, night } = state.visitors!.open!;
    return ANSWERS.find(a => resultsOf(own(visitorId), night, a).every(r => !boots(r)))!;
};

const wayTonight = (state: GameState, how: 'sale' | 'given'): VisitAnswerId | undefined => {
    const { visitorId, night } = state.visitors!.open!;
    return ANSWERS.find(a => resultsOf(own(visitorId), night, a).some(r => boots(r)?.how === how));
};

/** Sleeps through this visitor's calls until the night that offers `how`. */
function callThatOffers(start: GameState, id: string, nodeId: string, how: 'sale' | 'given'): GameState {
    let state = start;
    for (;;) {
        const called = nextCall(state, id, nodeId)!;
        if (wayTonight(called, how)) return called;
        state = decline(answer(called, quietAnswer(called)));
    }
}

describe.each(VILLAGES)('$id', ({ id, nodeId, boots: pair }) => {
    it('has a different night each time and does not come after the third', () => {
        let state: GameState = sleeper(nodeId);
        const arrivals: string[] = [];
        for (let call = 0; call < 3; call++) {
            const called = nextCall(state, id, nodeId)!;
            arrivals.push(openRestVisit(called, ROSTER)!.night.arriving);
            state = decline(answer(called, quietAnswer(called)));
        }
        expect(new Set(arrivals).size).toBe(3);
        expect(nextCall(state, id, nodeId)).toBeNull();
    });

    it('offers the boots once on each night, by a different way each time, and repeats no result', () => {
        const visitor = own(id);
        const ways = visitor.nights.map((_, night) => {
            const offered = ANSWERS.flatMap(a => resultsOf(visitor, night, a)).map(boots).filter(Boolean);
            expect(offered).toHaveLength(1);
            return offered[0]!;
        });
        expect(new Set(ways.map(w => w.how))).toEqual(new Set(['sale', 'won', 'given']));
        expect(ways.find(w => w.how === 'sale')!.price).toBe(25);
        const outcomes = visitor.nights.flatMap(n => ANSWERS.map(a => n.answers[a])).flat();
        expect(new Set(outcomes.map(o => (o as { id: string }).id)).size).toBe(9);
        expect(new Set(outcomes.map(o => (o as { line: string }).line)).size).toBe(9);
        const results = outcomes.flatMap(o => (o as { results: readonly VisitResult[] }).results);
        expect(new Set(results.map(r => JSON.stringify(r))).size).toBe(results.length);
    });

    it('sells them for 25 shillings, and the sale can be declined', () => {
        const called = callThatOffers(sleeper(nodeId), id, nodeId, 'sale');
        const offered = answer(called, wayTonight(called, 'sale')!);
        expect(offered.visitors!.open!.answered!.ask).toEqual({ kind: 'boots', itemId: pair, price: 25 });

        const declined = decline(offered);
        expect(declined.player.currency).toBe(offered.player.currency);
        expect(wornBoots(declined)).toBe('own');
        expect(declined.visitors!.boots).toEqual([]);
        if (declined.visitors!.villageNights[id]! < 3) expect(nextCall(declined, id, nodeId)).not.toBeNull();

        const poor = { ...offered, player: { ...offered.player, currency: 24 } };
        expect(pickInRestVisit(poor, ROSTER, { buy: true }, HANDLERS).visitors!.open!.answered!.ask).toBeDefined();

        const bought = pickInRestVisit(offered, ROSTER, { buy: true }, HANDLERS);
        expect(bought.player.currency).toBe(offered.player.currency - 25);
        expect(wornBoots(bought)).toBe(pair);
        expect(leftBoots(bought)).toEqual([{ map: 'breakwater', nodeId, boots: 'own' }]);
        expect(nextCall(closeRestVisit(bought, ROSTER), id, nodeId)).toBeNull();
    });

    it('leaves them by the bed for one who sleeps on, and then stops coming', () => {
        const called = callThatOffers(sleeper(nodeId), id, nodeId, 'given');
        const given = answer(called, 'rest');
        expect(given.visitors!.open!.answered!.chips).toEqual(expect.arrayContaining([
            { kind: 'boots', gained: true, itemId: pair },
            { kind: 'boots', gained: false, itemId: 'own' },
        ]));
        expect(wornBoots(given)).toBe(pair);
        expect(given.visitors!.boots).toEqual([id]);
        expect(nextCall(closeRestVisit(given, ROSTER), id, nodeId)).toBeNull();
    });

    it('gives them at a win, the prize of the fight', () => {
        const called = nextCall(sleeper(nodeId), id, nodeId)!;
        const prize = bootsResult(called, { kind: 'boots', how: 'won' }, {
            visitor: own(id), visit: called.visitors!.open!, rng: () => 0,
        });
        if (prize.status !== 'done') throw new Error('the prize is paid without asking');
        expect(wornBoots(prize.state)).toBe(pair);
        expect(nextCall(closeRestVisit(prize.state, []), id, nodeId)).toBeNull();
    });
});

it.each(VILLAGES)('$id: a won fight opens the visit again to name both pairs', ({ id, nodeId, boots: pair }) => {
    const called = nextCall(sleeper(nodeId), id, nodeId)!;
    const { open, ...visitors } = called.visitors!;
    const owed: GameState = {
        ...called,
        visitors: {
            ...visitors,
            fight: {
                foe: 'wreck-picker', level: 5, visit: open!, answer: 'attack', outcomeId: 'won',
                prize: { kind: 'boots', how: 'won' },
            },
        },
    };
    const settled = settleVisitFight(owed);
    expect(settled.visitors!.open!.answered!.chips).toEqual([
        { kind: 'boots', gained: true, itemId: pair },
        { kind: 'boots', gained: false, itemId: 'own' },
    ]);
    expect(wornBoots(settled)).toBe(pair);
    expect(settled.visitors!.open!.answered!.line).toBe('');
    expect(closeRestVisit(settled, ROSTER).visitors!.open).toBeUndefined();
});

it('keeps every line within the rest cap', () => {
    for (const { id } of VILLAGES) {
        for (const { arriving, answers } of own(id).nights) {
            const lines = [arriving, ...ANSWERS.flatMap(a => {
                const { line, results } = answers[a] as { line: string; results: readonly VisitResult[] };
                return [line, ...results.flatMap(r => (r.second?.line ? [r.second.line] : []))];
            })];
            for (const line of lines) {
                expect(line.split(' ').length).toBeLessThanOrEqual(45);
                expect(line).not.toMatch(/["!;]/);
            }
        }
    }
});

it('the boots handler is registered', () => {
    expect(VISIT_RESULT_HANDLERS.boots).toBe(bootsResult);
});
