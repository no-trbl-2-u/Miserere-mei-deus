import { Character, EquipmentLoadout } from './types';
import { Equipment, EquipmentSlot, SLOT_CAPACITY } from '../Items/types';
import { StatModifier } from '../Effects/types';
import type { BaseStats } from './types';
import { relicStatLines } from '../Items/relic.library';

export function wornMaxHpBonus(loadout: EquipmentLoadout): number {
    let total = 0;
    for (const piece of getEquippedItems(loadout)) {
        for (const mod of relicStatLines(piece)) {
            if (mod.stat === 'maxHp') total += mod.value;
        }
    }
    return total;
}

export function wornStatBonus(loadout: EquipmentLoadout): BaseStats {
    const total: BaseStats = { heart: 0, body: 0, mind: 0 };
    for (const piece of getEquippedItems(loadout)) {
        for (const mod of relicStatLines(piece)) {
            if (mod.stat !== 'maxHp') total[mod.stat] += mod.value;
        }
    }
    return total;
}

export function statsWithWorn(character: Pick<Character, 'baseStats' | 'equipment'>): BaseStats {
    const bonus = character.equipment ? wornStatBonus(character.equipment) : { heart: 0, body: 0, mind: 0 };
    return {
        heart: character.baseStats.heart + bonus.heart,
        body: character.baseStats.body + bonus.body,
        mind: character.baseStats.mind + bonus.mind,
    };
}

function withLoadout(
    character: Character,
    nextLoadout: EquipmentLoadout,
): Character {
    const hpDelta = wornMaxHpBonus(nextLoadout) - wornMaxHpBonus(character.equipment);
    const nextMaxHealth = character.maxHealth + hpDelta;
    const nextHealth = Math.max(0, Math.min(character.health + hpDelta, nextMaxHealth));

    return {
        ...character,
        equipment: nextLoadout,
        maxHealth: nextMaxHealth,
        health:    nextHealth,
    };
}

export function relicPositions(loadout: Pick<EquipmentLoadout, 'relics'>): (Equipment | null)[] {
    const out: (Equipment | null)[] = [];
    for (let i = 0; i < SLOT_CAPACITY.relic; i++) out.push(loadout.relics?.[i] ?? null);
    return out;
}

export function isRelicPosition(i: unknown): i is number {
    return typeof i === 'number' && Number.isInteger(i) && i >= 0 && i < SLOT_CAPACITY.relic;
}

export function equipItem(
    character: Character,
    item: Equipment,
    opts?: { position?: number; replaceIndex?: number },
): Character {
    const loadout = character.equipment;
    const slot = item.slot;

    if (slot === 'weapon') {
        return withLoadout(character, { ...loadout, weapon: item });
    }
    if (slot === 'armor') {
        return withLoadout(character, { ...loadout, armor: item });
    }

    const acc = relicPositions(loadout);
    const requested = opts?.position ?? opts?.replaceIndex;
    const idx = isRelicPosition(requested) ? requested : acc.indexOf(null);
    if (idx < 0) return character;
    acc[idx] = item;
    return withLoadout(character, { ...loadout, relics: acc });
}

export function moveRelic(character: Character, from: number, to: number): Character {
    if (!isRelicPosition(from) || !isRelicPosition(to) || from === to) return character;
    const acc = relicPositions(character.equipment);
    const moving = acc[from];
    if (!moving) return character;
    acc[from] = acc[to];
    acc[to] = moving;
    return withLoadout(character, { ...character.equipment, relics: acc });
}

export function unequipItem(
    character: Character,
    slot: EquipmentSlot,
    index?: number,
): Character {
    const loadout = character.equipment;

    if (slot === 'weapon') {
        if (!loadout.weapon) return character;
        return withLoadout(character, { ...loadout, weapon: null });
    }
    if (slot === 'armor') {
        if (!loadout.armor) return character;
        return withLoadout(character, { ...loadout, armor: null });
    }

    if (!isRelicPosition(index)) return character;
    const acc = relicPositions(loadout);
    if (!acc[index]) return character;
    acc[index] = null;
    return withLoadout(character, { ...loadout, relics: acc });
}

export function getEquippedItems(loadout: EquipmentLoadout): Equipment[] {
    const out: Equipment[] = [];
    if (loadout.weapon) out.push(loadout.weapon);
    if (loadout.armor)  out.push(loadout.armor);
    for (const a of loadout.relics ?? []) if (a) out.push(a);
    return out;
}

export type { StatModifier };
