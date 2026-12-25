/**
 * The lane sets on screen: the item detail's set lines, the dock's leading set
 * and the draft's lane line, each string pinned.
 */

import React from 'react';
import { render, screen } from '@testing-library/react-native';
import {
    GREY_LANE,
    GREY_WEAPON_ID,
    createCharacter,
    getEquipmentPieceById,
    getRelicById,
    laneRewardPool,
    type CardLane,
    type Character,
    type Equipment,
} from '@mechanics';

import { CombatRewardsOverlay } from '@/components/combat/encounter/CombatRewardsOverlay';
import { EquipmentDetailModal } from '@/components/inventory/EquipmentDetailModal';
import { EquipmentDock } from '@/components/inventory/EquipmentDock';
import { rewardCardVMs } from '@/state/presenters/combat-encounter.engine';
import { selectEquipmentDetailViewModel } from '@/state/presenters/equipment-detail.engine';
import { selectInventoryViewModel } from '@/state/presenters/inventory.engine';
import {
    dockSet,
    itemSetLines,
    ownedSets,
    pieceSet,
    rewardLaneLine,
    wornSets,
} from '@/state/presenters/lane-set.engine';
import { rollCombatRewardAction } from '@/state/combat/store-actions';
import { createAppStore } from '@/state/store';
import { HUE } from '@/theme/axm';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';

jest.mock('@/components/art/PlayerPortraitImage', () => ({ PlayerPortraitImage: () => null }));

const CIRCLET = getRelicById('relic-crimson-circlet')!;
const RUBY = getRelicById('relic-ruby-signet')!;
const SIGNET = getRelicById('relic-bleeding-signet')!;
const RING = getRelicById('relic-disarming-plea')!;
const BLADE = getEquipmentPieceById('weapon-siphoning-blade')!;
const MAIL = getEquipmentPieceById('armor-bloodward-mail')!;
const GREY_BLADE = getEquipmentPieceById(GREY_WEAPON_ID)!;

function storeWith(worn: readonly Equipment[], carried: readonly Equipment[] = []) {
    const store = createAppStore({ adapter: createMemoryAdapter() });
    const base = store.getState().player;
    const player = createCharacter({
        id: base.id,
        name: base.name,
        level: base.level,
        baseStats: base.baseStats,
        inventory: [...worn, ...carried],
        equipment: [...worn],
    });
    store.setState({ player: { ...base, ...player } });
    return store;
}

const playerWith = (worn: readonly Equipment[], carried: readonly Equipment[] = []): Character =>
    storeWith(worn, carried).getState().player;

const NEXT_3 = 'At 3: two of the three card rewards are Blood Price.';
const NEXT_5 = 'At 5: all three card rewards are Blood Price.';

describe('item detail set lines', () => {
    it.each([
        ['one relic', [CIRCLET], 'Set: Blood Price, 1 of 5 worn', NEXT_3],
        ['relic and weapon', [CIRCLET, BLADE], 'Set: Blood Price, 2 of 5 worn', NEXT_3],
        ['relic, weapon, armor', [CIRCLET, BLADE, MAIL], 'Set: Blood Price, 3 of 5 worn', NEXT_5],
        ['two relics, weapon, armor', [CIRCLET, RUBY, BLADE, MAIL], 'Set: Blood Price, 4 of 5 worn', NEXT_5],
        ['all five', [CIRCLET, RUBY, SIGNET, BLADE, MAIL], 'Set: Blood Price, 5 of 5 worn', 'Set complete.'],
    ])('%s', (_name, worn, line, next) => {
        expect(itemSetLines(playerWith(worn), worn[0])).toEqual({ line, next });
    });

    it.each([BLADE, MAIL])('$name with no relic of its lane says to wear one', (piece) => {
        expect(itemSetLines(playerWith([piece]), piece)).toEqual({
            line: 'Set: Blood Price. Wear a Blood Price relic to count it.',
            next: null,
        });
    });

    it('a piece in no set has no lines', () => {
        expect(itemSetLines(playerWith([GREY_BLADE]), GREY_BLADE)).toBeNull();
    });

    it('the detail card draws both lines', () => {
        const store = storeWith([CIRCLET, BLADE, MAIL]);
        const vm = selectEquipmentDetailViewModel(store.getState(), MAIL.id)!;
        render(<EquipmentDetailModal vm={vm} onClose={() => {}} />);
        expect(screen.getByTestId('equip-detail-set-line')).toHaveTextContent('Set: Blood Price, 3 of 5 worn');
        expect(screen.getByTestId('equip-detail-set-next')).toHaveTextContent(NEXT_5);
    });
});

