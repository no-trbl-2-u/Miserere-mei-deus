/**
 * Hermetic screen test — the smith's one bill and one way out.
 *
 * Drives the real anvil screen on a real store with real presses: buys hones,
 * a temper, a card upgrade and the smith's iron, and reads each line of the
 * bill, its price, its cross and the total on the button. A cross gives its
 * shillings back at once; one tap on the button pays exactly the bill and
 * closes the visit; with nothing bought the same button says LEAVE and the
 * player leaves as they came. Every other button on the bench is pressed in
 * turn to show that none of them drops paid-for work.
 *
 * Hermetic = self-contained + deterministic + isolated.
 * See docs/testing.md for the full standard.
 */

import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, within } from '@testing-library/react-native';
import React from 'react';
import { StyleSheet } from 'react-native';

import {
    ANVIL_VERB_PRICING as P,
    GREY_WEAPON_ID,
    IRON_PRICE,
    IRON_WEAPON_NODES,
    billTotal,
    buildCombatDeck,
    cloneEquipmentPiece,
    concreteDefaultRail,
    createMapState,
    getCardById,
    getEquipmentPieceById,
    getMapDefinition,
    type BlacksmithSession,
    type Character,
} from '@mechanics';

import BlacksmithScreen from '@/app/blacksmith/index';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { beginBlacksmithAction, temperBlacksmithAction } from '@/state/blacksmith/store-actions';
import { createAppStore, type AppStore } from '@/state/store';
import { bringToCentre, upgradeByA11yAction } from '@/test-utils/cardUpgrade';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { imageCount, unnamedImages } from '@/test-utils/unnamedImages';

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ replace: jest.fn(), push: jest.fn(), back: jest.fn(), canGoBack: () => true }),
}));

/** The harbour town's smith, who sells the Boat-Breaker's Hook. */
const SMITH = 'bw-t4';
const HOOK = IRON_WEAPON_NODES[SMITH]!;
const DECK = ['grey-strike', 'grey-strike', 'grey-strike', 'grey-ward', 'grey-ward', 'grey-word'];

const cardName = (id: string) => getCardById(id)!.name;
const pieceName = (id: string) => getEquipmentPieceById(id)!.name;

type Screen = ReturnType<typeof render>;

const playerOf = (store: AppStore) => (store.getState() as unknown as { player: Character }).player;

function sessionOf(store: AppStore): BlacksmithSession {
    const session = store.getState().blacksmith.session;
    if (!session) throw new Error('expected an open anvil');
    return session;
}

/** The smith's screen, open on a purse of `currency`, a grey deck and a worn Opening Blade. */
function anvil(currency = 100): { store: AppStore; r: Screen } {
    const store = createAppStore({ adapter: createMemoryAdapter() });
    const state = store.getState() as unknown as { world: object; player: Character };
    store.setState({
        world: {
            ...state.world,
            currentMap: { ...createMapState(getMapDefinition('coastal-continent', 'breakwater')), currentNode: SMITH },
        },
        player: {
            ...state.player,
            currency,
            knownCards: [...DECK],
            combatRewardCards: [],
            equipment: {
                ...state.player.equipment,
                weapon: cloneEquipmentPiece(getEquipmentPieceById(GREY_WEAPON_ID)!),
            },
            inventory: [],
        },
        flags: [],
    } as never);
    expect(beginBlacksmithAction(store, { seed: 7 })).toBe(true);
    const r = render(
        <GameStoreProvider store={store}>
            <BlacksmithScreen />
        </GameStoreProvider>,
    );
    return { store, r };
}

const press = (r: Screen, testID: string) => fireEvent.press(r.getByTestId(testID));

function buyCard(r: Screen, cardId: string): void {
    press(r, 'blacksmith-offer-upgrade');
    bringToCentre(cardId, r);
    upgradeByA11yAction(r);
}

function buyIron(r: Screen): void {
    press(r, 'blacksmith-iron-offer');
    press(r, `blacksmith-iron-weapon-${GREY_WEAPON_ID}-worn`);
    press(r, 'blacksmith-iron-yes');
}

