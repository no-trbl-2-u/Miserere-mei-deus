/**
 * /foes/<slug> - one foe's entry page.
 *
 * Built to `docs/research/foes-ledger-ux.md` section 6.3: the foe on its
 * region's arena plate with an arrow at each side, a heading that reads
 * `No. 002 · 2 / 13`, the name and rank, where it was met, then three vellum
 * blocks (description, story, mercy story) and the tallies. A block not yet
 * earned reads `Not yet told.` and what earns it; a foe that cannot be spared
 * has no mercy block. A swipe or an arrow steps to the next and previous entry
 * in the region's number order. Every gate and every line is the presenter's
 * (`foes.engine.ts`); this file draws the view-model.
 */

import React, { useMemo, useRef } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { GestureResponderEvent } from 'react-native';

import { ARENA_PLATES_SHOWN, arenaAltTextFor, arenaBackdropFor } from '@/assets/images/combat';
import { FoePortrait } from '@/components/foes/FoePortrait';
import { KitBackdrop, KitDivider, KitHeader, VELLUM_INK, VELLUM_OXBLOOD } from '@/components/experience/KitBackdrop';
import { ScreenBg } from '@/components/ScreenBg';
import { SectionLabel } from '@/components/SectionLabel';
import { Image } from '@/lib/platform/image';
import { leaveScreen } from '@/lib/leave-screen';
import { useLocalSearchParams, useRouter } from '@/lib/platform/router';
import { useGameState } from '@/state/GameStoreProvider';
import {
    FOES_BACK_LABEL,
    selectFoeEntry,
    swipeEntryStep,
    type FoeEntryBlockViewModel,
    type FoeEntryStep,
} from '@/state/presenters/foes.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { HUE } from '@/theme/hue';
import { makeStyles, usePalette } from '@/theme/runtime';

const SIDE_PAD = 14;
const MAX_CONTENT = 480;
const PLATE_HEIGHT = 270;

function Arrow({ step, glyph, side, id, onStep }: {
    step: FoeEntryStep | null;
    glyph: string;
    side: 'left' | 'right';
    id: string;
    onStep: (step: FoeEntryStep) => void;
}) {
    const styles = useStyles();
    return (
        <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={step?.accessibilityLabel}
            accessibilityState={{ disabled: step === null }}
            disabled={step === null}
            onPress={() => step && onStep(step)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={[styles.arrow, side === 'left' ? styles.arrowLeft : styles.arrowRight, step === null && styles.arrowOff]}
            testID={`foe-entry-${id}`}
        >
            <Text style={styles.arrowGlyph}>{glyph}</Text>
        </TouchableOpacity>
    );
}

function Block({ block, id }: { block: FoeEntryBlockViewModel; id: string }) {
    const styles = useStyles();
    return (
        <View style={styles.block} testID={`foe-entry-${id}`}>
            <Text style={styles.blockLabel}>{block.label}</Text>
            {block.text !== null ? (
                <Text style={styles.blockText} testID={`foe-entry-${id}-text`}>{block.text}</Text>
            ) : (
                <View testID={`foe-entry-${id}-locked`}>
                    {block.notTold !== null && <Text style={styles.blockLocked}>{block.notTold}</Text>}
                    {block.condition !== null && <Text style={styles.blockLocked}>{block.condition}</Text>}
                </View>
            )}
        </View>
    );
}

export default function FoeEntryScreen() {
    const styles = useStyles();
    const AXM = usePalette();
    const router = useRouter();
    const { slug, region } = useLocalSearchParams<{ slug?: string; region?: string }>();
    const codex = useGameState((s) => s.codex);
    const entry = useMemo(
        () => (slug ? selectFoeEntry({ codex } as never, slug, region) : null),
        [codex, slug, region],
    );
    const touch = useRef<{ x: number; y: number } | null>(null);

    const goBack = () => leaveScreen(router);
    const stepTo = (step: FoeEntryStep) => router.replace(step.href);

    if (!entry) {
        return (
            <ScreenBg scrollable={false}>
                <View style={styles.missing} testID="foe-entry-missing">
                    <TouchableOpacity accessibilityRole="button" accessibilityLabel={FOES_BACK_LABEL} onPress={goBack} testID="foe-entry-back">
                        <Text style={styles.topText}>{`‹ ${FOES_BACK_LABEL}`}</Text>
                    </TouchableOpacity>
                </View>
            </ScreenBg>
        );
    }

    const onTouchStart = (e: GestureResponderEvent) => {
        touch.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY };
    };
    const onTouchEnd = (e: GestureResponderEvent) => {
        const from = touch.current;
        touch.current = null;
        if (!from) return;
        const dir = swipeEntryStep(e.nativeEvent.pageX - from.x, e.nativeEvent.pageY - from.y);
        const target = dir > 0 ? entry.next : dir < 0 ? entry.prev : null;
        if (target) stepTo(target);
    };

    const plate = ARENA_PLATES_SHOWN ? arenaBackdropFor(entry.arenaRegion) : null;

    return (
        <ScreenBg scrollable={false}>
            <ScrollView contentContainerStyle={styles.scroll} testID="foe-entry-scroll">
                <View onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} testID="foe-entry-pager">
                    <View style={styles.headerWrap}>
                        <View style={styles.topRow}>
                            <TouchableOpacity
                                accessibilityRole="button"
                                accessibilityLabel={entry.backLabel}
                                onPress={goBack}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                testID="foe-entry-back"
                            >
                                <Text style={styles.topText}>{`‹ ${entry.backLabel}`}</Text>
                            </TouchableOpacity>
                            <Text style={styles.topText} testID="foe-entry-region">{entry.regionName.toUpperCase()}</Text>
                        </View>
                        <KitHeader look="vellum">{entry.heading}</KitHeader>
                    </View>

                    <View style={styles.body}>
                        <View style={styles.plate} testID="foe-entry-plate" accessibilityLabel={entry.accessibilityLabel}>
                            {plate !== null && (
                                <Image
                                    accessibilityLabel={arenaAltTextFor(entry.arenaRegion)}
                                    source={plate}
                                    style={StyleSheet.absoluteFill}
                                    contentFit="cover"
                                    contentPosition="bottom center"
                                    testID="foe-entry-arena"
                                />
                            )}
                            <FoePortrait
                                asset={entry.portraitAsset}
                                silhouette={entry.silhouette}
                                style={styles.portrait}
                                testID="foe-entry-portrait"
                            />
                            <Arrow step={entry.prev} glyph={'‹'} side="left" id="prev" onStep={stepTo} />
                            <Arrow step={entry.next} glyph={'›'} side="right" id="next" onStep={stepTo} />
                        </View>

                        <View style={styles.nameRow}>
                            <Text style={styles.name} testID="foe-entry-name">{entry.name}</Text>
                            {entry.rankLabel && (
                                <View style={styles.rank} testID="foe-entry-rank">
                                    <KitBackdrop piece="vellum-chip" />
                                    <Text style={styles.rankText}>{entry.rankLabel}</Text>
                                </View>
                            )}
                        </View>
                        <Text style={styles.place} testID="foe-entry-place">{entry.placeLine}</Text>

                        <Block block={entry.description} id="description" />
                        <Block block={entry.story} id="story" />
                        {entry.mercy && <Block block={entry.mercy} id="mercy" />}

                        <KitDivider piece="divider-plain-ink" />
                        <View style={styles.tally}>
                            <SectionLabel size={11} color={AXM.bone}>
                                {entry.tallyLine}
                            </SectionLabel>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </ScreenBg>
    );
}

