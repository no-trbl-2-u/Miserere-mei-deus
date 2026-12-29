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
    'enemy-word-unbroken': 'once',
    'armed-waive': 'once',
    'armed-sacrifice-double': 'once',
    'armed-sacrifice-twice': 'once',
    'armed-sacrifice-heals': 'once',
    'armed-sacrifice-leech': 'once',
    'armed-next-deal': 'once',
    'armed-pending-heal': 'once',
    'armed-next-radiance': 'once',
    'armed-reflect-on-attack': 'once',
    'armed-thorns-double': 'once',
    'armed-guard-hold': 'once',
    'armed-hold': 'once',
    'armed-attack-less': 'once',
    'armed-longer-status': 'once',
    'armed-unhit-bonus': 'once',
    'armed-attack-bonus': 'once',
    'armed-delayed-hit': 'once',
});

/** The mark for a chip. A one-use effect is marked with or without a badge number;
 *  any other state chip, and a timer with no turns left, is plain. */
export function badgeMark(chip: { effectId: string; duration: number; noBadge?: boolean }): BadgeMark {
    if (EFFECT_KIND[chip.effectId] === 'once') return 'once';
    if (chip.noBadge) return 'plain';
    const kind = EFFECT_KIND[chip.effectId] ?? (chip.duration > 0 ? 'timed' : 'drops');
    if (kind === 'grows' || kind === 'once') return kind;
    return kind === 'timed' && chip.duration > 0 ? 'timer' : 'plain';
}