/** Two hones and a temper on the heart die, a hone on the mind die, a card and the iron. */
function buyEverything(r: Screen): void {
    press(r, 'blacksmith-offer-hone:heart');
    press(r, 'blacksmith-offer-hone:heart');
    press(r, 'blacksmith-offer-temper:heart');
    press(r, 'blacksmith-tab-mind');
    press(r, 'blacksmith-offer-hone:mind');
    buyCard(r, 'grey-strike');
    buyIron(r);
}

const HEART = 2 * P.hone + P.temper;
const EVERYTHING = HEART + P.hone + P.upgrade + IRON_PRICE;

/** One line of the bill: its words and its price. */
function expectLine(r: Screen, id: string, text: string, cost: number): void {
    expect(within(r.getByTestId(`blacksmith-bill-line-${id}`)).getByText(text)).toBeTruthy();
    expect(r.getByTestId(`blacksmith-bill-cost-${id}`)).toHaveTextContent(`${cost}`);
    expect(r.getByLabelText(`${text}: ${cost} shillings`)).toBeTruthy();
}

function expectButton(r: Screen, label: string, a11y: string): void {
    const button = r.getByTestId('blacksmith-settle');
    expect(button).toHaveTextContent(label);
    expect(button.props.accessibilityLabel).toBe(a11y);
}

const expectPurse = (r: Screen, shillings: number) =>
    expect(r.getByTestId('blacksmith-budget')).toHaveTextContent(`${shillings} SHILLINGS`);

describe('the bill at the foot of the smith\'s screen', () => {
    it('shows only LEAVE before anything is bought', () => {
        const { r } = anvil();
        expect(r.queryByTestId('blacksmith-bill')).toBeNull();
        expectButton(r, 'LEAVE', 'Leave the anvil. Nothing bought.');
    });

    it('gives each die, the card and the iron one line with its price, and puts the total on the button', () => {
        const { store, r } = anvil();
        buyEverything(r);

        expectLine(r, 'heart', 'Heart, 2 hones, 1 temper', HEART);
        expectLine(r, 'mind', 'Mind, 1 hone', P.hone);
        expectLine(r, 'card', `${cardName('grey-strike')} to ${cardName('grey-strike+')}`, P.upgrade);
        expectLine(r, 'iron', `${pieceName(HOOK)} for your ${pieceName(GREY_WEAPON_ID)}`, IRON_PRICE);
        expect(r.queryByTestId('blacksmith-bill-line-body')).toBeNull();
        expect(r.queryByTestId('blacksmith-bill-line-wild')).toBeNull();

        expect(EVERYTHING).toBe(59);
        expectButton(r, 'PAY 59 AND GO', 'Pay 59 shillings and leave the anvil');
        expectPurse(r, 100 - EVERYTHING);
        // The purse on the screen is a reckoning: nothing has been paid.
        expect(playerOf(store).currency).toBe(100);
    });

    it('stands outside the scroller, so it stays in view', () => {
        const { r } = anvil();
        press(r, 'blacksmith-offer-hone:heart');
        const foot = within(r.getByTestId('blacksmith-foot'));
        expect(foot.getByTestId('blacksmith-bill')).toBeTruthy();
        expect(foot.getByTestId('blacksmith-settle')).toBeTruthy();
        const scroll = within(r.getByTestId('blacksmith-scroll'));
        expect(scroll.queryByTestId('blacksmith-foot')).toBeNull();
        expect(scroll.queryByTestId('blacksmith-settle')).toBeNull();
    });

    it('leaves no picture on it unnamed to a screen reader', () => {
        const { r } = anvil();
        buyEverything(r);
        expect(imageCount(r.UNSAFE_root)).toBeGreaterThan(0);
        expect(unnamedImages(r.UNSAFE_root)).toEqual([]);
    });
});

