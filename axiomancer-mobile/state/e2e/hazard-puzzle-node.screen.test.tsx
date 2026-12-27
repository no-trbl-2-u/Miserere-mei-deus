/**
 * Hermetic E2E Tests — the `/hazard` screen at a puzzle hazard node (phase
 * HP6c, A6, A7). The wreck (`bw-h4`) opens on the stakes card with its one
 * goal (no routes line), then the two-column hand with no route select; CONFIRM
 * resolves and claims the round, he walks the road as far as it was built, the
 * outcome panel shows, and its button closes the board and takes the player
 * back to the map. The clock running out confirms the board as it stands and
 * walks the same. A Charcoal Wood hazard still opens on
 * the three-round route select.
 */

import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { getAnimatedStyle } from 'react-native-reanimated';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import {
    BREAKWATER_HAZARD_PUZZLES,
    createStartingWorld,
    getHazardPuzzleCandidate,
    getNodeEventPool,
    nodePlace,
    playHazardPuzzleMove,
    solveHazardPuzzleSession,
    syncMoveLists,
    type GameState,
    type HazardPuzzleSession,
    type HazardPuzzleUnlock,
    type WorldState,
} from '@mechanics';

import HazardScreen from '@/app/hazard/index';
import { DICE_ROLL_OVERLAY_MS } from '@/components/hazard/HazardOverlays';
import { HAZARD_PUZZLE_TICK_MS } from '@/components/hazard/puzzle/useHazardPuzzleClock';
import { ROAD_STAND_MS, ROAD_WALK_MS } from '@/components/hazard/road/useRoadWalk';
import { createAppActions } from '@/state/actions';
import { playHalf } from '@/state/presenters/hazard-hand.engine';
import { hazardPuzzleClockFor } from '@/state/presenters/hazard-puzzle.engine';
import { HAZARD_RULES_CARD } from '@/state/presenters/hazard-rules.copy';
import { createSettingsStore, type SettingsStore } from '@/state/settings';
import { createAppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { settledBreakwater } from '@/test-utils/settledBreakwater';
import { NO_STORAGE, withAllProviders } from '@/test-utils/withAllProviders';

const mockBack = jest.fn();
jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({
        back: mockBack,
        push: jest.fn(),
        replace: jest.fn(),
        canGoBack: () => true,
    }),
}));

// The dice are dragged; the cards are plain touches.
jest.mock('react-native-gesture-handler', () => {
    const chainable = () => {
        const gesture: Record<string, unknown> = {};
        for (const method of ['minDistance', 'maxDistance', 'enabled', 'onStart', 'onUpdate', 'onEnd', 'onFinalize']) {
            gesture[method] = () => gesture;
        }
        return gesture;
    };
    return {
        Gesture: { Pan: chainable, Tap: chainable, Exclusive: (...gestures: unknown[]) => gestures[0] },
        GestureDetector: ({ children }: { children: React.ReactNode }) => children,
    };
});

beforeEach(() => {
    jest.useFakeTimers();
    globalThis.__AXM_HAZARD_SEED__ = 11;
});

afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
    delete (globalThis as { __AXM_HAZARD_SEED__?: number }).__AXM_HAZARD_SEED__;
});

const wait = (ms: number) => act(() => {
    jest.advanceTimersByTime(ms);
});

function mountOn(world: WorldState, adapter = createMemoryAdapter(), settings?: SettingsStore) {
    const store = createAppStore({ adapter, overrides: { world } });
    const p = store.getState().player;
    store.setState({ player: { ...p, health: 40, maxHealth: 40 } } as never);
    const { tree } = withAllProviders(<HazardScreen />, { store, settings });
    render(tree);
    return { store, actions: createAppActions(store) };
}

function openWreck() {
    const mounted = mountOn(settledBreakwater('bw-h4'));
    act(() => {
        mounted.actions.beginHazard();
    });
    return mounted;
}

