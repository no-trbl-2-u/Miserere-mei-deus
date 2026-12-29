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
        <View style={[styles.root, style, card.cardType === 'curse' && styles.bone]} testID={`deck-thumb-${card.cardId}`}>
            <View style={styles.window}>
                <Image accessible={false} importantForAccessibility="no" accessibilityElementsHidden source={card.art} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="top" transition={0} />
            </View>
        </View>
    );
}

const useStyles = makeStyles(() => ({
    root: { overflow: 'hidden', backgroundColor: HUE.black },
    window: { flex: 1, overflow: 'hidden', backgroundColor: HUE.black },
    // A Curse: a bone card round the painting's dark window.
    bone: { backgroundColor: HUE.curseBone, borderWidth: 3, borderColor: HUE.curseBone },
}));
