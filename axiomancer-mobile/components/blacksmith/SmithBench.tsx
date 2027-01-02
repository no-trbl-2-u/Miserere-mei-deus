/**
 * SmithBench: all four dice open on the smith's bench, under the strip that
 * says what the two trades are and what they cost. A tap on a standing face
 * works it where it lies: a dark one is honed, a bright one tempered.
 *
 * Inputs: `dice` and `trades` (the presenter's), `layout` (the sizes from
 * `benchLayout`), `onWork(color, place, verb)` (a tap that counts),
 * `onExplain(kind)` (a hold). Output: the strip and the bench.
 *
 * A face just honed ignores a touch for half a second, so a double tap never
 * tempers it by mistake.
 */

import React, { useRef } from 'react';
import { Text, View } from 'react-native';

import { AxmIcon } from '@/components/icons/AxmIcon';
import { BenchFace, FaceArt } from '@/components/blacksmith/BenchFace';
import {
    BENCH_DIE_COL, BENCH_FACE_GAP, BENCH_ROW_PAD, BENCH_STRIP_H, type BenchLayout,
} from '@/components/blacksmith/bench-layout';
import { SmithDie } from '@/components/blacksmith/SmithDie';
import { useSlateInk } from '@/components/people/SlateScene';
import type { DieGearColor } from '@mechanics';
import type { BlacksmithDieVM, BlacksmithFaceKind, BlacksmithTradeVM } from '@/state/presenters/blacksmith.engine';
import { STANCE_COLORS } from '@/state/presenters/combat-encounter.engine';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';
import { useGround, useInks, useTheme } from '@/theme/slate';

/** How long a face just honed ignores a touch, in milliseconds. */
export const HONE_REST_MS = 500;

/** The strip's faces, in points. */
const STRIP_FACE = 26;

const hueOf = (color: DieGearColor): string => STANCE_COLORS[color] ?? HUE.fallbackGrey;

/** One trade: the face it takes, the face it gives, the price. */
function Trade({ trade }: { trade: BlacksmithTradeVM }) {
    const styles = useStyles();
    const AXM = usePalette();
    const ink = useSlateInk();
    // Slate: the price turns the theme's red when the purse is short.
    const short = useTheme().bars.foe;
    // A finished trade takes the quiet ink in slate, and never fades its words.
    const priceInk = ink && (trade.finished ? ink.ground.quiet : trade.short ? { color: short } : ink.ground.words);
    const [from, to]: readonly [BlacksmithFaceKind, BlacksmithFaceKind] = trade.verb === 'hone'
        ? ['MISS', 'MANA']
        : ['MANA', 'BOON'];
    return (
        <View
            style={[styles.trade, trade.finished && !ink && styles.tradeFinished]}
            accessible
            accessibilityLabel={trade.a11yLabel}
            testID={`blacksmith-trade-${trade.verb}`}
        >
            <View style={[styles.tradeFaces, trade.finished && ink && styles.tradeFinished]} testID={`blacksmith-trade-${trade.verb}-faces`}>
                <FaceArt kind={from} color={HUE.dieHeart} size={STRIP_FACE} />
                <Text style={[styles.arrow, ink?.ground.words]}>→</Text>
                <FaceArt kind={to} color={HUE.dieHeart} size={STRIP_FACE} />
            </View>
            <Text
                style={[styles.price, trade.short && styles.priceShort, priceInk]}
                testID={`blacksmith-trade-${trade.verb}-price`}
            >
                {trade.price}
            </Text>
            <AxmIcon name="action-coin" size={14} color={priceInk?.color ?? (trade.short ? AXM.blood : AXM.sulfur)} />
        </View>
    );
}

/** The holes a die's BOON faces fill. */
function Holes({ die }: { die: BlacksmithDieVM }) {
    const styles = useStyles();
    const ink = useSlateInk();
    const ground = useGround('people');
    const line = useInks('ground').quiet;
    const holeStone = ink && { borderColor: line, backgroundColor: ground };
    return (
        <View style={styles.holes} accessible accessibilityLabel={die.holesA11y} testID={`blacksmith-die-${die.color}-holes`}>
            {Array.from({ length: die.holes }, (_, i) => (
                <View key={i} style={[styles.hole, holeStone]} testID={`blacksmith-die-${die.color}-hole-${i}`}>
                    {i < die.filled && <Text style={[styles.holeFill, ink?.ground.words]}>✦</Text>}
                </View>
            ))}
        </View>
    );
}

