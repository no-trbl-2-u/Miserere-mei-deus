/**
 * The menus and the title in the slate look: each draws the kit's stone and
 * gold, and none of the brass, vellum or scroll pieces it wears with the switch
 * off. Gold blocks are named by exact test id.
 */

import React from 'react';
import { Modal, StyleSheet } from 'react-native';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';

import CharacterSelectScreen from '@/app/character-select/index';
import SaveSlotsScreen from '@/app/saves/index';
import SettingsScreen from '@/app/settings/index';
import { CorruptSaveModal } from '@/components/CorruptSaveModal';
import { EmbarkButton } from '@/components/EmbarkButton';
import { KitBackdrop, KitDivider, KitHeader, KitImage } from '@/components/experience/KitBackdrop';
import { ConfirmSheet } from '@/components/menu/ConfirmSheet';
import { FeedbackSheet } from '@/components/menu/FeedbackSheet';
import { MainMenu } from '@/components/menu/MainMenu';
import { wordmarkLines } from '@/components/menu/SlateTitleParts';
import { CreditsSheet } from '@/components/settings/CreditsSheet';
import { RulesGlossarySheet } from '@/components/settings/RulesGlossarySheet';
import { SlatePiece, SlateYes } from '@/components/slate';
import { TitleScreen } from '@/components/TitleScreen';
import { createNewGameState } from '@mechanics';
import { Image } from '@/lib/platform/image';
import { createMemorySlotStore } from '@/state/persistence/memorySlotStore';
import { TITLE_COPY, TITLE_TIMING } from '@/state/presenters/title.engine';
import { createSettingsStore } from '@/state/settings';
import { createAppStore } from '@/state/store';
import { PrevSessionCrashPrompt } from '@/components/PrevSessionCrashPrompt';
import { ToastHost } from '@/components/ToastHost';
import { mockFixedRng } from '@/test-utils/rng';
import { withAllProviders } from '@/test-utils/withAllProviders';
import { forceSlate } from '@/theme/slate';
import { THEME_ORDER, THEMES } from '@/theme/themes';

let mockParams: Record<string, string> = {};
jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ replace: jest.fn(), push: jest.fn(), back: jest.fn(), canGoBack: () => true }),
    useLocalSearchParams: () => mockParams,
}));
jest.mock('@/state/logging', () => ({
    ...(jest.requireActual('@/state/logging') as object),
    getPrevSessionCrash: () => ({ kind: 'global-error', message: 'boom' }),
    getPrevSessionLogTail: () => [],
}));
jest.mock('@/lib/feedback', () => ({ canSendFeedback: () => true, sendFeedback: async () => true }));

const noop = () => undefined;
const NO_STORAGE = { getItem: async () => null, setItem: async () => undefined, removeItem: async () => undefined };

beforeEach(() => {
    mockFixedRng(0.5);
    mockParams = {};
    forceSlate('slate-on-paper');
});
afterEach(() => forceSlate(null));

function mount(node: React.ReactElement, slots = createMemorySlotStore({ activeSlot: 1 })) {
    const store = createAppStore({ adapter: slots });
    const settings = createSettingsStore({ storage: NO_STORAGE });
    return render(withAllProviders(node, { store, slots, settings }).tree);
}

/** No brass, vellum or scroll piece anywhere in the tree. */
function expectNoOldPiece() {
    for (const Old of [KitBackdrop, KitImage, KitHeader, KitDivider, EmbarkButton]) {
        expect(screen.UNSAFE_queryAllByType(Old as React.ComponentType<never>)).toHaveLength(0);
    }
}

/** The painted stones drawn inside the element with this test id. */
const stones = (id: string) => within(screen.getByTestId(id)).UNSAFE_queryAllByType(SlatePiece).map((p) => p.props.piece as string);
/** The gold blocks on screen, by test id. */
const goldBlocks = () => screen.UNSAFE_queryAllByType(SlateYes).map((y) => y.props.testID as string);

