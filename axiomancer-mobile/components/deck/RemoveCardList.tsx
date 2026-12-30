/** The deck as a list to take one card out of: the village's removal and a night visitor's. */

import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';

export interface RemoveCardListProps {
    cards: readonly { cardId: string; name: string; count: number }[];
    onRemove: (card: { cardId: string; name: string }) => void;
    testIDFor: (cardId: string) => string;
}

export function RemoveCardList({ cards, onRemove, testIDFor }: RemoveCardListProps) {
    const styles = useStyles();
    return (
        <View>
            {cards.map((c) => (
                <TouchableOpacity
                    key={c.cardId}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${c.name} from the deck`}
                    onPress={() => onRemove(c)}
                    style={styles.row}
                    testID={testIDFor(c.cardId)}
                >
                    <Text style={styles.name}>
                        {c.name}{c.count > 1 ? ` ×${c.count}` : ''}
                    </Text>
                </TouchableOpacity>
            ))}
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    row: {
        borderWidth: 1,
        borderColor: AXM.ash,
        backgroundColor: AXM.bg,
        padding: 8,
        marginBottom: 4,
    },
    name: { fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 13, color: AXM.parchment },
}));
