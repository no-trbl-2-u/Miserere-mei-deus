/**
 * The Accordion (T's core UI idea, DESIGN.md section 7) — collapsible
 * panel at the bottom of the room scene.
 *
 * Collapsed: display number + room name strip. Expanded: the
 * Sophist's narration ("what you see"), the act riddle, the Pocket
 * (fragments as chips — reorderable only at gate/center socket UIs,
 * so here they are read-only), and Ask the Sophist (three hint tiers,
 * prices in real coin — real-units-or-no-number rule).
 *
 * All strings arrive on the VM (Hard Rule #8).
 */

import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { useSlateInk } from '@/components/people/SlateScene';
import { SlatePiece, SlateRow, SlateText } from '@/components/slate';
import { a11yLines } from '@/state/presenters/a11y-labels';
import { LABYRINTH_COPY } from '@/state/presenters/labyrinth.engine';
import type { LabyrinthRoomVM } from '@/state/presenters/labyrinth.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';

interface LabyrinthAccordionProps {
    room: LabyrinthRoomVM;
    onBuyHint: (tier: 1 | 2 | 3) => void;
    /** Latest hint line bought (shown under the tier buttons). */
    hintLine: string | null;
    onSettleDebt: (() => void) | null;
}

export function LabyrinthAccordion({
    room,
    onBuyHint,
    hintLine,
    onSettleDebt,
}: LabyrinthAccordionProps) {
    const styles = useStyles();
    const [expanded, setExpanded] = useState(false);
    const ink = useSlateInk();
    const slate = ink !== null;

    return (
        <View style={[styles.wrap, slate && styles.wrapStone]} testID="labyrinth-accordion">
            {slate && <SlatePiece piece="k1-panel" />}
            <Pressable
                onPress={() => setExpanded((e) => !e)}
                style={styles.strip}
                testID="labyrinth-accordion-toggle"
                accessibilityRole="button"
                accessibilityLabel={`${room.display} ${room.name}`}
                accessibilityState={{ expanded }}
            >
                <Text style={[styles.stripNumber, ink?.stone.words]}>{room.display}</Text>
                <Text style={[styles.stripName, ink?.stone.title]} numberOfLines={1}>{room.name}</Text>
                <Text style={[styles.stripChevron, ink?.stone.words]}>{expanded ? '▾' : '▴'}</Text>
            </Pressable>

            {expanded && (
                <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
                    <Text style={[styles.sectionLabel, ink?.stone.quiet]}>{LABYRINTH_COPY.narrationLabel}</Text>
                    <Text style={[styles.narration, ink?.stone.words]}>{room.narration}</Text>

                    <Text style={[styles.sectionLabel, ink?.stone.quiet]}>{LABYRINTH_COPY.riddleLabel}</Text>
                    <Text style={[styles.riddle, ink?.stone.words]}>{room.riddle}</Text>

                    <Text style={[styles.sectionLabel, ink?.stone.quiet]}>{LABYRINTH_COPY.pocketLabel}</Text>
                    {room.pocket.length === 0 ? (
                        <Text style={[styles.pocketEmpty, ink?.stone.words]}>{LABYRINTH_COPY.pocketEmpty}</Text>
                    ) : (
                        <View style={styles.chipRow}>
                            {room.pocket.map((chip, i) => (
                                <View key={`${chip.word}-${i}`} style={[styles.chip, slate && styles.chipStone]}>
                                    {slate && <SlatePiece piece="k2-tag" scale={0.1} />}
                                    <Text style={[styles.chipWord, ink?.stone.words]}>{chip.word}</Text>
                                    <Text style={[styles.chipSource, ink?.stone.quiet]}>{chip.source}</Text>
                                </View>
                            ))}
                        </View>
                    )}

                    <Text style={[styles.sectionLabel, ink?.stone.quiet]}>{LABYRINTH_COPY.hintsLabel}</Text>
                    <Text style={[styles.debtLine, ink?.stone.quiet]}>{room.debtLine}</Text>
                    {room.hints.map((hint) => slate ? (
                        <SlateRow
                            key={hint.tier}
                            label={hint.label}
                            detail={hint.desc}
                            right={<SlateText role="count" size={13} tone={hint.affordable ? 'words' : 'quiet'}>{`${hint.price} ${LABYRINTH_COPY.hintPriceSuffix}`}</SlateText>}
                            disabled={!hint.affordable}
                            onPress={() => onBuyHint(hint.tier)}
                            accessibilityLabel={a11yLines(hint.label, hint.desc, `${hint.price} ${LABYRINTH_COPY.hintPriceSuffix}`)}
                            style={styles.hintStone}
                            testID={`labyrinth-hint-${hint.tier}`}
                        />
                    ) : (
                        <Pressable
                            key={hint.tier}
                            onPress={() => hint.affordable && onBuyHint(hint.tier)}
                            style={[styles.hintRow, !hint.affordable && styles.hintRowDisabled]}
                            testID={`labyrinth-hint-${hint.tier}`}
                            accessibilityRole="button"
                            accessibilityLabel={a11yLines(hint.label, hint.desc, `${hint.price} ${LABYRINTH_COPY.hintPriceSuffix}`)}
                            accessibilityState={{ disabled: !hint.affordable }}
                        >
                            <View style={styles.hintText}>
                                <Text style={styles.hintLabel}>{hint.label}</Text>
                                <Text style={styles.hintDesc}>{hint.desc}</Text>
                            </View>
                            <Text style={styles.hintPrice}>
                                {hint.price} {LABYRINTH_COPY.hintPriceSuffix}
                            </Text>
                        </Pressable>
                    ))}
                    {hintLine !== null && (
                        <Text style={[styles.hintLine, ink?.stone.words]} testID="labyrinth-hint-line">{hintLine}</Text>
                    )}

                    {room.settle && (
                        <>
                            <Text style={[styles.sectionLabel, ink?.stone.quiet]}>{LABYRINTH_COPY.settleLabel}</Text>
                            <Text style={[styles.narration, ink?.stone.words]}>
                                {room.settle.outstanding === 0
                                    ? LABYRINTH_COPY.settleNothingOwed
                                    : LABYRINTH_COPY.settleLine(
                                        room.settle.outstanding,
                                        room.settle.pricePerPoint,
                                    )}
                            </Text>
                            {room.settle.canAfford && onSettleDebt && (slate ? (
                                <SlateRow label={LABYRINTH_COPY.settleButton} onPress={onSettleDebt} centred testID="labyrinth-settle" />
                            ) : (
                                <Pressable
                                    onPress={onSettleDebt}
                                    style={styles.settleButton}
                                    testID="labyrinth-settle"
                                    accessibilityRole="button"
                                    accessibilityLabel={LABYRINTH_COPY.settleButton}
                                >
                                    <Text style={styles.settleButtonText}>
                                        {LABYRINTH_COPY.settleButton}
                                    </Text>
                                </Pressable>
                            ))}
                        </>
                    )}
                </ScrollView>
            )}
        </View>
    );
}

