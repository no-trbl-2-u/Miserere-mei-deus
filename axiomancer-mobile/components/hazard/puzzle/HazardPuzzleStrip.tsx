/**
 * The strip over the dev menu's route pick: the reserve count, the stat-unlock
 * line, and a BACK control to the demo list. Once a route is picked the puzzle
 * board has its own header and clock.
 */

import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { HAZARD_PUZZLE_BACK_LABEL } from '@/state/presenters/hazard-puzzle.copy';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';

import { HZ } from '../palette';

export interface HazardPuzzleStripProps {
    reserveLabel: string;
    /** What the player's stats unlocked on this puzzle. */
    unlockLine: string;
    onBack: () => void;
}

export function HazardPuzzleStrip({ reserveLabel, unlockLine, onBack }: HazardPuzzleStripProps) {
    const styles = useStyles();
    return (
        <View style={styles.root} testID="hazard-puzzle-strip">
            <View style={styles.row}>
                <Pressable
                    onPress={onBack}
                    accessibilityRole="button"
                    accessibilityLabel={HAZARD_PUZZLE_BACK_LABEL}
                    testID="hazard-puzzle-back"
                    style={styles.back}
                >
                    <Text style={styles.backText}>{HAZARD_PUZZLE_BACK_LABEL}</Text>
                </Pressable>
                <Text style={styles.reserve} testID="hazard-puzzle-reserve">
                    {reserveLabel}
                </Text>
            </View>
            <Text style={styles.unlocks} testID="hazard-puzzle-unlocks">
                {unlockLine}
            </Text>
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    root: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: HUE.black,
        borderBottomWidth: 1,
        borderBottomColor: AXM.ash,
        gap: 2,
    },
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
    back: { borderWidth: 1, borderColor: AXM.ash, paddingHorizontal: 10, paddingVertical: 3 },
    backText: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 11, letterSpacing: TYPE_ROLES.button.letterSpacing, color: AXM.bone },
    reserve: { fontFamily: TYPE_ROLES.bigNumber.fontFamily, fontSize: 11, color: HZ.acid },
    unlocks: { fontFamily: TYPE_ROLES.narration.fontFamily, fontStyle: 'italic', fontSize: 12, color: AXM.bone },
}));
