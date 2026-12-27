/**
 * Blacksmith encounter presenter — maps the engine session
 * (`axiomancer-mechanics` World/Blacksmith) onto a render-ready
 * view-model. Pure: no store writes, no rolls,
 * no rule decisions.
 *
 * The bench lays every die open, six faces each. The engine keeps counts of
 * faces and not their places, so the places are drawn here: the faces a player
 * tapped (`BenchTaps`) turn over where they lie, and any work with no tap on
 * record takes the first face that fits. Which faces stand up to be worked is
 * the engine's say (`validateDieGear`, `ANVIL_VERB_PRICING`): a face stands
 * when its trade would be taken, and a flat one names why not aloud.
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
    blacksmithBillCount,
    blacksmithBillLineA11y,
    blacksmithBillToggleA11y,
    blacksmithFaceA11y,
    blacksmithHolesA11y,
    blacksmithTradeA11y,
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
    /** Verb + target: e.g. `swap:die-gear-heart-rich-payload`, `upgrade`. */
    id: string;
    verb: 'swap' | 'upgrade';
    /** The die the verb works; null for the card upgrade. */
    color: DieGearColor | null;
    label: string;
    price: number;
    enabled: boolean;
    /** What the verb buys, in a few words; '' on a SWAP, whose row prints the faces it installs. */
    effect: string;
    /** Loud reason when `!enabled`; '' when takeable. */
    reason: string;
}

/** What one face of a die pays, in the fight's own words. */
export type BlacksmithFaceKind = 'BOON' | 'MANA' | 'MISS';

/** One face as it lies on the bench. */
export interface BlacksmithFaceVM {
    kind: BlacksmithFaceKind;
    /** What a tap does; null for a face that lies flat and does nothing. */
    work: 'hone' | 'temper' | null;
    /** The dark face that must stay on every die. */
    nailed: boolean;
    a11yLabel: string;
}

/** One die open on the bench. */
export interface BlacksmithDieVM {
    color: DieGearColor;
    label: string;
    /** Six, in the places they lie. The last is the nailed one. */
    faces: readonly BlacksmithFaceVM[];
    /** How many BOON faces the die takes, and how many it has. */
    holes: number;
    filled: number;
    holesA11y: string;
}

/** One of the strip's two trades. */
export interface BlacksmithTradeVM {
    verb: 'hone' | 'temper';
    price: number;
    /** The purse can't cover it: the price turns red. */
    short: boolean;
    /** No die on the bench can take it any more. */
    finished: boolean;
    a11yLabel: string;
}

/** The faces a player tapped on each die, in order: one place for each work on it, `NO_TAP` where none is on record. */
export type BenchTaps = Partial<Record<DieGearColor, readonly number[]>>;

/** A work whose face nobody tapped here: a new fitting, or one done before the screen opened. */
const NO_TAP = -1;

/** The taps with `place` recorded for the next work on `color`, each kept beside the work it belongs to. */
export function withBenchTap(
    taps: BenchTaps,
    session: BlacksmithSession,
    color: DieGearColor,
    place: number,
): BenchTaps {
    const works = session.work.filter(w => 'color' in w && w.color === color);
    return { ...taps, [color]: [...works.map((_, i) => taps[color]?.[i] ?? NO_TAP), place] };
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
    /** Its works, on the folded bill ("x2"); '' for the card and the iron, which hold one. */
    count: string;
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
    openA11y: string;
    foldA11y: string;
    buttonLabel: string;
    buttonA11y: string;
}