describe('the crosses', () => {
    it('name what they take back, and give its shillings back at once', () => {
        const { store, r } = anvil();
        buyEverything(r);
        const cross = (id: string) => r.getByTestId(`blacksmith-undo-${id}`);

        expect(cross('heart').props.accessibilityLabel).toBe('Take back the last temper on the heart die, 5 shillings back');
        fireEvent.press(cross('heart'));
        expectLine(r, 'heart', 'Heart, 2 hones', 2 * P.hone);
        expectPurse(r, 46);
        expectButton(r, 'PAY 54 AND GO', 'Pay 54 shillings and leave the anvil');

        expect(cross('heart').props.accessibilityLabel).toBe('Take back the last hone on the heart die, 3 shillings back');
        fireEvent.press(cross('heart'));
        expectLine(r, 'heart', 'Heart, 1 hone', P.hone);
        expectPurse(r, 49);

        expect(cross('card').props.accessibilityLabel).toBe('Take back the card upgrade, 5 shillings back');
        fireEvent.press(cross('card'));
        expect(r.queryByTestId('blacksmith-bill-line-card')).toBeNull();
        expectPurse(r, 54);
        // The card can be bought again in the same visit.
        expect(r.getByTestId('blacksmith-offer-upgrade').props.accessibilityState).toMatchObject({ disabled: false });

        expect(cross('iron').props.accessibilityLabel).toBe('Take back the weapon trade, 40 shillings back');
        fireEvent.press(cross('iron'));
        expect(r.queryByTestId('blacksmith-bill-line-iron')).toBeNull();
        expectPurse(r, 94);
        expect(r.getByTestId('blacksmith-iron-offer').props.accessibilityState).toMatchObject({ disabled: false });

        fireEvent.press(cross('heart'));
        fireEvent.press(cross('mind'));
        expect(r.queryByTestId('blacksmith-bill')).toBeNull();
        expectButton(r, 'LEAVE', 'Leave the anvil. Nothing bought.');
        expectPurse(r, 100);
        expect(sessionOf(store).rail).toEqual(concreteDefaultRail());
    });

    it('are a full touch target each', () => {
        const { r } = anvil();
        press(r, 'blacksmith-offer-hone:heart');
        const style = StyleSheet.flatten(r.getByTestId('blacksmith-undo-heart').props.style);
        expect(style.width).toBeGreaterThanOrEqual(44);
        expect(style.height).toBeGreaterThanOrEqual(44);
    });
});

describe('the one way out', () => {
    it('pays exactly the bill in one tap, hands everything over and closes the visit', () => {
        const { store, r } = anvil();
        buyEverything(r);
        const { rail } = sessionOf(store);

        press(r, 'blacksmith-settle');

        const player = playerOf(store);
        expect(player.currency).toBe(100 - EVERYTHING);
        expect(player.dieGear).toEqual(rail);
        const deck = buildCombatDeck(player);
        expect(deck.filter((id) => id === 'grey-strike+')).toHaveLength(1);
        expect(deck.filter((id) => id === 'grey-strike')).toHaveLength(2);
        expect(player.equipment.weapon?.id).toBe(HOOK);
        // No second page: the visit is over.
        expect(store.getState().blacksmith.session).toBeNull();
        expect(r.queryByTestId('blacksmith-settle')).toBeNull();
        expect(r.getByTestId('blacksmith-inactive')).toBeTruthy();
    });

    it('charges only for what is left on the bill', () => {
        const { store, r } = anvil();
        buyEverything(r);
        press(r, 'blacksmith-undo-iron');
        press(r, 'blacksmith-undo-card');
        press(r, 'blacksmith-undo-heart');
        expectButton(r, 'PAY 9 AND GO', 'Pay 9 shillings and leave the anvil');
        press(r, 'blacksmith-settle');

        const player = playerOf(store);
        expect(player.currency).toBe(91);
        expect(player.dieGear?.heart).toMatchObject({ specialFaces: 1, manaFaces: 4 });
        expect(player.dieGear?.mind).toMatchObject({ specialFaces: 1, manaFaces: 3 });
        expect(buildCombatDeck(player)).not.toContain('grey-strike+');
        expect(player.equipment.weapon?.id).toBe(GREY_WEAPON_ID);
    });

    it('changes nothing with an empty bill: the very same player walks out', () => {
        const { store, r } = anvil();
        const before = playerOf(store);
        press(r, 'blacksmith-offer-hone:heart');
        press(r, 'blacksmith-undo-heart');
        expectButton(r, 'LEAVE', 'Leave the anvil. Nothing bought.');
        press(r, 'blacksmith-settle');
        expect(store.getState().blacksmith.session).toBeNull();
        expect(playerOf(store)).toBe(before);
    });
});

