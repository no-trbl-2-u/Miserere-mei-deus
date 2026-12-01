import type { ActiveEffect } from './types';

export type InteractionTriggerType = 
    | 'amplify_intensity'
    | 'amplify_duration'
    | 'amplify_damage'
    | 'reduce_resistance';

export interface InteractionTrigger {
    primaryEffectId: string;
    secondaryEffectIds: string[];
    minimumCombinedIntensity?: number;
    minimumPrimaryDuration?: number;
}

export interface InteractionResult {
    type: InteractionTriggerType;
    targetEffectId: string;
    amplificationValue: number;
    message: string;
}

export interface EffectInteraction {
    id: string;
    name: string;
    description: string;
    trigger: InteractionTrigger;
    result: InteractionResult;
    priority?: number;
}

export function checkInteractionTrigger(
    trigger: InteractionTrigger,
    activeEffects: ActiveEffect[]
): { primary: ActiveEffect; secondaries: ActiveEffect[] } | null {
    const primary = activeEffects.find(effect => effect.effectId === trigger.primaryEffectId);
    if (!primary) return null;
    
    if (trigger.minimumPrimaryDuration !== undefined && 
        primary.remainingDuration < trigger.minimumPrimaryDuration) {
        return null;
    }
    
    const secondaries: ActiveEffect[] = [];
    for (const secondaryId of trigger.secondaryEffectIds) {
        const secondary = activeEffects.find(effect => effect.effectId === secondaryId);
        if (!secondary) return null;
        secondaries.push(secondary);
    }
    
    if (trigger.minimumCombinedIntensity !== undefined) {
        const combinedIntensity = primary.intensity + 
            secondaries.reduce((sum, effect) => sum + effect.intensity, 0);
        if (combinedIntensity < trigger.minimumCombinedIntensity) {
            return null;
        }
    }
    
    return { primary, secondaries };
}

export function evaluateInteractions(
    interactions: EffectInteraction[],
    activeEffects: ActiveEffect[]
): InteractionResult[] {
    const triggered: { interaction: EffectInteraction; result: InteractionResult }[] = [];
    
    for (const interaction of interactions) {
        const match = checkInteractionTrigger(interaction.trigger, activeEffects);
        if (match) {
            triggered.push({ 
                interaction, 
                result: interaction.result 
            });
        }
    }
    
    triggered.sort((a, b) => {
        const priorityA = a.interaction.priority || 0;
        const priorityB = b.interaction.priority || 0;
        if (priorityA !== priorityB) return priorityB - priorityA;
        return a.interaction.id.localeCompare(b.interaction.id);
    });
    
    return triggered.map(t => t.result);
}
