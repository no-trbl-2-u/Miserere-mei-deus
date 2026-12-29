/**
 * CombatBoard — the dice stand on a shelf.
 *
 *   1. `shelfRows`: every die is whole on a 360 and a 390 wide phone, however
 *      many there are.
 *   2. On the board: a banked die has a small shelf of its own; a GHOST and an
 *      X die stand with the thrown ones; each can be dragged or read as before.
 *   3. No line on the board says that FREE plays still work.
 */

import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { afterAll, beforeAll, describe, expect, it, jest } from '@jest/globals';
import { getByGestureTestId } from 'react-native-gesture-handler/jest-utils';

import { rollEncounterDice } from '@mechanics';
import { CombatBoard, type DragController } from '@/components/combat/encounter/CombatBoard';
import { combatDieFootprint } from '@/components/combat/encounter/CombatDie';
import { BANKED_DIE_GAP, BANKED_DIE_SIZE, shelfRows, shelfWidth, TRAY_DIE_SIZE } from '@/components/combat/encounter/DiceShelf';
import { buildCombatViewModel, DEAD_TRAY_COPY, type CombatDieVM, type CombatViewModel } from '@/state/presenters/combat-encounter.engine';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { withAllProviders } from '@/test-utils/withAllProviders';

let phoneWidth = 390;
// `useWindowDimensions` is read off the module object at call time, so
// overriding the export pins the board to a phone's width.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const RN = require('react-native') as Record<string, unknown>;
const realUseWindowDimensions = RN.useWindowDimensions;
beforeAll(() => {
    Object.defineProperty(RN, 'useWindowDimensions', { configurable: true, value: () => ({ width: phoneWidth, height: 844, scale: 3, fontScale: 1 }) });
});
afterAll(() => {
    Object.defineProperty(RN, 'useWindowDimensions', { configurable: true, value: realUseWindowDimensions });
});

describe.each([360, 390])('shelfRows on a %i wide phone', (w) => {
    it.each([1, 2, 3, 4, 5, 6, 8])('%i dice are all there, whole and on the screen', (n) => {
        const dice = Array.from({ length: n }, (_, i) => i);
        const rows = shelfRows(dice, w);
        expect(rows.flatMap((r) => r.dice)).toEqual(dice);
        for (const r of rows) {
            expect(r.gap).toBeGreaterThanOrEqual(0);
            expect(shelfWidth(r.dice.length, TRAY_DIE_SIZE, r.gap)).toBeLessThanOrEqual(w);
            // The dice themselves, set in the middle.
            const row = r.dice.length * combatDieFootprint(TRAY_DIE_SIZE).width + (r.dice.length - 1) * r.gap;
            expect(row).toBeLessThanOrEqual(w);
        }
    });

    it.each([1, 2, 3, 4, 5, 6, 8])('%i dice leave the board the edge margin on both sides of the screen', (n) => {
        const dice = Array.from({ length: n }, (_, i) => i);
        for (const r of shelfRows(dice, w)) {
            // The row is centred; the board reaches 15 before its first die and more past its last.
            const row = r.dice.length * combatDieFootprint(TRAY_DIE_SIZE).width + (r.dice.length - 1) * r.gap;
            const left = (w - row) / 2 - 15;
            const right = (w + row) / 2 + (shelfWidth(r.dice.length, TRAY_DIE_SIZE, r.gap) - row - 15);
            expect(left).toBeGreaterThanOrEqual(8 - 1e-9);
            expect(w - right).toBeGreaterThanOrEqual(8 - 1e-9);
        }
    });

    it('the usual four stand on one shelf, evenly, closer on the narrower phone to keep the board off the edge', () => {
        const rows = shelfRows([1, 2, 3, 4], w);
        expect(rows).toHaveLength(1);
        expect(rows[0]!.dice).toEqual([1, 2, 3, 4]);
        if (w === 390) expect(rows[0]!.gap).toBe(14);
        else expect(rows[0]!.gap).toBeLessThan(14);
        expect(rows[0]!.gap).toBeGreaterThanOrEqual(4);
    });

    it('the most a hand can bank fits the small shelf', () => {
        expect(shelfWidth(2, BANKED_DIE_SIZE, BANKED_DIE_GAP)).toBeLessThanOrEqual(w);
    });
});

it('no dice, no rows', () => {
    expect(shelfRows([], 390)).toEqual([]);
});

