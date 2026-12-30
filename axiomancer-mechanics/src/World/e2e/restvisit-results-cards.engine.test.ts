/**
 * Night visitors: what an answer does to cards and shillings,
 * and what happens instead when it cannot. Staged visitors, through the public
 * visit API.
 */

import { describe, it, expect } from 'vitest';
import { getCardById, upgradeLevel } from '../../Cards';
import { MIN_COMBAT_DECK_SIZE } from '../../Cards/card.removal';
import { buildCombatDeck } from '../../Combat/combat.deck';
import { createNewGameState } from '../../Game/game.reducer';
import { getConsumableById } from '../../Items/consumable.library';
import { EQUIPMENT_LANE } from '../../Items/equipment.library';
import {
    answerRestVisit, closeRestVisit, pickInRestVisit, rollRestVisit,
    type VisitHost, type VisitPick, type VisitResult, type Visitor,
} from '../RestVisit';

const GREY = 'grey-strike';

/** A camp visitor whose every answer does `results`. */
function visitorDoing(results: VisitResult[]): Visitor {
    const outcome = { id: 'only', line: 'It happens.', results };
    return {
        id: 'staged', name: 'Staged', kind: 'camp', nodeId: 'bw-w4',
        nights: [{ arriving: 'Someone.', answers: { rest: outcome, attack: outcome, greet: outcome } }],
    };
}

interface Stage { deck: string[]; currency?: number }

/** A run with that deck and purse, woken by a visitor doing `results`, and answered. */
function visit(results: VisitResult[], { deck, currency = 0 }: Stage) {
    const roster = [visitorDoing(results)];
    const fresh = createNewGameState({ startMap: 'breakwater' });
    const player = {
        ...fresh.player, knownCards: deck, combatRewardCards: [], currency, startingLaneIds: ['defender'],
    };
    const night = { nodeId: 'bw-w4', place: 'camp' as const, roster, healAmount: 0, price: 0 };
    for (let run = 0; ; run++) {
        const slept = rollRestVisit<VisitHost>({ ...fresh, player, runId: `run-${run}` }, night);
        if (slept.visit === null) continue;
        const answered = answerRestVisit(slept.state, roster, 'greet');
        return { roster, state: answered };
    }
}

const answeredOf = (state: VisitHost) => state.visitors!.open!.answered!;
const pick = (roster: Visitor[], state: VisitHost, choice: VisitPick) => pickInRestVisit(state, roster, choice);
const deckOf = (state: VisitHost) => buildCombatDeck(state.player);
const greys = (n: number) => Array.from({ length: n }, () => GREY);

describe('free card', () => {
    it('offers three from the reward pool and adds the one picked', () => {
        const { roster, state } = visit([{ kind: 'free-card' }], { deck: greys(10) });
        const offered = answeredOf(state).ask!.cardIds!;
        expect(offered).toHaveLength(3);
        const taken = pick(roster, state, { cardId: offered[1]! });
        expect(deckOf(taken)).toEqual([...greys(10), offered[1]]);
        expect(answeredOf(taken).chips).toEqual([{ kind: 'free-card', gained: true, cardId: offered[1] }]);
        expect(answeredOf(taken).waiting).toEqual([]);
    });

    it('offers them upgraded once when the visitor says so', () => {
        const { state } = visit([{ kind: 'free-card', upgraded: true }], { deck: greys(10) });
        expect(answeredOf(state).ask!.cardIds!.map(upgradeLevel)).toEqual([1, 1, 1]);
    });

    it('asks again for a card not offered, and takes nothing when declined', () => {
        const { roster, state } = visit([{ kind: 'free-card' }], { deck: greys(10) });
        expect(answeredOf(pick(roster, state, { cardId: 'nothing' })).ask).toEqual(answeredOf(state).ask);
        const declined = pick(roster, state, { skip: true });
        expect(deckOf(declined)).toEqual(greys(10));
        expect(answeredOf(declined).waiting).toEqual([]);
        expect(closeRestVisit(declined, roster).visitors!.open).toBeUndefined();
    });
});

