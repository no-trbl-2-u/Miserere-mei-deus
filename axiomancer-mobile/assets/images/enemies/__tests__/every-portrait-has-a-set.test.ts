/**
 * Phase AN5e - every enemy with a portrait animates, as a test.
 *
 * The Measure of AN5 ("`ENEMY_FRAME_SETS` has a valid entry for every key in
 * `ENEMY_ART_BY_KEY`") would otherwise be a count somebody re-checks by hand.
 * Here a new portrait added without a set is a visible red that names the key
 * and says what to do (install a set, or exempt it explicitly), rather than a
 * quiet static enemy in a roster where everything else moves.
 */
import { ENEMY_ART_KEYS } from '../index';
import {
    ENEMY_FRAME_SETS,
    FRAME_SET_EXEMPTIONS,
    portraitsWithoutAValidSet,
    type EnemyFrameSet,
} from '../frames';

describe('every portrait has a valid frame set', () => {
    it('enumerates the real registries, and all 32 keys pass', () => {
        // The parse-free guard against a vacuous pass: keep the registered portrait count explicit.
        expect(ENEMY_ART_KEYS.length).toBe(32);
        expect(portraitsWithoutAValidSet(ENEMY_ART_KEYS)).toEqual([]);
    });

    it('exempts exactly the nine still portraits; all other keys animate', () => {
        expect(FRAME_SET_EXEMPTIONS).toEqual({
            'night-seller': 'still portrait; awaiting its sheet',
            'root-wife': 'still portrait; awaiting its sheet',
            'collier': 'still portrait; awaiting its sheet',
            'rimed-climber': 'still portrait; awaiting its sheet',
            'lightless-brother': 'still portrait; awaiting its sheet',
            'beaconward': 'still portrait; awaiting its sheet',
            'tallyman': 'still portrait; awaiting its sheet',
            'lampwright': 'still portrait; awaiting its sheet',
            'creditor': 'still portrait; awaiting its sheet',
        });
        for (const key of ENEMY_ART_KEYS) {
            expect(Object.prototype.hasOwnProperty.call(ENEMY_FRAME_SETS, key)).toBe(!Object.prototype.hasOwnProperty.call(FRAME_SET_EXEMPTIONS, key));
        }
    });

    it('goes red on a fixture portrait with no set, naming the key and the two ways out', () => {
        const problems = portraitsWithoutAValidSet([...ENEMY_ART_KEYS, 'fixture-portrait']);
        expect(problems).toHaveLength(1);
        expect(problems[0]).toMatch(/^fixture-portrait: has a portrait but no frame set/);
        expect(problems[0]).toMatch(/a portrait needs a set in ENEMY_FRAME_SETS or an explicit exemption/);
    });

    it('an explicit exemption clears that key, and only that key', () => {
        const keys = [...ENEMY_ART_KEYS, 'fixture-portrait'];
        const exemptions = { ...FRAME_SET_EXEMPTIONS, 'fixture-portrait': 'portrait swapped; awaiting its new sheet' };
        expect(portraitsWithoutAValidSet(keys, ENEMY_FRAME_SETS, exemptions)).toEqual([]);
    });

    it('a stale exemption, naming no portrait, is reported', () => {
        const problems = portraitsWithoutAValidSet(ENEMY_ART_KEYS, ENEMY_FRAME_SETS, { ...FRAME_SET_EXEMPTIONS, 'gone': 'retired' });
        expect(problems).toEqual(['gone: is exempted from a frame set but has no portrait; drop the exemption']);
    });

    it('a set that exists but fails validation is not a set', () => {
        const broken: EnemyFrameSet = {
            ...ENEMY_FRAME_SETS['tide-gate'],
            frames: ENEMY_FRAME_SETS['tide-gate'].frames.slice(0, 23),
        };
        const problems = portraitsWithoutAValidSet(
            ['tide-gate'], { ...ENEMY_FRAME_SETS, 'tide-gate': broken }, {},
        );
        expect(problems).toHaveLength(1);
        expect(problems[0]).toMatch(/^tide-gate: its frame set is invalid \(.*23 frame file\(s\) for a 8x3 manifest/);
    });
});
