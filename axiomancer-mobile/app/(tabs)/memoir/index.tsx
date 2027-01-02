import React, { useEffect, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';

import { ScreenBg } from '@/components/ScreenBg';
import { AxmIcon } from '@/components/icons';
import { SectionLabel } from '@/components/SectionLabel';
import { KitDivider, KitHeader, VELLUM_INK } from '@/components/experience/KitBackdrop';
import { useLook } from '@/components/experience/looks';
import { SlateHead } from '@/components/deck/SlateHead';
import { SlateScene, useSlateInk } from '@/components/people/SlateScene';
import { SlatePanel, SlateText } from '@/components/slate';
import { TooltipTarget } from '@/components/tooltip/TooltipTarget';
import { FoePortrait } from '@/components/foes/FoePortrait';
import { useRouter } from '@/lib/platform/router';
import { useGameState, useGameStore } from '@/state/GameStoreProvider';
import {
    selectMemoirViewModel,
    type MemoirQuestRow,
    type MemoirViewModel,
} from '@/state/presenters/memoir.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';
import { useInks, useSlateOn } from '@/theme/slate';

/**
 * A Ledger section heading: on its vellum plate, inked in oxblood, where T
 * kept the kit (L-01), else today's label. The vellum set's leaf stands where
 * brass has its quatrefoil, so the errands heading passes `quatrefoil`.
 */
function LedgerHeading({ children, variant = 'star', right }: { children: string; variant?: 'star' | 'quatrefoil'; right?: React.ReactNode }) {
    const look = useLook('L-01');
    const styles = useStyles();
    if (look === 'slate') {
        return (
            <View style={styles.slateHeading}>
                {right}
                <SlateText role="sectionHead" accessibilityRole="header" accessibilityLabel={`Section: ${children}`}>{children}</SlateText>
            </View>
        );
    }
    if (look === 'vellum') return <KitHeader look="vellum" variant={variant} right={right}>{children}</KitHeader>;
    return <SectionLabel>{children}</SectionLabel>;
}

function QuestCard({ quest }: { quest: MemoirQuestRow }) {
    const styles = useStyles();
    const ink = useSlateInk()?.stone;
    return (
        // Wrap the whole card in a TooltipTarget pointing at the
        // kind:'quest-objective' content keyed by quest status.
        // Tap explains what a quest in that state means.
        <TooltipTarget
            kind="quest-objective"
            id={quest.status}
            accessibilityLabel={`Explain ${quest.status} quest`}
            accessibilityHint="tap to read description"
            testID={`memoir-quest-${quest.id}-tooltip`}
        >
            <View
                style={ink ? styles.slateQuest : [
                    styles.questCard,
                    quest.status === 'completed' && styles.questCardCompleted,
                ]}
                testID={`memoir-quest-${quest.id}`}
            >
                {/* A finished errand takes the quiet ink: slate never fades its words. */}
                <Text style={[styles.questName, ink && (quest.status === 'completed' ? ink.quiet : ink.title)]}>{quest.name}</Text>
                {quest.description.length > 0 && (
                    <Text style={[styles.questDescription, ink?.quiet]}>{quest.description}</Text>
                )}
                {quest.objectives.length > 0 && (
                    <View style={styles.objectiveList}>
                        {quest.objectives.map((o) => (
                            <Text
                                key={o.id}
                                style={[styles.objectiveLine, o.done && styles.objectiveDone, ink && (o.done ? ink.quiet : ink.words)]}
                            >
                                {o.bullet} {o.text}
                            </Text>
                        ))}
                    </View>
                )}
            </View>
        </TooltipTarget>
    );
}

/**
 * MEMOIR screen — read-only journal surface: the chronicle, quest
 * cards from `state.quests`, and the remains, with presenter-sourced
 * empty-state copy.
 *
 * Subscribes to slim slices and memo's the VM — `useGameState(selectMemoirViewModel)` would churn
 * `useSyncExternalStore` because the VM is a frozen-new object
 * every call.
 *
 * Inputs: none (reads store slices via hooks). Output: the chronicle /
 * errands / remains screen element.
 */
export default function MemoirScreen() {
    const styles = useStyles();
    const AXM = usePalette();
    const store = useGameStore();
    const player = useGameState((s) => s.player);
    const quests = useGameState((s) => s.quests);
    const codex = useGameState((s) => s.codex);
    const router = useRouter();
    const slate = useSlateOn();
    const vellum = useLook('L-01') === 'vellum';
    const ink = useSlateInk()?.stone;
    const quiet = useInks('stone').quiet;
    // In slate each part of the ledger is one stone.
    const Part = slate ? SlatePanel : View;
    const part = slate ? styles.slatePart : styles.section;

    // Acknowledge any pending quest the moment Memoir
    // renders. The tab badge clears via `selectTabBadges` (which gates
    // on `questAcknowledged`). Mirrors the character screen's
    // level-up acknowledge effect; preserves other notification
    // fields (toast, levelUpAcknowledged).
    useEffect(() => {
        const prev = store.getState().notifications;
        store.setState({
            notifications: { ...prev, questAcknowledged: true },
        });
    }, [store]);
    // The chronicle and the fall count read the run's log.
    const runLog = useGameState((s) => s.runLog);
    // Keepsake labels come off the durable flags array.
    const flags = useGameState((s) => s.flags);
    const vm = useMemo<MemoirViewModel>(
        () =>
            selectMemoirViewModel({
                player,
                quests,
                runLog,
                flags,
                codex,
            } as never),
        [player, quests, runLog, flags, codex],
    );

    const page = (
            <ScrollView contentContainerStyle={styles.scroll}>
                {/* Header */}
                {slate ? (
                    <SlateHead testID="memoir-slate-head">
                        <SlateText role="title" size={27} accessibilityRole="header" accessibilityLabel={`Section: ${vm.headerEyebrow}`}>{vm.headerEyebrow}</SlateText>
                        <SlateText role="narration" size={16} tone="quiet">{vm.headerSubline}</SlateText>
                    </SlateHead>
                ) : (
                    <View style={styles.header}>
                        <SectionLabel color={AXM.bone}>
                            {vm.headerEyebrow}
                        </SectionLabel>
                        <Text style={styles.subline}>{vm.headerSubline}</Text>
                    </View>
                )}

                {/* Story */}
                <Part style={part} testID="memoir-story">
                    {vellum && <KitDivider piece="divider-ornate-ink" />}
                    <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel={vm.story.accessibilityLabel}
                        onPress={() => router.push('/story')}
                        testID="memoir-story-open"
                    >
                        <LedgerHeading>{vm.story.eyebrow}</LedgerHeading>
                        <View style={styles.storyRow}>
                            <Text style={[styles.storyTitle, ink?.words]} testID="memoir-story-title">{vm.story.title}</Text>
                            {vm.story.unread && (
                                <Text style={[styles.storyUnread, ink?.title]} testID="memoir-story-unread">{vm.story.unreadLabel}</Text>
                            )}
                        </View>
                    </TouchableOpacity>
                </Part>

                {/* Chronicle */}
                <Part style={part} testID="memoir-chronicle">
                    {vellum && <KitDivider piece="divider-ornate-ink" />}
                    <LedgerHeading>{vm.chronicleEyebrow}</LedgerHeading>
                    {vm.chronicle.length === 0 ? (
                        <Text style={[styles.emptyLine, ink?.quiet]}>{vm.emptyChronicle}</Text>
                    ) : (
                        vm.chronicle.map((entry) => (
                            // Wrap each chronicle row in a
                            // TooltipTarget pointing at the
                            // kind:'chronicle-entry' content keyed by
                            // engine event type.
                            <TooltipTarget
                                key={entry.id}
                                kind="chronicle-entry"
                                id={entry.kind}
                                accessibilityLabel={`Explain ${entry.label} chronicle entry`}
                                accessibilityHint="tap to read description"
                                testID={`memoir-chronicle-${entry.id}-tooltip`}
                            >
                                <View style={[styles.chronicleRow, slate && { borderLeftColor: quiet }]}>
                                    <Text style={[styles.chronicleLabel, ink?.quiet]}>
                                        {entry.label}
                                    </Text>
                                    <Text style={[styles.chronicleBody, ink?.words]}>
                                        {entry.body}
                                    </Text>
                                </View>
                            </TooltipTarget>
                        ))
                    )}
                </Part>

                {/* Errands */}
                <Part style={part} testID="memoir-quests">
                    {vellum && <KitDivider piece="divider-plain-ink" />}
                    <LedgerHeading variant="quatrefoil">{vm.questsEyebrow}</LedgerHeading>
                    {vm.quests.active.length === 0 &&
                    vm.quests.completed.length === 0 &&
                    vm.quests.forgotten.length === 0 ? (
                        <Text style={[styles.emptyLine, ink?.quiet]}>{vm.emptyQuests}</Text>
                    ) : (
                        <>
                            {vm.quests.active.length > 0 && (
                                <View style={styles.questGroup}>
                                    <GroupLabel>{vm.questsActiveEyebrow}</GroupLabel>
                                    {vm.quests.active.map((q) => (
                                        <QuestCard key={q.id} quest={q} />
                                    ))}
                                </View>
                            )}
                            {vm.quests.completed.length > 0 && (
                                <View style={styles.questGroup}>
                                    <GroupLabel>{vm.questsCompletedEyebrow}</GroupLabel>
                                    {vm.quests.completed.map((q) => (
                                        <QuestCard key={q.id} quest={q} />
                                    ))}
                                </View>
                            )}
                            {vm.quests.forgotten.length > 0 && (
                                <View style={styles.questGroup}>
                                    <GroupLabel>{vm.questsForgottenEyebrow}</GroupLabel>
                                    {vm.quests.forgotten.map((q) => (
                                        <QuestCard key={q.id} quest={q} />
                                    ))}
                                </View>
                            )}
                        </>
                    )}
                </Part>

                {/* Foes */}
                <Part style={part} testID="memoir-foes">
                    {vellum && <KitDivider piece="divider-plain-ink" />}
                    <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel={vm.foes.accessibilityLabel}
                        onPress={() => router.push('/foes')}
                        testID="memoir-foes-open"
                    >
                        <LedgerHeading>{vm.foes.eyebrow}</LedgerHeading>
                        <Text style={[styles.foesTotals, ink?.quiet]} testID="memoir-foes-totals">{vm.foes.totalsLine}</Text>
                        {vm.foes.lastMet.length === 0 ? (
                            <Text style={[styles.emptyLine, ink?.quiet]} testID="memoir-foes-empty">{vm.foes.emptyLine}</Text>
                        ) : (
                            <View style={[styles.foesStrip, slate && styles.slateFoesStrip]} testID="memoir-foes-last">
                                {vm.foes.lastMet.map((f) => (
                                    <View key={f.slug} style={styles.foesFace} testID={`memoir-foes-last-${f.slug}`}>
                                        <FoePortrait asset={f.portraitAsset} silhouette={false} style={styles.foesPortrait} ink={ink?.quiet.color} />
                                        <Text numberOfLines={2} style={[styles.foesName, ink?.words]}>{f.name}</Text>
                                    </View>
                                ))}
                            </View>
                        )}
                    </TouchableOpacity>
                </Part>

                {/* Remains */}
                <Part style={part} testID="memoir-remains">
                    {vellum && <KitDivider piece="divider-plain-ink" />}
                    {vellum || slate ? (
                        <LedgerHeading right={<AxmIcon name="action-tombstone" size={14} color={ink ? ink.words.color : VELLUM_INK} />}>
                            {vm.remainsEyebrow}
                        </LedgerHeading>
                    ) : (
                        <View style={styles.remainsEyebrowRow}>
                            <AxmIcon name="action-tombstone" size={14} color={AXM.bone} />
                            <SectionLabel>{vm.remainsEyebrow}</SectionLabel>
                        </View>
                    )}
                    <Text style={[styles.remainsLine, ink?.words]} testID="memoir-death-line">
                        {vm.remains.deathLine}
                    </Text>
                    <Text style={[styles.remainsLine, ink?.words]} testID="memoir-souls-line">
                        {vm.remains.soulsLine}
                    </Text>
                    {vm.remains.showKeepsakes && (
                        <View style={styles.questGroup} testID="memoir-keepsakes">
                            <GroupLabel>{vm.remainsKeepsakesEyebrow}</GroupLabel>
                            {vm.remains.keepsakes.map((label, index) => (
                                <Text
                                    key={`${index}-${label}`}
                                    style={[styles.keepsakeLine, ink?.words]}
                                    testID={`memoir-keepsake-${index}`}
                                >
                                    {label}
                                </Text>
                            ))}
                        </View>
                    )}
                </Part>
            </ScrollView>
    );

    return slate
        ? <SlateScene screen="other" scrollable>{page}</SlateScene>
        : <ScreenBg>{page}</ScreenBg>;
}

/** The small head over one group of errands or keepsakes. */
function GroupLabel({ children }: { children: string }) {
    const AXM = usePalette();
    if (useSlateOn()) {
        return <SlateText role="eyebrow" tone="quiet" accessibilityRole="header" accessibilityLabel={`Section: ${children}`}>{children}</SlateText>;
    }
    return <SectionLabel color={AXM.bone}>{children}</SectionLabel>;
}

/** The widest a foe's face and name stand in the FOES row. */
export const FOE_FACE_MAX_W = 110;

const useStyles = makeStyles((AXM) => ({
    scroll: { paddingBottom: 32 },
    header: { padding: 14, paddingBottom: 4 },
    subline: {
        fontFamily: TYPE_ROLES.narration.fontFamily,
        fontSize: 13,
        color: AXM.bone,
        marginTop: 2,
    },
    remainsEyebrowRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    section: { padding: 14, paddingTop: 12 },
    // Narrow sides, so three foe names keep their room at 360.
    slatePart: { marginHorizontal: 4, marginTop: 8, paddingHorizontal: 24, paddingTop: 12, paddingBottom: 18 },
    // The faces run a little into the stone's sides: no narrower than off slate.
    slateFoesStrip: { gap: 6, marginHorizontal: -14 },
    slateHeading: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    slateQuest: { marginTop: 4, paddingVertical: 4 },
    emptyLine: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 14,
        color: AXM.bone,
        marginTop: 6,
        textTransform: 'uppercase',
    },
    chronicleRow: {
        marginTop: 6,
        borderLeftWidth: 1,
        borderLeftColor: AXM.ash,
        paddingLeft: 8,
    },
    chronicleLabel: {
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: 13,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: AXM.bone,
    },
    chronicleBody: {
        fontFamily: TYPE_ROLES.entry.fontFamily,
        fontSize: 14,
        color: AXM.parchment,
        lineHeight: 18,
        marginTop: 1,
    },
    foesTotals: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, color: AXM.bone, marginTop: 6, textAlign: 'left' },
    storyRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
    storyTitle: {
        fontFamily: TYPE_ROLES.narration.fontFamily,
        fontSize: 14,
        color: AXM.bone,
        flexShrink: 1,
    },
    storyUnread: {
        fontFamily: TYPE_ROLES.chip.fontFamily,
        fontSize: 13,
        letterSpacing: TYPE_ROLES.chip.letterSpacing,
        color: AXM.sulfur,
        flexShrink: 0,
    },
    foesStrip: { flexDirection: 'row', gap: 12, marginTop: 8 },
    // Three at most: they share the row, so a name has room to stand whole on two lines.
    foesFace: { flex: 1, maxWidth: FOE_FACE_MAX_W, alignItems: 'center' },
    foesPortrait: { width: 56, height: 56 },
    foesName: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, color: AXM.bone, marginTop: 2, textAlign: 'center' },
    questGroup: { marginTop: 6 },
    questCard: {
        marginTop: 4,
        padding: 6,
        paddingHorizontal: 8,
        borderWidth: 1,
        borderColor: AXM.ash,
        backgroundColor: AXM.panelBg,
    },
    questCardCompleted: { opacity: 0.55 },
    questName: {
        fontFamily: TYPE_ROLES.smallTitle.fontFamily,
        fontSize: 17,
        color: AXM.parchment,
        letterSpacing: TYPE_ROLES.smallTitle.letterSpacing,
    },
    questDescription: {
        fontFamily: TYPE_ROLES.entry.fontFamily,
        fontSize: 13,
        color: AXM.bone,
        marginTop: 2,
        lineHeight: 16,
    },
    objectiveList: { marginTop: 4, gap: 2 },
    objectiveLine: {
        fontFamily: TYPE_ROLES.entry.fontFamily,
        fontSize: 13,
        color: AXM.bone,
    },
    objectiveDone: { color: AXM.sulfur, textDecorationLine: 'line-through' },
    remainsLine: {
        fontFamily: TYPE_ROLES.narration.fontFamily,
        fontSize: 14,
        color: AXM.bone,
        marginTop: 6,
        lineHeight: 18,
    },
    keepsakeLine: {
        fontFamily: TYPE_ROLES.entry.fontFamily,
        fontSize: 14,
        color: AXM.parchment,
        marginTop: 4,
        lineHeight: 18,
    },
}));
