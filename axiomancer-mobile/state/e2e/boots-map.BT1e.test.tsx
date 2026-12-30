/**
 * The map shows the boots (chunk 347.5, A10 and A11): the worn pair beside the
 * figure, the pairs left standing, and the panel that asks before a use.
 */

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render } from '@testing-library/react-native';
import React from 'react';

const mockPush = jest.fn();
jest.mock('@/lib/platform/router', () => ({
    onNavigation: () => () => undefined,
    useRouter: () => ({ replace: jest.fn(), push: mockPush, back: jest.fn(), canGoBack: () => false }),
    Tabs: Object.assign(() => null, { Screen: () => null }),
}));

import { BOOTS_PAIRS, COMBAT_REWARD_POOL, createNewGameState, placeOnNode, type GameState } from '@mechanics';
import { createAppActions } from '@/state/actions';
import { selectExplorationViewModel } from '@/state/presenters/exploration.engine';
import ExplorationScreen from '@/app/(tabs)/exploration';
import { CombatRewardsOverlay } from '@/components/combat/encounter/CombatRewardsOverlay';
import RestScreen from '@/app/rest/index';
import { beginRestAction } from '@/state/rest/store-actions';
import { BootsAskPanel } from '@/components/exploration/BootsAskPanel';
import { CombatModeProvider } from '@/state/combat-mode';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { bootsAsk, walkPastAsk } from '@/state/presenters/boots.engine';
import { createAppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';

beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); jest.clearAllMocks(); });

function mapWith(boots: GameState['boots']) {
    const store = createAppStore({
        adapter: createMemoryAdapter(),
        overrides: { ...createNewGameState({ startMap: 'breakwater' }), boots },
    });
    const tree = render(
        <CombatModeProvider>
            <GameStoreProvider store={store}>
                <ExplorationScreen />
            </GameStoreProvider>
        </CombatModeProvider>,
    );
    act(() => { jest.advanceTimersByTime(1); });
    return { store, tree, here: store.getState().world.currentMap.currentNode };
}

describe('the boots on the map', () => {
    it('marks nothing in the penitent’s own boots', () => {
        const { tree } = mapWith(undefined);
        expect(tree.queryAllByTestId(/-boots-(worn|left|glow)$/)).toHaveLength(0);
    });

    it('marks the worn pair beside the figure and each pair left standing', () => {
        const { tree, here } = mapWith({
            worn: 'sea',
            left: { 'breakwater:bw-h5': 'own', 'charcoal-wood:cw-2': 'pass' },
            used: [],
        });
        expect(tree.queryByTestId(`node-${here}-boots-worn`)).not.toBeNull();
        expect(tree.queryByTestId('node-bw-h5-boots-left')).not.toBeNull();
        // A pair on another map draws nothing here.
        expect(tree.queryAllByTestId(/-boots-left$/)).toHaveLength(1);
        expect(tree.queryByLabelText(new RegExp(`wearing ${BOOTS_PAIRS.sea.name}`))).not.toBeNull();
    });
});

describe('the ask', () => {
    it('names the price and what is missed, and uses only on the yes', () => {
        const onUse = jest.fn();
        const onBack = jest.fn();
        const tree = render(<BootsAskPanel ask={bootsAsk('pass', ['The hazard’s XP.'])} onUse={onUse} onBack={onBack} />);
        expect(tree.queryByText(BOOTS_PAIRS.pass.price)).not.toBeNull();
        expect(tree.queryByText('The hazard’s XP.')).not.toBeNull();
        fireEvent.press(tree.getByTestId('boots-ask-back'));
        expect(onUse).not.toHaveBeenCalled();
        fireEvent.press(tree.getByTestId('boots-ask-use'));
        expect(onUse).toHaveBeenCalledTimes(1);
        expect(onBack).toHaveBeenCalledTimes(1);
    });
});

