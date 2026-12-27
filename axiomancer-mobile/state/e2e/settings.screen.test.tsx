/**
 * Hermetic E2E — the `/settings` screen over its
 * own settings store and an in-memory slot store.
 */

import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';

import SettingsTabScreen from '@/app/(tabs)/settings/index';
import SettingsScreen from '@/app/settings/index';
import { createMemorySlotStore } from '@/state/persistence/memorySlotStore';
import { FEEDBACK_COPY, SETTINGS_COPY } from '@/state/presenters/settings.engine';
import { DEFAULT_SETTINGS, createSettingsStore } from '@/state/settings';
import { createAppStore } from '@/state/store';
import { withAllProviders } from '@/test-utils/withAllProviders';
import { DEFAULT_THEME_ID } from '@/theme/palette';
import { getActiveThemeId, setActiveTheme } from '@/theme/runtime';

const mockSendFeedback = jest.fn<(draft: { kind: string; text: string }) => Promise<boolean>>();
const mockCanSendFeedback = jest.fn(() => true);
jest.mock('@/lib/feedback', () => ({
    canSendFeedback: () => mockCanSendFeedback(),
    sendFeedback: (draft: { kind: string; text: string }) => mockSendFeedback(draft),
}));

const mockReplace = jest.fn();
const mockBack = jest.fn();
jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ replace: mockReplace, push: jest.fn(), back: mockBack, canGoBack: () => true }),
    useLocalSearchParams: () => ({}),
}));

afterEach(() => {
    jest.clearAllMocks();
    setActiveTheme(DEFAULT_THEME_ID);
});

const NO_STORAGE = { getItem: async () => null, setItem: async () => undefined, removeItem: async () => undefined };

function mount(inRun: boolean, Screen: React.ComponentType = SettingsScreen) {
    const slots = createMemorySlotStore({ activeSlot: inRun ? 1 : null });
    const store = createAppStore({ adapter: slots });
    const settings = createSettingsStore({ storage: NO_STORAGE });
    const { tree } = withAllProviders(<Screen />, { store, slots, settings });
    render(tree);
    return { store, slots, settings };
}

