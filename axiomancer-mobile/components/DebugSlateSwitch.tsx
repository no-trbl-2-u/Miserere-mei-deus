/**
 * Dev-only SLATE switch: draws the game in the slate look being built beside the
 * old one, and picks which of its five themes. It reads and flips `slateLook` in
 * the dev settings and sets the theme (`theme/slate.tsx`); both are kept on the
 * device. A `?slate=` link or a harness outranks the checkbox for its session.
 * Goes when slate goes live.
 *
 * Renders null outside dev builds.
 */

import React from 'react';

import { DevCheck, DevChip, DevChips, DevRow } from '@/components/dev/DevControls';
import { isDevToolsEnabled } from '@/lib/buildProfile';
import { devSettingsStore } from '@/state/dev/dev-settings';
import { forceSlate, setTheme, useSlateOn, useTheme } from '@/theme/slate';
import { THEMES, THEME_ORDER } from '@/theme/themes';

export function DebugSlateSwitch() {
    const on = useSlateOn();
    const theme = useTheme();

    if (!isDevToolsEnabled()) return null;

    return (
        <DevRow
            label="DEBUG · SLATE"
            sub={on ? `on · ${theme.name}, on the screens dressed so far` : 'off · the look players have'}
            stacked
            testID="debug-slate"
        >
            <DevChips>
                <DevCheck
                    label="Draw the game in slate"
                    checked={on}
                    onToggle={() => {
                        devSettingsStore.set({ slateLook: !on });
                        forceSlate(null);
                    }}
                    testID="debug-slate-toggle"
                />
                {THEME_ORDER.map((id) => (
                    <DevChip key={id} label={THEMES[id].name} active={theme.id === id} onPress={() => setTheme(id)} testID={`debug-slate-theme-${id}`} />
                ))}
            </DevChips>
        </DevRow>
    );
}
