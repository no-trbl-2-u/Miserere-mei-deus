/**
 * Hermetic screen test - `/quest` per stage (phase QL1c, A10).
 *
 * One test per stage the engine reads off the quest log (`offer`, `turn-in`,
 * `waiting`, `locked`), on the staged questline of
 * `test-utils/questlineFixture.ts`. The buttons dispatch the engine's calls
 * through the store; LEAVE closes the screen; a `card-pick` opens the spoils
 * tiles over it.
 */

import { afterAll, beforeAll, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import React from 'react';

import { CARD_LANES, getRelicById, type GameState } from '@mechanics';

import QuestScreen from '@/app/quest/index';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { rewardCardVMs } from '@/state/presenters/combat-encounter.engine';
import type { AppStore } from '@/state/store';
import { createFixtureStore } from '@/test-utils/fixtureStore';
import { LANE_STEP_DECK, laneStep } from '@/test-utils/laneDeck';
import {
    FIXTURE_LINE,
    FIXTURE_NODES,
    acceptFixtureStep,
    fillFixtureStep,
    registerFixtureQuestline,
    unregisterFixtureQuestline,
} from '@/test-utils/questlineFixture';

const mockBack = jest.fn();
jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ replace: jest.fn(), push: jest.fn(), back: () => mockBack(), canGoBack: () => true }),
}));

beforeAll(() => { registerFixtureQuestline(); });
afterAll(() => { unregisterFixtureQuestline(); });

function gs(store: AppStore): GameState {
    return store.getState() as unknown as GameState;
}

/** A store on quest node `node` with the screen opened on it, rendered. */
function open(node: number, description?: string) {
    const handle = createFixtureStore({
        id: `ql1c-screen-${node}`,
        seed: `ql1c-screen-${node}`,
        world: { continent: 'coastal-continent', map: 'breakwater', node: FIXTURE_NODES[node - 1] ?? FIXTURE_NODES[0] },
    });
    const view = () => render(
        <GameStoreProvider store={handle.store}>
            <QuestScreen />
        </GameStoreProvider>,
    );
    const resolve = () => handle.actions.resolveCurrentMapEvent(undefined, {
        kind: 'quest', questline: FIXTURE_LINE, node, description: description ?? 'A line.', lockedLine: 'Not yet.',
    });
    return { ...handle, view, resolve };
}

describe('/quest - offer', () => {
    it('shows the card: the requirement, no counter, the pay before ACCEPT, no eyebrow or step count, LEAVE left of ACCEPT', () => {
        const { resolve, view } = open(1, 'A sailor wants the Gallows crossed.');
        resolve();
        view();
        expect(screen.getByTestId('quest-giver-line').props.children).toBe('A sailor wants the Gallows crossed.');
        expect(screen.queryByText('A QUEST')).toBeNull();
        expect(screen.queryByText(/STEP/)).toBeNull();
        expect(screen.queryByTestId('quest-step-eyebrow')).toBeNull();
        expect(screen.getByTestId('quest-offer')).toBeTruthy();
        expect(screen.getByTestId('quest-card-name').props.children).toBe('Cross the Gallows');
        expect(screen.getByText('Cross a hazard')).toBeTruthy();
        expect(screen.queryByText('0 of 1')).toBeNull();
        expect(screen.queryByText('0/1')).toBeNull();
        expect(screen.getByText('+40 XP')).toBeTruthy();
        expect(screen.getByText('+10 SHILLINGS')).toBeTruthy();
        expect(screen.queryByTestId('quest-card-underway')).toBeNull();
        expect(screen.getByTestId('quest-accept-button')).toBeTruthy();
        expect(screen.getByTestId('quest-leave-button')).toBeTruthy();
        expect(screen.queryByTestId('quest-turn-in-button')).toBeNull();
        const order = screen.getAllByRole('button').map(b => b.props.testID);
        expect(order.indexOf('quest-leave-button')).toBeLessThan(order.indexOf('quest-accept-button'));
    });

    it('ACCEPT starts the step: the gold mark shows and only LEAVE is left', () => {
        const { store, resolve, view } = open(1);
        resolve();
        view();
        fireEvent.press(screen.getByTestId('quest-accept-button'));
        expect(gs(store).quests.active.map(q => q.name)).toEqual(['Cross the Gallows']);
        expect(screen.queryByTestId('quest-accept-button')).toBeNull();
        expect(screen.queryByTestId('quest-accepted-line')).toBeNull();
        expect(screen.getByTestId('quest-card-underway')).toBeTruthy();
        expect(screen.getByTestId('quest-leave-button')).toBeTruthy();
    });

    it('LEAVE closes the screen and accepts nothing', () => {
        const { store, resolve, view } = open(1);
        resolve();
        view();
        fireEvent.press(screen.getByTestId('quest-leave-button'));
        expect(store.getState().quest.open).toBeNull();
        expect(gs(store).quests.active).toEqual([]);
        expect(screen.getByTestId('quest-inactive')).toBeTruthy();
    });
});