describe('remove a card', () => {
    const two: VisitResult = { kind: 'remove-card', count: 2, second: { kind: 'shillings', amount: 5 } };

    it('takes the two cards picked, free, without raising the removal price', () => {
        const { roster, state } = visit([two], { deck: [...greys(10), 'grey-ward', 'grey-word'] });
        const once = pick(roster, state, { cardId: 'grey-ward' });
        const twice = pick(roster, once, { cardId: 'grey-word' });
        expect(deckOf(twice)).toEqual(greys(10));
        expect(twice.player.cardRemovals).toBe(state.player.cardRemovals);
        expect(twice.player.currency).toBe(0);
        expect(answeredOf(twice).chips.map(c => c.cardId)).toEqual(['grey-ward', 'grey-word']);
    });

    it('stops at the floor after one, with no second result', () => {
        const { roster, state } = visit([two], { deck: greys(11) });
        const once = pick(roster, state, { cardId: GREY });
        expect(deckOf(once)).toHaveLength(MIN_COMBAT_DECK_SIZE);
        expect(once.player.currency).toBe(0);
        expect(answeredOf(once).waiting).toEqual([]);
    });

    it('runs the second result when the deck is already at the floor', () => {
        const { state } = visit([two], { deck: greys(10) });
        expect(deckOf(state)).toHaveLength(10);
        expect(answeredOf(state).chips).toEqual([{ kind: 'shillings', gained: true, amount: 5 }]);
    });
});

describe('lose a card', () => {
    const lose: VisitResult = { kind: 'lose-card', second: { kind: 'shillings', amount: -3 } };

    it('takes one card at random', () => {
        const { state } = visit([lose], { deck: greys(11), currency: 9 });
        expect(deckOf(state)).toHaveLength(10);
        expect(state.player.currency).toBe(9);
        expect(answeredOf(state).chips).toEqual([{ kind: 'lose-card', gained: false, cardId: GREY }]);
    });

    it('never goes below ten cards, and the second result happens instead', () => {
        const { state } = visit([lose], { deck: greys(10), currency: 9 });
        expect(deckOf(state)).toHaveLength(10);
        expect(state.player.currency).toBe(6);
        expect(answeredOf(state).chips).toEqual([{ kind: 'shillings', gained: false, amount: 3 }]);
    });
});

describe('upgrades', () => {
    it('upgrades the card the player picks', () => {
        const { roster, state } = visit([{ kind: 'upgrade', choose: 'pick' }], { deck: greys(10) });
        expect(answeredOf(state).ask!.cardIds).toEqual([GREY]);
        const done = pick(roster, state, { cardId: GREY });
        expect(deckOf(done).filter(id => id === `${GREY}+`)).toHaveLength(1);
        expect(answeredOf(done).chips).toEqual([{ kind: 'upgrade', gained: true, cardId: GREY, toCardId: `${GREY}+` }]);
    });

    it('upgrades a random card without asking', () => {
        const { state } = visit([{ kind: 'upgrade', choose: 'random' }], { deck: greys(10) });
        expect(answeredOf(state).ask).toBeUndefined();
        expect(deckOf(state).filter(id => id === `${GREY}+`)).toHaveLength(1);
    });

    it('drops a random upgraded card one step', () => {
        const { state } = visit([{ kind: 'lose-upgrade' }], { deck: [...greys(9), `${GREY}+`] });
        expect(deckOf(state)).toEqual(greys(10));
        expect(answeredOf(state).chips).toEqual([
            { kind: 'lose-upgrade', gained: false, cardId: `${GREY}+`, toCardId: GREY },
        ]);
    });

    it('runs the second result when no card is upgraded', () => {
        const { state } = visit(
            [{ kind: 'lose-upgrade', second: { kind: 'shillings', amount: 2 } }],
            { deck: greys(10) },
        );
        expect(deckOf(state)).toEqual(greys(10));
        expect(state.player.currency).toBe(2);
    });
});

