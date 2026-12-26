/**
 * A browser's Back out of an open session brings its screen back (339 A10).
 *
 * The guard acts only on a screen it saw open for the session that is open
 * now, so the session's own gate always makes the first push, and a screen that
 * leaves and then ends its session in one handler is let go.
 */

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, render } from '@testing-library/react-native';
import React from 'react';

import { SessionBackGuard } from '@/components/SessionBackGuard';
import { CombatModeProvider, useCombatMode, type CombatModeApi } from '@/state/combat-mode';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { createAppStore, EMPTY_EVENT_SLICE, type AppStore, type AppStoreState } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';

const mockPush = jest.fn((href: string) => { mockStack.push(href); });
let mockStack: string[] = [];
let mockListeners: (() => void)[] = [];
const mockRouter = { push: mockPush, replace: jest.fn(), back: jest.fn(), canGoBack: () => true, dismissTo: jest.fn() };
jest.mock('@/lib/platform/router', () => ({
    useRouter: () => mockRouter,
    isRouteOpen: (href: string) => mockStack.includes(href),
    onNavigation: (cb: () => void) => {
        mockListeners.push(cb);
        return () => { mockListeners = mockListeners.filter((l) => l !== cb); };
    },
}));

let combat: CombatModeApi;
function Probe() {
    combat = useCombatMode();
    return null;
}

function mount(): AppStore {
    const store = createAppStore({ adapter: createMemoryAdapter() });
    render(
        <GameStoreProvider store={store}>
            <CombatModeProvider><SessionBackGuard /><Probe /></CombatModeProvider>
        </GameStoreProvider>,
    );
    act(() => { jest.runOnlyPendingTimers(); });
    return store;
}

/** The stack as it stands after a navigation, told to whoever listens. */
function stackIs(stack: string[]): void {
    act(() => {
        mockStack = stack;
        for (const l of mockListeners) l();
        jest.runOnlyPendingTimers();
    });
}
function set(store: AppStore, state: unknown): void {
    act(() => { store.setState(state as Partial<AppStoreState>); jest.runOnlyPendingTimers(); });
}

const MAP = '/exploration';
const cutscene = { ...EMPTY_EVENT_SLICE, pending: { state: undefined, event: { kind: 'cutscene', lines: ['The tide goes out.'] } } };
const village = { ...EMPTY_EVENT_SLICE, pending: { state: undefined, event: { kind: 'village', villageName: 'Fishing Hamlet', merchants: [] } } };

const SESSIONS: readonly [string, unknown, unknown][] = [
    ['/hazard', { hazard: { session: {} } }, { hazard: { session: null } }],
    ['/cache', { cache: { session: {} } }, { cache: { session: null } }],
    ['/rest', { rest: { session: {} } }, { rest: { session: null } }],
    ['/quest', { quest: { open: {}, cardOffers: [] } }, { quest: { open: null, cardOffers: [] } }],
    ['/travel', { travel: { open: {} } }, { travel: { open: null } }],
    ['/chapter-complete', { travel: { open: {}, chapterComplete: true } }, { travel: { open: null } }],
    ['/blacksmith', { blacksmith: { session: {} } }, { blacksmith: { session: null } }],
    ['/card-reward', { owedCardReward: { offers: ['grey-ward'], upgrade: null } }, { owedCardReward: undefined }],
    ['/cutscene', { event: cutscene }, { event: EMPTY_EVENT_SLICE }],
    ['/village', { event: village }, { event: EMPTY_EVENT_SLICE }],
    ['/combat-encounter', { currentEncounter: { enemies: [{ id: 'cairn-rot' }] } }, { currentEncounter: null }],
];

beforeEach(() => {
    jest.useFakeTimers();
    mockPush.mockClear();
    mockStack = [MAP];
    mockListeners = [];
});
afterEach(() => { jest.useRealTimers(); });

describe.each(SESSIONS)('Back out of %s', (route, open, closed) => {
    it('brings it back once per Back, and lets it go when the session ends', () => {
        const store = mount();
        set(store, open);
        // The first push is the session's own gate's.
        expect(mockPush).not.toHaveBeenCalled();
        stackIs([MAP, route]);
        expect(mockPush).not.toHaveBeenCalled();

        stackIs([MAP]);
        expect(mockPush.mock.calls).toEqual([[route]]);
        stackIs([MAP, route]);
        stackIs([MAP]);
        expect(mockPush).toHaveBeenCalledTimes(2);

        set(store, closed);
        stackIs([MAP]);
        expect(mockPush).toHaveBeenCalledTimes(2);

        // The next session of the kind is its gate's to open again.
        set(store, open);
        expect(mockPush).toHaveBeenCalledTimes(2);
    });
});

describe('what the guard leaves alone', () => {
    it('a session screen covered by another', () => {
        const store = mount();
        set(store, { event: village });
        stackIs([MAP, '/village']);
        stackIs([MAP, '/village', '/village/shop']);
        stackIs([MAP, '/village']);
        expect(mockPush).not.toHaveBeenCalled();
    });

    it('a screen that leaves and then ends its session in one handler', () => {
        const store = mount();
        set(store, { event: cutscene });
        stackIs([MAP, '/cutscene']);
        act(() => {
            mockStack = [MAP];
            for (const l of mockListeners) l();
            store.setState({ event: EMPTY_EVENT_SLICE });
            jest.runOnlyPendingTimers();
        });
        expect(mockPush).not.toHaveBeenCalled();
    });
});

describe('Back out of a won fight\'s spoils', () => {
    it('drops the combat flag, so the map answers again', () => {
        const store = mount();
        set(store, { currentEncounter: { enemies: [{ id: 'cairn-rot' }] } });
        act(() => { combat.enterCombat(); });
        stackIs([MAP, '/combat-encounter']);
        set(store, { currentEncounter: null });
        expect(combat.inCombat).toBe(true);

        stackIs([MAP]);
        expect(mockPush).not.toHaveBeenCalled();
        expect(combat.inCombat).toBe(false);
    });
});
