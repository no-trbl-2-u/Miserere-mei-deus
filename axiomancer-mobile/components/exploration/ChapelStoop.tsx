/**
 * ChapelStoop — the shoes on the rock chapel's step, offered while the player
 * stands there. Stooping shows the line and writes nothing: no store change,
 * no seen flag. Draws nothing on any other node.
 */

import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { BOOTS_CHAPEL_LINE } from '@mechanics';

import { useGameState } from '@/state/GameStoreProvider';
import { CHAPEL_STOOP_LABEL } from '@/state/presenters/defeat-screen.copy';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';

/** The rock chapel's node: its step holds the shoes. */
const CHAPEL_NODE_ID = 'cw-16';

export function ChapelStoop() {
    const styles = useStyles();
    const here = useGameState((s) => s.world?.currentMap?.currentNode === CHAPEL_NODE_ID);
    const [stooped, setStooped] = useState(false);
    useEffect(() => {
        if (!here) setStooped(false);
    }, [here]);

    if (!here) return null;
    return (
        <View style={styles.wrap}>
            {stooped ? (
                <Text style={styles.line} testID="chapel-line">{BOOTS_CHAPEL_LINE}</Text>
            ) : (
                <Pressable
                    style={styles.button}
                    onPress={() => setStooped(true)}
                    accessibilityRole="button"
                    accessibilityLabel={CHAPEL_STOOP_LABEL}
                    testID="chapel-stoop"
                >
                    <Text style={styles.label}>{CHAPEL_STOOP_LABEL}</Text>
                </Pressable>
            )}
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    wrap: { marginVertical: 4, backgroundColor: AXM.bg, borderWidth: 1, borderColor: AXM.ash },
    button: { minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
    label: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 16, color: AXM.sulfur },
    line: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 16,
        lineHeight: 23,
        color: AXM.parchment,
        textAlign: 'center',
        padding: 12,
    },
}));
