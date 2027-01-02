/**
 * The map screen's parts in the slate look: the status header, the node panel
 * with its two answers, the quest tracker's card and a node's marker.
 *
 * Each is drawn only while the slate switch is on; the old components pick
 * them up at the top of their own render and stay as they were otherwise. All
 * colour comes from the theme: gold is the goal, the hero's ring and the
 * current tab, with the yes button beside them, and nothing here names a theme.
 */

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ActionIcon } from '@/components/ActionIcon';
import { PlayerPortraitImage } from '@/components/art/PlayerPortraitImage';
import { EYE_SIZE } from '@/components/exploration/ErrandEye';
import { SlateBar, SlateMarker, type DrawIcon, SlateNo, SlatePiece, SlateRing, SlateTag, SlateText, SlateYes } from '@/components/slate';
import { OnSurface, useInks, useTheme } from '@/theme/slate';
import type { MarkerKind } from '@/theme/themes';
import {
    ACTION_ICON_BY_TYPE,
    NODE_KIND_LABEL,
    nodePurseLines,
    nodeWarningLine,
    type ExplorationNode as ExplorationNodeType,
    type ExplorationOption,
} from '@/state/presenters/exploration.engine';
import { SHUT_ROAD_HEAD, shutRoadQuestLine, trackerMoreLine } from '@/state/presenters/quest.copy';
import type { selectQuestTrackerVM } from '@/state/presenters/quest-tracker.engine';

/** A stone panel's own padding: it keeps words clear of the bevel and the cracks. */
const PANEL_PAD = { paddingHorizontal: 22, paddingTop: 18, paddingBottom: 24 } as const;

const icon = (kind: string): DrawIcon => {
    const draw: DrawIcon = (ink, size) => <ActionIcon kind={kind} size={size} color={ink} />;
    return draw;
};

// --- the header -------------------------------------------------------------

export function SlateStatusCard({ name, level, hp, hpMax, mapName, onMapNamePress }: {
    name: string;
    level: number;
    hp: number;
    hpMax: number;
    mapName?: string;
    onMapNamePress?: () => void;
}) {
    const pct = hpMax > 0 ? Math.max(0, Math.min(1, hp / hpMax)) : 0;
    const alarmed = pct <= 0.25;
    const words = (
        <SlateText role="title" size={24} numberOfLines={2} testID="status-card-map-name">{mapName}</SlateText>
    );
    return (
        <View style={styles.header} testID="status-card-slate">
            <SlatePiece piece="k1-panel" bleed={{ top: 16, left: 4, right: 4 }} />
            <OnSurface surface="stone">
                <View style={styles.headerRow}>
                    <SlateTag label={String(level)} />
                    <View style={styles.nameCol}>
                        <SlateText role="smallTitle" tone="words" numberOfLines={1}>{name}</SlateText>
                        {mapName !== undefined && mapName.length > 0 && (onMapNamePress
                            ? <Pressable onPress={onMapNamePress} accessibilityRole="button" accessibilityLabel={mapName} hitSlop={8} testID="status-card-map-name-button">{words}</Pressable>
                            : words)}
                    </View>
                </View>
                <View
                    style={styles.bar}
                    accessibilityRole="progressbar"
                    accessibilityLabel={`VITAE: ${hp} out of ${hpMax}, ${Math.round(pct * 100)} percent`}
                    accessibilityValue={{ now: hp, min: 0, max: hpMax }}
                >
                    <View style={styles.barLabels}>
                        <SlateText role="eyebrow" importantForAccessibility="no">VITAE</SlateText>
                        <SlateText
                            role="count"
                            style={alarmed ? styles.alarm : undefined}
                            importantForAccessibility="no"
                            testID={alarmed ? 'statbar-value-alarmed' : 'statbar-value'}
                        >
                            {hp}/{hpMax}
                        </SlateText>
                    </View>
                    <SlateBar kind="player" value={hp} max={hpMax} height={8} accessibilityLabel={`VITAE ${hp} of ${hpMax}`} testID="status-card-bar" />
                </View>
            </OnSurface>
        </View>
    );
}

