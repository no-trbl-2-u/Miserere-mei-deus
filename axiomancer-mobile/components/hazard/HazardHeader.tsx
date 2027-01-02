/**
 * The Hazard board's top band: title, route badge, round label and the O/X
 * ledger, then the crisis scene strip. The strip is the one part of the board
 * that gives way first: on a short screen it shrinks, down to nothing, before the
 * play area starts to scroll.
 */

import React, { useState } from 'react';
import { Text, View } from 'react-native';

import type { HazardViewModel } from '@/state/presenters/hazard.engine';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';

import { Cracks, LedgerMark } from './glyphs';
import { SlatePiece } from '@/components/slate';

import { HZ, routeAccent } from './palette';
import { useHazardSlate } from './slate';

/** The strip's full height, and the least height that holds both its lines, then its title alone. */
const SCENE_H = 64;
export const SCENE_BOTH_H = 44;
export const SCENE_TITLE_H = 20;

export function HazardHeader({ vm }: { vm: HazardViewModel }) {
    const AXM = usePalette();
    const styles = useStyles();
    const [sceneHeight, setSceneHeight] = useState(SCENE_H);
    const routeBadgeColor = vm.routeKey ? routeAccent(AXM)[vm.routeKey] : AXM.bone;
    const sl = useHazardSlate();
    const words = sl.on ? { color: sl.stone.words } : null;
    return (
        <>
            {/* header — title, route badge, round, O/X ledger */}
            <View style={[styles.header, sl.on && styles.bare]}>
                {sl.on ? <SlatePiece piece="k1-panel" scale={0.14} testID="hazard-header-stone" /> : null}
                <View>
                    <Text style={[styles.headerTitle, sl.on && { color: sl.stone.title }]}>{vm.title}</Text>
                    {vm.subtitle ? <Text style={[styles.headerSubtitle, words]} testID="hazard-header-subtitle">{vm.subtitle}</Text> : null}
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 }}>
                        <Text style={[styles.routeBadge, sl.on ? { backgroundColor: sl.theme.bars.track, color: sl.read(routeBadgeColor, 'track') } : { backgroundColor: routeBadgeColor }]}>{vm.routeLabel}</Text>
                        <Text style={[styles.roundLabel, words]}>{vm.roundLabel}</Text>
                    </View>
                </View>
                <View style={{ flexDirection: 'row', gap: 5 }} testID="hazard-ledger">
                    {vm.marks.map((m, i) => (
                        <LedgerMark key={i} kind={m} size={22} pendingInk={sl.on ? sl.stone.quiet : undefined} />
                    ))}
                </View>
            </View>

            {/* crisis scene strip */}
            <View style={[styles.scene, sl.on && styles.bare]} onLayout={(e) => setSceneHeight(e.nativeEvent.layout.height)} testID="hazard-story-strip">
                {sl.on ? null : <Cracks seed={7} opacity={0.6} />}
                {/* A line that no longer fits whole is left out, never cut in half. */}
                {/* A strip too short for the title face takes the smaller title before the line is left out. */}
                {sceneHeight >= (styles.sceneTitleSmall.lineHeight as number) ? (
                    <Text style={[styles.sceneTitle, sceneHeight < (styles.sceneTitle.lineHeight as number) && styles.sceneTitleSmall, sl.on && { color: sl.ground.title }]} numberOfLines={1}>{vm.boardHeadline}</Text>
                ) : null}
                {sceneHeight >= Math.max(SCENE_BOTH_H, (styles.sceneTitle.lineHeight as number) + (styles.sceneNote.lineHeight as number)) ? <Text style={[styles.sceneNote, sl.on && { color: sl.ground.words }]} numberOfLines={1}>— {vm.boardNote}</Text> : null}
            </View>
        </>
    );
}

const useStyles = makeStyles((AXM) => ({
    bare: { borderBottomColor: 'transparent', backgroundColor: 'transparent' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 12,
        paddingTop: 6,
        paddingBottom: 6,
        borderBottomWidth: 1,
        borderBottomColor: AXM.ash,
    },
    headerTitle: { fontFamily: TYPE_ROLES.smallTitle.fontFamily, fontSize: 19, lineHeight: 20, color: AXM.parchment},
    headerSubtitle: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, color: AXM.bone, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, marginTop: 1, lineHeight: 16 },
    routeBadge: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 13, color: AXM.bg, paddingHorizontal: 5, paddingVertical: 1, overflow: 'hidden', lineHeight: 16 },
    roundLabel: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 14, color: AXM.bone, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, lineHeight: 17 },
    scene: { flexBasis: SCENE_H, flexGrow: 0, flexShrink: 1000, minHeight: 0, overflow: 'hidden', borderBottomWidth: 1, borderBottomColor: AXM.ash, backgroundColor: HZ.stone, alignItems: 'center', justifyContent: 'center' },
    sceneTitleSmall: { fontFamily: TYPE_ROLES.smallTitle.fontFamily, fontSize: 17, lineHeight: 20 },
    sceneTitle: { fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 23, lineHeight: 26, color: AXM.parchment, letterSpacing: TYPE_ROLES.title.letterSpacing, textShadowColor: HUE.black, textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 0 },
    sceneNote: { fontFamily: TYPE_ROLES.narration.fontFamily, fontStyle: 'italic', fontSize: 14, color: AXM.bone, marginTop: 1, lineHeight: 18 },
}));
