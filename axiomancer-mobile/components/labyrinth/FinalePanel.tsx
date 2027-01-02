/**
 * Boss-room pre-fight panel (DESIGN.md section 6 finale doctrine).
 *
 * Warden acts (I/II): a short reckoning + FACE IT. The finale
 * (act III): Borrowed Premise stacks are shown before the fight
 * (softlock-proofing is visible), and when the naming fork is open a
 * free-text input lets the player SPEAK a name — the name itself is
 * never displayed; the player types what they deduced from the ledger
 * signatures. A wrong name costs nothing but the Sophist's contempt.
 */

import React, { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { useSlateInk } from '@/components/people/SlateScene';
import { SlateRow, SlateYes } from '@/components/slate';
import { LABYRINTH_COPY } from '@/state/presenters/labyrinth.engine';
import type { LabyrinthFinaleVM } from '@/state/presenters/labyrinth.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';

interface FinalePanelProps {
    vm: LabyrinthFinaleVM;
    onFight: () => void;
    /** Returns true when the spoken name is taken (act resolves). */
    onSpeakName: (spoken: string) => boolean;
}

export function FinalePanel({ vm, onFight, onSpeakName }: FinalePanelProps) {
    const AXM = usePalette();
    const styles = useStyles();
    const ink = useSlateInk();
    const slate = ink !== null;
    const [spoken, setSpoken] = useState('');
    const [refused, setRefused] = useState(false);

    const speak = () => {
        if (spoken.trim().length === 0) return;
        const taken = onSpeakName(spoken);
        if (!taken) setRefused(true);
    };

    return (
        <View style={[styles.wrap, slate && styles.bare]} testID="labyrinth-finale">
            <Text style={[styles.title, ink?.stone.title]}>{vm.title}</Text>
            <Text style={[styles.intro, ink?.stone.words]}>{vm.intro}</Text>
            {vm.stacksLine !== null && (
                <Text style={[styles.stacks, ink?.stone.words]} testID="labyrinth-finale-stacks">{vm.stacksLine}</Text>
            )}

            {vm.isFinale && (
                <View style={[styles.naming, ink && { borderTopColor: ink.stone.quiet.color }]}>
                    <Text style={[styles.namePrompt, ink?.stone.quiet]}>{vm.namePrompt}</Text>
                    {vm.namingOpen && (
                        <>
                            <TextInput
                                value={spoken}
                                onChangeText={(t) => {
                                    setSpoken(t);
                                    setRefused(false);
                                }}
                                placeholder={LABYRINTH_COPY.finaleNamePlaceholder}
                                placeholderTextColor={ink?.stone.quiet.color ?? AXM.ash}
                                autoCapitalize="characters"
                                autoCorrect={false}
                                style={[styles.nameInput, ink && [styles.nameLine, { color: ink.stone.words.color, borderColor: ink.stone.quiet.color }]]}
                                testID="labyrinth-name-input"
                            />
                            {refused && (
                                <Text style={[styles.refused, ink?.stone.title]} testID="labyrinth-name-refused">
                                    {LABYRINTH_COPY.finaleNameWrong}
                                </Text>
                            )}
                            {slate ? (
                                <SlateRow label={LABYRINTH_COPY.finaleNameSpeak} onPress={speak} centred testID="labyrinth-name-speak" />
                            ) : (
                            <Pressable
                                onPress={speak}
                                style={styles.speakButton}
                                testID="labyrinth-name-speak"
                                accessibilityRole="button"
                                accessibilityLabel={LABYRINTH_COPY.finaleNameSpeak}
                            >
                                <Text style={styles.speakText}>{LABYRINTH_COPY.finaleNameSpeak}</Text>
                            </Pressable>
                            )}
                        </>
                    )}
                </View>
            )}

            {slate ? (
                <SlateYes label={vm.fightLabel} onPress={onFight} testID="labyrinth-finale-fight" />
            ) : (
            <Pressable
                onPress={onFight}
                style={styles.fightButton}
                testID="labyrinth-finale-fight"
                accessibilityRole="button"
                accessibilityLabel={vm.fightLabel}
            >
                <Text style={styles.fightText}>{vm.fightLabel}</Text>
            </Pressable>
            )}
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    wrap: {
        padding: 18,
        borderWidth: 2,
        borderColor: AXM.blood,
        backgroundColor: AXM.panelBg,
        gap: 10,
    },
    // The sheet's stone is the box.
    bare: { borderWidth: 0, backgroundColor: 'transparent' },
    nameLine: { borderWidth: 0, borderBottomWidth: 2 },
    title: {
        fontFamily: TYPE_ROLES.title.fontFamily,
        fontSize: 29,
        color: AXM.parchment,
        textAlign: 'center',
    },
    intro: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 16,
        lineHeight: 23,
        color: AXM.parchment,
    },
    stacks: {
        fontFamily: TYPE_ROLES.count.fontFamily,
        fontSize: 13,
        color: AXM.blood,
    },
    naming: {
        borderTopWidth: 1,
        borderTopColor: AXM.ash,
        paddingTop: 10,
        gap: 8,
    },
    namePrompt: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 15,
        fontStyle: 'italic',
        color: AXM.bone,
    },
    nameInput: {
        borderWidth: 1,
        borderColor: AXM.bone,
        paddingHorizontal: 10,
        paddingVertical: 8,
        fontFamily: TYPE_ROLES.smallTitle.fontFamily,
        fontSize: 19,
        letterSpacing: TYPE_ROLES.smallTitle.letterSpacing,
        color: AXM.sulfur,
    },
    refused: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 15,
        fontStyle: 'italic',
        color: AXM.blood,
    },
    speakButton: {
        borderWidth: 1,
        borderColor: AXM.sulfur,
        paddingVertical: 8,
        alignItems: 'center',
    },
    speakText: {
        fontFamily: TYPE_ROLES.button.fontFamily,
        fontSize: 16,
        letterSpacing: TYPE_ROLES.button.letterSpacing,
        color: AXM.sulfur,
    },
    fightButton: {
        borderWidth: 1,
        borderColor: AXM.blood,
        paddingVertical: 10,
        alignItems: 'center',
    },
    fightText: {
        fontFamily: TYPE_ROLES.button.fontFamily,
        fontSize: 17,
        letterSpacing: TYPE_ROLES.button.letterSpacing,
        color: AXM.blood,
    },
}));
