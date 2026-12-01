import { Consumable } from './types';
import { Effect } from '../Effects/types';
import { applyEffect } from '../Effects';
import { heal } from '../Combat/health';
import { Character } from '../Character/types';

export interface ConsumableUseResult {
    player: Character;
    healed: number;
    applied: Effect | null;
    desperate: boolean;
}

export const DESPERATION_HP_FRACTION = 0.5;

export function isDesperate(player: Pick<Character, 'health' | 'maxHealth'>): boolean {
    if (player.maxHealth <= 0) return false;
    return player.health / player.maxHealth < DESPERATION_HP_FRACTION;
}

export function resolveConsumableHeal(
    player: Pick<Character, 'health' | 'maxHealth'>,
    consumable: Consumable,
): { amount: number; desperate: boolean } {
    const flat = consumable.healAmount;
    if (typeof flat !== 'number' || flat <= 0) {
        return { amount: 0, desperate: false };
    }
    const below = consumable.healAmountBelowHalf;
    if (typeof below === 'number' && below > 0 && isDesperate(player)) {
        return { amount: below, desperate: true };
    }
    return { amount: flat, desperate: false };
}

export function useConsumableEffect(
    player: Character,
    consumable: Consumable,
    round: number,
    lookupEffectFn: (id: string) => Effect | undefined,
): ConsumableUseResult {
    let next: Character = player;
    let healed = 0;
    let applied: Effect | null = null;

    const { amount: healPayout, desperate } = resolveConsumableHeal(player, consumable);
    if (healPayout > 0) {
        const hpBefore = next.health;
        next = heal(next, healPayout);
        healed = next.health - hpBefore;
    }

    const intensityDelta = consumable.intensityOverride;
    const durationDelta  = consumable.durationOverride;

    const buildApplyOptions = () => {
        if (durationDelta !== undefined) {
            return {
                intensityDelta: intensityDelta ?? 1,
                durationMode:   'additive' as const,
                durationDelta,
            };
        }
        if (intensityDelta !== undefined) {
            return { intensityDelta };
        }
        return undefined;
    };

    const runEffect = (effect: Effect): void => {
        const { activeEffects } = applyEffect(next.effects, effect, round, buildApplyOptions());
        next = { ...next, effects: activeEffects };
        applied = effect;
    };

    if (consumable.inlineEffect) {
        runEffect(consumable.inlineEffect);
    }
    if (consumable.effectId) {
        const def = lookupEffectFn(consumable.effectId);
        if (def) runEffect(def);
    }

    return { player: next, healed, applied, desperate };
}
