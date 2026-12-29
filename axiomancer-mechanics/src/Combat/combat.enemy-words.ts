/**
 * ENEMY WORDS: the soak and cut helpers every damage and GUARD site shares.
 *
 *   WARD n        the foe's GUARD: it soaks your DEALs before its VITAE, and
 *                 is gone at the start of the foe's next turn. Only the part
 *                 of a DEAL before VULNERABLE meets it, so VULNERABLE's extra
 *                 always gets through; LEECH, INFERNO, STORM and every other
 *                 plain VITAE loss skip it.
 *   BRITTLE n       each GUARD you gain is cut by n (never below 0); it drops by
 *                 1 at the end of the foe's turn.
 *
 * Pure and dependency-free (types only), so the engine and the card-program
 * runtime both call it. The words that land, tick and fade live in
 * `combat.enemy-words.resolve.ts`.
 */

import type { UnbrokenPayout } from '../Enemy/types';
import type { CombatEncounterState, CombatEvent, CombatThreatEffect, EnemyWordsState } from './combat.encounter.types';

/** Why a FREE line is refused while TANGLE holds (the engine's refusal and the board's ribbon). */
export const TANGLE_FREE_REFUSAL = 'tangled, the next cards cannot use their FREE line, pay with a die';

/** A fresh, empty words state. */
export function initEnemyWords(): EnemyWordsState {
    return { ward: 0, brittle: 0, leechTurns: 0, leechPotency: 0 };
}

/** The fight's words state, all zero when absent. */
export function wordsOf(state: Pick<CombatEncounterState, 'enemyWords'>): EnemyWordsState {
    return state.enemyWords ?? initEnemyWords();
}

/**
 * WARD meets one DEAL. `preVuln` is the hit before VULNERABLE, `dealt` after
 * it; WARD soaks at most `min(preVuln, dealt)`, so VULNERABLE's extra passes.
 * Returns the VITAE the hit still deals, what WARD soaked and the WARD left.
 */
export function wardSoak(ward: number, preVuln: number, dealt: number): { dealt: number; soaked: number; ward: number } {
    const soaked = Math.max(0, Math.min(ward, preVuln, dealt));
    return { dealt: dealt - soaked, soaked, ward: ward - soaked };
}

/**
 * Applies WARD to one DEAL on the encounter: returns the hit left and the
 * state with the WARD spent, pushing a `soaked` event when it took any.
 */
export function soakDealWithWard(
    state: CombatEncounterState, preVuln: number, dealt: number, events: CombatEvent[],
): { state: CombatEncounterState; dealt: number } {
    const words = state.enemyWords;
    if (!words || words.ward <= 0 || dealt <= 0) return { state, dealt };
    const r = wardSoak(words.ward, preVuln, dealt);
    if (r.soaked <= 0) return { state, dealt };
    events.push({ kind: 'enemy-word', word: 'ward', op: 'soaked', amount: r.soaked });
    return { state: { ...state, enemyWords: { ...words, ward: r.ward } }, dealt: r.dealt };
}

/** A held UNBROKEN clause as the effects it pays at the start of your turn. */
export function unbrokenPayout(clause: UnbrokenPayout): CombatThreatEffect[] {
    const out: CombatThreatEffect[] = [];
    if ((clause.damage ?? 0) > 0) {
        for (let h = 0; h < Math.max(1, clause.hits ?? 1); h++) out.push({ damage: clause.damage });
    }
    if ((clause.shock ?? 0) > 0) out.push({ shock: clause.shock });
    if ((clause.barnacle ?? 0) > 0) out.push({ barnacle: clause.barnacle });
    return out;
}

/** The events a turn start spent on its UNBROKEN payout: the last thing `startTurn` does, so its tail (none if nothing paid). */
export function unbrokenPayoutEvents(events: readonly CombatEvent[]): CombatEvent[] {
    const at = events.findIndex(e => e.kind === 'enemy-word' && e.word === 'unbroken' && e.op === 'spent');
    return at < 0 ? [] : events.slice(at);
}

/** The foe's veil halves one HEAL of yours (rounded down) until its next turn. */
export function veilHeal(state: Pick<CombatEncounterState, 'enemyRiders'>, amount: number): number {
    return state.enemyRiders?.veil && amount > 0 ? Math.floor(amount / 2) : amount;
}

/** BRITTLE meets one GUARD gain: the gain left after the cut. */
export function brittleCut(state: Pick<CombatEncounterState, 'enemyWords'>, gain: number): number {
    const brittle = state.enemyWords?.brittle ?? 0;
    if (gain <= 0 || brittle <= 0) return Math.max(0, gain);
    return Math.max(0, gain - brittle);
}

/** Cuts one GUARD gain by BRITTLE, pushing a `cut` event when it took any. */
export function cutGuardGain(state: Pick<CombatEncounterState, 'enemyWords'>, gain: number, events: CombatEvent[]): number {
    const left = brittleCut(state, gain);
    if (left < gain) events.push({ kind: 'enemy-word', word: 'brittle', op: 'cut', amount: gain - left });
    return left;
}
