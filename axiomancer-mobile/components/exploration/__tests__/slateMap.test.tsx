/**
 * The map screen in slate, through the real screen and tab layout:
 *
 * - with the switch off every part is today's (no slate piece, no slate test id);
 * - with it on the header, node panel, tracker, tab bar and node markers wear
 *   the theme's stone, keep their words and test ids, and gold shows only on the
 *   goal, the hero's ring and the current tab (and the answers and errand eye
 *   that say "tap this" and "the way to the goal");
 * - in Old colors a node keeps the colour of its kind.
 */

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import { StyleSheet } from 'react-native';

const mockTabsComponent = jest.fn((props: { children?: unknown }) => {
    const { View } = require('react-native');
    return require('react').createElement(View, { testID: 'mock-tabs' }, props.children as React.ReactNode);
});
const mockTabsScreen = jest.fn((_props: unknown) => null);
jest.mock('@/lib/platform/router', () => ({
    onNavigation: () => () => undefined,
    useRouter: () => ({ replace: jest.fn(), push: jest.fn(), back: jest.fn(), canGoBack: () => false }),
    Tabs: Object.assign((props: { children?: unknown }) => mockTabsComponent(props), {
        Screen: (props: unknown) => mockTabsScreen(props),
    }),
}));

import { createStartingWorld, giveQuestStep, type GameState } from '@mechanics';
import { LONG_MAIN_LINE, registerLongChainFixture } from '@mechanics/Game/fixtures';
import { STONES } from '@/assets/images/slate';
import { AxmIcon } from '@/components/icons';
import { CombatModeProvider } from '@/state/combat-mode';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { createAppStore, type AppStore } from '@/state/store';
import { createFixtureStore } from '@/test-utils/fixtureStore';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { withAllProviders } from '@/test-utils/withAllProviders';
import { Image } from '@/lib/platform/image';
import { forceSlate } from '@/theme/slate';
import { MARKER_KINDS, THEMES, THEME_ORDER, type MarkerKind } from '@/theme/themes';
import { StatusCard } from '@/components/StatusCard';
import { NodeConfirmPanel } from '@/components/exploration/NodeConfirmPanel';
import { ExplorationNode } from '@/components/exploration/ExplorationNode';
import type { ExplorationNode as ExplorationNodeType } from '@/state/presenters/exploration.engine';
import { selectErrandWay } from '@/state/presenters/quest-tracker.engine';
import { contrastOf } from '@/theme/palette';
import ExplorationScreen from '@/app/(tabs)/exploration';
import TabLayout from '@/app/(tabs)/_layout';

const PAPER = THEMES['slate-on-paper'];
const OLD = THEMES['old-colors'];

beforeEach(() => {
    jest.useFakeTimers();
    registerLongChainFixture();
});

afterEach(() => {
    forceSlate(null);
    jest.useRealTimers();
    jest.clearAllMocks();
});

const BATTLE = {
    nodeId: 'bw-w3',
    label: 'The Gallows Crossroads',
    type: 'combat',
    description: 'Gallows crossroads.',
    leagues: 'near',
    purse: null,
    cheapestWork: null,
    warning: null,
} as never;

function newStore(): AppStore {
    const w = createStartingWorld('breakwater');
    const map = { ...w.currentMap, pendingArrival: null, consumedNodes: [...w.currentMap.consumedNodes, 'bw-w1'] };
    return createAppStore({ adapter: createMemoryAdapter(), overrides: { world: { ...w, currentMap: map } } });
}

function withQuest(store: AppStore): void {
    const state = giveQuestStep(store.getState() as unknown as GameState, LONG_MAIN_LINE, 1);
    store.setState({ quests: state.quests } as never);
}

function mountScreen(store: AppStore) {
    const tree = render(
        <CombatModeProvider>
            <GameStoreProvider store={store}>
                <ExplorationScreen />
            </GameStoreProvider>
        </CombatModeProvider>,
    );
    act(() => { jest.advanceTimersByTime(1); });
    return tree;
}

