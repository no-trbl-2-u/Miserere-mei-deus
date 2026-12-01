import { Character, BaseStats } from './types';
import { createCharacter } from './index';
import { consumableLibrary } from '../Items/consumable.library';
import type { Item } from '../Items/types';

export interface CharacterPresetEquipmentEntry {
    templateId: string;
}

export interface CharacterPreset {
    id: string;
    name: string;
    summary: string;
    level: number;
    baseStats: BaseStats;
    equipment: CharacterPresetEquipmentEntry[];
    knownCards: string[];
    consumables: { id: string; quantity: number }[];
    currency: number;
}

const TIER_1_CARDS = [
    'grey-strike', 'grey-strike', 'grey-strike', 'grey-strike', 'grey-strike',
    'grey-ward', 'grey-ward', 'grey-ward',
    'grey-word', 'grey-word',
];

const TIER_2_CARDS: string[] = [];

const TIER_3_CARDS: string[] = [];

const TIER_2_SYNERGY_CARDS: string[] = [];

export const apprenticePreset: CharacterPreset = {
    id: 'apprentice',
    name: 'Apprentice',
    summary: 'Just stepping out — balanced stats, basic cards, no gear.',
    level: 1,
    baseStats: { heart: 5, body: 5, mind: 5 },
    equipment: [],
    knownCards: [...TIER_1_CARDS],
    consumables: [
        { id: 'minor-healing-potion', quantity: 3 },
    ],
    currency: 0,
};

export const wandererPreset: CharacterPreset = {
    id: 'wanderer',
    name: 'Wanderer',
    summary: 'Mid-game — light armor, mixed-tier cards, a pouch of shillings.',
    level: 8,
    baseStats: { heart: 7, body: 8, mind: 7 },
    equipment: [
        { templateId: 'iron-blade' },
        { templateId: 'hide-vest' },
        { templateId: 'leather-cap' },
    ],
    knownCards: [...TIER_1_CARDS, ...TIER_2_CARDS, ...TIER_2_SYNERGY_CARDS],
    consumables: [
        { id: 'healing-potion', quantity: 5 },
    ],
    currency: 25,
};

export const sagePreset: CharacterPreset = {
    id: 'sage',
    name: 'Sage',
    summary: 'Late-game — mid-tier kit, every card known, paradox in reach.',
    level: 15,
    baseStats: { heart: 8, body: 11, mind: 10 },
    equipment: [
        { templateId: 'steel-blade' },
        { templateId: 'chain-mail' },
        { templateId: 'chain-coif' },
    ],
    knownCards: [...TIER_1_CARDS, ...TIER_2_CARDS, ...TIER_3_CARDS, ...TIER_2_SYNERGY_CARDS],
    consumables: [
        { id: 'healing-potion', quantity: 6 },
    ],
    currency: 75,
};

export const characterPresets: CharacterPreset[] = [
    apprenticePreset, wandererPreset, sagePreset,
];

export const ladderL1Preset: CharacterPreset = {
    id: 'kid-l1',
    name: 'Ladder · L1',
    summary: 'Tier-1 evidence baseline.',
    level: 1,
    baseStats: { heart: 5, body: 5, mind: 5 },
    equipment: [],
    knownCards: [...TIER_1_CARDS],
    consumables: [{ id: 'minor-healing-potion', quantity: 3 }],
    currency: 0,
};

export const ladderL15Preset: CharacterPreset = {
    id: 'kid-l15',
    name: 'Ladder · L15',
    summary: 'Mid-tier evidence kit.',
    level: 15,
    baseStats: { heart: 9, body: 11, mind: 9 },
    equipment: [
        { templateId: 'steel-blade' },
        { templateId: 'chain-mail' },
        { templateId: 'chain-coif' },
        { templateId: 'leather-coat' },
        { templateId: 'chain-gauntlets' },
        { templateId: 'leather-boots' },
        { templateId: 'silver-ring' },
    ],
    knownCards: [...TIER_1_CARDS, ...TIER_2_CARDS, ...TIER_2_SYNERGY_CARDS],
    consumables: [
        { id: 'healing-potion', quantity: 5 },
    ],
    currency: 50,
};

export const ladderL30Preset: CharacterPreset = {
    id: 'kid-l30',
    name: 'Ladder · L30',
    summary: 'Late-tier evidence kit.',
    level: 30,
    baseStats: { heart: 14, body: 16, mind: 14 },
    equipment: [
        { templateId: 'mithril-blade' },
        { templateId: 'plate-mail' },
        { templateId: 'full-helm' },
        { templateId: 'scaled-coat' },
        { templateId: 'plate-gauntlets' },
        { templateId: 'iron-greaves' },
        { templateId: 'gold-ring' },
    ],
    knownCards: [
        ...TIER_1_CARDS,
        ...TIER_2_CARDS,
        ...TIER_3_CARDS,
        ...TIER_2_SYNERGY_CARDS,
    ],
    consumables: [
        { id: 'greater-healing-potion', quantity: 6 },
    ],
    currency: 250,
};

export const ladderL50Preset: CharacterPreset = {
    id: 'kid-l50',
    name: 'Ladder · L50',
    summary: 'Endgame evidence kit.',
    level: 50,
    baseStats: { heart: 21, body: 22, mind: 21 },
    equipment: [
        { templateId: 'savage-mithril-blade-of-ruin' },
        { templateId: 'adamant-plate-mail-of-warding' },
        { templateId: 'full-helm-of-insight' },
        { templateId: 'scaled-coat-of-thorns' },
        { templateId: 'plate-gauntlets-of-the-duelist' },
        { templateId: 'phantom-iron-greaves-of-shadows' },
        { templateId: 'silver-ring-of-resilience' },
    ],
    knownCards: [
        ...TIER_1_CARDS,
        ...TIER_2_CARDS,
        ...TIER_3_CARDS,
        ...TIER_2_SYNERGY_CARDS,
    ],
    consumables: [
        { id: 'greater-healing-potion', quantity: 8 },
    ],
    currency: 1000,
};

export const levelLadderPresets: CharacterPreset[] = [
    ladderL1Preset, ladderL15Preset, ladderL30Preset, ladderL50Preset,
];

export function getPresetById(id: string): CharacterPreset | undefined {
    return characterPresets.find(p => p.id === id)
        ?? levelLadderPresets.find(p => p.id === id);
}

export const DEV_PRESET_LANE_IDS: readonly string[] = Object.freeze(['defender', 'blood-price']);

export function buildCharacterFromPreset(preset: CharacterPreset): Character {
    const consumables: Item[] = preset.consumables.map(({ id, quantity }) => {
        const source = consumableLibrary.find(c => c.id === id);
        if (!source) {
            throw new Error(`buildCharacterFromPreset: unknown consumable id '${id}'.`);
        }
        return { ...source, quantity };
    });

    const built = createCharacter({
        name: preset.name,
        level: preset.level,
        baseStats: preset.baseStats,
        currency: preset.currency,
        inventory: consumables,
        knownCards: preset.knownCards,
    });
    return { ...built, startingLaneIds: [...DEV_PRESET_LANE_IDS] };
}