describe('the title under slate', () => {
    beforeEach(() => { jest.useFakeTimers(); });
    afterEach(() => { jest.useRealTimers(); });

    const play = () => act(() => { jest.advanceTimersByTime(TITLE_TIMING.holdMs + TITLE_TIMING.liftMs); });

    it('puts the name on a slab in two lines, over the lit wood, with EMBARK as the only gold', () => {
        mount(<TitleScreen menu={null} />);
        expect(wordmarkLines(TITLE_COPY.wordmark)).toEqual(['Miserere', 'Mei, Deus']);
        expect(stones('title-slab')).toEqual(['k1-panel']);
        const name = screen.getByTestId('title-wordmark');
        expect(name.props.accessibilityLabel).toBe(TITLE_COPY.wordmark);
        expect(String(name.props.children).split('\n')).toHaveLength(2);
        expect(screen.getByTestId('title-light', { includeHiddenElements: true })).toBeTruthy();
        expect(screen.getByTestId('title-foot', { includeHiddenElements: true })).toBeTruthy();
        expect(StyleSheet.flatten(screen.getByTestId('title-wood').props.style).filter).toMatch(/brightness/);
        expect(screen.getByText(TITLE_COPY.psalm)).toBeTruthy();
        expect(screen.getByText(TITLE_COPY.footer)).toBeTruthy();
        expect(goldBlocks()).toEqual(['title-embark']);
        expectNoOldPiece();
    });

    it('keeps EMBARK shut until its fade, and keeps its spoken label', () => {
        mount(<TitleScreen menu={<></>} />);
        const embark = () => screen.getByTestId('title-embark');
        expect(embark().props.accessibilityState).toMatchObject({ disabled: true });
        play();
        expect(embark().props.accessibilityLabel).toBe(TITLE_COPY.embarkLabel);
        fireEvent.press(embark());
        expect(screen.getByTestId('title-menu')).toBeTruthy();
    });
});

describe('the main menu under slate', () => {
    const menu = () => <MainMenu embedded onContinue={noop} onNewGame={noop} onLoadGame={noop} onSettings={noop} />;

    it('is stone rows under one gold verb, NEW GAME on a fresh device', () => {
        mount(menu(), createMemorySlotStore());
        expect(goldBlocks()).toEqual(['main-menu-new-game']);
        for (const id of ['main-menu-load-game', 'main-menu-settings']) expect(stones(id)).toEqual(['k2-tag']);
        expectNoOldPiece();
    });
});

describe('the save slots under slate', () => {
    it('is a stone head and three stone rows, with no gold block', () => {
        mockParams = { mode: 'new' };
        mount(<SaveSlotsScreen />, createMemorySlotStore());
        expect(stones('slate-header')).toContain('k1-panel');
        for (const slot of [1, 2, 3]) {
            expect(stones(`save-slot-${slot}`)).toEqual(['k1-panel', 'k2-tag']);
            expect(stones(`save-slot-${slot}-action`)).toEqual(['k2-tag']);
        }
        expect(screen.getByTestId('saves-back')).toBeTruthy();
        expect(goldBlocks()).toEqual([]);
        expectNoOldPiece();
    });
});

describe('the save slots with saves, under slate', () => {
    it('gives the gold bar to the newest save alone', () => {
        mockParams = { mode: 'load' };
        const state = createNewGameState({ characterId: 'the-chosen' });
        const slots = createMemorySlotStore({ initial: { 1: { state, savedAt: 1000 }, 2: { state, savedAt: 9000 }, 3: { state, savedAt: 5000 } } });
        mount(<SaveSlotsScreen />, slots);
        expect(screen.getByTestId('save-slot-2-action-picked')).toBeTruthy();
        expect(screen.queryByTestId('save-slot-1-action-picked')).toBeNull();
        expect(screen.queryByTestId('save-slot-3-action-picked')).toBeNull();
    });
});

describe('the character select under slate', () => {
    it('is stone parts, CONFIRM the one gold block and the picked square on the gold marker', () => {
        mockParams = { slot: '1' };
        mount(<CharacterSelectScreen />, createMemorySlotStore());
        expect(stones('character-select-portrait')).toEqual(['k1-panel']);
        expect(stones('character-select-relic')).toEqual(['k1-panel']);
        expect(stones('character-select-stat-heart')).toEqual(['k2-tag']);
        expect(goldBlocks()).toEqual(['character-select-confirm']);
        const picked = within(screen.getByTestId('character-select-carousel')).getAllByRole('button').filter((b) => b.props.accessibilityState.selected);
        expect(picked).toHaveLength(1);
        // The picked square stands on the gold marker, and no other does.
        const art = (node: (typeof picked)[number]) => node.findAllByType(Image)[0]!.props.source;
        expect(art(picked[0]!)).toBe(THEMES['slate-on-paper'].markers.gold.art);
        const others = within(screen.getByTestId('character-select-carousel')).getAllByRole('button').filter((b) => !b.props.accessibilityState.selected);
        for (const square of others) expect(art(square)).not.toBe(THEMES['slate-on-paper'].markers.gold.art);
        expectNoOldPiece();
    });

    it('refuses CONFIRM on a locked square and shows its question mark', () => {
        mockParams = { slot: '1', locked: '1' };
        mount(<CharacterSelectScreen />, createMemorySlotStore());
        expect(screen.getByTestId('character-select-confirm').props.accessibilityState).toMatchObject({ disabled: true });
        expect(screen.getByTestId('character-select-empty')).toBeTruthy();
    });
});