describe('five dice', () => {
    const five = [1, 2, 3, 4, 5];

    it('on a 360 and a 390 phone make a shelf of four and a second shelf of one below, at the usual gap', () => {
        for (const w of [360, 390]) {
            const rows = shelfRows(five, w);
            expect(rows.map((r) => r.dice)).toEqual([[1, 2, 3, 4], [5]]);
            expect(rows[1]!.gap).toBe(14);
        }
    });

    it('stand on one shelf, closer together than the usual gap, once the phone is wide enough', () => {
        const rows = shelfRows(five, 430);
        expect(rows).toHaveLength(1);
        expect(rows[0]!.gap).toBeLessThan(14);
        expect(rows[0]!.gap).toBeGreaterThanOrEqual(4);
    });
});

const noopDrag = (): DragController =>
    ({ begin: () => undefined, end: () => undefined, active: null, x: { value: 0 }, y: { value: 0 } } as unknown as DragController);

function renderBoard(patch: (vm: CombatViewModel) => CombatViewModel, stage = false): CombatViewModel {
    const { store, combat } = startRealFight(REAL_FIGHT_FIXTURE, { player: { knownCards: ['grey-strike', 'grey-ward', 'grey-word', 'grey-strike'] }, seed: 16 });
    const vm = patch(buildCombatViewModel(rollEncounterDice(combat).state));
    render(withAllProviders(
        <CombatBoard
            vm={vm} drag={noopDrag()} stagedUids={stage ? [vm.hand[0].uid] : []}
            onApply={jest.fn()} onStage={jest.fn()} onUnstage={jest.fn()} onDiscard={jest.fn()}
            onSignature={jest.fn()} onEndPhase={jest.fn()} onInspect={jest.fn()}
        />,
        { store },
    ).tree);
    return vm;
}

const mixedTray = (vm: CombatViewModel): CombatViewModel => {
    const mk = (id: string, over: Partial<CombatDieVM>): CombatDieVM => ({
        ...vm.dice[0], id, spent: false, isX: false, draggable: true, face: 'mana',
        reserve: undefined, pips: undefined, floating: undefined, cracked: undefined, ...over,
    });
    return { ...vm, dice: [
        mk('hit', {}), mk('missed', { face: 'miss', draggable: false }),
        mk('banked', { reserve: true }), mk('ghost', { face: undefined, floating: true, color: 'wild' }),
        mk('x', { isX: true, color: 'x', draggable: false }),
    ] };
};

describe.each([360, 390])('a mixed tray on a %i wide phone', (w) => {
    it('banks above, and every die is there to drag or read', () => {
        phoneWidth = w;
        renderBoard(mixedTray);
        const inShelf = (shelf: string, id: string) => {
            let node = screen.getByTestId(id).parent;
            while (node && node.props.testID !== shelf) node = node.parent;
            return node !== null;
        };
        expect(inShelf('combat-shelf-banked', 'combat-die-banked')).toBe(true);
        expect(inShelf('combat-shelf-banked', 'combat-reserve-banked')).toBe(true);
        for (const id of ['combat-die-hit', 'combat-die-missed', 'combat-die-ghost', 'combat-die-x-x']) {
            expect(inShelf('combat-shelf-banked', id)).toBe(false);
            expect(screen.getByTestId(id)).toBeTruthy();
        }
        for (const id of ['hit', 'missed', 'banked', 'ghost']) expect(getByGestureTestId(`combat-die-hold-${id}`)).toBeTruthy();
        expect(screen.getByTestId('combat-hole-missed')).toBeTruthy();
    });
});

describe('five dice on the board at 390', () => {
    it('stand on two shelves, one die on the lower', () => {
        phoneWidth = 390;
        renderBoard((vm) => ({ ...vm, dice: Array.from({ length: 5 }, (_, i) => ({ ...vm.dice[0], id: `five-${i}`, spent: false, isX: false, draggable: true, face: 'mana' as const })) }));
        expect(screen.getAllByTestId('combat-dice-shelf')).toHaveLength(2);
        for (let i = 0; i < 5; i++) expect(screen.getByTestId(`combat-die-five-${i}`)).toBeTruthy();
    });
});

describe('no line says that FREE plays still work', () => {
    const allMissed = (vm: CombatViewModel): CombatViewModel =>
        ({ ...vm, dice: vm.dice.map((d) => ({ ...d, face: 'miss' as const, spent: false, isX: false, draggable: false })) });

    it.each(['nothing staged', 'a card staged'])('all missed, %s', (name) => {
        const stage = name === 'a card staged';
        phoneWidth = 390;
        const vm = renderBoard(allMissed, stage);
        for (const d of vm.dice) expect(screen.getByTestId(`combat-hole-${d.id}`)).toBeTruthy();
        expect(screen.queryByText(/still work|no die matches/i)).toBeNull();
        expect(screen.getByTestId('combat-end-consequence').props.children).toBe(DEAD_TRAY_COPY.endConsequence);
    });
});
