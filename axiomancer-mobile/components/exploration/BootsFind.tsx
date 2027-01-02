/**
 * BootsFind — the finding of a pair of boots, offered beside a stop's own
 * event: a one-row strip that opens a panel naming what the pair gives and
 * takes. Draws nothing where no other pair stands.
 */

import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

import { BrassButton } from '@/components/experience/BrassButton';
import { BootsPicture } from '@/components/exploration/BootsPicture';
import { SlateNo, SlatePanel, SlateRow, SlateText, SlateYes } from '@/components/slate';
import { useSlateOn } from '@/theme/slate';
import { useGameActions, useGameState } from '@/state/GameStoreProvider';
import {
    BOOTS_LEAVE_LABEL,
    BOOTS_STRIP_HINT,
    BOOTS_SWAP_NOTE,
    BOOTS_TAKE_LABEL,
    bootsBenefitLine,
    bootsPriceLine,
    bootsStripLabel,
} from '@/state/presenters/boots.copy';
import { selectBootsFindVM } from '@/state/presenters/boots.engine';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';

export function BootsFind({ style }: { style?: StyleProp<ViewStyle> }) {
    const styles = useStyles();
    const boots = useGameState((s) => s.boots);
    const world = useGameState((s) => s.world);
    const vm = useMemo(() => selectBootsFindVM({ boots, world }), [boots, world]);
    const actions = useGameActions();
    const [open, setOpen] = useState(false);
    const slate = useSlateOn();

    if (vm === null) return null;
    const close = () => setOpen(false);
    const take = () => {
        close();
        actions.swapBoots();
    };

    if (slate) {
        return (
            <View style={[styles.wrap, styles.slateWrap, style]}>
                <SlateRow
                    label={bootsStripLabel(vm.name)}
                    left={<BootsPicture boots={vm.boots} size={36} testID="boots-strip-picture" />}
                    right={<SlateText role="eyebrow" size={16}>{BOOTS_STRIP_HINT}</SlateText>}
                    onPress={() => setOpen(true)}
                    testID="boots-strip"
                />
                <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
                    <View style={styles.scrim}>
                        <SlatePanel style={styles.slatePanel} testID="boots-panel">
                            <ScrollView contentContainerStyle={styles.body}>
                                <SlateText role="title" style={styles.centre}>{vm.name}</SlateText>
                                {vm.boots !== 'own' && (
                                    <View style={styles.picture}>
                                        <BootsPicture boots={vm.boots} size={144} testID="boots-picture" />
                                    </View>
                                )}
                                {vm.finding !== null && (
                                    <SlateText role="entry" size={18} style={styles.centre} testID="boots-finding">{vm.finding}</SlateText>
                                )}
                                {vm.benefit !== null && (
                                    <SlateText role="rules" size={16} testID="boots-benefit">{bootsBenefitLine(vm.benefit)}</SlateText>
                                )}
                                {vm.price !== null && (
                                    <SlateText role="rules" size={16} testID="boots-price">{bootsPriceLine(vm.price)}</SlateText>
                                )}
                                <SlateText role="rules" size={15} tone="quiet">{BOOTS_SWAP_NOTE}</SlateText>
                            </ScrollView>
                            <SlateYes label={BOOTS_TAKE_LABEL} onPress={take} testID="boots-take" />
                            <SlateNo label={BOOTS_LEAVE_LABEL} onPress={close} testID="boots-leave" />
                        </SlatePanel>
                    </View>
                </Modal>
            </View>
        );
    }

    return (
        <View style={[styles.wrap, style]}>
            <Pressable
                style={styles.strip}
                onPress={() => setOpen(true)}
                accessibilityRole="button"
                accessibilityLabel={bootsStripLabel(vm.name)}
                testID="boots-strip"
            >
                <BootsPicture boots={vm.boots} size={36} testID="boots-strip-picture" />
                <Text style={styles.stripText}>{bootsStripLabel(vm.name)}</Text>
                <Text style={styles.stripHint}>{BOOTS_STRIP_HINT}</Text>
            </Pressable>
            <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
                <View style={styles.scrim}>
                    <View style={styles.panel} testID="boots-panel">
                        <ScrollView contentContainerStyle={styles.body}>
                            <Text style={styles.title}>{vm.name}</Text>
                            {vm.boots !== 'own' && (
                                <View style={styles.picture}>
                                    <BootsPicture boots={vm.boots} size={144} testID="boots-picture" />
                                </View>
                            )}
                            {vm.finding !== null && (
                                <Text style={styles.finding} testID="boots-finding">{vm.finding}</Text>
                            )}
                            {vm.benefit !== null && (
                                <Text style={styles.term} testID="boots-benefit">{bootsBenefitLine(vm.benefit)}</Text>
                            )}
                            {vm.price !== null && (
                                <Text style={styles.term} testID="boots-price">{bootsPriceLine(vm.price)}</Text>
                            )}
                            <Text style={styles.note}>{BOOTS_SWAP_NOTE}</Text>
                        </ScrollView>
                        <BrassButton
                            label={BOOTS_TAKE_LABEL}
                            align="center"
                            place="K-01"
                            onPress={take}
                            testID="boots-take"
                        />
                        <BrassButton label={BOOTS_LEAVE_LABEL} align="center" place="K-01" onPress={close} testID="boots-leave" />
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    wrap: { marginVertical: 4 },
    slateWrap: { marginHorizontal: 8 },
    slatePanel: { width: '100%', maxWidth: 520, maxHeight: '100%', alignSelf: 'center', gap: 8 },
    centre: { textAlign: 'center' },
    strip: {
        minHeight: 44,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        paddingHorizontal: 14,
        backgroundColor: AXM.bg,
        borderWidth: 1,
        borderColor: AXM.ash,
    },
    stripText: { flex: 1, fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 16, color: AXM.parchment },
    stripHint: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 16, color: AXM.sulfur },
    scrim: { flex: 1, justifyContent: 'center', padding: 16, backgroundColor: HUE.black },
    panel: {
        width: '100%',
        maxWidth: 520,
        maxHeight: '100%',
        alignSelf: 'center',
        gap: 8,
        padding: 14,
        backgroundColor: AXM.bg,
        borderWidth: 1,
        borderColor: AXM.ash,
    },
    body: { gap: 10, paddingBottom: 8 },
    title: { fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 29, lineHeight: 36, color: AXM.sulfur, textAlign: 'center' },
    picture: { alignItems: 'center' },
    finding: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 18, lineHeight: 26, color: AXM.parchment, textAlign: 'center' },
    term: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 16, lineHeight: 23, color: AXM.parchment },
    note: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 15, lineHeight: 21, color: AXM.bone },
}));
