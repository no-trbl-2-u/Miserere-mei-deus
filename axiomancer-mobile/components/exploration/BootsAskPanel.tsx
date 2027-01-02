import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { KitBackdrop } from '@/components/experience/KitBackdrop';
import { SlateNo, SlatePanel, SlateText, SlateYes } from '@/components/slate';
import { useSlateOn } from '@/theme/slate';
import { INK_SOFT, VELLUM_INK, VELLUM_OXBLOOD } from '@/components/exploration/wildsInk';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';
import {
    BOOTS_ASK_BACK, BOOTS_ASK_HEAD, BOOTS_ASK_USE, BOOTS_MISSED_HEAD, BOOTS_PRICE_HEAD,
} from '@/state/presenters/boots.copy';
import type { BootsAsk } from '@/state/presenters/boots.engine';

interface BootsAskPanelProps {
    ask: BootsAsk;
    onUse: () => void;
    onBack: () => void;
    /** The refusal's words, where saying no costs something. */
    backLabel?: string;
}

/** Asked before a pair is used: what it does, what it costs, what is missed. */
export function BootsAskPanel({ ask, onUse, onBack, backLabel = BOOTS_ASK_BACK }: BootsAskPanelProps) {
    const styles = useStyles();
    const slate = useSlateOn();
    if (slate) {
        return (
            <SlatePanel bleed={{ left: 4, right: 4 }} style={styles.slatePanel} testID="boots-ask">
                <SlateText role="eyebrow" tone="quiet">{BOOTS_ASK_HEAD}</SlateText>
                <SlateText role="smallTitle" tone="title">{ask.name}</SlateText>
                <SlateText role="entry" size={14}>{ask.benefit}</SlateText>
                <SlateText role="eyebrow" tone="quiet">{BOOTS_PRICE_HEAD}</SlateText>
                <SlateText role="rules" size={15} testID="boots-ask-price">{ask.price}</SlateText>
                {ask.missed.length > 0 && (
                    <View testID="boots-ask-missed">
                        <SlateText role="eyebrow" tone="quiet">{BOOTS_MISSED_HEAD}</SlateText>
                        {ask.missed.map((line) => <SlateText key={line} role="rules" size={15}>{line}</SlateText>)}
                    </View>
                )}
                <View style={styles.actions}>
                    <SlateNo label={backLabel} onPress={onBack} testID="boots-ask-back" />
                    <SlateYes label={BOOTS_ASK_USE} size={17} onPress={onUse} testID="boots-ask-use" />
                </View>
            </SlatePanel>
        );
    }
    return (
        <View style={styles.panel} testID="boots-ask">
            <KitBackdrop piece="menu-panel-vellum" />
            <Text style={styles.head}>{BOOTS_ASK_HEAD}</Text>
            <Text style={styles.name}>{ask.name}</Text>
            <Text style={styles.body}>{ask.benefit}</Text>
            <Text style={styles.head}>{BOOTS_PRICE_HEAD}</Text>
            <Text style={styles.cost} testID="boots-ask-price">{ask.price}</Text>
            {ask.missed.length > 0 && (
                <View testID="boots-ask-missed">
                    <Text style={styles.head}>{BOOTS_MISSED_HEAD}</Text>
                    {ask.missed.map((line) => <Text key={line} style={styles.cost}>{line}</Text>)}
                </View>
            )}
            <View style={styles.actions}>
                <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel={backLabel} testID="boots-ask-back" style={styles.button}>
                    <KitBackdrop piece="action-button-vellum" />
                    <Text style={styles.back}>{backLabel}</Text>
                </Pressable>
                <Pressable onPress={onUse} accessibilityRole="button" accessibilityLabel={BOOTS_ASK_USE} testID="boots-ask-use" style={styles.button}>
                    <KitBackdrop piece="action-button-vellum" />
                    <Text style={styles.use}>{BOOTS_ASK_USE}</Text>
                </Pressable>
            </View>
        </View>
    );
}

const useStyles = makeStyles(() => ({
    panel: { alignSelf: 'stretch', marginHorizontal: 8, marginBottom: 8, paddingHorizontal: 44, paddingVertical: 22 },
    slatePanel: { alignSelf: 'stretch', marginHorizontal: 8, marginBottom: 8 },
    head: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, color: VELLUM_OXBLOOD, marginTop: 6 },
    name: { fontFamily: TYPE_ROLES.smallTitle.fontFamily, fontSize: 19, color: VELLUM_INK },
    body: { fontFamily: TYPE_ROLES.narration.fontFamily, fontSize: 14, color: INK_SOFT, marginTop: 2 },
    cost: { fontFamily: TYPE_ROLES.narration.fontFamily, fontSize: 15, color: VELLUM_INK, marginTop: 2 },
    actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 10 },
    button: { minHeight: 36, minWidth: 92, paddingHorizontal: 24, paddingVertical: 8, alignItems: 'center', justifyContent: 'center' },
    back: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 13, letterSpacing: 1, color: VELLUM_INK },
    use: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 13, letterSpacing: 1, color: VELLUM_OXBLOOD },
}));
