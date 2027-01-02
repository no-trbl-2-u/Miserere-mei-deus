/**
 * /story - the Story page: the story so far, told beat by beat.
 *
 * A dark screen under a vellum heading. It reads like a book: a
 * heading per act and chapter, then that chapter's told beats in story order,
 * each a short title and one paragraph. It opens scrolled to the newest beat,
 * marks the beats unread when it opened, and marks them all read once seen.
 * Beats not yet told are never in the view-model, so none is drawn. All copy
 * and every gate is the presenter's (`story.engine.ts`).
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';

import { KitDivider, KitHeader } from '@/components/experience/KitBackdrop';
import { SlateScene, StoneBox, useSlateInk } from '@/components/people/SlateScene';
import { ScreenBg } from '@/components/ScreenBg';
import { SectionLabel } from '@/components/SectionLabel';
import { leaveScreen } from '@/lib/leave-screen';
import { useRouter } from '@/lib/platform/router';
import { useGameState, useGameStore } from '@/state/GameStoreProvider';
import { selectStoryPage, STORY_UNREAD_LABEL } from '@/state/presenters/story.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';

const SIDE_PAD = 18;
const MAX_CONTENT = 480;

export default function StoryScreen() {
    const styles = useStyles();
    const AXM = usePalette();
    const router = useRouter();
    const store = useGameStore();
    const codex = useGameState((s) => s.codex);
    const ink = useSlateInk();
    const vm = useMemo(() => selectStoryPage({ codex }), [codex]);
    // The marks drawn are the beats unread when the page opened; they stay for the visit.
    const [unreadAtOpen] = useState<ReadonlySet<string>>(() => new Set(vm.unreadIds));
    const scroll = useRef<ScrollView>(null);
    const chapterY = useRef<Record<string, number>>({});
    const beatY = useRef<Record<string, number>>({});

    useEffect(() => {
        if (vm.unreadIds.length > 0) store.getState().dispatch({ type: 'MARK_STORY_READ' });
    }, [store, vm.unreadIds.length]);

    const openOnNewest = () => {
        if (!vm.newestId) return;
        const chapter = vm.chapters.find((c) => c.beats.some((b) => b.id === vm.newestId));
        if (!chapter) return;
        const y = (chapterY.current[chapter.key] ?? 0) + (beatY.current[vm.newestId] ?? 0);
        scroll.current?.scrollTo({ y: Math.max(0, y - 12), animated: false });
    };

    const page = (
            <ScrollView
                ref={scroll}
                contentContainerStyle={styles.scroll}
                onContentSizeChange={openOnNewest}
                testID="story-scroll"
            >
                <View style={styles.topRow}>
                    <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel={vm.backLabel}
                        onPress={() => leaveScreen(router)}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        testID="story-back"
                    >
                        <Text style={[styles.topText, ink && styles.underline, ink?.ground.words]}>{`‹ ${vm.backLabel}`}</Text>
                    </TouchableOpacity>
                </View>
                <View style={styles.headerWrap}>
                    {ink ? (
                        <StoneBox slate slateStyle={styles.headerSlate} testID="story-header">
                            <Text style={[styles.headerTitle, ink.stone.title]} accessibilityRole="header" accessibilityLabel={`Section: ${vm.title}`}>{vm.title}</Text>
                        </StoneBox>
                    ) : (
                        <KitHeader look="vellum">{vm.title}</KitHeader>
                    )}
                </View>

                {vm.chapters.length === 0 ? (
                    <Text style={[styles.emptyLine, ink?.ground.words]} testID="story-empty">{vm.emptyLine}</Text>
                ) : (
                    vm.chapters.map((chapter) => (
                        <View
                            key={chapter.key}
                            style={styles.chapter}
                            onLayout={(e) => { chapterY.current[chapter.key] = e.nativeEvent.layout.y; }}
                            testID={`story-chapter-${chapter.key}`}
                        >
                            <SectionLabel color={ink ? ink.ground.title.color : AXM.bone}>{chapter.heading}</SectionLabel>
                            {ink ? (
                                <View style={[styles.divider, { backgroundColor: ink.ground.quiet.color }]} />
                            ) : (
                                <KitDivider piece="divider-plain-ink" />
                            )}
                            {chapter.beats.map((beat) => (
                                <View
                                    key={beat.id}
                                    style={styles.beat}
                                    onLayout={(e) => { beatY.current[beat.id] = e.nativeEvent.layout.y; }}
                                    testID={`story-beat-${beat.id}`}
                                >
                                    <View style={styles.beatTitleRow}>
                                        <Text style={[styles.beatTitle, ink?.ground.words]} testID={`story-beat-${beat.id}-title`}>{beat.title}</Text>
                                        {unreadAtOpen.has(beat.id) && (
                                            <Text style={[styles.unread, ink?.ground.title]} testID={`story-beat-${beat.id}-unread`}>{STORY_UNREAD_LABEL}</Text>
                                        )}
                                    </View>
                                    <Text style={[styles.beatBody, ink?.ground.words]} testID={`story-beat-${beat.id}-body`}>{beat.body}</Text>
                                    {beat.newest && <View style={[styles.rule, ink && { backgroundColor: ink.ground.words.color }]} testID="story-end-rule" />}
                                </View>
                            ))}
                        </View>
                    ))
                )}
            </ScrollView>
    );
    return ink
        ? <SlateScene screen="other">{page}</SlateScene>
        : <ScreenBg scrollable={false}>{page}</ScreenBg>;
}

const useStyles = makeStyles((AXM) => ({
    scroll: { paddingBottom: 48, paddingTop: 12, alignSelf: 'center', width: '100%', maxWidth: MAX_CONTENT },
    topRow: { paddingHorizontal: SIDE_PAD + 6, marginBottom: 6 },
    topText: {
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: 13,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: AXM.bone,
    },
    headerWrap: { paddingHorizontal: SIDE_PAD },
    headerSlate: { paddingTop: 10, paddingBottom: 14, alignItems: 'center' },
    headerTitle: { fontFamily: TYPE_ROLES.sectionHead.fontFamily, fontSize: 22, lineHeight: 28, textAlign: 'center' },
    underline: { textDecorationLine: 'underline' },
    divider: { height: 1, marginVertical: 6 },
    chapter: { paddingHorizontal: SIDE_PAD, marginTop: 18 },
    beat: { marginTop: 14 },
    beatTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    beatTitle: {
        flexShrink: 1,
        fontFamily: TYPE_ROLES.cardName.fontFamily,
        fontSize: 18,
        lineHeight: 23,
        color: AXM.bone,
    },
    unread: {
        flexShrink: 0,
        fontFamily: TYPE_ROLES.chip.fontFamily,
        fontSize: 13,
        letterSpacing: TYPE_ROLES.chip.letterSpacing,
        color: AXM.sulfur,
    },
    beatBody: {
        fontFamily: TYPE_ROLES.narration.fontFamily,
        fontSize: 16,
        lineHeight: 24,
        color: AXM.bone,
        marginTop: 4,
    },
    rule: { width: 48, height: 1, backgroundColor: AXM.sulfur, marginTop: 14 },
    emptyLine: {
        fontFamily: TYPE_ROLES.narration.fontFamily,
        fontSize: 17,
        color: AXM.bone,
        textAlign: 'center',
        marginTop: 32,
        paddingHorizontal: SIDE_PAD,
    },
}));
