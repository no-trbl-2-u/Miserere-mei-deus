/**
 * The slip a tap on the foe's sign opens: what the sign means, what answers
 * it, the enemy words its move carries, and last, under a rule, what the foe
 * holds now. The words are `intentSlip`'s; the board owns when it is open and
 * draws it above the runes and the staged cards.
 */

import React, { useEffect } from 'react';
import { AccessibilityInfo, Text, View, useWindowDimensions } from 'react-native';

import { intentSlipA11y, type IntentSlipVM } from '@/state/presenters/intent-slip.engine';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';
import { SLIP_GAP, slipPlace } from './telegraph-place';

export const IntentSlip = React.memo(function IntentSlip({ slip, color, boss, top }: {
    slip: IntentSlipVM;
    /** The sign's own colour, on the slip's edge. */
    color: string;
    /** A boss's sign rides a wider box. */
    boss: boolean;
    /** The sign's foot, in the board's coordinates. */
    top: number;
}) {
    const styles = useStyles();
    const { width: boardW } = useWindowDimensions();
    const { left, width, point } = slipPlace(boardW, boss);
    const spoken = intentSlipA11y(slip);
    // The slip opens away from the reader's focus, so it says itself once.
    useEffect(() => { AccessibilityInfo.announceForAccessibility(spoken); }, [spoken]);
    return (
        <View
            style={[styles.wrap, { left, width, top: top + SLIP_GAP }]}
            testID="combat-intent-slip"
            accessible
            accessibilityRole="text"
            accessibilityLabel={spoken}
            // Takes its own touch, so a tap on the slip closes it without also
            // reaching a staged card or a rune underneath.
            onStartShouldSetResponder={() => true}
        >
            <View style={[styles.point, { left: point - POINT_H }]} pointerEvents="none" />
            <View style={[styles.slip, { borderLeftColor: color }]}>
                <Text style={styles.kind} testID="combat-intent-slip-kind">{slip.kind}</Text>
                {slip.name ? <Text style={styles.name} testID="combat-intent-slip-name">{slip.name}</Text> : null}
                <Text style={styles.line} testID="combat-intent-slip-line">{slip.line}</Text>
                {slip.words.length > 0 ? (
                    <Text style={styles.words} testID="combat-intent-slip-words">{slip.words.join(' · ')}</Text>
                ) : null}
                {slip.holding ? (
                    <Text style={styles.holding} testID="combat-intent-slip-holding">{slip.holding}</Text>
                ) : null}
            </View>
        </View>
    );
});

const POINT_H = SLIP_GAP;

const useStyles = makeStyles((AXM) => ({
    // Over the runes (30), the tray (31) and the scrap target (40).
    wrap: { position: 'absolute', zIndex: 45 },
    point: {
        position: 'absolute', top: -POINT_H, width: 0, height: 0,
        borderLeftWidth: POINT_H, borderRightWidth: POINT_H, borderBottomWidth: POINT_H,
        borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: AXM.parchment,
    },
    slip: {
        backgroundColor: AXM.parchment, borderRadius: 4, borderWidth: 1, borderColor: HUE.vellumShadow, borderLeftWidth: 6,
        paddingLeft: 12, paddingRight: 12, paddingVertical: 8,
    },
    kind: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 18, lineHeight: 22, color: HUE.vellumOxblood },
    name: { fontFamily: TYPE_ROLES.entry.fontFamily, fontSize: 15, lineHeight: 19, color: HUE.vellumInkSoft },
    line: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 15, lineHeight: 20, color: HUE.vellumInk },
    words: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 13, lineHeight: 17, color: HUE.vellumOxblood, marginTop: 4 },
    holding: {
        fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 13, lineHeight: 17, color: HUE.vellumInkSoft,
        marginTop: 6, paddingTop: 6, borderTopWidth: 1, borderTopColor: HUE.vellumShadow,
    },
}));
