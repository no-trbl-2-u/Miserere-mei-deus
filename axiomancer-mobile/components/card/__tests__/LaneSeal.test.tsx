/**
 * The lane seal: what it draws and says for each lane, and the cards that wear
 * one (an offer's, the shop's, the deck's, a cache's) or do not (a fight's, a
 * Barnacle).
 */

import React from 'react';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { StyleSheet } from 'react-native';
import { fireEvent, render, screen, within } from '@testing-library/react-native';

import { BARNACLE_ID, CARD_LANES, getCardById, nextUpgradeId, rollEncounterDice } from '@mechanics';
import CacheScreen from '@/app/cache/index';
import VillageShopScreen from '@/app/village/shop';
import { LaneSeal, SEAL_OVER_LEDGER } from '@/components/card/LaneSeal';
import { CombatBoard, type DragController } from '@/components/combat/encounter/CombatBoard';
import { CombatRewardsOverlay } from '@/components/combat/encounter/CombatRewardsOverlay';
import { DeckLedger } from '@/components/deck/DeckLedger';
import { AxmIcon } from '@/components/icons/AxmIcon';
import { laneSign } from '@/components/icons/lane-signs';
import { ItemCell, SIGN_SIZE } from '@/components/inventory/ItemCell';
import { createAppActions } from '@/state/actions';
import { buildCombatViewModel, rewardCardVMs } from '@/state/presenters/combat-encounter.engine';
import { selectDeckViewModel } from '@/state/presenters/deck.engine';
import { cardLane } from '@/state/presenters/lane-set.engine';
import type { InventoryItemRow } from '@/state/presenters/inventory.engine';
import { EMPTY_EVENT_SLICE, createAppStore, type AppStore } from '@/state/store';
import { LANE_STEP_DECK, laneStep } from '@/test-utils/laneDeck';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { withAllProviders } from '@/test-utils/withAllProviders';
import { TYPE_ROLES } from '@/theme/axm';
import { forceSlate } from '@/theme/slate';
import { THEMES } from '@/theme/themes';

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({
        replace: jest.fn(),
        push: jest.fn(),
        back: jest.fn(),
        canGoBack: () => true,
    }),
}));

const mount = (node: React.ReactNode, store?: AppStore) => render(withAllProviders(node, { store }).tree);
const seals = () => screen.queryAllByTestId(/^lane-seal-(?!press-|words)/);
const words = () => screen.queryByTestId('lane-seal-words')?.props.children;

/** One card of each lane, by the lane's id. */
const ONE_OF_EACH = CARD_LANES.map((lane) => [lane.id, lane.cardIds[0]!] as const);

afterEach(() => {
    delete (globalThis as { __AXM_CACHE_SEED__?: number }).__AXM_CACHE_SEED__;
});

