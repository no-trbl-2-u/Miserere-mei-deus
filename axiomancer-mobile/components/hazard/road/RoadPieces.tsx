/**
 * The hazard road's two pieces, drawn about their own middle in a 24-point
 * space: a footstep (red) and a lamp (blue). Shape and colour both tell them
 * apart. `RoadStepIcon` and `RoadLampIcon` are the same two for a count or a card.
 */

import React from 'react';
import Svg, { G, Path } from 'react-native-svg';

import { HUE } from '@/theme/axm';

import type { RoadDebt, RoadPiece, RoadPieceState } from './road.geometry';

const SOLE = 'M-1 -11C5 -13 8 -6 6.5 0C5.6 3.6 6 4 5.6 6.4H-3C-3 3 -6 1 -6.4 -4C-6.6 -8 -4 -10.4 -1 -11Z';
const HEEL = 'M-3 8.4H5.4V11A4.1 4 0 0 1 -3 11Z';

/** Earned solid; to come, a dashed gold outline; to go, amber and hollow. */
const STEP_INK: Record<Exclude<RoadPieceState, 'open'>, React.ComponentProps<typeof Path>> = {
    laid: { fill: HUE.roadStep, stroke: HUE.roadStepEdge, strokeWidth: 1.3 },
    gain: { fill: HUE.roadStep, fillOpacity: 0.4, stroke: HUE.roadGain, strokeWidth: 1.7, strokeDasharray: '3 2' },
    loss: { fill: HUE.roadStep, fillOpacity: 0.3, stroke: HUE.roadLoss, strokeWidth: 1.8 },
};

function Step({ state }: { state: Exclude<RoadPieceState, 'open'> }) {
    return (
        <>
            <Path d={SOLE} {...STEP_INK[state]} />
            <Path d={HEEL} {...STEP_INK[state]} />
        </>
    );
}

const LAMP_INK: Record<RoadPieceState, string> = {
    laid: HUE.roadLamp,
    gain: HUE.roadGain,
    loss: HUE.roadLoss,
    open: HUE.roadLampOut,
};

function Lamp({ state, post }: { state: RoadPieceState; post: boolean }) {
    const lit = state === 'laid';
    const ink = LAMP_INK[state];
    const body = lit ? HUE.roadLampBody : HUE.roadLampOutBody;
    const dash = state === 'gain' ? '3 2' : undefined;
    return (
        <>
            {post ? (
                <>
                    <Path d="M0 12V24" stroke={HUE.roadPostEdge} strokeWidth={5} />
                    <Path d="M0 12V24" stroke={HUE.roadPost} strokeWidth={2.6} />
                </>
            ) : null}
            <Path d="M-4 -11A4 4 0 0 1 4 -11" fill="none" stroke={ink} strokeWidth={1.8} />
            <Path d="M-8 -9H8L10 -5H-10Z" fill={body} stroke={ink} strokeWidth={1.4} strokeDasharray={dash} />
            <Path d="M-8 -5H8L7 9H-7Z" fill={lit ? HUE.roadLampPane : HUE.roadNight} stroke={ink} strokeWidth={1.4} strokeDasharray={dash} />
            {lit ? <Path d="M0 -4C3 0 4 2 4 4.4A4 4 0 0 1 -4 4.4C-4 2 -3 0 0 -4Z" fill={HUE.roadLampBody} /> : null}
            <Path d="M-9 9H9V12.6H-9Z" fill={body} stroke={ink} strokeWidth={1.2} strokeDasharray={dash} />
        </>
    );
}

/** A struck piece carries a bar across it, so what would go is told by shape too. */
const Bar = () => <Path d="M-10 9L10 -9" stroke={HUE.roadLoss} strokeWidth={2.6} strokeLinecap="round" />;

/** One piece where the road puts it. A missing step is only its mark, a small ring. */
export function RoadPieceMark({ piece, posts }: { piece: RoadPiece; posts: boolean }) {
    const { kind, state, x, y, scale, turn, mirrored } = piece;
    const id = `hazard-road-${kind}-${piece.index}-${state}`;
    if (kind === 'step' && state === 'open') {
        const r = 2.6 * scale;
        return (
            <Path
                testID={id}
                d={`M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`}
                fill="none" stroke={HUE.roadStepMark} strokeWidth={1.1} opacity={0.65}
            />
        );
    }
    const place = `translate(${x.toFixed(1)} ${y.toFixed(1)})`;
    if (kind === 'step') {
        return (
            <G testID={id} transform={`${place} rotate(${turn.toFixed(1)}) scale(${(mirrored ? -scale : scale).toFixed(3)} ${scale.toFixed(3)})`}>
                <Step state={state as Exclude<RoadPieceState, 'open'>} />
                {state === 'loss' ? <Bar /> : null}
            </G>
        );
    }
    return (
        <G testID={id} transform={`${place} scale(${scale.toFixed(3)})`} opacity={state === 'open' ? 0.85 : 1}>
            <Lamp state={state} post={posts} />
            {state === 'loss' ? <Bar /> : null}
        </G>
    );
}

/** A point owed: the piece lying on its side at the roadside, crossed out. */
export function RoadDebtMark({ debt, index }: { debt: RoadDebt; index: number }) {
    return (
        <G testID={`hazard-road-owed-${debt.kind}-${index}-${debt.state}`} transform={`translate(${debt.x} ${debt.y.toFixed(1)}) scale(0.82)`} opacity={debt.state === 'loss' ? 0.5 : 1}>
            <G transform="rotate(74)">
                {debt.kind === 'step' ? <Step state={debt.state} /> : <Lamp state={debt.state === 'laid' ? 'open' : debt.state} post={false} />}
            </G>
            <Path d="M-9 -9L9 9M9 -9L-9 9" stroke={HUE.roadLoss} strokeWidth={2.8} strokeLinecap="round" />
        </G>
    );
}

export function RoadStepIcon({ size = 18, color = HUE.roadStep }: { size?: number; color?: string }) {
    return (
        <Svg viewBox="0 0 24 24" width={size} height={size}>
            <Path d="M10 1C15 0 17 5 16 9C15 12 15 13 15 15H9C9 12 7 11 7 7C7 3 8 1.4 10 1Z" fill={color} />
            <Path d="M9 17H15V20A3 3 0 0 1 9 20Z" fill={color} />
        </Svg>
    );
}

export function RoadLampIcon({ size = 18, color = HUE.roadLamp }: { size?: number; color?: string }) {
    return (
        <Svg viewBox="0 0 24 24" width={size} height={size}>
            <Path d="M9 4A3 3 0 0 1 15 4" fill="none" stroke={color} strokeWidth={2} />
            <Path d="M6 6H18L19 9H5Z" fill={color} />
            <Path d="M7 10H17L18 20H6Z" fill={color} opacity={0.45} />
            <Path d="M12 11C14 14 15 15 15 17A3 3 0 0 1 9 17C9 15 10 14 12 11Z" fill={color} />
            <Path d="M5 21H19V23H5Z" fill={color} />
        </Svg>
    );
}
