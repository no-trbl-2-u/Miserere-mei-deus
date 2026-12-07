// guard-test: pins the dev defeat route's ?line params, which already behave this way on main and had no test.
/**
 * Hermetic screen test: the defeat screen's dev preview. `?line=1` and
 * `?line=long` swap the foe's cause line for a test-only one; without the
 * param the screen reads the engine's own cause line. A build without dev
 * tools renders nothing.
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
const cause = () => String(screen.getByTestId('combat-summary-cause').props.children);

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
