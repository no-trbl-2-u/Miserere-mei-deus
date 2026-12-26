/**
 * Hermetic screen test: the smith's iron on the Anvil screen, and the two
 * armor keepers' lines on the Shop's.
 *
 * Drives the real screens on a real store: offer, pick the weapon to hand
 * over, confirm, the bill, pay; then each refusal and both ways out.
 */

import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, within } from '@testing-library/react-native';
import React from 'react';

import {
    GREY_WEAPON_ID,
    IRON_ARMOR_NODES,
    IRON_PRICE,
    IRON_WEAPON_NODES,
    cloneEquipmentPiece,
    createMapState,
    createNewGameState,
    getEquipmentPieceById,
    getMapDefinition,
    villageEquipmentShopFor,
    type Character,
} from '@mechanics';

import BlacksmithScreen from '@/app/blacksmith/index';
import VillageShopScreen from '@/app/village/shop';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { beginBlacksmithAction, settleBlacksmithAction } from '@/state/blacksmith/store-actions';
import { BLACKSMITH_IRON_LINES } from '@/state/presenters/blacksmith.copy';
import { VILLAGE_IRON_ARMOR_LINES, villageKeeperLines } from '@/state/presenters/village.copy';
import { createAppStore, EMPTY_EVENT_SLICE, type AppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ replace: jest.fn(), push: jest.fn(), back: jest.fn(), canGoBack: () => true }),
}));

const HOOK = 'weapon-boat-breakers-hook';

type Region = Parameters<typeof getMapDefinition> extends [infer C, infer M] ? [C, M] : never;

