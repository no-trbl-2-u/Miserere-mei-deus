/**
 * The DECK tab's ledger: one column of rows of one height under a heading per
 * card type, a painting leading each, a hairline between. A tap opens the row
 * in place; a second tap closes it.
 */

import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { DeckCardDetail } from '@/components/deck/DeckCardDetail';
import { DeckGroupHeading, DeckSummaryHeader } from '@/components/deck/DeckSummaryHeader';
import { DeckThumb } from '@/components/deck/DeckThumb';
import type { DeckCardVM, DeckViewModel } from '@/state/presenters/deck.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';

export function DeckLedger({ vm }: { vm: DeckViewModel }) {
    const [openId, setOpenId] = useState<string | null>(null);
    return (
        <View testID="deck-ledger">
            <DeckSummaryHeader vm={vm} />
            {vm.groups.map((group) => (
                <View key={group.key}>
                    <DeckGroupHeading title={group.title} count={group.count} />
                    {group.cards.map((card) => (
                        <Row
                            key={card.cardId}
                            card={card}
                            open={card.cardId === openId}
                            onPress={() => setOpenId(card.cardId === openId ? null : card.cardId)}
                        />
                    ))}
                </View>
            ))}
        </View>
    );
}

function Row({ card, open, onPress }: { card: DeckCardVM; open: boolean; onPress: () => void }) {
    const styles = useStyles();
    return (
        <View style={styles.wrap} testID={`deck-row-${card.cardId}`}>
            <Pressable
                style={styles.row}
                onPress={onPress}
                accessibilityRole="button"
                accessibilityLabel={card.a11yLabel}
                accessibilityHint={open ? 'Closes this card' : 'Opens this card below'}
                accessibilityState={{ expanded: open }}
                testID={`deck-card-${card.cardId}`}
            >
                <View style={[styles.mark, { backgroundColor: card.stanceColor }]} />
                <DeckThumb card={card} style={styles.thumb} />
                <View style={styles.words}>
                    <Text style={styles.name} numberOfLines={1}>{card.name}</Text>
                    <Text style={styles.outcome} numberOfLines={1}>{card.outcomeLine}</Text>
                </View>
                {card.count > 1 && <Text style={styles.count}>×{card.count}</Text>}
            </Pressable>
            {open && (
                <View style={styles.detail}>
                    <DeckCardDetail card={card} />
                </View>
            )}
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    wrap: { borderBottomWidth: 1, borderBottomColor: AXM.divider },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 64, paddingHorizontal: 16 },
    mark: { position: 'absolute', left: 0, top: 12, width: 2, height: 40 },
    thumb: { width: 52, height: 52 },
    words: { flex: 1 },
    name: { fontFamily: TYPE_ROLES.cardName.fontFamily, fontSize: 15, lineHeight: 20, color: AXM.parchment },
    outcome: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 13, lineHeight: 17, color: AXM.bone },
    count: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 14, color: AXM.parchment },
    detail: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 14 },
}));
