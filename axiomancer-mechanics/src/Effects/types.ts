import { Stance } from '../Combat/types';

export type EffectType = 'buff' | 'debuff';

export type EffectStacking = 'none' | 'intensity' | 'duration';

export type EffectTier = 1 | 2 | 3;

export type EffectCategory =
    | 'stat' | 'damage' | 'defense' | 'control' | 'regeneration';

export interface StatModifier {
    stat: 'maxHp' | 'heart' | 'body' | 'mind';
    value: number;
}

export type DotTriggerClock = 'card-played' | 'damage-instance' | 'payoff';

export interface DamageOverTime {
    damagePerRound: number;
    damageType: Stance;
    trigger?: DotTriggerClock;
}

export interface ActionRestriction {
    skipTurn?: boolean;
}

export interface EffectPayload {
    damageOverTime?: DamageOverTime;
    actionRestriction?: ActionRestriction;
    damageTakenMult?: number;
    damageTakenFlat?: number;
    dotModifiers?: {
        escalatesPerTurn?: boolean;
        rampFactor?: number;
        decaysPerTick?: boolean;
        calendarExpiry?: false;
        growth?: 'per-enemy-action';
    };
    tickAmplifyFlat?: number;
    outgoingDamageMulPct?: number;
}

export interface Effect {
    id: string;
    name: string;
    description: string;
    type: EffectType;
    category: EffectCategory;
    duration: number;
    stacking: EffectStacking;
    tier: EffectTier;
    payload: EffectPayload;
    resistedBy?: Stance;
    resistDR?: number;
    refreshOnStack?: boolean;
    addedIn?: string;
    tags?: string[];
}

export interface ActiveEffect {
    effectId: string;
    remainingDuration: number;
    intensity: number;
    appliedAt: number;
    tier: EffectTier;
    resistedBy?: Stance;
    resistDR?: number;
    sourceId?: string;
}

export interface EffectApplicationResult {
    success: boolean;
    activeEffect?: ActiveEffect;
    message: string;
    stackedWith?: { previousIntensity: number; previousDuration: number };
    roll?: {
        rolled: number;
        resistStat: number;
        total: number;
        dr: number;
        wasCrit: boolean;
        wasFumble: boolean;
    };
}