export interface SmithBenchProps {
    dice: readonly BlacksmithDieVM[];
    trades: readonly BlacksmithTradeVM[];
    layout: BenchLayout;
    onWork: (color: DieGearColor, place: number, verb: 'hone' | 'temper') => void;
    onExplain: (kind: BlacksmithFaceKind) => void;
}

export function SmithBench({ dice, trades, layout, onWork, onExplain }: SmithBenchProps) {
    const styles = useStyles();
    /** When each face was last honed. */
    const honedAt = useRef<Record<string, number>>({});

    const work = (die: BlacksmithDieVM, place: number) => {
        const verb = die.faces[place]?.work;
        if (!verb) return;
        const key = `${die.color}:${place}`;
        const now = Date.now();
        const last = honedAt.current[key];
        if (last !== undefined && now - last < HONE_REST_MS) return;
        if (verb === 'hone') honedAt.current[key] = now;
        onWork(die.color, place, verb);
    };

    // Slate has no bench wood: the rows stand on the ground between thin rules.
    const slate = useSlateInk() !== null;
    const rule = useInks('ground').line;
    const bare = slate && { backgroundColor: 'transparent', borderColor: rule };

    return (
        <View style={[styles.bench, bare]} testID="blacksmith-bench">
            <View style={[styles.strip, bare]} testID="blacksmith-strip">
                {trades.map((trade) => <Trade key={trade.verb} trade={trade} />)}
            </View>
            {dice.map((die) => (
                <View key={die.color} style={[styles.row, { height: layout.row }, slate && { borderColor: rule }]} testID={`blacksmith-die-${die.color}`}>
                    <View style={styles.die}>
                        <SmithDie color={die.color} size={34} testID={`blacksmith-die-${die.color}-cube`} />
                    </View>
                    <View style={styles.dieFaces}>
                        <View style={styles.head}>
                            <Text style={[styles.name, { color: hueOf(die.color) }]}>{die.label}</Text>
                            <Holes die={die} />
                        </View>
                        <View style={styles.faces}>
                            {die.faces.map((face, place) => (
                                <BenchFace
                                    key={place}
                                    face={face}
                                    color={hueOf(die.color)}
                                    size={layout.face}
                                    onWork={() => work(die, place)}
                                    onExplain={() => onExplain(face.kind)}
                                    testID={`blacksmith-die-${die.color}-face-${place}`}
                                />
                            ))}
                        </View>
                    </View>
                </View>
            ))}
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    bench: { backgroundColor: HUE.benchWood, borderTopWidth: 1, borderColor: AXM.sulfurMed },
    strip: {
        height: BENCH_STRIP_H,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-evenly',
        backgroundColor: HUE.benchPlace,
    },
    trade: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    tradeFinished: { opacity: 0.4 },
    tradeFaces: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    arrow: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 16, color: AXM.parchment },
    price: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 17, color: AXM.sulfur, marginLeft: 3 },
    priceShort: { color: AXM.blood },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: BENCH_ROW_PAD,
        borderBottomWidth: 1,
        borderColor: HUE.benchGrain,
        overflow: 'hidden',
    },
    die: { width: BENCH_DIE_COL },
    dieFaces: { flexShrink: 0 },
    head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 22 },
    name: { fontFamily: TYPE_ROLES.smallTitle.fontFamily, fontSize: 18, lineHeight: 24, letterSpacing: TYPE_ROLES.smallTitle.letterSpacing },
    holes: { flexDirection: 'row', gap: 4 },
    hole: {
        width: 18,
        height: 18,
        borderRadius: 9,
        borderWidth: 1,
        borderColor: AXM.sulfur,
        backgroundColor: HUE.badgeInk,
        alignItems: 'center',
        justifyContent: 'center',
    },
    holeFill: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, lineHeight: 17, color: AXM.parchment },
    faces: { flexDirection: 'row', gap: BENCH_FACE_GAP },
}));
