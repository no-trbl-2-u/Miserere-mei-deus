/**
 * The Hazard board's top band: title, route badge, round label and the O/X
 * ledger, then the crisis scene strip. Extracted from `HazardBoard` with no
 * change.
 */

import React from 'react';
import { Text, View } from 'react-native';

import type { HazardViewModel } from '@/state/presenters/hazard.engine';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';

import { Cracks, LedgerMark } from './glyphs';
import { HZ, routeAccent } from './palette';

export function HazardHeader({ vm, sceneHeight }: { vm: HazardViewModel; sceneHeight?: number }) {
    const AXM = usePalette();
    const styles = useStyles();
    const routeBadgeColor = vm.routeKey ? routeAccent(AXM)[vm.routeKey] : AXM.bone;
    return (
        <>
            {/* header — title, route badge, round, O/X ledger */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>{vm.title}</Text>
                    {vm.subtitle ? <Text style={styles.headerSubtitle} testID="hazard-header-subtitle">{vm.subtitle}</Text> : null}
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 }}>
                        <Text style={[styles.routeBadge, { backgroundColor: routeBadgeColor }]}>{vm.routeLabel}</Text>
                        <Text style={styles.roundLabel}>{vm.roundLabel}</Text>
                    </View>
                </View>
                <View style={{ flexDirection: 'row', gap: 5 }} testID="hazard-ledger">
                    {vm.marks.map((m, i) => (
                        <LedgerMark key={i} kind={m} size={22} />
                    ))}
                </View>
            </View>

            {/* crisis scene strip */}
            {sceneHeight === 0 ? null : (
                <View style={[styles.scene, sceneHeight === undefined ? null : { height: sceneHeight }]}>
                    <Cracks seed={7} opacity={0.6} />
                    <Text style={styles.sceneTitle} numberOfLines={1}>{vm.boardHeadline}</Text>
                    <Text style={styles.sceneNote} numberOfLines={1}>— {vm.boardNote}</Text>
                </View>
            )}
        </>
    );
}

const useStyles = makeStyles((AXM) => ({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 12,
        paddingTop: 8,
        paddingBottom: 9,
        borderBottomWidth: 1,
        borderBottomColor: AXM.ash,
    },
    headerTitle: { fontFamily: TYPE_ROLES.sectionHead.fontFamily, fontSize: 16, lineHeight: 17, color: AXM.parchment},
    headerSubtitle: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 11, color: AXM.bone, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, marginTop: 2 },
    routeBadge: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 11, color: AXM.bg, paddingHorizontal: 5, paddingVertical: 1, overflow: 'hidden' },
    roundLabel: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 12, color: AXM.bone, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing},
    scene: { height: 64, overflow: 'hidden', borderBottomWidth: 1, borderBottomColor: AXM.ash, backgroundColor: HZ.stone, alignItems: 'center', justifyContent: 'center' },
    sceneTitle: { fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 19, color: AXM.parchment, letterSpacing: TYPE_ROLES.title.letterSpacing, textShadowColor: HUE.black, textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 0 },
    sceneNote: { fontFamily: TYPE_ROLES.narration.fontFamily, fontStyle: 'italic', fontSize: 12, color: AXM.bone, marginTop: 1 },
}));
