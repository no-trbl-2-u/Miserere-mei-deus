/**
 * Dev-only SPARED END preview: the screen a spared foe ends on, from a fixed
 * fight, once for each gift the Spare table pays. A real one needs a foe to
 * ask, a spare and the right roll; this route mounts the same
 * `CombatSummaryModal` with the reward named in the address. Gated to
 * dev-tools builds; production renders nothing.
 *
 * Route: /devspare. `?gift=` one of `shillings`, `consumable`, `gear` (the
 * default), `relic`, `upgrade`, `transform`. `?elite=1` spares an elite.
 * `?play=1` plays the card's three seconds and its burn; without it the screen
 * stands at its end, for a picture. `?line=long` is the longest page: six
 * cards, every total, and a test-only line six times over.
 */

import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { ENEMY_REGISTRY, getCard, spareWage, type CombatSummary, type SpareResultKind } from '@mechanics';

import { CombatSummaryModal } from '@/components/combat/encounter/CombatSummaryModal';
import { isDevToolsEnabled } from '@/lib/buildProfile';
import { useLocalSearchParams, useRouter } from '@/lib/platform/router';
import { LONG_NAMED, SPARED_GIFTS } from '@/state/dev/spared-gifts';
import { spareGiftVM, spareSummaryLines } from '@/state/presenters/spare-reward.engine';
import { HUE } from '@/theme/axm';

const FOE = ENEMY_REGISTRY['quay-crab'];
/** The engine's own headline for a spared foe (`buildCombatSummary`). */
const HEADLINE = 'Mercy — the enemy is spared';

const rowsOf = (ids: readonly string[]): CombatSummary['rows'] => ids.map((cardId, i) => ({
    cardId, name: getCard(cardId)!.name, dotDamage: 0, damageDealt: 58 - i * 9, phases: 6, plays: 6 - i,
}));

const summary = (ids: readonly string[], totalDotDamage: number): CombatSummary => ({
    outcome: 'mercy', headline: HEADLINE, rows: rowsOf(ids), totalDotDamage, directDamage: 139, bestCard: getCard(ids[0]!)!.name,
});
const PLAIN = summary(['grey-strike', 'grey-word'], 0);
const LONG = summary(LONG_NAMED.slice(0, 6), 41);

/** A test-only line: none ships from here. */
const TEST_LINE = 'TEST LINE. It backs into the mud with its claws down. Under the quay the water goes on as before.';
const LONG_TEST_LINE = Array.from({ length: 6 }, () => TEST_LINE).join(' ');

export default function DevSparePreview() {
    const params = useLocalSearchParams<{ gift?: string; elite?: string; play?: string; line?: string }>();
    const router = useRouter();
    const reward = SPARED_GIFTS[params.gift as SpareResultKind] ?? SPARED_GIFTS.gear;
    const elite = params.elite === '1';
    const gift = useMemo(() => spareGiftVM(reward, { difficulty: elite ? 'elite' : 'normal' }), [reward, elite]);
    if (!isDevToolsEnabled()) return <View style={styles.root} testID="devspare-disabled" />;
    const long = params.line === 'long';
    return (
        <View style={styles.root} testID="devspare-screen">
            <CombatSummaryModal
                summary={long ? LONG : PLAIN}
                shillings={spareWage(FOE.level)}
                spareLines={spareSummaryLines(FOE.name)}
                spareGift={gift}
                mercyLine={long ? LONG_TEST_LINE : FOE.mercyLines?.spare}
                settled={params.play !== '1'}
                onClose={() => router.back()}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: HUE.inkBg },
});
