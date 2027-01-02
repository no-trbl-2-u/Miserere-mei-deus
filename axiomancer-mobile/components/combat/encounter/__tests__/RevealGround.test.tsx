/**
 * The reveal ground fades out at both ends (no hard line) and takes its colour
 * from the one tier-keyed table.
 */

import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { describe, expect, it } from '@jest/globals';

import { GROUND_STOPS, POOL_STOPS, RevealGround, SIDE_FADE } from '@/components/combat/encounter/RevealGround';
import { REVEAL_GROUND } from '@/theme/reveal-ground';

describe('RevealGround', () => {
    it('is transparent at its top and its foot', () => {
        const first = GROUND_STOPS[0]!;
        const last = GROUND_STOPS[GROUND_STOPS.length - 1]!;
        expect([first[0], first[1]]).toEqual([0, 0]);
        expect([last[0], last[1]]).toEqual([1, 0]);
        for (let i = 1; i < GROUND_STOPS.length; i++) {
            expect(GROUND_STOPS[i]![0]).toBeGreaterThan(GROUND_STOPS[i - 1]![0]);
        }
    });

    it('fades its left and right edges into the black, a thin band each side', () => {
        expect(SIDE_FADE).toBeGreaterThan(0);
        expect(SIDE_FADE).toBeLessThan(25);
        const { toJSON } = render(<RevealGround tier="fight" />);
        const tree = JSON.stringify(toJSON());
        expect(tree).toContain('axmRevealGroundL');
        expect(tree).toContain('axmRevealGroundR');
    });

    it('keys its colour by tier, warm for the boss', () => {
        expect(REVEAL_GROUND.boss).not.toBe(REVEAL_GROUND.fight);
        expect(REVEAL_GROUND.elite).toBe(REVEAL_GROUND.fight);
    });

    it('stands a dark pool behind the figure, so the glow does not show through its black strokes', () => {
        expect(POOL_STOPS[0]![1]).toBe(1);
        expect(POOL_STOPS[POOL_STOPS.length - 1]).toEqual([1, 0]);
        render(<RevealGround tier="boss" />);
        expect(JSON.stringify(screen.getByTestId('combat-reveal-pool').props.fill)).toContain('axmRevealPool');
    });

    it('mounts one ground per tier', () => {
        render(<RevealGround tier="boss" />);
        expect(screen.getByTestId('combat-reveal-ground-boss')).toBeTruthy();
    });
});
