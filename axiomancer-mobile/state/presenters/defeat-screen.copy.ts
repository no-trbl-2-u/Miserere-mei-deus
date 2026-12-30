/**
 * The defeat screen's words: its two column heads, the line under the foe's
 * name, and the pieces each turn's small line is made of. The screen reads
 * them through `selectDefeatVM` and holds no string of its own. Drafts T may
 * edit.
 */

/** Over the rows, at the left. */
export const DEFEAT_LAST_TURNS_HEAD = 'Your last turns';
/** Over the rows, at the right. */
export const DEFEAT_VITAE_HEAD = 'Your VITAE';
/** The last row's name when the fight ran out of turns with the player standing. */
export const DEFEAT_TURNS_RAN_OUT = 'The turns ran out';
/** A row's name when the foe did not act that turn. */
export const DEFEAT_NO_MOVE = 'No move';
/** The last blow's line when the foe's hit met no GUARD and no BARRIER. */
export const DEFEAT_NOTHING_BLOCKED = 'Nothing blocked';
/** Between the pieces of a row's small line. */
export const DEFEAT_DETAIL_SEPARATOR = ' · ';
/** CONTINUE on the brass plate. */
export const DEFEAT_SCREEN_CONTINUE_LABEL = 'CONTINUE';
/** What the Curses of more than one kind are called together. */
export const DEFEAT_CURSES_PLURAL = 'Curses';

/** Under the foe's name: "Turn 14 · 143 of 640 left". */
export function defeatTurnLine(turn: number, foeLeft: number, foeMax: number): string {
    return `Turn ${turn} · ${foeLeft} of ${foeMax} left`;
}

/** A card's name for more than one: "Barnacles". */
export function defeatPlural(name: string): string {
    return name.endsWith('s') ? name : `${name}s`;
}

/** The Curses a move counted: "4 Barnacles, 16 each", or "4 Barnacles" when the hit does not divide evenly. */
export function defeatCursesPhrase(count: number, name: string, each: number | null): string {
    const what = count === 1 ? name : defeatPlural(name);
    return each === null ? `${count} ${what}` : `${count} ${what}, ${each} each`;
}

/** What the wall stopped: "7 blocked". */
export function defeatBlockedPhrase(blocked: number): string {
    return `${blocked} blocked`;
}

/** The Barnacles a move put in the hand: "3 Barnacles into your hand". */
export function defeatBarnaclesPhrase(count: number, name: string): string {
    return `${count} ${count === 1 ? name : defeatPlural(name)} into your hand`;
}

/** Anything else that took VITAE that turn: "3 from Spoiled Poultice". */
export function defeatOtherLossPhrase(amount: number, name: string): string {
    return `${amount} from ${name}`;
}

/** A turn's loss in the row: "−28", or "0" for a turn that took nothing. */
export function defeatLossLabel(lost: number): string {
    return lost > 0 ? `−${lost}` : '0';
}

/** The pictures past the five drawn: "+2". */
export function defeatMoreCurses(more: number): string {
    return `+${more}`;
}

/** Beside the drawn Curses, what each dealt: "× 16". */
export function defeatEachMark(each: number): string {
    return `× ${each}`;
}

/** What a screen reader hears for one row, as one sentence. */
export function defeatRowA11yLabel(turn: number, name: string, detail: string, lost: number, left: number): string {
    const said = detail ? `${name}, ${detail}` : name;
    return `Turn ${turn}: ${said}. ${lost} VITAE lost, ${left} left.`;
}

/** The stoop's button on the rock chapel's panel. */
export const CHAPEL_STOOP_LABEL = 'STOOP TO THE SHOES';
