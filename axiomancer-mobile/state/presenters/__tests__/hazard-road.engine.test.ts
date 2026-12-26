/**
 * What the sign over him says where a hazard's road stops short: one entry for
 * each goal missed, with its picture and by how much.
 */

import { describe, expect, it } from '@jest/globals';

import { selectHazardRoadShort } from '../hazard-road.engine';

const said = (...args: Parameters<typeof selectHazardRoadShort>) =>
    selectHazardRoadShort(...args).map((s) => [s.pictures.join('+'), s.label, s.spoken]);

describe('what a road was short of (341 A16)', () => {
    it('names only the goal that was missed, or both', () => {
        expect(said([18, 10], { force: 12, escape: 10 })).toEqual([['step', '6 short', 'Steps: 6 short']]);
        expect(said([19, 1], { force: 22, escape: 0 })).toEqual([['lamp', '1 short', 'Lamps: 1 short']]);
        expect(said([18, 10], { force: 12, escape: 8 }).map(([, label]) => label)).toEqual(['6 short', '2 short']);
    });

    it('one goal for both is short of either, and points owed count', () => {
        expect(said(27, { force: 11, escape: 10 })).toEqual([['step+lamp', '6 short', 'Steps or lamps: 6 short']]);
        expect(said([18, 4], { force: -2, escape: 4 })).toEqual([['step', '20 short', 'Steps: 20 short']]);
    });

    it('says nothing of a road that was whole', () => {
        expect(said([18, 10], { force: 18, escape: 13 })).toEqual([]);
        expect(said(27, { force: 20, escape: 7 })).toEqual([]);
    });
});
