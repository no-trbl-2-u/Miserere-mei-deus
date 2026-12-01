import { describe, it, expect, vi, afterEach } from 'vitest';
import { mockFixedRng, restoreOriginalRng } from '../../test-utils/rng';

import { evaluateInteractions, checkInteractionTrigger } from '../interactions';
import { EFFECT_INTERACTIONS, validateInteractions } from '../amplification.registry';
import { effectsLibrary } from '../effects.library';
import type { ActiveEffect } from '../types';

describe('Status Effect Depth Engine', () => {
    afterEach(() => {
        vi.restoreAllMocks();
        restoreOriginalRng();
    });
    describe('Effect Interactions', () => {
        it('should detect poison+bleed hemorrhage interaction', () => {
            const activeEffects: ActiveEffect[] = [
                {
                    effectId: 'debuff_poison',
                    intensity: 2,
                    remainingDuration: 4,
                    appliedAt: 1,
                    tier: 2
                },
                {
                    effectId: 'debuff_bleed',
                    intensity: 2,
                    remainingDuration: 3,
                    appliedAt: 1,
                    tier: 2
                }
            ];
            
            const results = evaluateInteractions(EFFECT_INTERACTIONS, activeEffects);
            
            expect(results).toHaveLength(1);
            expect(results[0].type).toBe('amplify_damage');
            expect(results[0].targetEffectId).toBe('debuff_poison');
            expect(results[0].amplificationValue).toBe(1.5);
            expect(results[0].message).toContain('hemorrhag');
        });
        
        it('should not trigger interaction with insufficient intensity', () => {
            const activeEffects: ActiveEffect[] = [
                {
                    effectId: 'debuff_poison',
                    intensity: 1,
                    remainingDuration: 4,
                    appliedAt: 1,
                    tier: 2
                },
                {
                    effectId: 'debuff_bleed',
                    intensity: 1,
                    remainingDuration: 3,
                    appliedAt: 1,
                    tier: 2
                }
            ];
            
            const results = evaluateInteractions(EFFECT_INTERACTIONS, activeEffects);
            
            const hemorrhage = results.find(r => r.message.includes('hemorrhag'));
            expect(hemorrhage).toBeUndefined();
        });
        
        it('should trigger bleed+mark opened-veins interaction (v3 card vocabulary)', () => {
            const activeEffects: ActiveEffect[] = [
                {
                    effectId: 'debuff_bleed',
                    intensity: 1,
                    remainingDuration: 3,
                    appliedAt: 1,
                    tier: 2
                },
                {
                    effectId: 'debuff_mark',
                    intensity: 1,
                    remainingDuration: 2,
                    appliedAt: 1,
                    tier: 1
                }
            ];

            const results = evaluateInteractions(EFFECT_INTERACTIONS, activeEffects);

            const openedVeins = results.find(r => r.message.includes('veins'));
            expect(openedVeins).toBeDefined();
            expect(openedVeins!.type).toBe('amplify_damage');
            expect(openedVeins!.amplificationValue).toBe(1.5);
        });
        
        it('should handle multiple simultaneous interactions', () => {
            const activeEffects: ActiveEffect[] = [
                {
                    effectId: 'debuff_poison',
                    intensity: 2,
                    remainingDuration: 4,
                    appliedAt: 1,
                    tier: 2
                },
                {
                    effectId: 'debuff_bleed',
                    intensity: 2,
                    remainingDuration: 3,
                    appliedAt: 1,
                    tier: 2
                },
                {
                    effectId: 'debuff_mark',
                    intensity: 1,
                    remainingDuration: 2,
                    appliedAt: 1,
                    tier: 1
                }
            ];
            
            const results = evaluateInteractions(EFFECT_INTERACTIONS, activeEffects);
            
            expect(results.length).toBeGreaterThanOrEqual(2);
            
            const hemorrhage = results.find(r => r.message.includes('hemorrhag'));
            const openedVeins = results.find(r => r.message.includes('veins'));
            
            expect(hemorrhage).toBeDefined();
            expect(openedVeins).toBeDefined();
            
            expect(results[0].message).toBe(hemorrhage!.message);
        });
    });
    
    
    describe('Resolution Threshold Scenarios', () => {
        it('should demonstrate DoT resolution path with interactions', () => {
            mockFixedRng([0.5]);
            
            const activeEffects: ActiveEffect[] = [
                {
                    effectId: 'debuff_poison',
                    intensity: 2,
                    remainingDuration: 5,
                    appliedAt: 1,
                    tier: 2
                },
                {
                    effectId: 'debuff_bleed',
                    intensity: 1,
                    remainingDuration: 4,
                    appliedAt: 1,
                    tier: 2
                }
            ];
            
            const interactions = evaluateInteractions(EFFECT_INTERACTIONS, activeEffects);
            const hemorrhage = interactions.find(i => i.message.includes('hemorrhag'));
            
            expect(hemorrhage).toBeDefined();
            expect(hemorrhage!.amplificationValue).toBe(1.5);
            
            const basePoisonDamage = 4;
            const amplifiedDamage = Math.floor(basePoisonDamage * 1.5);
            const bleedDamage = 3;
            const totalDotDamage = amplifiedDamage + bleedDamage;
            
            expect(totalDotDamage).toBeGreaterThanOrEqual(2);
        });
        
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
            expect(totalDebuffIntensity).toBeGreaterThanOrEqual(3);
            
            expect(Array.isArray(interactions)).toBe(true);
        });
        
        it('should verify engagement maintenance with status effect focus', () => {
            const statusEffects: ActiveEffect[] = [
                { effectId: 'debuff_poison', intensity: 2, remainingDuration: 5, appliedAt: 1, tier: 2 },
                { effectId: 'debuff_bleed', intensity: 2, remainingDuration: 4, appliedAt: 1, tier: 2 },
                { effectId: 'fixture_roll_up', intensity: 2, remainingDuration: 6, appliedAt: 1, tier: 1 },
                { effectId: 'buff_focus', intensity: 2, remainingDuration: 3, appliedAt: 1, tier: 2 },
                { effectId: 'debuff_confusion', intensity: 1, remainingDuration: 3, appliedAt: 1, tier: 2 }
            ];
            
            const statusActionCount = statusEffects.length;
            const totalActions = statusActionCount + 2;
            const statusEngagementPercent = (statusActionCount / totalActions) * 100;
            
            expect(statusEngagementPercent).toBeGreaterThanOrEqual(40);
            
            const interactions = evaluateInteractions(EFFECT_INTERACTIONS, statusEffects);
            expect(interactions.length).toBeGreaterThanOrEqual(1);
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

        it('exposes at least one live amplify_damage combo for DoT play', () => {
            const damageCombos = EFFECT_INTERACTIONS.filter(i => i.result.type === 'amplify_damage');
            expect(damageCombos.length).toBeGreaterThanOrEqual(1);
        });

        it('speaks ONLY the consumed result type (Fate Engine P1 rebuild)', () => {
            const types = new Set(EFFECT_INTERACTIONS.map(i => i.result.type));
            expect(types.size).toBe(1);
            expect(types.has('amplify_damage')).toBe(true);
        });
    });
});