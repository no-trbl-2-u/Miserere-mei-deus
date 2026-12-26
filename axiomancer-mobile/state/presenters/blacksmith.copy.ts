/**
 * The anvil's copy: the bench, the card upgrade, the smiths' lines, their iron
 * and the bill. The shared upgrade screen's own copy is `card-upgrade.copy.ts`,
 * and what a face does in a fight is `BOARD_GLOSSARY`'s.
 */

/** The three tabs. */
export const BLACKSMITH_TAB_LABELS = Object.freeze({ dice: 'DICE', card: 'CARD', iron: 'IRON' });

/** A tab, read aloud. */
export const BLACKSMITH_TAB_A11Y = Object.freeze({
    dice: 'Work your dice',
    card: 'Upgrade a card',
    iron: "The smith's iron",
});

/** The strip's two trades, read aloud. */
export function blacksmithTradeA11y(verb: 'hone' | 'temper', price: number, short: boolean): string {
    const trade = verb === 'hone' ? 'Hone a MISS face to MANA' : 'Temper a MANA face to BOON';
    return `${trade}: ${price} shillings${short ? ', more than you have left' : ''}`;
}

/** A face on the bench, read aloud: its die, what it is, and what a tap does and costs. */
export function blacksmithFaceA11y(face: {
    die: string;
    place: number;
    kind: string;
    work: 'hone' | 'temper' | null;
    price: number;
    nailed: boolean;
    reason: string;
}): string {
    const what = `${face.die} die, face ${face.place} of 6, ${face.kind}`;
    if (face.work === 'hone') return `${what}. Tap to hone it to MANA for ${face.price} shillings.`;
    if (face.work === 'temper') return `${what}. Tap to temper it to BOON for ${face.price} shillings.`;
    if (face.nailed) return `${what}. This one must stay.`;
    return face.reason === '' ? `${what}. Finished.` : `${what}. Lies flat: ${face.reason}.`;
}

/** The action that says what a face does without holding it. */
export function blacksmithFaceExplainA11y(kind: string): string {
    return `Say what ${kind} does`;
}

/** The holes beside a die, read aloud. */
export function blacksmithHolesA11y(filled: number, holes: number): string {
    return `${filled} of ${holes} BOON ${holes === 1 ? 'face' : 'faces'} made`;
}

export const BLACKSMITH_CARD_UPGRADE_LABEL = 'UPGRADE A CARD';
export const BLACKSMITH_CARD_UPGRADE_EFFECT = 'one card a visit, its numbers up';
export const BLACKSMITH_CARD_UPGRADE_BACK = 'NOT THIS ONE';

/** The anvil's price, shown above the shared upgrade screen's list. */
export function blacksmithCardUpgradePriceLine(price: number): string {
    return `The smith works one card a visit, for ${price} shillings.`;
}

/** The bill's button with nothing bought. */
export const BLACKSMITH_LEAVE = 'LEAVE';
export const BLACKSMITH_LEAVE_A11Y = 'Leave the anvil. Nothing bought.';

/** The bill's button: it pays and leaves in one tap. */
export function blacksmithPayLabel(total: number): string {
    return `PAY ${total} AND GO`;
}

/** The bill's button, read aloud. */
export function blacksmithPayA11y(total: number): string {
    return `Pay ${total} shillings and leave the anvil`;
}

/** The dice by name, on the bill. */
const BILL_DIE_NAMES = Object.freeze({ heart: 'Heart', body: 'Body', mind: 'Mind', wild: 'Wild' });

function counted(n: number, one: string): string {
    return `${n} ${one}${n === 1 ? '' : 's'}`;
}