describe('/settings', () => {
    it('renders every player row, with the theme picker expanded', () => {
        mount(false);
        expect(screen.getByTestId('theme-switcher')).toBeTruthy();
        expect(screen.getByTestId('theme-ashen-gold')).toBeTruthy();
        for (const id of ['settings-text-scale', 'settings-card-text', 'settings-reduced-motion', 'settings-haptics', 'settings-music-on', 'settings-music', 'settings-sfx', 'settings-reset']) {
            expect(screen.getByTestId(id)).toBeTruthy();
        }
        // The run-only row is absent outside a run.
        expect(screen.queryByTestId('settings-return-to-title')).toBeNull();
    });

    it('segmented rows write the settings store', () => {
        const { settings } = mount(false);
        act(() => { fireEvent.press(screen.getByTestId('settings-text-scale-1.3')); });
        act(() => { fireEvent.press(screen.getByTestId('settings-reduced-motion-on')); });
        act(() => { fireEvent.press(screen.getByTestId('settings-haptics-false')); });
        expect(settings.get()).toEqual({ ...DEFAULT_SETTINGS, textScale: 1.3, reducedMotion: 'on', haptics: false });
    });

    it('the sound lines are whole at the largest text size: neither is cut to a line count', () => {
        const { settings } = mount(false);
        act(() => { settings.set({ textScale: 1.3 }); });
        for (const line of [SETTINGS_COPY.musicSwitchHint, SETTINGS_COPY.soundNote]) {
            expect(screen.getByText(line).props.numberOfLines).toBeUndefined();
        }
    });

    it('Card text is Words until Glyphs is pressed, and writes the store', () => {
        const { settings } = mount(false);
        expect(settings.get().cardText).toBe('words');
        act(() => { fireEvent.press(screen.getByTestId('settings-card-text-glyphs')); });
        expect(settings.get().cardText).toBe('glyphs');
        act(() => { fireEvent.press(screen.getByTestId('settings-card-text-words')); });
        expect(settings.get().cardText).toBe('words');
    });

    it('volume steppers move by 10 and clamp', () => {
        const { settings } = mount(false);
        act(() => { fireEvent.press(screen.getByTestId('settings-music-up')); });
        expect(settings.get().musicVolume).toBe(DEFAULT_SETTINGS.musicVolume + 10);
        expect(screen.getByTestId('settings-music-value').props.children).toBe(`${DEFAULT_SETTINGS.musicVolume + 10}%`);
        for (let i = 0; i < 12; i++) act(() => { fireEvent.press(screen.getByTestId('settings-sfx-down')); });
        expect(settings.get().sfxVolume).toBe(0);
    });

    it('RESET SETTINGS asks, then restores the defaults', () => {
        const { settings } = mount(false);
        settings.set({ haptics: false, textScale: 0.9 });
        act(() => { fireEvent.press(screen.getByTestId('settings-reset')); });
        act(() => { fireEvent.press(screen.getByTestId('settings-reset-confirm-confirm')); });
        expect(settings.get()).toEqual(DEFAULT_SETTINGS);
    });

    it('RESET SETTINGS also restores the colour theme, as its body promises', () => {
        mount(false);
        act(() => { setActiveTheme('ember-depths'); });
        expect(getActiveThemeId()).toBe('ember-depths');
        act(() => { fireEvent.press(screen.getByTestId('settings-reset')); });
        act(() => { fireEvent.press(screen.getByTestId('settings-reset-confirm-confirm')); });
        expect(getActiveThemeId()).toBe(DEFAULT_THEME_ID);
    });

    it('inside a run: RETURN TO TITLE saves and lands on the menu', async () => {
        const { store, slots } = mount(true);
        store.setState({ flags: ['keepsake'] } as never);

        await act(async () => { fireEvent.press(screen.getByTestId('settings-return-to-title')); });
        expect(slots.readSlot(1)?.flags).toEqual(['keepsake']);
        expect(mockReplace).toHaveBeenCalledWith('/?menu=1');
    });

    it('the back control pops the screen', () => {
        mount(false);
        act(() => { fireEvent.press(screen.getByTestId('settings-back')); });
        expect(mockBack).toHaveBeenCalledTimes(1);
    });
});

describe('rows that do nothing yet', () => {
    it.each([
        ['the route host', SettingsScreen],
        ['the tab host', SettingsTabScreen],
    ])('%s shows no Story Mode row but does show the feedback row', (_name, Screen) => {
        mount(true, Screen);
        expect(screen.queryByTestId('settings-story-mode')).toBeNull();
        expect(screen.queryByText(/STORY/)).toBeNull();
        expect(screen.getByTestId('settings-feedback')).toBeTruthy();
    });

    it.each([
        ['the route host', SettingsScreen],
        ['the tab host', SettingsTabScreen],
    ])('%s hides the feedback row and its heading in a build that cannot send it', (_name, Screen) => {
        mockCanSendFeedback.mockReturnValue(false);
        try {
            mount(true, Screen);
            expect(screen.queryByTestId('settings-feedback')).toBeNull();
            expect(screen.queryByText(SETTINGS_COPY.sections.feedback)).toBeNull();
            expect(screen.getByTestId('settings-reset')).toBeTruthy();
        } finally {
            mockCanSendFeedback.mockReturnValue(true);
        }
    });
});

