/**
 * The head of the victory screen in the slate look: the chapter and the purse,
 * the headline large on a tilted slab that runs past both edges, then what the
 * fight paid at the left and the beaten foe, in its own colours, at the right,
 * standing over the slab's lower edge.
 */

import React from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { FitText } from '@/components/FitText';
import { SlatePiece, SlateText } from '@/components/slate';
import { Image } from '@/lib/platform/image';
import { TYPE_ROLES } from '@/theme/axm';
import { OnSurface, useTheme } from '@/theme/slate';

/** The head's widest, as the screen's other columns are. */
const COLUMN = 420;
/** The slab's tilt, and how far it runs past each edge. */
const TILT = '-4deg';
const BLEED = 24;
/** The first line's size as a share of the column, and the second's. */
const FIRST_SHARE = 0.2;
const REST_SHARE = 0.12;
/** Under this window height the head draws tighter, so the offers stay in view. */
const SHORT = 760;
const SHORT_SCALE = 0.8;
/** How far up the foe stands: over the slab's lower edge, clear of its words. */
const FOE_OVER = 70;

/** The headline's two lines: the word of the end, then what became of the foe. */
export function headlineLines(headline: string): string[] {
    const [first, ...rest] = headline.split(' — ');
    return rest.length ? [`${first} —`, rest.join(' — ')] : [first!];
}

export function VictorySlateHead({ headline, paidLine, chapter, purseLine, foeArt, foeLabel }: {
    headline: string;
    paidLine: string;
    chapter: string;
    purseLine: string;
    foeArt: number;
    foeLabel: string;
}) {
    const theme = useTheme();
    const { width, height } = useWindowDimensions();
    const tight = height < SHORT;
    const k = tight ? SHORT_SCALE : 1;
    const column = Math.min(width, COLUMN);
    const past = (width - column) / 2 + BLEED;
    const [first, rest] = headlineLines(headline);
    const big = Math.round(column * FIRST_SHARE * k);
    const small = Math.round(column * REST_SHARE * k);
    const ground = theme.inks.ground;
    const title = { fontFamily: TYPE_ROLES.title.fontFamily, color: theme.inks.stone.title };
    return (
        <View style={styles.head} testID="combat-victory-band">
            <View style={[styles.column, { width: column }]}>
                <View style={styles.topRow}>
                    <SlateText role="eyebrow" style={styles.chapter} numberOfLines={1} testID="combat-victory-chapter">{chapter}</SlateText>
                    <SlateText role="count" numberOfLines={1} testID="combat-victory-purse">{purseLine}</SlateText>
                </View>
                <View style={[styles.slab, { marginHorizontal: -past, paddingLeft: past + 20, paddingRight: past + 16 }, tight && styles.slabTight]} testID="victory-slab">
                    <SlatePiece piece="k1-panel" />
                    <OnSurface surface="stone">
                        <View accessible accessibilityRole="header" accessibilityLabel={headline} testID="combat-victory-headline">
                            <FitText text={first!} style={[title, { lineHeight: Math.round(big * 1.08) }]} nominal={big} floor={24} />
                            {rest ? <FitText text={rest} style={[title, { lineHeight: Math.round(small * 1.15) }]} nominal={small} floor={20} /> : null}
                        </View>
                    </OnSurface>
                </View>
                <View style={styles.paidRow}>
                    <Text style={[styles.paid, { color: ground.words }]} testID="combat-victory-paid">{paidLine.split(' · ').join('\n')}</Text>
                    <View style={[styles.foe, tight && styles.foeTight]} testID="combat-victory-foe" accessible accessibilityRole="image" accessibilityLabel={foeLabel}>
                        <Image accessible={false} importantForAccessibility="no" accessibilityElementsHidden source={foeArt} style={styles.foeArt} contentFit="contain" contentPosition="top" />
                    </View>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    head: { alignSelf: 'stretch', alignItems: 'center', overflow: 'hidden', paddingBottom: 4 },
    column: { paddingTop: 12 },
    topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, paddingHorizontal: 16, marginBottom: 12 },
    chapter: { flexShrink: 1 },
    // The tilt lifts the right end; the margin keeps it off the row above.
    slab: { marginTop: 10, paddingTop: 16, paddingBottom: 40, transform: [{ rotate: TILT }] },
    slabTight: { marginTop: 4, paddingTop: 10, paddingBottom: 34 },
    paidRow: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 16 },
    paid: { flex: 1, alignSelf: 'center', fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 22, lineHeight: 32 },
    foe: { width: '56%', height: 160, marginTop: -FOE_OVER },
    foeTight: { height: 112, marginTop: -56 },
    foeArt: { width: '100%', height: '100%' },
});
