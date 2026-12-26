/**
 * Village screen copy: the counter labels and the keepers' words. Each Act 1
 * village has its own keepers (the story overview's casts): their lines are
 * in `VILLAGE_KEEPER_LINES`, keyed by the village's node, and a village not
 * on the table gets the default lines, which are true in any village. The
 * labels and the refusal reasons (the engine's, `World/Village`) are not
 * the keepers'.
 */

/** The hub (V-02b): the settlement's heading, its host, and the way out. */
export const VILLAGE_SETTLEMENT_EYEBROW = 'SETTLEMENT';
export const VILLAGE_HOST_EYEBROW = 'THE HOST';
export const VILLAGE_VOICES_LABEL = 'VOICES OF THE PLACE';
export const VILLAGE_LEAVE_LABEL = 'TAKE THE ROAD';

/** The hub's counter buttons, one per counter the village carries. */
export const VILLAGE_HUB_REST_LABEL = 'REST';
export const VILLAGE_HUB_SHOP_LABEL = 'SHOP';
export const VILLAGE_HUB_SMITH_LABEL = 'BLACKSMITH';

/** Leaving a counter's own screen returns to the hub. */
export const VILLAGE_BACK_LABEL = 'BACK TO THE VILLAGE';
export const VILLAGE_SHOP_LEAVE_LABEL = 'LEAVE THE SHOP';

/** The paid rest counter. */
export const VILLAGE_REST_LABEL = 'A BED FOR THE NIGHT';
/** The paid rest's line in a village with no keepers of its own: the Narrator. */
export const VILLAGE_REST_LINE = 'A bed with a door that bolts. It is not much, and it is paid for, and for one night that is enough.';
/** The innkeeper's line on the paid rest's own screen, in a village with no keepers of its own. */
export const VILLAGE_INNKEEPER_EYEBROW = 'THE INNKEEPER';
export const VILLAGE_INNKEEPER_LINE = 'The innkeeper takes the price before the key and counts it twice. Every bed on this road is let by the night, and every night is owed for.';
export const VILLAGE_REST_BUY_LABEL = 'REST';
/** Said once a paid rest has mended a hazard's scar (T, 2026-12-26). */
export const VILLAGE_SCAR_MENDED_LINE = 'You wake whole. The old wound has closed.';

/** The shopkeeper on the Shop's own screen, in a village with no keepers of its own. */
export const VILLAGE_SHOP_TITLE = 'THE SHOP';
export const VILLAGE_SHOPKEEPER_EYEBROW = 'THE SHOPKEEPER';
export const VILLAGE_SHOPKEEPER_LINE = 'The shopkeeper names the price before the thing. Everything on the counter belonged to someone first.';

/**
 * One village's words: the innkeeper's line and the bed's line on the paid
 * rest's screen, and the shopkeeper's line on the Shop's. The smith's is
 * `BLACKSMITH_SMITH_LINES` (`blacksmith.copy.ts`).
 */
export interface VillageKeeperLines {
    innkeeper: string;
    rest: string;
    shopkeeper: string;
}

/** The lines a village not on `VILLAGE_KEEPER_LINES` gets. */
export const VILLAGE_DEFAULT_KEEPER_LINES: VillageKeeperLines = Object.freeze({
    innkeeper: VILLAGE_INNKEEPER_LINE,
    rest: VILLAGE_REST_LINE,
    shopkeeper: VILLAGE_SHOPKEEPER_LINE,
});

/**
 * Each Act 1 village's keepers, by the village's node. A keeper on the
 * story overview's cast speaks inside the telling (the People); the walled
 * manor's keepers have no names, so the Narrator tells them.
 */
