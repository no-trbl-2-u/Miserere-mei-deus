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
    type HazardPuzzleGoal,
    type HazardPuzzleLayout,
    type HazardPuzzleMove,
    type HazardPuzzleSession,
    type HazardPuzzleUnlock,
} from '@mechanics';

import {
    hazardCardEffects,
    hazardDieVM,
    hazardEffectSpoken,
    hazardStatPairLabel,
    type HazardCardEffect,
    type HazardDieVM,
} from './hazard.engine';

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
    /** The session's own moves this touch made, in order; empty when it made none. */
    moves: readonly HazardPuzzleMove[];
}

const NO_MOVES: readonly HazardPuzzleMove[] = Object.freeze([]);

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
            ? { session: s, gold, result: 'held', moves: NO_MOVES }
            : { session: takeBack(s, touched.uid), gold: null, result: 'taken-back', moves: [{ type: 'unstage', uid: touched.uid }] };
    }
    const again = gold?.uid === touched.uid && gold.half === touched.half;
    const preview = previewHalf(s, again ? gold : { uid: touched.uid, half: touched.half });
    if (!preview) return { session: s, gold, result: handEntry(s, touched.uid) ? 'refused' : 'held', moves: NO_MOVES };
    if (!again) return { session: s, gold: preview.pick, result: 'shown', moves: NO_MOVES };
    if (sinceMs < HAZARD_SECOND_TOUCH_MS) return { session: s, gold, result: 'held', moves: NO_MOVES };
    return { session: playHalf(s, gold), gold: null, result: preview.locks ? 'locked-in' : 'played', moves: halfMoves(s, gold) ?? NO_MOVES };
}