describe('every worn set', () => {
    it('lists each counted set, most pieces first, with its count and glass', () => {
        expect(wornSets(playerWith([RING, CIRCLET, BLADE, MAIL]))).toEqual([
            { laneId: 'blood-price', name: 'Blood Price', worn: 3, total: 5, glass: HUE.glassRed },
            { laneId: 'merciful', name: 'Merciful', worn: 1, total: 5, glass: HUE.glassUltramarine },
        ]);
    });

    it('a tie goes in registry order, not the order worn', () => {
        expect(wornSets(playerWith([RING, CIRCLET])).map(set => set.laneId)).toEqual(['blood-price', 'merciful']);
    });

    it('a set with no relic worn is not named', () => {
        expect(wornSets(playerWith([RING, BLADE, MAIL])).map(set => set.laneId)).toEqual(['merciful']);
        expect(wornSets(playerWith([BLADE, MAIL]))).toEqual([]);
    });
});

/** Twelve invented sets of three relics, one weapon and one armor, after the grey office. */
const INVENTED: CardLane[] = Array.from({ length: 12 }, (_, i) => ({
    id: `set-${i}`, name: `Set ${i}`, cardIds: [], testDeck: [],
}));
const INVENTED_LANES: CardLane[] = [GREY_LANE, ...INVENTED];
const INVENTED_RELICS: Equipment[] = INVENTED.flatMap(lane =>
    [0, 1, 2].map(n => ({ ...CIRCLET, id: `${lane.id}-relic-${n}`, laneId: lane.id })));

function wearing(relicIds: readonly (string | null)[]): Character {
    const base = playerWith([]);
    const relics = relicIds.map(id => INVENTED_RELICS.find(relic => relic.id === id) ?? null);
    return { ...base, inventory: [], equipment: { ...base.equipment, relics } };
}

const invented = (relicIds: readonly (string | null)[]) =>
    wornSets(wearing(relicIds), INVENTED_LANES, INVENTED_RELICS, {});

describe('glass colours', () => {
    it('no two counted sets share a colour, however three relics are worn from twelve sets', () => {
        const shared: string[] = [];
        for (let a = 0; a < 12; a++) {
            for (let b = 0; b < 12; b++) {
                for (let c = 0; c < 12; c++) {
                    const sets = invented([`set-${a}-relic-0`, `set-${b}-relic-1`, `set-${c}-relic-2`]);
                    const colours = new Set(sets.map(set => set.glass));
                    if (colours.size !== sets.length || sets.length !== new Set([a, b, c]).size) {
                        shared.push(`${a},${b},${c}`);
                    }
                }
            }
        }
        expect(shared).toEqual([]);
    });

    it('home colours go by place in the registry, then round again', () => {
        const homes = INVENTED.map(lane => invented([`${lane.id}-relic-0`])[0].glass);
        const six = [HUE.glassRed, HUE.glassOchre, HUE.glassJade, HUE.glassUltramarine, HUE.glassViolet, HUE.glassRose];
        expect(homes).toEqual([...six, ...six]);
    });

    it.each([
        ['set-0 left of set-6', ['set-0-relic-0', 'set-6-relic-0'], HUE.glassRed, HUE.glassOchre],
        ['set-6 left of set-0', ['set-6-relic-0', 'set-0-relic-0'], HUE.glassOchre, HUE.glassRed],
    ])('on a shared home, the relic further right moves on: %s', (_name, ids, zero, six) => {
        const glass = new Map(invented(ids).map(set => [set.laneId, set.glass]));
        expect(glass.get('set-0')).toBe(zero);
        expect(glass.get('set-6')).toBe(six);
    });

    it('a set that moves on steps over a colour another set holds at home', () => {
        const glass = new Map(invented(['set-1-relic-0', 'set-0-relic-0', 'set-6-relic-0']).map(set => [set.laneId, set.glass]));
        expect([...glass.entries()].sort()).toEqual([
            ['set-0', HUE.glassRed], ['set-1', HUE.glassOchre], ['set-6', HUE.glassJade],
        ]);
    });

    it('ivory text reads at 5.8:1 or better on all nine', () => {
        const luminance = (hex: string) => [1, 3, 5]
            .map(at => parseInt(hex.slice(at, at + 2), 16) / 255)
            .map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
            .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
        const glasses = Object.entries(HUE).filter(([key]) => key.startsWith('glass'));
        expect(glasses).toHaveLength(9);
        for (const [, hex] of glasses) {
            expect((luminance(HUE.markIvory) + 0.05) / (luminance(hex) + 0.05)).toBeGreaterThanOrEqual(5.8);
        }
    });
});

