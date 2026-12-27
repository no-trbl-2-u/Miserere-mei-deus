import React from 'react';
import { Pressable, View } from 'react-native';

import { AxmIcon } from '@/components/icons';
import { ERRAND_EYE_LABEL, ERRAND_EYE_LIT_LABEL } from '@/state/presenters/quest.copy';
import { makeStyles, usePalette } from '@/theme/runtime';
import { VELLUM_INK, VELLUM_OXBLOOD } from './wildsInk';

/** The eye's width and height, in points. */
export const EYE_SIZE = 47;
/** How far it stands above the quest card's top edge. */
export const EYE_RISE = 24;

/**
 * The eye on the quest card's corner: touched, it lights lamps along the road
 * to the errand; touched again, it puts them out. Oxblood in a gold ring at
 * rest, gold while the lamps burn. The dock's map tab is an eye too, so this
 * one is told apart by its place, its ring and its colour.
 */
export function ErrandEye({ lit, onPress }: { lit: boolean; onPress: () => void }) {
    const styles = useStyles();
    const AXM = usePalette();
    return (
        <Pressable
            onPress={onPress}
            hitSlop={4}
            accessibilityRole="button"
            accessibilityLabel={lit ? ERRAND_EYE_LIT_LABEL : ERRAND_EYE_LABEL}
            accessibilityState={{ selected: lit }}
            testID="errand-eye"
            style={[styles.eye, lit && styles.eyeLit]}
        >
            <View pointerEvents="none">
                <AxmIcon name="action-eye" size={31} color={lit ? VELLUM_INK : AXM.parchment} />
            </View>
        </Pressable>
    );
}

const useStyles = makeStyles((AXM) => ({
    eye: {
        width: EYE_SIZE,
        height: EYE_SIZE,
        borderRadius: EYE_SIZE / 2,
        borderWidth: 2.5,
        borderColor: AXM.sulfur,
        backgroundColor: VELLUM_OXBLOOD,
        alignItems: 'center',
        justifyContent: 'center',
    },
    eyeLit: { borderColor: AXM.parchment, backgroundColor: AXM.sulfur },
}));
