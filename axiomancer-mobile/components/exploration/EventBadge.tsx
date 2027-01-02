import React from 'react';
import { View, Text } from 'react-native';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';
import { ActionIcon } from '@/components/ActionIcon';
import { SectionLabel } from '@/components/SectionLabel';
import { SlatePanel, SlateText } from '@/components/slate';
import { useInks, useSlateOn } from '@/theme/slate';

interface EventBadgeProps {
    eventCallout: {
        iconKey: string;
        title: string;
    };
}

export function EventBadge({ eventCallout }: EventBadgeProps) {
    const styles = useStyles();
    const AXM = usePalette();
    const slate = useSlateOn();
    const inks = useInks('stone');
    if (slate) {
        return (
            <SlatePanel piece="k2-tag" scale={0.15} style={styles.slateCallout}>
                <View style={styles.eventCalloutRow}>
                    <ActionIcon kind={eventCallout.iconKey} size={20} color={inks.words} />
                    <SlateText role="eyebrow">NEW EVENT</SlateText>
                </View>
                <SlateText role="smallTitle" tone="title" size={16}>{eventCallout.title}</SlateText>
            </SlatePanel>
        );
    }
    return (
        <View style={styles.eventCallout}>
            <View style={styles.eventCalloutRow}>
                <ActionIcon kind={eventCallout.iconKey} size={20} color={AXM.blood} />
                <SectionLabel color={AXM.blood}>NEW EVENT</SectionLabel>
            </View>
            <Text style={styles.eventCalloutText}>{eventCallout.title}</Text>
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    eventCallout: {
        position: 'absolute',
        top: 50,
        right: 12,
        width: 130,
        backgroundColor: AXM.bg,
        borderWidth: 1,
        borderColor: AXM.blood,
        padding: 8,
        zIndex: 4,
    },
    slateCallout: { position: 'absolute', top: 50, right: 8, width: 150, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 14, zIndex: 4 },
    eventCalloutRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    eventCalloutText: {
        fontFamily: TYPE_ROLES.smallTitle.fontFamily,
        fontSize: 16,
        color: AXM.parchment,
        marginTop: 2,
        lineHeight: 18,
    },
}));