/**
 * /foes - the Foes ledger: every foe a map places, by region, numbered.
 *
 * Built to `docs/research/foes-ledger-ux.md`: a vellum stack screen under an
 * oxblood heading, four region tabs (a locked one dimmed with a lock), the
 * region's count line and a grid of three-across tiles. A tile is a silhouette
 * and `???` until the foe is met, its portrait and name once it is, and wears a
 * felled mark and a spared mark once beaten; elites and bosses carry a rank
 * pip. A tap opens the entry page (`/foes/<slug>`). All copy and every gate is
 * the presenter's (`foes.engine.ts`); this file draws the view-model.
 */

import React, { useMemo, useRef, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import type { GestureResponderEvent } from 'react-native';

import { FoeGlyph } from '@/components/foes/FoeGlyph';
import { FoePortrait } from '@/components/foes/FoePortrait';
import { KitBackdrop, KitDivider, KitHeader, VELLUM_INK, VELLUM_OXBLOOD } from '@/components/experience/KitBackdrop';
import { ScreenBg } from '@/components/ScreenBg';
import { SlateHead } from '@/components/deck/SlateHead';
import { SlateScene, useSlateInk } from '@/components/people/SlateScene';
import { SlatePanel, SlateText } from '@/components/slate';
import { SectionLabel } from '@/components/SectionLabel';
import { leaveScreen } from '@/lib/leave-screen';
import { useRouter } from '@/lib/platform/router';
import { useGameState } from '@/state/GameStoreProvider';
import {
    foeEntryHref,
    selectFoesLedger,
    swipeRegionIndex,
    type FoeTileViewModel,
    type FoesRegionViewModel,
} from '@/state/presenters/foes.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { HUE } from '@/theme/hue';
import { makeStyles, usePalette } from '@/theme/runtime';
import { useSlateOn, useTheme } from '@/theme/slate';

const SIDE_PAD = 14;
const GAP = 8;
const COLUMNS = 3;
const MAX_CONTENT = 480;

function FoeTile({ tile, width, onOpen }: { tile: FoeTileViewModel; width: number; onOpen: (slug: string) => void }) {
    const styles = useStyles();
    const ink = useSlateInk()?.stone;
    const Stone = ink ? SlatePanel : React.Fragment;
    return (
        <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={tile.accessibilityLabel}
            onPress={() => onOpen(tile.slug)}
            style={ink ? { width } : [styles.tile, { width }]}
            testID={`foes-tile-${tile.slug}`}
        >
            <Stone {...(ink ? { piece: 'k2-tag' as const, style: styles.slateTile, testID: `foes-tile-${tile.slug}-stone` } : {})}>
            <View style={styles.tileTop}>
                <Text style={[styles.tileNumber, ink?.quiet]} testID={`foes-tile-${tile.slug}-number`}>{tile.numberLabel}</Text>
                <View style={styles.marks}>
                    {tile.felled && (
                        <View style={styles.mark} testID={`foes-tile-${tile.slug}-felled`}>
                            <FoeGlyph name="fist" size={14} color={ink ? ink.words.color : HUE.vellumVictory} />
                        </View>
                    )}
                    {tile.spared && (
                        <View style={styles.mark} testID={`foes-tile-${tile.slug}-spared`}>
                            <FoeGlyph name="open-hand" size={14} color={ink ? ink.words.color : HUE.vellumMercy} />
                        </View>
                    )}
                </View>
            </View>
            {ink ? (
                // The rank stands on the picture's foot, so it never covers a name of two lines.
                <View style={styles.slatePicture} testID={`foes-tile-${tile.slug}-picture`}>
                    <FoePortrait
                        asset={tile.portraitAsset}
                        silhouette={tile.silhouette}
                        style={styles.portrait}
                        testID={`foes-tile-${tile.slug}-portrait`}
                        ink={ink?.quiet.color}
                    />
                    {tile.rankLabel && (
                        <SlatePanel piece="k2-tag" style={styles.slatePip} testID={`foes-tile-${tile.slug}-rank`}>
                            <Text style={[styles.pipText, ink.title]}>{tile.rankLabel}</Text>
                        </SlatePanel>
                    )}
                </View>
            ) : (
                <FoePortrait
                    asset={tile.portraitAsset}
                    silhouette={tile.silhouette}
                    style={styles.portrait}
                    testID={`foes-tile-${tile.slug}-portrait`}
                    ink={ink?.quiet.color}
                />
            )}
            <Text numberOfLines={ink ? 2 : 1} style={[styles.tileName, ink?.words]} testID={`foes-tile-${tile.slug}-name`}>{tile.name}</Text>
            {tile.rankLabel && !ink && (
                <View style={styles.pip} testID={`foes-tile-${tile.slug}-rank`}>
                    <KitBackdrop piece="vellum-chip" />
                    <Text style={styles.pipText}>{tile.rankLabel}</Text>
                </View>
            )}
            </Stone>
        </TouchableOpacity>
    );
}

function RegionTab({ region, active, onPress }: { region: FoesRegionViewModel; active: boolean; onPress: () => void }) {
    const styles = useStyles();
    const ink = useSlateInk()?.ground;
    const { gold } = useTheme();
    const mark = ink ? ink.words.color : VELLUM_OXBLOOD;
    return (
        <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={region.accessibilityLabel}
            accessibilityState={{ selected: active }}
            onPress={onPress}
            style={[styles.tab, active && styles.tabActive, region.locked && !ink && styles.tabLocked, ink && active && { borderBottomColor: gold.fill }]}
            testID={`foes-tab-${region.id}`}
        >
            {ink ? null : <KitBackdrop piece="filter-tab-vellum" />}
            {region.locked && <View testID={`foes-tab-${region.id}-lock`}><FoeGlyph name="lock" size={12} color={ink ? ink.quiet.color : VELLUM_OXBLOOD} /></View>}
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={[styles.tabText, active && styles.tabTextActive, ink && (active ? ink.words : ink.quiet)]}>
                {region.tabLabel}
            </Text>
            {region.finished && (
                <View testID={`foes-tab-${region.id}-finished`}>
                    <FoeGlyph name="star" size={11} color={mark} />
                </View>
            )}
        </TouchableOpacity>
    );
}

export default function FoesScreen() {
    const styles = useStyles();
    const AXM = usePalette();
    const router = useRouter();
    const slate = useSlateOn();
    const ink = useSlateInk()?.ground;
    const { width: screenWidth } = useWindowDimensions();
    const codex = useGameState((s) => s.codex);
    const mapName = useGameState((s) => s.world?.currentMap?.name);
    const vm = useMemo(
        () => selectFoesLedger({ codex, world: { currentMap: { name: mapName } } } as never),
        [codex, mapName],
    );
    const [picked, setPicked] = useState<number | null>(null);
    const openIndex = Math.max(0, vm.regions.findIndex((r) => r.id === vm.openRegionId));
    const index = picked ?? openIndex;
    const region = vm.regions[index];
    const touch = useRef<{ x: number; y: number } | null>(null);

    const content = Math.min(screenWidth, MAX_CONTENT) - SIDE_PAD * 2;
    const tileWidth = Math.floor((content - GAP * (COLUMNS - 1)) / COLUMNS);
    const locks = useMemo(() => vm.regions.map((r) => r.locked), [vm.regions]);

    const onTouchStart = (e: GestureResponderEvent) => {
        touch.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY };
    };
    const onTouchEnd = (e: GestureResponderEvent) => {
        const from = touch.current;
        touch.current = null;
        if (!from) return;
        const next = swipeRegionIndex(e.nativeEvent.pageX - from.x, e.nativeEvent.pageY - from.y, index, locks);
        if (next !== index) setPicked(next);
    };

    const page = (
            <ScrollView contentContainerStyle={styles.scroll} testID="foes-scroll">
                <View onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} testID="foes-pager">
                    <View style={styles.headerWrap}>
                        <View style={styles.topRow}>
                            <TouchableOpacity
                                accessibilityRole="button"
                                accessibilityLabel={vm.backLabel}
                                onPress={() => leaveScreen(router)}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                testID="foes-back"
                            >
                                <Text style={[styles.topText, ink?.words]}>{`\u2039 ${vm.backLabel}`}</Text>
                            </TouchableOpacity>
                            <Text style={[styles.topText, ink?.quiet]} testID="foes-totals">{vm.totalsLine}</Text>
                        </View>
                        {slate ? null : <KitHeader look="vellum">{vm.title}</KitHeader>}
                    </View>
                    {slate ? (
                        <SlateHead style={styles.slateHead} testID="foes-slate-head">
                            <SlateText role="title" size={27} accessibilityRole="header">{vm.title}</SlateText>
                        </SlateHead>
                    ) : null}

                    <View style={styles.tabs} testID="foes-tabs">
                        {vm.regions.map((r, i) => (
                            <RegionTab key={r.id} region={r} active={i === index} onPress={() => setPicked(i)} />
                        ))}
                    </View>

                    <View style={styles.body} testID={`foes-region-${region.id}`}>
                        <SectionLabel color={ink ? ink.quiet.color : AXM.bone}>{region.countLine}</SectionLabel>
                        {slate ? null : <KitDivider piece="divider-plain-ink" />}
                        {region.locked ? (
                            <Text style={[styles.lockedLine, ink?.quiet]} testID="foes-region-locked">{region.lockedLine}</Text>
                        ) : (
                            <View style={styles.grid} testID="foes-grid">
                                {region.tiles.map((t) => (
                                    <FoeTile key={t.slug} tile={t} width={tileWidth} onOpen={(slug) => router.push(foeEntryHref(slug, region.id))} />
                                ))}
                            </View>
                        )}
                    </View>
                </View>
            </ScrollView>
    );

    return slate
        ? <SlateScene screen="other">{page}</SlateScene>
        : <ScreenBg scrollable={false}>{page}</ScreenBg>;
}

