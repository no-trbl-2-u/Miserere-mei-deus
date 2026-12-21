/**
 * Hermetic E2E: createEnemy keeps every field an Enemy can carry.
 *
 * `createEnemy` copies only the fields it names, so a field added to `Enemy`
 * and set in `enemy.library.ts` would be silently undefined on the built foe.
 * The field lists below are typed `Record<keyof …, true>`, so a new field on
 * `Enemy` or `CreateEnemyOptions` is a type error until it is listed here and
 * threaded through `CreateEnemyOptions` and the returned object. No disk read:
 * the typed lists are the source.
 */

// guard-test: pins existing createEnemy behaviour; passes today and fails the day a field is dropped
import { describe, it, expect } from 'vitest';

import { createEnemy } from '../index';
import type { CreateEnemyOptions } from '../index';
import type { Enemy } from '../types';

/** Every Enemy field. Adding one to `Enemy` fails type-check until it is listed. */
const ENEMY_FIELDS: Record<keyof Enemy, true> = {
    id: true, name: true, description: true, level: true, health: true, maxHealth: true,
    baseStats: true, mapName: true, logic: true, difficulty: true, cards: true, xpReward: true,
    effects: true, spareStory: true, finalBlowLines: true, mercyLines: true, causeLines: true,
    journalEntry: true, mercyEntry: true, addedIn: true, tags: true, portraitAsset: true,
    keywords: true, stages: true, phases: true, authoredDifficulty: true, actBoss: true,
};

/** Every CreateEnemyOptions field. Adding one fails type-check until it is listed. */
const OPTION_FIELDS: Record<keyof CreateEnemyOptions, true> = {
    id: true, name: true, description: true, level: true, baseStats: true, mapName: true,
    logic: true, difficulty: true, cards: true, xpReward: true, effects: true, spareStory: true,
    finalBlowLines: true, mercyLines: true, causeLines: true, journalEntry: true, mercyEntry: true,
    addedIn: true, tags: true, portraitAsset: true, vitae: true, keywords: true, stages: true,
    phases: true, actBoss: true,
};

const enemyKeys = Object.keys(ENEMY_FIELDS) as (keyof Enemy)[];
const optionKeys = Object.keys(OPTION_FIELDS) as (keyof CreateEnemyOptions)[];

/** Set by something other than createEnemy, or derived inside it. */
const NOT_COPIED = new Set<string>(['health', 'maxHealth', 'authoredDifficulty']);

describe('createEnemy keeps every Enemy field', () => {
    it('every Enemy field has a CreateEnemyOptions field, or is derived', () => {
        const missing = enemyKeys.filter(k => !NOT_COPIED.has(k) && !optionKeys.includes(k as keyof CreateEnemyOptions));
        expect(missing).toEqual([]);
    });

    it('every option set on the options reaches the built foe', () => {
        const sentinel = (key: string) => (key === 'phases' || key === 'stages' || key === 'keywords' || key === 'cards' || key === 'effects' || key === 'tags'
            ? [{ key }]
            : { key });
        const options: Record<string, unknown> = {};
        for (const key of optionKeys) options[key] = sentinel(key);
        Object.assign(options, {
            id: 'sentinel', name: 'Sentinel', description: 'd', level: 1, mapName: 'x', logic: 'random',
            difficulty: 'normal', xpReward: 7, vitae: 33, addedIn: 'a', portraitAsset: 'p',
        });

        const built = createEnemy(options as unknown as CreateEnemyOptions) as unknown as Record<string, unknown>;
        const dropped = optionKeys.filter(k => k !== 'vitae' && built[k] !== options[k]);
        expect(dropped).toEqual([]);
        expect(built.maxHealth).toBe(33);
    });
});
