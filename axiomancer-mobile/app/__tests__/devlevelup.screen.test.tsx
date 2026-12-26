/**
 * The level-up dev preview: it leaves the player a point to spend and opens
 * the Character tab, so the visual check can open the triptych. A build
 * without dev tools changes nothing.
 */

import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import React from 'react';

import DevLevelUpPreview, { previewPoints } from '@/app/devlevelup/index';
import { createMemorySlotStore } from '@/state/persistence/memorySlotStore';
import { createAppStore } from '@/state/store';
import { withAllProviders } from '@/test-utils/withAllProviders';

const mockParams: Record<string, string> = {};
const mockReplace = jest.fn();
let mockDevTools = true;
jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ replace: mockReplace, push: jest.fn(), back: jest.fn(), canGoBack: () => true }),
    useLocalSearchParams: () => mockParams,
}));
jest.mock('@/lib/buildProfile', () => ({
    isDevToolsEnabled: () => mockDevTools,
    getBuildProfile: () => 'preview',
    getBuildCommit: () => 'abc1234',
}));

function mount() {
    const slots = createMemorySlotStore({ activeSlot: 1 });
    const store = createAppStore({ adapter: slots });
    render(withAllProviders(<DevLevelUpPreview />, { store, slots }).tree);
    return store;
}

beforeEach(() => {
    mockDevTools = true;
    mockReplace.mockClear();
    delete mockParams.points;
});

describe('/devlevelup', () => {
    it('leaves one point at level 2 and opens the Character tab', () => {
        const store = mount();
        expect(store.getState().player.availableStatPoints).toBe(1);
        expect(store.getState().player.level).toBeGreaterThanOrEqual(2);
        expect(mockReplace).toHaveBeenCalledWith('/character');
    });

    it('?points=3 leaves three', () => {
        mockParams.points = '3';
        const store = mount();
        expect(store.getState().player.availableStatPoints).toBe(3);
    });

    it('reads a bad or missing count as one', () => {
        expect(previewPoints(undefined)).toBe(1);
        expect(previewPoints('0')).toBe(1);
        expect(previewPoints('x')).toBe(1);
        expect(previewPoints('12')).toBe(1);
        expect(previewPoints('4')).toBe(4);
    });

    it('changes nothing without dev tools', () => {
        mockDevTools = false;
        const store = mount();
        expect(screen.getByTestId('devlevelup-disabled')).toBeTruthy();
        expect(store.getState().player.availableStatPoints).toBe(0);
        expect(mockReplace).not.toHaveBeenCalled();
    });
});
