/**
 * The lane signs' one table: every lane the engine registers wears a sign, no
 * two lanes wear marks that look alike, and the shapes are told apart by shape
 * alone, in one ink, at the smallest size the game draws them.
 */

import { describe, expect, it } from '@jest/globals';

import { CARD_LANES } from '@mechanics';
import { SIGN_SIZE } from '@/components/inventory/ItemCell';
import { iconMask, maskDistance } from '@/test-utils/iconMask';
import { AXM_ICON_SPECS, isAxmIconName, type AxmIconName } from '../icon-registry';
import { LANE_SIGNS, laneSign } from '../lane-signs';

const registered = CARD_LANES.map(lane => lane.id);

/** The lanes that would ship without a sign, so a failure names them. */
function unsigned(lanes: readonly string[]): string[] {
    return lanes.filter(laneId => laneSign(laneId) === null);
}

/** Two marks closer than this read as one at a glance; a drop drawn a little smaller sits well under it. */
const TOLD_APART = 0.3;

const drawing = (name: AxmIconName) => ({
    viewBox: AXM_ICON_SPECS[name].viewBox,
    ds: AXM_ICON_SPECS[name].primitives.map(p => p.d),
});

/** The pairs of drawings too alike to tell apart at `px`, by name. */
function alike(drawings: Readonly<Record<string, ReturnType<typeof drawing>>>, px: number): string[] {
    const masks = Object.entries(drawings).map(([name, icon]) => ({ name, mask: iconMask(icon, px) }));
    return masks.flatMap((a, i) =>
        masks.slice(i + 1)
            .filter(b => maskDistance(a.mask, b.mask) < TOLD_APART)
            .map(b => `${a.name} and ${b.name}`),
    );
}

describe('lane signs', () => {
    it('gives every registered lane a sign, the grey office too', () => {
        expect(registered).toContain('grey');
        expect(unsigned(registered)).toEqual([]);
    });

    it('names a lane that has no sign', () => {
        expect(unsigned([...registered, 'invented-lane'])).toEqual(['invented-lane']);
        expect(laneSign('toString')).toBeNull();
    });

    it('names only registry icons, one per lane, and no lane the engine lacks', () => {
        const signs = Object.values(LANE_SIGNS);
        expect(signs.filter(name => !isAxmIconName(name))).toEqual([]);
        expect(new Set(signs).size).toBe(signs.length);
        expect(Object.keys(LANE_SIGNS).filter(laneId => !registered.includes(laneId))).toEqual([]);
    });

    it.each([SIGN_SIZE, 2 * SIGN_SIZE])('tells every sign from every other by shape alone at %i points', (px) => {
        const signs = Object.fromEntries(Object.entries(LANE_SIGNS).map(([laneId, name]) => [laneId, drawing(name)]));
        expect(alike(signs, px)).toEqual([]);
    });

    it('catches two signs that look alike', () => {
        const drop = drawing('lane-drop');
        const smaller = { ...drop, viewBox: '-20 -20 552 552' };
        expect(alike({ drop, smaller, candle: drawing('lane-candle') }, SIGN_SIZE)).toEqual(['drop and smaller']);
    });
});
