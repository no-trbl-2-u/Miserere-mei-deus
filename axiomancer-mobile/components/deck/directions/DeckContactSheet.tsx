/**
 * Deck direction B, the Contact sheet: three portrait tiles across with one
 * caption line each; the painting is the tile. A tap raises the card in a
 * sheet over the grid. The sheet appears and leaves with no motion, so there is
 * nothing for reduced motion to stop. This layout owns its own scroll, so the
 * sheet stays on screen wherever the grid is scrolled.
 */

import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { DeckCardDetail } from '@/components/deck/directions/DeckCardDetail';
import { DeckGroupHeading, DeckSummaryHeader } from '@/components/deck/directions/DeckSummaryHeader';
import { DeckThumb } from '@/components/deck/directions/DeckThumb';
import type { DeckCardVM, DeckViewModel } from '@/state/presenters/deck.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';

export function DeckContactSheet({ vm }: { vm: DeckViewModel }) {
    const styles = useStyles();
    const [openId, setOpenId] = useState<string | null>(null);
    const open = vm.groups.flatMap((g) => g.cards).find((c) => c.cardId === openId) ?? null;
    return (
        <View style={styles.root} testID="deck-layout-contact">
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
                <DeckSummaryHeader vm={vm} mix />
                {vm.groups.map((group) => (
                    <View key={group.key}>
                        <DeckGroupHeading title={group.title} count={group.count} />
                        <View style={styles.grid}>
                            {group.cards.map((card) => (
                                <Tile key={card.cardId} card={card} onPress={() => setOpenId(card.cardId)} />
                            ))}
                        </View>
                    </View>
                ))}
            </ScrollView>
            {open !== null && (
                <View style={styles.scrim} accessibilityViewIsModal onAccessibilityEscape={() => setOpenId(null)}>
                    <Pressable style={styles.outside} onPress={() => setOpenId(null)} accessibilityRole="button" accessibilityLabel="Dismiss card" testID="deck-sheet-outside" />
                    <View style={styles.sheet} testID="deck-sheet">
                        <Pressable
                            style={styles.close}
                            onPress={() => setOpenId(null)}
                            accessibilityRole="button"
                            accessibilityLabel="Close card"
                            testID="deck-sheet-close"
                        >
                            <Text style={styles.closeText}>Close</Text>
                        </Pressable>
                        <DeckCardDetail card={open} />
                    </View>
                </View>
            )}
        </View>
    );
}

function Tile({ card, onPress }: { card: DeckCardVM; onPress: () => void }) {
    const styles = useStyles();
    return (
        <Pressable
            style={styles.tile}
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={card.a11yLabel}
            accessibilityHint="Opens this card over the grid"
            testID={`deck-card-${card.cardId}`}
        >
            <DeckThumb card={card} style={styles.art} badge />
            <View style={[styles.rule, { backgroundColor: card.stanceColor }]} />
            <Text style={styles.name} numberOfLines={1}>{card.name}</Text>
        </Pressable>
    );
}

const useStyles = makeStyles((AXM) => ({
    root: { flex: 1 },
    content: { paddingBottom: 24 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 11, rowGap: 14 },
    tile: { width: '33.33%', paddingHorizontal: 5 },
    art: { width: '100%', aspectRatio: 3 / 4 },
    rule: { height: 2, marginTop: 4 },
    name: { fontFamily: TYPE_ROLES.cardName.fontFamily, fontSize: 11, lineHeight: 15, color: AXM.parchment, marginTop: 5 },
    scrim: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)' },
    outside: { flex: 1 },
    sheet: { backgroundColor: AXM.bg, borderTopWidth: 1, borderTopColor: AXM.divider, paddingHorizontal: 16, paddingBottom: 20 },
    close: { alignSelf: 'flex-end', minHeight: 44, minWidth: 44, justifyContent: 'center', alignItems: 'flex-end' },
    closeText: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 14, color: AXM.parchment },
}));
