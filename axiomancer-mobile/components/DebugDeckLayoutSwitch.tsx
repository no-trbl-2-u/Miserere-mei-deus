/**
 * Dev-only DECK LAYOUT switch: which layout the DECK tab draws, so the three
 * mocked directions can be compared with today's screen on a phone. It sets
 * `deckLayout` in the dev settings (`state/dev/dev-settings.ts`); the tab
 * re-renders at once. Renders null outside dev builds.
 */

import React from 'react';

import { DevChip, DevChips, DevRow } from '@/components/dev/DevControls';
import { isDevToolsEnabled } from '@/lib/buildProfile';
import { DECK_LAYOUTS, devSettingsStore, useDevSetting, type DeckLayout, type DevSettingsStore } from '@/state/dev/dev-settings';

const LAYOUT_LABEL: Readonly<Record<DeckLayout, string>> = {
    today: 'Today',
    ledger: 'A Ledger',
    contact: 'B Contact sheet',
    reader: 'C Reader',
};

export function DebugDeckLayoutSwitch({ store = devSettingsStore }: { store?: DevSettingsStore }) {
    const layout = useDevSetting('deckLayout', store);

    if (!isDevToolsEnabled()) return null;

    return (
        <DevRow label="DEBUG · DECK LAYOUT" sub={`DECK tab draws: ${LAYOUT_LABEL[layout]}`} testID="debug-deck-layout" stacked>
            <DevChips>
                {DECK_LAYOUTS.map((id) => (
                    <DevChip
                        key={id}
                        label={LAYOUT_LABEL[id]}
                        active={id === layout}
                        onPress={() => store.set({ deckLayout: id })}
                        testID={`debug-deck-layout-${id}`}
                    />
                ))}
            </DevChips>
        </DevRow>
    );
}