describe('hazard screen — a puzzle node (the wreck)', () => {
    it('opens on the stakes card with the one goal and no routes', () => {
        openWreck();
        expect(screen.getByTestId('hazard-stakes')).toBeTruthy();
        expect(screen.getByTestId('hazard-stakes-place').props.children).toBe('The wreck');
        expect(screen.getByTestId('hazard-stakes-goal')).toBeTruthy();
        expect(screen.queryByTestId('hazard-stakes-routes')).toBeNull();
        expect(screen.queryByTestId('hazard-stakes-opens')).toBeNull();
        const candidate = getHazardPuzzleCandidate(BREAKWATER_HAZARD_PUZZLES['bw-h4']!);
        const seconds = hazardPuzzleClockFor(candidate, candidate.route);
        expect(screen.getByText(`Time: ${seconds} secs`)).toBeTruthy();
    });

    it('the stakes card shows the three-line how-it-plays block, and the board none', () => {
        openWreck();
        for (const id of ['RULES_CARD_1', 'RULES_CARD_2', 'RULES_CARD_3']) {
            expect(screen.getByTestId(`hazard-stakes-${id}`)).toBeTruthy();
        }
        // The words themselves, so a reword has to change this too.
        expect(HAZARD_RULES_CARD.map((l) => screen.getByTestId(`hazard-stakes-${l.id}`).props.children)).toEqual([
            'Red cards add steps. Blue cards light lamps. Some do both.',
            'The left half is free. The right half takes a die of its color. Yellow fits any, blank none.',
            'Touch once to see it, again to play it. Then CONFIRM, and he walks as far as you got.',
        ]);
        expect(screen.queryByTestId('hazard-stakes-RULES_CARD_4')).toBeNull();
        fireEvent.press(screen.getByTestId('hazard-stakes-face'));
        for (const gone of ['hazard-stakes-RULES_CARD_1', 'hazard-stakes-goal', 'hazard-node-line', 'hazard-meters', 'hazard-header-subtitle', 'hazard-puzzle-reserve', 'hazard-puzzle-unlocks', 'hazard-deck-counts']) {
            expect(screen.queryByTestId(gone)).toBeNull();
        }
    });

    it('what the stats unlock stands on the stakes card, and nothing does when they unlock nothing', () => {
        const { store } = openWreck();
        expect(screen.queryByTestId('hazard-puzzle-unlocks')).toBeNull();
        // No Breakwater hazard has an unlock yet, so one is lent.
        const unlocks: HazardPuzzleUnlock[] = [{ stat: 'mind', min: 3, kind: 'extraCard', cardId: 'scram' }];
        act(() => {
            const { hazard } = store.getState();
            store.setState({ hazard: { ...hazard, puzzle: { ...hazard.puzzle!, unlocks } } });
        });
        expect(screen.getByTestId('hazard-puzzle-unlocks').props.children).toMatch(/^Your stats unlock: .*SCRAMBLE/);
    });

    it('Face it opens the puzzle board with no route select; CONFIRM claims; the outcome closes back to the map', () => {
        const { store } = openWreck();
        fireEvent.press(screen.getByTestId('hazard-stakes-face'));
        expect(screen.getByTestId('hazard-puzzle-node')).toBeTruthy();
        expect(screen.getByTestId('hazard-hand-screen')).toBeTruthy();
        expect(screen.queryByTestId('hazard-board')).toBeNull();
        expect(screen.queryByTestId('hazard-route-select')).toBeNull();
        expect(screen.queryByTestId('hazard-route-safe')).toBeNull();
        // The opening roll plays first, then the board is live.
        expect(screen.getByTestId('hazard-dice-roll')).toBeTruthy();
        act(() => {
            jest.advanceTimersByTime(DICE_ROLL_OVERLAY_MS);
        });
        expect(screen.queryByTestId('hazard-dice-roll')).toBeNull();

        const xpBefore = store.getState().player.experience;
        fireEvent.press(screen.getByTestId('hazard-play-button'));
        expect(store.getState().hazard.puzzle?.claim).toBeTruthy();
        expect(store.getState().player.experience).toBeGreaterThan(xpBefore);
        expect(screen.queryByTestId('hazard-puzzle-outcome')).toBeNull();
        fireEvent.press(screen.getByTestId('hazard-road-walk'));
        expect(screen.getByTestId('hazard-puzzle-outcome')).toBeTruthy();

        fireEvent.press(screen.getByTestId('hazard-puzzle-done'));
        expect(store.getState().hazard.puzzle).toBeNull();
        expect(mockBack).toHaveBeenCalled();
    });

    it('the clock running out confirms the board as it stands', () => {
        const { store } = openWreck();
        fireEvent.press(screen.getByTestId('hazard-stakes-face'));
        act(() => {
            jest.advanceTimersByTime(DICE_ROLL_OVERLAY_MS);
        });
        const candidate = getHazardPuzzleCandidate(BREAKWATER_HAZARD_PUZZLES['bw-h4']!);
        const seconds = hazardPuzzleClockFor(candidate, candidate.route);
        for (let i = 0; i <= seconds; i++) {
            act(() => {
                jest.advanceTimersByTime(HAZARD_PUZZLE_TICK_MS);
            });
        }
        expect(store.getState().hazard.puzzle?.timedOut).toBe(true);
        expect(screen.queryByTestId('hazard-puzzle-outcome')).toBeNull();
        wait(ROAD_STAND_MS + 10);
        expect(screen.getByTestId('hazard-puzzle-outcome')).toBeTruthy();
        expect(screen.getByTestId('hazard-puzzle-outcome-headline').props.children).toBe('TIME RAN OUT');
    });
});

