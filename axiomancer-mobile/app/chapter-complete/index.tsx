/**
 * /chapter-complete - the far bank's chapter complete screen (phase CE1b).
 *
 * Crossing the bridge out of the Breakwater stops here in place of the toast:
 * a title line, the chapter's name, the run's stats as label and figure rows
 * (`selectChapterCompleteSummary`, read from the state as it stands on the far
 * bank) and one brass CONTINUE, on the victory screen's dark ground and type.
 * Labels only; no narration. The screen holds no state of its own: the world
 * has not moved yet, so a save reopened here stands on the far bank with the
 * crossing still to take. CONTINUE takes it (`continueChapter`), and the
 * screen leaves when the travel slice empties.
 */

import React, { useEffect, useMemo } from 'react';
import { Text, View } from 'react-native';

import { SlateEndingScreen, useSlateEnding } from '@/components/combat/encounter/slate-ending';
import { BrassButton } from '@/components/experience/BrassButton';
import { ScreenBg } from '@/components/ScreenBg';
import { SlatePanel, SlateYes } from '@/components/slate';
import { leaveScreen } from '@/lib/leave-screen';
import { useRouter } from '@/lib/platform/router';
import { useGameActions, useGameState } from '@/state/GameStoreProvider';
import {
    CHAPTER_COMPLETE_CONTINUE_LABEL,
    CHAPTER_COMPLETE_TITLE,
    chapterCompleteChapterName,
} from '@/state/presenters/chapter-complete.copy';
import { selectChapterCompleteSummary } from '@/state/presenters/chapter-complete.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';

export default function ChapterCompleteScreen() {
    const styles = useStyles();
    const router = useRouter();
    const slate = useSlateEnding();
    const actions = useGameActions();
    const shown = useGameState((s) => s.travel?.chapterComplete === true);
    const player = useGameState((s) => s.player);
    const world = useGameState((s) => s.world);
    const quests = useGameState((s) => s.quests);
    const flags = useGameState((s) => s.flags);
    const runLog = useGameState((s) => s.runLog);
    const rows = useMemo(
        () => selectChapterCompleteSummary({ player, world, quests, flags, runLog } as never),
        [player, world, quests, flags, runLog],
    );

    // The slice empties on CONTINUE (or a stale open): leave once.
    useEffect(() => {
        if (!shown) leaveScreen(router);
    }, [shown, router]);

    if (!shown) return <View style={styles.empty} testID="chapter-complete-empty" />;

    const stats = rows.map((r) => (
        <View key={r.id} style={styles.row} testID={`chapter-complete-row-${r.id}`}>
            <Text style={[styles.label, slate && { color: slate.stone.quiet }]}>{r.label}</Text>
            <Text style={[styles.value, slate && { color: slate.stone.words }]} testID={`chapter-complete-value-${r.id}`}>{r.value}</Text>
        </View>
    ));
    const page = (
        <View style={styles.wrap} testID="chapter-complete">
            <View style={styles.head}>
                <Text style={[styles.title, slate && { color: slate.ground.title }]} accessibilityRole="header" testID="chapter-complete-title">
                    {CHAPTER_COMPLETE_TITLE}
                </Text>
                <Text style={[styles.chapter, slate && { color: slate.ground.words }]} testID="chapter-complete-chapter">
                    {chapterCompleteChapterName(world?.currentMap?.name)}
                </Text>
            </View>
            {slate ? (
                <SlatePanel style={[styles.stats, styles.statsStone]} testID="chapter-complete-stats">{stats}</SlatePanel>
            ) : (
                <View style={styles.stats} testID="chapter-complete-stats">{stats}</View>
            )}
            {slate ? (
                <SlateYes
                    label={CHAPTER_COMPLETE_CONTINUE_LABEL}
                    onPress={actions.continueChapter}
                    style={styles.button}
                    testID="chapter-complete-continue"
                />
            ) : (
                <BrassButton
                    label={CHAPTER_COMPLETE_CONTINUE_LABEL}
                    onPress={actions.continueChapter}
                    place="G-01"
                    align="center"
                    style={styles.button}
                    testID="chapter-complete-continue"
                />
            )}
        </View>
    );
    return slate ? <SlateEndingScreen>{page}</SlateEndingScreen> : <ScreenBg scrollable={false}>{page}</ScreenBg>;
}

const useStyles = makeStyles((AXM) => ({
    empty: { flex: 1, backgroundColor: AXM.deepBg },
    wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 20, gap: 24 },
    head: { alignItems: 'center', gap: 8 },
    title: {
        fontFamily: TYPE_ROLES.title.fontFamily,
        fontSize: 31,
        letterSpacing: TYPE_ROLES.title.letterSpacing,
        color: AXM.sulfur,
        textAlign: 'center',
    },
    chapter: {
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: 16,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: AXM.parchment,
        textAlign: 'center',
    },
    stats: { width: '100%', maxWidth: 340, gap: 10 },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 },
    label: {
        flexShrink: 1,
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: 15,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: AXM.bone,
    },
    value: {
        fontFamily: TYPE_ROLES.count.fontFamily,
        fontSize: 16,
        color: AXM.parchment,
        textAlign: 'right',
        fontVariant: ['tabular-nums'],
    },
    // The stone's bevels need more room than a bare list of rows.
    statsStone: { paddingHorizontal: 30, paddingTop: 26, paddingBottom: 32 },
    button: { width: '100%', maxWidth: 340 },
}));
