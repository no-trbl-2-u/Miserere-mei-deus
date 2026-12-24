/**
 * Hermetic E2E Tests — the `/hazard` screen at a puzzle hazard node (phase
 * HP6c, A6, A7). The wreck (`bw-h4`) opens on the stakes card with its one
 * goal (no routes line), then the puzzle board with no route select; CONFIRM
 * resolves and claims the round, the outcome panel shows, and its button
 * closes the board and takes the player back to the map. The clock running
 * out confirms the board as it stands. A Charcoal Wood hazard still opens on
 * the three-round route select.
 */

import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import {
    BREAKWATER_HAZARD_PUZZLES,
    createStartingWorld,
    getHazardPuzzleCandidate,
    getNodeEventPool,
    hazardTextAtNode,
    syncMoveLists,
    type WorldState,
} from '@mechanics';

import HazardScreen from '@/app/hazard/index';
import { HazardBoard } from '@/components/hazard/HazardBoard';
import { DICE_ROLL_OVERLAY_MS } from '@/components/hazard/HazardOverlays';
import { HAZARD_PUZZLE_TICK_MS } from '@/components/hazard/puzzle/useHazardPuzzleClock';
import { createAppActions } from '@/state/actions';
import { HAZARD_PUZZLE_RESOLVE_HINT } from '@/state/presenters/hazard-puzzle.copy';
import { hazardPuzzleClockFor } from '@/state/presenters/hazard-puzzle.engine';
import { createAppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { settledBreakwater } from '@/test-utils/settledBreakwater';
import { withAllProviders } from '@/test-utils/withAllProviders';

const mockBack = jest.fn();
jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({
        back: mockBack,
        push: jest.fn(),
        replace: jest.fn(),
        canGoBack: () => true,
    }),
}));

// The live board's gestures, as its own test mocks them; moves go through its callbacks.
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

function mountOn(world: WorldState) {
    const store = createAppStore({ adapter: createMemoryAdapter(), overrides: { world } });
    const p = store.getState().player;
    store.setState({ player: { ...p, health: 40, maxHealth: 40 } } as never);
    const { tree } = withAllProviders(<HazardScreen />, { store });
    render(tree);
    return { store, actions: createAppActions(store) };
}

