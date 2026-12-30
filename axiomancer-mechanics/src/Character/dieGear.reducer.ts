import type { Character } from './types';
import type { UpgradeableDieGear } from '../Combat/combat.encounter.types';
import { DEFAULT_DIE_GEAR } from '../Combat/combat.upgradeable-dice';

export type DieGearColor = 'heart' | 'body' | 'mind' | 'wild';

export type DieGearRail = Record<DieGearColor, UpgradeableDieGear>;

export const DIE_GEAR_FACE_COUNT = 6;

export const DIE_GEAR_COLORS: readonly DieGearColor[] =
    Object.freeze(['heart', 'body', 'mind', 'wild']);

export function dieSpecialCap(color: DieGearColor): number {
    return color === 'wild' ? 1 : 2;
}

export function dieGearMissFaces(gear: UpgradeableDieGear): number {
    return DIE_GEAR_FACE_COUNT - gear.specialFaces - gear.manaFaces;
}

export interface DieGearOutcome {
    character: Character;
    ok: boolean;
    reason: string | null;
}

const refuse = (character: Character, reason: string): DieGearOutcome =>
    ({ character, ok: false, reason });
const accept = (character: Character): DieGearOutcome =>
    ({ character, ok: true, reason: null });

export function validateDieGear(gear: UpgradeableDieGear, color: DieGearColor): string | null {
    if (gear.dieColor !== color) {
        return `gear drives the ${gear.dieColor} die, not ${color}`;
    }
    if (gear.specialFaces < 0 || gear.manaFaces < 0) {
        return 'a die cannot have negative faces';
    }
    const miss = dieGearMissFaces(gear);
    if (miss < 1) {
        return 'a die must keep at least 1 miss face — whiff is never forgeable away';
    }
    if (gear.specialFaces > dieSpecialCap(color)) {
        const name = color === 'wild' ? 'gold' : color;
        const cap = dieSpecialCap(color);
        return `the ${name} die is capped at ${cap} BOON face${cap === 1 ? '' : 's'}`;
    }
    return null;
}

export function concreteDefaultRail(): DieGearRail {
    return {
        heart: { ...DEFAULT_DIE_GEAR.heart },
        body: { ...DEFAULT_DIE_GEAR.body },
        mind: { ...DEFAULT_DIE_GEAR.mind },
        wild: { ...DEFAULT_DIE_GEAR.wild },
    };
}

export function characterDieGear(character: Character, color: DieGearColor): UpgradeableDieGear {
    return character.dieGear?.[color] ?? DEFAULT_DIE_GEAR[color];
}

function withDieGear(character: Character, color: DieGearColor, gear: UpgradeableDieGear): Character {
    const rail: DieGearRail = concreteDefaultRail();
    for (const c of DIE_GEAR_COLORS) {
        const existing = character.dieGear?.[c];
        if (existing) rail[c] = { ...existing };
    }
    rail[color] = gear;
    return { ...character, dieGear: rail };
}

export function honeDieGear(character: Character, color: DieGearColor): DieGearOutcome {
    const gear = characterDieGear(character, color);
    const candidate: UpgradeableDieGear = { ...gear, manaFaces: gear.manaFaces + 1 };
    const reason = validateDieGear(candidate, color);
    if (reason) return refuse(character, `HONE refused: ${reason}`);
    return accept(withDieGear(character, color, candidate));
}

/** A curse: one mana face becomes a miss. HONE mends it. */
export function curseDieGear(character: Character, color: DieGearColor): DieGearOutcome {
    const gear = characterDieGear(character, color);
    const candidate: UpgradeableDieGear = { ...gear, manaFaces: gear.manaFaces - 1 };
    const reason = validateDieGear(candidate, color);
    if (reason) return refuse(character, `CURSE refused: ${reason}`);
    return accept(withDieGear(character, color, candidate));
}

export function temperDieGear(character: Character, color: DieGearColor): DieGearOutcome {
    const gear = characterDieGear(character, color);
    if (gear.manaFaces < 1) {
        return refuse(character, 'TEMPER refused: no mana face to upgrade');
    }
    const candidate: UpgradeableDieGear = {
        ...gear,
        specialFaces: gear.specialFaces + 1,
        manaFaces: gear.manaFaces - 1,
    };
    const reason = validateDieGear(candidate, color);
    if (reason) return refuse(character, `TEMPER refused: ${reason}`);
    return accept(withDieGear(character, color, candidate));
}

export function swapDieGear(
    character: Character,
    color: DieGearColor,
    gear: UpgradeableDieGear,
): DieGearOutcome {
    const reason = validateDieGear(gear, color);
    if (reason) return refuse(character, `SWAP refused: ${reason}`);
    return accept(withDieGear(character, color, { ...gear }));
}
