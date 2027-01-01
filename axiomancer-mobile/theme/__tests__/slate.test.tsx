/**
 * The slate switch and the live theme: off for players, on for a dev who asks,
 * and a choice that repaints at once and is kept.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import { act, render } from '@testing-library/react-native';
import React from 'react';
import { Text } from 'react-native';

import { LOOKS, lookOf, useLook } from '@/components/experience/looks';
import { devSettingsStore } from '@/state/dev/dev-settings';
import {
    OnSurface, ThemeScope, forceSlate, getTheme, hydrateTheme, makeThemeStyles, readSlateRequest, setTheme, slateOn, useGround, useInks, useTheme,
} from '../slate';
import { THEMES, THEME_KEY } from '../themes';

const dev = globalThis as typeof globalThis & { __DEV__: boolean };

beforeEach(async () => {
    await AsyncStorage.clear();
    forceSlate(null);
    devSettingsStore.set({ slateLook: false });
    setTheme('slate-on-paper');
});
afterEach(() => {
    dev.__DEV__ = true;
    globalThis.__AXM_SLATE__ = undefined;
    forceSlate(null);
    devSettingsStore.set({ slateLook: false });
});

function Look() {
    return <Text testID="look">{useLook('W-01')}</Text>;
}

describe('the switch', () => {
    it('is off unless asked, and every place keeps the look table', () => {
        expect(slateOn()).toBe(false);
        expect(lookOf('W-01')).toBe(LOOKS['W-01']);
        expect(lookOf('W-05')).toBe('normal');
    });

    it('turns every place to slate from the dev settings, on the screen that is open', () => {
        const view = render(<Look />);
        expect(view.getByTestId('look').props.children).toBe('vellum');
        act(() => devSettingsStore.set({ slateLook: true }));
        expect(view.getByTestId('look').props.children).toBe('slate');
        expect(lookOf('W-05')).toBe('slate');
    });

    it('a forced answer outranks the saved one, and null hands it back', () => {
        devSettingsStore.set({ slateLook: true });
        forceSlate('off');
        expect(slateOn()).toBe(false);
        forceSlate('pale-stone');
        expect(slateOn()).toBe(true);
        expect(getTheme().id).toBe('pale-stone');
        forceSlate(null);
        expect(getTheme().id).toBe('slate-on-paper');
    });

    it('stays off in a build without dev tools, whatever asks', () => {
        devSettingsStore.set({ slateLook: true });
        forceSlate('night-sea');
        dev.__DEV__ = false;
        expect(slateOn()).toBe(false);
        expect(lookOf('W-01')).toBe('vellum');
    });

    it('reads a harness global first, then the address, and ignores a name it does not know', () => {
        expect(readSlateRequest('?fixture=x&slate=night-sea')).toBe('night-sea');
        expect(readSlateRequest('?slate=on')).toBe('on');
        expect(readSlateRequest('?slate=ashen-gold')).toBeNull();
        expect(readSlateRequest('')).toBeNull();
        globalThis.__AXM_SLATE__ = 'old-colors';
        expect(readSlateRequest('?slate=night-sea')).toBe('old-colors');
    });
});

describe('the theme', () => {
    const useStyles = makeThemeStyles((theme) => ({ box: { color: theme.gold.fill } }));
    function Probe({ id = 'probe' }: { id?: string }) {
        return <Text testID={id} style={useStyles().box}>{[useTheme().id, useInks().words, useGround('people')].join(' ')}</Text>;
    }

    it('repaints at once, and the choice is kept for the next start', async () => {
        const view = render(<Probe />);
        act(() => setTheme('old-colors'));
        expect(view.getByTestId('probe').props.children).toBe('old-colors #ece0c8 #120d08');
        expect(view.getByTestId('probe').props.style).toMatchObject({ color: '#dcb04a' });
        expect(await AsyncStorage.getItem(THEME_KEY)).toBe('old-colors');
    });

    it('comes back from storage; an unknown or missing value is the default', async () => {
        await AsyncStorage.setItem(THEME_KEY, 'night-sea');
        await hydrateTheme();
        expect(getTheme()).toBe(THEMES['night-sea']);
        await AsyncStorage.setItem(THEME_KEY, 'frost-marrow');
        await hydrateTheme();
        expect(getTheme().id).toBe('slate-on-paper');
        await AsyncStorage.removeItem(THEME_KEY);
        await hydrateTheme();
        expect(getTheme().id).toBe('slate-on-paper');
    });

    it('a scope draws another theme inside the live one, and words take the ink of what they stand on', () => {
        const view = render(
            <ThemeScope theme="pale-stone">
                <Probe id="ground" />
                <OnSurface surface="stone"><Probe id="stone" /></OnSurface>
            </ThemeScope>,
        );
        expect(view.getByTestId('ground').props.children).toContain('pale-stone #f2e9d8');
        expect(view.getByTestId('stone').props.children).toContain('pale-stone #1d1811');
        expect(getTheme().id).toBe('slate-on-paper');
    });

    it('Colored light gives each kind of screen its own ground', () => {
        const { ground } = THEMES['colored-light'];
        expect(ground).toEqual({ map: '#0d2422', fight: '#0a2028', reward: '#1c1430', people: '#2b0f0d', other: '#0d2422' });
    });
});
