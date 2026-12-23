/**
 * Deck direction C, the Reader as mocked: one card open at the top, and under
 * it one sideways row of thumbnails per card type, so the whole deck sits on
 * screen at once. (Today's screen is a reader too: a painting banner, type
 * tabs and a square grid of one type at a time.)
 */

import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { DeckCardDetail } from '@/components/deck/directions/DeckCardDetail';
import { DeckGroupHeading, DeckSummaryHeader } from '@/components/deck/directions/DeckSummaryHeader';
import { DeckThumb } from '@/components/deck/directions/DeckThumb';
import type { DeckViewModel } from '@/state/presenters/deck.engine';
import { makeStyles } from '@/theme/runtime';

export function DeckReader({ vm }: { vm: DeckViewModel }) {
    const styles = useStyles();
    const [openId, setOpenId] = useState<string | null>(null);
    const cards = vm.groups.flatMap((g) => g.cards);
    const open = cards.find((c) => c.cardId === openId) ?? cards[0];
    return (
        <View testID="deck-layout-reader">
            <DeckSummaryHeader vm={vm} />
            {open !== undefined && (
                <View style={styles.feature}>
                    <DeckCardDetail card={open} />
                </View>
            )}
            {vm.groups.map((group) => (
                <View key={group.key}>
                    <DeckGroupHeading title={group.title} count={group.count} />
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rail}>
                        {group.cards.map((card) => {
                            const selected = card.cardId === open?.cardId;
                            return (
                                <Pressable
                                    key={card.cardId}
                                    style={[styles.thumb, selected ? styles.thumbOpen : styles.thumbIdle]}
                                    onPress={() => setOpenId(card.cardId)}
                                    accessibilityRole="button"
                                    accessibilityLabel={card.a11yLabel}
                                    accessibilityHint="Opens this card at the top of the screen"
                                    accessibilityState={{ selected }}
                                    testID={`deck-card-${card.cardId}`}
                                >
                                    <DeckThumb card={card} style={styles.art} badge />
                                </Pressable>
                            );
                        })}
                    </ScrollView>
                </View>
            ))}
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    feature: { paddingHorizontal: 16, paddingTop: 6, minHeight: 210 },
    rail: { paddingHorizontal: 16, gap: 8 },
    thumb: { padding: 2, borderWidth: 1 },
    thumbIdle: { borderColor: 'transparent', opacity: 0.6 },
    thumbOpen: { borderColor: AXM.parchment },
    art: { width: 54, height: 72 },
}));
