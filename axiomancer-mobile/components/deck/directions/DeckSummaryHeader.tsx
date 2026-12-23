/**
 * The head the three deck directions share: the screen's name, one line of
 * counts, and (ledger and contact sheet) a thin bar of the colour mix.
 */

import React from 'react';
import { Text, View } from 'react-native';

import type { DeckViewModel } from '@/state/presenters/deck.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';

export function DeckSummaryHeader({ vm, mix = false }: { vm: DeckViewModel; mix?: boolean }) {
    const styles = useStyles();
    const rare = vm.rareCards > 0 ? ` · ${vm.rareCards} rare` : '';
    return (
        <View style={styles.root} testID="deck-summary">
            <Text style={styles.title} accessibilityRole="header">The Deck</Text>
            <Text style={styles.counts}>{`${vm.totalCards} cards · ${vm.distinctCards} different${rare}`}</Text>
            {mix && (
                <View
                    style={styles.mix}
                    testID="deck-colour-mix"
                    accessible
                    accessibilityRole="image"
                    accessibilityLabel={`Colour mix: ${vm.stanceTally.map((s) => `${s.label.toLowerCase()} ${s.count}`).join(', ')}`}
                >
                    {vm.stanceTally.map((s) => (
                        <View key={s.stance} style={{ flex: s.count, backgroundColor: s.color }} />
                    ))}
                </View>
            )}
        </View>
    );
}

/** A card-type heading with its copy count. */
export function DeckGroupHeading({ title, count }: { title: string; count: number }) {
    const styles = useStyles();
    return (
        <View style={styles.group} accessibilityRole="header" accessible accessibilityLabel={`${title}, ${count} cards`}>
            <Text style={styles.groupText}>{title}</Text>
            <Text style={styles.groupText}>{count}</Text>
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    root: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 6 },
    title: { fontFamily: TYPE_ROLES.cardName.fontFamily, fontSize: 26, lineHeight: 32, color: AXM.parchment },
    counts: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, color: AXM.bone, marginTop: 4 },
    mix: { flexDirection: 'row', height: 3, gap: 2, marginTop: 10 },
    group: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 14,
        paddingBottom: 6,
    },
    groupText: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 13, color: AXM.bone },
}));
