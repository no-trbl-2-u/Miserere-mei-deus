/**
 * The small pictures on a flat hazard card: its numbers with a step or a lamp,
 * what else a half does, the place for its die, and the arrow or lock on a
 * played one. Pictures only; the half's spoken label says the words.
 */

import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import type { HazardColor, HazardDieKind } from '@mechanics';

import { hazardSignedNumber, type HazardCardEffect } from '@/state/presenters/hazard.engine';
import { HUE, TYPE_ROLES } from '@/theme/axm';

import { DieGlyph } from '../glyphs';
import { CARD_INK, COST_INK, DIE, TYPE_INK } from '../palette';
import { RoadLampIcon, RoadStepIcon } from '../road/RoadPieces';

/** A digit of the count face, and a minus, per point of size, with a little slack. */
export const DIGIT_EM = 0.54;
/** A step or lamp beside its number, and the gap between two numbers, per point of size. */
const ICON = 0.86;
const VALUE_GAP = 0.4;

const numberFace = (size: number, color: string) => ({
    fontFamily: TYPE_ROLES.count.fontFamily,
    fontSize: size,
    lineHeight: size * 1.1,
    color,
});

// ---------------------------------------------------------------------------
// The numbers
// ---------------------------------------------------------------------------

type Value = { kind: 'force' | 'escape'; amount: number };

const valuesOf = (force: number, escape: number): Value[] =>
    [{ kind: 'force' as const, amount: force }, { kind: 'escape' as const, amount: escape }].filter((v) => v.amount !== 0);

/** How wide a half's numbers draw at a size. */
export function valuesWidth(force: number, escape: number, size: number): number {
    const values = valuesOf(force, escape);
    const each = values.map((v) => hazardSignedNumber(v.amount).length * DIGIT_EM + ICON);
    return (each.reduce((a, b) => a + b, 0) + Math.max(0, values.length - 1) * VALUE_GAP) * size;
}

/** The numbers, each with its step or lamp; a cost keeps its minus and its own ink. */
export function HalfValues({ force, escape, size }: { force: number; escape: number; size: number }) {
    return (
        <View style={{ flexDirection: 'row', gap: VALUE_GAP * size }}>
            {valuesOf(force, escape).map(({ kind, amount }) => {
                const ink = amount < 0 ? COST_INK : TYPE_INK[kind];
                return (
                    <View key={kind} style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={numberFace(size, ink)}>{hazardSignedNumber(amount)}</Text>
                        <View style={{ width: ICON * size, alignItems: 'flex-end' }}>
                            {kind === 'force' ? <RoadStepIcon size={0.78 * size} color={ink} /> : <RoadLampIcon size={0.78 * size} color={ink} />}
                        </View>
                    </View>
                );
            })}
        </View>
    );
}

// ---------------------------------------------------------------------------
// A small flat die, and the place for one
// ---------------------------------------------------------------------------

export function FlatDie({ kind, size }: { kind: HazardDieKind; size: number }) {
    const d = DIE[kind];
    const blank = kind === 'hex';
    return (
        <View
            style={{
                width: size, height: size, borderRadius: size * 0.12, borderWidth: 1.3, alignItems: 'center', justifyContent: 'center',
                backgroundColor: blank ? HUE.hzHex : d.bg, borderColor: blank ? HUE.hzHexLite : d.c,
            }}
        >
            <DieGlyph kind={d.glyph} size={size * 0.68} color={d.lite} />
        </View>
    );
}

/** The dashed place a die goes, in the card's colour; `die` fills it. */
export function DiePlace({ kind, die, size }: { kind: HazardColor; die: HazardDieKind | null; size: number }) {
    if (die) return <FlatDie kind={die} size={size} />;
    const d = DIE[kind];
    return (
        <View
            style={{
                width: size, height: size, borderRadius: size * 0.12, borderWidth: 1.7, borderStyle: 'dashed',
                borderColor: d.c, backgroundColor: 'rgba(255,255,255,0.35)', alignItems: 'center', justifyContent: 'center',
            }}
        >
            <DieGlyph kind={d.glyph} size={size * 0.62} color={d.dark} />
        </View>
    );
}

// ---------------------------------------------------------------------------
// What else a half does
// ---------------------------------------------------------------------------

/** A digit or a plus in an effect, per point of size. */
export const PLUS_EM = 0.62;
/** A die's face, a drawn card and the gaps between them, per point of size. */
const FACE = 0.94;
const SHEET = 0.62;
const EFFECT_GAP = 0.4;

/** One effect as a row of parts, so its width and its drawing never disagree. */
type Part =
    | { part: 'text'; text: string }
    | { part: 'die'; kind: HazardDieKind }
    | { part: 'sheets'; count: number }
    | { part: 'turn' }
    | { part: 'arrow' };

export function effectParts(fx: HazardCardEffect): Part[] {
    const die = (kind: HazardDieKind): Part => ({ part: 'die', kind });
    switch (fx.kind) {
        case 'draw':
            return [{ part: 'text', text: `+${fx.count}` }, { part: 'sheets', count: Math.min(2, fx.count) }];
        case 'convert':
            return [die('hex'), { part: 'arrow' }, die(fx.die ?? 'gold'), ...(fx.all ? [{ part: 'text', text: '+' } as const, die(fx.die ?? 'gold')] : [])];
        case 'gainDie':
            return [{ part: 'text', text: fx.count > 1 ? `+${fx.count}` : '+' }, fx.die ? die(fx.die) : { part: 'turn' }];
        case 'reroll':
            return Array.from({ length: fx.count }, () => ({ part: 'turn' as const }));
        case 'recast':
            return [{ part: 'turn' }, { part: 'turn' }];
    }
}

