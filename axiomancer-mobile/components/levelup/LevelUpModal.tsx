/**
 * LevelUpModal: "the ledger opens".
 *
 * A sheet over the whole page, not dismissed by a tap outside. Three arched
 * panels (HEART, BODY, MIND) with a plus and a minus each stand between
 * POINTS REMAINING and the VITAE the spend buys; COMMIT and "keep
 * deliberating" sit in a fixed foot from the moment it opens, so they never
 * move and never fall off the screen. The sheet does not scroll: on a short
 * screen the quote goes first, then the summary line, then the arches shorten
 * (`levelUpSheetLayout`). Cancelling mid-allocation asks before the marks fade.
 *
 * Mounted beside the Character page (not inside its scroll view) when the
 * Ascend bar is tapped. Given the page's three small arches (`growFrom`), its
 * panels grow out of them in about half a second while the rest of the sheet
 * fades in; with reduced motion it just opens. State (`spent: { heart, body, mind }`) lives
 * locally until COMMIT, then the parent fires the engine's
 * `actions.allocateStatPoint(stat)` once per point.
 */

import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useSetting } from '@/state/settings';
import { Pressable, Text, View, useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { previewStatAllocation } from '@mechanics';

import { useSlateEnding } from '@/components/combat/encounter/slate-ending';
import { FitText } from '@/components/FitText';
import { GrowingPanel, type PanelRect } from '@/components/levelup/GrowingPanel';
import { StatArch, type LevelStance } from '@/components/levelup/StatArch';
import { ARCH_GAP, SHEET_ROWS, SHEET_SIDE_PAD, levelUpSheetLayout, textRows, triptychRects } from '@/components/levelup/levelUpLayout';
import { pickFlavor } from '@/components/levelup/levelUpFlavor';
import { SlateNo, SlatePanel, SlatePiece, SlateYes } from '@/components/slate';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';
import { STANCES } from '@/state/presenters/stances';

/** The name's size, and the least it steps down to before it fits one line. */
const TITLE_SIZE = 34;
const TITLE_FLOOR = 16;
/** Outside a safe-area provider (a test, a preview) the sheet pads by nothing. */
const NO_INSETS = { top: 0, bottom: 0, left: 0, right: 0 };
/** How long the small arches take to grow into the panels. */
export const GROW_MS = 500;

export interface LevelUpModalProps {
    characterName: string;
    fromLevel: number;
    toLevel: number;
    totalPoints: number;
    /** e.g. "3 levels gained · 3 points banked" (the character presenter's `levelUpSummary`). */
    summary?: string;
    /** Base-stat values BEFORE the allocation session. */
    current: { heart: number; body: number; mind: number };
    /** The page's size, so the sheet's first frame is already the right one. */
    room?: { width: number; height: number };
    /** The page's three small arches (HEART, BODY, MIND) as they stand on it. */
    growFrom?: readonly PanelRect[];
    /**
     * Called once on COMMIT with every point placed; the parent dispatches the
     * engine action. The modal manages local `spent` state until then.
     */
    onCommit: (spent: { heart: number; body: number; mind: number }) => void;
    /** Called when the player taps "keep deliberating" without spending. */
    onCancel: () => void;
}


export function LevelUpModal({
    characterName,
    fromLevel,
    toLevel,
    totalPoints,
    summary,
    current,
    room: page,
    growFrom,
    onCommit,
    onCancel,
}: LevelUpModalProps) {
    const [spent, setSpent] = useState<{ heart: number; body: number; mind: number }>({
        heart: 0,
        body: 0,
        mind: 0,
    });
    const [showDiscard, setShowDiscard] = useState<boolean>(false);

    const sumSpent = spent.heart + spent.body + spent.mind;
    const remaining = totalPoints - sumSpent;
    const fullyAllocated = remaining === 0;

    const onInc = useCallback(
        (stance: LevelStance) => {
            if (remaining <= 0) return;
            setSpent((prev) => ({ ...prev, [stance]: prev[stance] + 1 }));
        },
        [remaining],
    );
    const onDec = useCallback((stance: LevelStance) => {
        setSpent((prev) =>
            prev[stance] > 0 ? { ...prev, [stance]: prev[stance] - 1 } : prev,
        );
    }, []);
    const onReset = useCallback(() => setSpent({ heart: 0, body: 0, mind: 0 }), []);

    const handleCancel = useCallback(() => {
        if (sumSpent > 0) {
            setShowDiscard(true);
            return;
        }
        onCancel();
    }, [sumSpent, onCancel]);

    const handleDiscardConfirm = useCallback(() => {
        // Step back: discard local pending allocations and dismiss the sheet.
        setSpent({ heart: 0, body: 0, mind: 0 });
        setShowDiscard(false);
        onCancel();
    }, [onCancel]);

    const handleDiscardCancel = useCallback(() => setShowDiscard(false), []);

    const handleCommit = useCallback(() => {
        if (!fullyAllocated) return;
        onCommit(spent);
    }, [fullyAllocated, onCommit, spent]);

    const flavor = useMemo(() => pickFlavor(toLevel), [toLevel]);
    const discardLine = `you have spent ${sumSpent} of ${totalPoints} points but not sealed the page. step back, and the marks fade.`;
    // The engine's own VITAE formula previews what the spend buys
    // (body is worth 12 VITAE a point, mind and heart 6), never restated here.
    // Shown as the GAIN: relic bonuses sit on top of the formula, so the gain
    // is exact where an absolute total would not be.
    const vitaeGain = previewStatAllocation(current, toLevel, spent).maxHealth
        - previewStatAllocation(current, toLevel, { heart: 0, body: 0, mind: 0 }).maxHealth;

    // The sheet's own size decides the layout: the window until it is laid
    // out, then what it measured (the page under the header, above the dock).
    const window = useWindowDimensions();
    const [size, setSize] = useState<{ width: number; height: number } | null>(page ?? null);
    const onLayout = useCallback((e: LayoutChangeEvent) => {
        const { width, height } = e.nativeEvent.layout;
        setSize((prev) => (prev && prev.width === width && prev.height === height ? prev : { width, height }));
    }, []);
    const insets = useContext(SafeAreaInsetsContext) ?? NO_INSETS;
    const textScale = useSetting('textScale');
    const room = {
        textScale,
        width: size?.width ?? window.width,
        height: size?.height ?? window.height,
        insetTop: insets.top,
        hasSummary: Boolean(summary),
    };
    const layout = levelUpSheetLayout(room);
    const rows = textRows(textScale);
    const panels = triptychRects(room, layout);

    // The growing move: once, when the sheet opens.
    const reducedMotion = useReducedMotion();
    const [growing, setGrowing] = useState(Boolean(growFrom) && !reducedMotion);
    const progress = useSharedValue(growing ? 0 : 1);
    useEffect(() => {
        if (!growing) return undefined;
        progress.value = withTiming(1, { duration: GROW_MS, easing: Easing.out(Easing.cubic) });
        const done = setTimeout(() => {
            progress.value = 1;
            setGrowing(false);
        }, GROW_MS + 60);
        return () => clearTimeout(done);
    }, [growing, progress]);
    const fade = useAnimatedStyle(() => ({ opacity: progress.value }));

    const styles = useStyles();
    // In slate the sheet keeps every row and its height: only the inks change,
    // and the boxes become stone.
    const slate = useSlateEnding();
    const words = slate && { color: slate.ground.words };
    const quiet = slate && { color: slate.ground.quiet };
    const onStone = slate && { color: slate.stone.words };
    // Each edge by its own name: the sheet's styles set these, and they beat `borderColor`.
    const rule = slate && { borderTopColor: slate.ground.line, borderBottomColor: slate.ground.line };

    return (
        <View
            style={[styles.root, { paddingTop: insets.top }]}
            onLayout={onLayout}
            testID="levelup-modal"
        >
            <Animated.View style={[styles.ground, slate && { backgroundColor: slate.page }, fade]} pointerEvents="none" testID="levelup-modal-ground" />
            {/* Top binder */}
            <Animated.View style={[styles.topBinder, rule, fade]} testID="levelup-modal-binder">
                <Text style={[styles.binderGlyphs, quiet]}>{'✠ ✠ ✠ ✠ ✠ ✠ ✠ ✠ ✠ ✠'}</Text>
            </Animated.View>

            {/* The panels grow from below the body's edge, so it clips only once they stand. */}
            <View style={[styles.body, growing && styles.bodyGrowing]} testID="levelup-modal-body">
                <Animated.View style={fade}>
                    {layout.showEyebrow ? <Text style={[styles.eyebrow, words]} testID="levelup-modal-eyebrow">✠ THE LEDGER OPENS</Text> : null}

                    {/* Level transition */}
                    <View style={styles.levelRow} testID="levelup-modal-level-row">
                        <Text style={[styles.levelFromLabel, quiet]}>
                            level {fromLevel}
                        </Text>
                        <View style={[styles.levelHairline, slate && { backgroundColor: slate.ground.line }]} />
                        <Text style={[styles.levelToLabel, words]}>
                            level {toLevel}
                        </Text>
                    </View>

                    {summary && layout.showSummary ? (
                        <Text style={[styles.summary, quiet]} numberOfLines={1} testID="levelup-modal-summary">
                            {summary}
                        </Text>
                    ) : null}

                    {/* Title */}
                    <View style={styles.titleRow} testID="levelup-modal-title-row">
                        <FitText
                            text={characterName.toUpperCase()}
                            style={slate ? [styles.title, styles.titleStone, { color: slate.ground.title }] : styles.title}
                            nominal={TITLE_SIZE}
                            floor={TITLE_FLOOR}
                            letterSpacing={TYPE_ROLES.title.letterSpacing}
                            numberOfLines={1}
                            testID="levelup-modal-title"
                        />
                    </View>

                    {/* Chronicle flavor */}
                    {layout.showQuote && (
                        <Text style={[styles.flavor, { height: rows.quote }, words]} numberOfLines={2} testID="levelup-modal-quote">
                            “{flavor}”
                        </Text>
                    )}

                    {/* Points-remaining strip */}
                    <View
                        style={[
                            styles.pointsStrip,
                            fullyAllocated && styles.pointsStripLit,
                            slate && styles.pointsStripStone,
                        ]}
                        testID="levelup-modal-points-strip"
                    >
                        {slate && <SlatePiece piece="k2-tag" testID="levelup-modal-points-stone" />}
                        <Text style={[styles.pointsLabel, onStone]}>POINTS REMAINING</Text>
                        <Text
                            style={[
                                styles.pointsValue,
                                fullyAllocated && styles.pointsValueLit,
                                slate && [styles.titleStone, { color: slate.stone.title }],
                            ]}
                        >
                            {remaining} / {totalPoints}
                        </Text>
                    </View>
                </Animated.View>

                {/* The triptych */}
                <View style={styles.triptych} testID="levelup-modal-triptych">
                    {STANCES.map((stance, i) => (
                        <GrowingPanel key={stance} from={growFrom?.[i]} to={panels[i]} progress={progress}>
                            <StatArch
                                stance={stance}
                                current={current[stance]}
                                spent={spent[stance]}
                                width={layout.archWidth}
                                height={layout.archHeight}
                                showGlyph={layout.showGlyph}
                                controls={{
                                    canInc: remaining > 0,
                                    canDec: spent[stance] > 0,
                                    onInc: () => onInc(stance),
                                    onDec: () => onDec(stance),
                                }}
                                testID={`levelup-modal-row-${stance}`}
                            />
                        </GrowingPanel>
                    ))}
                </View>

                <Animated.View style={fade}>
                    {/* The VITAE this allocation buys */}
                    <View style={[styles.vitaeRow, { height: rows.vitae }]} testID="levelup-modal-vitae">
                        <Text style={[styles.pointsLabel, words]}>MAX VITAE</Text>
                        <Text style={[styles.vitaeValue, words]}>+{vitaeGain}</Text>
                    </View>

                    {/* Reset link */}
                    <View style={[styles.resetRow, { height: rows.reset }]} testID="levelup-modal-reset-row">
                        <Pressable
                            onPress={sumSpent > 0 ? onReset : undefined}
                            accessibilityRole="button"
                            accessibilityLabel="Reset allocation"
                            accessibilityState={{ disabled: sumSpent === 0 }}
                            testID="levelup-modal-reset"
                            style={styles.resetBtn}
                        >
                            <Text
                                style={[
                                    styles.resetLabel,
                                    sumSpent === 0 && styles.resetLabelDisabled,
                                    slate && (sumSpent === 0 ? { color: slate.ground.quiet, opacity: 1 } : [words, styles.underline]),
                                ]}
                            >
                                ↺ reset
                            </Text>
                        </Pressable>
                    </View>
                </Animated.View>
            </View>

            {/* The foot: there from the start, the same place whatever is spent. */}
            <Animated.View style={[styles.foot, slate && { backgroundColor: slate.page }, rule, fade]} testID="levelup-modal-foot">
                {slate ? (
                    <View style={styles.actions} testID="levelup-modal-actions">
                        <SlateYes
                            label="✠ COMMIT"
                            accessibilityLabel="Commit allocation"
                            disabled={!fullyAllocated}
                            onPress={handleCommit}
                            style={styles.commitStone}
                            testID="levelup-modal-commit"
                        />
                        <SlateNo
                            label="keep deliberating"
                            accessibilityLabel="Keep deliberating"
                            onPress={handleCancel}
                            // Two lines of it must stand inside the foot's row at every text size.
                            size={Math.min(18, Math.floor(195 / textScale) / 10)}
                            style={styles.deliberateStone}
                            testID="levelup-modal-deliberate"
                        />
                    </View>
                ) : (
                    <View style={styles.actions} testID="levelup-modal-actions">
                        <Pressable
                            onPress={fullyAllocated ? handleCommit : undefined}
                            accessibilityRole="button"
                            accessibilityLabel="Commit allocation"
                            accessibilityState={{ disabled: !fullyAllocated }}
                            testID="levelup-modal-commit"
                            style={[
                                styles.commitBtn,
                                fullyAllocated ? styles.commitBtnLive : styles.commitBtnGhost,
                            ]}
                        >
                            <Text
                                style={[
                                    styles.commitLabel,
                                    fullyAllocated
                                        ? styles.commitLabelLive
                                        : styles.commitLabelGhost,
                                ]}
                            >
                                ✠ COMMIT
                            </Text>
                            {fullyAllocated && <View style={styles.commitUnderline} />}
                        </Pressable>
                        <Pressable
                            onPress={handleCancel}
                            accessibilityRole="button"
                            accessibilityLabel="Keep deliberating"
                            testID="levelup-modal-deliberate"
                            style={styles.deliberateBtn}
                        >
                            <Text style={styles.deliberateLabel}>keep deliberating</Text>
                        </Pressable>
                    </View>
                )}

                <Text style={[styles.consolation, quiet]} testID="levelup-modal-consolation">
                    the chronicle records each change.
                </Text>
            </Animated.View>

            {showDiscard && (
                <View style={styles.discardOverlay} testID="levelup-modal-discard">
                    {slate ? (
                        <SlatePanel style={styles.discardStone} testID="levelup-modal-discard-stone">
                            <Text style={[styles.discardEyebrow, { color: slate.stone.title }]}>✠ the ink is still wet</Text>
                            <Text style={[styles.discardBody, onStone]}>{discardLine}</Text>
                            <SlateNo label="✠ STEP BACK" accessibilityLabel="Step back" onPress={handleDiscardConfirm} testID="levelup-modal-discard-confirm" />
                            <SlateYes label="stay on the page" accessibilityLabel="Stay on the page" onPress={handleDiscardCancel} testID="levelup-modal-discard-cancel" />
                        </SlatePanel>
                    ) : (
                    <View style={styles.discardInset}>
                        <Text style={styles.discardEyebrow}>✠ the ink is still wet</Text>
                        <Text style={styles.discardBody}>{discardLine}</Text>
                        <Pressable
                            onPress={handleDiscardConfirm}
                            accessibilityRole="button"
                            accessibilityLabel="Step back"
                            testID="levelup-modal-discard-confirm"
                            style={styles.discardConfirm}
                        >
                            <Text style={styles.discardConfirmLabel}>✠ STEP BACK</Text>
                        </Pressable>
                        <Pressable
                            onPress={handleDiscardCancel}
                            accessibilityRole="button"
                            accessibilityLabel="Stay on the page"
                            testID="levelup-modal-discard-cancel"
                            style={styles.discardStay}
                        >
                            <Text style={styles.discardStayLabel}>stay on the page</Text>
                        </Pressable>
                    </View>
                    )}
                </View>
            )}
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    root: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 50,
    },
    ground: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: AXM.deepBg },
    topBinder: {
        minHeight: SHEET_ROWS.binder,
        borderBottomWidth: 1,
        borderBottomColor: AXM.ash,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 8,
    },
    binderGlyphs: {
        fontFamily: TYPE_ROLES.chip.fontFamily,
        fontSize: 13,
        lineHeight: SHEET_ROWS.binder,
        color: AXM.sulfur,
    },
    // Fixed rows over the triptych; clipped rather than pushed past the foot.
    body: {
        flex: 1,
        overflow: 'hidden',
        paddingHorizontal: SHEET_SIDE_PAD,
        paddingTop: SHEET_ROWS.padTop,
    },
    bodyGrowing: { overflow: 'visible' },
    eyebrow: {
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: 13,
        lineHeight: SHEET_ROWS.eyebrow,
        minHeight: SHEET_ROWS.eyebrow,
        color: AXM.sulfur,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        textAlign: 'center',
    },
    levelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        minHeight: SHEET_ROWS.levelRow,
    },
    levelFromLabel: {
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: 13,
        lineHeight: SHEET_ROWS.levelRow,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: AXM.bone,
    },
    summary: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 13,
        lineHeight: SHEET_ROWS.summary,
        minHeight: SHEET_ROWS.summary,
        color: AXM.bone,
        textAlign: 'center',
    },
    levelHairline: {
        width: 32,
        height: 1,
        backgroundColor: AXM.sulfur,
    },
    levelToLabel: {
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: 13,
        lineHeight: SHEET_ROWS.levelRow,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: AXM.parchment,
    },
    titleRow: {
        height: SHEET_ROWS.title,
        justifyContent: 'flex-end',
        alignItems: 'stretch',
    },
    title: {
        fontFamily: TYPE_ROLES.title.fontFamily,
        fontSize: TITLE_SIZE,
        lineHeight: 30,
        letterSpacing: TYPE_ROLES.title.letterSpacing,
        color: AXM.parchment,
        textAlign: 'center',
        textShadowColor: AXM.bloodMed,
        textShadowOffset: { width: 1.5, height: 1.5 },
        textShadowRadius: 0,
    },
    // No blood shadow under a slate title.
    // A clear one, offset: with no offset the web writes no shadow at all and the red one stays.
    titleStone: { textShadowColor: 'transparent', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 0 },
    flavor: {
        fontFamily: TYPE_ROLES.narration.fontFamily,
        fontSize: 15,
        lineHeight: 21,
        paddingTop: 4,
        color: AXM.parchment,
        textAlign: 'center',
        paddingHorizontal: 6,
    },
    pointsStrip: {
        marginTop: 8,
        height: SHEET_ROWS.points - 8,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: AXM.ash,
        backgroundColor: AXM.panelBg,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    pointsStripLit: {
        borderWidth: 2,
        borderColor: AXM.sulfur,
    },
    pointsLabel: {
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: 13,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: AXM.sulfur,
    },
    pointsValue: {
        fontFamily: TYPE_ROLES.count.fontFamily,
        fontSize: 18,
        color: AXM.sulfur,
    },
    pointsValueLit: {
        textShadowColor: AXM.sulfurMed,
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 6,
    },
    triptych: {
        marginTop: SHEET_ROWS.panelsGap,
        flexDirection: 'row',
        justifyContent: 'center',
        gap: ARCH_GAP,
    },
    vitaeRow: {
        paddingHorizontal: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    vitaeValue: {
        fontFamily: TYPE_ROLES.count.fontFamily,
        fontSize: 15,
        color: AXM.sulfur,
    },
    resetRow: { alignItems: 'flex-end', justifyContent: 'center' },
    resetBtn: { paddingHorizontal: 12, paddingVertical: 4 },
    resetLabel: {
        fontFamily: TYPE_ROLES.button.fontFamily,
        fontSize: 14,
        color: AXM.bone,
    },
    resetLabelDisabled: { opacity: 0.3 },
    foot: {
        paddingHorizontal: SHEET_SIDE_PAD,
        paddingTop: SHEET_ROWS.footPadTop,
        paddingBottom: SHEET_ROWS.footPadBottom,
        borderTopWidth: 1,
        borderTopColor: AXM.ash,
        backgroundColor: AXM.deepBg,
    },
    actions: {
        height: SHEET_ROWS.footButton,
        flexDirection: 'row',
        gap: 8,
        alignItems: 'center',
    },
    commitBtn: {
        flex: 1.4,
        height: SHEET_ROWS.footButton,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: AXM.silhouette,
        position: 'relative',
    },
    commitBtnGhost: {
        borderWidth: 1,
        borderColor: AXM.ash,
    },
    commitBtnLive: {
        borderWidth: 2,
        borderColor: AXM.parchment,
    },
    commitLabel: {
        fontFamily: TYPE_ROLES.button.fontFamily,
        fontSize: 19,
        letterSpacing: TYPE_ROLES.button.letterSpacing,
    },
    commitLabelGhost: { color: AXM.bone },
    commitLabelLive: { color: AXM.parchment },
    commitUnderline: {
        position: 'absolute',
        bottom: 4,
        left: 14,
        right: 14,
        height: 1,
        backgroundColor: AXM.sulfur,
    },
    deliberateBtn: {
        flex: 1,
        height: SHEET_ROWS.footButton,
        alignItems: 'center',
        justifyContent: 'center',
    },
    deliberateLabel: {
        fontFamily: TYPE_ROLES.button.fontFamily,
        fontSize: 16,
        color: AXM.bone,
    },
    consolation: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 13,
        lineHeight: SHEET_ROWS.consolation,
        minHeight: SHEET_ROWS.consolation,
        color: AXM.bone,
        textAlign: 'center',
    },
    discardOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: AXM.overlay, // Using existing overlay token
    },
    // The stone parts keep the rows' own heights, which the layout counts.
    pointsStripStone: { position: 'relative', borderWidth: 0, backgroundColor: 'transparent', paddingHorizontal: 18 },
    underline: { textDecorationLine: 'underline' },
    commitStone: { flex: 1.4, height: SHEET_ROWS.footButton, minHeight: SHEET_ROWS.footButton, paddingVertical: 0 },
    deliberateStone: { flex: 1, height: SHEET_ROWS.footButton, minHeight: SHEET_ROWS.footButton, paddingHorizontal: 0, paddingVertical: 0 },
    discardStone: { marginHorizontal: 24, paddingHorizontal: 28, paddingTop: 24, paddingBottom: 30, gap: 8 },
    discardInset: {
        backgroundColor: AXM.panelBg,
        borderWidth: 1,
        borderColor: AXM.sulfur,
        marginHorizontal: 24,
        padding: 16,
        gap: 8,
    },
    discardEyebrow: {
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: 13,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: AXM.blood,
    },
    discardBody: {
        fontFamily: TYPE_ROLES.narration.fontFamily,
        fontSize: 15,
        lineHeight: 21,
        color: AXM.parchment,
        marginTop: 4,
    },
    discardConfirm: {
        marginTop: 8,
        paddingVertical: 10,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: AXM.silhouette,
        borderWidth: 2,
        borderColor: AXM.parchment,
    },
    discardConfirmLabel: {
        fontFamily: TYPE_ROLES.button.fontFamily,
        fontSize: 17,
        color: AXM.parchment,
        letterSpacing: TYPE_ROLES.button.letterSpacing,
    },
    discardStay: {
        marginTop: 4,
        paddingVertical: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    discardStayLabel: {
        fontFamily: TYPE_ROLES.button.fontFamily,
        fontSize: 14,
        color: AXM.bone,
    },
}));