describe('the set a piece is in', () => {
    it('names a relic, weapon or armor by its set and the rest by null', () => {
        expect([CIRCLET, BLADE, MAIL, GREY_BLADE].map(piece => pieceSet(piece)))
            .toEqual(['blood-price', 'blood-price', 'blood-price', null]);
    });

    it('owned sets cover worn and carried pieces, in registry order', () => {
        expect(ownedSets(playerWith([RING], [BLADE, GREY_BLADE]))).toEqual([
            { laneId: 'blood-price', name: 'Blood Price' },
            { laneId: 'merciful', name: 'Merciful' },
        ]);
        expect(ownedSets(playerWith([GREY_BLADE]))).toEqual([]);
    });
});

describe('the dock set', () => {
    it('nothing counts without a relic of the lane', () => {
        expect(dockSet(playerWith([BLADE, MAIL]))).toBeNull();
    });

    it('the lane with the most pieces leads', () => {
        expect(dockSet(playerWith([RING, CIRCLET, BLADE, MAIL]))).toEqual({
            laneName: 'Blood Price',
            filled: 3,
            total: 5,
            a11yLabel: 'Set: Blood Price, 3 of 5 worn',
        });
    });

    it('the dock draws the name and five pips', () => {
        const vm = selectInventoryViewModel(storeWith([CIRCLET, BLADE, MAIL]).getState()).equipmentDock;
        render(<EquipmentDock vm={vm} selectedRow={null} onSelectRow={() => {}} />);
        expect(screen.getByTestId('equipment-dock-set-name')).toHaveTextContent('Blood Price');
        expect(screen.getAllByTestId('equipment-dock-pip-filled')).toHaveLength(3);
        expect(screen.getAllByTestId('equipment-dock-pip-empty')).toHaveLength(2);
    });

    it('the dock draws no set line when nothing counts', () => {
        const vm = selectInventoryViewModel(storeWith([BLADE]).getState()).equipmentDock;
        render(<EquipmentDock vm={vm} selectedRow={null} onSelectRow={() => {}} />);
        expect(screen.queryByTestId('equipment-dock-set')).toBeNull();
    });
});

describe('the draft lane line', () => {
    const blood = laneRewardPool(['blood-price']);

    it('names the set count and the cards it fills', () => {
        const offers = blood.slice(0, 3);
        expect(rewardLaneLine(playerWith([CIRCLET]), offers)).toBe('Blood Price set, 1 of 5: one card from Blood Price.');
        expect(rewardLaneLine(playerWith([CIRCLET, BLADE, MAIL]), offers)).toBe('Blood Price set, 3 of 5: two cards from Blood Price.');
        expect(rewardLaneLine(playerWith([CIRCLET, RUBY, SIGNET, BLADE, MAIL]), offers))
            .toBe('Blood Price set, 5 of 5: three cards from Blood Price.');
    });

    it('on a tie, names the lane whose cards lead the offers', () => {
        const merciful = laneRewardPool(['merciful']);
        const player = playerWith([CIRCLET, RING]);
        expect(rewardLaneLine(player, [merciful[0], blood[0], blood[1]])).toBe('Merciful set, 1 of 5: one card from Merciful.');
        expect(rewardLaneLine(player, [blood[0], merciful[0], merciful[1]])).toBe('Blood Price set, 1 of 5: one card from Blood Price.');
    });

    it('is null with no set, and under the dev reward-lane override', () => {
        const offers = blood.slice(0, 3);
        expect(rewardLaneLine(playerWith([BLADE]), offers)).toBeNull();
        expect(rewardLaneLine({ ...playerWith([CIRCLET]), devRewardLaneIds: ['merciful'] }, offers)).toBeNull();
    });

    it('a normal fight draft stores the line; an elite draft has none', () => {
        const normal = storeWith([CIRCLET, BLADE, MAIL]);
        rollCombatRewardAction(normal);
        expect(normal.getState().combatReward.laneLine).toBe('Blood Price set, 3 of 5: two cards from Blood Price.');

        const elite = storeWith([CIRCLET, BLADE, MAIL]);
        rollCombatRewardAction(elite, { difficulty: 'elite' });
        expect(elite.getState().combatReward.laneLine ?? null).toBeNull();
    });

    it('the draft prints the line under its title', () => {
        render(<CombatRewardsOverlay offers={rewardCardVMs(blood.slice(0, 3))} onPick={() => {}} laneLine="Blood Price set, 3 of 5: two cards from Blood Price." />);
        expect(screen.getByTestId('combat-reward-lane-line')).toHaveTextContent('Blood Price set, 3 of 5: two cards from Blood Price.');
    });
});
