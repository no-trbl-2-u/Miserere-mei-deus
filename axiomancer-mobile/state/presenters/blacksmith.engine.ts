/**
 * Blacksmith encounter presenter — maps the engine session
 * (`axiomancer-mechanics` World/Blacksmith) onto a render-ready
 * view-model. Pure: no store writes, no rolls,
 * no rule decisions.
 *
 * The forge screen's job is to render, per die, the HONE / TEMPER offers
 * with their shilling prices (`ANVIL_VERB_PRICING`), and
 * the swap offers — each carrying an `enabled` flag AND, when disabled, the
 * LOUD reason (owner-UI doctrine: an illegal or unaffordable action is
 * greyed AND named, never a silent no-op). The reason strings are the SAME
 * cap authority the engine's refusal card uses (`validateDieGear`), so the
 * greyed-offer copy and the refusal-card copy always agree.
 *
 * The bill is the engine's own (`billOf`): a line for each die worked, one for
 * the card and one for the iron, the price of each, and what the one button
 * under it says.
 *
 * The card upgrade (Phase UP1e) follows the same doctrine: its offer's
 * reason is the engine's own `blacksmithCardUpgradeRefusal`, and the pick
 * step hands the shared upgrade screen the rows the rest site uses.
 *
 * The smith's iron does the same with `blacksmithIronRefusal`; where the iron
 * lands is read off `applyIronTrade` run on the player, not decided here.
 */

import {
    ANVIL_VERB_PRICING,
    applyIronTrade,
    billOf,
    billTotal,
    blacksmithCardUpgradeRefusal,
    blacksmithIronRefusal,
    getEquipmentPieceById,
    getCardById,
    validateDieGear,
    dieGearMissFaces,
    dieSpecialCap,
    DIE_GEAR_COLORS,
} from '@mechanics';
import type {
    BlacksmithBillLine,
    BlacksmithBillLineId,
    BlacksmithSession,
    Character,
    DieGearColor,
    DieGearRail,
    IronTrade,
    UpgradeableDieGear,
} from '@mechanics';
import type { AppStoreState } from '@/state/store';
import {
    BLACKSMITH_CARD_UPGRADE_EFFECT,
    BLACKSMITH_SMITH_LINE,
    blacksmithSmithLine,
    BLACKSMITH_CARD_UPGRADE_LABEL,
    blacksmithCardUpgradePriceLine,
    BLACKSMITH_IRON_CARRIED,
    BLACKSMITH_IRON_LINES,
    BLACKSMITH_IRON_WORN,
    BLACKSMITH_LEAVE,
    BLACKSMITH_LEAVE_A11Y,
    blacksmithBillLineA11y,
    blacksmithCardBillLine,
    blacksmithDieBillLine,
    blacksmithIronBillLine,
    blacksmithIronConfirmLine,
    blacksmithIronLandingLine,
    blacksmithIronPrice,
    blacksmithPayA11y,
    blacksmithPayLabel,
    blacksmithUndoDieA11y,
    blacksmithUndoLineA11y,
} from './blacksmith.copy';
import { cardUpgradeRowsVM, type CardUpgradeRowVM } from './card-upgrade.engine';

// ---------------------------------------------------------------------------
// VM shapes
// ---------------------------------------------------------------------------

/** One offered upgrade action: its price, whether it is takeable, and why not. */
export interface BlacksmithOfferVM {
    /** Verb + target: e.g. `hone:heart`, `swap:die-gear-heart-rich-payload`, `upgrade`. */
    id: string;
    verb: 'hone' | 'temper' | 'swap' | 'upgrade';
    /** The die the verb works; null for the card upgrade. */
    color: DieGearColor | null;
    label: string;
    price: number;
    enabled: boolean;
    /**
     * What the verb BUYS, in the screen's own face words
     * (`MISS face → MANA`). HONE and TEMPER are the smith's vocabulary, not
     * the game's; the offer now states its trade instead of naming it.
     * '' on a SWAP, whose row already prints the face read it installs.
     */
    effect: string;
    /** Loud reason when `!enabled`; '' when takeable. */
    reason: string;
}

/** One face of a die in the cross net: what it pays, in the screen's face words. */
export type BlacksmithFaceKind = 'BOON' | 'MANA' | 'MISS';

