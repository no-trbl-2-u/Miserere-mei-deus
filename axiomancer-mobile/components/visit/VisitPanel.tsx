/**
 * The night visit: the visitor's line, three answers with no word of what they
 * may do, then
 * what happened and a chip for each change. A result that asks the player
 * opens the screen the game already has for that pick (the reward draft, the
 * removal list, the upgrade beads). There is no way out but answering. Hosted
 * by `/rest`; every rule is the engine's (`World/RestVisit`).
 */

import React, { useEffect } from 'react';
import { AccessibilityInfo, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { buildCombatDeck } from '@mechanics';

import { SmithDie } from '@/components/blacksmith/SmithDie';
import { CombatRewardsOverlay } from '@/components/combat/encounter/CombatRewardsOverlay';
import { RemoveCardList } from '@/components/visit/RemoveCardList';
import { BrassButton } from '@/components/experience/BrassButton';
import { SlateScene, useSlateInk } from '@/components/people/SlateScene';
import { ScreenBg } from '@/components/ScreenBg';
import { SlateTag } from '@/components/slate';
import { CardUpgradePicker } from '@/components/upgrade/CardUpgradePicker';
import { useGameActions, useGameState } from '@/state/GameStoreProvider';
import { cardVMsFor } from '@/state/presenters/combat-encounter.engine';
import * as copy from '@/state/presenters/visit.copy';
import type { VisitVM } from '@/state/presenters/visit.engine';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';

/** The panel's widest extent, the rest column's. */
const COLUMN_MAX_WIDTH = 520;

export function VisitPanel({ vm }: { vm: VisitVM }) {
    const styles = useStyles();
    const actions = useGameActions();
    const player = useGameState((s) => s.player);
    const ink = useSlateInk();
    const { answered, ask } = vm;

    const spoken = answered ? [answered.line, answered.finding, ...answered.chips].filter(Boolean).join('. ') : null;
    useEffect(() => {
        if (spoken) AccessibilityInfo.announceForAccessibility(spoken);
    }, [spoken]);

    // The reward draft takes the whole screen, as after a fight.
    if (ask?.kind === 'free-card' && player) {
        return (
            <ScreenBg scrollable={false}>
                <CombatRewardsOverlay
                    ground
                    offers={cardVMsFor(player, [...ask.cardIds])}
                    deck={buildCombatDeck(player)}
                    onPick={(cardId) => actions.pickInVisit(cardId === null ? { skip: true } : { cardId })}
                    upgradeRows={null}
                    laneLine={null}
                />
            </ScreenBg>
        );
    }

    const page = (
            <ScrollView style={ink ? styles.fill : styles.safe} contentContainerStyle={styles.scroll}>
                <View style={styles.column} testID="visit-panel">
                    <Text style={[styles.eyebrow, ink?.ground.quiet]}>{copy.VISIT_EYEBROW}</Text>
                    <Text style={[styles.name, ink?.ground.title]} accessibilityRole="header">{vm.name}</Text>
                    {(!answered || answered.line !== '') && (
                        <Text style={[styles.line, ink?.ground.words]} testID="visit-line">{answered ? answered.line : vm.arriving}</Text>
                    )}

                    {answered?.finding && (
                        <Text style={[styles.line, ink?.ground.words]} testID="visit-finding">{answered.finding}</Text>
                    )}

                    {!answered && (
                        <View style={styles.answers}>
                            {vm.answers.map((a) => (
                                <BrassButton
                                    key={a.id}
                                    label={a.label}
                                    align="center"
                                    accessibilityLabel={a.label}
                                    onPress={() => actions.answerVisit(a.id)}
                                    style={styles.button}
                                    testID={`visit-answer-${a.id}`}
                                />
                            ))}
                        </View>
                    )}

                    {answered && answered.chips.length > 0 && (
                        <View style={styles.chipRow} testID="visit-chips">
                            {answered.chips.map((chip, i) => (
                                ink
                                    ? <SlateTag key={`${chip}-${i}`} label={chip} />
                                    : <Text key={`${chip}-${i}`} style={styles.chip}>{chip}</Text>
                            ))}
                        </View>
                    )}

                    {ask?.kind === 'remove-card' && (
                        <View testID="visit-remove">
                            <Text style={[styles.section, ink?.ground.quiet]}>{copy.VISIT_REMOVE_LABEL}</Text>
                            <RemoveCardList
                                cards={ask.cards}
                                testIDPrefix="visit-remove-card"
                                onPick={(c) => actions.pickInVisit({ cardId: c.cardId })}
                            />
                            <BrassButton
                                slate="no"
                                label={copy.VISIT_REMOVE_STOP_LABEL}
                                align="center"
                                accessibilityLabel={copy.VISIT_REMOVE_STOP_LABEL}
                                onPress={() => actions.pickInVisit({ skip: true })}
                                style={styles.button}
                                testID="visit-remove-stop"
                            />
                        </View>
                    )}

                    {ask?.kind === 'upgrade' && (
                        <CardUpgradePicker rows={ask.rows} onConfirm={(cardId) => actions.pickInVisit({ cardId })} />
                    )}

                    {ask?.kind === 'die' && (
                        <View testID="visit-die">
                            <Text style={[styles.section, ink?.ground.quiet]}>{copy.VISIT_DIE_LABEL}</Text>
                            {ask.dice.map((d) => (
                                <View key={d.die} style={styles.dieRow}>
                                    <SmithDie color={d.die} size={34} testID={`visit-die-${d.die}-cube`} />
                                    <BrassButton
                                        label={d.label}
                                        align="center"
                                        accessibilityLabel={copy.visitDieA11y(d.label)}
                                        onPress={() => actions.pickInVisit({ die: d.die })}
                                        style={styles.dieButton}
                                        testID={`visit-die-${d.die}`}
                                    />
                                </View>
                            ))}
                        </View>
                    )}

                    {ask?.kind === 'sale' && (
                        <View testID="visit-sale">
                            <Text style={[styles.section, ink?.ground.quiet]}>{copy.visitSaleLine(ask.name, ask.price)}</Text>
                            <BrassButton
                                slate="yes"
                                label={copy.VISIT_BUY_LABEL}
                                align="center"
                                disabled={(player?.currency ?? 0) < ask.price}
                                accessibilityLabel={copy.visitBuyA11y(ask.name, ask.price)}
                                onPress={() => actions.pickInVisit({ buy: true })}
                                style={styles.button}
                                testID="visit-buy"
                            />
                            <BrassButton
                                slate="no"
                                label={copy.VISIT_DECLINE_LABEL}
                                align="center"
                                accessibilityLabel={copy.VISIT_DECLINE_LABEL}
                                onPress={() => actions.pickInVisit({ skip: true })}
                                style={styles.button}
                                testID="visit-decline"
                            />
                        </View>
                    )}

                    {answered && !ask && (
                        <BrassButton
                            slate="yes"
                            label={copy.VISIT_CONTINUE_LABEL}
                            align="center"
                            accessibilityLabel={copy.VISIT_CONTINUE_LABEL}
                            onPress={actions.closeVisit}
                            style={styles.button}
                            testID="visit-continue"
                        />
                    )}
                </View>
            </ScrollView>
    );
    return ink
        ? <SlateScene screen="people">{page}</SlateScene>
        : <SafeAreaView style={styles.safe} edges={['top']}>{page}</SafeAreaView>;
}

const useStyles = makeStyles((AXM) => ({
    safe: { flex: 1, backgroundColor: HUE.black },
    fill: { flex: 1 },
    scroll: { padding: 14, paddingBottom: 24, flexGrow: 1 },
    column: { width: '100%', maxWidth: COLUMN_MAX_WIDTH, alignSelf: 'center' },
    eyebrow: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 14, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, color: AXM.bone },
    name: { fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 29, lineHeight: 34, color: AXM.parchment, marginTop: 4 },
    line: { fontFamily: TYPE_ROLES.narration.fontFamily, fontSize: 17, lineHeight: 24, color: AXM.parchment, marginTop: 12 },
    section: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 14, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, color: AXM.bone, marginTop: 16, marginBottom: 6 },
    answers: { marginTop: 8 },
    button: { marginTop: 10 },
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 12 },
    chip: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 14, color: AXM.parchment, borderWidth: 1, borderColor: AXM.ash, paddingHorizontal: 5, paddingVertical: 2 },
    dieRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
    dieButton: { flex: 1 },
}));
