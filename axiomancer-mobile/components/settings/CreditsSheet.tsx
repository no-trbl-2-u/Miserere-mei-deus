/**
 * CreditsSheet — the modal behind SETTINGS > CREDITS: whose work is in the
 * game, grouped as icons, art, music and fonts.
 *
 * Inputs: `visible`, `onClose` (the CLOSE control, the backdrop and the back
 * gesture all call it). The lines are generated from the tree's licence and
 * provenance records and reach this file through `selectCredits()`.
 */

import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { SlatePopup } from '@/components/menu/SlateMenuParts';
import { SlateNo, SlateText } from '@/components/slate';
import { SETTINGS_COPY, selectCredits } from '@/state/presenters/settings.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';
import { useGround, useSlateOn } from '@/theme/slate';

export interface CreditsSheetProps {
    visible: boolean;
    onClose: () => void;
    testID?: string;
}

export function CreditsSheet({ visible, onClose, testID = 'credits-sheet' }: CreditsSheetProps) {
    const styles = useStyles();
    const slate = useSlateOn();
    const ground = useGround('other');
    const groups = selectCredits();

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} testID={testID}>
            <Pressable
                style={[styles.backdrop, slate && { backgroundColor: ground }]}
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel={SETTINGS_COPY.creditsClose}
                testID={`${testID}-backdrop`}
            />
            <View style={styles.panelWrap} pointerEvents="box-none">
                {slate ? (
                    <SlatePopup style={styles.slatePopup}>
                        <SlateText role="title" size={27}>{SETTINGS_COPY.credits}</SlateText>
                        <ScrollView style={styles.list} contentContainerStyle={styles.listContent} testID={`${testID}-list`}>
                            {groups.map((group) => (
                                <View key={group.id} style={styles.group} testID={`${testID}-group-${group.id}`}>
                                    <SlateText role="eyebrow" tone="title">{group.title}</SlateText>
                                    {group.lines.map((line) => (
                                        <View key={`${line.creator}|${line.licence}`} style={styles.entry} testID={`${testID}-line`}>
                                            <SlateText role="rules" size={16}>{line.creator}</SlateText>
                                            <SlateText role="rules" size={14} tone="quiet">{line.licence}</SlateText>
                                            <SlateText role="rules" size={14} tone="quiet">{line.use}</SlateText>
                                        </View>
                                    ))}
                                </View>
                            ))}
                        </ScrollView>
                        <SlateNo label={SETTINGS_COPY.creditsClose} onPress={onClose} testID={`${testID}-close`} />
                    </SlatePopup>
                ) : (
                <View style={styles.panel}>
                    <Text style={styles.title}>{SETTINGS_COPY.credits}</Text>
                    <ScrollView style={styles.list} contentContainerStyle={styles.listContent} testID={`${testID}-list`}>
                        {groups.map((group) => (
                            <View key={group.id} style={styles.group} testID={`${testID}-group-${group.id}`}>
                                <Text style={styles.heading}>{group.title}</Text>
                                {group.lines.map((line) => (
                                    <View key={`${line.creator}|${line.licence}`} style={styles.entry} testID={`${testID}-line`}>
                                        <Text style={styles.creator}>{line.creator}</Text>
                                        <Text style={styles.detail}>{line.licence}</Text>
                                        <Text style={styles.detail}>{line.use}</Text>
                                    </View>
                                ))}
                            </View>
                        ))}
                    </ScrollView>
                    <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel={SETTINGS_COPY.creditsClose}
                        onPress={onClose}
                        style={styles.closeButton}
                        testID={`${testID}-close`}
                    >
                        <Text style={styles.closeLabel}>{SETTINGS_COPY.creditsClose}</Text>
                    </TouchableOpacity>
                </View>
                )}
            </View>
        </Modal>
    );
}

const useStyles = makeStyles((AXM) => ({
    backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: AXM.bg, opacity: 0.85 },
    panelWrap: { flex: 1, justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 40 },
    panel: {
        flexShrink: 1,
        backgroundColor: AXM.panelBg,
        borderWidth: 1,
        borderColor: AXM.ash,
        borderLeftWidth: 3,
        paddingVertical: 16,
        paddingHorizontal: 16,
        gap: 10,
    },
    title: { fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 27, color: AXM.parchment },
    slatePopup: { flexShrink: 1 },
    list: { flexGrow: 0 },
    listContent: { gap: 16 },
    group: { gap: 10 },
    heading: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 15, letterSpacing: 1.5, color: AXM.sulfur },
    entry: { gap: 1 },
    creator: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 16, color: AXM.parchment },
    detail: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 14, color: AXM.bone },
    closeButton: { borderWidth: 1, borderColor: AXM.ash, borderStyle: 'dashed', paddingVertical: 10, paddingHorizontal: 12, alignItems: 'center', marginTop: 4 },
    closeLabel: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 16, letterSpacing: 1.5, color: AXM.bone },
}));