const useStyles = makeStyles((AXM) => ({
    scroll: { paddingBottom: 32, paddingTop: 12, alignSelf: 'center', width: '100%', maxWidth: MAX_CONTENT },
    headerWrap: { paddingHorizontal: SIDE_PAD },
    topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 6, marginBottom: 6 },
    topText: {
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: 13,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: AXM.bone,
    },
    tabs: { flexDirection: 'row', gap: 4, paddingHorizontal: SIDE_PAD, marginTop: 10 },
    tab: {
        // A tab is as wide as its word, so a long region keeps its letters.
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 'auto',
        minWidth: 0,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
        paddingVertical: 10,
        paddingHorizontal: 4,
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    tabActive: { borderBottomColor: VELLUM_OXBLOOD },
    tabLocked: { opacity: 0.7 },
    tabText: {
        flexShrink: 1,
        fontFamily: TYPE_ROLES.chip.fontFamily,
        fontSize: 13,
        letterSpacing: 0,
        color: VELLUM_INK,
    },
    tabTextActive: { color: VELLUM_OXBLOOD },
    body: { paddingHorizontal: SIDE_PAD, paddingTop: 12 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP, marginTop: 4 },
    tile: {
        height: 156,
        paddingHorizontal: 8,
        paddingTop: 8,
        paddingBottom: 6,
        alignItems: 'center',
        backgroundColor: HUE.hzCardPaper,
        borderWidth: 1,
        borderColor: HUE.vellumShadow,
        borderRadius: 3,
    },
    // The stone runs up past its box: keep it off the back row.
    slateHead: { marginTop: 18 },
    slateTile: { minHeight: 156, paddingHorizontal: 8, paddingTop: 8, paddingBottom: 10, alignItems: 'center' },
    slatePicture: { flex: 1, alignSelf: 'stretch' },
    slatePip: { position: 'absolute', left: -4, bottom: 0, paddingHorizontal: 8, paddingTop: 2, paddingBottom: 4 },
    tileTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', alignSelf: 'stretch' },
    tileNumber: {
        fontFamily: TYPE_ROLES.count.fontFamily,
        fontSize: 13,
        color: HUE.vellumInkSoft,
    },
    marks: { flexDirection: 'row', gap: 2 },
    mark: { width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
    portrait: { flex: 1, alignSelf: 'stretch', marginVertical: 2 },
    tileName: {
        fontFamily: TYPE_ROLES.cardName.fontFamily,
        fontSize: 14,
        lineHeight: 17,
        color: VELLUM_INK,
        alignSelf: 'stretch',
        textAlign: 'center',
    },
    pip: {
        position: 'absolute',
        left: 6,
        bottom: 30,
        paddingHorizontal: 6,
        paddingVertical: 1,
    },
    pipText: {
        fontFamily: TYPE_ROLES.chip.fontFamily,
        fontSize: 13,
        letterSpacing: TYPE_ROLES.chip.letterSpacing,
        color: VELLUM_OXBLOOD,
    },
    lockedLine: {
        fontFamily: TYPE_ROLES.narration.fontFamily,
        fontSize: 17,
        color: AXM.bone,
        textAlign: 'center',
        marginTop: 28,
    },
}));