/** A single die's current face table + its two service offers. */
export interface BlacksmithDieVM {
    color: DieGearColor;
    label: string;
    specialFaces: number;
    manaFaces: number;
    missFaces: number;
    /** Compact face read, e.g. "1 BOON · 2 MANA · 3 MISS". */
    faceSummary: string;
    /**
     * The six faces in net order: BOON faces first, then MANA, then MISS (the
     * cross net draws the first one up, the next three across, the last two
     * below).
     */
    faces: readonly BlacksmithFaceKind[];
    hone: BlacksmithOfferVM;
    temper: BlacksmithOfferVM;
}

/** A swap offer (a variant gear piece for its die). */
export interface BlacksmithSwapVM {
    offer: BlacksmithOfferVM;
    name: string;
    /** The face read the swap would install. */
    faceSummary: string;
}

/** One weapon the player may hand the smith. */
export interface BlacksmithIronWeaponVM {
    weaponId: string;
    name: string;
    worn: boolean;
    /** Where it is now: worn, or in the satchel. */
    where: string;
}

/** The trade as picked: what is handed over and what comes back. */
export interface BlacksmithIronTradeVM {
    /** Both pieces named, and his keeping yours. */
    confirmLine: string;
    /** Whether the iron will be worn or packed; '' when the engine would refuse. */
    landingLine: string;
}

/** The smith's own iron on this visit; null where he sells none. */
export interface BlacksmithIronVM {
    pieceId: string;
    name: string;
    /** The piece's item text. */
    text: string;
    priceLine: string;
    enabled: boolean;
    /** Loud reason when `!enabled`; '' when takeable. */
    reason: string;
    /** What the smith says when asked; '' for a smith with no line. */
    keeperLine: string;
    weapons: readonly BlacksmithIronWeaponVM[];
    /** The picked trade, or null before a weapon is picked. */
    trade: BlacksmithIronTradeVM | null;
}

/** A refusal, as the smith says it. */
export interface BlacksmithRefusalVM {
    title: string;
    body: string;
    reason: string;
}

/** One line of the bill. */
export interface BlacksmithBillLineVM {
    id: BlacksmithBillLineId;
    text: string;
    cost: number;
    /** The die the line belongs to; null for the card and the iron. */
    color: DieGearColor | null;
    /** The upgraded card, whose painting the line wears; null for the rest. */
    cardId: string | null;
    /** The iron's piece, whose picture the line wears; null for the rest. */
    pieceId: string | null;
    a11yLabel: string;
    /** What its cross takes back, read aloud. */
    undoA11y: string;
}

/** Everything bought and not yet paid for, and the one way out. */
export interface BlacksmithBillVM {
    lines: readonly BlacksmithBillLineVM[];
    total: number;
    buttonLabel: string;
    buttonA11y: string;
}

export interface BlacksmithVM {
    active: boolean;
    phase: BlacksmithSession['phase'] | 'none';
    /** The smith's line, standing where the dropped intro step stood. */
    smithLine: string;
    /** One line decoding the `1 BOON · 2 MANA · 3 MISS` read. */
    faceKey: string;
    /** The purse, less what stands on the bill. */
    budget: number;
    dice: readonly BlacksmithDieVM[];
    swaps: readonly BlacksmithSwapVM[];
    /** The card upgrade offer (Phase UP1e): once a visit, its price, and why not. */
    cardUpgrade: BlacksmithOfferVM | null;
    /** The shared upgrade screen's rows, in the `upgrade-pick` phase only. */
    upgradeRows: readonly CardUpgradeRowVM[] | null;
    /** The anvil's price line above the upgrade screen's list. */
    upgradePriceLine: string;
    iron: BlacksmithIronVM | null;
    refusal: BlacksmithRefusalVM | null;
    bill: BlacksmithBillVM;
}

const COLOR_LABELS: Record<DieGearColor, string> = Object.freeze({
    heart: 'HEART',
    body: 'BODY',
    mind: 'MIND',
    wild: 'WILD',
});

