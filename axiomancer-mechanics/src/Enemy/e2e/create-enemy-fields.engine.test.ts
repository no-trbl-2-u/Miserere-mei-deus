/**
 * Hermetic E2E: createEnemy keeps every field an Enemy can carry.
 *
 * `createEnemy` copies only the fields it names, so a field added to `Enemy`
 * and set in `enemy.library.ts` would be silently undefined on the built foe.
 * The keys are read from the declarations, so a new field fails here until it
 * is threaded through `CreateEnemyOptions` and the returned object.
 */

// guard-test: pins existing createEnemy behaviour; passes today and fails the day a field is dropped
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';

import { createEnemy } from '../index';
import type { CreateEnemyOptions } from '../index';

const ENEMY_DIR = join(__dirname, '..');

/** Property names declared at the top level of `export interface <name> { ... }`. */
function interfaceKeys(file: string, name: string): string[] {
    const src = readFileSync(join(ENEMY_DIR, file), 'utf8');
    const start = src.indexOf(`export interface ${name} {`);
    expect(start, `${name} not found in ${file}`).toBeGreaterThanOrEqual(0);
    const end = src.indexOf('\n}', start);
    const body = src.slice(start, end);
    return [...body.matchAll(/^ {4}([A-Za-z]\w*)\??:/gm)].map(m => m[1]);
}

/** Set by something other than createEnemy, or derived inside it. */
const NOT_COPIED = new Set(['health', 'maxHealth', 'authoredDifficulty']);

describe('createEnemy keeps every Enemy field', () => {
    const optionKeys = interfaceKeys('index.ts', 'CreateEnemyOptions');
    const enemyKeys = interfaceKeys('types.ts', 'Enemy');

    it('every Enemy field has a CreateEnemyOptions field, or is derived', () => {
        const missing = enemyKeys.filter(k => !NOT_COPIED.has(k) && !optionKeys.includes(k));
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