describe('LaneSeal', () => {
    it.each(CARD_LANES.map((lane) => [lane.id, lane.name]))('%s: draws the lane\'s sign and is named %s', (laneId, name) => {
        mount(<LaneSeal laneId={laneId} size={36} />);
        expect(screen.UNSAFE_getByType(AxmIcon).props.name).toBe(laneSign(laneId));
        expect(screen.getByTestId(`lane-seal-press-${laneId}`).props.accessibilityLabel).toBe(name);
    });

    it('says the name while it is held, and not before or after', () => {
        mount(<LaneSeal laneId="merciful" size={36} />);
        const press = screen.getByTestId('lane-seal-press-merciful');
        expect(words()).toBeUndefined();
        fireEvent(press, 'longPress');
        expect(words()).toBe('Merciful');
        fireEvent(press, 'pressOut');
        expect(words()).toBeUndefined();
    });

    it('says its caller\'s words in place of the name', () => {
        mount(<LaneSeal laneId="merciful" size={36} label="Other words" />);
        const press = screen.getByTestId('lane-seal-press-merciful');
        expect(press.props.accessibilityLabel).toBe('Other words');
        fireEvent(press, 'longPress');
        expect(words()).toBe('Other words');
    });

    it.each([0, 3, 12])('stands the number %i beside it, in the count face', (count) => {
        mount(<LaneSeal laneId="merciful" size={36} count={count} label={`${count} words`} />);
        const digits = within(screen.getByTestId('lane-count-merciful')).getByText(String(count));
        expect(StyleSheet.flatten(digits.props.style).fontFamily).toBe(TYPE_ROLES.count.fontFamily);
        fireEvent(screen.getByTestId('lane-seal-press-merciful'), 'longPress');
        expect(StyleSheet.flatten(screen.getByTestId('lane-seal-words').props.style).fontFamily).toBe(TYPE_ROLES.count.fontFamily);
    });

    it('in the slate look writes a zero in the quiet ink, dimmer than a count, on the ground', () => {
        forceSlate('slate-on-paper');
        const { ground, inks } = THEMES['slate-on-paper'];
        const ink = (count: number) => {
            mount(<LaneSeal laneId="merciful" size={36} count={count} />);
            const plate = screen.getByTestId('lane-count-merciful');
            const colour = StyleSheet.flatten(within(plate).getByText(String(count)).props.style).color;
            expect(StyleSheet.flatten(plate.props.style).backgroundColor).toBe(ground.other);
            screen.unmount();
            return colour;
        };
        expect(ink(0)).toBe(inks.ground.quiet);
        expect(ink(2)).toBe(inks.ground.words);
        forceSlate(null);
    });

    it('has no number unless one is given', () => {
        mount(<LaneSeal laneId="merciful" size={36} />);
        expect(screen.queryByTestId(/^lane-count-/)).toBeNull();
    });

    it.each([null, undefined, 'invented-lane'])('draws nothing for %s', (laneId) => {
        mount(<LaneSeal laneId={laneId} size={36} count={2} />);
        expect(seals()).toHaveLength(0);
        expect(screen.queryByTestId(/^lane-count-/)).toBeNull();
    });

    it('draws the sign the satchel draws for that lane', () => {
        mount(<LaneSeal laneId="defender" size={36} />);
        const sealed = screen.UNSAFE_getByType(AxmIcon).props.name;
        screen.unmount();
        const item = { id: 'i', name: 'I', sub: 'Relic', category: 'equipment', quantity: 1, set: { laneId: 'defender', name: 'Defender' } } as unknown as InventoryItemRow;
        mount(<ItemCell item={item} size={60} onTap={() => undefined} />);
        const cell = within(screen.getByTestId('item-sign-i'));
        expect(cell.UNSAFE_getByType(AxmIcon).props.name).toBe(sealed);
    });
});

describe('cardLane', () => {
    it.each(ONE_OF_EACH)('%s: finds the lane of %s, upgraded or not', (laneId, cardId) => {
        expect(cardLane(cardId)?.id).toBe(laneId);
        const up = nextUpgradeId(cardId);
        expect(up).toBeTruthy();
        expect(cardLane(up!)?.id).toBe(laneId);
    });

    it('is null for a Barnacle', () => {
        expect(cardLane(BARNACLE_ID)).toBeNull();
    });
});

describe('an offer', () => {
    const OFFERS = ONE_OF_EACH.slice(0, 3);
    const draft = (ground: boolean) =>
        mount(<CombatRewardsOverlay ground={ground} offers={rewardCardVMs(OFFERS.map(([, cardId]) => cardId))} deck={[]} onPick={() => undefined} />);

    it.each([[true], [false]])('wears its lane\'s seal on every tile, on the victory ground: %s', (ground) => {
        draft(ground);
        expect(seals()).toHaveLength(OFFERS.length);
        for (const [laneId, cardId] of OFFERS) {
            const tile = screen.getByTestId(`combat-reward-${cardId}`);
            expect(within(tile).getByTestId(`lane-seal-${laneId}`)).toBeTruthy();
            expect(tile.props.accessibilityLabel).toContain(`, ${cardLane(cardId)!.name}, `);
            const sign = within(within(tile).getByTestId(`lane-seal-${laneId}`)).UNSAFE_getByType(AxmIcon);
            expect(sign.props.size).toBeGreaterThanOrEqual(SIGN_SIZE);
        }
    });

    it('a tap on the seal is a tap on the card, and a hold picks nothing', () => {
        draft(true);
        const [laneId, cardId] = OFFERS[1]!;
        const seal = screen.getByTestId(`lane-seal-press-${laneId}`);
        const picked = () => screen.getByTestId(`combat-reward-${cardId}`).props.accessibilityState.selected;
        fireEvent(seal, 'longPress');
        fireEvent(seal, 'pressOut');
        expect(picked()).toBe(false);
        fireEvent.press(seal);
        expect(picked()).toBe(true);
    });
});