describe('two results in one answer', () => {
    it('loses a random card, then asks which card to upgrade', () => {
        const { roster, state } = visit(
            [{ kind: 'lose-card' }, { kind: 'upgrade', choose: 'pick' }],
            { deck: greys(11) },
        );
        expect(deckOf(state)).toHaveLength(10);
        expect(answeredOf(state).ask!.kind).toBe('upgrade');
        const done = pick(roster, state, { cardId: GREY });
        expect(answeredOf(done).chips.map(c => c.kind)).toEqual(['lose-card', 'upgrade']);
        expect(answeredOf(done).waiting).toEqual([]);
    });

    it('takes shillings, then upgrades a random card', () => {
        const { state } = visit(
            [{ kind: 'shillings', amount: -8 }, { kind: 'upgrade', choose: 'random' }],
            { deck: greys(10), currency: 8 },
        );
        expect(state.player.currency).toBe(0);
        expect(answeredOf(state).chips.map(c => c.kind)).toEqual(['shillings', 'upgrade']);
    });
});

describe('shillings', () => {
    it('gains them, and loses them down to 0 with a chip for what was taken', () => {
        expect(visit([{ kind: 'shillings', amount: 25 }], { deck: greys(10) }).state.player.currency).toBe(25);
        const { state } = visit([{ kind: 'shillings', amount: -20 }], { deck: greys(10), currency: 7 });
        expect(state.player.currency).toBe(0);
        expect(answeredOf(state).chips).toEqual([{ kind: 'shillings', gained: false, amount: 7 }]);
    });

    it('runs the second result on an empty purse', () => {
        const { state } = visit(
            [{ kind: 'shillings', amount: -4, second: { kind: 'flask', count: 1 } }],
            { deck: greys(10) },
        );
        expect(answeredOf(state).chips.map(c => c.kind)).toEqual(['flask']);
    });
});

const flaskId = getConsumableById('minor-healing-potion')!.id;
const flasksIn = (state: VisitHost) => state.player.inventory
    .filter(item => item.id === flaskId)
    .reduce((sum, item) => sum + ('quantity' in item ? item.quantity : 1), 0);

describe('flasks', () => {
    it('gives the small flasks', () => {
        const { state } = visit([{ kind: 'flask', count: 2 }], { deck: greys(10) });
        expect(flasksIn(state)).toBe(2);
    });

    it('sells one at its price, and only to a purse that can pay', () => {
        const sale: VisitResult = { kind: 'flask', count: 1, price: 3 };
        const rich = visit([sale], { deck: greys(10), currency: 5 });
        expect(answeredOf(rich.state).ask).toEqual({ kind: 'flask', itemId: flaskId, price: 3 });
        const bought = pick(rich.roster, rich.state, { buy: true });
        expect([bought.player.currency, flasksIn(bought)]).toEqual([2, 1]);

        const poor = visit([sale], { deck: greys(10), currency: 2 });
        const tried = pick(poor.roster, poor.state, { buy: true });
        expect(answeredOf(tried).ask).toBeDefined();
        const declined = pick(poor.roster, tried, { skip: true });
        expect([declined.player.currency, flasksIn(declined)]).toEqual([2, 0]);
        expect(answeredOf(declined).waiting).toEqual([]);
    });
});

describe('equipment', () => {
    it('gives a lane piece into the satchel', () => {
        const { state } = visit([{ kind: 'equipment' }], { deck: greys(10) });
        const [chip] = answeredOf(state).chips;
        expect(EQUIPMENT_LANE[chip!.itemId!]).toBeDefined();
        expect(state.player.inventory.map(item => item.id)).toContain(chip!.itemId);
    });

    it('sells an armor at 40 shillings, the same piece after a reload', () => {
        const sale: VisitResult = { kind: 'equipment', slot: 'armor', price: 40 };
        const { roster, state } = visit([sale], { deck: greys(10), currency: 41 });
        const { itemId } = answeredOf(state).ask!;
        const reloaded = JSON.parse(JSON.stringify(state)) as typeof state;
        const bought = pick(roster, reloaded, { buy: true });
        expect(bought.player.currency).toBe(1);
        expect(bought.player.inventory).toContainEqual(expect.objectContaining({ id: itemId, slot: 'armor' }));
        expect(answeredOf(bought).chips).toEqual([
            { kind: 'shillings', gained: false, amount: 40 },
            { kind: 'equipment', gained: true, itemId },
        ]);
    });
});

it('every card a visit names resolves', () => {
    const { state } = visit([{ kind: 'free-card', upgraded: true }], { deck: greys(10) });
    expect(answeredOf(state).ask!.cardIds!.every(id => getCardById(id) !== undefined)).toBe(true);
});
