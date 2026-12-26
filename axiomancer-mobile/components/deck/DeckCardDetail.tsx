/**
 * The opened card on the DECK tab: the combat card face (the one the hand
 * draws) beside its play lines, whose keywords open their gloss.
 */

import React, { useMemo } from 'react';
import { Text, View } from 'react-native';

import { LaneSeal } from '@/components/card/LaneSeal';
import { CombatCardFace } from '@/components/combat/encounter/CombatBoard';
import { DeckPlayLine } from '@/components/deck/DeckPlayLine';
import { rewardCardVMs } from '@/state/presenters/combat-encounter.engine';
import type { DeckCardVM } from '@/state/presenters/deck.engine';
import { cardLane } from '@/state/presenters/lane-set.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';

const FACE_W = 140;
const FACE_H = Math.round(FACE_W * 1.43);
const SEAL = 32;

export function DeckCardDetail({ card }: { card: DeckCardVM }) {
    const styles = useStyles();
    // No stats passed: the face prints authored numbers, as the lines do.
    const face = useMemo(() => rewardCardVMs([card.cardId])[0], [card.cardId]);
    return (
        <View style={styles.root} testID={`deck-detail-${card.cardId}`}>
            {face !== undefined && (
                <View testID="deck-detail-face">
                    <CombatCardFace card={face} width={FACE_W} height={FACE_H} />
                    <LaneSeal laneId={cardLane(card.cardId)?.id} size={SEAL} style={styles.seal} />
                </View>
            )}
            <View style={styles.lines}>
                <Text style={styles.name}>{card.name}</Text>
                {card.lines.map((line, i) => (
                    <DeckPlayLine key={`${line.label}-${i}`} line={line} index={i} />
                ))}
                {card.stacksText !== null && <Text style={styles.footnote}>{card.stacksText}</Text>}
            </View>
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    // The top padding keeps the face's corner pill off the text above.
    root: { flexDirection: 'row', gap: 14, alignItems: 'flex-start', paddingTop: 10 },
    // On the face's lower right corner, inside the gap to the lines and the row's own foot.
    seal: { position: 'absolute', right: -10, bottom: -10 },
    lines: { flex: 1, gap: 8 },
    name: { fontFamily: TYPE_ROLES.cardName.fontFamily, fontSize: 18, lineHeight: 23, color: AXM.parchment },
    footnote: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 13, lineHeight: 18, color: AXM.bone },
}));