export interface BlacksmithVM {
    active: boolean;
    phase: BlacksmithSession['phase'] | 'none';
    /** The smith's line, standing where the dropped intro step stood. */
    smithLine: string;
    trades: readonly BlacksmithTradeVM[];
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

// ---------------------------------------------------------------------------
// Composition
// ---------------------------------------------------------------------------

const EMPTY_BILL: BlacksmithBillVM = Object.freeze({
    lines: Object.freeze([]),
    total: 0,
    openA11y: blacksmithBillToggleA11y(false, 0),
    foldA11y: blacksmithBillToggleA11y(true, 0),
    buttonLabel: BLACKSMITH_LEAVE,
    buttonA11y: BLACKSMITH_LEAVE_A11Y,
});

const EMPTY_VM: BlacksmithVM = Object.freeze({
    active: false,
    phase: 'none',
    smithLine: BLACKSMITH_SMITH_LINE,
    trades: Object.freeze([]),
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

/** A die's six faces with no tap on record: BOON, then MANA, then MISS. */
function sortedFaces(gear: UpgradeableDieGear): BlacksmithFaceKind[] {
    return [
        ...Array<BlacksmithFaceKind>(gear.specialFaces).fill('BOON'),
        ...Array<BlacksmithFaceKind>(gear.manaFaces).fill('MANA'),
        ...Array<BlacksmithFaceKind>(dieGearMissFaces(gear)).fill('MISS'),
    ];
}

/** The nailed face lies last. */
const isLastPlace = (place: number, faces: readonly unknown[]) => place === faces.length - 1;

/**
 * Where a die's faces lie: the way it came in, with each work turning over the
 * face that was tapped for it.
 */
function lieOfFaces(s: BlacksmithSession, color: DieGearColor, taps: readonly number[]): BlacksmithFaceKind[] {
    const works = s.work.flatMap(w => ('color' in w && w.color === color ? [w] : []));
    let faces = sortedFaces(works[0]?.before ?? s.rail[color]);
    works.forEach((work, i) => {
        if (work.verb === 'swap') {
            faces = sortedFaces(works[i + 1]?.before ?? s.rail[color]);
            return;
        }
        const [from, to] = work.verb === 'hone' ? (['MISS', 'MANA'] as const) : (['MANA', 'BOON'] as const);
        const tapped = taps[i];
        const at = tapped !== undefined && !isLastPlace(tapped, faces) && faces[tapped] === from
            ? tapped
            : faces.indexOf(from);
        faces = faces.map((kind, place) => (place === at ? to : kind));
    });
    return faces;
}

/** Combine a cap reason with the affordability reason into one loud line. */
function offerReason(capReason: string | null, affordable: boolean, price: number): string {
    if (capReason) return capReason;
    if (!affordable) return `costs ${price}${CURRENCY_SUFFIX} — you can't cover it`;
    return '';
}

/** Why a die can't take one more hone or temper, or null when it can. The purse is asked apart. */
function workRefusal(gear: UpgradeableDieGear, color: DieGearColor, verb: 'hone' | 'temper'): string | null {
    if (verb === 'hone') return validateDieGear({ ...gear, manaFaces: gear.manaFaces + 1 }, color);
    if (gear.manaFaces < 1) return 'no mana face to upgrade';
    return validateDieGear(
        { ...gear, specialFaces: gear.specialFaces + 1, manaFaces: gear.manaFaces - 1 },
        color,
    );
}

/** One die as it lies open on the bench. */
function dieVM(s: BlacksmithSession, color: DieGearColor, taps: readonly number[]): BlacksmithDieVM {
    const gear = s.rail[color];
    const label = COLOR_LABELS[color];
    const reasonFor = (verb: 'hone' | 'temper') => offerReason(
        workRefusal(gear, color, verb), ANVIL_VERB_PRICING[verb] <= s.budget, ANVIL_VERB_PRICING[verb],
    );
    const reasons = { hone: reasonFor('hone'), temper: reasonFor('temper') };
    const holes = dieSpecialCap(color);
    return {
        color,
        label,
        faces: lieOfFaces(s, color, taps).map((kind, place, faces) => {
            const nailed = isLastPlace(place, faces) && kind === 'MISS';
            const verb = kind === 'BOON' || nailed ? null : kind === 'MISS' ? 'hone' : 'temper';
            const reason = verb ? reasons[verb] : '';
            const work = reason === '' ? verb : null;
            return {
                kind,
                work,
                nailed,
                a11yLabel: blacksmithFaceA11y({
                    die: label,
                    place: place + 1,
                    kind,
                    work,
                    price: work ? ANVIL_VERB_PRICING[work] : 0,
                    nailed,
                    reason,
                }),
            };
        }),
        holes,
        filled: gear.specialFaces,
        holesA11y: blacksmithHolesA11y(gear.specialFaces, holes),
    };
}

/** The strip: both trades, their prices, and whether the purse and the dice still allow them. */
function tradesVM(s: BlacksmithSession): BlacksmithTradeVM[] {
    return (['hone', 'temper'] as const).map(verb => {
        const price = ANVIL_VERB_PRICING[verb];
        const short = price > s.budget;
        return {
            verb,
            price,
            short,
            finished: DIE_GEAR_COLORS.every(color => workRefusal(s.rail[color], color, verb) !== null),
            a11yLabel: blacksmithTradeA11y(verb, price, short),
        };
    });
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
        wears: Partial<Pick<BlacksmithBillLineVM, 'color' | 'cardId' | 'pieceId' | 'count'>>,
    ): BlacksmithBillLineVM => ({
        id: line.id,
        text,
        cost: line.cost,
        count: '',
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
        { color: line.id, count: blacksmithBillCount(line.honed + line.tempered + line.swapped) },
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
        openA11y: blacksmithBillToggleA11y(false, total),
        foldA11y: blacksmithBillToggleA11y(true, total),
        buttonLabel: blacksmithPayLabel(total),
        buttonA11y: blacksmithPayA11y(total),
    };
}

/**
 * Compose the forge screen's view-model from the engine session.
 *
 * @param state - the blacksmith slice (`session === null` means no visit), the
 *   node underfoot for the smith's lines, and the player for where his iron lands.
 * @param taps - the faces tapped on the bench this visit, so a worked face
 *   turns over where it lies.
 * @returns the render-ready `BlacksmithVM`, or the inactive `EMPTY_VM`. Carries
 *   the smith's line so no forge copy lives in the screen.
 */
export function selectBlacksmithVM(
    state: Pick<AppStoreState, 'blacksmith'> & {
        world?: { currentMap?: { currentNode?: string } } | null;
        player?: Character | null;
    },
    taps: BenchTaps = {},
): BlacksmithVM {
    const s = state.blacksmith?.session;
    if (!s) return EMPTY_VM;

    const budget = s.budget;

    const dice = DIE_GEAR_COLORS.map(color => dieVM(s, color, taps[color] ?? []));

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
        trades: tradesVM(s),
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
