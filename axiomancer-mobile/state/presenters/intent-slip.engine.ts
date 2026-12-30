/**
 * What the slip under the foe's sign says.
 *
 * Pure functions over the engine's own data:
 *   moveWordsOf(state)          the enemy words the shown move carries
 *   holdingLine(clause)         what the foe's armed GUARD pays if it is not broken
 *   intentSlip(intent, now)     the slip: kind, name, line, words, holding
 *
 * The slip never prints a number: the telegraph is a kind, and what the foe
 * holds now is named beside it, not counted (the GUARD chip's own plaque does
 * that). A DANGER not yet seen and a sign gone dark give no name and no words.
 */

import {
    ENEMY_KEYWORDS, moveKeywords,
    type CombatEncounterState, type CombatIntentType, type UnbrokenPayout,
} from '@mechanics';
import { INTENT_SLIP_COPY } from './intent-slip.copy';

/** The part of the intent view model the slip reads. */
export interface SlipIntent {
    type: CombatIntentType;
    label: string;
    moveName?: string | null;
    words?: readonly string[];
}

export interface IntentSlipVM {
    /** The kind's name, as the sign has it. */
    kind: string;
    /** A seen DANGER's own name; empty for every other sign. */
    name: string;
    line: string;
    /** The enemy words the move carries, in capitals; never a number. */
    words: readonly string[];
    /** What the foe holds now, apart from the move; null when nothing. */
    holding: string | null;
}

/**
 * The enemy words the current move of a `phases` foe carries: the ones its
 * fields resolve, and the ones its text names in capitals (a GUARD worth your
 * Conviction is a rider, not a field). A word the text calls yours ("your
 * GUARD") is not one the move carries. Empty for any other foe.
 */
export function moveWordsOf(state: CombatEncounterState): string[] {
    const at = state.threatPhases[state.currentPhaseIndex]?.enemyMove;
    const phase = at ? state.enemy.phases?.[at.phase] : undefined;
    const move = at?.danger ? phase?.danger : at ? phase?.moves[at.step] : undefined;
    if (!move) return [];
    const carried = new Set<string>(moveKeywords(move));
    const theirs = move.text.replace(/\b[Yy]our [A-Z]{3,}/g, '');
    const named = new Set((theirs.match(/[A-Z]{3,}/g) ?? []).map((w) => w.toLowerCase()));
    return ENEMY_KEYWORDS.filter((k) => carried.has(k) || named.has(k)).map((k) => k.toUpperCase());
}

/** What an armed UNBROKEN clause pays, named and not counted. */
export function holdingLine(clause: UnbrokenPayout | undefined): string | null {
    if (!clause) return null;
    const parts = [
        ...((clause.damage ?? 0) > 0 ? ['a hit'] : []),
        ...((clause.shock ?? 0) > 0 ? ['SHOCK'] : []),
        ...((clause.barnacle ?? 0) > 0 ? ['a BARNACLE'] : []),
    ];
    return parts.length > 0 ? INTENT_SLIP_COPY.holding(parts.join(' and ')) : null;
}

/** The slip for a sign, or null for a foe still on the older badge. */
export function intentSlip(intent: SlipIntent, now: string | null = null): IntentSlipVM | null {
    const slip = (line: string, shown = true, name = ''): IntentSlipVM => ({
        kind: intent.label, name, line, words: shown ? intent.words ?? [] : [], holding: now,
    });
    switch (intent.type) {
        case 'attack': return slip(INTENT_SLIP_COPY.attack);
        case 'defend': return slip(INTENT_SLIP_COPY.defend);
        case 'status': return slip(INTENT_SLIP_COPY.status);
        case 'danger': return intent.moveName
            ? slip(INTENT_SLIP_COPY.dangerSeen, true, intent.moveName)
            : slip(INTENT_SLIP_COPY.dangerUnseen, false);
        case 'unknown': return slip(INTENT_SLIP_COPY.unknown, false);
        default: return null;
    }
}

/** The slip as one spoken line. */
export function intentSlipA11y(s: IntentSlipVM): string {
    return [
        `${s.kind}${s.name ? `, ${s.name}` : ''}.`, s.line,
        s.words.length > 0 ? `${s.words.join(', ')}.` : '', s.holding ?? '',
    ].filter(Boolean).join(' ');
}
