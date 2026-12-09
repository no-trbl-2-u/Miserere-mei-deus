/**
 * The foes ledger: per foe slug, how many times the player met it, spared it
 * and felled it, across runs. It lives on `codex.foes`, an optional field. A
 * save written before it reads as seeded from the two older records, the
 * defeat ledger (`codex.defeatedEnemies`) and the spared entries
 * (`codex.unlockedEntries`), so the foes a player already beat show as beaten.
 */

import { ENEMY_REGISTRY } from '../Enemy/enemy.library';
import type { EnemySlug } from '../Enemy/enemy.library';
import type { CodexState, FoeTally, GameState } from './types';

type Ledger = Partial<Record<EnemySlug, FoeTally>>;

/**
 * The ledger a save without `codex.foes` reads as. A foe whose
 * `journalEntry.id` is in `unlockedEntries` counts as spared once; a slug in
 * `defeatedEnemies` that is not already counted as spared counts as felled
 * once (a spare writes both old records, so counting both would show a mercy
 * as a kill). A foe seen at all counts as met at least once.
 */
export function seedFoes(codex: Pick<CodexState, 'unlockedEntries' | 'defeatedEnemies'>): Ledger {
    const out: Ledger = {};
    const unlocked = new Set(codex.unlockedEntries);
    for (const slug of Object.keys(ENEMY_REGISTRY) as EnemySlug[]) {
        const entry = ENEMY_REGISTRY[slug].journalEntry;
        if (entry && unlocked.has(entry.id)) out[slug] = { met: 1, spared: 1, felled: 0 };
    }
    for (const slug of codex.defeatedEnemies ?? []) {
        if (!Object.prototype.hasOwnProperty.call(ENEMY_REGISTRY, slug) || out[slug]) continue;
        out[slug] = { met: 1, spared: 0, felled: 1 };
    }
    return out;
}

/** Every tally the save records: `codex.foes`, or its seed when the field is absent. */
export function foeTallies(state: Pick<GameState, 'codex'>): Readonly<Ledger> {
    return state.codex.foes ?? seedFoes(state.codex);
}

/** One foe's counts; all zero for a foe never met. */
export function foeTally(state: Pick<GameState, 'codex'>, slug: EnemySlug): FoeTally {
    return foeTallies(state)[slug] ?? { met: 0, spared: 0, felled: 0 };
}

/** The codex with `slug`'s tally bumped by `delta` (the ledger is seeded first if absent). */
export function bumpFoe(codex: CodexState, slug: EnemySlug, delta: Partial<FoeTally>): CodexState {
    const base = codex.foes ?? seedFoes(codex);
    const cur = base[slug] ?? { met: 0, spared: 0, felled: 0 };
    return {
        ...codex,
        foes: {
            ...base,
            [slug]: {
                met: cur.met + (delta.met ?? 0),
                spared: cur.spared + (delta.spared ?? 0),
                felled: cur.felled + (delta.felled ?? 0),
            },
        },
    };
}