describe('/quest - turn-in', () => {
    it('shows the finished step with its pay and TURN IN, then the next offer on the same screen', () => {
        const { store, resolve, view } = open(2);
        acceptFixtureStep(store, 1);
        fillFixtureStep(store, 1);
        resolve();
        view();
        expect(screen.getByTestId('quest-turn-in')).toBeTruthy();
        expect(screen.queryByTestId('quest-card-underway')).toBeNull();
        // The ask is marked done with a gold tick (it has no counter) and the pay is lit.
        expect(screen.getByTestId('quest-turn-in-objective-goal')).toBeTruthy();
        expect(screen.getByTestId('quest-turn-in-tick-goal')).toBeTruthy();
        expect(screen.getByTestId('quest-card-pay-lit')).toBeTruthy();
        expect(screen.queryByTestId('quest-card-paid')).toBeNull();
        expect(screen.queryByTestId('quest-paid')).toBeNull();
        const order = screen.getAllByRole('button').map(b => b.props.testID);
        expect(order.indexOf('quest-leave-button')).toBeLessThan(order.indexOf('quest-turn-in-button'));
        expect(screen.getByText('Cross the Gallows')).toBeTruthy();
        expect(screen.queryByText('1 of 1')).toBeNull();
        expect(screen.queryByText('1/1')).toBeNull();
        expect(screen.queryByTestId('quest-accept-button')).toBeNull();

        const before = gs(store).player.currency;
        fireEvent.press(screen.getByTestId('quest-turn-in-button'));

        expect(gs(store).player.currency).toBe(before + 10);
        // The ledger of what was paid, and the next offer, on the same screen.
        expect(screen.getByTestId('quest-paid')).toBeTruthy();
        const line = screen.getByTestId('quest-paid').props.children;
        expect(Array.isArray(line) ? line.join('') : line).toBe('+40 XP · +10 SHILLINGS');
        expect(screen.getByTestId('quest-offer')).toBeTruthy();
        expect(screen.queryByTestId('quest-card-pay-lit')).toBeNull();
        expect(screen.getByText('Thin the Quay')).toBeTruthy();
        expect(screen.queryByTestId('quest-turn-in-button')).toBeNull();
        expect(screen.getByTestId('quest-accept-button')).toBeTruthy();
    });

    it('a card-pick opens the spoils tiles over the screen: TAKE CARD adds the card', () => {
        const { store, resolve, view } = open(3);
        store.setState({ player: { ...gs(store).player, knownCards: [...LANE_STEP_DECK] } } as never);
        acceptFixtureStep(store, 2);
        fillFixtureStep(store, 2);
        resolve();
        view();
        fireEvent.press(screen.getByTestId('quest-turn-in-button'));
        expect(screen.getByTestId('combat-rewards')).toBeTruthy();
        const offers = store.getState().quest.cardOffers;
        expect(offers).toHaveLength(3);
        // Each seal's number is that lane's cards in the deck.
        for (const cardId of offers) {
            const lane = CARD_LANES[laneStep(cardId)]!;
            expect(within(screen.getByTestId(`combat-reward-${cardId}`)).getByTestId(`lane-count-${lane.id}`)).toHaveTextContent(String(laneStep(cardId)));
        }
        fireEvent.press(screen.getByTestId(`combat-reward-${offers[0]}`));
        fireEvent.press(screen.getByTestId('combat-reward-confirm'));
        expect(gs(store).player.combatRewardCards).toEqual([offers[0]]);
        expect(screen.queryByTestId('combat-rewards')).toBeNull();
    });

    it('a card-pick prints each card at the numbers the next fight will use, worn stats counted', () => {
        const { store, resolve, view } = open(3);
        acceptFixtureStep(store, 2);
        fillFixtureStep(store, 2);
        resolve();
        view();
        fireEvent.press(screen.getByTestId('quest-turn-in-button'));
        // A card whose numbers lean on Body, so the worn +5 shows.
        const offers = ['grey-strike', 'grey-ward'];
        // +5 Body worn over a base of 5.
        act(() => {
            store.setState({ quest: { ...store.getState().quest, cardOffers: offers }, player: {
                ...gs(store).player, baseStats: { heart: 5, body: 5, mind: 5 },
                equipment: { weapon: null, armor: null, relics: [getRelicById('relic-crimson-circlet')!] },
            } } as never);
        });
        const worn = rewardCardVMs(offers, { heart: 5, body: 10, mind: 5 });
        const bare = rewardCardVMs(offers);
        expect(worn.some((card, i) => card.face.paidLine !== bare[i]!.face.paidLine)).toBe(true);
        for (const card of worn) {
            const line = within(screen.getByTestId(`combat-reward-${card.cardId}`)).getByTestId('combat-card-face-paid-line');
            expect(line.props.accessibilityLabel).toBe(card.face.paidLine);
        }
    });
});

