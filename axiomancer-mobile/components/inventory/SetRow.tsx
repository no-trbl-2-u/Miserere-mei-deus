/**
 * The row of sets under the window: All, No set, then a round button with the
 * sign of each set the player holds a piece of. It filters gear only, so it
 * dims while phials, sealed things or stuff are listed; a press there goes
 * back to the gear. Pure presentation over the presenter's options.
 */

import React from 'react';
import { ScrollView, Text, TouchableOpacity } from 'react-native';
import { AxmIcon } from '@/components/icons/AxmIcon';
import { SlateMarker, SlateText } from '@/components/slate';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';
import { useInks, useSlateOn } from '@/theme/slate';
import type { SetFilter, SetRowOption } from '@/state/presenters/inventory.engine';

export const SET_BUTTON_SIZE = 44;
const SIGN_SIZE = 24;

interface SetRowProps {
    options: readonly SetRowOption[];
    selected: SetFilter;
    onSelect: (key: SetFilter) => void;
    dimmed?: boolean;
}

export function SetRow({ options, selected, onSelect, dimmed = false }: SetRowProps) {
    const AXM = usePalette();
    const styles = useStyles();
    const slate = useSlateOn();
    const quiet = useInks('stone').quiet;
    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={[styles.row, dimmed && !slate && styles.rowDimmed]}
            contentContainerStyle={styles.content}
            testID="set-row"
        >
            {options.map((option) => {
                const picked = option.key === selected;
                if (slate) {
                    // A dimmed row keeps its stones and takes the quiet ink; nothing on it is gold.
                    return (
                        <SlateMarker
                            key={option.key}
                            size={SET_BUTTON_SIZE}
                            gold={picked && !dimmed}
                            selected={picked}
                            onPress={() => onSelect(option.key)}
                            accessibilityLabel={option.a11yLabel}
                            testID={`set-${option.key}`}
                            icon={(ink) => {
                                const line = dimmed ? quiet : ink;
                                return option.sign !== null
                                    ? <AxmIcon name={option.sign} size={SIGN_SIZE} color={line} label={option.a11yLabel} />
                                    : <SlateText role="eyebrow" ink={line} style={styles.slateWord} numberOfLines={2}>{option.label.replace(' ', '\n')}</SlateText>;
                            }}
                        />
                    );
                }
                return (
                    <TouchableOpacity
                        key={option.key}
                        accessibilityRole="button"
                        accessibilityLabel={option.a11yLabel}
                        accessibilityState={{ selected: picked }}
                        onPress={() => onSelect(option.key)}
                        style={[styles.button, picked && styles.buttonPicked]}
                        testID={`set-${option.key}`}
                    >
                        {option.sign !== null ? (
                            <AxmIcon name={option.sign} size={SIGN_SIZE} color={picked ? AXM.bg : AXM.parchment} label={option.a11yLabel} />
                        ) : (
                            // One word to a line, so "No set" stands inside the circle.
                            <Text numberOfLines={2} style={[styles.word, picked && styles.wordPicked]}>{option.label.replace(' ', '\n')}</Text>
                        )}
                    </TouchableOpacity>
                );
            })}
        </ScrollView>
    );
}

const useStyles = makeStyles((AXM) => ({
    row: { flexGrow: 0, flexShrink: 0, marginTop: 6 },
    rowDimmed: { opacity: 0.4 },
    content: { paddingHorizontal: 10, gap: 6 },
    button: {
        width: SET_BUTTON_SIZE,
        height: SET_BUTTON_SIZE,
        borderRadius: SET_BUTTON_SIZE / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: AXM.panelBg,
        borderWidth: 1,
        borderColor: AXM.ash,
    },
    slateWord: { lineHeight: 16, textAlign: 'center' },
    buttonPicked: { backgroundColor: AXM.parchment, borderColor: AXM.parchment },
    word: { ...TYPE_ROLES.eyebrow, lineHeight: 16, color: AXM.parchment, textAlign: 'center' },
    wordPicked: { color: AXM.bg },
}));
