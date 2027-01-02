/**
 * The boss's held title card (the whole reveal for a boss): two gold rules
 * across the top and two across the foot, the eyebrow in spaced gold capitals,
 * the boss's name huge in gold (wrapped, never cut), the place in spaced bone
 * capitals, the LEVEL and VITAE line the ordinary reveal prints, and the boss's
 * painting rising from below on the shared warm ground, with the tap hint
 * below the figure's box so no foot or fin sits under it. One tap anywhere starts the fight;
 * a screen reader reaches it as one button.
 */

import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { RevealGround } from '@/components/combat/encounter/RevealGround';
import { Image } from '@/lib/platform/image';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';
import { useFightSlate } from './SlateFightParts';

export interface BossTitleCardProps {
    readonly name: string;
    readonly place: string;
    readonly eyebrow: string;
    /** The boss's level and the VITAE the fight starts with. */
    readonly level: number;
    readonly vitae: number;
    readonly hint: string;
    readonly art: React.ComponentProps<typeof Image>['source'];
    /** True lands the figure at once (reduced motion). */
    readonly instant: boolean;
    readonly onPress: () => void;
}

function Rules({ testID }: { testID: string }) {
    const styles = useStyles();
    const slate = useFightSlate();
    // On slate the two rules are thin lines of the ground's own, not gold.
    const line = slate && { backgroundColor: slate.inks.ground.line };
    return (
        <View style={styles.rules} testID={testID}>
            <View style={[styles.rule, line]} />
            <View style={[styles.rule, line]} />
        </View>
    );
}

export function BossTitleCard({ name, place, eyebrow, level, vitae, hint, art, instant, onPress }: BossTitleCardProps) {
    const styles = useStyles();
    const slate = useFightSlate();
    const title = slate && { color: slate.inks.ground.title };
    const words = slate && { color: slate.inks.ground.words };
    return (
        <Pressable
            style={[styles.card, slate && { backgroundColor: slate.ground.fight }]}
            onPress={onPress}
            testID="combat-reveal-boss-card"
            accessibilityRole="button"
            accessibilityLabel={`${name}. ${place}. ${eyebrow}. Level ${level}. ${vitae} VITAE. ${hint}`}
        >
            <Rules testID="combat-reveal-boss-rules-top" />
            <Text style={[styles.eyebrow, words]} testID="combat-reveal-boss-eyebrow">{eyebrow}</Text>
            <Text style={[styles.name, title]} testID="combat-reveal-boss-name">{name}</Text>
            <Text style={[styles.place, words]} testID="combat-reveal-boss-place">{place}</Text>
            <Text style={styles.stats} testID="combat-reveal-boss-stats">
                <Text style={[styles.statWord, words]}>LEVEL </Text>
                <Text style={[styles.statNum, words]}>{level}</Text>
                <Text style={[styles.statWord, words]}>{'   '}</Text>
                <Text style={[styles.statNum, words]}>{vitae}</Text>
                <Text style={[styles.statWord, words]}> VITAE</Text>
            </Text>
            <View style={styles.stage} testID="combat-reveal-frame-boss">
                <RevealGround tier="boss" />
                <Animated.View
                    entering={instant ? undefined : FadeInDown.delay(300).duration(600)}
                    style={styles.figureWrap}
                >
                    <Image
                        source={art}
                        style={styles.figure}
                        contentFit="contain"
                        contentPosition="bottom"
                        transition={0}
                        accessibilityLabel={name}
                    />
                </Animated.View>
            </View>
            <Text style={[styles.hint, words]} testID="combat-reveal-boss-hint">{hint}</Text>
            <Rules testID="combat-reveal-boss-rules-foot" />
        </Pressable>
    );
}

const useStyles = makeStyles((AXM) => ({
    card: { flex: 1, backgroundColor: HUE.inkBg, alignItems: 'center', paddingHorizontal: 22, paddingTop: 20, paddingBottom: 20 },
    rules: { alignSelf: 'stretch', gap: 4 },
    rule: { height: 1, backgroundColor: AXM.sulfur },
    eyebrow: { marginTop: 18, fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 15, letterSpacing: 5, color: AXM.sulfur, textTransform: 'uppercase', textAlign: 'center' },
    name: { marginTop: 10, fontFamily: TYPE_ROLES.foeName.fontFamily, fontSize: 53, lineHeight: 60, color: AXM.sulfur, textAlign: 'center' },
    place: { marginTop: 10, fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 14, letterSpacing: 4, color: AXM.bone, textTransform: 'uppercase', textAlign: 'center' },
    stats: { marginTop: 10, textAlign: 'center' },
    statWord: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, color: AXM.bone },
    statNum: { fontFamily: TYPE_ROLES.bigNumber.fontFamily, fontSize: 33, color: AXM.parchment },
    stage: { flex: 1, alignSelf: 'stretch', marginHorizontal: -22, marginTop: 12, minHeight: 0, justifyContent: 'flex-end', alignItems: 'center' },
    figureWrap: { width: '100%', height: '100%', justifyContent: 'flex-end' },
    figure: { width: '100%', height: '100%' },
    hint: { marginTop: 10, marginBottom: 10, minHeight: 44, textAlignVertical: 'center', textAlign: 'center', fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 15, letterSpacing: 2, color: AXM.parchment },
}));
