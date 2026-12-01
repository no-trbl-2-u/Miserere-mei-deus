import { ActiveEffect, Effect, EffectApplicationResult } from './types';
import { lookupEffect } from './effects.library';
import { MAX_EFFECT_INTENSITY, MAX_EFFECT_DURATION } from '../Game/game-mechanics.constants';

export interface ApplyEffectOptions {
    intensityDelta?: number;
    durationMode?: 'reset' | 'additive';
    durationDelta?: number;
    uncapped?: boolean;
    sourceId?: string;
}

export function removeEffect(
    activeEffects: ActiveEffect[],
    effectId: string,
): { activeEffects: ActiveEffect[]; removed: ActiveEffect | null } {
    const removed = activeEffects.find(e => e.effectId === effectId) ?? null;
    if (!removed) return { activeEffects, removed: null };
    return {
        activeEffects: activeEffects.filter(e => e !== removed),
        removed,
    };
}

export function applyEffect(
    activeEffects: ActiveEffect[],
    effect: Effect,
    round: number,
    options?: ApplyEffectOptions,
): { activeEffects: ActiveEffect[]; result: EffectApplicationResult } {
    const intensityDelta = options?.intensityDelta ?? 1;
    const durationMode   = options?.durationMode   ?? 'reset';
    const durationDelta  = options?.durationDelta  ?? intensityDelta;
    const intensityCap   = options?.uncapped ? Infinity : MAX_EFFECT_INTENSITY;

    const existing = activeEffects.find(e => e.effectId === effect.id);

    if (!existing) {
        const initIntensity = Math.min(intensityDelta, intensityCap);
        const initDuration  = durationMode === 'additive'
            ? Math.min(durationDelta, MAX_EFFECT_DURATION)
            : Math.min(effect.duration, MAX_EFFECT_DURATION);

        const newEffect: ActiveEffect = {
            effectId:          effect.id,
            remainingDuration: initDuration,
            intensity:         initIntensity,
            appliedAt:         round,
            tier:              effect.tier,
            resistedBy:        effect.resistedBy,
            resistDR:          effect.resistDR,
            sourceId:          options?.sourceId,
        };
        return {
            activeEffects: [...activeEffects, newEffect],
            result: { success: true, activeEffect: newEffect, message: `${effect.name} applied.` },
        };
    }

    switch (effect.stacking) {
        case 'none': {
            return {
                activeEffects,
                result: { success: false, message: `${effect.name} is already active — stronger instance held.` },
            };
        }

        case 'intensity': {
            const prev         = existing.intensity ?? 1;
            const newIntensity = Math.min(prev + intensityDelta, Math.max(intensityCap, prev));
            const incoming     = durationMode === 'additive' ? durationDelta : effect.duration;
            const newDuration  = effect.refreshOnStack
                ? Math.min(Math.max(existing.remainingDuration, incoming), MAX_EFFECT_DURATION)
                : durationMode === 'additive'
                    ? Math.min(existing.remainingDuration + durationDelta, MAX_EFFECT_DURATION)
                    : Math.min(effect.duration, MAX_EFFECT_DURATION);

            const resetsRamp = effect.payload.dotModifiers?.escalatesPerTurn === true;
            const stacked: ActiveEffect = {
                ...existing,
                intensity:         newIntensity,
                remainingDuration: newDuration,
                appliedAt:         resetsRamp ? round : existing.appliedAt,
                sourceId:          options?.sourceId ?? existing.sourceId,
            };
            return {
                activeEffects: activeEffects.map(e => e.effectId === effect.id ? stacked : e),
                result: {
                    success:     true,
                    activeEffect: stacked,
                    message:     newIntensity > prev
                        ? `${effect.name} intensified to ${newIntensity}.`
                        : `${effect.name} at maximum intensity — duration extended.`,
                    stackedWith: { previousIntensity: prev, previousDuration: existing.remainingDuration },
                },
            };
        }

        case 'duration': {
            const extended: ActiveEffect = {
                ...existing,
                remainingDuration: Math.min(
                    existing.remainingDuration + effect.duration,
                    MAX_EFFECT_DURATION,
                ),
                sourceId: options?.sourceId ?? existing.sourceId,
            };
            return {
                activeEffects: activeEffects.map(e => e.effectId === effect.id ? extended : e),
                result: {
                    success:     true,
                    activeEffect: extended,
                    message:     `${effect.name} duration extended.`,
                    stackedWith: {
                        previousIntensity: existing.intensity ?? 1,
                        previousDuration:  existing.remainingDuration,
                    },
                },
            };
        }
    }
}

export function removeEffectsByType(
    activeEffects: ActiveEffect[],
    effectType: 'buff' | 'debuff',
    maxTier?: 1 | 2 | 3,
): { activeEffects: ActiveEffect[]; removed: ActiveEffect[] } {
    const removed: ActiveEffect[] = [];
    const remaining = activeEffects.filter(ae => {
        const def = lookupEffect(ae.effectId);
        if (def?.type !== effectType) return true;
        if (maxTier !== undefined && ae.tier > maxTier) return true;
        removed.push(ae);
        return false;
    });
    return { activeEffects: remaining, removed };
}

export { lookupEffect, effectsLibrary } from './effects.library';

export type {
    Effect, EffectType, EffectCategory,
    ActiveEffect,
} from './types';
