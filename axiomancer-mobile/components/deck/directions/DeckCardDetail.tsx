/**
 * The opened card in all three deck directions: the combat card face (the one
 * the hand draws) beside its play lines, whose keywords open their gloss.
 * Shared, so the directions differ only in how the deck is laid out.
 */

import React, { useMemo } from 'react';
import { Text, View } from 'react-native';

import { CombatCardFace } from '@/components/combat/encounter/CombatBoard';
import { DeckPlayLine } from '@/components/deck/DeckOpenCard';
import { rewardCardVMs } from '@/state/presenters/combat-encounter.engine';
import type { DeckCardVM } from '@/state/presenters/deck.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';

const FACE_W = 140;
const FACE_H = Math.round(FACE_W * 1.43);

export function DeckCardDetail({ card }: { card: DeckCardVM }) {
    const styles = useStyles();
    // No stats passed: the face prints authored numbers, as the lines do.
    const face = useMemo(() => rewardCardVMs([card.cardId])[0], [card.cardId]);
    return (
        <View style={styles.root} testID={`deck-detail-${card.cardId}`}>
            {face !== undefined && (
                <View testID="deck-detail-face">
                    <CombatCardFace card={face} width={FACE_W} height={FACE_H} />
                </View>
            )}
            <View style={styles.lines}>
                <Text style={styles.name}>{card.name}</Text>
                {card.lines.map((line, i) => (
                    <DeckPlayLine key={`${line.label}-${i}`} line={line} index={i} onVoid />
                ))}
                {card.stacksText !== null && <Text style={styles.footnote}>{card.stacksText}</Text>}
            </View>
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    // The top padding keeps the face's corner pill off the text above.
    root: { flexDirection: 'row', gap: 14, alignItems: 'flex-start', paddingTop: 10 },
    lines: { flex: 1, gap: 8 },
    name: { fontFamily: TYPE_ROLES.cardName.fontFamily, fontSize: 18, lineHeight: 23, color: AXM.parchment },
    footnote: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 13, lineHeight: 18, color: AXM.bone },
}));