describe('CREDITS', () => {
    it.each([
        ['the route host', SettingsScreen],
        ['the tab host', SettingsTabScreen],
    ])('%s opens a sheet with the four groups in order and closes it', (_name, Screen) => {
        mount(false, Screen);
        expect(screen.queryByTestId('credits-sheet-list')).toBeNull();
        act(() => { fireEvent.press(screen.getByTestId('settings-credits')); });
        const groups = screen.getAllByTestId(/^credits-sheet-group-/);
        expect([...new Set(groups.map((g) => g.props.testID))]).toEqual(
            ['icons', 'art', 'music', 'fonts'].map((id) => `credits-sheet-group-${id}`),
        );
        for (const id of ['icons', 'art', 'music', 'fonts']) {
            const group = screen.getByTestId(`credits-sheet-group-${id}`);
            expect(within(group).getAllByTestId('credits-sheet-line').length).toBeGreaterThan(0);
        }
        act(() => { fireEvent.press(screen.getByTestId('credits-sheet-close')); });
        expect(screen.queryByTestId('credits-sheet-list')).toBeNull();
    });

    it('prints the game-icons attribution and its licence', () => {
        mount(false);
        act(() => { fireEvent.press(screen.getByTestId('settings-credits')); });
        const icons = screen.getByTestId('credits-sheet-group-icons');
        expect(within(icons).getByText('Icons made by Delapouite, Lorc, Sbed, Skoll')).toBeTruthy();
        expect(within(icons).getByText('CC BY 3.0')).toBeTruthy();
    });
});

describe('the music switch', () => {
    it('writes musicOn, keeps the volume, and RESET turns it back on', () => {
        const { settings } = mount(false);
        act(() => { fireEvent.press(screen.getByTestId('settings-music-on-false')); });
        expect(settings.get().musicOn).toBe(false);
        expect(settings.get().musicVolume).toBe(DEFAULT_SETTINGS.musicVolume);
        act(() => { fireEvent.press(screen.getByTestId('settings-reset')); });
        act(() => { fireEvent.press(screen.getByTestId('settings-reset-confirm-confirm')); });
        expect(settings.get().musicOn).toBe(true);
    });
});

describe('the two hosts', () => {
    it('the route host has the close control; the tab host has none', () => {
        const route = mount(false, SettingsScreen);
        expect(screen.getByTestId('settings-screen')).toBeTruthy();
        expect(screen.getByTestId('settings-back')).toBeTruthy();
        void route;
    });

    it('the tab host renders the same body without the close control', () => {
        mount(false, SettingsTabScreen);
        expect(screen.getByTestId('settings-screen')).toBeTruthy();
        expect(screen.queryByTestId('settings-back')).toBeNull();
    });
});

