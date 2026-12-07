import type { EffectInteraction } from './interactions';

export const EFFECT_INTERACTIONS: EffectInteraction[] = [];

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