/** What slate's thicker strip adds to the collapsed accordion's height, in points: what floats over it moves up by this. */
export const STONE_STRIP_EXTRA = 12;

const useStyles = makeStyles((AXM) => ({
    wrap: {
        borderTopWidth: 2,
        borderTopColor: AXM.ash,
        backgroundColor: AXM.panelBg,
    },
    wrapStone: { borderTopColor: 'transparent', backgroundColor: 'transparent', paddingHorizontal: 8, paddingTop: 4, paddingBottom: 6 },
    chipStone: { borderColor: 'transparent', paddingHorizontal: 14 },
    hintStone: { marginBottom: 6 },
    strip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 10,
        gap: 10,
    },
    stripNumber: {
        fontFamily: TYPE_ROLES.bigNumber.fontFamily,
        fontSize: 24,
        color: AXM.sulfur,
    },
    stripName: {
        flex: 1,
        fontFamily: TYPE_ROLES.mapName.fontFamily,
        fontSize: 17,
        color: AXM.parchment,
    },
    stripChevron: {
        fontFamily: TYPE_ROLES.chip.fontFamily,
        fontSize: 17,
        color: AXM.bone,
    },
    body: {
        // The accordion floats over the scene — it may cover most of it
        // when expanded (T's call: "the accordion can go over the screen").
        maxHeight: 460,
    },
    bodyContent: {
        paddingHorizontal: 14,
        paddingBottom: 16,
    },
    sectionLabel: {
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: 13,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: AXM.bone,
        marginTop: 12,
        marginBottom: 4,
    },
    narration: {
        fontFamily: TYPE_ROLES.narration.fontFamily,
        fontSize: 16,
        lineHeight: 23,
        color: AXM.parchment,
    },
    riddle: {
        fontFamily: TYPE_ROLES.narration.fontFamily,
        fontSize: 16,
        lineHeight: 23,
        fontStyle: 'italic',
        color: AXM.sulfur,
    },
    pocketEmpty: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 15,
        color: AXM.bone,
    },
    chipRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
    },
    chip: {
        borderWidth: 1,
        borderColor: AXM.rust,
        paddingHorizontal: 8,
        paddingVertical: 4,
        alignItems: 'center',
    },
    chipWord: {
        fontFamily: TYPE_ROLES.chip.fontFamily,
        fontSize: 16,
        color: AXM.parchment,
    },
    chipSource: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 13,
        color: AXM.bone,
    },
    debtLine: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 13,
        color: AXM.rust,
        marginBottom: 6,
    },
    hintRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: AXM.ash,
        padding: 8,
        marginBottom: 6,
    },
    hintRowDisabled: {
        opacity: 0.45,
    },
    hintText: {
        flex: 1,
    },
    hintLabel: {
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: 15,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: AXM.parchment,
    },
    hintDesc: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 13,
        color: AXM.bone,
    },
    hintPrice: {
        fontFamily: TYPE_ROLES.count.fontFamily,
        fontSize: 13,
        color: AXM.sulfur,
    },
    hintLine: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 15,
        fontStyle: 'italic',
        color: AXM.parchment,
        marginTop: 4,
    },
    settleButton: {
        marginTop: 8,
        borderWidth: 1,
        borderColor: AXM.sulfur,
        paddingVertical: 8,
        alignItems: 'center',
    },
    settleButtonText: {
        fontFamily: TYPE_ROLES.button.fontFamily,
        fontSize: 16,
        letterSpacing: TYPE_ROLES.button.letterSpacing,
        color: AXM.sulfur,
    },
}));
