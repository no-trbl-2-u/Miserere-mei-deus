/**
 * The hazard puzzle outcome, in the live hazard outcome's look (the
 * `OutcomeOverlay` stock: a near-black full cover, the round's ledger mark,
 * the gothic verdict word, the sans sub-line and a bordered call to action),
 * with what the road was short of, and what was gained and lost, listed under
 * the verdict.
 */

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import type { HazardPuzzleOutcomeVM } from '@/state/presenters/hazard-puzzle.engine';
import {
    HAZARD_PUZZLE_CLAIM_LABEL,
    HAZARD_PUZZLE_PENALTY_LABEL,
    HAZARD_PUZZLE_REWARDS_LABEL,
} from '@/state/presenters/hazard-puzzle.copy';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';

import { SlateYes } from '@/components/slate';

import { LedgerMark } from '../glyphs';
import { LARGE, useHazardSlate } from '../slate';
import { HZ } from '../palette';
import { RoadShort } from '../road/RoadShort';

export function HazardPuzzleOutcomePanel({ vm, onDone }: { vm: HazardPuzzleOutcomeVM; onDone: () => void }) {
    const AXM = usePalette();
    const styles = useStyles();
    const sl = useHazardSlate();
    const words = sl.on ? { color: sl.ground.words } : null;
    // The live outcome's tiers: gold for a clear, blood for a fall. Gold is for the button in slate.
    const color = sl.on
        ? (vm.cleared ? sl.ground.title : sl.read(AXM.blood, 'ground', LARGE))
        : vm.cleared ? HZ.gold : AXM.blood;
    return (
        <Animated.View entering={FadeIn.duration(260)} style={[styles.root, sl.on && { backgroundColor: sl.floor }]} testID="hazard-puzzle-outcome">
            <LedgerMark kind={vm.mark} size={42} />
            <Text style={[styles.word, { color }]} testID="hazard-puzzle-outcome-headline">
                {vm.headline}
            </Text>
            {vm.reachedLabel === null ? (
                <View style={styles.short}><RoadShort short={vm.short} size={16} /></View>
            ) : (
                <Text style={[styles.sub, words]}>{vm.reachedLabel}</Text>
            )}
            <View style={styles.lists}>
                <Text style={[styles.section, words]}>{HAZARD_PUZZLE_REWARDS_LABEL}</Text>
                {/* A roll can repeat an item, so rows are keyed by position. */}
                {vm.rewards.map((r, i) => (
                    <Text key={`reward-${i}`} style={[styles.reward, words]}>
                        {r}
                    </Text>
                ))}
                <Text style={[styles.section, words]}>{HAZARD_PUZZLE_PENALTY_LABEL}</Text>
                {vm.penalties.map((p, i) => (
                    <Text key={`penalty-${i}`} style={[styles.penalty, sl.on && { color: sl.read(AXM.blood, 'ground') }]}>
                        {p}
                    </Text>
                ))}
            </View>
            {sl.on ? (
                <SlateYes label={HAZARD_PUZZLE_CLAIM_LABEL} onPress={onDone} style={styles.yes} testID="hazard-puzzle-done" />
            ) : (
                <Pressable
                    onPress={onDone}
                    accessibilityRole="button"
                    accessibilityLabel={HAZARD_PUZZLE_CLAIM_LABEL}
                    testID="hazard-puzzle-done"
                    style={[styles.cta, { borderColor: color }]}
                >
                    <Text style={[styles.ctaText, { color }]}>{HAZARD_PUZZLE_CLAIM_LABEL}</Text>
                </Pressable>
            )}
        </Animated.View>
    );
}

const useStyles = makeStyles((AXM) => ({
    yes: { marginTop: 26, minWidth: 180 },
    root: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 60,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 24,
        backgroundColor: 'rgba(5,4,3,0.97)',
    },
    word: {
        fontFamily: TYPE_ROLES.title.fontFamily,
        fontSize: 58,
        letterSpacing: TYPE_ROLES.title.letterSpacing,
        lineHeight: 63,
        marginTop: 18,
        textAlign: 'center',
        textShadowColor: HUE.black,
        textShadowOffset: { width: 3, height: 3 },
        textShadowRadius: 0,
    },
    sub: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 15, color: AXM.bone, marginTop: 10 },
    short: { marginTop: 10 },
    lists: { marginTop: 16, alignItems: 'center', gap: 3 },
    section: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, color: AXM.ash, marginTop: 8 },
    reward: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, color: AXM.parchment },
    penalty: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, color: AXM.blood },
    cta: { marginTop: 26, paddingHorizontal: 28, paddingVertical: 11, borderWidth: 2, backgroundColor: AXM.bg },
    ctaText: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 20, letterSpacing: TYPE_ROLES.button.letterSpacing},
}));
