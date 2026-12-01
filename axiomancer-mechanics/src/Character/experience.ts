import { EXPERIENCE_BASE, EXPERIENCE_GROWTH } from '../Game/game-mechanics.constants';

function growthRate(level: number): number {
    return EXPERIENCE_GROWTH.find(band => level <= band.fromLevel)!.rate;
}

const exactSteps: number[] = [EXPERIENCE_BASE];
const totals: number[] = [0];

function extendTo(level: number): void {
    while (totals.length < level) {
        const from = totals.length;
        if (exactSteps.length < from) {
            exactSteps.push(exactSteps[exactSteps.length - 1]! * growthRate(from));
        }
        totals.push(totals[from - 1]! + Math.round(exactSteps[from - 1]!));
    }
}

export function experienceToNext(level: number): number {
    const l = Math.max(1, Math.floor(level));
    return experienceForLevel(l + 1) - experienceForLevel(l);
}

export function experienceForLevel(level: number): number {
    const l = Math.max(1, Math.floor(level));
    extendTo(l);
    return totals[l - 1]!;
}

export function levelForExperience(experience: number): number {
    let level = 1;
    while (experience >= experienceForLevel(level + 1)) level += 1;
    return level;
}
