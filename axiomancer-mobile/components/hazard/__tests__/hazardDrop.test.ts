import { HAZARD_TUNING } from '@mechanics';
import type { HazardCardVM } from '@/state/presenters/hazard.engine';
import { dieFits, handFan, rectContains, rectsMeet } from '../hazardDrop';

const rect = { x: 10, y: 20, width: 100, height: 50 };

describe('rectContains', () => {
    it('is false without a rect', () => {
        expect(rectContains(null, 0, 0)).toBe(false);
    });
    it('includes the edges and rejects outside points', () => {
        expect(rectContains(rect, 10, 20)).toBe(true);
        expect(rectContains(rect, 110, 70)).toBe(true);
        expect(rectContains(rect, 111, 70)).toBe(false);
        expect(rectContains(rect, 9, 20)).toBe(false);
    });
    it('widens the box by pad on every side', () => {
        expect(rectContains(rect, 111, 70, 2)).toBe(true);
        expect(rectContains(rect, 5, 15, 5)).toBe(true);
        expect(rectContains(rect, 4, 15, 5)).toBe(false);
    });
});

describe('rectsMeet', () => {
    it.each([
        ['inside', { x: 20, y: 30, width: 10, height: 10 }, true],
        ['half out below', { x: 20, y: 60, width: 10, height: 40 }, true],
        ['touching the lower edge only', { x: 20, y: 70, width: 10, height: 10 }, false],
        ['above', { x: 20, y: 0, width: 10, height: 20 }, false],
        ['beside', { x: 110, y: 30, width: 10, height: 10 }, false],
    ])('%s', (_name, other, meets) => {
        expect(rectsMeet(other, rect)).toBe(meets);
        expect(rectsMeet(rect, other)).toBe(meets);
    });
});

describe('dieFits', () => {
    const card = { kind: 'red' } as unknown as HazardCardVM;
    it('lets the gold die power any card', () => {
        expect(dieFits('gold', card)).toBe(true);
    });
    it('lets a matching colour power the card and rejects others', () => {
        expect(dieFits('red' as never, card)).toBe(true);
        expect(dieFits('blue' as never, card)).toBe(false);
    });
});

describe('handFan', () => {
    it('steps the overlap with hand size', () => {
        expect(handFan(3).overlap).toBe(24);
        expect(handFan(5).overlap).toBe(42);
        expect(handFan(7).overlap).toBe(56);
    });
    it('centres the arch on the middle card', () => {
        expect(handFan(5).mid).toBe(2);
        expect(handFan(4).mid).toBe(1.5);
    });
    it('tightens the arch only past the cap', () => {
        const A = HAZARD_TUNING.hand;
        expect(handFan(A.tightenAbove).archLift).toBe(A.archLiftPerStep);
        expect(handFan(A.tightenAbove + 1).archRotate).toBe(A.archRotatePerStep * A.tightenScale);
    });
});
