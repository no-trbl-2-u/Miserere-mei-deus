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

    it('every screen hands over the player it holds, never nothing: with nobody the numbers are the starting ones', () => {
        const asked = ['app', 'components'].flatMap(sources)
            // The dev previews have no player.
            .filter((f) => !/^app[\\/]dev/.test(f))
            .flatMap((f) => {
                const text = readFileSync(path.join(ROOT, f), 'utf8');
                const first = [...text.matchAll(/\b(?:cardVMsFor|cardUpgradeRowsVM)\(\s*([^,)]+)/g)].map((m) => m[1]!.trim());
                const third = [...text.matchAll(/\bspareGiftVM\(([^()]*)\)/g)].map((m) => m[1]!.split(',')[2]?.trim() ?? 'nothing');
                return [...first, ...third].map((who) => ({ file: path.basename(path.dirname(f)), who }));
            });
        expect(asked.filter(({ who }) => who !== 'player')).toEqual([]);
        // The quest's offer, the reopened pick (cards and upgrade), and the fight's end (cards, upgrade and spare gift).
        expect(asked.map(({ file }) => file).sort()).toEqual(['card-reward', 'card-reward', 'encounter', 'encounter', 'encounter', 'quest']);
    });
});
