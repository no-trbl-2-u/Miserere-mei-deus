/**
 * The CHARACTER SELECT screen: `/character-select?slot=<n>`.
 *
 * A fighting-game select. Top to bottom: the portrait and the starting relic
 * (the two focal elements), the stats, the one-line playstyle, CONFIRM, and a
 * two-row carousel of squares at the very bottom (a character square shows a
 * small portrait, a locked square a question mark). A tapped locked square
 * answers with the locked headline and cannot be confirmed. No lane, lane colour or
 * card appears anywhere: the pool a character opens is learned by playing.
 *
 * Flow: `/saves?mode=new` opens this screen after the slot pick once the
 * roster holds a character. CONFIRM starts the run as the shown character in
 * the slot and enters it; BACK returns to the slot list and writes nothing.
 * A run end (`?runEnd=1`, `state/run-end.ts`) opens it for the same slot and
 * CONFIRM carries that slot's codex into the next run.
 * `?locked=1` (the `/dev` row) shows the all-locked state and cannot confirm.
 */

import React, { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { VELLUM_INK } from '@/components/experience/KitBackdrop';
import { KitPressable, KitSurface } from '@/components/experience/KitSurface';
import { PLACE_PIECES, lookOf } from '@/components/experience/looks';
import { getPlayerPortrait } from '@/assets/images/portraits';
import { ScreenBg } from '@/components/ScreenBg';
import { SlateSelect } from '@/components/menu/SlateSelectParts';
import { SectionLabel } from '@/components/SectionLabel';
import { ItemGlyph } from '@/components/inventory/ItemCard';
import { Image } from '@/lib/platform/image';
import { TITLE_ROUTE, leaveScreen } from '@/lib/leave-screen';
import { useLocalSearchParams, useRouter } from '@/lib/platform/router';
import { useGameStore } from '@/state/GameStoreProvider';
import { useSaveSlots } from '@/state/SaveSlotsProvider';
import type { SaveSlotId } from '@/state/persistence/saveSlots';
import {
    CHARACTER_SELECT_COPY as COPY,
    buildCharacterSelectVM,
    selectRoster,
    type CharacterSquareVM,
} from '@/state/presenters/character-select.engine';
import { RUN_END_PARAM } from '@/state/run-end';
import { selectActiveTab } from '@/state/presenters/navigation.engine';
import { FitText } from '@/components/FitText';
import { longestWord } from '@/lib/text-fit';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';
import { useSlateOn } from '@/theme/slate';

/** The brass card (N-04), the vellum stat tile (N-05) and the vellum CONFIRM (N-06). */
const [CARD] = PLACE_PIECES['N-04'];
const [TILE] = PLACE_PIECES['N-05'];
const [CONFIRM] = PLACE_PIECES['N-06'];
const WEAR_CARD = lookOf('N-04') !== 'normal';
const WEAR_TILE = lookOf('N-05') !== 'normal';
const WEAR_CONFIRM = lookOf('N-06') !== 'normal';
/** The brass card is drawn smaller than its default so the portrait keeps most of its box. */
const CARD_SCALE = 0.2;

/** The starting relic's mark, in points. */
const RELIC_MARK_SIZE = 44;

/** The relic name's size, stepped down until its longest word fits the plate. */
const RELIC_NAME_SIZE = 19;
const RELIC_NAME_FLOOR = 13;

function readSlot(raw: unknown): SaveSlotId | null {
    const n = Number(raw);
    return n === 1 || n === 2 || n === 3 ? n : null;
}

export default function CharacterSelectScreen() {
    const AXM = usePalette();
    const styles = useStyles();
    const router = useRouter();
    const store = useGameStore();
    const { startNewGame, slots } = useSaveSlots();
    const params = useLocalSearchParams<{ slot?: string; locked?: string; runEnd?: string }>();
    const slot = readSlot(params.slot);
    const locked = params.locked === '1';
    const runEnd = params[RUN_END_PARAM] === '1';

    const roster = selectRoster();
    const [pickedId, setPickedId] = useState<string | null>(null);
    const vm = buildCharacterSelectVM(roster, pickedId, locked);
    const selected = vm.selected;
    const canConfirm = selected !== null && slot !== null && !locked;

    const onConfirm = useCallback(() => {
        if (selected === null || slot === null || locked) return;
        // A run end carries the slot's codex into the next run; a plain new game opens a blank one.
        const finished = runEnd ? slots.readSlot(slot) : null;
        const codex = finished?.runOver === true ? finished.codex : undefined;
        startNewGame(slot, undefined, selected.id, roster, codex);
        router.replace(`/${selectActiveTab(store.getState())}`);
    }, [locked, roster, router, runEnd, selected, slot, slots, startNewGame, store]);

    const slate = useSlateOn();
    const onBack = () => (runEnd ? router.replace('/saves?mode=load') : leaveScreen(router, TITLE_ROUTE));

    if (slate) {
        return <SlateSelect vm={vm} canConfirm={canConfirm} onPick={setPickedId} onConfirm={onConfirm} onBack={onBack} />;
    }

    const renderSquare = (sq: CharacterSquareVM) => {
        if (sq.kind === 'locked') {
            return (
                <Pressable
                    key={sq.key}
                    style={[styles.square, styles.squareLocked, sq.selected && styles.squareSelected]}
                    onPress={() => setPickedId(sq.key)}
                    accessibilityRole="button"
                    accessibilityLabel={sq.label}
                    accessibilityState={{ selected: sq.selected }}
                    testID={`character-select-${sq.key}`}
                >
                    <Text style={styles.questionMark} testID={`character-select-${sq.key}-icon`}>?</Text>
                </Pressable>
            );
        }
        return (
            <Pressable
                key={sq.key}
                style={[styles.square, sq.selected && styles.squareSelected]}
                onPress={() => setPickedId(sq.characterId ?? null)}
                accessibilityRole="button"
                accessibilityLabel={sq.label}
                accessibilityState={{ selected: sq.selected }}
                testID={`character-select-square-${sq.characterId}`}
            >
                <Image
                    accessible={false}
                    importantForAccessibility="no"
                    accessibilityElementsHidden
                    source={getPlayerPortrait(sq.portraitKey).source}
                    style={styles.squareImage}
                    contentFit="cover"
                    contentPosition="top center"
                    transition={0}
                />
            </Pressable>
        );
    };

    return (
        <ScreenBg scrollable={false}>
            <View style={styles.root}>
                <View style={styles.headerRow}>
                    <View style={styles.headerText}>
                        <SectionLabel color={AXM.bone}>{COPY.eyebrow}</SectionLabel>
                        <Text style={styles.title}>{COPY.title}</Text>
                    </View>
                    <Pressable
                        style={styles.backBtn}
                        onPress={onBack}
                        accessibilityRole="button"
                        accessibilityLabel={COPY.back}
                        testID="character-select-back"
                    >
                        <Text style={styles.backLabel}>✕</Text>
                    </Pressable>
                </View>

                <View style={styles.focal}>
                    <KitSurface
                        wear={WEAR_CARD}
                        piece={CARD}
                        scale={CARD_SCALE}
                        style={[styles.portraitFrame, WEAR_CARD ? styles.portraitFrameKit : styles.portraitFramePlain]}
                        testID="character-select-portrait"
                    >
                        {selected !== null ? (
                            <Image
                                source={getPlayerPortrait(selected.portraitKey).source}
                                style={styles.portraitImage}
                                contentFit="contain"
                                contentPosition="top center"
                                transition={0}
                                accessibilityLabel={selected.name}
                            />
                        ) : (
                            <Text style={styles.portraitLocked}>?</Text>
                        )}
                    </KitSurface>
                    <KitSurface
                        wear={WEAR_CARD}
                        piece={CARD}
                        scale={CARD_SCALE}
                        style={[styles.relicBox, WEAR_CARD ? styles.relicBoxKit : styles.relicBoxPlain]}
                        testID="character-select-relic"
                    >
                        <Text style={styles.relicLabel}>{COPY.relicLabel}</Text>
                        {selected !== null ? (
                            <>
                                <ItemGlyph category="equipment" sub="Relic" itemId={selected.relicId} size={RELIC_MARK_SIZE} />
                                <FitText
                                    text={selected.relicName}
                                    fitText={longestWord(selected.relicName)}
                                    style={styles.relicName}
                                    nominal={RELIC_NAME_SIZE}
                                    floor={RELIC_NAME_FLOOR}
                                    numberOfLines={3}
                                    testID="character-select-relic-name"
                                />
                            </>
                        ) : (
                            <Text style={styles.relicLocked}>?</Text>
                        )}
                    </KitSurface>
                </View>

                {selected !== null ? (
                    <>
                        <Text style={styles.name} testID="character-select-name">{selected.name}</Text>
                        <View style={styles.statsRow} testID="character-select-stats">
                            {selected.stats.map((stat) => (
                                <KitSurface
                                    key={stat.key}
                                    wear={WEAR_TILE}
                                    piece={TILE}
                                    style={[styles.stat, WEAR_TILE ? styles.statKit : styles.statPlain]}
                                    testID={`character-select-stat-${stat.key}`}
                                >
                                    <Text style={[styles.statLabel, WEAR_TILE && styles.inkText]}>{stat.label}</Text>
                                    <Text style={[styles.statValue, WEAR_TILE && styles.inkText]}>{stat.value}</Text>
                                </KitSurface>
                            ))}
                        </View>
                        <Text style={styles.playstyle} testID="character-select-playstyle">{selected.playstyle}</Text>
                    </>
                ) : (
                    <View testID="character-select-empty">
                        <Text style={styles.name}>{COPY.lockedHeadline}</Text>
                        {vm.lockedLine !== null && <Text style={styles.playstyle}>{vm.lockedLine}</Text>}
                    </View>
                )}

                <KitPressable
                    wear={WEAR_CONFIRM}
                    plainOpacity
                    piece={CONFIRM}
                    style={[styles.confirm, WEAR_CONFIRM ? styles.confirmKit : styles.confirmPlain, !canConfirm && styles.confirmOff, !canConfirm && !WEAR_CONFIRM && styles.confirmOffPlain]}
                    onPress={onConfirm}
                    disabled={!canConfirm}
                    accessibilityRole="button"
                    accessibilityLabel={COPY.confirm}
                    accessibilityState={{ disabled: !canConfirm }}
                    testID="character-select-confirm"
                >
                    <Text style={[styles.confirmLabel, WEAR_CONFIRM && styles.inkText]}>{COPY.confirm}</Text>
                </KitPressable>

                <View style={styles.spacer} />

                <View style={styles.carousel} testID="character-select-carousel">
                    {vm.rows.map((row, r) => (
                        <View key={r} style={styles.carouselRow} testID={`character-select-row-${r}`}>
                            {row.map(renderSquare)}
                        </View>
                    ))}
                </View>
            </View>
        </ScreenBg>
    );
}

const useStyles = makeStyles((AXM) => ({
    root: { flex: 1, paddingHorizontal: 12, paddingBottom: 12 },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        paddingTop: 12,
        paddingBottom: 6,
    },
    headerText: { flex: 1 },
    title: { fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 27, color: AXM.sulfur, letterSpacing: TYPE_ROLES.title.letterSpacing, marginTop: 1 },
    backBtn: {
        width: 40,
        height: 40,
        borderWidth: 1,
        borderColor: AXM.ash,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: AXM.panelBg,
    },
    backLabel: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 19, color: AXM.bone },
    focal: { flexDirection: 'row', gap: 10, height: 220 },
    portraitFrame: {
        flex: 3,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    portraitFramePlain: { borderWidth: 1, borderColor: AXM.ash, backgroundColor: AXM.deepBg },
    // Clears the brass card's drawn corners at CARD_SCALE (about 19 high, 27 wide).
    portraitFrameKit: { paddingVertical: 22, paddingHorizontal: 28 },
    portraitImage: { width: '100%', height: '100%' },
    portraitLocked: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 85, color: AXM.ash },
    relicBox: {
        flex: 2,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    relicBoxPlain: { borderWidth: 1, borderColor: AXM.sulfur, backgroundColor: AXM.panelBg, padding: 8 },
    relicBoxKit: { paddingVertical: 22, paddingHorizontal: 28 },
    relicLabel: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, color: AXM.bone, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing},
    relicName: { fontFamily: TYPE_ROLES.smallTitle.fontFamily, fontSize: RELIC_NAME_SIZE, color: AXM.parchment, textAlign: 'center' },
    relicLocked: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 52, color: AXM.ash },
    name: { fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 24, color: AXM.parchment, marginTop: 10 },
    statsRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
    stat: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 10,
    },
    // Clears the vellum chip's drawn corners (about 9.5 wide).
    statKit: { paddingHorizontal: 10 },
    statPlain: { borderWidth: 1, borderColor: AXM.ash, backgroundColor: AXM.panelBg, paddingVertical: 6 },
    inkText: { color: VELLUM_INK },
    statLabel: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, color: AXM.bone, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing},
    statValue: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 22, color: AXM.parchment },
    playstyle: { fontFamily: TYPE_ROLES.narration.fontFamily, fontSize: 15, color: AXM.bone, marginTop: 8 },
    confirm: {
        marginTop: 12,
        height: 46,
        alignItems: 'center',
        justifyContent: 'center',
    },
    confirmPlain: { borderWidth: 1, borderColor: AXM.sulfur, backgroundColor: AXM.selectFill },
    // Clears the vellum button's drawn corners (about 16 high, 13 wide).
    confirmKit: { height: 54, paddingVertical: 16, paddingHorizontal: 16 },
    confirmOff: { opacity: 0.5 },
    confirmOffPlain: { borderColor: AXM.ash },
    confirmLabel: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 21, color: AXM.sulfur, letterSpacing: TYPE_ROLES.button.letterSpacing},
    spacer: { flex: 1, minHeight: 8 },
    carousel: { gap: 8 },
    carouselRow: { flexDirection: 'row', gap: 8 },
    square: {
        flex: 1,
        aspectRatio: 1,
        borderWidth: 1,
        borderColor: AXM.ash,
        backgroundColor: AXM.panelBg,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    squareSelected: { borderColor: AXM.sulfur, borderWidth: 2 },
    squareLocked: { backgroundColor: AXM.deepBg },
    squareImage: { width: '100%', height: '100%' },
    questionMark: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 33, color: AXM.ash },
}));