interface ReactTestInstance {
    type: unknown;
    props: Record<string, unknown>;
    parent: ReactTestInstance | null;
    findAll(predicate: (node: ReactTestInstance) => boolean): ReactTestInstance[];
    findAllByType(type: unknown): ReactTestInstance[];
}

/** The picture sources drawn under a render. */
const sourcesOf = (r: { UNSAFE_root: unknown }): unknown[] => (r.UNSAFE_root as ReactTestInstance).findAllByType(Image).map((i) => i.props.source);

/** The testIDs from a host view up to the root. */
function lineage(node: ReactTestInstance): string[] {
    const ids: string[] = [];
    for (let at: ReactTestInstance | null = node; at; at = at.parent) {
        const id = (at.props as { testID?: unknown }).testID;
        if (typeof id === 'string') ids.push(id);
    }
    return ids;
}

/** Every place that paints `hex` (a colour in any style) or the gold marker stone, as the testIDs above it. */
function goldAt(root: ReactTestInstance, hex: string, art: number): string[][] {
    const found: string[][] = [];
    for (const host of root.findAll((n) => typeof n.type === 'string')) {
        const style = StyleSheet.flatten((host.props as { style?: never }).style) as Record<string, unknown> | undefined;
        if (style && [style.color, style.backgroundColor, style.borderColor].some((c) => typeof c === 'string' && c.toLowerCase() === hex.toLowerCase())) found.push(lineage(host));
    }
    for (const image of root.findAllByType(Image)) {
        if (image.props.source === art) found.push(lineage(image));
    }
    return found;
}

const words = (tree: ReturnType<typeof render>): string[] => (tree.UNSAFE_root as ReactTestInstance)
    .findAll((n) => n.type === 'Text')
    .map((n) => ((Array.isArray(n.props.children) ? n.props.children : [n.props.children]) as unknown[]).filter((c) => typeof c === 'string' || typeof c === 'number').join(''))
    .filter((w) => w.length > 0);

describe('with the switch off the map is today\'s', () => {
    it('draws no slate part and no slate stone', () => {
        const store = newStore();
        withQuest(store);
        const r = mountScreen(store);
        expect(r.queryByTestId('status-card-slate')).toBeNull();
        expect(r.queryByTestId('map-slate-light')).toBeNull();
        expect(r.queryAllByTestId(/-slate-mark$/)).toHaveLength(0);
        const stones: unknown[] = Object.values(STONES.paper);
        for (const image of (r.UNSAFE_root as ReactTestInstance).findAllByType(Image)) expect(stones).not.toContain(image.props.source);
    });

    it('the tab bar keeps its own dock', () => {
        render(withAllProviders(<TabLayout />).tree);
        const bar = (mockTabsComponent.mock.calls[0]![0] as { screenOptions?: { tabBarBackground?: () => React.ReactElement } }).screenOptions!;
        const drawn = render(bar.tabBarBackground!());
        expect(drawn.queryByTestId('tab-slate-bar')).toBeNull();
    });
});