const REFUSALS: [string, string | null, string[], number, RegExp][] = [
    ['a short purse', GREY_WEAPON_ID, [], 39, /can't cover the 40/],
    ['nothing to hand over', null, [], 50, /no weapon to hand over/],
    ['the piece already carried', HOOK, [], 50, /already carry this piece/],
];

const OTHER_SMITHS: [string, Region][] = [
    ['cw-18', ['coastal-continent', 'charcoal-wood']],
    ['bc-12', ['northern-continent', 'beacon-crags']],
    ['ld-14', ['northern-continent', 'lantern-deep']],
];

const playerOf = (store: AppStore) => (store.getState() as unknown as { player: Character }).player;
const piece = (id: string) => getEquipmentPieceById(id)!;

/** The player's loadout and satchel, set outright. */
function arm(store: AppStore, worn: string | null, satchel: readonly string[], currency: number): void {
    const player = playerOf(store);
    store.setState({
        player: {
            ...player,
            currency,
            equipment: { ...player.equipment, weapon: worn ? cloneEquipmentPiece(piece(worn)) : null },
            inventory: satchel.map(id => cloneEquipmentPiece(piece(id))),
        },
    } as never);
}

/** A store seated on a smith's village node, the visit open, its screen mounted and the IRON tab up where there is one. */
function anvilAt(
    node: string,
    worn: string | null,
    satchel: readonly string[],
    currency: number,
    [continent, map]: Region = ['coastal-continent', 'breakwater'],
) {
    const store = createAppStore({ adapter: createMemoryAdapter() });
    const base = store.getState() as unknown as { world: object };
    store.setState({
        world: {
            ...base.world,
            currentMap: { ...createMapState(getMapDefinition(continent, map)), currentNode: node },
        },
    } as never);
    arm(store, worn, satchel, currency);
    expect(beginBlacksmithAction(store, { seed: 7 })).toBe(true);
    const r = render(
        <GameStoreProvider store={store}>
            <BlacksmithScreen />
        </GameStoreProvider>,
    );
    const ironTab = r.queryByTestId('blacksmith-tab-iron');
    if (ironTab) fireEvent.press(ironTab);
    return { store, r };
}

/** The purse prints a number beside a coin; the unit is read aloud. */
function expectPurse(r: ReturnType<typeof anvilAt>['r'], shillings: number): void {
    expect(within(r.getByLabelText(`${shillings} shillings`)).getByTestId('blacksmith-budget'))
        .toHaveTextContent(`${shillings}`);
}

/** What the iron's line on the opened bill says and costs. */
function expectIronOnTheBill(r: ReturnType<typeof anvilAt>['r'], givenId: string): void {
    fireEvent.press(r.getByTestId('blacksmith-bill-toggle'));
    const line = within(r.getByTestId('blacksmith-bill-line-iron'));
    expect(line.getByText(`${piece(HOOK).name} for your ${piece(givenId).name}`)).toBeTruthy();
    expect(r.getByTestId('blacksmith-bill-cost-iron')).toHaveTextContent('40');
}

const weaponIds = (p: Character) => p.inventory.map(i => i.id).filter(id => id.startsWith('weapon-'));

describe('the Anvil: the smith\'s own iron', () => {
    it('walks offer, pick, confirm and bill for the worn Opening Blade, and pays for it', () => {
        const { store, r } = anvilAt('bw-t4', GREY_WEAPON_ID, [], 50);
        const hook = piece(HOOK);
        const blade = piece(GREY_WEAPON_ID);
        expect(IRON_WEAPON_NODES['bw-t4']).toBe(HOOK);
        expect(r.getByTestId('blacksmith-iron-price')).toHaveTextContent(`${IRON_PRICE} SHILLINGS AND A WEAPON`);
        expect(r.getByTestId('blacksmith-iron-text')).toHaveTextContent(hook.description);

        fireEvent.press(r.getByTestId('blacksmith-iron-offer'));
        expect(r.getByTestId('blacksmith-iron-line')).toHaveTextContent(BLACKSMITH_IRON_LINES['bw-t4']!);
        fireEvent.press(r.getByTestId(`blacksmith-iron-weapon-${GREY_WEAPON_ID}-worn`));

        const confirm = r.getByTestId('blacksmith-iron-confirm-line');
        expect(confirm).toHaveTextContent(
            `Your ${blade.name} and ${IRON_PRICE} shillings for the ${hook.name}. He keeps your ${blade.name}.`,
        );
        expect(r.getByTestId('blacksmith-iron-landing')).toHaveTextContent(`You will wear the ${hook.name}.`);
        fireEvent.press(r.getByTestId('blacksmith-iron-yes'));

        expectIronOnTheBill(r, GREY_WEAPON_ID);
        expectPurse(r, 10);
        // Nothing moves until the bill is paid.
        expect(playerOf(store).equipment.weapon?.id).toBe(GREY_WEAPON_ID);
        expect(playerOf(store).currency).toBe(50);
        expect(r.getByTestId('blacksmith-iron-reason')).toHaveTextContent('one iron a visit');

        expect(r.getByTestId('blacksmith-settle')).toHaveTextContent('PAY 40 AND GO');
        fireEvent.press(r.getByTestId('blacksmith-settle'));

        const after = playerOf(store);
        expect(after.equipment.weapon?.id).toBe(HOOK);
        expect(weaponIds(after)).not.toContain(GREY_WEAPON_ID);
        expect(after.currency).toBe(10);
        expect(store.getState().blacksmith.session).toBeNull();
    });

    it('hands over a satchel weapon: the iron goes to the satchel, and the confirm says so', () => {
        const { store, r } = anvilAt('bw-t4', GREY_WEAPON_ID, ['weapon-colliers-rake'], 40);
        fireEvent.press(r.getByTestId('blacksmith-iron-offer'));
        fireEvent.press(r.getByTestId('blacksmith-iron-weapon-weapon-colliers-rake-satchel'));
        expect(r.getByTestId('blacksmith-iron-landing')).toHaveTextContent(/goes into your satchel/);
        fireEvent.press(r.getByTestId('blacksmith-iron-yes'));
        expectIronOnTheBill(r, 'weapon-colliers-rake');
        act(() => {
            expect(settleBlacksmithAction(store).ironPieceId).toBe(HOOK);
        });
        const after = playerOf(store);
        expect(after.equipment.weapon?.id).toBe(GREY_WEAPON_ID);
        expect(weaponIds(after)).toEqual([HOOK]);
        expect(after.currency).toBe(0);
    });

    it('an iron-only visit has the trade on its bill and a price on its button, never LEAVE', () => {
        const { r } = anvilAt('bw-t4', GREY_WEAPON_ID, [], IRON_PRICE);
        fireEvent.press(r.getByTestId('blacksmith-iron-offer'));
        fireEvent.press(r.getByTestId(`blacksmith-iron-weapon-${GREY_WEAPON_ID}-worn`));
        fireEvent.press(r.getByTestId('blacksmith-iron-yes'));
        expectIronOnTheBill(r, GREY_WEAPON_ID);
        expect(r.getByText('PAY 40 AND GO')).toBeTruthy();
        expect(r.queryByText('LEAVE')).toBeNull();
    });

    it('trades with exactly 40 shillings and refuses with 39', () => {
        expect(IRON_PRICE).toBe(40);
        const exact = anvilAt('bw-t4', GREY_WEAPON_ID, [], 40);
        fireEvent.press(exact.r.getByTestId('blacksmith-iron-offer'));
        fireEvent.press(exact.r.getByTestId(`blacksmith-iron-weapon-${GREY_WEAPON_ID}-worn`));
        fireEvent.press(exact.r.getByTestId('blacksmith-iron-yes'));
        fireEvent.press(exact.r.getByTestId('blacksmith-settle'));
        expect(playerOf(exact.store).equipment.weapon?.id).toBe(HOOK);
        expect(playerOf(exact.store).currency).toBe(0);
        exact.r.unmount();

        const short = anvilAt('bw-t4', GREY_WEAPON_ID, [], 39);
        fireEvent.press(short.r.getByTestId('blacksmith-iron-offer'));
        expect(short.r.queryByTestId('blacksmith-iron-pick')).toBeNull();
        expect(short.r.getByTestId('blacksmith-iron-reason')).toHaveTextContent(/can't cover the 40/);
        expect(playerOf(short.store).currency).toBe(39);
    });

    it('charges a die service and the iron together', () => {
        const { store, r } = anvilAt('bw-t4', GREY_WEAPON_ID, [], 45);
        fireEvent.press(r.getByTestId('blacksmith-iron-offer'));
        fireEvent.press(r.getByTestId(`blacksmith-iron-weapon-${GREY_WEAPON_ID}-worn`));
        fireEvent.press(r.getByTestId('blacksmith-iron-yes'));
        fireEvent.press(r.getByTestId('blacksmith-tab-dice'));
        fireEvent.press(r.getByTestId('blacksmith-die-heart-face-3'));
        expect(r.getByTestId('blacksmith-settle')).toHaveTextContent('PAY 43 AND GO');
        fireEvent.press(r.getByTestId('blacksmith-settle'));
        expect(playerOf(store).currency).toBe(2);
        expect(playerOf(store).equipment.weapon?.id).toBe(HOOK);
    });

    it('backing out of the pick or the confirm costs nothing', () => {
        const { store, r } = anvilAt('bw-t4', GREY_WEAPON_ID, [], 50);
        fireEvent.press(r.getByTestId('blacksmith-iron-offer'));
        fireEvent.press(r.getByTestId('blacksmith-iron-back'));
        fireEvent.press(r.getByTestId('blacksmith-iron-offer'));
        fireEvent.press(r.getByTestId(`blacksmith-iron-weapon-${GREY_WEAPON_ID}-worn`));
        fireEvent.press(r.getByTestId('blacksmith-iron-back'));
        expectPurse(r, 50);
        expect(r.getByTestId('blacksmith-settle')).toHaveTextContent('LEAVE');
        fireEvent.press(r.getByTestId('blacksmith-settle'));
        expect(playerOf(store).equipment.weapon?.id).toBe(GREY_WEAPON_ID);
        expect(playerOf(store).currency).toBe(50);
    });

    it.each(REFUSALS)('refuses %s plainly', (_label, worn, satchel, currency, reason) => {
        const { r } = anvilAt('bw-t4', worn, satchel, currency);
        expect(r.getByTestId('blacksmith-iron-offer').props.accessibilityState).toMatchObject({ disabled: true });
        expect(r.getByTestId('blacksmith-iron-reason')).toHaveTextContent(reason);
    });

    it.each(OTHER_SMITHS)('offers the region\'s piece and its smith\'s line at %s', (node, region) => {
        const { r } = anvilAt(node, GREY_WEAPON_ID, [], 40, region);
        expect(r.getByTestId('blacksmith-iron-offer')).toHaveTextContent(
            new RegExp(piece(IRON_WEAPON_NODES[node]!).name),
        );
        fireEvent.press(r.getByTestId('blacksmith-iron-offer'));
        expect(r.getByTestId('blacksmith-iron-line')).toHaveTextContent(BLACKSMITH_IRON_LINES[node]!);
    });

    it('offers no iron at the walled manor', () => {
        const { r } = anvilAt('bw-m5', GREY_WEAPON_ID, [], 50);
        expect(r.queryByTestId('blacksmith-tab-iron')).toBeNull();
        expect(r.queryByTestId('blacksmith-iron')).toBeNull();
        // The other tabs hold none either.
        fireEvent.press(r.getByTestId('blacksmith-tab-card'));
        expect(r.queryByTestId('blacksmith-iron')).toBeNull();
    });

    it('has a line for every smith and armor keeper who sells', () => {
        expect(Object.keys(BLACKSMITH_IRON_LINES).sort()).toEqual(Object.keys(IRON_WEAPON_NODES).sort());
        expect(Object.keys(VILLAGE_IRON_ARMOR_LINES).sort()).toEqual(Object.keys(IRON_ARMOR_NODES).sort());
    });
});

describe.each(Object.entries(IRON_ARMOR_NODES))('the Shop at %s: the armor only she sells', (node, armorId) => {
    it('gives her line over that armor and her own over everything else', () => {
        const base = createNewGameState({ characterId: 'the-chosen' });
        const player = { ...base.player, currency: 100 };
        const store = createAppStore({ adapter: createMemoryAdapter() });
        const equipmentShop = villageEquipmentShopFor({ ...base, player }, node);
        store.setState({
            player,
            world: { ...base.world, currentMap: { ...base.world.currentMap, currentNode: node } },
            event: {
                ...EMPTY_EVENT_SLICE,
                pending: {
                    state: undefined as never,
                    event: { kind: 'village', villageName: 'A village', merchants: [], equipmentShop } as never,
                },
            },
        } as never);
        const r = render(
            <GameStoreProvider store={store}>
                <VillageShopScreen />
            </GameStoreProvider>,
        );
        expect(r.getByText(villageKeeperLines(node).shopkeeper)).toBeTruthy();
        expect(equipmentShop.pieceIds).toHaveLength(3);
        for (let i = 1; i < equipmentShop.pieceIds.length; i += 1) {
            fireEvent.press(r.getByTestId('village-gear-peek-next'));
        }
        expect(equipmentShop.pieceIds[2]).toBe(armorId);
        expect(r.getByTestId('village-gear-counter')).toHaveTextContent('3 of 3');
        expect(r.getByTestId(`village-equipment-${armorId}-panel`)).toHaveTextContent(new RegExp(piece(armorId).name));
        expect(r.getByTestId(`village-equipment-${armorId}-price`)).toHaveTextContent('40 SHILLINGS');
        expect(r.getByText(VILLAGE_IRON_ARMOR_LINES[node]!)).toBeTruthy();
        expect(r.queryByText(villageKeeperLines(node).shopkeeper)).toBeNull();
    });
});
