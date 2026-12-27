/**
 * Hermetic screen test — the blacksmith's card upgrade (Phase UP1e, A8).
 *
 * Drives the real anvil screen on a real store: the player opens the CARD
 * tab beside the dice, picks UPGRADE A CARD, turns the
 * shared upgrade screen's wheel to a card (the string of beads, UP1i),
 * upgrades it (through the centre bead's accessibility action here; the rest
 * site's suite holds HOLD), and pays the bill. The deck then holds
 * `<id>+` in place of one copy, the purse is 5 shillings lighter, and a
 * second upgrade in the same visit is refused. A purse short of 5, or a deck
 * with nothing left to upgrade, greys the offer and names why.
 *
 * Hermetic = self-contained + deterministic + isolated.
 * See docs/testing.md for the full standard.
 */

import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, within } from '@testing-library/react-native';
import React from 'react';

import { ANVIL_VERB_PRICING, buildCombatDeck, getCardById } from '@mechanics';

import BlacksmithScreen from '@/app/blacksmith/index';
import { UPGRADE_FIGURE } from '@/assets/images/keepers';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { beginBlacksmithAction } from '@/state/blacksmith/store-actions';
import { createAppStore, type AppStore } from '@/state/store';
import { bringToCentre, centreBeadLabel, upgradeByA11yAction } from '@/test-utils/cardUpgrade';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({
        replace: jest.fn(),
        push: jest.fn(),
        back: jest.fn(),
        canGoBack: () => true,
    }),
}));

const KNOWN = [
    'grey-strike', 'grey-strike', 'grey-strike', 'grey-strike', 'grey-strike',
    'grey-ward', 'grey-ward', 'grey-ward', 'grey-word', 'grey-word',
];

/** A store at the anvil with the grey starting deck and `currency` shillings. */
function anvilStore(currency: number, knownCards: readonly string[] = KNOWN): AppStore {
    const store = createAppStore({ adapter: createMemoryAdapter() });
    const { player } = store.getState();
    store.setState({
        player: { ...player, currency, knownCards: [...knownCards], combatRewardCards: [] },
        flags: [],
    } as never);
    expect(beginBlacksmithAction(store, { seed: 7 })).toBe(true);
    return store;
}

function renderAnvil(store: AppStore) {
    const r = render(
        <GameStoreProvider store={store}>
            <BlacksmithScreen />
        </GameStoreProvider>,
    );
    return r;
}

type Screen = ReturnType<typeof renderAnvil>;

/** The CARD tab, where the upgrade is offered. */
const openCardTab = (r: Screen) => fireEvent.press(r.getByTestId('blacksmith-tab-card'));

/** The purse prints a number beside a coin; the unit is read aloud. */
function expectPurse(r: Screen, shillings: number): void {
    expect(within(r.getByLabelText(`${shillings} shillings`)).getByTestId('blacksmith-budget'))
        .toHaveTextContent(`${shillings}`);
}

function count(ids: readonly string[], id: string): number {
    return ids.filter((x) => x === id).length;
}

