/**
 * A card's painting at a list row's size, on the void. Decorative to a screen
 * reader: the pressable round it carries the card's label.
 */

import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Image } from '@/lib/platform/image';
import type { DeckCardVM } from '@/state/presenters/deck.engine';
import { HUE } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';

export function DeckThumb({ card, style }: { card: DeckCardVM; style: StyleProp<ViewStyle> }) {
    const styles = useStyles();
    return (
        <View style={[styles.root, style]}>
            <Image accessible={false} importantForAccessibility="no" accessibilityElementsHidden source={card.art} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="top" transition={0} />
        </View>
    );
}

const useStyles = makeStyles(() => ({
    root: { overflow: 'hidden', backgroundColor: HUE.black },
}));
