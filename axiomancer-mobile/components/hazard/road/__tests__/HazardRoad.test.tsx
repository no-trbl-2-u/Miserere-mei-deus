/**
 * The hazard road on screen: what a player sees on it for a total, what the
 * gold half would change, the counts at its foot as a screen reader hears
 * them, and him where he stands.
 */

import { describe, expect, it, jest } from '@jest/globals';
import { act, render, screen, within } from '@testing-library/react-native';
import React from 'react';
import { StyleSheet } from 'react-native';
import { getAnimatedStyle } from 'react-native-reanimated';

import { selectHazardRoadShort } from '@/state/presenters/hazard-road.engine';
import { createSettingsStore } from '@/state/settings';
import { NO_STORAGE, withAllProviders } from '@/test-utils/withAllProviders';

import { HazardRoad, type HazardRoadProps } from '../HazardRoad';
import { ROAD_CASES, breakwaterRoadGoal } from '../road.cases';

const mockRepeat = jest.fn();
jest.mock('react-native-reanimated', () => {
    const actual = jest.requireActual<Record<string, unknown>>('react-native-reanimated');
    return { ...actual, __esModule: true, withRepeat: (v: unknown) => { mockRepeat(); return v; } };
});

function mount(props: Partial<HazardRoadProps> & Pick<HazardRoadProps, 'goal'>) {
    return render(withAllProviders(<HazardRoad force={0} escape={0} width={390} height={430} {...props} />).tree);
}
const pieces = (kind: string, state: string) => screen.queryAllByTestId(new RegExp(`^hazard-road-${kind}-\\d+-${state}$`)).length;
const words = (id: string) => within(screen.getByTestId(id)).queryAllByText(/./).map((t) => [t.props.children].flat().join(''));

/** The top of him as drawn: where he is laid out, and how far he has moved from there. */
const figureTop = () => {
    const figure = screen.getByTestId('hazard-road-figure');
    const { transform } = getAnimatedStyle(figure as never) as unknown as { transform: Record<string, number>[] };
    return Number(StyleSheet.flatten(figure.props.style).top) + transform.find((t) => 'translateY' in t)!.translateY!;
};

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
        mount({ goal: 13 });
        const foot = figureTop();
        screen.unmount();
        mount({ goal: 13, walked: 1 });
        expect(figureTop()).toBeLessThan(foot - 250);
    });

    it('he sets off from where he stood, and a new size mid-walk leaves him where he is on the road', () => {
        jest.useFakeTimers();
        const road = (props: Partial<HazardRoadProps>) => withAllProviders(<HazardRoad goal={13} force={0} escape={0} width={390} height={430} {...props} />).tree;
        const top = (scale = 1) => figureTop() / scale;
        render(road({}));
        const foot = top();
        screen.rerender(road({ walked: 1, walkMs: 1000 }));
        expect(top()).toBeCloseTo(foot, 0);
        act(() => { jest.advanceTimersByTime(500); });
        const half = top();
        expect(half).toBeLessThan(foot - 20);
        screen.rerender(road({ walked: 1, walkMs: 1000, width: 195, height: 215 }));
        act(() => { jest.advanceTimersByTime(16); });
        expect(Math.abs(top(0.5) - half)).toBeLessThan(20);
        act(() => { jest.advanceTimersByTime(1100); });
        expect(top(0.5)).toBeLessThan(foot - 250);
        jest.useRealTimers();
    });

    it('a sign stands over him where the road ran out, with the picture of what was missing', () => {
        const box = (id: string) => StyleSheet.flatten(screen.getByTestId(id).props.style);
        mount({ goal: [18, 10], force: 9, escape: 10, walked: 0.5, short: selectHazardRoadShort([18, 10], { force: 9, escape: 10 }) });
        expect(words('hazard-road-sign')).toEqual(['9 short']);
        expect(screen.getByTestId('hazard-road-short').props.accessibilityLabel).toBe('Steps: 9 short');
        const sign = box('hazard-road-sign');
        expect(Number(sign.top) + Number(sign.height)).toBeLessThan(figureTop());
        expect(Number(sign.left)).toBeGreaterThan(0);
        expect(Number(sign.left) + Number(sign.width)).toBeLessThan(390);
        screen.unmount();
        mount({ goal: 13, walked: 1, short: null });
        expect(screen.queryByTestId('hazard-road-sign')).toBeNull();
    });

    it('a road the screen cuts at the top keeps the whole sign below the cut, even with him far up it', () => {
        const box = (id: string) => StyleSheet.flatten(screen.getByTestId(id).props.style);
        const short = selectHazardRoadShort([18, 10], { force: 9, escape: 10 });
        const cutTop = 43;
        mount({ goal: [18, 10], force: 9, escape: 10, walked: 1, short, width: 320, height: 249, cutTop });
        const sign = box('hazard-road-sign');
        // The board is a line of lettering (17 by 1.3) and its padding and border tall, at the sign's foot, on a 390-wide design.
        expect(Number(sign.top) + Number(sign.height) - ((17 * 1.3 + 8) * 320) / 390).toBeGreaterThanOrEqual(cutTop);
    });

    it('reduced motion holds the preview still', () => {
        const breathes = (reducedMotion: 'on' | 'off') => {
            const settings = createSettingsStore({ storage: NO_STORAGE, initial: { reducedMotion } });
            mockRepeat.mockClear();
            render(withAllProviders(<HazardRoad goal={13} force={0} escape={0} gain={{ force: 3, escape: 0 }} width={390} height={430} />, { settings }).tree);
            screen.unmount();
            return mockRepeat.mock.calls.length > 0;
        };
        expect([breathes('off'), breathes('on')]).toEqual([true, false]);
    });

    it('the gallery holds the seven goals first, then the odd cases', () => {
        const seven = ROAD_CASES.filter((c) => c.nodeId !== null);
        expect(seven).toHaveLength(7);
        for (const c of seven) expect(c.goal).toEqual(breakwaterRoadGoal(c.nodeId!));
        expect(ROAD_CASES.length).toBeGreaterThan(seven.length);
    });
});
