/**
 * One thumbnail in the DECK grid: the card's painting, its name, a copies
 * badge when the run carries more than one, and its colour mark. Tap to open
 * the card at the top of the screen; a card that is not the open one is dimmed.
 *
 * A painting, not a card face. The combat board renders the face
 * (`CombatCardFace`), sized for a five-card hand; at grid density a face is
 * unreadable, but a square painting with a name under it is, and that is what
 * makes the thumbnail work. The screen-reader label still names the rarity,
 * so nothing here leans on colour alone.
 *
 * The painting stands on the void with no border and no panel fill, the way
 * the art stands on black; the copies badge is ivory, not the gold accent.
 */

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Image } from '@/lib/platform/image';
import type { DeckCardVM } from '@/state/presenters/deck.engine';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';

/** A thumbnail that is not the open card. */
export const DIMMED_OPACITY = 0.45;

export interface DeckCardTileProps {
    card: DeckCardVM;
    onPress: (card: DeckCardVM) => void;
    /** True when this is the card open above; every other thumbnail is dimmed. */
    open?: boolean;
    /** Side of the square in pt; omitted, the tile takes a quarter of the row. */
    size?: number;
}

export function DeckCardTile({ card, onPress, open = false, size }: DeckCardTileProps) {
    const AXM = usePalette();
    const styles = useStyles();

    return (
        <Pressable
            style={[
                styles.tile,
                size !== undefined ? { width: size, height: size } : styles.tileFluid,
                { opacity: open ? 1 : DIMMED_OPACITY },
            ]}
            onPress={() => onPress(card)}
            accessibilityRole="button"
            accessibilityLabel={card.a11yLabel}
            accessibilityHint="Opens this card at the top of the screen"
            accessibilityState={{ selected: open }}
            testID={`deck-card-${card.cardId}`}
        >
            <Image accessible={false} importantForAccessibility="no" accessibilityElementsHidden source={card.art} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="top" transition={0} />
            <Text style={styles.name} numberOfLines={2}>{card.name}</Text>
            <View
                style={[styles.mark, { backgroundColor: card.stanceColor }]}
                testID={`deck-card-mark-${card.cardId}`}
            />
            {card.count > 1 && (
                <View style={styles.badge}>
                    <Text
                        style={[styles.count, { color: AXM.parchment }]}
                        testID={`deck-card-count-${card.cardId}`}
                    >
                        ×{card.count}
                    </Text>
                </View>
            )}
        </Pressable>
    );
}

const useStyles = makeStyles((AXM) => ({
    tile: {
        overflow: 'hidden',
        backgroundColor: HUE.black,
    },
    tileFluid: { width: '23.5%', aspectRatio: 1 },
    name: {
        position: 'absolute',
        left: 4,
        right: 4,
        bottom: 3,
        fontFamily: TYPE_ROLES.cardName.fontFamily,
        fontSize: 11,
        lineHeight: 13,
        color: AXM.parchment,
        // No band under the name (T, 2026-11-10): a shadow keeps it legible.
        textShadowColor: 'rgba(0,0,0,0.95)',
        textShadowRadius: 4,
        textShadowOffset: { width: 0, height: 1 },
    },
    mark: { position: 'absolute', left: 0, top: 0, width: 10, height: 10 },
    badge: {
        position: 'absolute',
        right: 0,
        top: 0,
        paddingHorizontal: 4,
        backgroundColor: 'rgba(0,0,0,0.75)',
    },
    count: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 11 },
}));