describe('no control throws work away', () => {
    const GONE = [
        'blacksmith-leave', 'blacksmith-abandon', 'blacksmith-claim', 'blacksmith-outcome', 'blacksmith-card',
        'blacksmith-card-cost', 'blacksmith-card-upgraded', 'blacksmith-card-traded', 'blacksmith-card-landing',
    ];

    it('has no second exit, no result page and no notice after a work', () => {
        const { r } = anvil();
        for (const id of GONE) expect(r.queryByTestId(id)).toBeNull();
        press(r, 'blacksmith-offer-hone:heart');
        for (const id of GONE) expect(r.queryByTestId(id)).toBeNull();
        buyIron(r);
        for (const id of GONE) expect(r.queryByTestId(id)).toBeNull();
    });

    it('every button on the bench keeps the bill or pays it, and only a cross takes from it', () => {
        const worked = () => {
            const opened = anvil();
            press(opened.r, 'blacksmith-offer-hone:heart');
            buyCard(opened.r, 'grey-ward');
            return opened;
        };
        const first = worked();
        const buttons = first.r.getAllByRole('button').map((b) => String(b.props.testID));
        first.r.unmount();
        expect(buttons).toEqual(expect.arrayContaining([
            'blacksmith-settle', 'blacksmith-undo-heart', 'blacksmith-undo-card', 'blacksmith-tab-wild',
            'blacksmith-offer-temper:heart', 'blacksmith-iron-offer',
        ]));

        for (const id of buttons) {
            const { store, r } = worked();
            const before = sessionOf(store);
            press(r, id);
            const after = store.getState().blacksmith.session;
            if (id === 'blacksmith-settle') {
                expect(after).toBeNull();
                expect(playerOf(store).currency).toBe(100 - billTotal(before));
                expect(playerOf(store).dieGear).toEqual(before.rail);
            } else if (id.startsWith('blacksmith-undo-')) {
                expect(after!.work).toHaveLength(before.work.length - 1);
            } else {
                expect(after!.work.slice(0, before.work.length)).toEqual(before.work);
            }
            r.unmount();
        }
    });

    it('steps aside while a card or a weapon is picked, and comes back with the bill whole', () => {
        const { r } = anvil();
        press(r, 'blacksmith-offer-hone:heart');
        const footIsAway = () => expect(r.queryByTestId('blacksmith-foot')).toBeNull();
        const billIsWhole = () => {
            expectLine(r, 'heart', 'Heart, 1 hone', P.hone);
            expectButton(r, 'PAY 3 AND GO', 'Pay 3 shillings and leave the anvil');
        };

        press(r, 'blacksmith-offer-upgrade');
        footIsAway();
        press(r, 'blacksmith-upgrade-back');
        billIsWhole();

        press(r, 'blacksmith-iron-offer');
        footIsAway();
        press(r, `blacksmith-iron-weapon-${GREY_WEAPON_ID}-worn`);
        footIsAway();
        press(r, 'blacksmith-iron-back');
        billIsWhole();
    });

    it('a refusal says why in the smith\'s words, and hearing him out keeps the bill', () => {
        const { store, r } = anvil();
        press(r, 'blacksmith-offer-hone:heart');
        // The wild die's TEMPER is greyed on the screen, so the store asks for it.
        act(() => temperBlacksmithAction(store, 'wild'));
        expect(r.getByTestId('blacksmith-card')).toHaveTextContent(/capped at 1 BOON face/);
        expect(r.queryByTestId('blacksmith-foot')).toBeNull();
        press(r, 'blacksmith-continue');
        expect(r.queryByTestId('blacksmith-card')).toBeNull();
        expectLine(r, 'heart', 'Heart, 1 hone', P.hone);
        expectPurse(r, 97);
    });
});
