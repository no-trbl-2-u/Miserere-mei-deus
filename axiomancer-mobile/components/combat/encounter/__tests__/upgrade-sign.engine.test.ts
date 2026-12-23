import {
    CLOCK_S, FOIL_S, FOIL_STILL, SHIMMER_S, cornerScale, foilAt, foilCentre, shimmerAt, upgradeCorners,
} from '@/components/combat/encounter/upgrade-sign.engine';

const steps = (to: number) => Array.from({ length: 200 }, (_, i) => (i / 200) * to);

describe('the upgrade sign numbers', () => {
    it('adds one corner per upgrade and leaves the top left to the FREE mark', () => {
        expect(upgradeCorners(0)).toEqual([]);
        expect(upgradeCorners(1)).toEqual(['bottomLeft']);
        expect(upgradeCorners(2)).toEqual(['bottomLeft', 'bottomRight']);
        expect(upgradeCorners(3)).toEqual(['bottomLeft', 'bottomRight', 'topRight']);
    });

    it('draws at 0.54 on the hand card and stays small on the largest face', () => {
        expect(cornerScale(120)).toBeCloseTo(0.54);
        expect(cornerScale(80)).toBeLessThan(cornerScale(120));
        expect(cornerScale(264)).toBeCloseTo(0.54 * 1.6);
    });

    it('lights the left corner before the right, once a crossing, and is dark in between', () => {
        const brightest = (x: number) => steps(SHIMMER_S).reduce((a, b) => (shimmerAt(b, x) > shimmerAt(a, x) ? b : a));
        expect(shimmerAt(brightest(0), 0)).toBeGreaterThan(0.7);
        expect(brightest(0)).toBeLessThan(brightest(1));
        for (const s of steps(CLOCK_S)) {
            expect(shimmerAt(s, 0.5)).toBeGreaterThanOrEqual(0);
            expect(shimmerAt(s, 0.5)).toBeLessThanOrEqual(0.8);
        }
        expect(shimmerAt(0, 0)).toBe(0);
        expect(shimmerAt(SHIMMER_S * 0.95, 1)).toBe(0);
    });

    it('wraps the shared clock on a whole turn of both lights, so nothing jumps', () => {
        expect(CLOCK_S % SHIMMER_S).toBe(0);
        expect(CLOCK_S % FOIL_S).toBe(0);
        expect(foilAt(CLOCK_S)).toBeCloseTo(foilAt(0));
    });

    it('carries the foil band right across the card, and holds it on the card when still', () => {
        expect(foilCentre(foilAt(0))).toBeGreaterThan(1);
        expect(foilCentre(foilAt(FOIL_S / 2))).toBeLessThan(0);
        expect(foilCentre(FOIL_STILL)).toBeGreaterThan(0);
        expect(foilCentre(FOIL_STILL)).toBeLessThan(1);
    });
});
