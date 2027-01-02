/**
 * HazardStatKey — the legend for the glyph-and-number pair every hazard
 * card prints: the fist is FORCE, the runner is ESCAPE, and the card
 * bears them in that order.
 *
 * Renders two glyph+name chips over the caption from `HAZARD_STAT_KEY`.
 * Reads no store state — the key is static presenter copy.
 *
 * Mounted under the card
 * in `CardDetailOverlay` — the two places a card is studied away from
 * the board's already-labelled FORCE / ESCAPE meters.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { HAZARD_STAT_KEY } from '@/state/presenters/hazard.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { usePalette } from '@/theme/runtime';

import { ProgGlyph } from './glyphs';
import { SlatePiece } from '@/components/slate';

import { TYPE_ACCENT } from './palette';
import { useHazardSlate } from './slate';

export const HazardStatKey = React.memo(function HazardStatKey() {
    const AXM = usePalette();
    const sl = useHazardSlate();
    const accent = (key: keyof typeof TYPE_ACCENT) => (sl.on ? sl.read(TYPE_ACCENT[key]) : TYPE_ACCENT[key]);
    return (
        <View style={styles.root} testID="hazard-stat-key">
            <View style={styles.chips}>
                {HAZARD_STAT_KEY.rows.map((row) => (
                    <View key={row.key} style={[styles.chip, { borderColor: sl.on ? 'transparent' : AXM.divider }]}>
                        {sl.on ? <SlatePiece piece="k2-tag" testID={`hazard-stat-stone-${row.key}`} /> : null}
                        <ProgGlyph kind={row.key} size={14} color={accent(row.key)} />
                        <Text style={[styles.label, { color: accent(row.key) }]}>{row.label}</Text>
                    </View>
                ))}
            </View>
            <Text style={[styles.caption, { color: sl.on ? sl.ground.words : AXM.bone }]}>{HAZARD_STAT_KEY.caption}</Text>
        </View>
    );
});

const styles = StyleSheet.create({
    root: { alignItems: 'center', marginTop: 8 },
    chips: { flexDirection: 'row', gap: 10 },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        borderWidth: StyleSheet.hairlineWidth,
        paddingHorizontal: 8,
        paddingVertical: 4,
    },
    label: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing},
    caption: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, letterSpacing: 0.4, marginTop: 5, textAlign: 'center' },
});