describe('with the switch on the map wears slate', () => {
    beforeEach(() => forceSlate('slate-on-paper'));

    it('the header keeps its words and its test ids, on a stone', () => {
        const on = render(withAllProviders(<StatusCard name="THE CHOSEN" level={3} hp={60} hpMax={100} mapName="The Breakwater" />).tree);
        expect(on.getByTestId('status-card-slate')).toBeTruthy();
        expect(on.getByTestId('status-card-map-name')).toBeTruthy();
        expect(on.getByTestId('statbar-value')).toBeTruthy();
        expect(on.getByLabelText('VITAE: 60 out of 100, 60 percent')).toBeTruthy();
        forceSlate('off');
        const off = render(withAllProviders(<StatusCard name="THE CHOSEN" level={3} hp={60} hpMax={100} mapName="The Breakwater" />).tree);
        expect([...words(on)].sort()).toEqual([...words(off)].sort());
        expect(off.queryByTestId('status-card-slate')).toBeNull();
    });

    it('the node panel keeps BACK and TRAVEL HERE, their labels, test ids and presses', () => {
        const go = jest.fn();
        const back = jest.fn();
        const r = render(withAllProviders(<NodeConfirmPanel selected={BATTLE} onConfirm={go} onCancel={back} emptyMessage="x" />).tree);
        expect(r.getByText('BACK')).toBeTruthy();
        expect(r.getByText('TRAVEL HERE')).toBeTruthy();
        expect(r.getByLabelText('Cancel selection')).toBeTruthy();
        expect(r.getByLabelText('Travel to The Gallows Crossroads')).toBeTruthy();
        fireEvent.press(r.getByTestId('node-confirm-go'));
        fireEvent.press(r.getByTestId('node-confirm-cancel'));
        expect(go).toHaveBeenCalledTimes(1);
        expect(back).toHaveBeenCalledTimes(1);
        // The stone behind the panel is the theme's.
        const stones = sourcesOf(r);
        expect(stones).toContain(STONES.paper['k1-panel']);
    });

    it('the screen holds the header, the tracker, the map and its markers, with the same test ids', () => {
        const store = newStore();
        withQuest(store);
        const r = mountScreen(store);
        for (const id of ['status-card-slate', 'wilds-top-card', 'quest-tracker', 'map-canvas-wrapper', 'wilds-foot']) {
            expect(r.queryByTestId(id)).not.toBeNull();
        }
        expect(r.queryAllByTestId(/^node-/).length).toBeGreaterThan(0);
        expect(r.getByTestId('quest-tracker-objective')).toBeTruthy();
        // The recentre button is a stone too.
        expect((r.getByTestId('map-recenter') as unknown as ReactTestInstance).findAllByType(Image).map((i) => i.props.source)).toContain(PAPER.markers.plain.art);
        // No black band behind the header.
        expect(r.queryByTestId('wilds-black-band')).toBeNull();
    });

    it('the plate keeps its own sepia in the default theme and takes the theme\'s treatment in another', () => {
        expect(mountScreen(newStore()).queryByTestId('map-slate-light-wash')).toBeNull();
        forceSlate('night-sea');
        const r = mountScreen(newStore());
        expect(r.queryByTestId('map-slate-light-dim')).not.toBeNull();
        expect(r.queryByTestId('map-slate-light-wash')).not.toBeNull();
    });

    it('gold is on the goal, the hero\'s ring and nothing else of the resting map\'s header, tracker or other nodes', () => {
        const { store } = createFixtureStore('apprentice-bw-errand');
        const r = mountScreen(store);
        const gold = goldAt(r.UNSAFE_root as ReactTestInstance, PAPER.gold.fill, PAPER.markers.gold.art);
        expect(gold.length).toBeGreaterThan(0);
        const heroRing = gold.filter((ids) => ids.some((id) => /^node-.*-portrait$/.test(id)));
        expect(heroRing.length).toBeGreaterThan(0);
        const state = store.getState() as unknown as GameState;
        const goal = selectErrandWay({ world: state.world, quests: state.quests })!.goal;
        const hero = state.world!.currentMap.currentNode;
        const onGoal = gold.filter((ids) => ids.includes(`node-${goal}`));
        expect(onGoal.length).toBeGreaterThan(0);
        for (const ids of gold) {
            // The goal's node, the hero's ring, the errand eye and the lamps on its way; nothing else.
            const allowed = ids.includes(`node-${goal}`)
                || ids.includes(`node-${hero}-portrait`)
                || ids.some((id) => id === 'errand-eye' || id.startsWith('way-'));
            expect({ ids, allowed }).toEqual({ ids, allowed: true });
        }
    });

    it('a node that is not the goal wears the plain stone, in every theme but Old colors', () => {
        const node = { id: 'n1', label: 'N', kind: 'available', type: 'boss', x: 10, y: 10, triggersCombat: true, showKind: true } as unknown as ExplorationNodeType;
        const r = render(withAllProviders(<ExplorationNode node={node} onNodePress={jest.fn()} isSelected={false} />).tree);
        const sources = sourcesOf(r);
        expect(sources).toContain(PAPER.markers.plain.art);
        expect(sources).not.toContain(PAPER.markers.gold.art);
        r.unmount();
        const goal = render(withAllProviders(<ExplorationNode node={node} onNodePress={jest.fn()} isSelected={false} isGoal />).tree);
        expect(sourcesOf(goal)).toContain(PAPER.markers.gold.art);
    });

    it('in Old colors a node keeps the colour of its kind', () => {
        forceSlate('old-colors');
        const seen = new Set<unknown>();
        for (const kind of MARKER_KINDS.filter((k): k is MarkerKind => k !== 'current' && k !== 'quest')) {
            const node = { id: `n-${kind}`, label: kind, kind: 'available', type: kind, x: 10, y: 10, triggersCombat: false, showKind: true } as unknown as ExplorationNodeType;
            const r = render(withAllProviders(<ExplorationNode node={node} onNodePress={jest.fn()} isSelected={false} />).tree);
            const art = OLD.markers.kinds[kind].art;
            expect(sourcesOf(r)).toContain(art);
            seen.add(art);
            r.unmount();
        }
        // Not one stone for all of them.
        expect(seen.size).toBeGreaterThan(4);
    });

    it('the tab bar is a slate bar and only the current tab is gold', () => {
        render(withAllProviders(<TabLayout />).tree);
        const options = (mockTabsComponent.mock.calls[0]![0] as { screenOptions?: { tabBarBackground?: () => React.ReactElement } }).screenOptions!;
        const bar = render(options.tabBarBackground!());
        expect(bar.getByTestId('tab-slate-bar')).toBeTruthy();
        expect(sourcesOf(bar)).toContain(STONES.paper['k4-bar']);

        const first = (mockTabsScreen.mock.calls[0]![0] as { options: { tabBarIcon: (p: { color: string; focused: boolean }) => React.ReactElement } }).options;
        const current = render(withAllProviders(first.tabBarIcon({ color: 'x', focused: true })).tree);
        expect(current.getByTestId('tab-current-gold')).toBeTruthy();
        expect(sourcesOf(current)).toContain(PAPER.markers.gold.art);
        const rest = render(withAllProviders(first.tabBarIcon({ color: 'x', focused: false })).tree);
        expect(rest.queryByTestId('tab-current-gold')).toBeNull();
        expect(sourcesOf(rest)).not.toContain(PAPER.markers.gold.art);
    });

    it.each(THEME_ORDER)('%s: a tab that is not current has a glyph that reads on the bar\'s stone', (id) => {
        forceSlate(id);
        render(withAllProviders(<TabLayout />).tree);
        const first = (mockTabsScreen.mock.calls[0]![0] as { options: { tabBarIcon: (p: { color: string; focused: boolean }) => React.ReactElement } }).options;
        const rest = render(withAllProviders(first.tabBarIcon({ color: 'x', focused: false })).tree);
        const ink = rest.UNSAFE_getByType(AxmIcon).props.color as string;
        expect(contrastOf(ink, THEMES[id].stone.face)).toBeGreaterThanOrEqual(3);
    });

    it('takes no nudge from the vellum dock', () => {
        render(withAllProviders(<TabLayout />).tree);
        const styled = mockTabsScreen.mock.calls.map((c) => (c[0] as { options: { tabBarItemStyle?: unknown } }).options.tabBarItemStyle);
        expect(styled.filter((style) => style !== undefined)).toEqual([]);
    });
});