/**
 * Shilling suffix for forge prices.
 *
 * The forge prices everything in SHILLINGS (`ANVIL_VERB_PRICING`). `◆` is
 * the combat board's CONVICTION mark, so it is not used here. The unit is
 * spelled out, as the village stalls print their prices (`12 SHILLINGS`), so
 * the two shops agree.
 */
const CURRENCY_SUFFIX = ' SHILLINGS';

/**
 * The legend for the per-die face read.
 *
 * Each die prints `1 BOON · 2 MANA · 3 MISS` and nothing said what those
 * three words are worth. Straight off the engine's face semantics
 * (`combat.upgradeable-dice.ts`): a MANA face powers one paid line of its
 * colour, a BOON powers a card AND fires the worn weapon's special, a MISS is
 * dead.
 */
const FACE_KEY =
    'MANA pays for a card in its colour. BOON pays for a card and fires '
    + 'your weapon\'s special. MISS pays nothing.';

/** The trade each verb makes, in the same face words. */
const HONE_EFFECT = 'MISS face → MANA';
const TEMPER_EFFECT = 'MANA face → BOON';

// ---------------------------------------------------------------------------
// Composition
// ---------------------------------------------------------------------------

const EMPTY_BILL: BlacksmithBillVM = Object.freeze({
    lines: Object.freeze([]),
    total: 0,
    buttonLabel: BLACKSMITH_LEAVE,
    buttonA11y: BLACKSMITH_LEAVE_A11Y,
});

const EMPTY_VM: BlacksmithVM = Object.freeze({
    active: false,
    phase: 'none',
    smithLine: BLACKSMITH_SMITH_LINE,
    faceKey: FACE_KEY,
    budget: 0,
    dice: Object.freeze([]),
    swaps: Object.freeze([]),
    cardUpgrade: null,
    upgradeRows: null,
    upgradePriceLine: blacksmithCardUpgradePriceLine(ANVIL_VERB_PRICING.upgrade),
    iron: null,
    refusal: null,
    bill: EMPTY_BILL,
});

export function selectHasActiveBlacksmith(state: Pick<AppStoreState, 'blacksmith'>): boolean {
    return state.blacksmith?.session != null;
}

function faceSummary(gear: UpgradeableDieGear): string {
    const miss = dieGearMissFaces(gear);
    return `${gear.specialFaces} BOON · ${gear.manaFaces} MANA · ${miss} MISS`;
}

/** The six faces in net order (BOON, MANA, MISS). */
function faceNet(gear: UpgradeableDieGear): BlacksmithFaceKind[] {
    return [
        ...Array<BlacksmithFaceKind>(gear.specialFaces).fill('BOON'),
        ...Array<BlacksmithFaceKind>(gear.manaFaces).fill('MANA'),
        ...Array<BlacksmithFaceKind>(dieGearMissFaces(gear)).fill('MISS'),
    ];
}

/** Combine a cap reason with the affordability reason into one loud line. */
function offerReason(capReason: string | null, affordable: boolean, price: number): string {
    if (capReason) return capReason;
    if (!affordable) return `costs ${price}${CURRENCY_SUFFIX} — you can't cover it`;
    return '';
}

/**
 * Build the HONE offer for one die.
 *
 * @param rail - the session's current die gear, one entry per colour.
 * @param color - which die the offer is for.
 * @param budget - the visit's spendable shillings, for the afford check.
 * @returns the offer VM: price, whether it is takeable, the LOUD reason when
 *   it is not, and the trade it makes in face words.
 */
function honeOffer(rail: DieGearRail, color: DieGearColor, budget: number): BlacksmithOfferVM {
    const gear = rail[color];
    const price = ANVIL_VERB_PRICING.hone;
    const candidate: UpgradeableDieGear = { ...gear, manaFaces: gear.manaFaces + 1 };
    const capReason = validateDieGear(candidate, color);
    const affordable = price <= budget;
    const reason = offerReason(capReason, affordable, price);
    return {
        id: `hone:${color}`,
        verb: 'hone',
        color,
        label: 'HONE',
        price,
        enabled: reason === '',
        effect: HONE_EFFECT,
        reason,
    };
}

/**
 * Build the TEMPER offer for one die.
 *
 * @param rail - the session's current die gear, one entry per colour.
 * @param color - which die the offer is for.
 * @param budget - the visit's spendable shillings, for the afford check.
 * @returns the offer VM, same contract as `honeOffer` — including the face-word
 *   trade line.
 */
