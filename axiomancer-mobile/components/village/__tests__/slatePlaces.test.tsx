/**
 * The places to spend in slate (349.8): with the switch on, the village and its
 * counters, the anvil, the cache and the labyrinth draw the theme's stone in
 * place of brass plates, keep their test ids, paint gold only on the answer
 * that goes forward and on "you are here", and stay readable in every theme.
 * With the switch off, no stone is drawn.
 */

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { StyleSheet } from 'react-native';

import VillageScreen from '@/app/village/index';
import VillageRestScreen from '@/app/village/rest';
import VillageShopScreen from '@/app/village/shop';
import BlacksmithScreen from '@/app/blacksmith/index';
import CacheScreen from '@/app/cache/index';
import LabyrinthScreen from '@/app/labyrinth/index';
import { STONES } from '@/assets/images/slate';
import { MARK_OVERHANG_LARGE } from '@/components/combat/encounter/FreeFaceMark';
import { KitBackdrop } from '@/components/experience/KitBackdrop';
import { SlateYes } from '@/components/slate';
import { Image } from '@/lib/platform/image';
import { beginBlacksmithAction } from '@/state/blacksmith/store-actions';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { CombatModeProvider } from '@/state/combat-mode';
import { createAppStore, EMPTY_EVENT_SLICE, type AppStore } from '@/state/store';
import { arriveFromFixture, createFixtureStore } from '@/test-utils/fixtureStore';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { contrastOf } from '@/theme/palette';
import { forceSlate } from '@/theme/slate';
import { THEMES, THEME_ORDER } from '@/theme/themes';

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ replace: jest.fn(), push: jest.fn(), back: jest.fn(), canGoBack: () => true }),
}));

const THEME = THEMES['slate-on-paper'];
const CARDS = ['grey-strike', 'grey-ward', 'grey-word'];

type Screen = ReturnType<typeof render>;

const mount = (store: AppStore, node: React.ReactElement) =>
    render(
        <GameStoreProvider store={store}>
            <CombatModeProvider>{node}</CombatModeProvider>
        </GameStoreProvider>,
    );

function villageStore(): AppStore {
    const store = createAppStore({ adapter: createMemoryAdapter() });
    const state = store.getState();
    store.setState({
        player: { ...state.player, currency: 999 },
        event: {
            ...EMPTY_EVENT_SLICE,
            pending: {
                state: undefined as never,
                event: {
                    kind: 'village',
                    villageName: 'Saltmarsh',
                    merchants: [{ name: 'Old Hawker', line: 'Buy.' }],
                    rest: { price: 6 },
                    cardShop: { cardIds: CARDS, price: 6 },
                    anvil: {},
                } as never,
            },
        },
    });
    return store;
}

function anvilStore(): AppStore {
    const handle = createFixtureStore('wanderer-bw-blacksmith');
    arriveFromFixture(handle);
    expect(beginBlacksmithAction(handle.store, { seed: 7 })).toBe(true);
    return handle.store;
}

function cacheStore(): AppStore {
    const handle = createFixtureStore('apprentice-cw-cache');
    expect(arriveFromFixture(handle)).toBe(true);
    return handle.store;
}

/** The painted stone pieces of the theme that are drawn. */
const stones = (r: Screen) => {
    const files = new Set<number>(Object.values(STONES[THEME.stone.set]));
    return r.UNSAFE_queryAllByType(Image).filter((i) => files.has(i.props.source as number));
};
const oldPieces = (r: Screen) => r.UNSAFE_queryAllByType(KitBackdrop);
const golds = (r: Screen) => r.UNSAFE_queryAllByType(SlateYes).map((y) => y.props.testID as string);
const flat = (r: Screen, id: string) => (StyleSheet.flatten(r.getByTestId(id).props.style) ?? {}) as Record<string, unknown>;

const SCREENS: [string, () => Screen, string[], string[]][] = [
    ['the village', () => mount(villageStore(), <VillageScreen />),
        ['village-open-rest', 'village-open-shop', 'village-anvil', 'village-leave', 'village-host-line'], []],
    ['the inn', () => mount(villageStore(), <VillageRestScreen />),
        ['village-rest', 'village-rest-price', 'village-rest-screen-back'], ['village-rest']],
    ['the shop', () => mount(villageStore(), <VillageShopScreen />),
        [`village-card-${CARDS[0]}-buy`, `village-card-${CARDS[0]}-price`, 'village-remove', 'village-shop-back'],
        [`village-card-${CARDS[0]}-buy`]],
    ['the anvil', () => mount(anvilStore(), <BlacksmithScreen />),
        ['blacksmith-tab-dice', 'blacksmith-tab-card', 'blacksmith-bill-toggle', 'blacksmith-settle'], []],
    ['the cache', () => mount(cacheStore(), <CacheScreen />),
        ['cache-choice-offer-card', 'cache-choice-offer-item'], []],
    ['the labyrinth', () => mount(createAppStore({ adapter: createMemoryAdapter() }), <LabyrinthScreen />),
        ['labyrinth-act-act1', 'labyrinth-leave'], []],
];

afterEach(() => forceSlate(null));

