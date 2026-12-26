/**
 * The card pick a won fight owes, back on screen after a load: the gate opens it
 * on the map and nowhere else, and the screen shows the saved cards, answers
 * once and goes back to the map.
 */

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import React from 'react';
import { ScrollView } from 'react-native';
import { CARD_LANES, getRelicById, relicLibrary, type GameState, type OwedCardReward } from '@mechanics';

import CardRewardScreen from '@/app/card-reward/index';
import { OwedRewardGate } from '@/components/OwedRewardGate';
import { reopenOwedRewardAction } from '@/state/combat/store-actions';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { rewardCardVMs } from '@/state/presenters/combat-encounter.engine';
import { createAppStore, type AppStore } from '@/state/store';
import { createFixtureStore } from '@/test-utils/fixtureStore';
import { LANE_STEP_DECK, laneStep } from '@/test-utils/laneDeck';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';

const mockPush = jest.fn();
const mockBack = jest.fn();
const mockDismissTo = jest.fn();
let mockCanGoBack = true;
let mockPath = '/(tabs)/exploration/index';
let mockOpen = false;

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ push: mockPush, back: mockBack, dismissTo: mockDismissTo, canGoBack: () => mockCanGoBack }),
    usePathname: () => mockPath,
    isRouteOpen: () => mockOpen,
}));

beforeEach(() => { mockPath = '/(tabs)/exploration/index'; mockCanGoBack = true; mockOpen = false; });
afterEach(() => { mockPush.mockClear(); mockBack.mockClear(); });

const PICK: OwedCardReward = { offers: ['grey-ward', 'grey-strike'], upgrade: null, laneLine: 'A lane line.' };

function storeOwing(owedCardReward: OwedCardReward | undefined): AppStore {
    return createAppStore({ adapter: createMemoryAdapter(), overrides: { owedCardReward } });
}
const gs = (store: AppStore): GameState => store.getState() as unknown as GameState;
const gate = (store: AppStore) => <GameStoreProvider store={store}><OwedRewardGate /></GameStoreProvider>;

describe('OwedRewardGate', () => {
    it('opens an owed pick once on the map, however often it re-renders', () => {
        const view = render(gate(storeOwing(PICK)));
        view.rerender(gate(storeOwing(PICK)));
        expect(mockPush.mock.calls).toEqual([['/card-reward']]);
    });

    it.each(['/', '/index', '/(tabs)/deck/index', '/combat-encounter/index'])('waits on %s, then opens on the map', (path) => {
        mockPath = path;
        const store = storeOwing(PICK);
        const view = render(gate(store));
        expect(mockPush).not.toHaveBeenCalled();
        mockPath = '/(tabs)/exploration/index';
        view.rerender(gate(store));
        expect(mockPush).toHaveBeenCalledTimes(1);
    });

    it('in a run saved inside the Labyrinth, waits for the Labyrinth', () => {
        const store = storeOwing(PICK);
        store.setState({ labyrinthUi: { session: {} } } as never);
        const view = render(gate(store));
        expect(mockPush).not.toHaveBeenCalled();
        mockPath = '/labyrinth/index';
        view.rerender(gate(store));
        expect(mockPush.mock.calls).toEqual([['/card-reward']]);
    });

    it('opens it again when a back press lands on the map unanswered', () => {
        const store = storeOwing(PICK);
        const view = render(gate(store));
        mockPath = '/card-reward/index';
        view.rerender(gate(store));
        mockPath = '/(tabs)/exploration/index';
        view.rerender(gate(store));
        expect(mockPush).toHaveBeenCalledTimes(2);
    });

    it('does not stack a second screen when the pick is already up', () => {
        mockOpen = true;
        render(gate(storeOwing(PICK)));
        expect(mockPush).not.toHaveBeenCalled();
    });

    it('opens the pick of the owed-cards state fixture', () => {
        render(gate(createFixtureStore('apprentice-owed-cards').store));
        expect(mockPush.mock.calls).toEqual([['/card-reward']]);
    });

    it('does nothing with no pick owed', () => {
        render(gate(storeOwing(undefined)));
        expect(mockPush).not.toHaveBeenCalled();
    });

    it('queues an owed relic for its own screen, pushing nothing itself', () => {
        const item = relicLibrary[0]!;
        const store = storeOwing({ offers: [], upgrade: null, relicDrop: { item, eliteName: 'The Creditor' } });
        store.setState({ player: { ...gs(store).player, inventory: [item] } } as never);
        render(gate(store));
        expect(mockPush).not.toHaveBeenCalled();
        expect(store.getState().itemReward.queue.map((e) => e.item.id)).toEqual([item.id]);
    });
});

