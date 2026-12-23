/**
 * The FREE mark on the card face, at the hand, reward and opened sizes: which
 * card wears a split tile, a hexagon, a multiplier or today's pill, what each
 * says to a screen reader, and which PAID amounts are boxed.
 */

import React from 'react';
import { StyleSheet } from 'react-native';
import { describe, expect, it } from '@jest/globals';
import { render, screen, within } from '@testing-library/react-native';
import { CARD_LANES, getCardById, upgradeCard } from '@mechanics';

import { CombatCardFace, HAND_CARD_H, HAND_CARD_W } from '@/components/combat/encounter/CombatBoard';
import { FreeMarkLegend, TILE_W } from '@/components/combat/encounter/FreeFaceMark';
import { rewardCardVMs } from '@/state/presenters/combat-encounter.engine';
import { freeFace } from '@/state/presenters/free-face.engine';
import { HUE } from '@/theme/axm';

const SIZES = [
    { name: 'hand', width: HAND_CARD_W, height: HAND_CARD_H, large: false },
    { name: 'reward', width: 100, height: 147, large: false },
    { name: 'opened', width: 264, height: 378, large: true },
];

const LANE_IDS = [...new Set(CARD_LANES.filter((l) => l.id !== 'grey').flatMap((l) => l.cardIds))]
    .filter((id) => !getCardById(id)!.program?.global);

const idOf = (name: string): string => LANE_IDS.find((id) => getCardById(id)!.name === name)!;
const vmOf = (id: string) => rewardCardVMs([id])[0]!;
const corner = () => screen.getByTestId('combat-card-face-free-corner');
/** The text of every boxed PAID piece, in order. */
const boxed = (): string[] => screen.queryAllByTestId('combat-card-face-paid-pill').map((n) => [n.props.children].flat().join(''));

describe.each(SIZES)('the FREE mark at the $name size', ({ width, height, large }) => {
    const draw = (name: string) => render(<CombatCardFace card={vmOf(idOf(name))} width={width} height={height} large={large} />);

    it('splits a two-keyword line into a dark half and an ivory half, both amounts shown', () => {
        draw('Salve');
        const [left, right] = [screen.getByTestId('free-mark-half-0'), screen.getByTestId('free-mark-half-1')];
        expect(within(left).getByTestId('free-mark-glyph-HEAL')).toBeTruthy();
        expect(within(left).getByTestId('combat-card-face-free-value')).toHaveTextContent('2');
        expect(within(right).getByTestId('free-mark-glyph-DRAW')).toBeTruthy();
        expect(within(right).getByTestId('combat-card-face-free-value')).toHaveTextContent('1');
        expect(StyleSheet.flatten(left.props.style).backgroundColor).toBe(HUE.medallionBg);
        expect(StyleSheet.flatten(right.props.style).backgroundColor).toBe(HUE.markIvory);
        expect(corner().props.accessibilityLabel).toBe('Free: HEAL 2, DRAW 1');
        expect(boxed()).toEqual([]);
    });

    it('keeps the name band clear: the mark is no taller than the pill it replaces', () => {
        draw('Salve');
        const style = StyleSheet.flatten(corner().props.style);
        expect(style.height).toBe(large ? 34 : 26);
        expect(style.top).toBe(large ? -18 : -15);
        expect(style.minWidth).toBeCloseTo(large ? (TILE_W * 34) / 26 : TILE_W);
    });

    it('draws one hexagon for one amount and for either, and boxes what it replaces', () => {
        draw('Brimming');
        expect(within(corner()).getByTestId('free-mark-hexagon')).toBeTruthy();
        expect(screen.getByTestId('combat-card-face-free-value')).toHaveTextContent('4');
        expect(boxed()).toEqual(['10']);
        screen.unmount();
        draw('Cornered');
        expect(screen.getByTestId('combat-card-face-free-value')).toHaveTextContent('3|6');
        expect(boxed()).toEqual(['6', '14']);
    });

    it('draws a multiplier as the glyph with a small hexagon', () => {
        draw('Full Tally');
        expect(within(corner()).getByTestId('free-mark-glyph-DEAL')).toBeTruthy();
        expect(within(corner()).getByTestId('free-mark-hexagon')).toHaveTextContent('½');
        expect(boxed()).toEqual(['=']);
    });

    it("keeps today's pill on a two-amount card and boxes both PAID amounts", () => {
        draw('Transfusion');
        expect(screen.queryByTestId('free-mark-hexagon')).toBeNull();
        expect(screen.getByTestId('combat-card-face-free-glyph')).toBeTruthy();
        expect(boxed()).toEqual(['5', '12']);
    });
});

describe('the mark over every lane card', () => {
    it('boxes exactly the PAID amounts freeFace names, and no other card has a box', () => {
        for (const id of LANE_IDS) {
            const card = vmOf(id);
            const face = freeFace(getCardById(id)!);
            render(<CombatCardFace card={card} width={HAND_CARD_W} height={HAND_CARD_H} />);
            expect({ id, boxed: boxed() }).toEqual({ id, boxed: 'pills' in face ? face.pills.map((p) => p.text) : [] });
            expect({ id, said: corner().props.accessibilityLabel }).toEqual({ id, said: `Free: ${face.freeLine}` });
            screen.unmount();
        }
    });

    it('explains a marked card in the glossary words, and says nothing for a glyph card', () => {
        render(<FreeMarkLegend face={vmOf(idOf('Salve')).face.freeFace} />);
        expect(screen.getByTestId('combat-free-mark-legend')).toHaveTextContent(/SPLIT TILE: /);
        screen.unmount();
        render(<FreeMarkLegend face={vmOf(idOf('Siphon')).face.freeFace} />);
        expect(screen.queryByTestId('combat-free-mark-legend')).toBeNull();
    });

    it('prints a hexagon legend for a drawn hexagon, and none for the undrawn "both amounts" card', () => {
        render(<FreeMarkLegend face={vmOf(idOf('Cornered')).face.freeFace} />);
        expect(screen.getByTestId('combat-free-mark-legend')).toHaveTextContent(/^HEXAGON n\|m: /);
        screen.unmount();
        render(<FreeMarkLegend face={vmOf(idOf('Transfusion')).face.freeFace} />);
        expect(screen.queryByTestId('combat-free-mark-legend')).toBeNull();
    });

    it('colours a changed amount on the mark', () => {
        const id = LANE_IDS.find((i) => {
            const face = freeFace(getCardById(i)!);
            const up = upgradeCard(getCardById(i)!);
            return face.mark === 'tile' && up && (freeFace(up) as typeof face).parts[0].amount !== face.parts[0].amount;
        })!;
        render(<CombatCardFace card={vmOf(upgradeCard(getCardById(id)!)!.id)} width={HAND_CARD_W} height={HAND_CARD_H} changed={{ paid: [], free: true, freeAmounts: [0], ink: HUE.goldAccent }} />);
        const [first, second] = screen.getAllByTestId('combat-card-face-free-value');
        expect(StyleSheet.flatten(first.props.style).color).toBe(HUE.goldAccent);
        expect(StyleSheet.flatten(second.props.style).color).not.toBe(HUE.goldAccent);
    });
});
