import { Character, BaseStats, PreviewAllocation, PreviewResult, emptyLoadout } from './types';
import { ActiveEffect } from '../Effects/types';
import { Equipment, Item } from '../Items/types';
import { calculateMaxHealth } from '../Utils';
import { getRng } from '../Utils/rng';
import { experienceForLevel } from './experience';
import { equipItem, wornMaxHpBonus } from './equipment.reducer';

function generateCharacterId(): string {
    const r = getRng().random();
    const suffix = Math.floor(r * 36 ** 8).toString(36).padStart(8, '0');
    return `char-${suffix}`;
}

export interface CreateCharacterOptions {
    id?: string;
    name: string;
    level: number;
    baseStats: BaseStats;
    inventory?: Item[];
    currency?: number;
    equipment?: Equipment[];
    effects?: ActiveEffect[];
    knownCards?: string[];
}

export function createCharacter(options: CreateCharacterOptions): Character {
    const {
        id, name, level, baseStats, inventory = [], currency = 0, equipment = [], effects = [],
        knownCards = [],
    } = options;

    const maxHealth = calculateMaxHealth(level, baseStats);

    const baseChar: Character = {
        id: id ?? generateCharacterId(),
        name,
        level,
        experience: experienceForLevel(level),
        experienceToNextLevel: experienceForLevel(level + 1),
        health: maxHealth,
        maxHealth,
        baseStats,
        inventory: [...inventory],
        currency,
        equipment: emptyLoadout(),
        effects,
        knownCards,
        availableStatPoints: 0,
    };

    let initialised = baseChar;
    for (const piece of equipment) {
        initialised = equipItem(initialised, piece);
    }
    return initialised;
}

export function allocateStatPoint(
    character: Character,
    stat: 'heart' | 'body' | 'mind',
): Character {
    if (character.availableStatPoints <= 0) return character;

    const nextBase: BaseStats = {
        ...character.baseStats,
        [stat]: character.baseStats[stat] + 1,
    };
    const nextMaxHealth = calculateMaxHealth(character.level, nextBase) + wornMaxHpBonus(character.equipment);
    const hpDelta = nextMaxHealth - character.maxHealth;

    return {
        ...character,
        baseStats:           nextBase,
        maxHealth:           nextMaxHealth,
        health:              character.health + hpDelta,
        availableStatPoints: character.availableStatPoints - 1,
    };
}

export function previewStatAllocation(
    baseStats: BaseStats,
    level: number,
    allocation: PreviewAllocation,
): PreviewResult {
    const previewStats: BaseStats = {
        heart: baseStats.heart + allocation.heart,
        body: baseStats.body + allocation.body,
        mind: baseStats.mind + allocation.mind,
    };

    return { maxHealth: calculateMaxHealth(level, previewStats) };
}

export type { Character, BaseStats } from './types';
export { equipItem, unequipItem, moveRelic, relicPositions, getEquippedItems, statsWithWorn } from './equipment.reducer';
export { computeEquipDelta } from './equip-delta';
export { experienceForLevel, experienceToNext, levelForExperience } from './experience';
export type {
    EquipDelta,
    SignatureDeltaEntry,
} from './equip-delta';
export {
    validateDieGear, concreteDefaultRail,
    dieSpecialCap, dieGearMissFaces,
    DIE_GEAR_COLORS,
} from './dieGear.reducer';
export type { DieGearColor, DieGearRail } from './dieGear.reducer';
export {
    characterPresets,
    levelLadderPresets,
    getPresetById, buildCharacterFromPreset,
} from './presets';
export type { CharacterPreset } from './presets';
export {
    CHARACTER_ROSTER, CHARACTER_GREY_DECK, FRESH_RUN_BASE_STATS, FRESH_RUN_STAT_BUDGET,
    getCharacterDefinition, characterDeck, characterProblems,
} from './roster';
export type { CharacterDefinition, CharacterProblem, CharacterProblemCode } from './roster';
