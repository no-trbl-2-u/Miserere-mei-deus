/**
 * The anvil's card-upgrade copy (Phase UP1e). The die verbs' copy predates
 * this file and lives beside them in `blacksmith.engine.ts`; the shared
 * upgrade screen's own copy is `card-upgrade.copy.ts`.
 */

export const BLACKSMITH_CARD_SECTION_LABEL = 'YOUR CARDS';
export const BLACKSMITH_CARD_UPGRADE_LABEL = 'UPGRADE A CARD';
export const BLACKSMITH_CARD_UPGRADE_EFFECT = 'one card a visit, its numbers up';
export const BLACKSMITH_CARD_UPGRADE_BACK = 'NOT THIS ONE';

/** The anvil's price, shown above the shared upgrade screen's list. */
export function blacksmithCardUpgradePriceLine(price: number): string {
    return `The smith works one card a visit, for ${price} shillings.`;
}

/** The result chip and the ledger chip: the card before and after. */
export function blacksmithUpgradedChip(fromName: string, toName: string): string {
    return `UPGRADED: ${fromName} → ${toName}`;
}

/**
 * The smith's line over the buttons. The forge opens straight onto the work
 * screen (168.5), so this line stands where the intro step's speech stood.
 * This one is for a forge with no smith of its own: true at any anvil.
 */
export const BLACKSMITH_SMITH_LINE = 'The smith looks at your dice before he looks at you, and names the work before the price.';

/**
 * Each Act 1 village's smith, by the village's node (the story overview's
 * casts). A smith on the cast speaks inside the telling (the People); the
 * walled manor's smith has no name, so the Narrator tells him.
 */
export const BLACKSMITH_SMITH_LINES: Readonly<Record<string, string>> = Object.freeze({
    // The Breakwater's harbour town.
    'bw-t4': 'Osric Kell says, Set it down. He does not look up. He forged the chain the lamp went away on, and the town paid him for every link.',
    // The Breakwater's walled manor.
    'bw-m5': 'The smith forged the grate at the keep gate for the town\'s shilling. A serjeant passes bread through it to his son each night now. The smith names no price, and keeps his eyes on his hands.',
    // The Charcoal Wood's well.
    'cw-18': 'Amos Wray says, Good heat. He works your iron on the burners\' charcoal and pays them by the sack, and he has never once asked what they cut to make it.',
    // The Beacon Crags' falls.
    'bc-12': 'Jory Hale says, Twelve nails to a boot and three to the heel. The cold is my best customer. I shod a lad for the stair last week. I knew, and I charged him the full count.',
    // The Lantern Deep's forge.
    'ld-14': 'Ivo Bask says, Two thousand and six. That is the cradle on the anvil. He stamps each one for the Creditor while it is still soft, so the number can never be filed away.',
});

/** The smith's line at the forge on `nodeId`; the line for any anvil off the table. */
export function blacksmithSmithLine(nodeId: string | null | undefined): string {
    return (nodeId ? BLACKSMITH_SMITH_LINES[nodeId] : undefined) ?? BLACKSMITH_SMITH_LINE;
}
