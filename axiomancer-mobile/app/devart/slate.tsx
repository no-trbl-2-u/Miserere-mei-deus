/**
 * Dev-only gallery of the slate kit (`components/slate/`): every part, at several
 * sizes, in all five themes. `?theme=<id>` shows one theme; `&full=1` draws the
 * wide panel over the whole screen. It draws whatever the slate switch says.
 * Gated to dev builds; production renders nothing.
 *
 * Route: /devart/slate
 */

import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ACT1_PLATES } from '@/assets/images/maps';
import { ActionIcon } from '@/components/ActionIcon';
import {
    SlateBar, SlateGround, SlateLight, SlateMapLight, SlateMarker, SlateNo, SlatePanel, SlatePiece, SlateRing, SlateRow, SlateTab, SlateTag, SlateText, SlateYes,
} from '@/components/slate';
import { isDevToolsEnabled } from '@/lib/buildProfile';
import { Image } from '@/lib/platform/image';
import { useLocalSearchParams } from '@/lib/platform/router';
import { ACTION_ICON_BY_TYPE } from '@/state/presenters/exploration.engine';
import { ThemeScope, useTheme } from '@/theme/slate';
import { MARKER_KINDS, SCREEN_KINDS, THEME_ORDER, isThemeId, type ScreenKind, type ThemeId } from '@/theme/themes';

const noop = () => undefined;
const TABS = ['eye', 'crown', 'quill', 'bag', 'scroll', 'settings'];

const icon = (kind: string) => function Icon(ink: string, size: number) {
    return <ActionIcon kind={kind} size={size} color={ink} />;
};

/** An icon on a tag or a row, in the stone's ink. */
function StoneIcon({ kind, size }: { kind: string; size: number }) {
    return <ActionIcon kind={kind} size={size} color={useTheme().inks.stone.words} />;
}

function Lit({ screen }: { screen: ScreenKind }) {
    return (
        <View style={styles.plate} testID={`slate-light-${screen}`}>
            <Image source={ACT1_PLATES.forest} style={StyleSheet.absoluteFill} contentFit="cover" />
            <SlateLight screen={screen} />
            <SlateGround screen={screen} style={styles.swatch} />
            <SlateText role="chip">{screen}</SlateText>
        </View>
    );
}