// --- the node panel ---------------------------------------------------------

/** What a node's panel shows: a chosen node, a shut road, or only a line of words. */
export function SlateNodePanel({ selected, shut, onConfirm, onCancel, emptyMessage }: {
    selected: ExplorationOption | null;
    shut: ExplorationNodeType | null;
    onConfirm?: () => void;
    onCancel?: () => void;
    emptyMessage: string;
}) {
    const inks = useInks('stone');
    if (shut === null && selected === null) {
        return (
            <View style={[styles.panel, PANEL_PAD]}>
                <SlatePiece piece="k1-panel" bleed={{ left: 4, right: 4 }} />
                <OnSurface surface="stone">
                    <SlateText role="narration" size={15} style={styles.hint}>{emptyMessage}</SlateText>
                </OnSurface>
            </View>
        );
    }
    const kindLabel = shut ? SHUT_ROAD_HEAD : NODE_KIND_LABEL[selected!.type];
    const iconKey = (shut ? ACTION_ICON_BY_TYPE[shut.type] : ACTION_ICON_BY_TYPE[selected!.type]) ?? 'sword';
    const purse = shut ? null : nodePurseLines(selected!);
    const warning = shut ? null : nodeWarningLine(selected!);
    return (
        <View style={[styles.panel, PANEL_PAD]} testID="node-confirm-panel">
            <SlatePiece piece="k1-panel" bleed={{ left: 4, right: 4 }} />
            <OnSurface surface="stone">
                <View style={styles.body}>
                    <View style={styles.iconWrap}>
                        <ActionIcon kind={iconKey} size={22} color={inks.words} />
                    </View>
                    <View style={styles.text} accessible={warning !== null} testID={shut ? undefined : 'node-confirm-text'}>
                        <SlateText role="eyebrow" tone="quiet">{kindLabel}</SlateText>
                        <SlateText role="smallTitle" tone="title" numberOfLines={1}>{shut ? shut.label : selected!.label}</SlateText>
                        {shut ? (
                            <>
                                <SlateText role="entry" size={14} testID="node-confirm-shut-reason">{shut.blockedReason}</SlateText>
                                {shut.blockedBy != null && (
                                    <SlateText role="count" testID="node-confirm-shut-quest">{shutRoadQuestLine(shut.blockedBy)}</SlateText>
                                )}
                            </>
                        ) : (
                            <>
                                {selected!.description.length > 0 && <SlateText role="entry" size={14} numberOfLines={2}>{selected!.description}</SlateText>}
                                {warning !== null && <SlateText role="rules" size={15} style={styles.strong} testID="node-confirm-warning">{warning}</SlateText>}
                                {purse !== null && (
                                    <Text testID="node-confirm-purse">
                                        <SlateText role="count">{purse.purse}</SlateText>
                                        {purse.short !== null && <SlateText role="count" style={styles.strong} testID="node-confirm-purse-short">{purse.short}</SlateText>}
                                    </Text>
                                )}
                            </>
                        )}
                    </View>
                </View>
                <View style={styles.actions}>
                    <SlateNo label="BACK" accessibilityLabel="Cancel selection" onPress={onCancel ?? noop} testID="node-confirm-cancel" />
                    {!shut && selected && (
                        <SlateYes
                            label="TRAVEL HERE"
                            size={17}
                            accessibilityLabel={`Travel to ${selected.label}`}
                            accessibilityHint={warning ?? undefined}
                            onPress={onConfirm ?? noop}
                            testID="node-confirm-go"
                        />
                    )}
                </View>
            </OnSurface>
        </View>
    );
}

const noop = () => undefined;

// --- the quest tracker ------------------------------------------------------

type TrackerVM = ReturnType<typeof selectQuestTrackerVM>;