function temperOffer(rail: DieGearRail, color: DieGearColor, budget: number): BlacksmithOfferVM {
    const gear = rail[color];
    const price = ANVIL_VERB_PRICING.temper;
    const affordable = price <= budget;
    let capReason: string | null;
    if (gear.manaFaces < 1) {
        capReason = 'no mana face to upgrade';
    } else {
        capReason = validateDieGear(
            { ...gear, specialFaces: gear.specialFaces + 1, manaFaces: gear.manaFaces - 1 },
            color,
        );
    }
    const reason = offerReason(capReason, affordable, price);
    return {
        id: `temper:${color}`,
        verb: 'temper',
        color,
        label: 'TEMPER',
        price,
        enabled: reason === '',
        effect: TEMPER_EFFECT,
        reason,
    };
}

function cardName(cardId: string): string {
    return getCardById(cardId)?.name ?? cardId;
}

/**
 * Build the card upgrade offer. Its reason is the engine's own refusal
 * (`blacksmithCardUpgradeRefusal`), so the greyed offer and the refusal card
 * say the same thing.
 */
function cardUpgradeOffer(s: BlacksmithSession): BlacksmithOfferVM {
    const reason = blacksmithCardUpgradeRefusal(s) ?? '';
    return {
        id: 'upgrade',
        verb: 'upgrade',
        color: null,
        label: BLACKSMITH_CARD_UPGRADE_LABEL,
        price: ANVIL_VERB_PRICING.upgrade,
        enabled: reason === '',
        effect: BLACKSMITH_CARD_UPGRADE_EFFECT,
        reason,
    };
}

function pieceName(pieceId: string): string {
    return getEquipmentPieceById(pieceId)?.name ?? pieceId;
}

/** The weapon handed over, by the name the offer lists it under. */
function handedName(s: BlacksmithSession, given: IronTrade['given']): string {
    return s.iron?.weapons.find(w => w.weaponId === given.weaponId && w.worn === given.worn)?.name
        ?? pieceName(given.weaponId);
}

function ironTradeVM(s: BlacksmithSession, player: Character | null): BlacksmithIronTradeVM | null {
    const offer = s.iron;
    const given = s.ironGiven;
    if (!offer || !given) return null;
    const givenName = handedName(s, given);
    const name = pieceName(offer.pieceId);
    const trade: IronTrade = { pieceId: offer.pieceId, price: offer.price, given };
    const result = player ? applyIronTrade(player, trade) : null;
    return {
        confirmLine: blacksmithIronConfirmLine(givenName, name, offer.price),
        landingLine: result?.ok
            ? blacksmithIronLandingLine(name, result.player.equipment.weapon?.id === offer.pieceId)
            : '',
    };
}

function ironVM(
    s: BlacksmithSession,
    player: Character | null,
    nodeId: string | undefined,
): BlacksmithIronVM | null {
    const offer = s.iron;
    if (!offer) return null;
    const reason = blacksmithIronRefusal(s) ?? '';
    return {
        pieceId: offer.pieceId,
        name: pieceName(offer.pieceId),
        text: getEquipmentPieceById(offer.pieceId)?.description ?? '',
        priceLine: blacksmithIronPrice(offer.price),
        enabled: reason === '',
        reason,
        keeperLine: (nodeId ? BLACKSMITH_IRON_LINES[nodeId] : undefined) ?? '',
        weapons: offer.weapons.map(w => ({
            ...w,
            where: w.worn ? BLACKSMITH_IRON_WORN : BLACKSMITH_IRON_CARRIED,
        })),
        trade: ironTradeVM(s, player),
    };
}