describe('a card elsewhere', () => {
    it('the deck: the opened card wears its seal and the row says the lane, a Barnacle neither', () => {
        const store = createAppStore({ adapter: createMemoryAdapter() });
        const [laneId, cardId] = ONE_OF_EACH.find(([id]) => id === 'merciful')!;
        store.setState({ player: { ...store.getState().player, knownCards: [cardId, BARNACLE_ID], combatRewardCards: [] } } as never);
        mount(<DeckLedger vm={selectDeckViewModel(store.getState())} />, store);
        expect(screen.getByTestId(`deck-card-${cardId}`).props.accessibilityLabel).toContain(`, ${cardLane(cardId)!.name}, `);
        fireEvent.press(screen.getByTestId(`deck-card-${cardId}`));
        expect(within(screen.getByTestId('deck-detail-face')).getByTestId(`lane-seal-${laneId}`)).toBeTruthy();
        fireEvent.press(screen.getByTestId(`deck-card-${BARNACLE_ID}`));
        expect(screen.getByTestId(`deck-detail-${BARNACLE_ID}`)).toBeTruthy();
        expect(seals()).toHaveLength(0);
    });

    it('the shop: the chosen card wears its seal', () => {
        const store = createAppStore({ adapter: createMemoryAdapter() });
        const cardIds = ONE_OF_EACH.map(([, id]) => id);
        store.setState({
            event: {
                ...EMPTY_EVENT_SLICE,
                pending: { state: undefined, event: { kind: 'village', villageName: 'A village', merchants: [], cardShop: { cardIds, price: 6 } } },
            },
        } as never);
        mount(<VillageShopScreen />, store);
        const [laneId, cardId] = ONE_OF_EACH[0]!;
        const seal = within(screen.getByTestId(`village-card-${cardId}`)).getByTestId(`lane-seal-${laneId}`);
        expect(StyleSheet.flatten(seal.props.style).bottom).toBe(SEAL_OVER_LEDGER);
        fireEvent.press(screen.getByTestId('village-shop-peek-next'));
        const [nextLane, nextCard] = ONE_OF_EACH[1]!;
        expect(within(screen.getByTestId(`village-card-${nextCard}`)).getByTestId(`lane-seal-${nextLane}`)).toBeTruthy();
    });

    it('a cache: the card taken wears its seal, and its number is the deck before the take', () => {
        const store = createAppStore({ adapter: createMemoryAdapter() });
        store.setState({ player: { ...store.getState().player, knownCards: [...LANE_STEP_DECK], combatRewardCards: [] } } as never);
        createAppActions(store).beginLootCacheChoice({ tier: 'modest', currency: 6, seed: 626262, description: 'A niche.' });
        mount(<CacheScreen />, store);
        fireEvent.press(screen.getByTestId('cache-choice-offer-card'));
        const taken = store.getState().cache!.session!.outcome!.rewardCardId!;
        const lane = cardLane(taken)!;
        const card = within(screen.getByTestId('cache-outcome-card'));
        expect(StyleSheet.flatten(card.getByTestId(`lane-seal-${lane.id}`).props.style).bottom).toBe(SEAL_OVER_LEDGER);
        // The take has already put the card in the deck; the number leaves it out.
        expect(store.getState().player.combatRewardCards).toEqual([taken]);
        expect(card.getByTestId(`lane-count-${lane.id}`)).toHaveTextContent(String(laneStep(taken)));
        expect(card.getByTestId(`lane-seal-press-${lane.id}`).props.accessibilityLabel).toBe(`${laneStep(taken)} ${lane.name} in your deck`);
    });

    it('a fight: no card in the hand wears one', () => {
        const cards = ONE_OF_EACH.map(([, id]) => id);
        const { store, combat } = startRealFight(REAL_FIGHT_FIXTURE, { player: { knownCards: cards }, seed: 16 });
        const vm = buildCombatViewModel(rollEncounterDice(combat).state);
        expect(vm.hand.some((card) => cardLane(card.cardId) !== null)).toBe(true);
        const drag = { begin: () => undefined, end: () => undefined, active: null, x: { value: 0 }, y: { value: 0 } } as unknown as DragController;
        const idle = {
            onApply: jest.fn(), onStage: jest.fn(), onUnstage: jest.fn(), onDiscard: jest.fn(),
            onSignature: jest.fn(), onEndPhase: jest.fn(), onInspect: jest.fn(),
        };
        mount(<CombatBoard vm={vm} drag={drag} stagedUids={[]} {...idle} />, store);
        expect(screen.getAllByText(getCardById(vm.hand[0]!.cardId)!.name).length).toBeGreaterThan(0);
        expect(seals()).toHaveLength(0);
    });
});
