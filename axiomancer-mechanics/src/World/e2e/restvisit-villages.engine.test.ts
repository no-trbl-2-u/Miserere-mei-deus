/** The two who come back: a different night each time, and their boots. */
import { describe, expect, it } from 'vitest';
import {
    answerRestVisit, closeRestVisit, createNewGameState, leftBoots, openRestVisit, pickInRestVisit,
    rollRestVisit, visitorsFor, wornBoots, VISIT_RESULT_HANDLERS,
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
    'free-card': inert, 'next-fight': inert, fight: inert,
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

describe.each(VILLAGES)('$id', ({ id, nodeId, boots: pair }) => {
    it('has a different night each time and does not come after the third', () => {
        let state: GameState = sleeper(nodeId);
        const arrivals: string[] = [];
        for (let night = 0; night < 3; night++) {
            const called = nextCall(state, id, nodeId)!;
            expect(called.visitors!.open!.night).toBe(night);
            arrivals.push(openRestVisit(called, ROSTER)!.night.arriving);
            const how = ANSWERS.find(a => resultsOf(own(id), night, a).every(r => !boots(r)))!;
            state = decline(answer(called, how));
        }
        expect(new Set(arrivals).size).toBe(3);
        expect(nextCall(state, id, nodeId)).toBeNull();
    });

    it('offers the boots once a night, by a different way each time, and repeats no result', () => {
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
        const night = own(id).nights.findIndex((_, i) => ANSWERS.some(a => resultsOf(own(id), i, a).some(r => boots(r)?.how === 'sale')));
        const how = ANSWERS.find(a => resultsOf(own(id), night, a).some(r => boots(r)?.how === 'sale'))!;
        let state: GameState = sleeper(nodeId);
        for (let i = 0; i < night; i++) {
            const quiet = ANSWERS.find(a => resultsOf(own(id), i, a).every(r => !boots(r)))!;
            state = decline(answer(nextCall(state, id, nodeId)!, quiet));
        }
        const offered = answer(nextCall(state, id, nodeId)!, how);
        expect(offered.visitors!.open!.answered!.ask).toEqual({ kind: 'boots', itemId: pair, price: 25 });

        const declined = decline(offered);
        expect(declined.player.currency).toBe(offered.player.currency);
        expect(wornBoots(declined)).toBe('own');
        expect(declined.visitors!.boots).toEqual([]);
        if (night < 2) expect(nextCall(declined, id, nodeId)).not.toBeNull();

        const poor = { ...offered, player: { ...offered.player, currency: 24 } };
        expect(pickInRestVisit(poor, ROSTER, { buy: true }, HANDLERS).visitors!.open!.answered!.ask).toBeDefined();

        const bought = pickInRestVisit(offered, ROSTER, { buy: true }, HANDLERS);
        expect(bought.player.currency).toBe(offered.player.currency - 25);
        expect(wornBoots(bought)).toBe(pair);
        expect(leftBoots(bought)).toEqual([{ map: 'breakwater', nodeId, boots: 'own' }]);
        expect(nextCall(closeRestVisit(bought, ROSTER), id, nodeId)).toBeNull();
    });

    it('leaves them by the bed on the third night, and then stops coming', () => {
        let state: GameState = sleeper(nodeId);
        for (let i = 0; i < 2; i++) {
            const quiet = ANSWERS.find(a => resultsOf(own(id), i, a).every(r => !boots(r)))!;
            state = decline(answer(nextCall(state, id, nodeId)!, quiet));
        }
        const given = answer(nextCall(state, id, nodeId)!, 'rest');
        expect(wornBoots(given)).toBe(pair);
        expect(given.visitors!.boots).toEqual([id]);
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

it('the boots handler is registered', () => {
    expect(VISIT_RESULT_HANDLERS.boots).toBe(bootsResult);
});