function billLineVM(s: BlacksmithSession, line: BlacksmithBillLine): BlacksmithBillLineVM {
    const vm = (
        text: string,
        undoA11y: string,
        wears: Partial<Pick<BlacksmithBillLineVM, 'color' | 'cardId' | 'pieceId'>>,
    ): BlacksmithBillLineVM => ({
        id: line.id,
        text,
        cost: line.cost,
        color: null,
        cardId: null,
        pieceId: null,
        a11yLabel: blacksmithBillLineA11y(text, line.cost),
        undoA11y,
        ...wears,
    });
    if (line.id === 'card') {
        const { fromCardId, toCardId } = line.cardUpgrade;
        return vm(
            blacksmithCardBillLine(cardName(fromCardId), cardName(toCardId)),
            blacksmithUndoLineA11y('card', line.cost),
            { cardId: toCardId },
        );
    }
    if (line.id === 'iron') {
        const { pieceId, given } = line.ironTrade;
        return vm(
            blacksmithIronBillLine(pieceName(pieceId), handedName(s, given)),
            blacksmithUndoLineA11y('iron', line.cost),
            { pieceId },
        );
    }
    return vm(
        blacksmithDieBillLine(line.id, line),
        blacksmithUndoDieA11y(line.id, line.last.verb, line.last.cost),
        { color: line.id },
    );
}

/** The bill as the engine keeps it, and the words on the button that pays it. */
function billVM(s: BlacksmithSession): BlacksmithBillVM {
    const lines = billOf(s);
    if (lines.length === 0) return EMPTY_BILL;
    const total = billTotal(s);
    return {
        lines: lines.map(line => billLineVM(s, line)),
        total,
        buttonLabel: blacksmithPayLabel(total),
        buttonA11y: blacksmithPayA11y(total),
    };
}

/**
 * Compose the forge screen's view-model from the engine session.
 *
 * @param state - the blacksmith slice (`session === null` means no visit), the
 *   node underfoot for the smith's lines, and the player for where his iron lands.
 * @returns the render-ready `BlacksmithVM`, or the inactive `EMPTY_VM`. Carries
 *   the smith's line and the face-read key so
 *   no forge copy lives in the screen; every other field is unchanged.
 */
export function selectBlacksmithVM(
    state: Pick<AppStoreState, 'blacksmith'> & {
        world?: { currentMap?: { currentNode?: string } } | null;
        player?: Character | null;
    },
): BlacksmithVM {
    const s = state.blacksmith?.session;
    if (!s) return EMPTY_VM;

    const budget = s.budget;

    const dice: BlacksmithDieVM[] = DIE_GEAR_COLORS.map(color => {
        const gear = s.rail[color];
        return {
            color,
            label: COLOR_LABELS[color],
            specialFaces: gear.specialFaces,
            manaFaces: gear.manaFaces,
            missFaces: dieGearMissFaces(gear),
            faceSummary: faceSummary(gear),
            faces: faceNet(gear),
            hone: honeOffer(s.rail, color, budget),
            temper: temperOffer(s.rail, color, budget),
        };
    });

    const swaps: BlacksmithSwapVM[] = s.variants.map(v => {
        const color = v.gear.dieColor as DieGearColor;
        const price = v.price ?? ANVIL_VERB_PRICING.swap;
        const capReason = validateDieGear(v.gear, color);
        const affordable = price <= budget;
        const reason = offerReason(capReason, affordable, price);
        return {
            offer: {
                id: `swap:${v.id}`,
                verb: 'swap',
                color,
                label: 'SWAP',
                price,
                enabled: reason === '',
                effect: '',
                reason,
            },
            name: v.name,
            faceSummary: faceSummary(v.gear),
        };
    });

    const iron = ironVM(s, state.player ?? null, state.world?.currentMap?.currentNode);

    return {
        active: true,
        phase: s.phase,
        // The forge's own smith, by the node the player stands on.
        smithLine: blacksmithSmithLine(state.world?.currentMap?.currentNode),
        faceKey: FACE_KEY,
        budget,
        dice,
        swaps,
        cardUpgrade: cardUpgradeOffer(s),
        upgradeRows: s.phase === 'upgrade-pick' ? cardUpgradeRowsVM(state.player, s.upgradableCardIds, s.deckCardIds) : null,
        upgradePriceLine: blacksmithCardUpgradePriceLine(ANVIL_VERB_PRICING.upgrade),
        iron,
        refusal: s.card === null ? null : { title: s.card.title, body: s.card.body, reason: s.card.reason },
        bill: billVM(s),
    };
}

// Re-export the cap helper the screen uses for a quick per-die legality hint
// (kept here so the screen imports one presenter module, not the engine).
export { dieSpecialCap };
