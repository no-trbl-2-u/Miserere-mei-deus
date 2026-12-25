/**
 * Hermetic screen test: the defeat screen's dev preview. It mounts the defeat
 * screen on a fixed fight: the Saint Beneath's last five turns, the last blow
 * framed. `?cause=turn-limit` ends it on the turn limit. `?line=1` and
 * `?line=long` swap the foe's cause line for a test-only one; without the
 * param the screen reads the foe's own cause line. A build without dev tools
 * renders nothing.
 */

import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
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

import DevDefeatPreview from '@/app/devdefeat/index';
import { withAllProviders } from '@/test-utils/withAllProviders';

function mount() {
    return render(withAllProviders(<DevDefeatPreview />).tree);
}
const cause = () => String(screen.getByTestId('defeat-cause').props.children);
const textOf = (testID: string) => ([] as unknown[]).concat(screen.getByTestId(testID).props.children).join('');

beforeEach(() => {
    mockDevTools = true;
    delete mockParams.line;
    delete mockParams.cause;
});

describe('/devdefeat', () => {
    it('no line param: the engine cause line, not a test one', () => {
        mount();
        expect(cause()).not.toMatch(/^TEST LINE/);
        expect(cause().length).toBeGreaterThan(0);
    });

    it('draws the defeat screen: four earlier turns and the last blow', () => {
        mount();
        expect(screen.getByTestId('defeat-screen')).toBeTruthy();
        for (const t of [10, 11, 12, 13]) expect(screen.getByTestId(`defeat-row-${t}`)).toBeTruthy();
        expect(textOf('defeat-last-title')).toBe('Communion');
        expect(screen.getByTestId('defeat-last-curses')).toBeTruthy();
        expect(screen.getByTestId('combat-summary-close')).toBeTruthy();
    });

    it('?cause=turn-limit: the last row says the turns ran out', () => {
        mockParams.cause = 'turn-limit';
        mount();
        expect(textOf('defeat-last-title')).toBe('The turns ran out');
    });

    it('?line=1: the test cause line', () => {
        mockParams.line = '1';
        mount();
        expect(cause()).toMatch(/^TEST LINE\./);
    });

    it('?line=long: a longer test cause line', () => {
        mockParams.line = '1';
        const view = mount();
        const short = cause().length;
        view.unmount();
        mockParams.line = 'long';
        mount();
        expect(cause()).toMatch(/^TEST LINE\./);
        expect(cause().length).toBeGreaterThan(short * 2);
    });

    it('renders nothing without dev tools', () => {
        mockDevTools = false;
        mount();
        expect(screen.getByTestId('devdefeat-disabled')).toBeTruthy();
    });
});
