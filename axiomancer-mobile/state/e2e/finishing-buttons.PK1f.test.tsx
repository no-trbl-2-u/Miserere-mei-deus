/**
 * Hermetic screen test: the buttons that finish a screen stand at its foot.
 *
 * After a won fight TAKE CARD, TAKE NOTHING and the elite upgrade are the
 * column's last row, on the victory screen and on the card pick reopened from
 * the save. CONTINUE stands as high on the ends with no card to take. In the
 * Shop, KEEP THEM ALL is that row, while the removal list stands where the wares
 * do. The page scrolls above the row, so no length of it moves them.
 * Jest lays nothing out: `scripts/fixture-e2e.mjs` measures the same three
 * screens at 360 by 740 in a browser.
 */

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import React from 'react';
import { ScrollView, StyleSheet, type ViewStyle } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { cardLibrary, nextUpgradeId, type GameState, type OwedCardReward } from '@mechanics';

import CardRewardScreen from '@/app/card-reward/index';
import DevDefeatPreview from '@/app/devdefeat/index';
import DevSparePreview from '@/app/devspare/index';
import DevVictoryPreview from '@/app/devvictory/index';
import VillageShopScreen from '@/app/village/shop';
import { PINNED_CONTINUE_BOTTOM, pinnedFootBottom } from '@/components/combat/encounter/pinned-continue';
import { BRASS_BUTTON_HEIGHT } from '@/components/experience/BrassButton';
import { reopenOwedRewardAction } from '@/state/combat/store-actions';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import type { AppStore } from '@/state/store';
import { arriveFromFixture, createFixtureStore } from '@/test-utils/fixtureStore';
import { withAllProviders } from '@/test-utils/withAllProviders';

const mockBack = jest.fn();
const mockParams: Record<string, string> = {};
jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: mockBack, dismissTo: jest.fn(), canGoBack: () => true }),
    useLocalSearchParams: () => mockParams,
}));
jest.mock('@/lib/buildProfile', () => ({
    isDevToolsEnabled: () => true,
    getBuildProfile: () => 'preview',
    getBuildCommit: () => 'abc1234',
}));

beforeEach(() => { mockBack.mockClear(); });
afterEach(() => { for (const key of Object.keys(mockParams)) delete mockParams[key]; });

/** The bottom inset of a phone with a three-button bar. */
const BAR = 48;
const phone = (tree: React.ReactElement) => (
    <SafeAreaInsetsContext.Provider value={{ top: 24, bottom: BAR, left: 0, right: 0 }}>{tree}</SafeAreaInsetsContext.Provider>
);

const styleOf = (testID: string): ViewStyle => StyleSheet.flatten(screen.getByTestId(testID).props.style as ViewStyle);
const gameOf = (store: AppStore) => store.getState() as unknown as GameState;

/** Expects each button in the foot and none in the page, the page taking the room the foot leaves. */
function expectAtFoot(scrollId: string, footId: string, buttons: readonly string[]) {
    expect(styleOf(scrollId).flex).toBe(1);
    const foot = styleOf(footId);
    expect(foot.position).toBeUndefined();
    expect(foot.paddingBottom as number).toBeGreaterThan(BAR);
    for (const id of buttons) {
        expect(within(screen.getByTestId(footId)).getByTestId(id)).toBeTruthy();
        expect(within(screen.getByTestId(scrollId)).queryByTestId(id)).toBeNull();
    }
}

describe('a won fight', () => {
    const BUTTONS = ['combat-reward-skip', 'combat-reward-confirm', 'combat-reward-upgrade-open'];

    it('the longest victory page scrolls above its three buttons', () => {
        Object.assign(mockParams, { elite: '1', line: 'long', levelled: '1' });
        render(phone(withAllProviders(<DevVictoryPreview />).tree));
        expectAtFoot('combat-rewards-scroll', 'combat-rewards-foot', BUTTONS);
        // The page above keeps its whole length: header, cards and lane line.
        const page = within(screen.getByTestId('combat-rewards-scroll'));
        for (const id of ['combat-victory-line', 'victory-level-panel', 'combat-reward-lane-line', 'combat-reward-grey-word']) {
            expect(page.getByTestId(id)).toBeTruthy();
        }
    });

    it('at 740 high the foot, with an upgrade and a phone bar, leaves the page over half the screen', () => {
        Object.assign(mockParams, { elite: '1' });
        render(phone(withAllProviders(<DevVictoryPreview />).tree));
        const foot = styleOf('combat-rewards-foot');
        const upgrade = StyleSheet.flatten(screen.getByTestId('combat-reward-upgrade-open').props.style as ViewStyle);
        const height = (foot.paddingTop as number) + (foot.paddingBottom as number) + 2 * BRASS_BUTTON_HEIGHT + (upgrade.marginTop as number);
        expect(740 - height).toBeGreaterThan(740 / 2);
    });

    it('the reopened card pick has the same foot, and its buttons still answer', () => {
        const { store } = createFixtureStore('apprentice-owed-cards');
        const owed: OwedCardReward = {
            offers: ['grey-strike', 'grey-ward', 'grey-word'],
            upgrade: { fromCardId: 'grey-strike', toCardId: nextUpgradeId('grey-strike')! },
            laneLine: 'A lane line. '.repeat(20),
        };
        store.setState({ owedCardReward: owed } as never);
        reopenOwedRewardAction(store);
        render(phone(withAllProviders(<CardRewardScreen />, { store }).tree));
        expectAtFoot('combat-rewards-scroll', 'combat-rewards-foot', BUTTONS);

        act(() => { fireEvent.press(screen.getByTestId('combat-reward-grey-ward')); });
        act(() => { fireEvent.press(screen.getByTestId('combat-reward-confirm')); });
        expect(gameOf(store).player.combatRewardCards).toContain('grey-ward');
        expect(mockBack).toHaveBeenCalledTimes(1);
    });

    it('a second tap reads a card over the foot, not under it', () => {
        render(phone(withAllProviders(<DevVictoryPreview />).tree));
        fireEvent.press(screen.getByTestId('combat-reward-grey-ward'));
        fireEvent.press(screen.getByTestId('combat-reward-grey-ward'));
        const order = screen.getByTestId('combat-rewards')
            .findAll((n: { type: unknown; props: { testID?: unknown } }) => typeof n.type === 'string' && typeof n.props.testID === 'string')
            .map((n: { props: { testID?: unknown } }) => n.props.testID);
        expect(order.indexOf('combat-rewards-foot')).toBeGreaterThanOrEqual(0);
        expect(order.indexOf('combat-reward-preview')).toBeGreaterThan(order.indexOf('combat-rewards-foot'));
        expect(styleOf('combat-reward-preview').position).toBe('absolute');
    });

    it('the foot clears the phone\'s own bar, and never sits lower than CONTINUE', () => {
        expect(pinnedFootBottom(0)).toBe(PINNED_CONTINUE_BOTTOM);
        for (const inset of [0, 5, 24, 34, BAR]) {
            expect(pinnedFootBottom(inset)).toBeGreaterThanOrEqual(PINNED_CONTINUE_BOTTOM);
            expect(pinnedFootBottom(inset)).toBeGreaterThan(inset);
        }
    });
});

