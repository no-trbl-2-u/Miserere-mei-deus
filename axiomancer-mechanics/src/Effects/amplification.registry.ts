import type { EffectInteraction } from './interactions';

export const EFFECT_INTERACTIONS: EffectInteraction[] = [
    {
        id: 'poison_bleed_hemorrhage',
        name: 'Hemorrhage',
        description: 'Poison and bleeding combine into a devastating hemorrhage, amplifying the poison\'s ticks',
        priority: 100,
        trigger: {
            primaryEffectId: 'debuff_poison',
            secondaryEffectIds: ['debuff_bleed'],
            minimumCombinedIntensity: 3,
        },
        result: {
            type: 'amplify_damage',
            targetEffectId: 'debuff_poison',
            amplificationValue: 1.5,
            message: 'Poison and bleeding create a hemorrhaging wound!',
        },
    },
    {
        id: 'bleed_mark_opened_veins',
        name: 'Opened Veins',
        description: 'A marked foe bleeds harder — every opened seam runs',
        priority: 95,
        trigger: {
            primaryEffectId: 'debuff_bleed',
            secondaryEffectIds: ['debuff_mark'],
            minimumCombinedIntensity: 2,
        },
        result: {
            type: 'amplify_damage',
            targetEffectId: 'debuff_bleed',
            amplificationValue: 1.5,
            message: 'The veins are open — the bleeding will not stop!',
        },
    },
];

export function validateInteractions(validEffectIds: Set<string>): string[] {
    const errors: string[] = [];
    for (const interaction of EFFECT_INTERACTIONS) {
        if (!validEffectIds.has(interaction.trigger.primaryEffectId)) {
            errors.push(`Interaction '${interaction.id}': unknown primary effect '${interaction.trigger.primaryEffectId}'`);
        }
        for (const secondaryId of interaction.trigger.secondaryEffectIds) {
            if (!validEffectIds.has(secondaryId)) {
                errors.push(`Interaction '${interaction.id}': unknown secondary effect '${secondaryId}'`);
            }
        }
        if (!validEffectIds.has(interaction.result.targetEffectId)) {
            errors.push(`Interaction '${interaction.id}': unknown target effect '${interaction.result.targetEffectId}'`);
        }
    }
    return errors;
}
