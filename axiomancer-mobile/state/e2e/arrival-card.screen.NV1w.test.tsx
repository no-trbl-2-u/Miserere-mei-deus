/**
 * NV1w (A24): a fight's arrival line plays on the narrator card before the reveal.
 *
 * Every Breakwater encounter node has a written line, so each resolves first to a
 * before-scene cutscene carrying it: alone on a bare fight, as the last panel of a
 * scened one. An elite's card adds "Holds the road to <place>". A (test-only)
 * placeholder line gets no card: the mechanism stays. The card plays once per
 * node. The cutscene screen draws it.
 *
 * Hermetic = self-contained + deterministic + isolated. See docs/testing.md.
 */

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { render } from '@testing-library/react-native';
import React from 'react';
import {
    createStartingWorld, resolveMapEvent, isBeforeScene, _setApprovedArrivalLineForTest,
    BREAKWATER_ENCOUNTER_NODES, BREAKWATER_ARRIVAL_LINES, breakwaterEncounterTier,
    type GameState, type ResolveMapEventResult,
} from '@mechanics';

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true }),
}));
jest.mock('@/hooks/useReducedMotion', () => ({ useReducedMotion: () => true }));

import CutsceneScreen from '@/app/cutscene';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { createAppStore, EMPTY_EVENT_SLICE, type AppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';

import { BW_NODE_SCENES } from '@mechanics/World/MapEvents/content';

const SCENED = new Set(BW_NODE_SCENES.map((e) => e.nodeId));
/** A plain fight with no before-scene of its own: the card is the whole scene. */
const FIGHT = BREAKWATER_ENCOUNTER_NODES.find((id) => breakwaterEncounterTier(id) === 'fight' && !SCENED.has(id))!;
/** A fight that has a before-scene: the card is its last panel. */
const SCENED_FIGHT = BREAKWATER_ENCOUNTER_NODES.find((id) => breakwaterEncounterTier(id) === 'fight' && SCENED.has(id))!;
const ELITE = 'bw-w5';
const LINE = 'The tide has left something on the stones.';

function standOn(nodeId: string): { store: AppStore; state: GameState } {
    const store = createAppStore({ adapter: createMemoryAdapter(), overrides: { world: createStartingWorld('breakwater') } });
    const s = store.getState() as unknown as GameState;
    const map = { ...s.world.currentMap, currentNode: nodeId, pendingArrival: nodeId };
    return { store, state: { ...s, world: { ...s.world, currentMap: map } } as GameState };
}

function lineText(tree: ReturnType<typeof render>, k: number): string {
    return String(React.Children.toArray(tree.getByTestId(`cutscene-line-${k}`).props.children).join(''));
}

function drawn(result: ResolveMapEventResult, store: AppStore) {
    store.setState({ event: { ...EMPTY_EVENT_SLICE, pending: result } } as never);
    return render(<GameStoreProvider store={store}><CutsceneScreen /></GameStoreProvider>);
}

beforeEach(() => {
    _setApprovedArrivalLineForTest(FIGHT, LINE);
    _setApprovedArrivalLineForTest(ELITE, LINE);
    _setApprovedArrivalLineForTest(SCENED_FIGHT, LINE);
});
afterEach(() => {
    _setApprovedArrivalLineForTest(FIGHT, undefined);
    _setApprovedArrivalLineForTest(ELITE, undefined);
    _setApprovedArrivalLineForTest(SCENED_FIGHT, undefined);
});

describe('A24: the arrival card', () => {
    it('plays an approved fight line on the narrator card, unspent, before the fight', () => {
        const { store, state } = standOn(FIGHT);
        const first = resolveMapEvent(state);
        expect(isBeforeScene(first.event)).toBe(true);
        expect(first.state.world.currentMap.consumedNodes).not.toContain(FIGHT);

        const tree = drawn(first, store);
        expect(lineText(tree, 0)).toBe(LINE);
        expect(tree.queryByTestId('cutscene-narrator')).not.toBeNull();
        expect(tree.queryByTestId('cutscene-panel')).not.toBeNull();

        // Once per node: resolving it again reaches the fight.
        expect(resolveMapEvent(first.state).event.kind).toBe('encounter');
    });

    it("plays a scened fight's line as the last panel of its before-scene", () => {
        const { state } = standOn(SCENED_FIGHT);
        const first = resolveMapEvent(state);
        const lines = (first.event as unknown as { lines: string[] }).lines;
        expect(isBeforeScene(first.event)).toBe(true);
        expect(lines.length).toBeGreaterThan(1);
        expect(lines[lines.length - 1]).toBe(LINE);
        expect(resolveMapEvent(first.state).event.kind).toBe('encounter');
    });

    it("adds an elite's road line to the card", () => {
        const { store, state } = standOn(ELITE);
        const first = resolveMapEvent(state);
        const lines = (first.event as unknown as { lines: string[] }).lines;
        expect(lines.length).toBeGreaterThan(1);
        expect(lines[lines.length - 1]).toBe(`${LINE}\nHolds the road to Keep gate`);
        const tree = drawn(first, store);
        expect(lineText(tree, 0)).toBe(lines[0]);
        expect(resolveMapEvent(first.state).event.kind).toBe('encounter');
    });

    it('plays its own written line on every Breakwater encounter node, once', () => {
        _setApprovedArrivalLineForTest(FIGHT, undefined);
        _setApprovedArrivalLineForTest(ELITE, undefined);
        _setApprovedArrivalLineForTest(SCENED_FIGHT, undefined);
        for (const id of BREAKWATER_ENCOUNTER_NODES) {
            const first = resolveMapEvent(standOn(id).state);
            expect(isBeforeScene(first.event)).toBe(true);
            const lines = (first.event as unknown as { lines: string[] }).lines;
            expect(lines[lines.length - 1]!.startsWith(BREAKWATER_ARRIVAL_LINES[id]!)).toBe(true);
            expect(resolveMapEvent(first.state).event.kind).toBe('encounter');
        }
    });

    it('shows no card for a node whose line is a placeholder', () => {
        _setApprovedArrivalLineForTest(FIGHT, '[content] A placeholder.');
        _setApprovedArrivalLineForTest(SCENED_FIGHT, '[content] A placeholder.');
        const { state } = standOn(FIGHT);
        const first = resolveMapEvent(state);
        expect(first.event.kind).toBe('encounter');
        expect(first.state.world.currentMap.seenScenes ?? []).not.toContain(FIGHT);

        // A scened node plays its own scene and no card.
        const scened = resolveMapEvent(standOn(SCENED_FIGHT).state).event as unknown as { lines: string[] };
        expect(scened.lines.some((l) => l.startsWith('[content]'))).toBe(false);
        expect(scened.lines).not.toContain(LINE);
    });
});
