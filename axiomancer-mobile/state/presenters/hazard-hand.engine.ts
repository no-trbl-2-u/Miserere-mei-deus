/**
 * The hazard hand: the moves behind the two-column puzzle screen, as pure
 * functions over the puzzle session. A card has two halves, the free one and
 * the one a die pays for. A first touch previews a half and changes nothing;
 * a second plays it; a touch on a played card takes it back, unless its half
 * did something at once. Every play is a run of the session's own moves, so
 * the solver, the bots and the curve read the same game.
 */

import {
    applyHazardPuzzleUnlocks,
    dieCanPowerCard,
    getHazardCardDef,
    hazardProjectedProgress,
    playHazardPuzzleMoves,
    type HazardColor,
    type HazardDieKind,
    type HazardHandEntry,
    type HazardPuzzleLayout,
    type HazardPuzzleMove,
    type HazardPuzzleSession,
    type HazardPuzzleUnlock,
} from '@mechanics';

import { hazardCardEffects, hazardDieVM, type HazardCardEffect, type HazardDieVM } from './hazard.engine';

/** The two halves of a card: `free` on the left, `die` on the right. */
export type HazardHalf = 'free' | 'die';

/** The one half that is gold: touched once, not played. */
export interface HazardHalfPick {
    uid: string;
    half: HazardHalf;
    /** The die the player dragged there; absent, the die is picked for them. */
    dieId?: string;
}

/** What a half would do if it were played now. */
export interface HazardHalfPreview {
    pick: HazardHalfPick;
    /** The die it would take; null on a free half. */
    dieId: string | null;
    /** What it adds to each total (below zero takes away). */
    change: { force: number; escape: number };
    effects: HazardCardEffect[];
    /** Playing it cannot be taken back. */
    locks: boolean;
}

const handEntry = (s: HazardPuzzleSession, uid: string): HazardHandEntry | undefined =>
    s.phase === 'playing' ? s.board.hand.find((h) => h.uid === uid) : undefined;

/**
 * The die a card's right half takes when the player names none: its own
 * colour first, else a yellow one, the leftmost of that colour. Null when no
 * die fits or the card is not in the hand.
 */
export function dieForHalf(s: HazardPuzzleSession, uid: string): string | null {
    const entry = handEntry(s, uid);
    if (!entry) return null;
    const def = getHazardCardDef(entry.cardId);
    if (def.dead) return null;
    const fits = s.board.dice.filter((d) => d.state === 'available' && dieCanPowerCard(d.kind, def));
    return (fits.find((d) => d.kind === def.kind) ?? fits[0])?.id ?? null;
}

/**
 * The session's own moves that play a half: stage, then the die, then apply
 * when the half does something at once. Null when it cannot be played.
 */
export function halfMoves(s: HazardPuzzleSession, pick: HazardHalfPick): HazardPuzzleMove[] | null {
    const entry = handEntry(s, pick.uid);
    if (!entry) return null;
    const def = getHazardCardDef(entry.cardId);
    const powered = pick.half === 'die';
    const moves: HazardPuzzleMove[] = [{ type: 'stage', uid: pick.uid }];
    if (powered) {
        const dieId = pick.dieId ?? dieForHalf(s, pick.uid);
        const die = s.board.dice.find((d) => d.id === dieId);
        if (!die || die.state !== 'available' || def.dead || !dieCanPowerCard(die.kind, def)) return null;
        moves.push({ type: 'power', uid: pick.uid, dieId: die.id });
    }
    if (hazardCardEffects(def, powered).length > 0) moves.push({ type: 'apply', uid: pick.uid });
    return moves;
}

/**
 * A first touch: what the half would do, with the session left as it is.
 * Null when the half cannot be played.
 */
export function previewHalf(s: HazardPuzzleSession, pick: HazardHalfPick): HazardHalfPreview | null {
    const moves = halfMoves(s, pick);
    if (!moves) return null;
    const before = hazardProjectedProgress(s.board);
    const after = hazardProjectedProgress(playHazardPuzzleMoves(s, moves).board);
    const power = moves.find((m) => m.type === 'power');
    const effects = hazardCardEffects(getHazardCardDef(handEntry(s, pick.uid)!.cardId), pick.half === 'die');
    return {
        pick,
        dieId: power?.type === 'power' ? power.dieId : null,
        change: { force: after.force - before.force, escape: after.escape - before.escape },
        effects,
        locks: effects.length > 0,
    };
}