/** A die's line on the bill: "Heart, 2 hones, 1 temper". */
export function blacksmithDieBillLine(
    color: keyof typeof BILL_DIE_NAMES,
    done: { honed: number; tempered: number; swapped: number },
): string {
    return [
        BILL_DIE_NAMES[color],
        ...(done.honed > 0 ? [counted(done.honed, 'hone')] : []),
        ...(done.tempered > 0 ? [counted(done.tempered, 'temper')] : []),
        ...(done.swapped > 0 ? [counted(done.swapped, 'new fitting')] : []),
    ].join(', ');
}

/** The card's line on the bill: before and after. */
export function blacksmithCardBillLine(fromName: string, toName: string): string {
    return `${fromName} to ${toName}`;
}

/** The iron's line on the bill: what comes back for what is handed over. */
export function blacksmithIronBillLine(piece: string, given: string): string {
    return `${piece} for your ${given}`;
}

/** How many works stand on a die's line, on the folded bill. */
export function blacksmithBillCount(n: number): string {
    return `x${n}`;
}

/** The folded bill, read aloud: what a tap on it does. */
export function blacksmithBillToggleA11y(open: boolean, total: number): string {
    return open ? 'Fold the bill' : `The bill, ${total} shillings. Tap to open it.`;
}

/** A line of the bill, read aloud. */
export function blacksmithBillLineA11y(text: string, cost: number): string {
    return `${text}: ${cost} shillings`;
}

const UNDO_DIE_WORK = Object.freeze({ hone: 'hone', temper: 'temper', swap: 'new fitting' });

/** A die line's cross, read aloud: it takes back the last thing done. */
export function blacksmithUndoDieA11y(
    color: keyof typeof BILL_DIE_NAMES,
    verb: keyof typeof UNDO_DIE_WORK,
    cost: number,
): string {
    return `Take back the last ${UNDO_DIE_WORK[verb]} on the ${color} die, ${cost} shillings back`;
}

/** The card's or the iron's cross, read aloud: the line goes whole. */
export function blacksmithUndoLineA11y(line: 'card' | 'iron', cost: number): string {
    return line === 'card'
        ? `Take back the card upgrade, ${cost} shillings back`
        : `Take back the weapon trade, ${cost} shillings back`;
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

/** The smith's own iron: the offer, the pick and the confirm. */
export const BLACKSMITH_IRON_SECTION_LABEL = "THE SMITH'S IRON";
export const BLACKSMITH_IRON_PICK_HINT = 'Choose the weapon you hand him.';
export const BLACKSMITH_IRON_WORN = 'WORN';
export const BLACKSMITH_IRON_CARRIED = 'IN THE SATCHEL';
export const BLACKSMITH_IRON_CONFIRM_TITLE = 'HAND IT OVER?';
export const BLACKSMITH_IRON_CONFIRM = 'HAND IT OVER';
export const BLACKSMITH_IRON_BACK = 'NOT THIS ONE';

/** What the smith says when you ask for his iron, by his village's node. */
export const BLACKSMITH_IRON_LINES: Readonly<Record<string, string>> = Object.freeze({
    'bw-t4': 'Osric Kell says, Leave me the old one. Iron is iron and I have none.',
    'cw-18': "Amos Wray says, A collier's rake. It keeps what is still hot. Give me yours.",
    'bc-12': 'Jory Hale says, Climbing irons. They hold on any rock and they do not forgive a slip.',
    'ld-14': 'Ivo Bask says, Two thousand and seven. This one strikes twice. Once for the cradle, once for the number.',
});

/** The offer's price: the shillings and the weapon. */
export function blacksmithIronPrice(price: number): string {
    return `${price} SHILLINGS AND A WEAPON`;
}

/** The confirm: both pieces named, and his keeping yours. */
export function blacksmithIronConfirmLine(given: string, piece: string, price: number): string {
    return `Your ${given} and ${price} shillings for the ${piece}. He keeps your ${given}.`;
}

/** Where the iron lands once paid for. */
export function blacksmithIronLandingLine(piece: string, worn: boolean): string {
    return worn ? `You will wear the ${piece}.` : `The ${piece} goes into your satchel.`;
}