describe('Settings under slate', () => {
    it('draws every row on stone, with a gold line under each set choice', () => {
        mount(<SettingsScreen />);
        expect(stones('slate-header')).toContain('k1-panel');
        for (const id of ['settings-text-scale', 'settings-card-text', 'settings-reduced-motion', 'settings-haptics', 'settings-music-on', 'settings-music', 'settings-sfx']) {
            expect(stones(id)).toContain('k1-panel');
        }
        for (const id of ['settings-rules-glossary', 'settings-credits', 'settings-feedback', 'settings-reset']) {
            expect(stones(id)).toEqual(['k2-tag']);
        }
        expect(screen.getByTestId('settings-text-scale-1-gold')).toBeTruthy();
        expect(screen.queryByTestId('settings-text-scale-1.3-gold')).toBeNull();
        fireEvent.press(screen.getByTestId('settings-text-scale-1.3'));
        expect(screen.getByTestId('settings-text-scale-1.3-gold')).toBeTruthy();
        expect(goldBlocks()).toEqual([]);
        expectNoOldPiece();
    });

    it('steps the volume from its marker stones', () => {
        mount(<SettingsScreen />);
        const before = screen.getByTestId('settings-music-value').props.children;
        fireEvent.press(screen.getByTestId('settings-music-down'));
        expect(screen.getByTestId('settings-music-value').props.children).not.toBe(before);
        expect(screen.getByTestId('settings-music-level')).toBeTruthy();
    });
});

describe('the pop-ups under slate', () => {
    const sheets: readonly [string, React.ReactElement, string[]][] = [
        ['confirm', <ConfirmSheet key="c" visible title="t" body="b" confirmLabel="YES" cancelLabel="NO" onConfirm={noop} onCancel={noop} />, ['confirm-sheet-confirm']],
        ['torn save', <CorruptSaveModal key="x" visible onConfirm={noop} onCancel={noop} />, ['corrupt-save-confirm']],
        ['feedback', <FeedbackSheet key="f" visible onSubmit={noop} onClose={noop} />, ['feedback-sheet-submit']],
        ['credits', <CreditsSheet key="r" visible onClose={noop} />, []],
        ['rules', <RulesGlossarySheet key="g" visible onClose={noop} />, []],
    ];

    it.each(sheets)('the %s sheet is a stone panel in every theme', (_name, sheet, gold) => {
        for (const id of THEME_ORDER) {
            forceSlate(id);
            const view = mount(sheet);
            const modal = view.UNSAFE_getByType(Modal);
            expect(within(modal).UNSAFE_queryAllByType(SlatePiece).length).toBeGreaterThan(0);
            expect(goldBlocks()).toEqual(gold);
            view.unmount();
        }
    });
});

describe('the strips over a screen under slate', () => {
    it('draws the crash banner and its report head on stone', () => {
        mount(<PrevSessionCrashPrompt />);
        expect(stones('prev-crash-banner')).toEqual(['k2-tag']);
        fireEvent.press(screen.getByTestId('prev-crash-view'));
        expect(within(screen.UNSAFE_getByType(Modal)).UNSAFE_queryAllByType(SlatePiece).map((p) => p.props.piece)).toContain('k1-panel');
        fireEvent.press(screen.getByTestId('prev-crash-close'));
        expect(screen.queryByTestId('prev-crash-banner')).toBeNull();
    });

    it('draws a toast on a stone tag', () => {
        const slots = createMemorySlotStore();
        const store = createAppStore({ adapter: slots });
        store.setState({ notifications: { levelUpAcknowledged: true, questAcknowledged: true, toast: { text: 'a road opens', id: 1 } } });
        render(withAllProviders(<ToastHost />, { store, slots, settings: createSettingsStore({ storage: NO_STORAGE }) }).tree);
        expect(stones('toast-slate')).toEqual(['k2-tag']);
    });
});