function partWidth(p: Part): number {
    switch (p.part) {
        case 'text':
            return p.text.length * PLUS_EM;
        case 'die':
        case 'turn':
            return FACE;
        case 'sheets':
            return SHEET + (p.count - 1) * 0.34 + 0.1;
        case 'arrow':
            return 0.8;
    }
}

const PART_GAP = 0.1;

/** How wide a half's effects draw at a size. */
export function effectsWidth(effects: readonly HazardCardEffect[], size: number): number {
    const each = effects.map((fx) => {
        const parts = effectParts(fx);
        return parts.reduce((w, p) => w + partWidth(p), 0) + (parts.length - 1) * PART_GAP;
    });
    return (each.reduce((a, b) => a + b, 0) + Math.max(0, effects.length - 1) * EFFECT_GAP) * size;
}

function EffectPart({ p, size }: { p: Part; size: number }) {
    const width = partWidth(p) * size;
    const stroke = { stroke: CARD_INK, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
    switch (p.part) {
        case 'text':
            return <Text style={[numberFace(size, CARD_INK), { width, textAlign: 'center' }]}>{p.text}</Text>;
        case 'die':
            return <FlatDie kind={p.kind} size={FACE * size} />;
        case 'arrow':
            return (
                <Svg width={width} height={size} viewBox="0 0 16 20">
                    <Path d="M2 10H14M10 6L14 10L10 14" {...stroke} strokeWidth={2.2} />
                </Svg>
            );
        case 'turn':
            return (
                <Svg width={width} height={width} viewBox="0 0 20 20">
                    <Rect x={1} y={1} width={18} height={18} rx={2.4} fill={HUE.hzNameInk} stroke={CARD_INK} strokeWidth={1.6} strokeDasharray="3.4 2.4" />
                    <Path d="M14.4 7.4A5.3 5.3 0 1 0 15 12M15 4.8V8.2H11.6" {...stroke} strokeWidth={1.8} />
                </Svg>
            );
        case 'sheets':
            return (
                <Svg width={width} height={size} viewBox={`0 0 ${20 * partWidth(p)} 20`}>
                    {Array.from({ length: p.count }, (_, j) => (
                        <G key={j} transform={`translate(${1 + j * 6.8} ${1.4 - j * 0.6})`}>
                            <Rect width={12} height={17.4} rx={1.6} fill={HUE.hzNameInk} stroke={CARD_INK} strokeWidth={1.6} />
                            <Path d="M2.8 6H9.2M2.8 10H9.2" {...stroke} strokeWidth={1.2} opacity={0.6} />
                        </G>
                    ))}
                </Svg>
            );
    }
}

export function HalfEffects({ effects, size }: { effects: readonly HazardCardEffect[]; size: number }) {
    return (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: EFFECT_GAP * size }}>
            {effects.map((fx, i) => (
                <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: PART_GAP * size }}>
                    {effectParts(fx).map((p, j) => <EffectPart key={j} p={p} size={size} />)}
                </View>
            ))}
        </View>
    );
}

// ---------------------------------------------------------------------------
// The mark on a played card, and the pile
// ---------------------------------------------------------------------------

/** An arrow says the card can come back, a lock that it cannot. */
export function PlayedBadge({ locked, size }: { locked: boolean; size: number }) {
    return (
        <Svg width={size} height={size} viewBox="-9 -9 18 18" testID={locked ? 'hazard-badge-lock' : 'hazard-badge-back'}>
            <Circle r={8} fill={HUE.hzPlate} stroke={HUE.roadGain} strokeWidth={1.4} />
            {locked ? (
                <>
                    <Rect x={-3.6} y={-1} width={7.2} height={5.2} rx={1} fill={HUE.roadGain} />
                    <Path d="M-2.3 -1V-2.6A2.3 2.3 0 0 1 2.3 -2.6V-1" fill="none" stroke={HUE.roadGain} strokeWidth={1.4} />
                </>
            ) : (
                <Path d="M-3.4 -1.4H1.6A2.6 2.6 0 0 1 1.6 3.8H-1M-1 -4L-3.6 -1.4L-1 1.2" fill="none" stroke={HUE.roadGain} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
            )}
        </Svg>
    );
}

/** The back of the cards still to draw. */
export function CardBack({ height }: { height: number }) {
    return (
        <Svg width={(height * 38) / 50} height={height} viewBox="0 0 38 50">
            <Rect x={3.6} y={0.6} width={34} height={46} rx={3} fill={HUE.hzPlate} stroke={HUE.hzBackLine} />
            <Rect x={0.7} y={3.3} width={34} height={46} rx={3} fill={HUE.hzBack} stroke={HUE.hzBackEdge} strokeWidth={1.3} />
            <Rect x={3.7} y={6.3} width={28} height={40} rx={1.5} fill="none" stroke={HUE.hzBackLine} />
        </Svg>
    );
}
