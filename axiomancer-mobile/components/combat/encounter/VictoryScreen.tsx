/**
 * The victory screen (phase FE1b, S-07c): a won fight ends here, over the board.
 *
 * Top to bottom, on the screen's dark ground: the top band (the chapter's name
 * at the left, the purse at the right, over the node's arena plate fading into
 * the ground, the fallen foe standing in it upright and greyed: its own art,
 * desaturated and dimmed, never rotated or animated away), the engine's
 * headline in the title face and gold, the paid line, the foe's one aftermath
 * line (fading in; a tap anywhere shows it at once), the level panel
 * (`VictoryLevelPanel`) and the card offer (`CombatRewardsOverlay` on the
 * ground, its buttons on the brass plate pinned to the screen's bottom). A win
 * with no offer (an elite's relic took its place) shows CONTINUE on the brass
 * plate in the same place, where the defeat screen's sits.
 *
 * Pure presentation: what the fight paid is FE1a's `FightPaid`, read through
 * `selectFightEndVM`; the words live in `fight-end.copy.ts`. Taking or refusing
 * the card, the upgrade and CONTINUE are the caller's (they close the fight).
 */

import React, { useMemo } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { AftermathLine, useAftermathReveal, type AftermathReveal } from '@/components/combat/encounter/AftermathLine';
import { PINNED_CONTINUE_ROW, PINNED_CONTINUE_SCROLL, usePinnedFoot } from '@/components/combat/encounter/pinned-continue';
import { CombatRewardsOverlay } from '@/components/combat/encounter/CombatRewardsOverlay';
import { useSlateEnding } from '@/components/combat/encounter/slate-ending';
import { VictoryLevelPanel } from '@/components/combat/encounter/VictoryLevelPanel';
import { BrassButton } from '@/components/experience/BrassButton';
import { SlateLight, SlateYes } from '@/components/slate';
import { Image } from '@/lib/platform/image';
import type { CardUpgradeRowVM } from '@/state/presenters/card-upgrade.engine';
import type { CombatCardVM } from '@/state/presenters/combat-encounter.engine';
import { FIGHT_END_CONTINUE_LABEL, fightEndFoeA11yLabel, fightEndPurseLine } from '@/state/presenters/fight-end.copy';
import { selectFightEndVM, type FightPaid } from '@/state/presenters/fight-end.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';

/** iOS draws no grayscale filter: there the dimmed art takes a grey wash instead. */
const HAS_IMAGE_FILTER = Platform.OS !== 'ios';

export interface VictoryScreenProps {
    /** The engine's headline ("Victory — the enemy falls"). */
    headline: string;
    /** What the settle paid (FE1a). */
    paid: FightPaid;
    /** The chapter's name for the top band ('' for none). */
    chapter: string;
    /** The player's shillings now. */
    purse: number;
    /** The node's arena plate, or null for the plain dark ground. */
    arena: number | null;
    /** The fallen foe's own art. */
    foeArt: number;
    foeName: string;
    /** The foe's one aftermath line (`victoryLineFor`), when it has one. */
    line?: string;
    /** The card offer; empty shows CONTINUE in its place. */
    offers: CombatCardVM[];
    /** The deck before the offer (`buildCombatDeck`), which its seals count. */
    deck: readonly string[];
    onPick: (cardId: string | null) => void;
    upgradeRows?: readonly CardUpgradeRowVM[] | null;
    onUpgrade?: (cardId: string) => void;
    /** The Gambler's Boots, when they can act on this offer. */
    onRethrow?: () => void;
    /** The offer's lane set line. */
    laneLine?: string | null;
    /** CONTINUE, when there is no offer. */
    onContinue: () => void;
    /** Draw the level panel at its settled end (the dev preview's shot). */
    settled?: boolean;
}

