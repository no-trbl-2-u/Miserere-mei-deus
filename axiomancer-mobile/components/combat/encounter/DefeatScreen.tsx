/**
 * The defeat screen: a lost fight ends here, over the board.
 *
 * Top to bottom, on the screen's dark ground: the foe's face in a brass ring
 * beside "Defeat", the foe's name and the turn line (the turn, and what the
 * foe had left), the foe's own cause line fading in, then the player's last
 * turns: up to four earlier turns oldest first, each on one thin line (the
 * turn in a brass ring, the move, its small line, the VITAE it took in red or
 * a grey 0, the VITAE left over a short bar), and the last blow framed at the
 * foot in larger type, its turn in an oxblood ring, with the Curses it counted
 * drawn by their own cards. CONTINUE is pinned to the bottom, where the
 * victory screen's sits; the rest scrolls above it.
 *
 * Pure presentation: every row is `selectDefeatVM`'s, the words are in
 * `defeat-screen.copy.ts`. A spared foe's ending stays `CombatSummaryModal`'s.
 * The root and CONTINUE keep that panel's `combat-summary` and
 * `combat-summary-close` ids, which the walk drivers wait on to end a fight.
 */

import React, { useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { cardArtFor } from '@/assets/images/cards';
import { AftermathLine, useAftermathReveal } from '@/components/combat/encounter/AftermathLine';
import { PINNED_CONTINUE_ROW, PINNED_CONTINUE_SCROLL, usePinnedFoot } from '@/components/combat/encounter/pinned-continue';
import { useSlateEnding } from '@/components/combat/encounter/slate-ending';
import { legibleInk } from '@/components/card/slate-face';
import { BrassButton } from '@/components/experience/BrassButton';
import { SlatePanel, SlateYes } from '@/components/slate';
import { Image } from '@/lib/platform/image';
import { DEFEAT_SCREEN_CONTINUE_LABEL } from '@/state/presenters/defeat-screen.copy';
import { selectDefeatVM, type DefeatInput, type DefeatLastRowVM, type DefeatTurnRowVM } from '@/state/presenters/defeat-screen.engine';
import { HUE } from '@/theme/hue';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';
import { mixHex } from '@/theme/palette';

export interface DefeatScreenProps {
    /** The engine's headline ("Defeat"). */
    headline: string;
    /** The lost fight, as the presenter reads it. */
    defeat: DefeatInput;
    /** The foe's own art, drawn in the ring. */
    foeArt: number;
    /** The foe's one cause line (`defeatLineFor`), when there is one. */
    causeLine?: string;
    /** Draw the cause line fully shown at once (the dev preview's shot). */
    settled?: boolean;
    onClose: () => void;
}

function VitaeBar({ left, lost, testID }: { left: number; lost: number; testID: string }) {
    const styles = useStyles();
    const slate = useSlateEnding();
    // One theme fills both VITAE bars alike, so what was just lost is that colour dimmed toward the track.
    const bars = slate?.theme.bars;
    return (
        <View style={[styles.bar, bars && { backgroundColor: bars.track }]} testID={testID}>
            <View style={[styles.barLeft, bars && { backgroundColor: bars.player }, { flex: left }]} testID={`${testID}-left`} />
            <View style={[styles.barLost, bars && { backgroundColor: mixHex(bars.player, bars.track, 0.55) }, { flex: lost }]} />
            <View style={{ flex: Math.max(0, 1 - left - lost) }} />
        </View>
    );
}

/** The loss in the theme's VITAE red, moved toward the words' ink until it reads on what it stands on. */
function lossInk(slate: NonNullable<ReturnType<typeof useSlateEnding>>, surface: 'ground' | 'stone') {
    const [words, under] = surface === 'ground' ? [slate.ground.words, slate.page] : [slate.stone.words, slate.theme.stone.face];
    return legibleInk(slate.theme.bars.foe, words, under, 4.5);
}

function TurnRow({ row, first }: { row: DefeatTurnRowVM; first: boolean }) {
    const styles = useStyles();
    const slate = useSlateEnding();
    const words = slate && { color: slate.ground.words };
    const quiet = slate && { color: slate.ground.quiet };
    return (
        <View
            style={[styles.row, !first && styles.rowRule, !first && slate && { borderTopColor: slate.ground.line }]}
            testID={`defeat-row-${row.turn}`}
            accessible
            accessibilityLabel={row.a11yLabel}
        >
            <View style={[styles.ring, slate && { borderColor: slate.ground.quiet }]}><Text style={[styles.ringText, words]}>{row.turn}</Text></View>
            <View style={styles.rowWords}>
                <Text style={[styles.rowTitle, words]} numberOfLines={2} testID={`defeat-row-${row.turn}-title`}>{row.title}</Text>
                {row.detail !== '' && <Text style={[styles.rowDetail, quiet]} testID={`defeat-row-${row.turn}-detail`}>{row.detail}</Text>}
            </View>
            <Text style={[styles.rowLoss, row.lost === 0 && styles.noLoss, slate && { color: row.lost === 0 ? slate.ground.quiet : lossInk(slate, 'ground') }]} testID={`defeat-row-${row.turn}-loss`}>{row.lossLabel}</Text>
            <View style={styles.rowVitae}>
                <Text style={[styles.rowLeft, words]} testID={`defeat-row-${row.turn}-left`}>{row.vitaeLeft}</Text>
                <VitaeBar left={row.barLeft} lost={row.barLost} testID={`defeat-row-${row.turn}-bar`} />
            </View>
        </View>
    );
}

function LastRow({ row }: { row: DefeatLastRowVM }) {
    const styles = useStyles();
    const slate = useSlateEnding();
    const words = slate && { color: slate.stone.words };
    const loss = slate && { color: lossInk(slate, 'stone') };
    const inside = (
        <>
            <View style={styles.lastHead}>
                <View style={[styles.ring, styles.lastRing, loss && { borderColor: loss.color }]}><Text style={[styles.ringText, words]}>{row.turn}</Text></View>
                <Text style={[styles.lastTitle, words]} numberOfLines={2} testID="defeat-last-title">{row.title}</Text>
                <Text style={[styles.lastLoss, row.lost === 0 && styles.noLoss, slate && { color: row.lost === 0 ? slate.stone.quiet : lossInk(slate, 'stone') }]} testID="defeat-last-loss">{row.lossLabel}</Text>
                <Text style={[styles.lastLeft, row.vitaeLeft === 0 && styles.lastLeftGone, slate && { color: row.vitaeLeft === 0 ? lossInk(slate, 'stone') : slate.stone.words }]} testID="defeat-last-left">{row.vitaeLeft}</Text>
            </View>
            {row.curses && (
                <View style={styles.curses} testID="defeat-last-curses">
                    {row.curses.pictures.map((id, i) => (
                        <View key={`${id}-${i}`} style={styles.curseCard} testID={`defeat-last-curse-card-${i}`}>
                            <Image source={cardArtFor(id)} style={styles.curse} contentFit="cover" testID={`defeat-last-curse-${i}`} accessible={false} />
                        </View>
                    ))}
                    {row.curses.more && <Text style={[styles.cursesMark, words]} testID="defeat-last-curses-more">{row.curses.more}</Text>}
                    {row.curses.each && <Text style={[styles.cursesMark, words]} testID="defeat-last-curses-each">{row.curses.each}</Text>}
                </View>
            )}
            {row.detail !== '' && <Text style={[styles.lastDetail, slate && { color: slate.stone.quiet }]} testID="defeat-last-detail">{row.detail}</Text>}
        </>
    );
    if (slate) {
        return (
            <View accessible accessibilityLabel={row.a11yLabel} testID="defeat-last">
                <SlatePanel style={styles.lastStone} testID="defeat-last-stone">{inside}</SlatePanel>
            </View>
        );
    }
    return (
        <View style={styles.last} testID="defeat-last" accessible accessibilityLabel={row.a11yLabel}>
            {inside}
        </View>
    );
}

export function DefeatScreen({ headline, defeat, foeArt, causeLine, settled, onClose }: DefeatScreenProps) {
    const styles = useStyles();
    const reveal = useAftermathReveal(settled);
    const lift = usePinnedFoot();
    const slate = useSlateEnding();
    const words = slate && { color: slate.ground.words };
    const quiet = slate && { color: slate.ground.quiet };
    const vm = useMemo(() => selectDefeatVM(defeat), [defeat]);
    const showRows = vm.rows.length > 0 || vm.last !== null;
    return (
        <View style={[styles.root, slate && { backgroundColor: slate.page }]} testID="combat-summary" {...reveal.tapProps}>
            <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} testID="defeat-screen-scroll">
                <View style={styles.panel} testID="defeat-screen">
                    <View style={styles.top}>
                        <View style={[styles.face, slate && { borderColor: slate.theme.stone.edge, backgroundColor: slate.theme.stone.bevel }]} testID="defeat-foe" accessible accessibilityRole="image" accessibilityLabel={defeat.foeName}>
                            <Image source={foeArt} style={styles.faceArt} contentFit="cover" accessible={false} />
                        </View>
                        <View style={styles.topWords}>
                            <Text style={[styles.headline, slate && { color: slate.ground.title }]} accessibilityRole="header" testID="defeat-headline">{headline}</Text>
                            <Text style={[styles.foeName, slate && { color: slate.ground.title }]} testID="defeat-foe-name">{defeat.foeName}</Text>
                            <Text style={[styles.turnLine, quiet]} testID="defeat-turn-line">{vm.turnLine}</Text>
                        </View>
                    </View>
                    {causeLine ? (
                        <AftermathLine text={causeLine} reveal={reveal} tone="loss" testID="defeat-cause" style={[styles.cause, words]} />
                    ) : null}
                    {showRows && (
                        <View testID="defeat-turns">
                            <View style={[styles.heads, slate && { borderTopColor: slate.ground.line }]}>
                                <Text style={[styles.head, quiet]}>{vm.lastTurnsHead}</Text>
                                <Text style={[styles.head, quiet]}>{vm.vitaeHead}</Text>
                            </View>
                            {vm.rows.map((row, i) => <TurnRow key={row.key} row={row} first={i === 0} />)}
                            {vm.last && <LastRow row={vm.last} />}
                        </View>
                    )}
                    {vm.bootsLine !== null && (
                        <Text style={[styles.lastDetail, quiet]} testID="defeat-boots-line">{vm.bootsLine}</Text>
                    )}
                </View>
            </ScrollView>
            <View style={[styles.pinnedRow, lift]} testID="defeat-continue-row">
                {slate ? (
                    <SlateYes label={DEFEAT_SCREEN_CONTINUE_LABEL} onPress={onClose} testID="combat-summary-close" accessibilityLabel="Continue" style={styles.continue} />
                ) : (
                    <BrassButton label={DEFEAT_SCREEN_CONTINUE_LABEL} align="center" onPress={onClose} testID="combat-summary-close" accessibilityLabel="Continue" style={styles.continue} />
                )}
            </View>
        </View>
    );
}

