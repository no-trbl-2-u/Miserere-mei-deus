/**
 * What you carry, in slate: the satchel, Self, the ledger, the deck and the
 * foes draw the theme's stone and no old kit piece.
 */

import React from 'react';
import { Dimensions, StyleSheet } from 'react-native';
import { act, fireEvent, render, screen, type RenderResult } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { applyEffect, buildStateFromFixture, effectsLibrary, getStateFixtureById, type StateFixture } from '@mechanics';

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ replace: jest.fn(), push: jest.fn(), back: jest.fn(), canGoBack: () => false }),
    useLocalSearchParams: () => ({ slug: 'quay-crab', region: 'breakwater' }),
}));

import { KIT } from '@/assets/images/experience/kit';
import { STONES, type PaintedPiece } from '@/assets/images/slate';
import CharacterScreen from '@/app/(tabs)/character';
import DeckScreen from '@/app/(tabs)/deck';
import InventoryScreen from '@/app/(tabs)/inventory';
import MemoirScreen from '@/app/(tabs)/memoir';
import FoeEntryScreen from '@/app/foes/[slug]';
import FoesScreen from '@/app/foes';
import { SLATE_DOCK_ROOM, altarpieceLayout } from '@/components/character/altarpiece';
import { CombatModeProvider } from '@/state/combat-mode';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { createAppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { forceSlate } from '@/theme/slate';
import { THEMES, THEME_ORDER } from '@/theme/themes';

const PAPER = THEMES['slate-on-paper'];

function storeFor(id?: string) {
    const fixture = id ? (getStateFixtureById(id) as StateFixture) : null;
    return createAppStore({ adapter: createMemoryAdapter(fixture ? buildStateFromFixture(fixture) : undefined) });
}

const app = (node: React.ReactElement, store = storeFor()) => (
    <CombatModeProvider>
        <GameStoreProvider store={store}>{node}</GameStoreProvider>
    </CombatModeProvider>
);

const sources = (view: RenderResult): unknown[] =>
    view.UNSAFE_root.findAll((n: { props: { source?: unknown } }) => n.props.source !== undefined)
        .map((n: { props: { source?: unknown } }) => n.props.source);

const draws = (view: RenderResult, piece: PaintedPiece): boolean => sources(view).includes(STONES[PAPER.stone.set][piece]);

function oldPieces(view: RenderResult): string[] {
    const drawn = sources(view);
    return Object.entries(KIT).filter(([, k]) => drawn.includes(k.source)).map(([name]) => name);
}

const colorOf = (testID: string): unknown => StyleSheet.flatten(screen.getByTestId(testID).props.style).color;

beforeEach(() => forceSlate('slate-on-paper'));
afterEach(() => forceSlate(null));

describe('the satchel', () => {
    it('sets the glass and the grid on stone, with slate filters', () => {
        const view = render(app(<InventoryScreen />, storeFor('satchel-full')));
        for (const id of ['satchel-slate-head', 'satchel-window-stone', 'inventory-grid-stone']) expect(screen.getByTestId(id)).toBeTruthy();
        expect(draws(view, 'k1-panel')).toBe(true);
        expect(screen.getAllByTestId(/^dock-slot-/).length).toBeGreaterThan(0);
        expect(oldPieces(view)).toEqual([]);
    });

    it('paints gold on the picked filter and the current tab only', () => {
        const view = render(app(<InventoryScreen />, storeFor('satchel-full')));
        const golden = view.UNSAFE_root.findAll((n: { props: { source?: unknown; testID?: unknown }; type: unknown }) =>
            typeof n.type === 'string' && typeof n.props.testID === 'string' && /^set-[^r]/.test(n.props.testID as string))
            .filter((n: { findAll: (p: (m: { props: { source?: unknown } }) => boolean) => unknown[] }) =>
                n.findAll((m) => m.props.source === PAPER.markers.gold.art).length > 0)
            .map((n: { props: { testID?: unknown } }) => n.props.testID);
        expect([...new Set(golden)]).toEqual(['set-all']);
        expect(screen.getByTestId('tab-equipment-gold')).toBeTruthy();
        expect(screen.queryByTestId('tab-consumable-gold')).toBeNull();
    });

    it('opens a piece on stone, with the gold block to wear it and underlined words to discard', () => {
        const view = render(app(<InventoryScreen />, storeFor('satchel-full')));
        fireEvent.press(screen.getAllByTestId(/^item-weapon-/)[0]);
        expect(screen.getByTestId('satchel-panel-stone')).toBeTruthy();
        expect(screen.getByTestId('panel-action')).toBeTruthy();
        expect(StyleSheet.flatten(screen.getByText('Discard').props.style).textDecorationLine).toBe('underline');
        expect(oldPieces(view)).toEqual([]);
    });
});

describe('Self', () => {
    it('stands the page and VITAE on slate, with no brass and no gold arch', () => {
        const view = render(app(<CharacterScreen />));
        expect(screen.getByTestId('self-slate-page')).toBeTruthy();
        expect(screen.getByTestId('self-vitae-bar')).toBeTruthy();
        expect(screen.getByTestId('self-level-stone', { includeHiddenElements: true })).toBeTruthy();
        expect(screen.getByTestId('self-arch-edge').props.stroke).toBeDefined();
        expect(sources(view)).toContain(PAPER.markers.plain.art);
        expect(oldPieces(view)).toEqual([]);
    });

    it('gives the arch the room the slate bar leaves, before the page is measured', () => {
        const window = { width: 375, height: 667, scale: 1, fontScale: 1 };
        const spy = jest.spyOn(Dimensions, 'get').mockReturnValue(window);
        try {
            render(app(<CharacterScreen />));
            const page = { width: window.width, height: window.height - SLATE_DOCK_ROOM };
            const { archWidth, archHeight } = altarpieceLayout({ ...page, insetTop: 0, hasEffects: false });
            const pictures = screen.UNSAFE_root.findAll((n: { props: { testID?: unknown }; type: unknown }) => n.props.testID === 'self-portrait' || n.props.testID === 'self-portrait-cycle');
            const box = StyleSheet.flatten(pictures[pictures.length - 1].props.style);
            expect([box.width, box.height]).toEqual([archWidth, archHeight]);
        } finally {
            spy.mockRestore();
        }
    });

    it('marks an effect on its own stone', () => {
        const store = storeFor();
        const effect = [...effectsLibrary.registry.values()][0];
        const player = store.getState().player;
        store.setState({ player: { ...player, effects: applyEffect([], effect, 0).activeEffects } });
        const view = render(app(<CharacterScreen />, store));
        expect(screen.getByTestId('self-effect-stone')).toBeTruthy();
        expect(oldPieces(view)).toEqual([]);
    });
});

describe('the ledger, the deck and the foes', () => {
    it('sets the ledger on stones, with no vellum', () => {
        const view = render(app(<MemoirScreen />, storeFor('satchel-full')));
        expect(screen.getByTestId('memoir-slate-head')).toBeTruthy();
        expect(draws(view, 'k1-panel')).toBe(true);
        expect(oldPieces(view)).toEqual([]);
    });

    it('sets the deck rows on stone, and the opened card beside its lines', () => {
        const view = render(app(<DeckScreen />, storeFor('deck-full')));
        expect(screen.getAllByTestId(/^deck-stone-/).length).toBeGreaterThan(0);
        expect(draws(view, 'k1-panel')).toBe(true);
        expect(oldPieces(view)).toEqual([]);
    });

    it('turns the foes tiles and the entry blocks to stone', () => {
        const ledger = render(app(<FoesScreen />));
        expect(screen.getByTestId('foes-slate-head')).toBeTruthy();
        expect(screen.getByTestId('foes-tile-quay-crab-stone')).toBeTruthy();
        expect(oldPieces(ledger)).toEqual([]);
        ledger.unmount();
        const entry = render(app(<FoeEntryScreen />));
        expect(screen.getByTestId('foe-entry-slate-head')).toBeTruthy();
        expect(screen.getByTestId('foe-entry-arena-light')).toBeTruthy();
        expect(draws(entry, 'k1-panel')).toBe(true);
        expect(oldPieces(entry)).toEqual([]);
    });

    it('inks the level stone from the stone, which Pale stone needs', () => {
        act(() => forceSlate('pale-stone'));
        render(app(<CharacterScreen />));
        const caption = screen.getByText('LVL', { includeHiddenElements: true });
        expect(StyleSheet.flatten(caption.props.style).color).toBe(THEMES['pale-stone'].inks.stone.quiet);
    });

    it('takes the stone ink for words on stone in every theme', () => {
        for (const id of THEME_ORDER) {
            act(() => forceSlate(id));
            const view = render(app(<MemoirScreen />));
            expect([id, colorOf('memoir-souls-line')]).toEqual([id, THEMES[id].inks.stone.words]);
            view.unmount();
        }
    });
});