export const VILLAGE_KEEPER_LINES: Readonly<Record<string, VillageKeeperLines>> = Object.freeze({
    // The Breakwater's harbour town: Hob Lathe, Verity Scole.
    'bw-t4': {
        innkeeper: 'Hob Lathe says, The bed is aired and the bolt is good. Sleep. If you hear feet in the lane after dark, it is only the town going down to the rocks.',
        rest: 'A room over the taproom, the blanket worn thin. The herring have not come two years running, and the inn smells of nothing cooking.',
        shopkeeper: 'Verity Scole says, All of it came in off the rocks. Looking is free. Asking is a penny, and you have asked.',
    },
    // The Breakwater's walled manor: the steward, unnamed.
    'bw-m5': {
        innkeeper: 'The steward lights you up the stair and asks nothing of you, not your name nor your road. He sets the candle down as if it were the last one.',
        rest: 'A bed under the manor roof, and a candle ringed with marks. The steward notes how far it burns each night and sends the sum to the keep. The guest is not told.',
        shopkeeper: 'The manor sells what it can spare on a long table under the candles. Nothing on it came off the rocks, and the steward tells you so before you ask.',
    },
    // The Charcoal Wood's well: Japheth Rook, Dorcas Fell.
    'cw-18': {
        innkeeper: 'Japheth Rook says, An hour yet to full dark. The bed is yours till first light, and the fire under it till the coals go grey. That is the night, no more.',
        rest: 'A cot over a banked fire. The warmth comes up through the boards and fails in the small hours, and you wake cold, as the whole wood wakes cold.',
        shopkeeper: 'Dorcas Fell says, This came out of the root ground by the third ring, and it was a miller\'s. That one I could not place. The unplaced are cheaper.',
    },
    // The Beacon Crags' falls: Gil Thorne, Mags Prowse.
    'bc-12': {
        innkeeper: 'Gil Thorne says, Sleep. The water keeps the wind out. It keeps the stair out too.',
        rest: 'A bed in reach of the spray, the blanket damp at the hem. Climbers sleep here the night before the stair. The sill is worn where they set their boots, and fewer come down than go up.',
        shopkeeper: 'Mags Prowse says, Every bit of this came down the stair without its owner. That rope was Red Boots. Do not ask me the price twice, I laugh at it every time.',
    },
    // The Lantern Deep's forge: Ned Carrow, Sabine Orme.
    'ld-14': {
        innkeeper: 'Ned Carrow says, The bed is against the forge wall, the warmest in the Deep. Warmth is the one thing down here the Creditor has not thought to count. Do not tell him.',
        rest: 'A cot against the forge wall. The brick gives off its heat all night. The last one to sleep here lay too close and woke with the wall burned into his back.',
        shopkeeper: 'Sabine Orme says, One lantern, brass, pledged in the second year, not redeemed. She turns the next ticket. Not redeemed. They all read the same.',
    },
});

/** The keepers' lines for the village on `nodeId`; the default lines off the table. */
export function villageKeeperLines(nodeId: string | null | undefined): VillageKeeperLines {
    return (nodeId ? VILLAGE_KEEPER_LINES[nodeId] : undefined) ?? VILLAGE_DEFAULT_KEEPER_LINES;
}

/**
 * What a shopkeeper says over the one armor only she sells, by her village's
 * node; a village off the table sells none.
 */
export const VILLAGE_IRON_ARMOR_LINES: Readonly<Record<string, string>> = Object.freeze({
    'bw-t4': "Verity Scole says, A salvor's harness. Carry more. What you leave on the rocks you pay for.",
    'bc-12': "Mags Prowse says, A brother's habit. It came down the stair without its brother.",
});

/** The card shop counter. */
export const VILLAGE_CARD_SHOP_LABEL = 'THE CARD SHOP';
export const VILLAGE_CARD_BUY_LABEL = 'BUY';
export const VILLAGE_CARD_SOLD_LABEL = 'SOLD';

/** The equipment counter: weapons and armor. */
export const VILLAGE_EQUIPMENT_LABEL = 'WEAPONS AND ARMOR';

/** The Shop's carousel: the CARDS / GEAR toggle and the position counter. */
export const VILLAGE_SHOP_CARDS_LABEL = 'CARDS';
export const VILLAGE_SHOP_GEAR_LABEL = 'GEAR';

/** Card removal, the card shop's second service. */
export const VILLAGE_REMOVE_LABEL = 'REMOVE A CARD';
export const VILLAGE_REMOVE_LINE = 'One card, gone for the run. The price climbs every time.';
export const VILLAGE_REMOVE_PICK_HINT = 'Tap the card to remove it.';
export const VILLAGE_REMOVE_CANCEL_LABEL = 'KEEP THEM ALL';

/** The carousel's position counter: "2 of 5". */
export function villageShopPosition(index: number, count: number): string {
    return `${index + 1} of ${count}`;
}

/** The rest counter's effect line: what the shillings buy. */
export function villageRestEffect(heal: number): string {
    return heal > 0 ? `restores ${heal} VITAE` : 'restores nothing: VITAE is full';
}

/** The removal counter's price line, with the escalation preview. */
export function villageRemovePriceLine(price: number, nextPrice: number): string {
    return `${price} SHILLINGS, THE NEXT ${nextPrice}`;
}

/** The note a used counter leaves on the screen. */
export function villageCounterNote(what: string, spent: number): string {
    return `${what} for ${spent} shillings.`;
}

/** The purse line every village screen prints: shillings and VITAE. */
export function villagePurseLine(currency: number, health: number, maxHealth: number): string {
    return `${currency} SHILLINGS · VITAE ${health}/${maxHealth}`;
}

/** The note a refused counter leaves: the engine's reason. */
export function villageRefusalNote(refusal: string): string {
    return `Refused: ${refusal}.`;
}
