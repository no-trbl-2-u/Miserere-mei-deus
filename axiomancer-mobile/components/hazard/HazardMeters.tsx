/**
 * The Hazard board's live progress meters: one segmented bar per meter
 * (`SegBar`) and the panel that stacks them with the threshold ladder and the
 * momentum note (`LiveMeter`). Extracted from `HazardBoard` with no change.
 */

import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';

import type { HazardMeterVM, HazardViewModel } from '@/state/presenters/hazard.engine';
import { hazardMeterSpokenLabel } from '@/state/presenters/hazard.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';

import { ProgGlyph } from './glyphs';
import { SlatePiece } from '@/components/slate';

import { DEBT_ACCENT, HZ, TYPE_ACCENT } from './palette';
import { useHazardSlate } from './slate';

export function SegBar({ meter }: { meter: HazardMeterVM }) {
    const AXM = usePalette();
    const styles = useStyles();
    const sl = useHazardSlate();
    const accent = sl.on ? sl.read(TYPE_ACCENT[meter.key]) : TYPE_ACCENT[meter.key];
    const debt = sl.on ? sl.read(DEBT_ACCENT) : DEBT_ACCENT;
    // A filled segment stands on its own dark track, where the meter's own colour shows.
    const fill = TYPE_ACCENT[meter.key];
    const value = sl.on ? sl.stone.words : AXM.parchment;
    const need = sl.on ? sl.stone.quiet : AXM.bone;
    const segs = Math.max(1, meter.need);
    return (
        <View
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={hazardMeterSpokenLabel(meter)}
            accessibilityValue={{ min: Math.min(0, meter.value), max: meter.need, now: meter.value }}
            testID={`hazard-meter-${meter.key}`}
        >
            <View style={styles.meterHead}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                    <ProgGlyph kind={meter.key} size={13} color={accent} />
                    <Text style={[styles.meterLabel, { color: accent }]}>{meter.label}</Text>
                    {meter.debt && (
                        <Text testID={`hazard-meter-${meter.key}-debt`} style={[styles.debtTag, { borderColor: debt, color: debt }]}>
                            DEBT
                        </Text>
                    )}
                </View>
                <Text style={[styles.meterValue, { color: meter.debt ? debt : meter.met ? accent : value }]}>
                    {meter.valueLabel}
                    <Text style={{ color: need }}> / {meter.need}</Text>
                    {meter.met ? ' ✓' : ''}
                </Text>
            </View>
            <View style={styles.segRow}>
                {Array.from({ length: segs }, (_, i) => {
                    const filled = i < meter.value;
                    return (
                        <Animated.View
                            key={i}
                            layout={LinearTransition.duration(140)}
                            style={[
                                styles.seg,
                                {
                                    borderColor: filled ? fill : meter.debt ? debt : sl.on ? 'transparent' : AXM.ash,
                                    backgroundColor: filled ? fill : sl.on ? sl.theme.bars.track : 'rgba(0,0,0,0.45)',
                                },
                            ]}
                        />
                    );
                })}
            </View>
        </View>
    );
}

export function LiveMeter({ vm }: { vm: HazardViewModel }) {
    const styles = useStyles();
    const sl = useHazardSlate();
    const words = sl.on ? { color: sl.stone.words } : null;
    const line = sl.on ? { backgroundColor: sl.stone.line } : null;
    // Memoized expensive calculation for threshold ladder text
    const ladderText = useMemo(() => {
        return vm.thresholdLadder
            .map((row) => `${row.label} ${row.values.map((v, i) => (i === 0 ? `${v}` : `·${v}`)).join('')}`)
            .join('   ');
    }, [vm.thresholdLadder]);
    return (
        <View style={[styles.meterPanel, sl.on && styles.bare]} testID="hazard-meters">
            {sl.on ? <SlatePiece piece="k1-panel" scale={0.09} testID="hazard-meters-stone" /> : null}
            {vm.meters.map((meter, i) => (
                <React.Fragment key={meter.key}>
                    <SegBar meter={meter} />
                    {vm.bothRequired && i === 0 && (
                        <View style={styles.bothRow}>
                            <View style={[styles.bothLine, line]} />
                            <Text style={[styles.bothText, words]}>BOTH REQUIRED</Text>
                            <View style={[styles.bothLine, line]} />
                        </View>
                    )}
                </React.Fragment>
            ))}
            {vm.meterDetail !== null && <Text style={[styles.meterDetail, words]}>{vm.meterDetail}</Text>}
            {/* full ladder + momentum (REC#1 / REC#2) */}
            <View style={styles.metaRow}>
                <Text style={[styles.ladderText, words]}>
                    {ladderText}
                </Text>
                {vm.momentumNote !== null && <Text style={[styles.momentum, words]}>⟜ {vm.momentumNote}</Text>}
            </View>
        </View>
    );
}


const useStyles = makeStyles((AXM) => ({
    bare: { backgroundColor: 'transparent', borderBottomColor: 'transparent' },
    meterPanel: { paddingHorizontal: 12, paddingVertical: 5, backgroundColor: 'rgba(6,5,4,0.82)', borderBottomWidth: 1, borderBottomColor: AXM.ash },
    meterHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 2 },
    meterLabel: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 14, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, lineHeight: 17 },
    meterValue: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 14, lineHeight: 17 },
    debtTag: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 13, borderWidth: 1, paddingHorizontal: 4, lineHeight: 15 },
    segRow: { flexDirection: 'row', gap: 2, height: 13 },
    seg: { flex: 1, borderWidth: 1 },
    bothRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginVertical: 3 },
    bothLine: { flex: 1, height: 1, backgroundColor: AXM.ash },
    bothText: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 13, color: AXM.sulfur, lineHeight: 15 },
    meterDetail: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 13, color: AXM.bone, marginTop: 2, lineHeight: 16 },
    metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 },
    ladderText: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 13, color: AXM.bone, lineHeight: 16 },
    momentum: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, color: HZ.gold, lineHeight: 16 },
}));