/** The tracker's card: a stone panel that is one button to the quest list. */
export function SlateTrackerCard({ vm, onPress, underEye }: { vm: TrackerVM; onPress: () => void; underEye: boolean }) {
    return (
        <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Open the quest list" testID="quest-tracker" style={[styles.panel, PANEL_PAD]}>
            <SlatePiece piece="k1-panel" bleed={{ left: 4, right: 4 }} />
            <OnSurface surface="stone">
                {vm.rows.map((row, i) => (
                    <View key={row.id} style={[styles.trackerRow, underEye && i === 0 && styles.rowUnderEye]} testID={`quest-tracker-row-${row.id}`}>
                        <View style={styles.text}>
                            <SlateText role="smallTitle" tone="title" numberOfLines={1} style={underEye && i === 0 ? styles.nameBesideEye : undefined}>{row.name}</SlateText>
                            <SlateText role="entry" size={14} numberOfLines={2} testID="quest-tracker-objective">{row.objective}</SlateText>
                        </View>
                        {row.progress.length > 0 && <SlateText role="count" testID="quest-tracker-count">{row.progress}</SlateText>}
                    </View>
                ))}
                {vm.more > 0 && <SlateText role="count" tone="quiet" testID="quest-tracker-more">{trackerMoreLine(vm.more)}</SlateText>}
            </OnSurface>
        </Pressable>
    );
}

// --- a node's marker --------------------------------------------------------

/**
 * One node on the map. The stone is the theme's marker for the node's kind (only
 * Old colors paints kinds apart); the goal of the errand wears the gold one, and
 * the node underfoot is the hero's portrait in a gold ring. A walked node is
 * quieter and a sealed one quieter still, which the roads and rings back up
 * without colour.
 */
export function SlateNodeMark({ node, size, goal }: { node: ExplorationNodeType; size: number; goal: boolean }) {
    const theme = useTheme();
    const kind: MarkerKind = node.type;
    if (node.kind === 'current') {
        return (
            <SlateRing size={size} testID={`node-${node.id}-portrait`}>
                <PlayerPortraitImage width={size} height={size} fit="cover" />
            </SlateRing>
        );
    }
    const drawn = node.showKind === true || goal;
    const quiet = node.kind === 'locked' ? 0.5 : node.kind === 'completed' ? 0.8 : 1;
    return (
        <View style={{ opacity: quiet }} testID={`node-${node.id}-slate-mark`}>
            <SlateMarker
                size={size}
                kind={drawn ? kind : undefined}
                gold={goal}
                icon={icon(ACTION_ICON_BY_TYPE[node.type] ?? 'sword')}
                testID={node.showKind === true ? `node-${node.id}-kind` : undefined}
            />
            {node.kind === 'locked' ? <View pointerEvents="none" style={[styles.sealed, { borderColor: theme.stone.edge }]} /> : null}
        </View>
    );
}

const styles = StyleSheet.create({
    header: { position: 'relative', marginHorizontal: 8, marginTop: 4, ...PANEL_PAD },
    headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    nameCol: { flex: 1, minWidth: 0 },
    bar: { marginTop: 6 },
    barLabels: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 },
    alarm: { fontWeight: '700' },
    panel: { position: 'relative', marginHorizontal: 8, marginBottom: 8 },
    hint: { textAlign: 'center', paddingVertical: 4 },
    body: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    iconWrap: { width: 34, alignItems: 'center' },
    text: { flex: 1 },
    strong: { fontWeight: '700' },
    actions: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 8, marginTop: 10 },
    trackerRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, marginTop: 3 },
    rowUnderEye: { alignItems: 'flex-end' },
    // The eye's near edge stands this far inside the card's words.
    nameBesideEye: { paddingRight: EYE_SIZE + 1 },
    sealed: { position: 'absolute', top: 2, right: 2, bottom: 2, left: 2, borderWidth: 2, borderStyle: 'dotted', borderRadius: 999 },
});
