/**
 * Hermetic screen test: the hazard road gallery's dev route. It draws every
 * case, `?case=<id>` draws one, `?hand=<id>` plays an opening, and a build without dev tools draws nothing.
 */

import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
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

import DevRoadGallery from '@/app/devart/roads';
import { ROAD_CASES } from '@/components/hazard/road/road.cases';
import { withAllProviders } from '@/test-utils/withAllProviders';

const mount = () => render(withAllProviders(<DevRoadGallery />).tree);

beforeEach(() => {
    mockDevTools = true;
    delete mockParams.case;
    delete mockParams.hand;
});

describe('/devart/roads', () => {
    it('draws every case', () => {
        mount();
        for (const c of ROAD_CASES) expect(screen.getByTestId(`devart-road-${c.id}`)).toBeTruthy();
        expect(screen.getAllByTestId('hazard-road')).toHaveLength(ROAD_CASES.length);
        expect(screen.getByText('River meadow')).toBeTruthy();
    });

    it('?case draws one', () => {
        mockParams.case = 'bw-m2';
        mount();
        expect(screen.getByTestId('devart-roads-one')).toBeTruthy();
        expect(screen.getAllByTestId('hazard-road')).toHaveLength(1);
    });

    it('?hand plays an opening on the two-column screen', () => {
        mockParams.hand = 'bw-m2';
        mount();
        expect(screen.getByTestId('devart-roads-hand')).toBeTruthy();
        expect(screen.getByTestId('hazard-hand-place').props.children).toBe('River meadow');
        fireEvent.press(screen.getByTestId('hazard-play-button'));
        expect(screen.getByTestId('hazard-play-button').props.accessibilityState).toEqual({ disabled: true });
    });

    it('draws nothing without dev tools', () => {
        mockDevTools = false;
        mount();
        expect(screen.getByTestId('devart-roads-disabled')).toBeTruthy();
        expect(screen.queryByTestId('hazard-road')).toBeNull();
    });
});
