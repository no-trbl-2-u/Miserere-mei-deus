/**
 * ENEMY KEYWORDS AND STAGES.
 *
 * The words a `phases` foe's moves may carry, each with a live counter its
 * gloss names: GUARD (the foe's own GUARD), HEAL (it heals), SCOUR (it strips
 * a status off itself), BRITTLE (your GUARD gains are cut), the player's own
 * VULNERABLE and LEECH landing on the player, and TANGLE (your FREE lines shut),
 * SEIZED (a die does not roll), BARNACLE (a Curse holds a hand slot), SHOCK (each DEAL
 * against you gains its number) and UNBROKEN (a GUARD move's clause that pays if GUARD holds). Each word is a field on
 * `EnemyMove` (`Enemy/types.ts`); `moveKeywords` reads them back, so a foe's
 * words are always the words its moves resolve. The engine resolves them in
 * `Combat/combat.enemy-words.ts`.
 */

import type { EnemyMove } from './types';

/** Every enemy keyword, in gloss order. */
export const ENEMY_KEYWORDS = ['guard', 'heal', 'scour', 'brittle', 'vulnerable', 'leech', 'tangle', 'seized', 'barnacle', 'shock', 'unbroken'] as const;

/** A keyword carried by an enemy move. */
export type EnemyKeyword = (typeof ENEMY_KEYWORDS)[number];

/** The keywords one move carries, in `ENEMY_KEYWORDS` order. */
export function moveKeywords(move: EnemyMove): EnemyKeyword[] {
    const has: Record<EnemyKeyword, boolean> = {
        guard: (move.ward ?? 0) > 0 || move.rider?.kind === 'names-ward',
        heal: (move.enemyHeal ?? 0) > 0 || move.rider?.kind === 'bury-mend',
        scour: (move.enemyCleanse ?? 0) > 0 || (move.rider?.kind === 'names-snuff' && move.rider.scour > 0),
        brittle: (move.brittle ?? 0) > 0,
        vulnerable: (move.vulnerable?.pct ?? 0) > 0 && (move.vulnerable?.turns ?? 0) > 0,
        leech: (move.leech ?? 0) > 0,
        tangle: (move.tangle ?? 0) > 0 || move.rider?.kind === 'hand-size-tangle',
        seized: move.undertow !== undefined || move.rider?.kind === 'seize-if-through',
        barnacle: (move.barnacle ?? 0) > 0 || (move.unbroken?.barnacle ?? 0) > 0
            || (move.rider?.kind === 'curse-count-hit' && (move.rider.barnacleIfNone ?? 0) > 0),
        shock: (move.shock ?? 0) > 0 || (move.unbroken?.shock ?? 0) > 0,
        unbroken: move.unbroken !== undefined,
    };
    return ENEMY_KEYWORDS.filter(k => has[k]);
}

/** The keywords a foe's `phases` moves carry (its DANGER moves included). */
export function enemyPhaseKeywords(enemy: { phases?: { moves: EnemyMove[]; danger?: EnemyMove }[] }): EnemyKeyword[] {
    const found = new Set<EnemyKeyword>();
    for (const phase of enemy.phases ?? []) {
        for (const move of [...phase.moves, ...(phase.danger ? [phase.danger] : [])]) {
            for (const k of moveKeywords(move)) found.add(k);
        }
    }
    return ENEMY_KEYWORDS.filter(k => found.has(k));
}

/**
 * A boss/unique STAGE — the moment a fight becomes a different fight.
 *
 * Modelled on Cthulhu: Death May Die's Elder One progression and Aeon's End's
 * tiered nemesis escalation: the foe crosses a printed threshold and changes
 * shape, loudly. The first stage whose `at` is satisfied fires; each stage
 * fires at most once per combat, checked at phase boundaries.
 */
export interface EnemyStage {
    /** Trigger. `vitaePct` is the fraction of max VITAE at or below which it
     *  fires (0.6 = "at 60% or lower"); `round` fires on that round or later.
     *  Both may be set — whichever is satisfied first wins. */
    at: { vitaePct?: number; round?: number };
    /** The stage's name, shouted into the log: `THE COURT ADJOURNS`. */
    name: string;
    /** One telegraphed line printed in the log and on the enemy pane; none until the foe's story is written. */
    text?: string;
    /** Strip every affliction the player has landed on it. */
    cleanse?: boolean;
    /** Heal a flat amount, or a fraction of max VITAE. */
    heal?: number | { pct: number };
    /** Added to every subsequent phase's damage weight. */
    threatBonus?: number;
}