function Parts() {
    const theme = useTheme();
    return (
        <SlateGround screen="other" style={styles.sheet} testID={`slate-theme-${theme.id}`}>
            <SlatePanel bleed={{ left: 4, right: 4, top: 8 }} style={styles.header}>
                <SlateText role="title">{theme.name}</SlateText>
                <View style={styles.split}>
                    <SlateText role="eyebrow">Apprentice, level 1</SlateText>
                    <SlateText role="eyebrow" tone="quiet">170 VITAE</SlateText>
                </View>
            </SlatePanel>

            <View style={styles.plateMap}>
                <Image source={ACT1_PLATES.coast} style={StyleSheet.absoluteFill} contentFit="cover" />
                <SlateMapLight />
                <View style={styles.wrap}>
                    {MARKER_KINDS.map((kind) => (
                        <SlateMarker key={kind} size={44} kind={kind} icon={icon(ACTION_ICON_BY_TYPE[kind])} />
                    ))}
                    <SlateMarker size={50} gold icon={icon('eye')} />
                    <SlateRing size={58}><ActionIcon kind="crown" size={28} color={theme.inks.ground.words} /></SlateRing>
                </View>
            </View>

            <View style={styles.wrap}>{SCREEN_KINDS.map((screen) => <Lit key={screen} screen={screen} />)}</View>

            <View style={styles.wrap}>
                <SlatePanel style={{ width: 100, height: 100 }}><SlateText role="count">100 x 100</SlateText></SlatePanel>
                <SlatePanel style={{ width: 140, height: 64, paddingTop: 12 }}><SlateText role="count">140 x 64</SlateText></SlatePanel>
                <SlatePanel style={{ width: 92, height: 180 }}><SlateText role="count">92 x 180</SlateText></SlatePanel>
            </View>
            <SlatePanel style={styles.sheetPanel}>
                <SlateText role="sectionHead">The boat on the rocks</SlateText>
                <SlateText>Find the men of the boat that did not come in.</SlateText>
                <SlateText tone="quiet">A second line in the quiet ink.</SlateText>
            </SlatePanel>
            <SlatePanel bleed={{ left: 12, right: 12 }} style={styles.slab}><SlateText role="title" size={44}>Victory</SlateText></SlatePanel>

            <View style={styles.wrap}>
                <SlateTag label="Conviction 0" />
                <SlateTag label="2" icon={<StoneIcon kind="sword" size={16} />} />
                <SlateTag icon={<StoneIcon kind="sword" size={30} />} style={{ width: 74, height: 56 }} />
                <SlateTag label="Small" style={{ minHeight: 24, paddingTop: 2, paddingBottom: 4, paddingHorizontal: 10 }} />
            </View>

            <View style={styles.pad}>
                <SlateText role="sectionHead">Words on the ground</SlateText>
                <SlateText>The stair goes down. Keep to the wall.</SlateText>
                <SlateText tone="quiet">A second line in the quiet ink.</SlateText>
                <SlateBar kind="foe" value={81} max={100} accessibilityLabel="Foe VITAE, 81 of 100" />
                <SlateBar kind="player" value={120} max={170} accessibilityLabel="Your VITAE, 120 of 170" />
                <SlateBar kind="xp" value={40} max={70} height={22} accessibilityLabel="XP, 40 of 70" />
                <SlateRow label="Tell me of the keep" onPress={noop} left={<StoneIcon kind="scroll" size={22} />} />
                <SlateRow label="The row that is on" detail="5 shillings" picked onPress={noop} />
                <SlateRow label="A row refused" disabled why="You have 2 shillings" onPress={noop} />
                <View style={styles.answers}>
                    <SlateNo label="Take nothing" onPress={noop} />
                    <SlateYes label="Take Ward" onPress={noop} style={styles.grow} />
                </View>
                <View style={styles.answers}>
                    <SlateNo label="Leave" disabled onPress={noop} />
                    <SlateYes label="Take a card" disabled why="Pick a card first" onPress={noop} style={styles.grow} />
                </View>
                <SlateYes label="Embark" size={28} onPress={noop} style={{ minHeight: 68 }} />
            </View>

            <View style={styles.wrap}>
                {[{ width: 110, height: 250 }, { width: 108, height: 178 }, { width: 70, height: 100 }].map((box) => (
                    <View key={box.height} style={box}><SlatePiece piece="k3-card" {...box} /></View>
                ))}
            </View>

            <View style={styles.wrap}>
                <SlateMarker size={46} gold selected onPress={noop} accessibilityLabel="All"><SlateText role="chip" ink={theme.markers.gold.ink}>All</SlateText></SlateMarker>
                <SlateMarker size={46} onPress={noop} accessibilityLabel="Shields" icon={icon('shield')} />
                <SlateMarker size={46} onPress={noop} disabled accessibilityLabel="Bags" icon={icon('bag')} />
                <SlateTab label="Gear 23" current onPress={noop} />
                <SlateTab label="Phials 5" current={false} onPress={noop} />
            </View>
            <SlatePanel piece="k4-bar" bleed={{ left: 6, right: 6, bottom: 6 }} style={styles.dock}>
                {TABS.map((kind, i) => <SlateTab key={kind} label={kind} icon={icon(kind)} current={i === 0} onPress={noop} style={styles.grow} />)}
            </SlatePanel>
        </SlateGround>
    );
}

export default function DevSlateGallery() {
    const params = useLocalSearchParams<{ theme?: string; full?: string }>();
    if (!isDevToolsEnabled()) return <View testID="devart-slate-disabled" />;
    const themes: readonly ThemeId[] = isThemeId(params.theme) ? [params.theme] : THEME_ORDER;
    if (params.full) {
        return (
            <ThemeScope theme={themes[0]}>
                <SlateGround screen="other" testID="devart-slate-full"><SlatePiece piece="k1-panel" /></SlateGround>
            </ThemeScope>
        );
    }
    return (
        <ScrollView testID="devart-slate-gallery">
            {themes.map((id) => <ThemeScope key={id} theme={id}><Parts /></ThemeScope>)}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    sheet: { flexGrow: 0, flexShrink: 0, flexBasis: 'auto', gap: 12 },
    header: { paddingTop: 20 },
    split: { flexDirection: 'row', justifyContent: 'space-between' },
    plateMap: { position: 'relative', height: 200, overflow: 'hidden' },
    wrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingVertical: 8 },
    plate: { position: 'relative', width: 66, height: 90, justifyContent: 'flex-end', overflow: 'hidden' },
    swatch: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 22 },
    sheetPanel: { marginHorizontal: 0 },
    slab: { marginVertical: 14, transform: [{ rotate: '-4deg' }] },
    pad: { paddingHorizontal: 16, gap: 10 },
    answers: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    grow: { flex: 1 },
    dock: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 0, paddingTop: 12, paddingBottom: 8 },
});