describe('hazard screen — he walks as far as the road was built (341 A16, A17)', () => {
    /** Faces a node's puzzle, plays `moves` on it, and stands ready to confirm. */
    function readyAt(nodeId: string, moves: (s: HazardPuzzleSession) => HazardPuzzleSession = (s) => s, settings?: SettingsStore) {
        const adapter = createMemoryAdapter();
        const mounted = mountOn(settledBreakwater(nodeId), adapter, settings);
        act(() => {
            mounted.actions.beginHazard();
        });
        fireEvent.press(screen.getByTestId('hazard-stakes-face'));
        wait(DICE_ROLL_OVERLAY_MS);
        act(() => mounted.actions.moveHazardPuzzleNode(moves));
        return { ...mounted, adapter };
    }
    const solve = (s: HazardPuzzleSession) => solveHazardPuzzleSession(s).winningLine!.reduce((at, m) => playHazardPuzzleMove(at, m), s);
    /** Plays the free half of the first card of a kind. */
    const free = (cardId: string) => (s: HazardPuzzleSession) =>
        playHalf(s, { uid: s.board.hand.find((h) => h.cardId === cardId)!.uid, half: 'free' });
    const plays = (...cards: string[]) => (s: HazardPuzzleSession) => cards.reduce((at, id) => free(id)(at), s);
    const confirm = () => fireEvent.press(screen.getByTestId('hazard-play-button'));
    const panel = () => screen.queryByTestId('hazard-puzzle-outcome');
    const signs = () => screen.queryAllByTestId(/^hazard-road-short-/).map((t) => t.props.children);

    it('a full road takes him to the light with no sign, then the panel', () => {
        const { store } = readyAt('bw-m2', solve);
        confirm();
        expect(store.getState().hazard.puzzle?.session.result?.cleared).toBe(true);
        wait(ROAD_WALK_MS);
        wait(ROAD_STAND_MS - 100);
        expect([panel(), signs()]).toEqual([null, []]);
        wait(100);
        expect(panel()).toBeTruthy();
        expect(screen.getByText('100% OF THE GOAL')).toBeTruthy();
    });

    it('a short road stops him, a sign says by how much, and the panel says the same instead of a percent', () => {
        readyAt('bw-m2', free('haul'));
        confirm();
        expect(signs()).toEqual([]);
        wait(ROAD_WALK_MS);
        expect(panel()).toBeNull();
        expect(signs()).toEqual(['15 short', '10 short']);
        wait(ROAD_STAND_MS);
        expect(panel()).toBeTruthy();
        expect(within(panel()!).getAllByTestId(/^hazard-road-short-/).map((t) => t.props.children)).toEqual(['15 short', '10 short']);
        expect(screen.queryByText(/% OF THE GOAL/)).toBeNull();
    });

    it('reduced motion stands him at the end at once, with the sign, then the panel', () => {
        const settings = createSettingsStore({ storage: NO_STORAGE, initial: { reducedMotion: 'on' } });
        readyAt('bw-m2', plays('haul', 'scram'), settings);
        const top = () => {
            const { transform } = getAnimatedStyle(screen.getByTestId('hazard-road-figure') as never) as unknown as { transform: Record<string, number>[] };
            return transform.find((t) => 'translateY' in t)!.translateY!;
        };
        const foot = top();
        confirm();
        wait(20);
        expect(panel()).toBeNull();
        expect(signs().length).toBeGreaterThan(0);
        const stood = top();
        expect(stood).toBeLessThan(foot);
        wait(ROAD_STAND_MS / 2);
        expect(top()).toBe(stood);
        wait(ROAD_STAND_MS / 2);
        expect(panel()).toBeTruthy();
    });

    it('the claim is saved before he takes a step, so closing the game mid-walk keeps it', () => {
        const { store, adapter } = readyAt('bw-m2', solve);
        const before = store.getState().player.experience;
        confirm();
        expect(screen.getByTestId('hazard-road-walk')).toBeTruthy();
        const saved = JSON.parse(JSON.stringify(adapter.load())) as GameState;
        expect(saved.player.experience).toBe(store.getState().player.experience);
        expect(saved.player.experience).toBeGreaterThan(before);
        // Coming back to the screen shows the result, not the walk again.
        const { tree } = withAllProviders(<HazardScreen />, { store });
        screen.unmount();
        render(tree);
        fireEvent.press(screen.getByTestId('hazard-stakes-face'));
        expect(panel()).toBeTruthy();
        expect(screen.queryByTestId('hazard-road-walk')).toBeNull();
        screen.unmount();
        // The game opened again from that save has the pay and no open hazard.
        const again = createAppStore({ adapter });
        render(withAllProviders(<HazardScreen />, { store: again }).tree);
        expect(again.getState().player.experience).toBe(saved.player.experience);
        expect(screen.getByTestId('hazard-empty')).toBeTruthy();
    });

    it('the sign on the road is gone once the panel says it', () => {
        readyAt('bw-m2', free('haul'));
        confirm();
        wait(ROAD_WALK_MS);
        wait(ROAD_STAND_MS);
        expect(panel()).toBeTruthy();
        expect(screen.queryAllByTestId('hazard-road-short')).toHaveLength(1);
    });
});

