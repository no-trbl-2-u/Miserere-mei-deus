/**
 * AscendBar: the gold bar under the pilgrim's stats when there is a level to
 * take or a point to spend.
 *
 * One bar for both: with a point waiting it says how many are unspent, and with
 * enough experience for a level it names the level the tap reaches. The caller
 * mounts it only then, and decides what the tap does.
 */

import React from 'react';
import { Pressable, Text } from 'react-native';

import { ROWS } from '@/components/character/altarpiece';
import { SlateYes } from '@/components/slate';
import { TYPE_ROLES } from '@/theme/axm';
import { mixHex } from '@/theme/palette';
import { makeStyles } from '@/theme/runtime';
import { useSlateOn } from '@/theme/slate';

export interface AscendBarProps {
    /** Unspent stat points; 0 when a level is ready instead. */
    pendingPoints: number;
    /** The level the player's experience reaches. */
    readyLevel: number;
    width: number;
    onPress: () => void;
}

/** What the bar says on its right. */
export function ascendLine(pendingPoints: number, readyLevel: number): string {
    if (pendingPoints > 0) return `${pendingPoints} ${pendingPoints === 1 ? 'point' : 'points'} unspent`;
    return `step into level ${readyLevel}`;
}

export function AscendBar({ pendingPoints, readyLevel, width, onPress }: AscendBarProps) {
    const styles = useStyles();
    const line = ascendLine(pendingPoints, readyLevel);
    const slate = useSlateOn();
    if (slate) {
        return (
            <SlateYes
                label={`✠ ASCEND  ${line} ›`}
                accessibilityLabel={`Ascend: ${line}`}
                onPress={onPress}
                size={18}
                style={{ width, minHeight: ROWS.ascend }}
                testID="ascend-bar"
            />
        );
    }
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Ascend: ${line}`}
            testID="ascend-bar"
            onPress={onPress}
            style={({ pressed }) => [styles.bar, { width }, pressed && styles.pressed]}
        >
            <Text style={styles.title} numberOfLines={1}>✠ ASCEND</Text>
            <Text style={styles.line} numberOfLines={1}>{line} ›</Text>
        </Pressable>
    );
}

const useStyles = makeStyles((AXM) => ({
    bar: {
        height: ROWS.ascend,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        paddingHorizontal: 14,
        backgroundColor: AXM.sulfur,
        borderWidth: 2,
        borderColor: mixHex(AXM.sulfur, AXM.parchment, 0.6),
    },
    pressed: { opacity: 0.85 },
    title: {
        fontFamily: TYPE_ROLES.title.fontFamily,
        fontSize: 23,
        lineHeight: 31,
        letterSpacing: TYPE_ROLES.title.letterSpacing,
        color: AXM.bg,
    },
    line: { flexShrink: 1, fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 16, lineHeight: 23, color: AXM.bg },
}));
