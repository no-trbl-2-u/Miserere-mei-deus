/**
 * A REFLECT line carries its turns, and every small face prints all of it: the
 * rows its letters take are no more than the face's line clamp, and no more
 * than the ledger holds.
 */
import { withAllProviders } from '@/test-utils/withAllProviders';
import React from 'react';
import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { cardLibrary } from '@mechanics';

import { CombatCardFace } from '@/components/combat/encounter/CombatBoard';
import { rewardCardVMs } from '@/state/presenters/combat-encounter.engine';
import {
    PAID_LINE_LEADING, PAID_LINE_MEASURED_FLOOR, paidLineCube, paidLineLead, paidLinePrintedRoom, paidLinePrintedRows,
} from '@/state/presenters/paid-line.engine';

const idOf = (name: string) => cardLibrary.find((c) => c.name === name)!.id;
const REFLECT_CARDS = ([['Mirror Barb', 3], ['Riposte', 3], ['Turn the Blow', 2], ['Polished Shell', 2]] as const)
    .flatMap(([name, levels]) => ['', '+', '++'].slice(0, levels).map((up) => [`${name}${up}`, `${idOf(name)}${up}`]));
const FACES: [number, number][] = [[80, 118], [92, 135], [100, 147], [111, 163], [112, 165], [120, 176]];
/** The small face's ledger height, in px. */
const LEDGER_H = 42;

describe.each(FACES)('a %ix%i face', (width, height) => {
    it.each(REFLECT_CARDS)('%s prints its whole REFLECT line', (_name, id) => {
        const [card] = rewardCardVMs([id!]);
        render(withAllProviders(<CombatCardFace card={card!} width={width} height={height} />).tree);
        const line = screen.getByTestId('combat-card-face-paid-line');
        const size = StyleSheet.flatten(line.props.style).fontSize as number;
        const lead = paidLineLead(paidLineCube(width < 112));
        const rows = paidLinePrintedRows(card!.face.paidLine, size, paidLinePrintedRoom(width, lead, size));
        expect(size).toBeGreaterThanOrEqual(PAID_LINE_MEASURED_FLOOR);
        expect(line.props.numberOfLines).toBeGreaterThanOrEqual(rows);
        expect(rows * Math.round(size * PAID_LINE_LEADING)).toBeLessThanOrEqual(LEDGER_H);
    });
});