function boardProps() {
    // `HazardBoard` is memoised; the rendered node is the wrapped function.
    const inner = (HazardBoard as unknown as { type: React.ComponentType<unknown> }).type;
    return screen.UNSAFE_getByType(inner).props as React.ComponentProps<typeof HazardBoard>;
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

    it('the stakes card shows the three-line how-it-plays block and the board foot shows one rules line', () => {
        openWreck();
        for (const id of ['RULES_CARD_1', 'RULES_CARD_2', 'RULES_CARD_3']) {
            expect(screen.getByTestId(`hazard-stakes-${id}`)).toBeTruthy();
        }
        expect(screen.queryByTestId('hazard-stakes-RULES_CARD_4')).toBeNull();
        fireEvent.press(screen.getByTestId('hazard-stakes-face'));
        expect(screen.getByTestId('hazard-board-RULES_BOARD_1')).toBeTruthy();
        expect(screen.getByText(HAZARD_PUZZLE_RESOLVE_HINT)).toBeTruthy();
    });

    it('Face it opens the puzzle board with no route select; CONFIRM claims; the outcome closes back to the map', () => {
        const { store } = openWreck();
        fireEvent.press(screen.getByTestId('hazard-stakes-face'));
        expect(screen.getByTestId('hazard-puzzle-node')).toBeTruthy();
        expect(screen.queryByTestId('hazard-route-select')).toBeNull();
        expect(screen.queryByTestId('hazard-route-safe')).toBeNull();
        // The opening roll plays first, then the board is live.
        expect(screen.getByTestId('hazard-dice-roll')).toBeTruthy();
        act(() => {
            jest.advanceTimersByTime(DICE_ROLL_OVERLAY_MS);
        });
        expect(screen.queryByTestId('hazard-dice-roll')).toBeNull();

        const xpBefore = store.getState().player.experience;
        act(() => {
            boardProps().onResolve();
        });
        expect(store.getState().hazard.puzzle?.claim).toBeTruthy();
        expect(store.getState().player.experience).toBeGreaterThan(xpBefore);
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
        expect(screen.getByTestId('hazard-puzzle-outcome')).toBeTruthy();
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

    it('every Breakwater hazard node shows its own line above the board, wrapping unclipped', () => {
        for (const id of hazardNodes) {
            arriveAt(id);
            fireEvent.press(screen.getByTestId('hazard-stakes-face'));
            const text = screen.getByTestId('hazard-node-line');
            expect(text.props.children).toBe(lineOf(id));
            expect(text.props.numberOfLines).toBeUndefined();
            screen.unmount();
        }
    });

    it.each([
        ['bw-h4', 'THE RISING WATER'],
        ['bw-m2', 'THE SOFT GROUND'],
        ['bw-p1', 'THE PULLED CAIRNS'],
        ['bw-m4', 'THE BLACK RUTS'],
        ['bw-t5', 'THE UNLIT LANES'],
        ['bw-l2', 'THE OPEN SEAM'],
        ['bw-d4', 'THE FAILING LEDGE'],
    ])('%s wears %s under its place, with that hazard\'s headline and note', (id, title) => {
        arriveAt(id);
        fireEvent.press(screen.getByTestId('hazard-stakes-face'));
        const candidate = getHazardPuzzleCandidate(BREAKWATER_HAZARD_PUZZLES[id]!);
        const text = hazardTextAtNode(id, candidate.hazardId);
        expect(screen.getByTestId('hazard-header-subtitle').props.children).toBe(title);
        expect(screen.getByText(text.boardHeadline)).toBeTruthy();
        expect(boardProps().vm.boardNote).toBe(candidate.route === 'risk' ? text.riskBoardNote : text.safeBoardNote);
        expect(boardProps().vm.scenario).toBe(text.scenario);
        screen.unmount();
    });

    it('holds the line back over the stakes card, then pins the longest on the puzzle board after Face it', () => {
        const longest = [...hazardNodes].sort((a, b) => lineOf(b).length - lineOf(a).length)[0]!;
        const { store } = arriveAt(longest);
        expect(screen.queryByTestId('hazard-node-line')).toBeNull();
        expect(store.getState().hazard.line).toBe(lineOf(longest));
        fireEvent.press(screen.getByTestId('hazard-stakes-face'));
        expect(screen.getByTestId('hazard-node-line').props.children).toBe(lineOf(longest));
        expect(store.getState().hazard.line).toBe(lineOf(longest));
    });

    it('draws the line inside the puzzle board, so the board (and its drag ghost) is the first child of the screen root', () => {
        type Json = { props?: { testID?: string }; children?: Array<Json | string> | null };
        const find = (n: Json | string, id: string): Json | null => {
            if (typeof n === 'string') return null;
            if (n.props?.testID === id) return n;
            for (const c of n.children ?? []) {
                const hit = find(c, id);
                if (hit) return hit;
            }
            return null;
        };
        const parentOf = (n: Json | string, child: Json): Json | null => {
            if (typeof n === 'string') return null;
            if ((n.children ?? []).includes(child)) return n;
            for (const c of n.children ?? []) {
                const hit = parentOf(c, child);
                if (hit) return hit;
            }
            return null;
        };
        arriveAt(hazardNodes[0]!);
        fireEvent.press(screen.getByTestId('hazard-stakes-face'));
        const tree = screen.toJSON() as unknown as Json;
        const board = find(tree, 'hazard-puzzle-node')!;
        expect(board).toBeTruthy();
        expect(parentOf(tree, board)!.children![0]).toBe(board);
        expect(find(board, 'hazard-node-line')).toBeTruthy();
    });

    it('clears the line when the puzzle ends and the screen leaves it', () => {
        const { store } = arriveAt(hazardNodes[0]!);
        fireEvent.press(screen.getByTestId('hazard-stakes-face'));
        act(() => {
            jest.advanceTimersByTime(DICE_ROLL_OVERLAY_MS);
        });
        act(() => {
            boardProps().onResolve();
        });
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
