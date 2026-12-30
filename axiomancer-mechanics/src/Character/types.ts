import type { NextFightEffect } from '../Combat/combat.next-fight';
import { Item, Equipment } from '../Items/types';
import { ActiveEffect } from '../Effects/types';
import type { UpgradeableDieGear } from '../Combat/combat.encounter.types';

export interface EquipmentLoadout {
    weapon: Equipment | null;
    armor: Equipment | null;
    relics: (Equipment | null)[];
}

export const emptyLoadout = (): EquipmentLoadout => ({
    weapon: null,
    armor: null,
    relics: [null, null, null],
});

export interface BaseStats {
    heart: number;
    body: number;
    mind: number;
}

export interface Character {
    id: string;
    name: string;
    level: number;
    experience: number;
    experienceToNextLevel: number;
    health: number;
    maxHealth: number;
    baseStats: BaseStats;
    inventory: Item[];
    currency: number;
    equipment: EquipmentLoadout;
    effects: ActiveEffect[];
    knownCards: string[];
    availableStatPoints: number;
    combatRewardCards?: string[];
    devRewardLaneIds?: string[];
    characterId?: string;
    startingLaneIds?: string[];
    floatingDice?: ('heart' | 'body' | 'mind' | 'wild')[];
    bankedSouls?: number;
    dieGear?: Partial<Record<'heart' | 'body' | 'mind' | 'wild', UpgradeableDieGear>>;
    bonusTurnDice?: number;
    dieUpgradeLevel?: number;
    cardRemovals?: number;
    /** Effects waiting for the next fight's start, which empties the field. */
    nextFight?: readonly NextFightEffect[];
}

export interface PreviewAllocation {
    heart: number;
    body: number;
    mind: number;
}

export interface PreviewResult {
    maxHealth: number;
}
