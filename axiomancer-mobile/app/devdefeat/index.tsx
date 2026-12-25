/**
 * Dev-only DEFEAT PANEL preview: the defeat screen on a lost fight, from a
 * fixed one, so `verify:visual` can shoot it. A real defeat needs a lost
 * fight; this route mounts the same `DefeatScreen` with the Saint Beneath's
 * last five turns as the records would hold them, the last a Communion that
 * counted five Barnacles. Gated to dev-tools builds; production renders
 * nothing.
 *
 * Route: /devdefeat. Optional `?cause=turn-limit` (default `vitae`), and
 * `?line=1` for the foe's cause line, a test-only one shown fully (`?line=long` a long one).
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ENEMY_REGISTRY, type CombatTurnRecord } from '@mechanics';

import { getEncounterEnemyArt } from '@/assets/images/enemies';
import { DefeatScreen } from '@/components/combat/encounter/DefeatScreen';
import { isDevToolsEnabled } from '@/lib/buildProfile';
import { useLocalSearchParams, useRouter } from '@/lib/platform/router';
import { defeatLineFor } from '@/state/presenters/aftermath-line.engine';
import type { DefeatInput } from '@/state/presenters/defeat-screen.engine';
import { HUE } from '@/theme/axm';

const FOE = ENEMY_REGISTRY['saint-beneath'];
/** The engine's own headline for a lost fight (`buildCombatSummary`). */
const HEADLINE = 'Defeat';

const COMMUNION = { name: 'Communion', kind: 'attack' };
const turn = (over: Partial<CombatTurnRecord> & { turn: number }): CombatTurnRecord => ({
    move: COMMUNION, vitaeStart: 0, vitaeEnd: 0, healed: 0, losses: [], cursesCounted: [], barnaclesGained: 0, ...over,
});
const hit = (name: string, amount: number, blocked = 0) => ({ source: 'foe' as const, name, amount, blocked });

/** The fight in T's picture, turn by turn. */
const VITAE_RECORDS: CombatTurnRecord[] = [
    turn({ turn: 10, vitaeStart: 197, vitaeEnd: 169, losses: [hit('Communion', 28, 4)] }),
    turn({ turn: 11, move: { name: 'Swell', kind: 'danger' }, vitaeStart: 169, vitaeEnd: 169, barnaclesGained: 3 }),
    turn({ turn: 12, vitaeStart: 169, vitaeEnd: 105, losses: [hit('Communion', 64)], cursesCounted: ['barnacle', 'barnacle', 'barnacle', 'barnacle'] }),
    turn({ turn: 13, move: { name: 'Tithe of the Drowned', kind: 'danger' }, vitaeStart: 105, vitaeEnd: 80, losses: [hit('Tithe of the Drowned', 25, 7)] }),
    turn({ turn: 14, vitaeStart: 80, vitaeEnd: 0, losses: [hit('Communion', 80)], cursesCounted: ['barnacle', 'barnacle', 'barnacle', 'barnacle', 'barnacle'] }),
];

/** The same fight run out of turns, the pilgrim still standing. */
const TURN_LIMIT_RECORDS: CombatTurnRecord[] = [
    ...VITAE_RECORDS.slice(0, 4),
    turn({ turn: 14, vitaeStart: 80, vitaeEnd: 48, losses: [hit('Communion', 32, 8)], cursesCounted: ['barnacle', 'barnacle', 'barnacle', 'barnacle', 'barnacle'] }),
];

const fight = (turnLimit: boolean): DefeatInput => ({
    foeName: FOE.name,
    turn: 14,
    foeVitae: 143,
    foeMaxVitae: 640,
    playerMaxVitae: 220,
    records: turnLimit ? TURN_LIMIT_RECORDS : VITAE_RECORDS,
    cause: turnLimit ? 'turn-limit' : 'vitae',
});

/** Test-only cause lines: none ships from here. */
const TEST_LINE = 'TEST LINE. The claw closes once. You hear it before you feel it.';
const LONG_TEST_LINE = Array.from({ length: 6 }, () => TEST_LINE).join(' ');

export default function DevDefeatPreview() {
    const params = useLocalSearchParams<{ cause?: string; line?: string }>();
    const router = useRouter();
    if (!isDevToolsEnabled()) return <View style={styles.root} testID="devdefeat-disabled" />;
    const turnLimit = params.cause === 'turn-limit';
    const defeat = fight(turnLimit);
    const causeLine = params.line === 'long' ? LONG_TEST_LINE
        : params.line === '1' ? TEST_LINE
            : defeatLineFor(FOE, defeat.cause);
    return (
        <View style={styles.root} testID="devdefeat-screen">
            <DefeatScreen
                headline={HEADLINE}
                defeat={defeat}
                foeArt={getEncounterEnemyArt(FOE.portraitAsset ?? FOE.id)}
                causeLine={causeLine}
                settled
                onClose={() => router.back()}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: HUE.inkBg },
});