describe('CONTINUE, on the ends with no card to take', () => {
    it.each<[string, () => React.ReactElement, string, string]>([
        ['a victory', DevVictoryPreview, 'combat-victory-continue-row', 'combat-victory-continue'],
        ['a defeat', DevDefeatPreview, 'defeat-continue-row', 'combat-summary-close'],
        ['a spare', DevSparePreview, 'combat-summary-continue-row', 'combat-summary-close'],
    ])('%s: it clears the phone\'s own bar, as high as TAKE CARD', (_name, Preview, rowId, buttonId) => {
        mockParams.line = '1';
        render(phone(withAllProviders(<Preview />).tree));
        expect(styleOf(rowId).paddingBottom).toBe(pinnedFootBottom(BAR));
        expect(within(screen.getByTestId(rowId)).getByTestId(buttonId)).toBeTruthy();
    });
});

describe('the Shop\'s removal list', () => {
    /** The harbour town's Shop, for a player who holds forty different cards. */
    function openShop(): AppStore {
        const handle = createFixtureStore('wanderer-bw-blacksmith');
        arriveFromFixture(handle);
        const { player } = gameOf(handle.store);
        const many = cardLibrary.slice(0, 40).map((card) => card.id);
        handle.store.setState({ player: { ...player, combatRewardCards: many } } as never);
        render(phone(<GameStoreProvider store={handle.store}><VillageShopScreen /></GameStoreProvider>));
        return handle.store;
    }

    it('opens in place of the wares, with KEEP THEM ALL at the foot', () => {
        openShop();
        expect(screen.getByTestId('village-shop-toggle')).toBeTruthy();
        fireEvent.press(screen.getByTestId('village-remove'));

        expect(screen.getByTestId('village-remove-sheet')).toBeTruthy();
        expect(screen.getAllByTestId(/^village-remove-card-/).length).toBeGreaterThan(30);
        for (const id of ['village-card-shop', 'village-equipment-shop', 'village-shop-toggle', 'village-remove', 'village-shop-back']) {
            expect(screen.queryByTestId(id)).toBeNull();
        }
        expect(screen.getByTestId('village-shop-section')).toHaveTextContent('REMOVE A CARD');
        expectAtFoot('village-shop-scroll', 'village-shop-exit-bar', ['village-remove-cancel']);
        expect(screen.getByTestId('village-remove-cancel')).toHaveTextContent('KEEP THEM ALL');
        expect(screen.UNSAFE_getAllByType(ScrollView)).toHaveLength(1);
    });

    it('opens at its top: a scroller of its own, not the wares\' scrolled one', () => {
        openShop();
        const wares = screen.getByTestId('village-shop-scroll');
        // Turning to the gear keeps the scroller; opening the list does not.
        fireEvent.press(screen.getByTestId('village-shop-toggle'));
        expect(screen.getByTestId('village-shop-scroll') === wares).toBe(true);
        fireEvent.press(screen.getByTestId('village-remove'));
        expect(screen.getByTestId('village-shop-scroll') === wares).toBe(false);
    });

    it('KEEP THEM ALL brings back the wares and LEAVE THE SHOP, and removes nothing', () => {
        const store = openShop();
        const before = gameOf(store).player;
        fireEvent.press(screen.getByTestId('village-remove'));
        fireEvent.press(screen.getByTestId('village-remove-cancel'));
        expect(screen.queryByTestId('village-remove-sheet')).toBeNull();
        expect(screen.getByTestId('village-card-shop')).toBeTruthy();
        expect(screen.getByTestId('village-shop-back')).toBeTruthy();
        expect(gameOf(store).player).toEqual(before);
    });

    it('removing a card brings back the wares too, with what it cost', () => {
        const store = openShop();
        fireEvent.press(screen.getByTestId('village-remove'));
        fireEvent.press(screen.getAllByTestId(/^village-remove-card-/)[0]!);
        expect(gameOf(store).player.cardRemovals).toBe(1);
        expect(screen.queryByTestId('village-remove-sheet')).toBeNull();
        expect(screen.getByTestId('village-card-shop')).toBeTruthy();
        expect(screen.getByTestId('village-note')).toHaveTextContent(/^Removed .+ for \d+ shillings\.$/);
    });
});
