/**
 * The hazard's stakes card (phase ET1b, trimmed by 154.5): one card before the
 * board with the place, the goal and the time (T), the road's step and lamp
 * beside the two goals they stand for, how it plays, and the node's own line.
 * Costs and pay stay in the presenter for the rules. "Face it" leads on.
 */

import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { HazardStakesVM } from '@/state/presenters/hazard-stakes.engine';
import { KitSurface } from '@/components/experience/KitSurface';
import { PLACE_PIECES, lookOf } from '@/components/experience/looks';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';

import { TYPE_INK } from './palette';
import { RoadLampIcon, RoadStepIcon } from './road/RoadPieces';

/** The vellum panel the stakes card wears (H-01). */
const [PANEL] = PLACE_PIECES['H-01'];
const WANTS_KIT = lookOf('H-01') !== 'normal';
const GOAL_PICTURE = 20;
/** The pictures' colours: a card's own inks on vellum, the road's on a dark card. */
const PICTURE_INK = WANTS_KIT ? { step: TYPE_INK.force, lamp: TYPE_INK.escape } : { step: HUE.roadStep, lamp: HUE.roadLamp };

export function StakesCard({ stakes, onFace }: { stakes: HazardStakesVM; onFace: () => void }) {
    const AXM = usePalette();
    const styles = useStyles();
    return (
        <View style={styles.root} testID="hazard-stakes">
            <ScrollView contentContainerStyle={styles.scroll}>
                <KitSurface
                    wear={WANTS_KIT}
                    piece={PANEL}
                    style={[styles.card, WANTS_KIT ? styles.cardKit : [styles.cardPlain, { borderColor: AXM.blood }]]}
                >
                    <Text style={[styles.place, WANTS_KIT && styles.placeKit]} testID="hazard-stakes-place">{stakes.place}</Text>
                    {stakes.storyLine ? (
                        <Text style={[styles.story, WANTS_KIT && styles.valueKit]} testID="hazard-node-line">{stakes.storyLine}</Text>
                    ) : null}
                    {stakes.goalLine ? (
                        <View style={styles.goal} accessible accessibilityLabel={stakes.goalLine} testID="hazard-stakes-goal">
                            {stakes.goalParts.map((part) => (
                                <View key={part.text} style={styles.goalPart}>
                                    {part.picture === 'step' ? <RoadStepIcon size={GOAL_PICTURE} color={PICTURE_INK.step} /> : null}
                                    {part.picture === 'lamp' ? <RoadLampIcon size={GOAL_PICTURE} color={PICTURE_INK.lamp} /> : null}
                                    <Text style={[styles.value, WANTS_KIT && styles.valueKit]}>{part.text}</Text>
                                </View>
                            ))}
                        </View>
                    ) : null}
                    {stakes.timeLine ? (
                        <Text style={[styles.value, WANTS_KIT && styles.valueKit]} testID="hazard-stakes-time">{stakes.timeLine}</Text>
                    ) : null}
                    {stakes.rulesLines?.map((line) => (
                        <Text key={line.id} style={[styles.rules, WANTS_KIT && styles.valueKit]} testID={`hazard-stakes-${line.id}`}>{line.text}</Text>
                    ))}
                    {stakes.unlockLine ? (
                        <Text style={[styles.rules, WANTS_KIT && styles.valueKit]} testID="hazard-puzzle-unlocks">{stakes.unlockLine}</Text>
                    ) : null}
                </KitSurface>
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={stakes.cta}
                    testID="hazard-stakes-face"
                    onPress={onFace}
                    style={[styles.cta, { borderColor: AXM.parchment }]}
                >
                    <Text style={[styles.ctaText, { color: AXM.parchment }]}>{stakes.cta.toUpperCase()} {'›'}</Text>
                </Pressable>
            </ScrollView>
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    root: { flex: 1, backgroundColor: HUE.routeBg },
    scroll: { flexGrow: 1, justifyContent: 'center', padding: 20, gap: 16, maxWidth: 520, width: '100%', alignSelf: 'center' },
    card: { gap: 14 },
    cardPlain: { borderWidth: 1, padding: 18, backgroundColor: HUE.hzRouteRiskBg },
    // Clears the vellum panel's drawn corners (about 26 high, 42 wide).
    cardKit: { paddingVertical: 32, paddingHorizontal: 44 },
    place: { ...TYPE_ROLES.title, color: AXM.parchment },
    placeKit: { color: HUE.hzCardInk },
    value: { ...TYPE_ROLES.sectionHead, color: AXM.parchment },
    story: { ...TYPE_ROLES.rules, fontStyle: 'italic', color: AXM.parchment },
    goal: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 7, rowGap: 2 },
    goalPart: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    rules: { ...TYPE_ROLES.rules, color: AXM.parchment },
    valueKit: { color: HUE.hzCardInk },
    cta: { borderWidth: 1, paddingVertical: 14, alignItems: 'center' },
    ctaText: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 13, letterSpacing: TYPE_ROLES.button.letterSpacing},
}));
