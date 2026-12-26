/**
 * The hazard road on screen: what a player sees on it for a total, what the
 * gold half would change, the counts at its foot as a screen reader hears
 * them, and him where he stands.
 */

import { afterEach, describe, expect, it } from '@jest/globals';
import { render, screen, within } from '@testing-library/react-native';
import React from 'react';
import { StyleSheet } from 'react-native';

import { settingsStore } from '@/state/settings';
import { withAllProviders } from '@/test-utils/withAllProviders';

import { HazardRoad, type HazardRoadProps } from '../HazardRoad';
import { ROAD_CASES, breakwaterRoadGoal } from '../road.cases';

function mount(props: Partial<HazardRoadProps> & Pick<HazardRoadProps, 'goal'>) {
    return render(withAllProviders(<HazardRoad force={0} escape={0} width={390} height={430} {...props} />).tree);
}
const pieces = (kind: string, state: string) => screen.queryAllByTestId(new RegExp(`^hazard-road-${kind}-\\d+-${state}$`)).length;
const words = (id: string) => within(screen.getByTestId(id)).queryAllByText(/./).map((t) => [t.props.children].flat().join(''));

afterEach(() => settingsStore.set({ reducedMotion: 'system' }));

describe('the hazard road', () => {
    it('two goals: a step per FORCE, a lamp per ESCAPE, the rest marked (341 A8)', () => {
        mount({ goal: [18, 10], force: 6, escape: 4 });
        expect([pieces('step', 'laid'), pieces('step', 'open')]).toEqual([6, 12]);
        expect([pieces('lamp', 'laid'), pieces('lamp', 'open')]).toEqual([4, 6]);
        expect(words('hazard-road-count-force')).toEqual(['6', 'of 18']);
        expect(words('hazard-road-count-escape')).toEqual(['4', 'of 10']);
        expect(screen.queryByTestId('hazard-road-preview')).toBeNull();
    });

    it('one goal for both shows one count', () => {
        mount({ goal: 13, force: 6, escape: 2 });
        expect([pieces('step', 'laid'), pieces('lamp', 'laid'), pieces('step', 'open')]).toEqual([6, 2, 5]);
        expect(words('hazard-road-count-passage')).toEqual(['8', 'of 13']);
        expect(screen.queryByTestId('hazard-road-count-force')).toBeNull();
    });

    it('the gold half shows its steps and lamps apart from what is earned', () => {
        mount({ goal: [18, 10], force: 9, escape: 6, gain: { force: 6, escape: -3 } });
        expect([pieces('step', 'gain'), pieces('lamp', 'loss'), pieces('lamp', 'laid')]).toEqual([6, 3, 3]);
        expect(words('hazard-road-change-force')).toEqual(['+6']);
        expect(words('hazard-road-change-escape')).toEqual(['−3']);
        const preview = within(screen.getByTestId('hazard-road-preview'));
        expect(preview.queryAllByTestId(/-(gain|loss)$/)).toHaveLength(9);
        expect(preview.queryAllByTestId(/-(laid|open)$/)).toHaveLength(0);
    });

    it('below zero each point owed lies crossed out; past the goal the road stays full and the count rises', () => {
        mount({ goal: [18, 4], force: -2, escape: -3 });
        expect(screen.queryAllByTestId(/^hazard-road-owed-lamp-/)).toHaveLength(3);
        expect(screen.queryAllByTestId(/^hazard-road-owed-step-/)).toHaveLength(2);
        expect(words('hazard-road-count-force')).toEqual(['−2', 'of 18']);
        screen.unmount();
        mount({ goal: [18, 4], force: 24, escape: 4 });
        expect([pieces('step', 'laid'), pieces('step', 'open')]).toEqual([18, 0]);
        expect(words('hazard-road-count-force')).toEqual(['24', 'of 18']);
        expect(screen.getByTestId('hazard-road-met-force')).toBeTruthy();
    });

    it('the counts read as progress, with what the gold half would make them', () => {
        mount({ goal: [18, 10], force: 10, escape: 10, gain: { force: 6, escape: 0 } });
        const force = screen.getByTestId('hazard-road-count-force');
        expect(force.props.accessibilityRole).toBe('progressbar');
        expect(force.props.accessibilityLabel).toBe('FORCE progress: 10 of 18 - not yet met, 16 if played');
        expect(force.props.accessibilityValue).toEqual({ min: 0, max: 18, now: 10 });
        expect(screen.getByTestId('hazard-road-count-escape').props.accessibilityLabel).toBe('ESCAPE progress: 10 of 10 - requirement met');
    });

    it('squeezes to the height it is given and scales to the width', () => {
        const box = () => StyleSheet.flatten(screen.getByTestId('hazard-road').props.style);
        mount({ goal: 13, width: 360, height: 400 });
        expect(box().width).toBe(360);
        expect(box().height).toBeCloseTo((430 * 360) / 390);
        screen.unmount();
        mount({ goal: 13, height: 100 });
        expect(box().height).toBe(303);
    });

    it('with no place it draws a plain dark ground; with one, the painting ends its road at the light', () => {
        mount({ goal: 13 });
        expect(screen.queryByTestId('hazard-road-painting')).toBeNull();
        screen.unmount();
        mount({ goal: 13, place: { source: 7, end: [0.5, 0.5], width: 600, ratio: 0.8, fog: 0.5, dark: 0.2 } });
        const art = StyleSheet.flatten(screen.getByTestId('hazard-road-painting').props.style);
        expect([art.left, art.top, art.width, art.height]).toEqual([197 - 300, 130 - 240, 600, 480]);
        expect(screen.getByTestId('hazard-road-fog')).toBeTruthy();
    });

    it('he stands at its foot, and further up once he has walked', () => {
        const top = () => Number(StyleSheet.flatten(screen.getByTestId('hazard-road-figure').props.style).top);
        mount({ goal: 13 });
        const foot = top();
        screen.unmount();
        mount({ goal: 13, walked: 1 });
        expect(top()).toBeLessThan(foot - 250);
    });

    it('reduced motion holds the preview still', () => {
        settingsStore.set({ reducedMotion: 'on' });
        mount({ goal: 13, gain: { force: 3, escape: 0 } });
        expect(StyleSheet.flatten(screen.getByTestId('hazard-road-preview').props.style).opacity).toBe(0.95);
    });

    it('the gallery holds the seven goals first, then the odd cases', () => {
        const seven = ROAD_CASES.filter((c) => c.nodeId !== null);
        expect(seven).toHaveLength(7);
        for (const c of seven) expect(c.goal).toEqual(breakwaterRoadGoal(c.nodeId!));
        expect(ROAD_CASES.length).toBeGreaterThan(seven.length);
    });
});
