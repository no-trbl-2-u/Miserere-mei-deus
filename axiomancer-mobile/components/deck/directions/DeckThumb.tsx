/**
 * A card's painting at a list's size, on the void, with its copies count when
 * there is more than one. Decorative to a screen reader: the pressable round
 * it carries the card's label.
 */

import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Image } from '@/lib/platform/image';
import type { DeckCardVM } from '@/state/presenters/deck.engine';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';

export function DeckThumb({ card, style, badge = false }: { card: DeckCardVM; style: StyleProp<ViewStyle>; badge?: boolean }) {
    const styles = useStyles();
    return (
        <View style={[styles.root, style]}>
            <Image accessible={false} importantForAccessibility="no" accessibilityElementsHidden source={card.art} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="top" transition={0} />
            {badge && card.count > 1 && <Text style={styles.badge}>×{card.count}</Text>}
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    root: { overflow: 'hidden', backgroundColor: HUE.black },
    badge: {
        position: 'absolute',
        right: 0,
        top: 0,
        paddingHorizontal: 4,
        backgroundColor: 'rgba(0,0,0,0.75)',
        fontFamily: TYPE_ROLES.count.fontFamily,
        fontSize: 11,
        color: AXM.parchment,
    },
}));
