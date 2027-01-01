/** The slate gallery draws all five themes, or the one asked for, and nothing without dev tools. */
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import React from 'react';

import { THEME_ORDER } from '@/theme/themes';
import DevSlateGallery from '../devart/slate';

let mockParams: { theme?: string; full?: string } = {};
jest.mock('@/lib/platform/router', () => ({ useLocalSearchParams: () => mockParams }));

const dev = globalThis as typeof globalThis & { __DEV__: boolean };
afterEach(() => { mockParams = {}; dev.__DEV__ = true; });

describe('/devart/slate', () => {
    it('draws every theme, whatever theme is on', () => {
        render(<DevSlateGallery />);
        for (const id of THEME_ORDER) expect(screen.getByTestId(`slate-theme-${id}`)).toBeTruthy();
    });

    it('draws only the theme the link names', () => {
        mockParams = { theme: 'night-sea' };
        render(<DevSlateGallery />);
        expect(screen.getAllByTestId(/^slate-theme-/)).toHaveLength(1);
        expect(screen.getByTestId('slate-theme-night-sea')).toBeTruthy();
    });

    it('draws nothing with dev tools off', () => {
        dev.__DEV__ = false;
        render(<DevSlateGallery />);
        expect(screen.getByTestId('devart-slate-disabled')).toBeTruthy();
    });
});
