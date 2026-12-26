/**
 * Dev-only LEVEL UP preview: the Character page with a point to spend, so
 * `verify:visual` and the level-up fit check can open the triptych. A real
 * point needs a level earned in play; this route gives the player level 2
 * with one unspent point (`?points=N` for more), then replaces itself with
 * the Character tab, where ASCEND opens the sheet. Gated to dev-tools
 * builds; production renders nothing.
 *
 * Route: /devlevelup (one point) · /devlevelup?points=3
 */

import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { isDevToolsEnabled } from '@/lib/buildProfile';
import { useLocalSearchParams, useRouter } from '@/lib/platform/router';
import { useGameStore } from '@/state/GameStoreProvider';
import { HUE } from '@/theme/axm';

/** The points the preview leaves unspent: `?points=N`, 1 to 9, else 1. */
export function previewPoints(param: string | undefined): number {
    const n = Number.parseInt(param ?? '', 10);
    return Number.isFinite(n) && n >= 1 && n <= 9 ? n : 1;
}

export default function DevLevelUpPreview() {
    const params = useLocalSearchParams<{ points?: string }>();
    const router = useRouter();
    const store = useGameStore();
    const enabled = isDevToolsEnabled();
    const points = previewPoints(params.points);

    useEffect(() => {
        if (!enabled) return;
        store.setState((s) => ({
            player: { ...s.player, level: Math.max(2, s.player.level), availableStatPoints: points },
        }));
        router.replace('/character');
    }, [enabled, points, router, store]);

    return <View style={styles.root} testID={enabled ? 'devlevelup-screen' : 'devlevelup-disabled'} />;
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: HUE.inkBg },
});
