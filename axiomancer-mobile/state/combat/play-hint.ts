/**
 * The fight's how-to-play hints: a small ordered table, one line on screen at
 * most.
 *
 * The first entry whose action the run has not done yet and whose condition
 * holds is the hint shown. An entry's flag is set when the player does the
 * thing, not when the line is read. The flags ride `GameState.flags` (generic
 * string flags, per run, persisted with the slot), so a reload of the same run
 * keeps a hint gone and a new run shows it again. A hint is a line of text,
 * never a window or overlay.
 */
import { END_TURN_BADGE_HINT, PLAY_HINT_COPY } from '@/components/combat/encounter/play-hint.copy';

export type PlayHintId = keyof typeof PLAY_HINT_COPY;

/** The `GameState.flags` entry each hint's action sets. */
export const PLAY_HINT_FLAGS: Record<PlayHintId, string> = {
    stage: 'ui:card-staged',
    pay: 'ui:card-paid',
    endTurn: 'ui:turn-ended',
    scrap: 'ui:card-scrapped',
};

/** What the fight in front of the player offers right now. */
export interface PlayHintFacts {
    /** A card in hand can be played and none is staged. */
    canStage: boolean;
    /** A staged card holds no die, and a die in the tray could power one. */
    priceUnpaid: boolean;
    /** The foe shows what it will do next. */
    intentShown: boolean;
    /** The foe's sign opens a slip when tapped (a `phases` foe's does). */
    signReads: boolean;
    /** A card in hand that may be scrapped has no die that can pay for it. */
    cannotAfford: boolean;
}

export interface PlayHint {
    id: PlayHintId;
    line: string;
}

const PLAY_HINTS: readonly { id: PlayHintId; holds: (f: PlayHintFacts) => boolean }[] = [
    { id: 'stage', holds: (f) => f.canStage },
    { id: 'pay', holds: (f) => f.priceUnpaid },
    { id: 'endTurn', holds: (f) => f.intentShown },
    { id: 'scrap', holds: (f) => f.cannotAfford },
];

/** True while the run has not yet done what this hint teaches. */
export const playHintUnlearned = (flags: readonly string[] | undefined, id: PlayHintId): boolean =>
    !(flags ?? []).includes(PLAY_HINT_FLAGS[id]);

/** The one hint to show, or null. */
export const playHintDue = (flags: readonly string[] | undefined, facts: PlayHintFacts): PlayHint | null => {
    const due = PLAY_HINTS.find((h) => playHintUnlearned(flags, h.id) && h.holds(facts));
    if (!due) return null;
    const line = due.id === 'endTurn' && !facts.signReads ? END_TURN_BADGE_HINT : PLAY_HINT_COPY[due.id];
    return { id: due.id, line };
};
