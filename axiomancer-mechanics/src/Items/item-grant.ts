import { deepClone } from '../Utils';
import { equipItem, unequipItem, relicPositions, isRelicPosition } from '../Character/equipment.reducer';
import { addItem, addItemStacking } from './item.reducer';
import { isEquipment, SLOT_CAPACITY } from './types';
import type { Character } from '../Character/types';
import type { Equipment, Item } from './types';

export interface GrantItemOptions {
    equip?: boolean;
    position?: number;
    replaceIndex?: number;
    stack?: boolean;
}

export type GrantOutcome =
    | 'inventory'
    | 'equipped'
    | 'swapped';

export interface ItemGrantResult {
    character: Character;
    granted: Item;
    displaced: Equipment | null;
    equipped: boolean;
    outcome: GrantOutcome;
}

export function qualifiesForItemRewardScreen(item: Item): boolean {
    if (!isEquipment(item)) return false;
    if (item.grantsSignature !== undefined) return true;
    if (item.effect !== undefined) return true;
    return (item.statModifiers?.length ?? 0) > 0;
}

export function partitionGrantsForReward(
    items: readonly Item[],
): { reward: Item[]; inline: Item[] } {
    const reward: Item[] = [];
    const inline: Item[] = [];
    for (const item of items) {
        (qualifiesForItemRewardScreen(item) ? reward : inline).push(item);
    }
    return { reward, inline };
}

export function displacedBy(
    character: Character,
    item: Equipment,
    opts?: { position?: number; replaceIndex?: number },
): { item: Equipment | null; index: number | null } {
    const loadout = character.equipment;
    if (item.slot === 'weapon') return { item: loadout.weapon, index: null };
    if (item.slot === 'armor') return { item: loadout.armor, index: null };

    const acc = relicPositions(loadout);
    const requested = opts?.position ?? opts?.replaceIndex;
    if (isRelicPosition(requested)) return { item: acc[requested], index: requested };
    if (acc.includes(null)) return { item: null, index: null };
    const last = SLOT_CAPACITY.relic - 1;
    return { item: acc[last], index: last };
}

function hasItemId(inventory: readonly Item[], id: string): boolean {
    return inventory.some(i => i.id === id);
}

function wearsId(character: Character, id: string): boolean {
    const { weapon, armor, relics } = character.equipment;
    if (weapon?.id === id) return true;
    if (armor?.id === id) return true;
    return relics.some(a => a?.id === id);
}

export function grantItem(
    character: Character,
    item: Item,
    options: GrantItemOptions = {},
): ItemGrantResult {
    const { equip = false, position, replaceIndex, stack = true } = options;

    const granted = deepClone(item) as Item;
    const inventory = stack
        ? addItemStacking(character.inventory, granted)
        : addItem(character.inventory, granted);

    const withItem: Character = { ...character, inventory };

    if (!equip || !isEquipment(granted)) {
        return {
            character: withItem,
            granted,
            displaced: null,
            equipped: false,
            outcome: 'inventory',
        };
    }

    const { item: displaced, index } = displacedBy(withItem, granted, { position: position ?? replaceIndex });

    if (displaced === null) {
        const worn = equipItem(withItem, granted, {
            position: granted.slot === 'relic' ? (index ?? undefined) : undefined,
        });
        return {
            character: worn,
            granted,
            displaced: null,
            equipped: wearsId(worn, granted.id),
            outcome: 'equipped',
        };
    }

    const unequipped = unequipItem(
        withItem,
        granted.slot,
        granted.slot === 'relic' ? (index ?? undefined) : undefined,
    );

    const rescued: Character = hasItemId(unequipped.inventory, displaced.id)
        ? unequipped
        : { ...unequipped, inventory: addItem(unequipped.inventory, displaced) };

    const worn = equipItem(rescued, granted, {
        position: granted.slot === 'relic' ? (index ?? undefined) : undefined,
    });

    return {
        character: worn,
        granted,
        displaced,
        equipped: wearsId(worn, granted.id),
        outcome: 'swapped',
    };
}

function hasFreePosition(character: Character, slot: Equipment['slot']): boolean {
    const { weapon, armor, relics } = character.equipment;
    if (slot === 'weapon') return weapon === null;
    if (slot === 'armor') return armor === null;
    return relicPositions({ relics }).includes(null);
}

export function grantWearingIfFree(character: Character, item: Item): ItemGrantResult {
    const equip = isEquipment(item)
        && !wearsId(character, item.id)
        && hasFreePosition(character, item.slot);
    return grantItem(character, item, { equip });
}
