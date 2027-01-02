/**
 * The wooden shelf the fight's dice land on, and how dice are laid out on it.
 *
 * `DiceShelf` draws the board and nothing else, in code, as a stand-in: a
 * painted picture takes its place here with no other change. It lies behind
 * the row of dice it is given room under; a die stands on it, and a die that
 * missed is drawn as a hole in it by `CombatDie`.
 *
 * All measures are for a tray die (`TRAY_DIE_SIZE`) and scale with the die.
 */

import React from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Polygon, Stop } from 'react-native-svg';

import { HUE } from '@/theme/axm';
import { combatDieFootprint } from './CombatDie';
import { RASTER_LAYER } from './rasterLayer';
import { useFightSlate } from './SlateFightParts';

/** A tray die's front face, in points, and a banked one's on its small shelf. */
export const TRAY_DIE_SIZE = 47;
export const BANKED_DIE_SIZE = 34;
/** Banked dice stand further apart: each has its BANKED mark under it. */
export const BANKED_DIE_GAP = 36;
/** The gap between two dice, and the least it shrinks to before a row breaks. */
const DIE_GAP = 14;
const DIE_GAP_MIN = 4;
/** The room kept clear at each side of the screen. */
const SHELF_EDGE = 8;
/** How far the board reaches past the first die's face and the last one's, how
 *  far it leans, and where its back and front edges lie down the die's box. */
const LEFT = 15;
const RIGHT = 26;
const LEAN = 20;
const BACK = 32;
const FRONT = 69;

/** The board's drawn width for `n` dice of `size` set `gap` apart. */
export function shelfWidth(n: number, size: number, gap: number): number {
    const k = size / TRAY_DIE_SIZE;
    return (LEFT + RIGHT + LEAN) * k + (n - 1) * (combatDieFootprint(size).width + gap) + size;
}

/**
 * The width a centred row of `n` dice takes with its board's overhang counted
 * the same each side: the board reaches `LEFT` before the row but more past it,
 * so the wider reach is kept clear on both sides.
 */
export function shelfReach(n: number, size: number, gap: number): number {
    const k = size / TRAY_DIE_SIZE;
    const row = n * combatDieFootprint(size).width + (n - 1) * gap;
    const right = shelfWidth(n, size, gap) - row - LEFT * k;
    return row + 2 * Math.max(LEFT * k, right);
}

/**
 * Lay `dice` out in shelves that fit the screen: one shelf, its dice closer
 * together when there are more than the usual four, and a second shelf only
 * when even that would run off the screen.
 */
export function shelfRows<T>(dice: readonly T[], screenW: number, size = TRAY_DIE_SIZE): { dice: T[]; gap: number }[] {
    const room = screenW - SHELF_EDGE * 2;
    let per = Math.max(1, dice.length);
    while (per > 1 && shelfReach(per, size, DIE_GAP_MIN) > room) per -= 1;
    const rows: { dice: T[]; gap: number }[] = [];
    for (let i = 0; i < dice.length; i += per) {
        const row = dice.slice(i, i + per);
        const spare = row.length > 1 ? (room - shelfReach(row.length, size, 0)) / (row.length - 1) : DIE_GAP;
        rows.push({ dice: row, gap: Math.min(DIE_GAP, spare) });
    }
    return rows;
}

/** The board under `n` dice, placed from the first die's box. */
export const DiceShelf = React.memo(function DiceShelf({ n, size, gap }: { n: number; size: number; gap: number }) {
    // On slate the board is a slab of the theme's stone, cut to the same shape.
    const slate = useFightSlate();
    const wood = slate
        ? { deep: slate.stone.bevel, lit: slate.stone.face, rim: slate.stone.edge, grain: slate.stone.bevel }
        : { deep: HUE.shelfWoodDeep, lit: HUE.shelfWood, rim: HUE.shelfRim, grain: HUE.shelfGrain };
    const k = size / TRAY_DIE_SIZE;
    const w = shelfWidth(n, size, gap);
    const h = (FRONT - BACK) * k;
    const lean = LEAN * k;
    // The grain runs along the board, each line leaning with it.
    const grain = [0.24, 0.47, 0.71].map((t) => `M ${lean * (1 - t) + 3} ${h * t} L ${w - lean * t - 3} ${h * t}`).join(' ');
    return (
        <View
            pointerEvents="none"
            style={{ position: 'absolute', left: -LEFT * k, top: BACK * k, width: w, height: h }}
            testID="combat-dice-shelf"
            {...RASTER_LAYER}
        >
            <Svg width={w} height={h}>
                <Defs>
                    <LinearGradient id="axmShelfWood" x1="0" y1="0" x2="0" y2="1">
                        <Stop offset="0" stopColor={wood.deep} />
                        <Stop offset="1" stopColor={wood.lit} />
                    </LinearGradient>
                </Defs>
                <Polygon
                    points={`${lean},0.75 ${w - 0.75},0.75 ${w - lean},${h - 0.75} 0.75,${h - 0.75}`}
                    fill="url(#axmShelfWood)" stroke={wood.rim} strokeWidth={1} strokeLinejoin="round"
                />
                <Path d={grain} stroke={wood.grain} strokeWidth={0.8} opacity={0.7} />
            </Svg>
        </View>
    );
});
