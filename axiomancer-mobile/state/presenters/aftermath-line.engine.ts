/**
 * The aftermath line: the one narrative line a fight's end screen shows.
 *
 * A won fight shows exactly one line, picked by the mercy check:
 *   - the check answered SPARE: the foe's spare line;
 *   - the check answered FINISH: its finish line;
 *   - no check (a boss, or a foe that never offers Spare or Finish): its
 *     final-blow line, the variant the felling hit's size picks
 *     (`finalBlowTier`: 20 or more brutal, 10 to 19 quiet, under 10 ironic).
 * A lost fight shows the foe's brutal cause line in the cause slot, whatever
 * the cause; a foe with none keeps the generic cause line.
 *
 * A foe with no lines shows no line on a win, and the generic cause on a
 * defeat: the screen it showed before. The words are the foe's and the rule is
 * the engine's; the fade's timing lives here so the view holds neither.
 */

import { finalBlowTier, type CombatEncounterState, type DefeatCause, type Enemy } from '@mechanics';

import { defeatCauseLine } from '@/components/combat/encounter/combat-summary.copy';
import { mercyLineFor } from '@/state/presenters/spare-reward.engine';

/** The lines of a foe that a fight's end can show. */
export type FoeAftermathLines = Pick<Enemy, 'finalBlowLines' | 'mercyLines' | 'causeLines'>;

/**
 * The single line a won fight's end screen shows, or undefined for none.
 * `fellingDamage` is the engine summary's (`CombatSummary.fellingDamage`).
 */
export function victoryLineFor(
    foe: FoeAftermathLines,
    mercyCheck: CombatEncounterState['mercyCheck'],
    fellingDamage: number | undefined,
): string | undefined {
    if (mercyCheck === 'spared') return mercyLineFor(foe.mercyLines, mercyCheck);
    if (mercyCheck === 'finished') {
        const finish = mercyLineFor(foe.mercyLines, mercyCheck);
        if (finish !== undefined) return finish;
    }
    return foe.finalBlowLines?.[finalBlowTier(fellingDamage ?? 0)];
}

/** The line in a lost fight's cause slot: the foe's brutal line, else the generic cause ('' for none). */
export function defeatLineFor(foe: FoeAftermathLines, cause: DefeatCause | undefined): string {
    return foe.causeLines?.brutal ?? defeatCauseLine(cause);
}

/** The line's fade-in, in milliseconds: a beat after the screen lands, then the fade. */
export const AFTERMATH_FADE = { delayMs: 600, durationMs: 1200 } as const;