describe('SEND FEEDBACK', () => {
    beforeEach(() => { mockSendFeedback.mockResolvedValue(true); });
    const open = () => { act(() => { fireEvent.press(screen.getByTestId('settings-feedback')); }); };

    it('SUBMIT is disabled until a kind is picked and text is typed, then posts once and closes with the thanks line', async () => {
        mount(false);
        open();
        const submit = () => screen.getByTestId('feedback-sheet-submit');
        expect(submit().props.accessibilityState?.disabled).toBe(true);
        act(() => { fireEvent.changeText(screen.getByTestId('feedback-sheet-text'), 'the map jumps'); });
        expect(submit().props.accessibilityState?.disabled).toBe(true);
        act(() => { fireEvent.press(screen.getByTestId('feedback-sheet-kind-bug')); });
        expect(submit().props.accessibilityState?.disabled).toBe(false);
        expect(screen.getByTestId('feedback-sheet-count').props.children).toBe('13 / 1000');
        await act(async () => { fireEvent.press(submit()); });
        expect(mockSendFeedback).toHaveBeenCalledTimes(1);
        expect(mockSendFeedback).toHaveBeenCalledWith({ kind: 'bug', text: 'the map jumps' });
        expect(screen.queryByTestId('feedback-sheet-text')).toBeNull();
        expect(screen.getByTestId('settings-feedback-thanks').props.children).toBe('Thanks.');
        open();
        expect(screen.getByTestId('feedback-sheet-text').props.value).toBe('');
    });

    it('a failed post keeps the draft, says it was not sent, and a retry can succeed', async () => {
        mockSendFeedback.mockResolvedValueOnce(false);
        mount(false);
        open();
        act(() => { fireEvent.changeText(screen.getByTestId('feedback-sheet-text'), 'the map jumps'); });
        act(() => { fireEvent.press(screen.getByTestId('feedback-sheet-kind-bug')); });
        await act(async () => { fireEvent.press(screen.getByTestId('feedback-sheet-submit')); });
        expect(screen.getByTestId('feedback-sheet-text').props.value).toBe('the map jumps');
        expect(screen.getByTestId('feedback-sheet-status').props.children).toMatch(/Not sent/);
        expect(screen.queryByTestId('settings-feedback-thanks')).toBeNull();
        await act(async () => { fireEvent.press(screen.getByTestId('feedback-sheet-submit')); });
        expect(mockSendFeedback).toHaveBeenCalledTimes(2);
        expect(screen.queryByTestId('feedback-sheet-text')).toBeNull();
        expect(screen.getByTestId('settings-feedback-thanks')).toBeTruthy();
    });

    const typeAndPick = () => {
        act(() => { fireEvent.changeText(screen.getByTestId('feedback-sheet-text'), 'the map jumps'); });
        act(() => { fireEvent.press(screen.getByTestId('feedback-sheet-kind-bug')); });
    };

    it('while the post is pending it says so, disables SUBMIT and ignores a second press', async () => {
        let resolve: (sent: boolean) => void = () => undefined;
        mockSendFeedback.mockReturnValueOnce(new Promise<boolean>((r) => { resolve = r; }));
        mount(false);
        open();
        typeAndPick();
        act(() => { fireEvent.press(screen.getByTestId('feedback-sheet-submit')); });
        expect(screen.getByTestId('feedback-sheet-status').props.children).toBe(FEEDBACK_COPY.sending);
        expect(screen.getByTestId('feedback-sheet-submit').props.accessibilityState?.disabled).toBe(true);
        act(() => { fireEvent.press(screen.getByTestId('feedback-sheet-submit')); });
        expect(mockSendFeedback).toHaveBeenCalledTimes(1);
        await act(async () => { resolve(true); });
        expect(screen.queryByTestId('feedback-sheet-text')).toBeNull();
    });

    it('a post that rejects keeps the draft, says it was not sent and re-arms SUBMIT', async () => {
        mockSendFeedback.mockRejectedValueOnce(new Error('offline'));
        mount(false);
        open();
        typeAndPick();
        await act(async () => { fireEvent.press(screen.getByTestId('feedback-sheet-submit')); });
        expect(screen.getByTestId('feedback-sheet-status').props.children).toBe(FEEDBACK_COPY.failed);
        expect(screen.getByTestId('feedback-sheet-text').props.value).toBe('the map jumps');
        expect(screen.getByTestId('feedback-sheet-submit').props.accessibilityState?.disabled).toBe(false);
        expect(screen.queryByTestId('settings-feedback-thanks')).toBeNull();
    });

    it('CANCEL and the back gesture close it and the text is gone on reopening', () => {
        mount(false);
        open();
        act(() => { fireEvent.changeText(screen.getByTestId('feedback-sheet-text'), 'draft'); });
        act(() => { fireEvent.press(screen.getByTestId('feedback-sheet-cancel')); });
        expect(screen.queryByTestId('feedback-sheet-text')).toBeNull();
        expect(screen.queryByTestId('settings-feedback-thanks')).toBeNull();
        open();
        expect(screen.getByTestId('feedback-sheet-text').props.value).toBe('');
        act(() => { fireEvent(screen.getByTestId('feedback-sheet'), 'requestClose'); });
        expect(screen.queryByTestId('feedback-sheet-text')).toBeNull();
    });

    it('a tap outside closes it', () => {
        mount(false);
        open();
        act(() => { fireEvent.press(screen.getByTestId('feedback-sheet-backdrop')); });
        expect(screen.queryByTestId('feedback-sheet-text')).toBeNull();
    });
});
