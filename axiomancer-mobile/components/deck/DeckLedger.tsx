/**
 * The DECK tab's ledger: rows under a heading per card type, a painting leading
 * each, a hairline between. A row is the card's name and its copies over two
 * columns: what it does with no die, and with one, the die in its colour beside
 * it. A long line wraps and the row grows with it. A tap opens the row in place;
 * a second tap closes it.
 */

import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { StanceCube } from '@/components/combat/encounter/CombatBoard';
import { DECK_ROW, SLATE_ROWS } from '@/components/deck/deck-columns';
import { DeckCardDetail } from '@/components/deck/DeckCardDetail';
import { DeckGroupHeading, DeckSummaryHeader } from '@/components/deck/DeckSummaryHeader';
import { DeckThumb } from '@/components/deck/DeckThumb';
import { useSlateInk } from '@/components/people/SlateScene';
import { SlatePanel } from '@/components/slate';
import type { DeckCardVM, DeckViewModel } from '@/state/presenters/deck.engine';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';
import { useSlateOn, useTheme } from '@/theme/slate';

/** The two columns' type. */
const LINE_SIZE = 15;
const LINE_H = 20;

export function DeckLedger({ vm }: { vm: DeckViewModel }) {
    const [openId, setOpenId] = useState<string | null>(null);
    const styles = useStyles();
    const slate = useSlateOn();
    const Rows = slate ? SlatePanel : React.Fragment;
    return (
        <View testID="deck-ledger">
            <DeckSummaryHeader vm={vm} />
            {vm.groups.map((group) => (
                <View key={group.key}>
                    <DeckGroupHeading title={group.title} count={group.count} />
                    <Rows {...(slate ? { style: styles.stone, testID: `deck-stone-${group.key}` } : {})}>
                        {group.cards.map((card) => (
                            <Row
                                key={card.cardId}
                                card={card}
                                open={card.cardId === openId}
                                onPress={() => setOpenId(card.cardId === openId ? null : card.cardId)}
                            />
                        ))}
                    </Rows>
                </View>
            ))}
        </View>
    );
}

function Row({ card, open, onPress }: { card: DeckCardVM; open: boolean; onPress: () => void }) {
    const styles = useStyles();
    const bone = card.cardType === 'curse';
    const ink = useSlateInk()?.stone;
    const { line } = useTheme().inks.stone;
    // A Curse keeps its bone card and its ink on every stone.
    const on = bone ? undefined : ink;
    return (
        <View style={[styles.wrap, ink && { borderBottomColor: line }]} testID={`deck-row-${card.cardId}`}>
            <Pressable
                style={[styles.row, bone && styles.boneRow]}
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
                    <View style={styles.nameRow}>
                        <Text style={[styles.name, bone && styles.boneText, on?.words]}>{card.name}</Text>
                        {card.count > 1 && <Text style={[styles.count, bone && styles.boneText, on?.words]}>×{card.count}</Text>}
                    </View>
                    <View style={styles.columns}>
                        <View style={styles.column}>
                            <Text style={[styles.noDie, bone && styles.boneText, on?.quiet]} testID={`deck-no-die-${card.cardId}`}>{card.freeText}</Text>
                        </View>
                        <View style={styles.die}>
                            {card.paidText !== null && <StanceCube color={card.stanceColor} size={DECK_ROW.die} />}
                        </View>
                        <View style={styles.column}>
                            {card.paidText !== null && (
                                <Text style={[styles.withDie, bone && styles.boneText, on?.words]} testID={`deck-with-die-${card.cardId}`}>{card.paidText}</Text>
                            )}
                        </View>
                    </View>
                </View>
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
    stone: { marginHorizontal: SLATE_ROWS.margin, paddingHorizontal: SLATE_ROWS.inset, paddingTop: 10, paddingBottom: 14 },
    wrap: { borderBottomWidth: 1, borderBottomColor: AXM.divider },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: DECK_ROW.gap,
        minHeight: 64,
        paddingVertical: 6,
        paddingHorizontal: DECK_ROW.side,
    },
    mark: { position: 'absolute', left: 0, top: 12, bottom: 12, width: 2 },
    thumb: { width: DECK_ROW.thumb, height: DECK_ROW.thumb },
    words: { flex: 1 },
    nameRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
    name: { flexShrink: 1, fontFamily: TYPE_ROLES.cardName.fontFamily, fontSize: 16, lineHeight: 21, color: AXM.parchment },
    count: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 14, lineHeight: 20, color: AXM.sulfur },
    columns: { flexDirection: 'row', alignItems: 'flex-start' },
    column: { flex: 1 },
    // The die is level with the first row of the line beside it.
    die: { width: DECK_ROW.die, height: LINE_H, justifyContent: 'center', marginLeft: DECK_ROW.between, marginRight: DECK_ROW.dieGap },
    noDie: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: LINE_SIZE, lineHeight: LINE_H, color: AXM.bone },
    withDie: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: LINE_SIZE, lineHeight: LINE_H, color: AXM.parchment },
    detail: { paddingHorizontal: DECK_ROW.side, paddingTop: 4, paddingBottom: 14 },
    // A Curse's row is a bone card, its words in ink.
    boneRow: { backgroundColor: HUE.curseBone },
    boneText: { color: HUE.curseInk },
}));
