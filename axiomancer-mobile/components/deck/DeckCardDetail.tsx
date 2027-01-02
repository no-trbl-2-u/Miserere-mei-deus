/**
 * The opened card on the DECK tab: the combat card face (the one the hand
 * draws) beside its play lines, whose keywords open their gloss.
 */

import React from 'react';
import { Text, View } from 'react-native';

import { LaneSeal, SEAL_OVER_LEDGER } from '@/components/card/LaneSeal';
import { CombatCardFace } from '@/components/combat/encounter/CombatBoard';
import { DeckPlayLine } from '@/components/deck/DeckPlayLine';
import { useSlateInk } from '@/components/people/SlateScene';
import type { DeckCardVM } from '@/state/presenters/deck.engine';
import { cardLane } from '@/state/presenters/lane-set.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';

const FACE_W = 140;
const FACE_H = Math.round(FACE_W * 1.43);
const SEAL = 32;

export function DeckCardDetail({ card }: { card: DeckCardVM }) {
    const styles = useStyles();
    const ink = useSlateInk()?.stone;
    return (
        <View style={styles.root} testID={`deck-detail-${card.cardId}`}>
            <View testID="deck-detail-face">
                <CombatCardFace card={card.face} width={FACE_W} height={FACE_H} />
                <LaneSeal laneId={cardLane(card.cardId)?.id} size={SEAL} style={styles.seal} />
            </View>
            <View style={styles.lines}>
                <Text style={[styles.name, ink?.title]}>{card.name}</Text>
                {card.lines.map((line, i) => (
                    <DeckPlayLine key={`${line.label}-${i}`} line={line} index={i} />
                ))}
                {card.stacksText !== null && <Text style={[styles.footnote, ink?.quiet]}>{card.stacksText}</Text>}
                {card.rule !== null && <Text style={[styles.footnote, ink?.quiet]}>{card.rule}</Text>}
            </View>
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    // The top padding keeps the face's corner pill off the text above.
    root: { flexDirection: 'row', gap: 14, alignItems: 'flex-start', paddingTop: 10 },
    // On the face's right edge, above the PAID line, inside the gap to the lines.
    seal: { position: 'absolute', right: -10, bottom: SEAL_OVER_LEDGER },
    lines: { flex: 1, gap: 8 },
    name: { fontFamily: TYPE_ROLES.cardName.fontFamily, fontSize: 20, lineHeight: 26, color: AXM.parchment },
    footnote: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 15, lineHeight: 21, color: AXM.bone },
}));