const useStyles = makeStyles((AXM) => ({
    scroll: { paddingBottom: 32, paddingTop: 12, alignSelf: 'center', width: '100%', maxWidth: MAX_CONTENT },
    missing: { padding: SIDE_PAD },
    headerWrap: { paddingHorizontal: SIDE_PAD },
    topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 6, marginBottom: 6 },
    topText: {
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: 11,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: AXM.bone,
    },
    body: { paddingHorizontal: SIDE_PAD, paddingTop: 12 },
    plate: {
        height: PLATE_HEIGHT,
        borderRadius: 3,
        borderWidth: 1,
        borderColor: HUE.vellumShadow,
        backgroundColor: HUE.black,
        overflow: 'hidden',
        justifyContent: 'center',
    },
    portrait: { flex: 1, marginHorizontal: 44, marginVertical: 14 },
    arrow: {
        position: 'absolute',
        top: PLATE_HEIGHT / 2 - 22,
        width: 36,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: HUE.hzCardPaper,
        borderWidth: 1,
        borderColor: HUE.vellumShadow,
        borderRadius: 3,
    },
    arrowLeft: { left: 6 },
    arrowRight: { right: 6 },
    arrowOff: { opacity: 0.35 },
    arrowGlyph: { fontSize: 28, lineHeight: 30, color: VELLUM_OXBLOOD },
    nameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14, gap: 8 },
    name: {
        flexShrink: 1,
        fontFamily: TYPE_ROLES.foeName.fontFamily,
        fontSize: 20,
        lineHeight: 24,
        color: AXM.bone,
    },
    rank: { paddingHorizontal: 10, paddingVertical: 3 },
    rankText: {
        fontFamily: TYPE_ROLES.chip.fontFamily,
        fontSize: 9,
        letterSpacing: TYPE_ROLES.chip.letterSpacing,
        color: VELLUM_OXBLOOD,
    },
    place: {
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: 11,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: AXM.bone,
        marginTop: 4,
        marginBottom: 12,
    },
    block: {
        backgroundColor: HUE.hzCardPaper,
        borderWidth: 1,
        borderColor: HUE.vellumShadow,
        borderRadius: 3,
        padding: 12,
        marginBottom: 10,
    },
    blockLabel: {
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: 10,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: VELLUM_OXBLOOD,
        marginBottom: 6,
    },
    blockText: {
        fontFamily: TYPE_ROLES.entry.fontFamily,
        fontSize: 15,
        lineHeight: 22,
        color: VELLUM_INK,
    },
    blockLocked: {
        fontFamily: TYPE_ROLES.entry.fontFamily,
        fontSize: 15,
        lineHeight: 22,
        color: HUE.vellumInkSoft,
    },
    tally: { alignItems: 'center', marginTop: 6 },
}));
