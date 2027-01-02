/**
 * The Conviction box, open for a scrap.
 *
 * At rest there is nothing here: the board's Conviction chip looks as it always
 * has. While a card that may be scrapped is in the air the box grows over the
 * chip, turns gold and says how many scraps still pay this turn; a card let go
 * on it is scrapped. When a scrap has paid, "+1" rises beside it.
 *
 * The box is always mounted, unseen while shut: the board measures it (`target`)
 * after the drag has ended, and it takes no touch of its own.
 */

import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import type { ScrapOffer } from '@mechanics';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';
import { SCRAP_BOX_COPY as COPY } from './scrap-box.copy';
import { BARE, Stone, useFightSlate } from './SlateFightParts';

export const SCRAP_BOX_W = 118;
export const SCRAP_BOX_H = 62;
/** How far past its edge a drop still counts, in points. */
export const SCRAP_BOX_REACH = 18;
const OPEN_MS = 140;
export const PAID_RISE_MS = 900;
const PAID_RISE = 22;

export const ScrapBox = React.memo(function ScrapBox({ target, open, conviction, offer, paidKey }: {
    /** The board's handle on the box, for the drop. */
    target: (node: View | null) => void;
    open: boolean;
    conviction: number;
    offer: ScrapOffer;
    /** Rises by one each time a scrap pays. */
    paidKey: number;
}) {
    const styles = useStyles();
    const slate = useFightSlate();
    const words = slate && { color: slate.inks.stone.words };
    const still = useReducedMotion();
    const grown = useSharedValue(open ? 1 : 0);
    useEffect(() => {
        const to = open ? 1 : 0;
        grown.value = still ? to : withTiming(to, { duration: OPEN_MS, easing: Easing.out(Easing.quad) });
    }, [open, still, grown]);
    const grow = useAnimatedStyle(() => ({ opacity: grown.value, transform: [{ scale: 0.7 + 0.3 * grown.value }] }));
    return (
        <>
            {/* The outer view keeps its full size, so the drop is measured the
                same whether the box is still growing or already shutting. */}
            <View ref={target} style={styles.place} pointerEvents="none" testID="combat-trash">
                <Animated.View style={[styles.box, grow, slate && BARE]} testID="combat-scrap-box">
                    {slate ? <Stone scale={0.13} testID="slate-scrap-box" /> : null}
                    {open ? (
                        <>
                            <View style={styles.row}>
                                <Text style={[styles.have, words]} allowFontScaling={false}>◆ {conviction}</Text>
                                <Text style={[styles.left, words]} allowFontScaling={false} testID="combat-scrap-left">
                                    {offer.trades ? COPY.trades : COPY.left(offer.paying)}
                                </Text>
                            </View>
                            <Text style={[styles.here, words]} allowFontScaling={false} numberOfLines={1} testID="combat-scrap-here">{COPY.here}</Text>
                        </>
                    ) : null}
                </Animated.View>
            </View>
            {paidKey > 0 ? <PaidRise key={paidKey} still={still} /> : null}
        </>
    );
});

function PaidRise({ still }: { still: boolean }) {
    const styles = useStyles();
    const slate = useFightSlate();
    const [done, setDone] = useState(false);
    const t = useSharedValue(0);
    useEffect(() => {
        if (!still) t.value = withTiming(1, { duration: PAID_RISE_MS, easing: Easing.out(Easing.quad) });
        const timer = setTimeout(() => setDone(true), PAID_RISE_MS);
        return () => clearTimeout(timer);
    }, [still, t]);
    const rise = useAnimatedStyle(() => ({ opacity: 1 - t.value * t.value, transform: [{ translateY: -PAID_RISE * t.value }] }));
    if (done) return null;
    return (
        <Animated.View style={[styles.paid, rise, slate && { backgroundColor: slate.ground.fight }]} pointerEvents="none" testID="combat-scrap-paid">
            <Text style={[styles.paidText, slate && { color: slate.inks.ground.words }]} allowFontScaling={false}>{COPY.paid}</Text>
        </Animated.View>
    );
}

const useStyles = makeStyles((AXM) => ({
    // Over the chip and the first skill; it moves neither.
    place: { position: 'absolute', left: 0, top: -4, width: SCRAP_BOX_W, height: SCRAP_BOX_H },
    box: {
        flex: 1, justifyContent: 'center', borderWidth: 2, borderColor: AXM.sulfur, borderRadius: 6,
        backgroundColor: HUE.medallionBg, paddingHorizontal: 9, transformOrigin: 'left top',
    },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
    have: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 16, lineHeight: 22, color: AXM.sulfur },
    left: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 16, lineHeight: 22, color: AXM.sulfur },
    // One line: at 14 the words are wider than the box and spill over its border.
    here: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 16, lineHeight: 25, color: AXM.sulfur },
    paid: {
        position: 'absolute', left: SCRAP_BOX_W + 8, top: 10, borderRadius: 4, backgroundColor: AXM.sulfur,
        paddingHorizontal: 8, paddingVertical: 2,
    },
    paidText: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 14, lineHeight: 18, color: HUE.medallionBg },
}));
