import { describe, it, expect, vi, afterEach } from 'vitest';
import { restoreOriginalRng } from '../../test-utils/rng';

import { evaluateInteractions, checkInteractionTrigger } from '../interactions';
import { EFFECT_INTERACTIONS, validateInteractions } from '../amplification.registry';
import { effectsLibrary } from '../effects.library';
import type { ActiveEffect } from '../types';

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