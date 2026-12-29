/**
 * The DISCARD choice: the hand lifts off the board, a touched card goes. It
 * covers the board, so nothing else there can be pressed, and the hardware back
 * button takes the play back.
 */

import React, { useEffect } from 'react';
import { AccessibilityInfo, Modal, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';
import { DISCARD_PICK_COPY, type CombatCardVM, type DiscardPickVM } from '@/state/presenters/combat-encounter.engine';

const COLUMNS = 3;
const GAP = 8;
const SIDE = 16;
const LIFT_MS = 180;

export function DiscardPicker({ pick, cardSize, renderCard, instant, onPick, onBack }: {
    pick: DiscardPickVM;
    /** The hand card's size; drawn smaller where three would not fit abreast. */
    cardSize: { width: number; height: number };
    renderCard: (card: CombatCardVM, width: number, height: number, pickable: boolean) => React.ReactNode;
    /** Reduced motion: the cards are simply there. */
    instant: boolean;
    onPick: (uid: string) => void;
    onBack: () => void;
}) {
    const styles = useStyles();
    const { width: screenW } = useWindowDimensions();
    const width = Math.min(cardSize.width, Math.floor((screenW - SIDE * 2 - GAP * (COLUMNS - 1)) / COLUMNS));
    const height = Math.round(width * cardSize.height / cardSize.width);
    useEffect(() => { AccessibilityInfo.announceForAccessibility(pick.title); }, [pick.title]);
    return (
        <Modal visible transparent animationType={instant ? 'none' : 'fade'} onRequestClose={onBack}>
            <View style={styles.scrim} testID="combat-discard-pick" accessibilityViewIsModal>
                <Text style={styles.played} numberOfLines={1}>{pick.playedName}</Text>
                <Text style={styles.title} accessibilityRole="header" testID="combat-discard-title">{pick.title}</Text>
                <ScrollView style={styles.scroll} contentContainerStyle={styles.cards}>
                    {pick.cards.map(({ card, pickable, picked }) => (
                        <Animated.View key={card.uid} entering={instant ? undefined : FadeInDown.duration(LIFT_MS)}>
                            <Pressable
                                onPress={() => onPick(card.uid)}
                                disabled={!pickable}
                                style={[styles.card, picked && styles.picked]}
                                testID={`combat-discard-${card.uid}`}
                                accessibilityRole="button"
                                accessibilityState={{ disabled: !pickable, selected: picked }}
                                accessibilityLabel={pickable ? DISCARD_PICK_COPY.pickA11y(card.name) : DISCARD_PICK_COPY.cannotA11y(card.name)}
                            >
                                <View pointerEvents="none">{renderCard(card, width, height, pickable)}</View>
                            </Pressable>
                        </Animated.View>
                    ))}
                </ScrollView>
                <Pressable onPress={onBack} style={styles.back} testID="combat-discard-back" accessibilityRole="button" accessibilityLabel={DISCARD_PICK_COPY.back}>
                    <Text style={styles.backText}>{DISCARD_PICK_COPY.back}</Text>
                </Pressable>
            </View>
        </Modal>
    );
}

const useStyles = makeStyles((AXM) => ({
    scrim: { flex: 1, backgroundColor: 'rgba(4,3,6,0.96)', alignItems: 'center', justifyContent: 'center', paddingVertical: 24 },
    played: { fontFamily: TYPE_ROLES.narration.fontFamily, fontStyle: 'italic', fontSize: 14, color: AXM.bone },
    title: { fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 18, color: AXM.parchment, textAlign: 'center', marginTop: 4, marginBottom: 16 },
    scroll: { flexGrow: 0, alignSelf: 'stretch' },
    // Room above and beside the cards for the badge that stands over a corner: the scroll clips at its edge.
    cards: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: GAP - 6, rowGap: 14, paddingTop: 14, paddingBottom: 6, paddingHorizontal: SIDE - 3 },
    // The border is always there, so choosing a card moves nothing.
    card: { borderWidth: 3, borderRadius: 8, borderColor: 'transparent' },
    picked: { borderColor: AXM.sulfur },
    back: { minHeight: 44, minWidth: 160, marginTop: 20, paddingHorizontal: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: AXM.bone },
    backText: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 16, color: AXM.parchment, letterSpacing: TYPE_ROLES.button.letterSpacing },
}));