const RING = 32;
const FACE = 76;

const useStyles = makeStyles((AXM) => ({
    root: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 50, backgroundColor: AXM.deepBg, alignItems: 'center' },
    scroll: PINNED_CONTINUE_SCROLL,
    scrollContent: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
    panel: { width: '100%', maxWidth: 420, gap: 14 },

    top: { flexDirection: 'row', alignItems: 'center', gap: 14 },
    face: { width: FACE, height: FACE, borderRadius: FACE / 2, borderWidth: 3, borderColor: AXM.sulfur, overflow: 'hidden', backgroundColor: AXM.panelBg },
    faceArt: { width: '100%', height: '100%' },
    topWords: { flex: 1, gap: 2 },
    headline: { fontFamily: TYPE_ROLES.sectionHead.fontFamily, fontSize: 22, lineHeight: 28, color: HUE.defeatRed },
    foeName: { fontFamily: TYPE_ROLES.foeName.fontFamily, fontSize: TYPE_ROLES.foeName.fontSize, lineHeight: TYPE_ROLES.foeName.lineHeight, letterSpacing: TYPE_ROLES.foeName.letterSpacing, color: AXM.parchment },
    turnLine: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 14, lineHeight: 18, color: AXM.bone },
    cause: { marginTop: 0 },

    heads: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: AXM.sulfur, paddingTop: 10, marginBottom: 4 },
    head: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: TYPE_ROLES.eyebrow.fontSize, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, color: AXM.bone },

    row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
    rowRule: { borderTopWidth: 1, borderTopColor: AXM.divider },
    ring: { width: RING, height: RING, borderRadius: RING / 2, borderWidth: 2, borderColor: AXM.sulfur, alignItems: 'center', justifyContent: 'center' },
    ringText: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 14, lineHeight: 18, color: AXM.parchment },
    rowWords: { flex: 1, gap: 1 },
    rowTitle: { fontFamily: TYPE_ROLES.cardName.fontFamily, fontSize: 16, lineHeight: 20, color: AXM.parchment },
    rowDetail: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 14, lineHeight: 19, color: AXM.bone },
    rowLoss: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 17, lineHeight: 21, color: HUE.damageRed, minWidth: 34, textAlign: 'right' },
    noLoss: { color: AXM.ash },
    rowVitae: { width: 64, alignItems: 'flex-end', gap: 3 },
    rowLeft: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 17, lineHeight: 21, color: AXM.parchment },
    bar: { flexDirection: 'row', width: 60, height: 4, backgroundColor: AXM.panelBg, overflow: 'hidden' },
    barLeft: { backgroundColor: HUE.boonGreen },
    barLost: { backgroundColor: HUE.damageRed },

    last: { marginTop: 10, borderWidth: 2, borderColor: AXM.sulfur, backgroundColor: AXM.panelBg, padding: 12, gap: 10 },
    lastStone: { marginTop: 10, paddingHorizontal: 22, paddingTop: 20, paddingBottom: 26, gap: 10 },
    lastHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    lastRing: { width: 40, height: 40, borderRadius: 20, borderColor: AXM.blood },
    lastTitle: { flex: 1, fontFamily: TYPE_ROLES.cardName.fontFamily, fontSize: 21, lineHeight: 27, color: AXM.parchment },
    lastLoss: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 28, lineHeight: 32, color: HUE.damageRed },
    lastLeft: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 28, lineHeight: 32, color: AXM.parchment, minWidth: 40, textAlign: 'right' },
    lastLeftGone: { color: HUE.damageRed },
    curses: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
    curseCard: { padding: 3, borderRadius: 4, backgroundColor: HUE.curseBone },
    curse: { width: 34, height: 34, backgroundColor: HUE.black },
    cursesMark: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 18, lineHeight: 22, color: AXM.parchment, marginLeft: 4 },
    lastDetail: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 16, lineHeight: 23, color: AXM.bone },

    pinnedRow: PINNED_CONTINUE_ROW,
    continue: { alignSelf: 'stretch', width: '100%', maxWidth: 420 },
}));
