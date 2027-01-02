/**
 * Post-combat attribution summary: a spared foe's mercy ending.
 *
 * It shows which cards dealt the enemy damage, naming the best card. Only
 * damage is attributed, so a GUARD card never has a row. Engine-built
 * (`buildCombatSummary`); this is pure presentation. Under it stands what
 * mercy gave and the card not taken (`SparedGiftPanel`). A lost fight ends on
 * `DefeatScreen`, a foe that falls on `VictoryScreen`.
 */

import React, { useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import type { CombatSummary } from '@mechanics';
import { AftermathLine, useAftermathReveal } from '@/components/combat/encounter/AftermathLine';
import { PINNED_CONTINUE_ROW, PINNED_CONTINUE_SCROLL, usePinnedFoot } from '@/components/combat/encounter/pinned-continue';
import { DEFEAT_CONTINUE_LABEL, summaryShillingsLabel, summaryShillingsValue } from '@/components/combat/encounter/combat-summary.copy';
import { SparedGiftPanel } from '@/components/combat/encounter/SparedGiftPanel';
import { useSparedBurn } from '@/components/combat/encounter/useSparedBurn';
import type { SpareGiftVM, SpareSummaryLine } from '@/state/presenters/spare-reward.engine';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { BrassButton } from '@/components/experience/BrassButton';
import { KitBackdrop } from '@/components/experience/KitBackdrop';
import { useLook } from '@/components/experience/looks';
import { useSlateEnding } from '@/components/combat/encounter/slate-ending';
import { SlatePanel, SlateYes } from '@/components/slate';
import { SpoilsButton } from '@/components/combat/encounter/SpoilsButton';
import { OUTCOME_INK, SPOILS_INK } from '@/components/combat/encounter/spoils-ink';
import { makeStyles, usePalette } from '@/theme/runtime';

/** "1 play", "12 plays". */
export function playsLabel(n: number): string {
    return `${n} ${n === 1 ? 'play' : 'plays'}`;
}

const OUTCOME_COLOR: Record<string, string> = {
    victory: HUE.boonGreen, mercy: HUE.tickPurple,
    defeat: HUE.defeatRed, retreat: HUE.retreatBone,
};

export interface CombatSummaryModalProps {
    summary: CombatSummary;
    shillings?: number;
    spareLines?: readonly SpareSummaryLine[];
    /** A spared foe's gift, in the panel over CONTINUE. */
    spareGift?: SpareGiftVM;
    /** A spared foe's one aftermath line. */
    mercyLine?: string;
    /** Draw the aftermath line fully shown and the card not taken already gone (the dev preview's shot). */
    settled?: boolean;
    onClose: () => void;
}

export function CombatSummaryModal({ summary, shillings = 0, spareLines, spareGift, mercyLine, settled, onClose }: CombatSummaryModalProps) {
    const styles = useStyles();
    const reveal = useAftermathReveal(settled);
    const lift = usePinnedFoot();
    const burn = useSparedBurn(spareGift !== undefined, settled);
    const skipBurn = burn.skip;
    // One touch anywhere ends both; it is watched, never claimed, so the button under it still gets its press.
    const sparedTap = useMemo(() => ({
        onStartShouldSetResponderCapture: () => {
            skipBurn();
            return reveal.tapProps.onStartShouldSetResponderCapture();
        },
    }), [skipBurn, reveal.tapProps]);
    const AXM = usePalette();
    // The panel (P-01) and CONTINUE (P-02) read their looks from the table, so
    // flipping a place to normal restores today's code path.
    const vellumPanel = useLook('P-01') === 'vellum';
    const vellumContinue = useLook('P-02') === 'vellum';
    const slate = useSlateEnding();
    // A spared foe stands on the ground in slate; anything else stands on stone.
    const ink = slate && (summary.outcome === 'mercy' ? slate.ground : slate.stone);
    const words = ink && { color: ink.words };
    const quiet = ink && { color: ink.quiet };
    const named = ink && { color: ink.title };
    const figure = ink?.words;
    // A spared foe wears the house look: the dark ground in place of the
    // vellum panel, and CONTINUE on the brass plate. A foe that falls ends on
    // the victory screen and a lost fight on the defeat screen; neither
    // reaches this panel.
    const house = summary.outcome === 'mercy';
    const v = vellumPanel && !house;
    const color = v ? (OUTCOME_INK[summary.outcome] ?? SPOILS_INK.body) : (OUTCOME_COLOR[summary.outcome] ?? AXM.parchment);
    const btnColor = vellumContinue ? (OUTCOME_INK[summary.outcome] ?? SPOILS_INK.body) : color;
    const content = (
        <>
            <Text style={[styles.headline, v && styles.vHeadline, { color }, named]}>{summary.headline}</Text>

            {summary.rows.length > 0 && <Text style={[styles.rowsHead, v && styles.vRowsHead, quiet]}>DAMAGE BY CARD</Text>}
            <View style={styles.rows}>
                {summary.rows.length === 0 && (
                    <>
                        <Text style={[styles.noRows, v && styles.vSoft, quiet]}>No status effects contributed.</Text>
                        <Text style={[styles.coach, v && styles.vCoach, quiet]}>POWER a status card with a die each turn — DoT wears the enemy down and control skips its turns. Basic strikes alone will not close it.</Text>
                    </>
                )}
                {summary.rows.slice(0, 6).map(row => (
                    <View key={row.cardId} style={[styles.row, v && styles.vRow, ink && { borderBottomColor: ink.line }]} testID={`combat-summary-row-${row.cardId}`}>
                        <Text style={[styles.rowName, v && styles.vBody, words]} numberOfLines={1}>{row.name}</Text>
                        <Text style={[styles.rowVal, v && styles.vRowVal, words]}>
                            {row.dotDamage > 0 ? `${row.dotDamage} dmg` : `${row.damageDealt} dmg`}
                            {(row.plays ?? 0) > 0 && <Text style={{ color: ink?.quiet ?? (v ? SPOILS_INK.soft : AXM.bone) }}> · {playsLabel(row.plays ?? 0)}</Text>}
                        </Text>
                    </View>
                ))}
            </View>

            <View style={styles.totals}>
                {summary.totalDotDamage > 0 && (
                    <Text style={[styles.total, v && styles.vTotal, quiet]} testID="combat-summary-dot-total">Total DoT damage: <Text style={{ color: figure ?? (v ? SPOILS_INK.body : AXM.parchment) }}>{summary.totalDotDamage}</Text></Text>
                )}
                <Text style={[styles.total, v && styles.vTotal, quiet]}>Direct damage: <Text style={{ color: figure ?? (v ? SPOILS_INK.body : AXM.parchment) }}>{summary.directDamage}</Text></Text>
                {shillings > 0 && (
                    <Text style={[styles.total, v && styles.vTotal, quiet]} testID="combat-summary-shillings">{summaryShillingsLabel} <Text style={{ color: figure ?? (v ? SPOILS_INK.accent : AXM.sulfur) }}>{summaryShillingsValue(shillings)}</Text></Text>
                )}
                {spareLines?.map(line => (
                    <Text key={line.key} style={[styles.total, v && styles.vTotal, quiet]} testID={`combat-summary-spare-${line.key}`}>{line.label} <Text style={{ color: figure ?? (v ? SPOILS_INK.accent : AXM.sulfur) }}>{line.value}</Text></Text>
                ))}
            </View>

            {mercyLine && (
                <AftermathLine text={mercyLine} reveal={reveal} testID="combat-summary-mercy-line" style={[styles.mercyLine, v && { color: SPOILS_INK.body }, words]} />
            )}

            {summary.bestCard.length > 0 && (
                <Text style={[styles.best, { color }, named]} testID="combat-summary-best">★ Best card: {summary.bestCard}</Text>
            )}
        </>
    );
    // A spared foe: the content scrolls; the gift's panel and CONTINUE stay pinned under it, CONTINUE where the
    // victory screen's is.
    if (house) {
        return (
            <View style={[styles.backdrop, styles.houseBackdrop, slate && { backgroundColor: slate.page }]} testID="combat-summary" {...sparedTap}>
                <ScrollView style={styles.houseScroll} contentContainerStyle={styles.houseScrollContent} testID="combat-summary-scroll">
                    <View style={styles.housePanel}>{content}</View>
                </ScrollView>
                {spareGift && <SparedGiftPanel gift={spareGift} burn={burn} />}
                <View style={[styles.pinnedRow, lift]} testID="combat-summary-continue-row">
                    {slate ? (
                        <SlateYes label={DEFEAT_CONTINUE_LABEL} onPress={onClose} testID="combat-summary-close" accessibilityLabel="Continue" style={styles.houseBtn} />
                    ) : (
                        <BrassButton label={DEFEAT_CONTINUE_LABEL} align="center" onPress={onClose} testID="combat-summary-close" accessibilityLabel="Continue" style={styles.houseBtn} />
                    )}
                </View>
            </View>
        );
    }
    if (slate) {
        return (
            <View style={styles.backdrop} testID="combat-summary" {...reveal.tapProps}>
                <SlatePanel style={styles.stonePanel} testID="combat-summary-stone">
                    {content}
                    <SlateYes label="CONTINUE" onPress={onClose} testID="combat-summary-close" accessibilityLabel="Continue" />
                </SlatePanel>
            </View>
        );
    }
    return (
        <View style={styles.backdrop} testID="combat-summary" {...reveal.tapProps}>
            <View style={v ? styles.vPanel : [styles.panel, { borderColor: color }]}>
                {v && <KitBackdrop piece="modal-panel-vellum" />}
                {content}
                {vellumContinue ? (
                    <SpoilsButton onPress={onClose} testID="combat-summary-close" accessibilityRole="button" accessibilityLabel="Continue" style={styles.vBtn}>
                        <Text style={[styles.btnText, { color: btnColor }]}>CONTINUE</Text>
                    </SpoilsButton>
                ) : (
                    <Pressable onPress={onClose} testID="combat-summary-close" accessibilityRole="button" accessibilityLabel="Continue" style={[styles.btn, { borderColor: color }]}>
                        <Text style={[styles.btnText, { color }]}>CONTINUE</Text>
                    </Pressable>
                )}
            </View>
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    backdrop: { ...({ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as const), backgroundColor: 'rgba(0,0,0,0.82)', alignItems: 'center', justifyContent: 'center', padding: 20, zIndex: 50 },
    panel: { width: '100%', maxWidth: 420, borderWidth: 2, backgroundColor: AXM.panelBg, padding: 16 },
    stonePanel: { width: '100%', maxWidth: 420, paddingHorizontal: 30, paddingTop: 26, paddingBottom: 32 },
    headline: { fontFamily: TYPE_ROLES.sectionHead.fontFamily, fontSize: 24, textAlign: 'center', marginBottom: 12 },
    rowsHead: { fontFamily: TYPE_ROLES.smallTitle.fontFamily, fontSize: 13, color: AXM.bone, marginBottom: 4 },
    rows: { gap: 5, marginBottom: 10 },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', borderBottomWidth: 1, borderBottomColor: AXM.ash, paddingBottom: 3 },
    rowName: { flex: 1, fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 16, color: AXM.parchment },
    rowVal: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, color: AXM.sulfur },
    noRows: { fontFamily: TYPE_ROLES.narration.fontFamily, fontStyle: 'italic', fontSize: 15, color: AXM.bone, textAlign: 'center' },
    coach: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 13, color: HUE.payoffGold, textAlign: 'center', lineHeight: 18, marginTop: 6, paddingHorizontal: 4, letterSpacing: 0.2 },
    totals: { gap: 2, marginBottom: 8 },
    total: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, color: AXM.bone },
    mercyLine: { marginBottom: 10 },
    best: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 15, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, textAlign: 'center', marginBottom: 12 },
    btn: { borderWidth: 2, paddingVertical: 9, alignItems: 'center' },
    btnText: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 19, letterSpacing: TYPE_ROLES.button.letterSpacing},

    // The house look: the screen's dark ground, no panel, the brass plate.
    houseBackdrop: { backgroundColor: AXM.deepBg, padding: 0, alignItems: 'stretch', justifyContent: 'flex-start' },
    houseScroll: PINNED_CONTINUE_SCROLL,
    houseScrollContent: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
    housePanel: { width: '100%', maxWidth: 420, padding: 16 },
    pinnedRow: PINNED_CONTINUE_ROW,
    houseBtn: { alignSelf: 'stretch', width: '100%', maxWidth: 420 },

    // Vellum & Ink. The panel art is 741x437 drawn at 0.3: 42pt of side
    // ornament, 26pt of top and bottom. Body faces are today's size or larger.
    vPanel: { width: '100%', maxWidth: 420, paddingHorizontal: 40, paddingVertical: 34 },
    vHeadline: { fontSize: 26, marginBottom: 12 },
    vRowsHead: { fontSize: 14, color: SPOILS_INK.soft },
    vRow: { borderBottomColor: HUE.vellumShadow },
    vBody: { color: SPOILS_INK.body },
    vSoft: { color: SPOILS_INK.soft, fontSize: 16 },
    vRowVal: { fontSize: 15, color: SPOILS_INK.accent },
    vCoach: { fontSize: 14, lineHeight: 19, color: SPOILS_INK.accent },
    vTotal: { fontSize: 15, color: SPOILS_INK.soft },
    vBtn: { flex: 0, alignSelf: 'stretch', marginTop: 4 },
}));
