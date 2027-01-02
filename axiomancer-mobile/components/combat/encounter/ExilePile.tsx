/**
 * The EXILE pile: a small button beside the deck and discard counts, and the
 * list it opens. The list draws each card as the DECK tab opens it, so it can
 * be read, and its keywords open their gloss over the list.
 *
 * The dock mounts it only while the pile holds a card.
 */

import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { DeckCardDetail } from '@/components/deck/DeckCardDetail';
import { TooltipProvider } from '@/components/tooltip/TooltipProvider';
import type { CombatCardVM } from '@/state/presenters/combat-encounter.engine';
import { openedCardVM } from '@/state/presenters/deck.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';
import { BARE, Stone, useFightSlate } from './SlateFightParts';

export function ExilePile({ cards }: { cards: readonly CombatCardVM[] }) {
    const styles = useStyles();
    const slate = useFightSlate();
    const words = slate && { color: slate.inks.stone.words };
    const [open, setOpen] = useState(false);
    const close = () => setOpen(false);
    const spoken = `EXILE, ${cards.length} ${cards.length === 1 ? 'card' : 'cards'}`;
    return (
        <>
            <Pressable
                style={[styles.button, slate && BARE]}
                testID="combat-exile"
                onPress={() => setOpen(true)}
                accessibilityRole="button"
                accessibilityLabel={spoken}
                // The chip is as short as the VITAE row; the slop makes it a thumb target.
                hitSlop={{ top: 14, bottom: 14, left: 4, right: 8 }}
            >
                {slate ? <Stone scale={0.05} testID="slate-exile" /> : null}
                <Text style={[styles.label, words]} allowFontScaling={false}>EXILE</Text>
                <Text style={[styles.count, words]} allowFontScaling={false} testID="combat-exile-count">{cards.length}</Text>
            </Pressable>
            <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
                {/* A modal draws over the app's tooltip layer, so the list carries its own. */}
                <TooltipProvider>
                    <Pressable
                        style={[styles.backdrop, slate && { backgroundColor: slate.ground.fight }]}
                        onPress={close}
                        testID="combat-exile-backdrop"
                        accessible={false}
                        accessibilityRole="button"
                        accessibilityLabel="Close"
                    />
                    <View style={styles.panelWrap} pointerEvents="box-none">
                        <View style={[styles.panel, slate && BARE]} testID="combat-exile-list">
                            {slate ? <Stone piece="k1-panel" scale={0.18} testID="slate-exile-list" /> : null}
                            <View style={styles.head}>
                                <Text style={[styles.title, slate && { color: slate.inks.stone.title }]} accessibilityRole="header">EXILE {cards.length}</Text>
                                <Pressable
                                    style={styles.close}
                                    onPress={close}
                                    testID="combat-exile-close"
                                    accessibilityRole="button"
                                    accessibilityLabel="Close"
                                >
                                    <Text style={[styles.closeText, words]}>✕</Text>
                                </Pressable>
                            </View>
                            <ScrollView contentContainerStyle={styles.list}>
                                {cards.map((card) => (
                                    <DeckCardDetail key={card.uid} card={openedCardVM(card)} />
                                ))}
                            </ScrollView>
                        </View>
                    </View>
                </TooltipProvider>
            </Modal>
        </>
    );
}

const useStyles = makeStyles((AXM) => ({
    button: {
        flexDirection: 'row', alignItems: 'center', gap: 3, flexShrink: 0, height: 20,
        paddingHorizontal: 4, borderRadius: 3, borderWidth: 1, borderColor: AXM.ash,
    },
    label: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 14, lineHeight: 18, color: AXM.bone },
    count: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, lineHeight: 16, color: AXM.parchment },
    backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: AXM.bg, opacity: 0.85 },
    panelWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 48 },
    panel: {
        width: '100%', maxWidth: 400, maxHeight: '100%',
        backgroundColor: AXM.panelBg, borderWidth: 1, borderColor: AXM.ash,
    },
    head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 14 },
    title: { fontFamily: TYPE_ROLES.sectionHead.fontFamily, fontSize: TYPE_ROLES.sectionHead.fontSize, color: AXM.parchment },
    close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    closeText: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 21, color: AXM.parchment },
    // The top padding keeps the first face's corner pill inside the scroll's edge.
    list: { paddingHorizontal: 14, paddingTop: 8, paddingBottom: 18, gap: 18 },
}));