describe('the /card-reward screen', () => {
    function open(): AppStore {
        const store = storeOwing(PICK);
        reopenOwedRewardAction(store);
        render(<GameStoreProvider store={store}><CardRewardScreen /></GameStoreProvider>);
        return store;
    }

    it('shows the saved cards and lane line, and takes one', () => {
        const store = open();
        expect(screen.getByTestId('combat-reward-lane-line')).toHaveTextContent('A lane line.');
        expect(screen.getByTestId('combat-reward-grey-strike')).toBeTruthy();
        act(() => { fireEvent.press(screen.getByTestId('combat-reward-grey-ward')); });
        act(() => { fireEvent.press(screen.getByTestId('combat-reward-confirm')); });
        expect(gs(store).player.combatRewardCards).toContain('grey-ward');
        expect(gs(store).owedCardReward).toBeUndefined();
        expect(mockBack).toHaveBeenCalledTimes(1);
    });

    it('counts each offered card\'s lane in the deck, on its seal', () => {
        const offers = CARD_LANES.slice(0, 3).map((lane) => lane.cardIds[1]!);
        const store = storeOwing({ ...PICK, offers });
        store.setState({ player: { ...gs(store).player, knownCards: [...LANE_STEP_DECK], combatRewardCards: [] } } as never);
        reopenOwedRewardAction(store);
        render(<GameStoreProvider store={store}><CardRewardScreen /></GameStoreProvider>);
        for (const cardId of offers) {
            const lane = CARD_LANES[laneStep(cardId)]!;
            expect(within(screen.getByTestId(`combat-reward-${cardId}`)).getByTestId(`lane-count-${lane.id}`)).toHaveTextContent(String(laneStep(cardId)));
        }
    });

    it('prints each card at the numbers the next fight will use, worn stats counted', () => {
        const store = open();
        // +5 Body worn over a base of 5.
        act(() => {
            store.setState({ player: {
                ...gs(store).player, baseStats: { heart: 5, body: 5, mind: 5 },
                equipment: { weapon: null, armor: null, relics: [getRelicById('relic-crimson-circlet')!] },
            } } as never);
        });
        const line = within(screen.getByTestId('combat-reward-grey-strike')).getByTestId('combat-card-face-paid-line');
        const [worn] = rewardCardVMs(['grey-strike'], { heart: 5, body: 10, mind: 5 });
        expect(line.props.accessibilityLabel).toBe(worn.face.paidLine);
        expect(worn.face.paidLine).not.toBe(rewardCardVMs(['grey-strike'])[0].face.paidLine);
    });

    it('fills the screen: the overlay is absolute, so a scrolling ground would shrink it to a strip', () => {
        open();
        expect(screen.getByTestId('combat-rewards')).toBeTruthy();
        expect(screen.UNSAFE_queryAllByType(ScrollView).filter((s) => s.findAllByProps({ testID: 'combat-rewards' }).length > 0)).toEqual([]);
    });

    it('skips with nothing added', () => {
        const store = open();
        const before = gs(store).player.combatRewardCards ?? [];
        act(() => { fireEvent.press(screen.getByTestId('combat-reward-skip')); });
        expect(gs(store).player.combatRewardCards ?? []).toEqual(before);
        expect(gs(store).owedCardReward).toBeUndefined();
        expect(mockBack).toHaveBeenCalledTimes(1);
    });

    it('goes to the map when a reload left nothing below it', () => {
        mockCanGoBack = false;
        render(<GameStoreProvider store={storeOwing(PICK)}><CardRewardScreen /></GameStoreProvider>);
        expect(mockDismissTo).toHaveBeenCalledWith('/exploration');
    });

    it('leaves when it holds no pick', () => {
        render(<GameStoreProvider store={storeOwing(undefined)}><CardRewardScreen /></GameStoreProvider>);
        expect(mockBack).toHaveBeenCalledTimes(1);
    });
});