describe('the Sea Boots', () => {
    const sea: GameState['boots'] = { worn: 'sea', left: {}, used: [] };

    it('glow on an unspent fight they can walk past, and on nothing else', () => {
        const app = createAppStore({
            adapter: createMemoryAdapter(),
            overrides: { ...createNewGameState({ startMap: 'breakwater' }), boots: sea },
        });
        const glowing = selectExplorationViewModel(app.getState()).nodes.filter((n) => n.bootsActs);
        expect(glowing.length).toBeGreaterThan(0);
        expect(glowing.every((n) => n.type === 'encounter')).toBe(true);
    });

    it('walk past the fight owed: the node stays unspent and the use is spent', () => {
        const fresh = createNewGameState({ startMap: 'breakwater' });
        const app = createAppStore({ adapter: createMemoryAdapter(), overrides: { ...fresh, boots: sea } });
        const fight = selectExplorationViewModel(app.getState()).nodes.find((n) => n.bootsActs)!.id;
        const world = placeOnNode(fresh.world, fight);
        app.setState({ world: { ...world, currentMap: { ...world.currentMap, pendingArrival: fight } } } as never);
        const ask = walkPastAsk(app.getState());
        expect(ask?.price).toBe(BOOTS_PAIRS.sea.price);
        expect(ask?.missed[0]).toMatch(/^The fight with /);
        createAppActions(app).walkPast();
        const after = app.getState();
        expect(after.world.currentMap.pendingArrival).toBeNull();
        expect(after.boots?.campOwed).toBe(true);
        expect(walkPastAsk(after)).toBeNull();
    });
});

describe('the other pairs on the map', () => {
    const glowTypes = (worn: 'gambler' | 'lamplighter', used: string[] = []) => {
        const app = createAppStore({
            adapter: createMemoryAdapter(),
            overrides: { ...createNewGameState({ startMap: 'breakwater' }), boots: { worn, left: {}, used } },
        });
        return new Set(selectExplorationViewModel(app.getState()).nodes.filter((n) => n.bootsActs).map((n) => n.type));
    };

    it('glow on the stops each can act on', () => {
        expect(glowTypes('gambler')).toEqual(new Set(['encounter']));
        expect(glowTypes('gambler', ['gambler:breakwater'])).toEqual(new Set());
        expect(glowTypes('lamplighter')).toEqual(new Set(['treasure']));
    });
});

describe('the Carrier’s Boots at a camp', () => {
    it('ask before the shop opens', () => {
        const app = createAppStore({ adapter: createMemoryAdapter() });
        app.setState({
            boots: { worn: 'carrier', left: {}, used: [] },
            lastVillage: { nodeId: 'bw-w1', villageName: 'Saltmouth', cardShop: { cardIds: COMBAT_REWARD_POOL.slice(0, 3), price: 6 } },
        } as never);
        beginRestAction(app, { seed: 7, shelter: 'camp' });
        const tree = render(<GameStoreProvider store={app}><RestScreen /></GameStoreProvider>);
        fireEvent.press(tree.getByTestId('rest-camp-shop'));
        expect(mockPush).not.toHaveBeenCalled();
        expect(tree.queryByText(BOOTS_PAIRS.carrier.price)).not.toBeNull();
        fireEvent.press(tree.getByTestId('boots-ask-use'));
        expect(mockPush).toHaveBeenCalledTimes(1);
    });
});

describe('the Gambler’s Boots at a won fight', () => {
    it('ask before the offer is thrown back', () => {
        const onRethrow = jest.fn();
        const tree = render(
            <CombatRewardsOverlay
                offers={[]}
                deck={[]}
                ground
                onPick={() => undefined}
                onRethrow={onRethrow}
            />,
        );
        fireEvent.press(tree.getByTestId('combat-reward-rethrow'));
        expect(onRethrow).not.toHaveBeenCalled();
        expect(tree.queryByText(BOOTS_PAIRS.gambler.price)).not.toBeNull();
        fireEvent.press(tree.getByTestId('boots-ask-use'));
        expect(onRethrow).toHaveBeenCalledTimes(1);
    });
});