/** A second touch: plays the half. A half that cannot be played returns the same session. */
export function playHalf(s: HazardPuzzleSession, pick: HazardHalfPick): HazardPuzzleSession {
    const moves = halfMoves(s, pick);
    return moves ? playHazardPuzzleMoves(s, moves) : s;
}

/** Unplays a card and gives its die back. A locked card returns the same session. */
export function takeBack(s: HazardPuzzleSession, uid: string): HazardPuzzleSession {
    return playHazardPuzzleMoves(s, [{ type: 'unstage', uid }]);
}

// ---------------------------------------------------------------------------
// The touches
// ---------------------------------------------------------------------------

/** A second touch sooner than this after the first does not play the half, so a double tap cannot lock a card. */
export const HAZARD_SECOND_TOUCH_MS = 250;

/** What a touch did: `shown` turned a half gold, `refused` found no die for it, `held` changed nothing. */
export type HazardTouchResult = 'shown' | 'played' | 'locked-in' | 'taken-back' | 'refused' | 'held';

export interface HazardTouch {
    session: HazardPuzzleSession;
    gold: HazardHalfPick | null;
    result: HazardTouchResult;
}

/**
 * One touch on a half: the first shows it, the second plays it, and any touch
 * on a played card takes it back unless it is locked.
 *
 * Inputs: `gold`, the half touched before, if any; `sinceMs`, the time since
 * that touch. Outputs: the session and the gold half after this touch.
 */
export function touchHalf(
    s: HazardPuzzleSession,
    gold: HazardHalfPick | null,
    touched: Pick<HazardHalfPick, 'uid' | 'half'>,
    sinceMs: number = HAZARD_SECOND_TOUCH_MS,
): HazardTouch {
    const played = s.phase === 'playing' ? s.board.play.find((p) => p.uid === touched.uid) : undefined;
    if (played) {
        return played.applied
            ? { session: s, gold, result: 'held' }
            : { session: takeBack(s, touched.uid), gold: null, result: 'taken-back' };
    }
    const again = gold?.uid === touched.uid && gold.half === touched.half;
    const preview = previewHalf(s, again ? gold : { uid: touched.uid, half: touched.half });
    if (!preview) return { session: s, gold, result: handEntry(s, touched.uid) ? 'refused' : 'held' };
    if (!again) return { session: s, gold: preview.pick, result: 'shown' };
    if (sinceMs < HAZARD_SECOND_TOUCH_MS) return { session: s, gold, result: 'held' };
    return { session: playHalf(s, gold), gold: null, result: preview.locks ? 'locked-in' : 'played' };
}

/** A die dragged onto a card: its right half turns gold with that die. */
export function dropDieOnCard(s: HazardPuzzleSession, gold: HazardHalfPick | null, uid: string, dieId: string): HazardTouch {
    const preview = previewHalf(s, { uid, half: 'die', dieId });
    return preview
        ? { session: s, gold: preview.pick, result: 'shown' }
        : { session: s, gold, result: 'refused' };
}

// ---------------------------------------------------------------------------
// The two columns
// ---------------------------------------------------------------------------

/** One card's fixed place, held from the first touch to the last. */
export interface HazardHandPlace {
    /** The card's place in the deal: the opening hand in order, then the reserve in the order it is drawn. */
    index: number;
    cardId: string;
    kind: HazardColor;
    /** In the opening hand, so never an unnamed place. */
    dealt: boolean;
}

export interface HazardHandColumns {
    left: HazardHandPlace[];
    right: HazardHandPlace[];
}

/** A side this long sends its next card to the other side when that one is shorter. */
const COLUMN_FULL = 4;

/**
 * Where every card of a hazard sits, its undrawn cards included: red on the
 * left, blue on the right, purple and yellow under them on the shorter side,
 * and the undrawn cards of each side at its foot. Set once, so no play and no draw moves a card to another place.
 */
export function handColumns(layout: HazardPuzzleLayout, unlocks: readonly HazardPuzzleUnlock[]): HazardHandColumns {
    const opening = applyHazardPuzzleUnlocks(layout, unlocks).hand;
    const places = [...opening, ...layout.reserve].map((cardId, index): HazardHandPlace => ({
        index,
        cardId,
        kind: getHazardCardDef(cardId).kind,
        dealt: index < opening.length,
    }));
    const left: HazardHandPlace[] = [];
    const right: HazardHandPlace[] = [];
    const shorter = () => (left.length <= right.length ? left : right);
    const put = (p: HazardHandPlace, own: HazardHandPlace[]) => {
        const full = own.length >= COLUMN_FULL && shorter() !== own;
        (full ? shorter() : own).push(p);
    };
    for (const p of places) if (p.kind === 'red') put(p, left);
    for (const p of places) if (p.kind === 'blue') put(p, right);
    for (const p of places) if (p.kind !== 'red' && p.kind !== 'blue') put(p, shorter());
    const dealtFirst = (column: HazardHandPlace[]) => [...column.filter((p) => p.dealt), ...column.filter((p) => !p.dealt)];
    return { left: dealtFirst(left), right: dealtFirst(right) };
}

