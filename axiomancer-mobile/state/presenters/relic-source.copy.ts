/**
 * Item-reward eyebrows naming where a relic came from (phase LR1c), in the
 * Rulebook voice: each says exactly which act paid the relic.
 */

/** The eyebrow for an item a completed quest pays. */
export function questRewardSource(questName: string): string {
    return `PAYMENT FOR ${questName.toUpperCase()}`;
}

/** The eyebrow for the piece a spared foe's mercy pays. */
export function spareGearSource(foeName: string): string {
    return `FOR SPARING ${foeName.toUpperCase()}`;
}

/** The eyebrow for the relic a won elite fight drops. */
export function eliteDropSource(eliteName: string): string {
    return `TAKEN FROM ${eliteName.toUpperCase()}`;
}
