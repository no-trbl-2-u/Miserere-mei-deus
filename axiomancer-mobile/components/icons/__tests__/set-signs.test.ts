import { relicLibrary } from '@mechanics';
import { isAxmIconName } from '../icon-registry';
import { SET_SIGNS, setSign } from '../set-signs';

const lanesWithRelics = [...new Set(relicLibrary.flatMap(relic => (relic.laneId ? [relic.laneId] : [])))];

/** The lanes that would ship without a sign, so a failure names them. */
function unsigned(lanes: readonly string[]): string[] {
    return lanes.filter(laneId => setSign(laneId) === null);
}

describe('set signs', () => {
    it('gives every lane that has relics a sign', () => {
        expect(lanesWithRelics.length).toBeGreaterThan(0);
        expect(unsigned(lanesWithRelics)).toEqual([]);
    });

    it('names a lane that has no sign', () => {
        expect(unsigned([...lanesWithRelics, 'invented-lane'])).toEqual(['invented-lane']);
        expect(setSign('toString')).toBeNull();
    });

    it('names only registry icons, one per set', () => {
        const signs = Object.values(SET_SIGNS);
        expect(signs.filter(name => !isAxmIconName(name))).toEqual([]);
        expect(new Set(signs).size).toBe(signs.length);
    });
});
