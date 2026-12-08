import { describe, it, expect, vi, afterEach } from 'vitest';
import { restoreOriginalRng } from '../../test-utils/rng';

import { evaluateInteractions, checkInteractionTrigger } from '../interactions';
import { EFFECT_INTERACTIONS, validateInteractions } from '../amplification.registry';
import { effectsLibrary } from '../effects.library';
import type { ActiveEffect } from '../types';
import type { EffectInteraction } from '../interactions';

describe('Status Effect Depth Engine', () => {
    afterEach(() => {
        vi.restoreAllMocks();
        restoreOriginalRng();
    });
    describe('Resolution Threshold Scenarios', () => {
        it('should demonstrate debuff resolution path with synergy', () => {
            const activeEffects: ActiveEffect[] = [
                {
                    effectId: 'debuff_confusion',
                    intensity: 2,
                    remainingDuration: 4,
                    appliedAt: 1,
                    tier: 2
                },
                {
                    effectId: 'debuff_fear',
                    intensity: 1,
                    remainingDuration: 3,
                    appliedAt: 1,
                    tier: 2
                },
                {
                    effectId: 'debuff_stun',
                    intensity: 1,
                    remainingDuration: 2,
                    appliedAt: 1,
                    tier: 2
                }
            ];
            
            const interactions = evaluateInteractions(EFFECT_INTERACTIONS, activeEffects);
            const totalDebuffIntensity = activeEffects.reduce((sum, e) => sum + e.intensity, 0);
            
            expect(totalDebuffIntensity).toBe(4);
            
            expect(interactions).toEqual([]);
        });
        
    });
    
    describe('Integration with Existing Systems', () => {
        
        it('should maintain backward compatibility with existing effect types', () => {
            const activeEffect: ActiveEffect = {
                effectId: 'debuff_poison',
                intensity: 1,
                remainingDuration: 3,
                appliedAt: 1,
                tier: 2,
                resistedBy: 'mind',
                resistDR: 13,
                sourceId: 'player'
            };
            
            const trigger = {
                primaryEffectId: 'debuff_poison',
                secondaryEffectIds: [],
                minimumCombinedIntensity: 1
            };
            
            const match = checkInteractionTrigger(trigger, [activeEffect]);
            
            expect(match).toBeTruthy();
            expect(match!.primary.effectId).toBe('debuff_poison');
            expect(match!.primary.sourceId).toBe('player');
            expect(match!.primary.resistedBy).toBe('mind');
            expect(match!.primary.resistDR).toBe(13);
        });
    });

    describe('Interaction machinery on a non-empty registry', () => {
        const fx = (effectId: string, intensity = 1, remainingDuration = 3): ActiveEffect => ({
            effectId, intensity, remainingDuration, appliedAt: 1, tier: 2
        });
        const interaction = (id: string, secondary: string, priority?: number): EffectInteraction => ({
            id,
            name: id,
            description: id,
            trigger: { primaryEffectId: 'debuff_poison', secondaryEffectIds: [secondary] },
            result: { type: 'amplify_damage', targetEffectId: 'debuff_poison', amplificationValue: 1.5, message: id },
            priority
        });

        it('fires amplify_damage when poison and bleed are both active', () => {
            const results = evaluateInteractions(
                [interaction('poison-bleed', 'debuff_bleed')],
                [fx('debuff_poison'), fx('debuff_bleed')]
            );
            expect(results).toHaveLength(1);
            expect(results[0].type).toBe('amplify_damage');
            expect(results[0].amplificationValue).toBe(1.5);
        });

        it('stays silent when a secondary effect is missing', () => {
            expect(evaluateInteractions([interaction('poison-bleed', 'debuff_bleed')], [fx('debuff_poison')])).toEqual([]);
        });

        it('orders by priority, then id', () => {
            const results = evaluateInteractions(
                [interaction('b', 'debuff_bleed'), interaction('a', 'debuff_bleed'), interaction('z', 'debuff_bleed', 5)],
                [fx('debuff_poison'), fx('debuff_bleed')]
            );
            expect(results.map(r => r.message)).toEqual(['z', 'a', 'b']);
        });
    });

    describe('Registry integrity (Phase 156)', () => {
        it('every interaction references only effects that exist in the live library', () => {
            const liveIds = new Set(effectsLibrary.registry.keys());
            const errors = validateInteractions(liveIds);
            expect(errors).toEqual([]);
        });

        it('speaks ONLY the consumed result type (Fate Engine P1 rebuild)', () => {
            const types = new Set(EFFECT_INTERACTIONS.map(i => i.result.type));
            expect([...types].every(t => t === 'amplify_damage')).toBe(true);
        });
    });
});