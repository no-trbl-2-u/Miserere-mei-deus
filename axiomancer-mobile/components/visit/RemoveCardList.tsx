/** The deck as a list to take one card out of, as the village's removal lists it. */

import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';

export interface RemoveCardListProps {
    cards: readonly { cardId: string; name: string; count: number }[];
    onPick: (card: { cardId: string; name: string }) => void;
    testIDPrefix: string;
}

export function RemoveCardList({ cards, onPick, testIDPrefix }: RemoveCardListProps) {
    const styles = useStyles();
    return (
        <View>
            {cards.map((c) => (
                <TouchableOpacity
                    key={c.cardId}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${c.name} from the deck`}
                    onPress={() => onPick(c)}
                    style={styles.row}
                    testID={`${testIDPrefix}-${c.cardId}`}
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
    name: { fontFamily: TYPE_ROLES.smallTitle.fontFamily, fontSize: 16, color: AXM.parchment },
}));
