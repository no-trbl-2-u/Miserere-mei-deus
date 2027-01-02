/** The dev row that turns slate on and picks its theme. */
import { afterEach, describe, expect, it } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { DebugSlateSwitch } from '@/components/DebugSlateSwitch';
import { devSettingsStore } from '@/state/dev/dev-settings';
import { forceSlate, getTheme, setTheme, slateOn } from '@/theme/slate';

const dev = globalThis as typeof globalThis & { __DEV__: boolean };
afterEach(() => {
    dev.__DEV__ = true;
    forceSlate(null);
    devSettingsStore.set({ slateLook: false });
    setTheme('slate-on-paper');
});

describe('DebugSlateSwitch', () => {
    it('turns slate on and off, and saves it', () => {
        render(<DebugSlateSwitch />);
        fireEvent.press(screen.getByTestId('debug-slate-toggle'));
        expect(slateOn()).toBe(true);
        expect(devSettingsStore.get().slateLook).toBe(true);
        fireEvent.press(screen.getByTestId('debug-slate-toggle'));
        expect(slateOn()).toBe(false);
    });

    it('turns off a look a link had forced on', () => {
        forceSlate('pale-stone');
        render(<DebugSlateSwitch />);
        fireEvent.press(screen.getByTestId('debug-slate-toggle'));
        expect(slateOn()).toBe(false);
    });

    it('picks a theme', () => {
        render(<DebugSlateSwitch />);
        fireEvent.press(screen.getByTestId('debug-slate-theme-night-sea'));
        expect(getTheme().id).toBe('night-sea');
    });

    it('is not there in a build without dev tools', () => {
        dev.__DEV__ = false;
        render(<DebugSlateSwitch />);
        expect(screen.queryByTestId('debug-slate')).toBeNull();
    });
});