describe("hazard screen — the node's own line (NV1t, A21)", () => {
    const hazardNodes = Object.keys(BREAKWATER_HAZARD_PUZZLES);
    const lineOf = (id: string) => {
        const map = settledBreakwater(id).currentMap;
        return (getNodeEventPool(map.continent, map.name, id)?.entries[0]?.payload as { description: string }).description;
    };

    function arriveAt(id: string) {
        const mounted = mountOn(settledBreakwater(id));
        act(() => {
            mounted.actions.resolveCurrentMapEvent();
        });
        return mounted;
    }

    it('every Breakwater hazard node shows its own line on the stakes card, wrapping unclipped, and not on the board', () => {
        for (const id of hazardNodes) {
            const { store } = arriveAt(id);
            const text = within(screen.getByTestId('hazard-stakes')).getByTestId('hazard-node-line');
            expect(text.props.children).toBe(lineOf(id));
            expect(text.props.numberOfLines).toBeUndefined();
            fireEvent.press(screen.getByTestId('hazard-stakes-face'));
            expect(screen.queryByTestId('hazard-node-line')).toBeNull();
            expect(screen.getByTestId('hazard-hand-place').props.children).toBe(nodePlace(id));
            expect(store.getState().hazard.line).toBe(lineOf(id));
            screen.unmount();
        }
    });

    it('keeps the puzzle board (and its drag ghost) the first child of the screen root', () => {
        type Json = { props?: { testID?: string }; children?: (Json | string)[] | null };
        const holder = (n: Json | string): Json | null => {
            if (typeof n === 'string') return null;
            const kids = n.children ?? [];
            if (kids.some((c) => typeof c !== 'string' && c.props?.testID === 'hazard-puzzle-node')) return n;
            return kids.map(holder).find((hit) => hit !== null) ?? null;
        };
        arriveAt(hazardNodes[0]!);
        fireEvent.press(screen.getByTestId('hazard-stakes-face'));
        const first = holder(screen.toJSON() as unknown as Json)!.children![0] as Json;
        expect(first.props?.testID).toBe('hazard-puzzle-node');
    });

    it('clears the line when the puzzle ends and the screen leaves it', () => {
        const { store } = arriveAt(hazardNodes[0]!);
        fireEvent.press(screen.getByTestId('hazard-stakes-face'));
        act(() => {
            jest.advanceTimersByTime(DICE_ROLL_OVERLAY_MS);
        });
        fireEvent.press(screen.getByTestId('hazard-play-button'));
        fireEvent.press(screen.getByTestId('hazard-road-walk'));
        fireEvent.press(screen.getByTestId('hazard-puzzle-done'));
        expect(store.getState().hazard.puzzle).toBeNull();
        expect(store.getState().hazard.line ?? null).toBeNull();
        expect(screen.queryByTestId('hazard-node-line')).toBeNull();
    });
});

describe('hazard screen — a Charcoal Wood hazard', () => {
    it('still opens on the three-round route select', () => {
        const world = createStartingWorld('charcoal-wood');
        const { store, actions } = mountOn({ ...world, currentMap: syncMoveLists({ ...world.currentMap, currentNode: 'cw-3' }) });
        act(() => {
            actions.beginHazard();
        });
        expect(store.getState().hazard.puzzle ?? null).toBeNull();
        expect(screen.getByTestId('hazard-stakes-place')).toBeTruthy();
        expect(screen.queryByTestId('hazard-stakes-goal')).toBeNull();
        fireEvent.press(screen.getByTestId('hazard-stakes-face'));
        expect(screen.getByTestId('hazard-route-select')).toBeTruthy();
        expect(screen.queryByTestId('hazard-puzzle-node')).toBeNull();
    });
});
