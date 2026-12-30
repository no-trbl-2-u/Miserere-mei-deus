/**
 * The defeat screen's view model: a lost fight's turn records
 * (`CombatEncounterState.turnRecords`) made into the rows the screen draws.
 *
 * The earlier turns, up to four and oldest first, each give the foe's move,
 * one small line on what it did, the VITAE the turn took and the VITAE left.
 * The last turn is set apart: it names what took the last VITAE (the foe's
 * move, the player's own card or a status), or says the turns ran out, and
 * carries the Curses a counting move read for the screen to draw. The small
 * line says, in order and only what holds: the Curses counted, what was
 * blocked, the Barnacles added, and anything else that took VITAE, by name.
 * Pure: the screen works nothing out.
 */

import { getCardById, wornBoots, type BootsId, type CombatTurnLoss, type CombatTurnRecord, type DefeatCause, type GameState } from '@mechanics';

import {
    DEFEAT_BOOTS_LINES,
    DEFEAT_CURSES_PLURAL,
    DEFEAT_DETAIL_SEPARATOR,
    DEFEAT_LAST_TURNS_HEAD,
    DEFEAT_NO_MOVE,
    DEFEAT_NOTHING_BLOCKED,
    DEFEAT_TURNS_RAN_OUT,
    DEFEAT_VITAE_HEAD,
    defeatBarnaclesPhrase,
    defeatBlockedPhrase,
    defeatCursesPhrase,
    defeatEachMark,
    defeatLossLabel,
    defeatMoreCurses,
    defeatOtherLossPhrase,
    defeatRowA11yLabel,
    defeatTurnLine,
} from './defeat-screen.copy';

/** How many turns before the last the screen shows. */
export const DEFEAT_EARLIER_TURNS = 4;
/** How many counted Curses the last row draws before "+n". */
export const DEFEAT_CURSE_PICTURES = 5;

const BARNACLE_ID = 'barnacle';

/** What the screen is given about the lost fight. */
export interface DefeatInput {
    foeName: string;
    /** The turn the fight ended on. */
    turn: number;
    /** The foe's VITAE when the fight ended, and its most. */
    foeVitae: number;
    foeMaxVitae: number;
    /** The player's most VITAE: the bars are parts of it. */
    playerMaxVitae: number;
    records: readonly CombatTurnRecord[];
    cause: DefeatCause | undefined;
    /** The boots the run wore when it fell. Absent reads as the penitent's own. */
    boots?: GameState['boots'];
}

/** One turn's row. */
export interface DefeatTurnRowVM {
    key: string;
    turn: number;
    /** The move's name, or what took the last VITAE on the last row. */
    title: string;
    /** The small line; '' when nothing holds. */
    detail: string;
    /** The VITAE the turn took. */
    lost: number;
    /** "−28", or "0" (drawn grey) for a turn that took nothing. */
    lossLabel: string;
    vitaeLeft: number;
    /** The bar: the VITAE left and the VITAE the turn took, each a part of the player's most. */
    barLeft: number;
    barLost: number;
    /** One sentence for a screen reader. */
    a11yLabel: string;
}

/** The Curses a counting last blow read, for the screen to draw. */
export interface DefeatCursesVM {
    /** Card ids, five at most. */
    pictures: readonly string[];
    /** "+2" past the five, or null. */
    more: string | null;
    /** "× 16", or null when the hit was not theirs alone or does not divide evenly. */
    each: string | null;
}

/** The last row: what ended the fight. */
export interface DefeatLastRowVM extends DefeatTurnRowVM {
    cause: CombatTurnLoss['source'] | 'turn-limit';
    curses: DefeatCursesVM | null;
}

export interface DefeatVM {
    lastTurnsHead: string;
    vitaeHead: string;
    /** "Turn 14 · 143 of 640 left". */
    turnLine: string;
    /** The earlier turns, oldest first. */
    rows: readonly DefeatTurnRowVM[];
    last: DefeatLastRowVM | null;
    /** The last line about the boots the run died in; null in its own boots. */
    bootsLine: string | null;
}

const cardName = (id: string): string => getCardById(id)?.name ?? id;

/** The VITAE the turn took. */
const lostIn = (r: CombatTurnRecord): number => r.losses.reduce((n, l) => n + l.amount, 0);

/** What the foe's move swung for: its hits' losses, what was blocked, and what fell past the last VITAE. */
function moveHit(r: CombatTurnRecord): number {
    if (!r.move) return 0;
    const name = r.move.name;
    return r.losses.filter(l => l.source === 'foe' && l.name === name)
        .reduce((n, l) => n + l.amount + l.blocked + (l.overkill ?? 0), 0);
}

/** What each counted Curse dealt, or null when the hit is not theirs alone or does not divide evenly among them. */
function eachOf(r: CombatTurnRecord): number | null {
    if (r.cursesAddOn) return null;
    const count = r.cursesCounted.length;
    const swing = moveHit(r);
    if (count === 0 || swing <= 0 || swing % count !== 0) return null;
    return swing / count;
}