/** The top of the screen: the band, the headline, the paid line, the aftermath line and the level panel. */
function VictoryHeader({ headline, paid, chapter, purse, arena, foeArt, foeName, line, settled, reveal }: Pick<
    VictoryScreenProps, 'headline' | 'paid' | 'chapter' | 'purse' | 'arena' | 'foeArt' | 'foeName' | 'line' | 'settled'
> & { reveal: AftermathReveal }) {
    const styles = useStyles();
    const AXM = usePalette();
    const vm = useMemo(() => selectFightEndVM(paid), [paid]);
    const slate = useSlateEnding();
    const page = slate?.page ?? AXM.deepBg;
    const plate = arena != null && (
        <Image accessible={false} importantForAccessibility="no" source={arena} style={slate ? StyleSheet.absoluteFill : styles.arena} contentFit="cover" testID="combat-victory-arena" />
    );
    return (
        <View style={styles.header} testID="combat-victory">
            <View style={styles.band} testID="combat-victory-band">
                {slate && arena != null ? (
                    // The light colours the plate alone, at full strength in its own box; the ground then lies over it.
                    <View style={StyleSheet.absoluteFill} pointerEvents="none">
                        {plate}
                        <SlateLight screen="reward" testID="combat-victory-light" />
                        <View style={[StyleSheet.absoluteFill, styles.arenaDim, { backgroundColor: page }]} />
                    </View>
                ) : plate}
                {/* The plate fades into the ground at its foot. */}
                <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" pointerEvents="none">
                    <Defs>
                        <LinearGradient id="axmVictoryBand" x1="0" y1="0" x2="0" y2="1">
                            <Stop offset={0} stopColor={page} stopOpacity={0.35} />
                            <Stop offset={0.6} stopColor={page} stopOpacity={0.2} />
                            <Stop offset={1} stopColor={page} stopOpacity={1} />
                        </LinearGradient>
                    </Defs>
                    <Rect x={0} y={0} width={100} height={100} fill="url(#axmVictoryBand)" />
                </Svg>
                {/* The fallen foe: upright, greyed, still. */}
                <View
                    style={[styles.foe, HAS_IMAGE_FILTER ? styles.foeFiltered : styles.foeDimmed]}
                    testID="combat-victory-foe"
                    accessible
                    accessibilityRole="image"
                    accessibilityLabel={fightEndFoeA11yLabel(foeName)}
                >
                    <Image accessible={false} importantForAccessibility="no" accessibilityElementsHidden source={foeArt} style={styles.foeArt} contentFit="contain" />
                    {!HAS_IMAGE_FILTER && <View style={styles.foeWash} pointerEvents="none" />}
                </View>
                <View style={styles.bandRow}>
                    <Text style={[styles.chapter, slate && { color: slate.ground.words }]} numberOfLines={1} testID="combat-victory-chapter">{chapter}</Text>
                    <Text style={[styles.purse, slate && { color: slate.ground.words }]} numberOfLines={1} testID="combat-victory-purse">{fightEndPurseLine(purse)}</Text>
                </View>
            </View>
            <View style={styles.words}>
                <Text style={[styles.headline, slate && { color: slate.ground.title }]} accessibilityRole="header" testID="combat-victory-headline">{headline}</Text>
                <Text style={[styles.paid, slate && { color: slate.ground.words }]} testID="combat-victory-paid">{vm.paidLine}</Text>
                {line ? <AftermathLine text={line} reveal={reveal} testID="combat-victory-line" style={slate && { color: slate.ground.words }} /> : null}
                <VictoryLevelPanel vm={vm} settled={settled} />
            </View>
        </View>
    );
}

export function VictoryScreen(props: VictoryScreenProps) {
    const styles = useStyles();
    const AXM = usePalette();
    const { offers, deck, onPick, upgradeRows, onUpgrade, onRethrow, laneLine, onContinue } = props;
    const reveal = useAftermathReveal(props.settled);
    const lift = usePinnedFoot();
    const slate = useSlateEnding();
    const header = <VictoryHeader {...props} reveal={reveal} />;
    if (offers.length > 0) {
        return (
            <View style={styles.fill} testID="combat-victory-screen" {...reveal.tapProps}>
                <CombatRewardsOverlay
                    ground
                    header={header}
                    offers={offers}
                    deck={deck}
                    onPick={onPick}
                    upgradeRows={upgradeRows}
                    onUpgrade={onUpgrade}
                    onRethrow={onRethrow}
                    laneLine={laneLine}
                />
            </View>
        );
    }
    return (
        <View style={[styles.root, { backgroundColor: slate?.page ?? AXM.deepBg }]} testID="combat-victory-screen" {...reveal.tapProps}>
            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                testID="combat-victory-scroll"
            >
                {header}
            </ScrollView>
            <View style={[styles.continueRow, lift]} testID="combat-victory-continue-row">
                {slate ? (
                    <SlateYes label={FIGHT_END_CONTINUE_LABEL} onPress={onContinue} testID="combat-victory-continue" style={styles.continue} />
                ) : (
                    <BrassButton
                        label={FIGHT_END_CONTINUE_LABEL}
                        align="center"
                        onPress={onContinue}
                        testID="combat-victory-continue"
                        style={styles.continue}
                    />
                )}
            </View>
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    fill: { ...StyleSheet.absoluteFillObject, zIndex: 60 },
    root: { ...StyleSheet.absoluteFillObject, zIndex: 60, alignItems: 'center' },
    scroll: PINNED_CONTINUE_SCROLL,
    scrollContent: { alignItems: 'center', paddingBottom: 12 },
    header: { width: '100%', alignItems: 'center' },
    band: { width: '100%', height: 250, overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-end' },
    arena: { ...StyleSheet.absoluteFillObject, opacity: 0.55 },
    arenaDim: { opacity: 0.45 },
    bandRow: {
        position: 'absolute', top: 14, left: 16, right: 16,
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 12,
    },
    chapter: {
        flexShrink: 1,
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: 16,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: AXM.parchment,
    },
    purse: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 14, color: AXM.sulfur },
    foe: { width: '78%', maxWidth: 320, height: 190, marginBottom: 6 },
    // Desaturated and dimmed where the platform filters an image.
    foeFiltered: { filter: 'grayscale(1) brightness(0.55)' },
    // Elsewhere the art dims and a grey wash stands in for the filter.
    foeDimmed: { opacity: 0.5 },
    foeArt: { width: '100%', height: '100%' },
    foeWash: { ...StyleSheet.absoluteFillObject, backgroundColor: AXM.ash, opacity: 0.35 },
    words: { width: '100%', maxWidth: 420, paddingHorizontal: 16, alignItems: 'center', gap: 8 },
    headline: {
        fontFamily: TYPE_ROLES.title.fontFamily,
        fontSize: 31,
        letterSpacing: TYPE_ROLES.title.letterSpacing,
        color: AXM.sulfur,
        textAlign: 'center',
    },
    paid: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 15, color: AXM.sulfur, textAlign: 'center', marginBottom: 4 },
    continueRow: PINNED_CONTINUE_ROW,
    continue: { alignSelf: 'stretch', width: '100%', maxWidth: 420 },
}));
