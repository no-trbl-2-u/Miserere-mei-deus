/**
 * /foes - the Foes ledger screen: a region's grid with all three tile states
 * (unmet silhouette, met, beaten with the felled and spared marks), the rank
 * pips, the region tabs, and the journal row that opens it. A locked region is
 * in `foes.locked.screen.test.tsx` (it cannot occur in real data, so it needs
 * a fixture).
 */

import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import FoesScreen from '@/app/foes/index';
import MemoirScreen from '@/app/(tabs)/memoir/index';
import { createAppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { withAllProviders } from '@/test-utils/withAllProviders';

const mockPush = jest.fn();
const mockBack = jest.fn();
jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ push: mockPush, replace: jest.fn(), back: mockBack, canGoBack: () => true }),
}));

function storeWith(foes: Record<string, { met: number; spared: number; felled: number }>, mapName = 'breakwater') {
    const base = createAppStore({ adapter: createMemoryAdapter() });
    const state = base.getState() as unknown as { codex: object; world: { currentMap: object } };
    base.setState({
        codex: { ...state.codex, foes },
        world: { ...state.world, currentMap: { ...state.world.currentMap, name: mapName } },
    } as never);
    return base;
}

const MIXED = {
    'quay-crab': { met: 1, spared: 0, felled: 0 },
    coralback: { met: 2, spared: 0, felled: 1 },
    'net-mender': { met: 3, spared: 1, felled: 1 },
};

function mount(store = storeWith(MIXED)) {
    const { tree } = withAllProviders(<FoesScreen />, { store });
    render(tree);
}

describe('/foes: the grid', () => {
    it('opens on the player\'s region with its count line and thirteen numbered tiles', () => {
        mount();
        expect(screen.getByTestId('foes-region-breakwater')).toBeTruthy();
        expect(screen.getByText('BREAKWATER · SEEN 3 / 13 · BEATEN 2')).toBeTruthy();
        expect(screen.getByTestId('foes-grid').children).toHaveLength(13);
        expect(screen.getByTestId('foes-tile-quay-crab-number').props.children).toBe('No. 001');
    });

    it('draws the three tile states: unmet is ??? and a silhouette, met is named, beaten wears its marks', () => {
        mount();
        expect(screen.getByTestId('foes-tile-brine-widow-name').props.children).toBe('???');
        expect(screen.getByTestId('foes-tile-quay-crab-name').props.children).toBe('Quay-Crab');
        expect(screen.queryByTestId('foes-tile-quay-crab-felled')).toBeNull();
        expect(screen.queryByTestId('foes-tile-quay-crab-spared')).toBeNull();
        expect(screen.getByTestId('foes-tile-coralback-felled')).toBeTruthy();
        expect(screen.queryByTestId('foes-tile-coralback-spared')).toBeNull();
        expect(screen.getByTestId('foes-tile-net-mender-felled')).toBeTruthy();
        expect(screen.getByTestId('foes-tile-net-mender-spared')).toBeTruthy();
        const silhouette = screen.getByTestId('foes-tile-brine-widow-portrait-image');
        expect(silhouette.props.tintColor).toBeTruthy();
        expect(screen.getByTestId('foes-tile-quay-crab-portrait-image').props.tintColor).toBeUndefined();
    });

    it('never shows an unmet foe\'s name anywhere on the screen', () => {
        mount();
        expect(screen.queryByText('Brine-Widow')).toBeNull();
        expect(screen.queryByText('Saint Beneath')).toBeNull();
    });

    it('puts a rank pip on elites and the boss only', () => {
        mount();
        expect(screen.queryByTestId('foes-tile-quay-crab-rank')).toBeNull();
        expect(screen.getByTestId('foes-tile-cave-choir-rank')).toBeTruthy();
        expect(screen.getByTestId('foes-tile-saint-beneath-rank')).toBeTruthy();
    });

    it('fits the longest foe name on one line', () => {
        mount();
        const names = screen.getAllByTestId(/^foes-tile-[a-z-]+-name$/);
        for (const n of names) expect(n.props.numberOfLines).toBe(1);
    });

    it('opens a foe\'s entry route on a tap and goes back on BACK', () => {
        mount();
        fireEvent.press(screen.getByTestId('foes-tile-coralback'));
        expect(mockPush).toHaveBeenCalledWith('/foes/coralback');
        fireEvent.press(screen.getByTestId('foes-back'));
        expect(mockBack).toHaveBeenCalled();
    });
});

describe('/foes: the regions', () => {
    it('shows four region tabs and switches region on a tap', () => {
        mount();
        for (const id of ['breakwater', 'charcoal-wood', 'beacon-crags', 'lantern-deep']) {
            expect(screen.getByTestId(`foes-tab-${id}`)).toBeTruthy();
        }
        fireEvent.press(screen.getByTestId('foes-tab-charcoal-wood'));
        expect(screen.getByTestId('foes-region-charcoal-wood')).toBeTruthy();
        expect(screen.getByTestId('foes-grid').children).toHaveLength(3);
    });

    it('opens on the region the player is in', () => {
        mount(storeWith(MIXED, 'beacon-crags'));
        expect(screen.getByTestId('foes-region-beacon-crags')).toBeTruthy();
    });

    it('swipes to the next region and back', () => {
        mount();
        const pager = screen.getByTestId('foes-pager');
        const at = (x: number) => ({ nativeEvent: { pageX: x, pageY: 100 } });
        fireEvent(pager, 'touchStart', at(300));
        fireEvent(pager, 'touchEnd', at(150));
        expect(screen.getByTestId('foes-region-charcoal-wood')).toBeTruthy();
        fireEvent(pager, 'touchStart', at(100));
        fireEvent(pager, 'touchEnd', at(260));
        expect(screen.getByTestId('foes-region-breakwater')).toBeTruthy();
    });
});

describe('the journal tab\'s FOES row', () => {
    function mountJournal(store = storeWith(MIXED)) {
        const { tree } = withAllProviders(<MemoirScreen />, { store });
        render(tree);
    }

    it('shows the totals and the last three foes met, and opens the ledger', () => {
        mountJournal();
        expect(screen.getByTestId('memoir-foes-totals').props.children).toBe('SEEN 3 · BEATEN 2');
        expect(screen.getByTestId('memoir-foes-last-net-mender')).toBeTruthy();
        expect(screen.getByTestId('memoir-foes-last-coralback')).toBeTruthy();
        expect(screen.getByTestId('memoir-foes-last-quay-crab')).toBeTruthy();
        fireEvent.press(screen.getByTestId('memoir-foes-open'));
        expect(mockPush).toHaveBeenCalledWith('/foes');
    });

    it('reads No foe met yet. when none is met', () => {
        mountJournal(storeWith({}));
        expect(screen.getByTestId('memoir-foes-empty').props.children).toBe('No foe met yet.');
        expect(screen.queryByTestId('memoir-foes-last')).toBeNull();
    });
});