describe('blacksmith: upgrade a card (Phase UP1e)', () => {
    it('offers the card upgrade for 5 shillings on its own tab beside HONE and TEMPER', () => {
        const r = renderAnvil(anvilStore(40));
        expect(r.getByTestId('blacksmith-trade-hone')).toBeTruthy();
        expect(r.getByTestId('blacksmith-trade-temper')).toBeTruthy();
        openCardTab(r);
        expect(r.getByTestId('blacksmith-offer-upgrade')).toBeTruthy();
        expect(ANVIL_VERB_PRICING.upgrade).toBe(5);
        expect(r.getByTestId('blacksmith-offer-upgrade-price')).toHaveTextContent('5 SHILLINGS');
    });

    it('upgrades the picked card for 5 shillings, once a visit, and the deck holds <id>+', () => {
        const store = anvilStore(40);
        const r = renderAnvil(store);

        openCardTab(r);
        fireEvent.press(r.getByTestId('blacksmith-offer-upgrade'));
        expect(r.getByTestId('card-upgrade-sheet')).toBeTruthy();
        expect(r.getByTestId('card-upgrade-price')).toHaveTextContent(/5 shillings/);
        bringToCentre('grey-strike', r);
        expect(centreBeadLabel(r).startsWith(getCardById('grey-strike')!.name)).toBe(true);
        // Turning the wheel commits nothing: the purse is whole until the upgrade.
        expect((store.getState() as unknown as { player: { currency: number } }).player.currency).toBe(40);
        upgradeByA11yAction(r);

        // Back at the bench, with the upgrade and its price on the bill.
        fireEvent.press(r.getByTestId('blacksmith-bill-toggle'));
        const line = within(r.getByTestId('blacksmith-bill-line-card'));
        expect(line.getByText(`${getCardById('grey-strike')!.name} to ${getCardById('grey-strike+')!.name}`)).toBeTruthy();
        expect(r.getByTestId('blacksmith-bill-cost-card')).toHaveTextContent('5');
        expectPurse(r, 35);

        // Once a visit: the offer is greyed and says why.
        expect(r.getByTestId('blacksmith-offer-upgrade-reason')).toHaveTextContent(/one card a visit/);

        fireEvent.press(r.getByTestId('blacksmith-settle'));

        const { player } = store.getState() as unknown as {
            player: { currency: number; knownCards: string[]; combatRewardCards?: string[] };
        };
        const deck = buildCombatDeck(player as never);
        expect(count(deck, 'grey-strike+')).toBe(1);
        expect(count(deck, 'grey-strike')).toBe(4);
        expect(deck).toHaveLength(KNOWN.length);
        expect(player.currency).toBe(35);
        expect(store.getState().blacksmith.session).toBeNull();
    });

    it('the anvil hosts the shared screen: its price line, the stand-in figure, and its back row in the scroll (A16, #8)', () => {
        const r = renderAnvil(anvilStore(40));
        openCardTab(r);
        fireEvent.press(r.getByTestId('blacksmith-offer-upgrade'));
        const scroll = r.getByTestId('blacksmith-scroll');
        const pick = within(scroll).getByTestId('blacksmith-upgrade-pick');
        expect(within(pick).getByTestId('card-upgrade-price')).toHaveTextContent(/5 shillings/);
        expect(within(within(pick).getByTestId('card-upgrade-figure')).UNSAFE_getByProps({ source: UPGRADE_FIGURE })).toBeTruthy();
        expect(within(pick).getByTestId('card-upgrade-hold')).toBeTruthy();
        // The taller screen scrolls, so the back row under HOLD stays reachable.
        expect(within(pick).getByTestId('blacksmith-upgrade-back')).toBeTruthy();
    });

    it('backing out of the picker charges nothing', () => {
        const store = anvilStore(40);
        const r = renderAnvil(store);
        openCardTab(r);
        fireEvent.press(r.getByTestId('blacksmith-offer-upgrade'));
        fireEvent.press(r.getByTestId('blacksmith-upgrade-back'));
        expectPurse(r, 40);
        expect(r.getByTestId('blacksmith-offer-upgrade')).toBeTruthy();
    });

    it('is refused when the player cannot afford it', () => {
        const r = renderAnvil(anvilStore(4));
        openCardTab(r);
        expect(r.getByTestId('blacksmith-offer-upgrade').props.accessibilityState).toMatchObject({ disabled: true });
        expect(r.getByTestId('blacksmith-offer-upgrade-reason')).toHaveTextContent(/can't cover the 5/);
    });

    it('is refused when nothing can take another upgrade', () => {
        const r = renderAnvil(anvilStore(40, ['grey-strike+', 'grey-ward+', 'grey-word+']));
        openCardTab(r);
        expect(r.getByTestId('blacksmith-offer-upgrade').props.accessibilityState).toMatchObject({ disabled: true });
        expect(r.getByTestId('blacksmith-offer-upgrade-reason')).toHaveTextContent(/nothing you carry/);
    });
});
