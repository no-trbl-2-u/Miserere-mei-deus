/**
 * Hermetic screen test: the spared end's dev preview. Each `?gift=` stands up
 * its own gift; the default is a piece of gear. The page stands at its end,
 * the card not taken already an outline, unless `?play=1` plays it.
 * `?line=long` is the longest page. A build without dev tools renders nothing.
 */

import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, render, screen } from '@testing-library/react-native';
import React from 'react';

const mockParams: Record<string, string> = {};
let mockDevTools = true;
jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ replace: jest.fn(), push: jest.fn(), back: jest.fn(), canGoBack: () => true }),
    useLocalSearchParams: () => mockParams,
}));
jest.mock('@/lib/buildProfile', () => ({
    isDevToolsEnabled: () => mockDevTools,
    getBuildProfile: () => 'preview',
    getBuildCommit: () => 'abc1234',
}));
jest.mock('@/hooks/useReducedMotion', () => ({ useReducedMotion: () => false }));

import DevSparePreview from '@/app/devspare/index';
import { SPARED_GIFTS } from '@/state/dev/spared-gifts';
import { SPARED_LEFT_ELITE_LABEL, SPARED_LEFT_LABEL } from '@/state/presenters/mercy-check.copy';
import { SPARED_BURN, spareRewardValue } from '@/state/presenters/spare-reward.engine';
import { withAllProviders } from '@/test-utils/withAllProviders';

const mount = () => render(withAllProviders(<DevSparePreview />).tree);
const HIDDEN = { includeHiddenElements: true };
const textOf = (testID: string) => ([] as unknown[]).concat(screen.getByTestId(testID).props.children).join('');

beforeEach(() => {
    jest.useFakeTimers();
    mockDevTools = true;
    for (const key of Object.keys(mockParams)) delete mockParams[key];
});

describe('/devspare', () => {
    it.each(Object.entries(SPARED_GIFTS))('?gift=%s: that gift, the outline, and CONTINUE', (kind, reward) => {
        mockParams.gift = kind;
        mount();
        expect(textOf('spared-gift-name')).toBe(spareRewardValue(reward));
        expect(textOf('spared-left-name')).toBe(SPARED_LEFT_LABEL);
        expect(screen.getByTestId('spared-card-gone', HIDDEN)).toBeTruthy();
        expect(screen.getByTestId('combat-summary-close')).toBeTruthy();
    });

    it('no gift named, or one there is not: a piece of gear', () => {
        const view = mount();
        expect(textOf('spared-gift-name')).toBe('Bloodward Mail');
        view.unmount();
        mockParams.gift = 'nothing';
        mount();
        expect(textOf('spared-gift-name')).toBe('Bloodward Mail');
    });

    it('?play=1: the card lies, then burns', () => {
        mockParams.play = '1';
        mount();
        expect(screen.getByTestId('spared-card-lying', HIDDEN)).toBeTruthy();
        act(() => { jest.advanceTimersByTime(SPARED_BURN.lieMs); });
        expect(screen.getByTestId('spared-card-burning', HIDDEN)).toBeTruthy();
    });

    it('?elite=1: what an elite leaves', () => {
        mockParams.elite = '1';
        mount();
        expect(textOf('spared-left-name')).toBe(SPARED_LEFT_ELITE_LABEL);
    });

    it('?line=long: six cards, every total and the test-only line', () => {
        mockParams.line = 'long';
        mount();
        expect(screen.getAllByTestId(/^combat-summary-row-/)).toHaveLength(6);
        expect(screen.getByTestId('combat-summary-dot-total')).toBeTruthy();
        expect(textOf('combat-summary-mercy-line')).toMatch(/^TEST LINE\./);
    });

    it('renders nothing without dev tools', () => {
        mockDevTools = false;
        mount();
        expect(screen.getByTestId('devspare-disabled')).toBeTruthy();
        expect(screen.queryByTestId('combat-summary')).toBeNull();
    });
});
