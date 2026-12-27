/**
 * `cardVMsFor` is the one way a screen outside a fight asks for card numbers.
 * Which function a screen calls is a source fact: a stray caller prints right
 * at the starting stats and wrong once a stat moves or a relic is worn.
 */

import { readFileSync, readdirSync } from 'fs';
import * as path from 'path';
import { describe, expect, it } from '@jest/globals';

describe('guard: one way to ask for a card outside a fight', () => {
    const ROOT = path.resolve(__dirname, '../../..');
    /** The fight's own presenter, where the projections and `cardVMsFor` live. */
    const FIGHT = path.join('state', 'presenters', 'combat-encounter.engine.ts');

    function sources(dir: string): string[] {
        return readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
            const rel = path.join(dir, e.name);
            if (e.isDirectory()) return e.name === '__tests__' || e.name === 'e2e' ? [] : sources(rel);
            return /\.tsx?$/.test(e.name) && !/\.test\.tsx?$/.test(e.name) ? [rel] : [];
        });
    }

    it('no screen, component or presenter builds card numbers but through cardVMsFor', () => {
        const files = ['app', 'components', 'state'].flatMap(sources);
        expect(files).toContain(FIGHT);
        const strays = files.filter((f) => f !== FIGHT
            && /\b(rewardCardVMs|faceStats|detailStats|scaleCardForStats|toCombatCard)\s*\(/.test(readFileSync(path.join(ROOT, f), 'utf8')));
        expect(strays).toEqual([]);
    });

    it('never hands it a fight\'s own player, whose stats already hold the worn gear', () => {
        const twice = ['app', 'components'].flatMap(sources)
            .filter((f) => /\bcardVMsFor\(\s*live\b/.test(readFileSync(path.join(ROOT, f), 'utf8')));
        expect(twice).toEqual([]);
    });
});