/** A die dragged onto a card: its right half turns gold with that die. */
export function dropDieOnCard(s: HazardPuzzleSession, gold: HazardHalfPick | null, uid: string, dieId: string): HazardTouch {
    const preview = previewHalf(s, { uid, half: 'die', dieId });
    return preview
        ? { session: s, gold: preview.pick, result: 'shown', moves: NO_MOVES }
        : { session: s, gold, result: 'refused', moves: NO_MOVES };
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

/** A side holding this many, or half of the cards, sends its next one to the other side when that one is shorter. */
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
    const most = Math.max(COLUMN_FULL, Math.ceil(places.length / 2));
    const shorter = () => (left.length <= right.length ? left : right);
    const put = (p: HazardHandPlace, own: HazardHandPlace[]) => {
        const full = own.length >= most && shorter() !== own;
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
    /** The half as a screen reader says it. */
    spoken: string;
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
    /** What the draw pile's place says; null once nothing is left to draw. */
    drawLabel: string | null;
    /** The goal is reached with what is played (the gold half does not count). */
    met: boolean;
    totals: { force: number; escape: number };
    /** What the gold half would change; null when nothing is gold. */
    gain: { force: number; escape: number } | null;
}

/** Words a card's name keeps small unless they open it. */
const SMALL_WORDS = new Set(['the', 'of', 'a', 'and']);

/** A card's name in upper and lower case, e.g. "Read the Wind", as a flat card prints it. */
export function hazardFlatName(name: string): string {
    return name
        .toLowerCase()
        .split(' ')
        .map((word, i) => (i > 0 && SMALL_WORDS.has(word) ? word : word.replace(/(^|-)[a-z]/g, (c) => c.toUpperCase())))
        .join(' ');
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

const DIE_WORD: Readonly<Record<HazardDieKind, string>> = { red: 'red', blue: 'blue', purple: 'purple', gold: 'yellow', hex: 'blank' };

/**
 * A half as a screen reader says it: the card, the half, its numbers, what it
 * does, the die it takes, and what a touch would do now. `wantsDie` is false on
 * a half no die could play: a card that takes none, or a round already over.
 */
function spokenHalf(
    name: string,
    half: Omit<HazardHalfVM, 'spoken'>,
    kind: HazardColor,
    takes: HazardDieKind | null,
    played: 'open' | 'played' | 'locked',
    wantsDie: boolean,
): string {
    const does = hazardEffectSpoken(half.effects);
    const said = [
        `${name}, ${half.half === 'free' ? 'free half' : `half for a ${DIE_WORD[kind]} die`}.`,
        `${hazardStatPairLabel(half.force, half.escape)}.`,
    ];
    if (does) said.push(does);
    if (half.state === 'used') {
        if (half.dieKind) said.push(`Played with a ${DIE_WORD[half.dieKind]} die.`);
        else said.push('Played.');
    } else if (played === 'open' && takes) {
        said.push(`Takes your ${DIE_WORD[takes]} die.`);
    }
    if (played === 'locked') said.push(half.state === 'used' ? 'It cannot be taken back.' : 'The other half is played and cannot be taken back.');
    else if (played === 'played') said.push(half.state === 'used' ? 'Touch to take it back.' : 'The other half is played. Touch to take it back.');
    else if (half.state === 'gold') said.push('Shown on the road. Touch again to play it.');
    else if (half.state === 'ready') said.push('Touch to see it, again to play it.');
    else if (wantsDie) said.push('No die you have fits it.');
    return said.join(' ');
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
    const vm: Omit<HazardHalfVM, 'spoken'> = {
        half,
        force: powered ? (def.fp ?? def.f) : def.f,
        escape: powered ? (def.ep ?? def.e) : def.e,
        effects: hazardCardEffects(def, powered),
        state: used ? 'used' : isGold ? 'gold' : ready ? 'ready' : 'dim',
        dieKind: kindOf(s, dieId),
    };
    const takes = isGold ? vm.dieKind : powered ? kindOf(s, dieForHalf(s, entry.uid)) : null;
    const wantsDie = powered && !def.dead && s.phase === 'playing';
    return { ...vm, spoken: spokenHalf(hazardFlatName(def.name), vm, def.kind, takes, placeState(s, entry), wantsDie) };
}

/**
 * Locked is a played half that did something. CONFIRM applies every card, so
 * the session's own `applied` would lock them all at the end.
 */
function placeState(s: HazardPuzzleSession, entry: HazardHandEntry): 'open' | 'played' | 'locked' {
    if (!s.board.play.includes(entry)) return 'open';
    return hazardCardEffects(getHazardCardDef(entry.cardId), entry.dieId !== null).length > 0 ? 'locked' : 'played';
}

const kindOf = (s: HazardPuzzleSession, dieId: string | null): HazardDieKind | null =>
    s.board.dice.find((d) => d.id === dieId)?.kind ?? null;

function goalMet(goal: HazardPuzzleGoal, now: { force: number; escape: number }): boolean {
    return typeof goal === 'number' ? now.force + now.escape >= goal : now.force >= goal[0] && now.escape >= goal[1];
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
    const toDraw = s.board.drawPile.length;
    const totals = hazardProjectedProgress(s.board);
    const card = (place: HazardHandPlace): HazardHandCardVM => {
        const entry = entries[place.index];
        if (!entry) return { state: 'undrawn', index: place.index };
        return {
            state: placeState(s, entry),
            index: place.index,
            uid: entry.uid,
            cardId: entry.cardId,
            name: hazardFlatName(getHazardCardDef(entry.cardId).name),
            kind: place.kind,
            free: halfVM(s, entry, 'free', preview),
            die: halfVM(s, entry, 'die', preview),
        };
    };
    return {
        left: columns.left.map(card),
        right: columns.right.map(card),
        dice: s.board.dice.map(hazardDieVM),
        toDraw,
        drawLabel: toDraw > 0 ? `${toDraw} to draw` : null,
        met: goalMet(s.goal, totals),
        totals,
        gain: preview?.change ?? null,
    };
}

// ---------------------------------------------------------------------------
// The post
// ---------------------------------------------------------------------------

/** More unspent dice than this and they stack by colour. */
export const HAZARD_POST_FULL = 6;

/** One place on the post: a die, or every unspent die of a colour. */
export interface HazardPostPlace {
    key: string;
    /** The die a drag from here picks up: the leftmost of its colour. */
    die: HazardDieVM;
    count: number;
}

/**
 * The post's places, top to bottom. A spent die has none, so the rest close
 * up. Past six the dice stack by colour, each stack where its first die came.
 */
export function selectHazardPost(dice: readonly HazardDieVM[]): HazardPostPlace[] {
    const live = dice.filter((d) => d.state === 'available');
    if (live.length <= HAZARD_POST_FULL) return live.map((die) => ({ key: die.id, die, count: 1 }));
    const kinds = [...new Set(live.map((d) => d.kind))];
    return kinds.map((kind) => {
        const same = live.filter((d) => d.kind === kind);
        return { key: kind, die: same[0]!, count: same.length };
    });
}

/** A place that holds a colour's stack, not one die. */
export const isHazardStack = (place: HazardPostPlace): boolean => place.key !== place.die.id;

/**
 * The places of a post drawn before, with what is left on each now, so the
 * post can hold still under a finger while a die is spent or comes back. A
 * place with nothing left is null.
 */
export function holdHazardPost(drawn: readonly HazardPostPlace[], dice: readonly HazardDieVM[]): (HazardPostPlace | null)[] {
    const live = dice.filter((d) => d.state === 'available');
    return drawn.map((place) => {
        const here = live.filter((d) => (isHazardStack(place) ? d.kind === place.key : d.id === place.key));
        return here.length > 0 ? { key: place.key, die: here[0]!, count: here.length } : null;
    });
}