describe('the places to spend in slate', () => {
    beforeEach(() => forceSlate('slate-on-paper'));

    it.each(SCREENS)('%s is drawn in stone, with gold only on the way forward', (_name, open, ids, gold) => {
        const r = open();
        for (const id of ids) expect(r.getByTestId(id)).toBeTruthy();
        expect(stones(r).length).toBeGreaterThan(0);
        expect(oldPieces(r)).toHaveLength(0);
        expect(golds(r)).toEqual(gold);
    });

    it('gives the shop gear, its toggle and the removal list stone, and loses the old boxes', () => {
        const handle = createFixtureStore('wanderer-staged-village');
        arriveFromFixture(handle);
        const r = mount(handle.store, <VillageShopScreen />);
        fireEvent.press(r.getByTestId('village-remove'));
        const rows = r.getAllByTestId(/^village-remove-card-/);
        expect(rows.length).toBeGreaterThan(0);
        for (const row of rows) expect(flat(r, row.props.testID as string).borderWidth).toBeUndefined();
        expect(oldPieces(r)).toHaveLength(0);
        expect(golds(r)).toEqual([]);
    });

    it('turns the anvil card tab and its offer to stone', () => {
        const r = mount(anvilStore(), <BlacksmithScreen />);
        fireEvent.press(r.getByTestId('blacksmith-tab-card'));
        expect(r.getByTestId('blacksmith-tab-card-picked')).toBeTruthy();
        expect(r.getByTestId('blacksmith-offer-upgrade-price')).toBeTruthy();
        expect(oldPieces(r)).toHaveLength(0);
        fireEvent.press(r.getByTestId('blacksmith-offer-upgrade'));
        expect(r.getByTestId('blacksmith-upgrade-back')).toBeTruthy();
        expect(oldPieces(r)).toHaveLength(0);
    });

    it('takes the goods with a gold way on', () => {
        const r = mount(cacheStore(), <CacheScreen />);
        fireEvent.press(r.getByTestId('cache-choice-offer-item'));
        expect(golds(r)).toEqual(['cache-claim']);
        expect(r.getByTestId('cache-light')).toBeTruthy();
        expect(oldPieces(r)).toHaveLength(0);
    });

    it('walks the labyrinth room: stone strip, header and marks, no vellum box', () => {
        const store = createAppStore({ adapter: createMemoryAdapter() });
        const r = mount(store, <LabyrinthScreen />);
        act(() => { fireEvent.press(r.getByTestId('labyrinth-act-act1')); });
        expect(flat(r, 'labyrinth-room-scene').borderColor).toBe('transparent');
        expect(r.getByTestId('labyrinth-room-light')).toBeTruthy();
        expect(r.queryAllByTestId(/^labyrinth-poi-.*-marker$/).length).toBeGreaterThan(0);
        fireEvent.press(r.getByTestId('labyrinth-accordion-toggle'));
        expect(r.getByTestId('labyrinth-hint-1')).toBeTruthy();
        expect(stones(r).length).toBeGreaterThan(0);
        expect(oldPieces(r)).toHaveLength(0);
    });

    // The one hue these screens keep as an ink: a price the purse cannot pay,
    // and a bill line's cross, both on the people ground.
    it.each(THEME_ORDER)('prints the red price and cross readably in %s', (id) => {
        const theme = THEMES[id];
        expect(contrastOf(theme.bars.foe, theme.ground.people)).toBeGreaterThanOrEqual(3);
    });
});

describe('with the switch off', () => {
    beforeEach(() => forceSlate('off'));

    it.each(SCREENS)('%s draws no stone', (_name, open) => {
        const r = open();
        expect(stones(r)).toHaveLength(0);
        expect(golds(r)).toEqual([]);
    });
});

describe('what slate moved out of the way', () => {
    it('keeps room above the card shop for the mark that stands over a card', () => {
        mount(villageStore(), <VillageShopScreen />);
        const r = screen.getByTestId('village-shop-stage');
        const style = StyleSheet.flatten(r.props.style) as { height: number };
        const main = screen.getByTestId(`village-card-${CARDS[0]}`).parent!;
        let holder = main;
        while ((StyleSheet.flatten(holder.props.style) as { top?: number } | undefined)?.top === undefined) holder = holder.parent!;
        const box = StyleSheet.flatten(holder.props.style) as { top: number; height: number };
        expect(box.top).toBe(MARK_OVERHANG_LARGE);
        expect(style.height).toBe(box.height + MARK_OVERHANG_LARGE);
    });
});

describe('a long gear line on its stone', () => {
    beforeEach(() => forceSlate('slate-on-paper'));
    afterEach(() => forceSlate(null));

    it('makes the stone tall enough for the words it measures', () => {
        const handle = createFixtureStore('wanderer-staged-village');
        arriveFromFixture(handle);
        mount(handle.store, <VillageShopScreen />);
        fireEvent.press(screen.getByTestId('village-shop-toggle'));
        const words = screen.getByTestId(/^village-equipment-.*-panel-words$/);
        act(() => { words.props.onLayout({ nativeEvent: { layout: { height: 500 } } }); });
        const stage = StyleSheet.flatten(screen.getByTestId('village-gear-stage').props.style) as { height: number };
        expect(stage.height).toBe(528);
    });
});