describe("/quest - the chain's end", () => {
    it('keeps the last card marked paid, all four beads gold, and offers only LEAVE', () => {
        const { store, resolve, view } = open(5);
        store.setState({
            quests: {
                ...gs(store).quests,
                completed: ['Cross the Gallows', 'Thin the Quay', 'Break the Elite', 'Fell the Warden'],
            },
        } as never);
        resolve();
        view();
        expect(screen.getByTestId('quest-card-name').props.children).toBe('Fell the Warden');
        expect(screen.getByTestId('quest-card-paid')).toBeTruthy();
        expect(screen.getByTestId('quest-card-pay-lit')).toBeTruthy();
        expect(screen.getByTestId('quest-bead-4-current-done')).toBeTruthy();
        expect(screen.getByTestId('quest-bead-1-done-done')).toBeTruthy();
        expect(screen.queryByTestId('quest-accept-button')).toBeNull();
        expect(screen.queryByTestId('quest-turn-in-button')).toBeNull();
        expect(screen.getByTestId('quest-leave-button')).toBeTruthy();
    });
});

describe('/quest - waiting', () => {
    it('shows the step so far and only LEAVE', () => {
        const { store, resolve, view } = open(2);
        acceptFixtureStep(store, 1);
        resolve();
        view();
        expect(screen.getByTestId('quest-waiting')).toBeTruthy();
        expect(screen.getByTestId('quest-card-underway')).toBeTruthy();
        expect(screen.queryByText('0 of 1')).toBeNull();
        expect(screen.queryByTestId('quest-turn-in-button')).toBeNull();
        expect(screen.queryByTestId('quest-accept-button')).toBeNull();
        expect(screen.getByTestId('quest-leave-button')).toBeTruthy();
    });
});

describe('/quest - locked', () => {
    it('shows one line and LEAVE', () => {
        const { resolve, view } = open(3);
        resolve();
        view();
        expect(screen.getByTestId('quest-locked-line')).toBeTruthy();
        expect(screen.getByTestId('quest-locked')).toBeTruthy();
        expect(screen.queryByTestId('quest-giver-line')).toBeNull();
        expect(screen.getByTestId('quest-card-pay')).toBeTruthy();
        expect(screen.queryByTestId('quest-card-pay-lit')).toBeNull();
        expect(screen.queryByTestId('quest-card-underway')).toBeNull();
        expect(screen.queryByTestId('quest-offer')).toBeNull();
        expect(screen.queryByTestId('quest-waiting')).toBeNull();
        expect(screen.queryByTestId('quest-accept-button')).toBeNull();
        expect(screen.queryByTestId('quest-turn-in-button')).toBeNull();
        expect(screen.getByTestId('quest-leave-button')).toBeTruthy();
    });
});

describe('/quest - the card', () => {
    it('shows an item a step pays, with its name, on the card', () => {
        const { resolve, view } = open(3);
        resolve();
        view();
        // Node 3 turns the giver away; the card shows the step it would offer, with its pay.
        expect(screen.getByTestId('quest-card-pay-item-minor-healing-potion')).toBeTruthy();
        expect(screen.getByText('+40 XP')).toBeTruthy();
    });

    it('draws four beads labelled for a screen reader and no visible count', () => {
        const { resolve, view } = open(1);
        resolve();
        view();
        expect(screen.getByTestId('quest-beads').props.accessibilityLabel).toBe('Step 1 of 4');
        expect(screen.getByTestId('quest-bead-1-current')).toBeTruthy();
        expect(screen.getByTestId('quest-bead-2-ahead')).toBeTruthy();
        expect(screen.queryByText(/of 4/)).toBeNull();
    });

    it('a finished step reads as a gold filled bead', () => {
        const { store, resolve, view } = open(2);
        acceptFixtureStep(store, 1);
        fillFixtureStep(store, 1);
        resolve();
        view();
        fireEvent.press(screen.getByTestId('quest-turn-in-button'));
        expect(screen.getByTestId('quest-bead-1-done-done')).toBeTruthy();
        expect(screen.getByTestId('quest-bead-2-current')).toBeTruthy();
    });
});

describe('/quest - closed', () => {
    it('with nothing open it shows the empty shell and pops the route', () => {
        mockBack.mockClear();
        const { view } = open(1);
        view();
        expect(screen.getByTestId('quest-inactive')).toBeTruthy();
        expect(mockBack).toHaveBeenCalled();
    });
});
