/**
 * How each board effect ends, and the mark its badge wears for it.
 *
 *   drops   acts, then drops by 1     plain: the number is what is left
 *   spent   used up by what meets it  plain
 *   timed   a number and a timer      an hourglass with the turns left
 *   grows   only goes up              an up arrow
 *   once    works once                a dotted edge
 *
 * The table says what the engine does, keyed by the chip's `effectId`. An
 * effect it does not name is timed while it has turns left, else plain. Pure.
 */

export type EffectKind = 'drops' | 'spent' | 'timed' | 'grows' | 'once';

export type BadgeMark = 'plain' | 'timer' | 'grows' | 'once';

export const EFFECT_KIND: Readonly<Record<string, EffectKind>> = Object.freeze({
    // LEECH runs a turn count beside its potency.
    'program-leech': 'timed',
    'enemy-word-leech': 'timed',
    // SHOCK lasts 3 turns, refreshed by a new one.
    debuff_shock: 'timed',
    debuff_vulnerable: 'timed',
    'program-mercy': 'timed',
    'spike-reflect': 'timed',
    'program-tether': 'drops',
    'weather-foe-inferno': 'drops',
    'weather-your-inferno': 'drops',
    'weather-blizzard': 'drops',
    'enemy-word-brittle': 'drops',
    'spike-thorns': 'spent',
    'enemy-word-ward': 'spent',
    'weather-storm': 'grows',
    'weather-frozen': 'once',
    'enemy-word-tangle': 'once',
    'enemy-word-seized': 'once',
});

/** The mark for a chip. A state chip (no badge) and a timer with no turns left are plain. */
export function badgeMark(chip: { effectId: string; duration: number; noBadge?: boolean }): BadgeMark {
    if (chip.noBadge) return 'plain';
    const kind = EFFECT_KIND[chip.effectId] ?? (chip.duration > 0 ? 'timed' : 'drops');
    if (kind === 'grows' || kind === 'once') return kind;
    return kind === 'timed' && chip.duration > 0 ? 'timer' : 'plain';
}
