/**
 * THE WEATHER — the Elementalist's elements (Phase EL1a).
 *
 * The weather the Elementalist trial set puts on the foe, on T's rulings of
 * 2026-10-24 (`plan/ballots/rehearsal-elementalist.md`, "The weather";
 * `plan/phases/phase_EL1_elementalist_trial_set.md`):
 *
 *   INFERNO n   one stack a side, and it burns only the side it is on. At the
 *               start of its bearer's turn the bearer loses n VITAE, then the
 *               INFERNO drops by 1. Plain loss (not a DEAL, so GUARD does not
 *               stop it), and it can kill. A card lays it on the foe; a line
 *               that also burns you prints "on you".
 *   BLIZZARD n  each of the foe's attacks deals n less. FROZEN: when the foe
 *               is about to attack and its every hit is at most the BLIZZARD,
 *               the foe is FROZEN; the next DEAL it takes is doubled, then
 *               FROZEN ends (the BLIZZARD stays). It can re-trigger every foe
 *               turn.
 *   STORM n     at the start of the foe's turn the foe loses n VITAE (plain
 *               loss), then the STORM grows by 1 (plus each STORM-growth
 *               Global in play).
 *
 * All three stack by adding and are unscaled. BLIZZARD drops by 1 at every
 * round boundary after the round it was applied in (a stack that was already
 * up when the round began drops by 1 when the round ends). An element at 0 is
 * gone.
 *
 * The weather lives on the combat's program ledger only; it is never saved
 * between fights.
 */

import type { CombatEvent, WeatherElement } from './combat.encounter.types';

/** The elements on the foe, and the INFERNO on you. */
export interface ElementState {
    /** INFERNO on the foe. */
    infFoe: number;
    /** INFERNO on you. */
    infSelf: number;
    blizzard: number;
    storm: number;
    frozen: boolean;
    /** Up when the current round began (so it drifts down when the round ends). */
    upBlizzard: boolean;
    /** Counter for the hand uids of cards drawn mid-turn. */
    drawUid: number;
}

export function initElementState(): ElementState {
    return {
        infFoe: 0, infSelf: 0, blizzard: 0, storm: 0, frozen: false,
        upBlizzard: false, drawUid: 0,
    };
}

/** The foe's INFERNO (what it loses at the start of its turn). */
export function foeInferno(el: ElementState): number {
    return el.infFoe;
}

/** Your INFERNO (what you lose at the start of your turn). */
export function yourInferno(el: ElementState): number {
    return el.infSelf;
}

/** Different elements on the foe: 0 to 3. */
export function elementsOnFoe(el: ElementState): number {
    return (foeInferno(el) > 0 ? 1 : 0) + (el.blizzard > 0 ? 1 : 0) + (el.storm > 0 ? 1 : 0);
}

/** True when any element is up (so the hooks have work to do). */
export function anyElement(el: ElementState | undefined): el is ElementState {
    return !!el && (el.infFoe > 0 || el.infSelf > 0 || el.blizzard > 0 || el.storm > 0 || el.frozen);
}

/** An INFERNO after it has burned its bearer: 1 less, never below 0. */
export function burnedDown(inferno: number): number {
    return Math.max(0, inferno - 1);
}

/**
 * The round boundary: a BLIZZARD that was up when the round began drops by 1;
 * then "up when the round began" is re-read for the next round. STORM never
 * drifts, and INFERNO drops as it burns (`burnedDown`), not here.
 */
export function driftElements(el: ElementState): ElementState {
    const blizzard = el.upBlizzard ? Math.max(0, el.blizzard - 1) : el.blizzard;
    return { ...el, blizzard, upBlizzard: blizzard > 0 };
}

/** The numbers the board shows, one per element (FROZEN as 0 or 1). */
export function weatherReading(el: ElementState): Record<WeatherElement, number> {
    return {
        'foe-inferno': foeInferno(el),
        'your-inferno': yourInferno(el),
        blizzard: el.blizzard,
        storm: el.storm,
        frozen: el.frozen ? 1 : 0,
    };
}

const WEATHER_ELEMENTS: readonly WeatherElement[] = ['foe-inferno', 'your-inferno', 'blizzard', 'storm', 'frozen'];

/** One `weather-changed` event per element whose number moved from `before` to `after`. */
export function weatherEvents(before: ElementState | undefined, after: ElementState | undefined): CombatEvent[] {
    const a = weatherReading(before ?? initElementState());
    const b = weatherReading(after ?? initElementState());
    return WEATHER_ELEMENTS
        .filter(e => a[e] !== b[e])
        .map(element => ({ kind: 'weather-changed' as const, element, from: a[element], to: b[element] }));
}