function cursesPhrase(r: CombatTurnRecord): string | null {
    const ids = r.cursesCounted;
    if (ids.length === 0) return null;
    const oneKind = ids.every(id => id === ids[0]);
    return defeatCursesPhrase(ids.length, oneKind ? cardName(ids[0]) : DEFEAT_CURSES_PLURAL, eachOf(r));
}

/** The losses the title does not already name, summed by name in the order they came. */
function otherLosses(r: CombatTurnRecord, title: string): string[] {
    const sums = new Map<string, number>();
    for (const l of r.losses) {
        if (l.amount <= 0) continue;
        if (l.source === 'foe' && l.name === title) continue;
        sums.set(l.name, (sums.get(l.name) ?? 0) + l.amount);
    }
    return [...sums].map(([name, amount]) => defeatOtherLossPhrase(amount, name));
}

function detailOf(r: CombatTurnRecord, title: string, sayUnblocked: boolean): string {
    const parts: string[] = [];
    const curses = cursesPhrase(r);
    if (curses) parts.push(curses);
    const blocked = r.losses.filter(l => l.source === 'foe').reduce((n, l) => n + l.blocked, 0);
    if (blocked > 0) parts.push(defeatBlockedPhrase(blocked));
    else if (sayUnblocked) parts.push(DEFEAT_NOTHING_BLOCKED);
    if (r.barnaclesGained > 0) parts.push(defeatBarnaclesPhrase(r.barnaclesGained, cardName(BARNACLE_ID)));
    parts.push(...otherLosses(r, title));
    return parts.join(DEFEAT_DETAIL_SEPARATOR);
}

const part = (n: number, of: number): number => (of > 0 ? Math.max(0, Math.min(1, n / of)) : 0);

function rowOf(r: CombatTurnRecord, title: string, detail: string, max: number): DefeatTurnRowVM {
    const lost = lostIn(r);
    const barLeft = part(r.vitaeEnd, max);
    return {
        key: `turn-${r.turn}`,
        turn: r.turn,
        title,
        detail,
        lost,
        lossLabel: defeatLossLabel(lost),
        vitaeLeft: r.vitaeEnd,
        barLeft,
        barLost: Math.min(part(lost, max), 1 - barLeft),
        a11yLabel: defeatRowA11yLabel(r.turn, title, detail, lost, r.vitaeEnd),
    };
}

function lastRowOf(r: CombatTurnRecord, cause: DefeatCause | undefined, max: number): DefeatLastRowVM {
    const final = r.losses.length > 0 ? r.losses[r.losses.length - 1] : null;
    let title: string;
    let source: DefeatLastRowVM['cause'];
    if (cause === 'turn-limit') {
        title = DEFEAT_TURNS_RAN_OUT;
        source = 'turn-limit';
    } else if (final) {
        title = final.name;
        source = final.source;
    } else {
        title = r.move?.name ?? DEFEAT_NO_MOVE;
        source = 'foe';
    }
    const foeBlow = source === 'foe' && final !== null && final.amount > 0;
    const row = rowOf(r, title, detailOf(r, title, foeBlow), max);
    const ids = r.cursesCounted;
    const each = eachOf(r);
    const curses = foeBlow && ids.length > 0 ? {
        pictures: ids.slice(0, DEFEAT_CURSE_PICTURES),
        more: ids.length > DEFEAT_CURSE_PICTURES ? defeatMoreCurses(ids.length - DEFEAT_CURSE_PICTURES) : null,
        each: each === null ? null : defeatEachMark(each),
    } : null;
    return { ...row, cause: source, curses };
}

/** The line for the worn pair; the penitent's own boots and any unknown id read as none. */
function bootsLineOf(worn: BootsId): string | null {
    return worn in DEFEAT_BOOTS_LINES ? DEFEAT_BOOTS_LINES[worn as keyof typeof DEFEAT_BOOTS_LINES] : null;
}

/** The defeat screen's rows, read off the lost fight's turn records. */
export function selectDefeatVM(input: DefeatInput): DefeatVM {
    const { records, playerMaxVitae: max } = input;
    const last = records.length > 0 ? records[records.length - 1] : null;
    const earlier = records.slice(0, -1).slice(-DEFEAT_EARLIER_TURNS);
    return {
        lastTurnsHead: DEFEAT_LAST_TURNS_HEAD,
        vitaeHead: DEFEAT_VITAE_HEAD,
        turnLine: defeatTurnLine(input.turn, input.foeVitae, input.foeMaxVitae),
        rows: earlier.map(r => {
            const title = r.move?.name ?? DEFEAT_NO_MOVE;
            return rowOf(r, title, detailOf(r, title, false), max);
        }),
        last: last ? lastRowOf(last, input.cause, max) : null,
        bootsLine: bootsLineOf(wornBoots({ boots: input.boots })),
    };
}
