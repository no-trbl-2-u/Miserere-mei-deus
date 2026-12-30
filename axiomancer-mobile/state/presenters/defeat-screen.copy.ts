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

/**
 * The last line of the defeat screen, by the pair the run died in. The
 * penitent's own boots say nothing, so they have no line here.
 */
export const DEFEAT_BOOTS_LINES: Readonly<Record<'sea' | 'gambler' | 'warden' | 'carrier' | 'pass' | 'quiet' | 'shepherd' | 'lamplighter' | 'patron', string>> = {
    sea: 'You fell in a drowned man\'s boots. A child chose them at the water and chalked a name on them, that no grown man should take them. They were to be grown into.',
    gambler: 'You fell in boots that were put up on a wager and lost. Another held the stake, and after him you. The road does not ask whose they were.',
    warden: 'You fell in the boots of a warden who sat down by an empty cradle one winter and did not get up. The cold has no memory of him, nor will it of you.',
    carrier: 'You fell in a carrier\'s boots. Every door on the coast road has known them on its step. Not one of those doors will open to ask where you are.',
    pass: 'You fell in boots the toll men took from someone who came a coin short. They put them on the heap and never asked how that one fared on the road with bare feet.',
    quiet: 'You fell in soles of felt, made so that a sick child might sleep. They made no sound on the road. They make none now.',
    shepherd: 'You fell in a shepherd\'s boots. His people pay the beacon by the head of the flock, and in a thin year with the lambs, and they drive the lambs up with their own dogs.',
    lamplighter: 'You fell in a lamplighter\'s boots, soled for long stairs and creased at the toe with much stooping. They have come to the bottom of one more.',
    patron: 'You fell in the boots of a man who came up short at dawn and sat down to think how he might pay. He is thinking yet. You took them off him, and he is charged for tonight.',
};

/** The rock chapel's step: stooping to the shoes changes nothing and marks nothing. */
export const CHAPEL_SHOES_LINE = 'The shoes are on the step where they were left, side by side. You stoop and try them. They are too small. You set them back as they stood, and the chapel says nothing.';
/** The stoop's button on the rock chapel's panel. */
export const CHAPEL_STOOP_LABEL = 'STOOP TO THE SHOES';
