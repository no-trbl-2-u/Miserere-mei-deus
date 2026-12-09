/**
 * /foes - a locked region. No real region is locked (all four have foes), so
 * the bestiary is a fixture with the Charcoal Wood empty.
 */

import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { selectBestiary } from '@mechanics';
import type { Bestiary } from '@mechanics';

import FoesScreen from '@/app/foes/index';
import { buildFoesLedger } from '@/state/presenters/foes.engine';
import { createAppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { withAllProviders } from '@/test-utils/withAllProviders';

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true }),
}));

jest.mock('@/state/presenters/foes.engine', () => {
    const actual = jest.requireActual('@/state/presenters/foes.engine') as typeof import('@/state/presenters/foes.engine');
    const { selectBestiary: select } = jest.requireActual('@mechanics') as { selectBestiary: (s: unknown) => Bestiary };
    return {
        ...actual,
        selectFoesLedger: (state: { codex: unknown }) => {
            const base = select(state);
            const fixture: Bestiary = {
                ...base,
                regions: base.regions.map((r) => (r.id === 'charcoal-wood'
                    ? { ...r, locked: true, entries: [], seen: 0, beaten: 0, total: 0 }
                    : r)),
            };
            return actual.buildFoesLedger(fixture, 'breakwater');
        },
    };
});

describe('/foes: a locked region', () => {
    it('dims its tab with a lock and reads Not yet walked. with no grid', () => {
        void selectBestiary;
        void buildFoesLedger;
        const store = createAppStore({ adapter: createMemoryAdapter() });
        const { tree } = withAllProviders(<FoesScreen />, { store });
        render(tree);
        const tab = screen.getByTestId('foes-tab-charcoal-wood');
        expect(tab.props.accessibilityLabel).toBe('Charcoal Wood, locked');
        expect(screen.getAllByTestId('foe-glyph-lock').length).toBe(1);
        fireEvent.press(tab);
        expect(screen.getByTestId('foes-region-locked').props.children).toBe('Not yet walked.');
        expect(screen.queryByTestId('foes-grid')).toBeNull();
        expect(screen.getByText('CHARCOAL WOOD')).toBeTruthy();
    });
});