// ---------------------------------------------------------------------------
// The view model
// ---------------------------------------------------------------------------

/** `gold` touched once, `used` played, `dim` not to be played now, `ready` the rest. */
export type HazardHalfState = 'ready' | 'gold' | 'used' | 'dim';

export interface HazardHalfVM {
    half: HazardHalf;
    force: number;
    escape: number;
    effects: HazardCardEffect[];
    state: HazardHalfState;
    /** The die in the half's place: the one it took, or the one a gold half would take. */
    dieKind: HazardDieKind | null;
}

/** A card's place on the table. An undrawn one says nothing of what it holds. */
export type HazardHandCardVM =
    | { state: 'undrawn'; index: number }
    | {
          state: 'open' | 'played' | 'locked';
          index: number;
          uid: string;
          cardId: string;
          name: string;
          kind: HazardColor;
          free: HazardHalfVM;
          die: HazardHalfVM;
      };

export interface HazardHandVM {
    left: HazardHandCardVM[];
    right: HazardHandCardVM[];
    /** Every die on the board in tray order, spent ones too. */
    dice: HazardDieVM[];
    toDraw: number;
    totals: { force: number; escape: number };
    /** What the gold half would change; null when nothing is gold. */
    gain: { force: number; escape: number } | null;
}

/**
 * The board's cards by their place in the deal. A puzzle has no bin, so every
 * card dealt or drawn is still in hand or in play, and a card's number grows
 * in the order it came.
 */
function entriesByPlace(s: HazardPuzzleSession): HazardHandEntry[] {
    const number = (e: HazardHandEntry) => Number(e.uid.slice(1));
    return [...s.board.hand, ...s.board.play].sort((a, b) => number(a) - number(b));
}

function halfVM(
    s: HazardPuzzleSession,
    entry: HazardHandEntry,
    half: HazardHalf,
    gold: HazardHalfPreview | null,
): HazardHalfVM {
    const def = getHazardCardDef(entry.cardId);
    const powered = half === 'die';
    const played = s.board.play.includes(entry);
    const isGold = gold?.pick.uid === entry.uid && gold.pick.half === half;
    const used = played && powered === (entry.dieId !== null);
    const dieId = !powered ? null : used ? entry.dieId : isGold ? gold.dieId : null;
    const ready = !played && halfMoves(s, { uid: entry.uid, half }) !== null;
    return {
        half,
        force: powered ? (def.fp ?? def.f) : def.f,
        escape: powered ? (def.ep ?? def.e) : def.e,
        effects: hazardCardEffects(def, powered),
        state: used ? 'used' : isGold ? 'gold' : ready ? 'ready' : 'dim',
        dieKind: s.board.dice.find((d) => d.id === dieId)?.kind ?? null,
    };
}

/**
 * The two-column screen's cards, dice and totals.
 *
 * Inputs: `s`, the puzzle session; `columns`, its hazard's `handColumns`;
 * `gold`, the half touched once, if any.
 * Outputs: every place in its column, what each half reads as, and the
 * change the gold half would make.
 */
export function selectHazardHandVM(
    s: HazardPuzzleSession,
    columns: HazardHandColumns,
    gold: HazardHalfPick | null = null,
): HazardHandVM {
    const entries = entriesByPlace(s);
    const preview = gold && previewHalf(s, gold);
    const card = (place: HazardHandPlace): HazardHandCardVM => {
        const entry = entries[place.index];
        if (!entry) return { state: 'undrawn', index: place.index };
        return {
            state: entry.applied ? 'locked' : s.board.play.includes(entry) ? 'played' : 'open',
            index: place.index,
            uid: entry.uid,
            cardId: entry.cardId,
            name: getHazardCardDef(entry.cardId).name,
            kind: place.kind,
            free: halfVM(s, entry, 'free', preview),
            die: halfVM(s, entry, 'die', preview),
        };
    };
    return {
        left: columns.left.map(card),
        right: columns.right.map(card),
        dice: s.board.dice.map(hazardDieVM),
        toDraw: s.board.drawPile.length,
        totals: hazardProjectedProgress(s.board),
        gain: preview?.change ?? null,
    };
}
