/**
 * CombatBoard — tapping the foe's sign (344.1, A1 and A2). The sign is a
 * button; its slip opens under it, a second tap closes it, and so does any
 * touch on the board, a drag or a new turn. The line under the sign is gone.
 */

import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { afterAll, afterEach, beforeAll, describe, expect, it, jest } from '@jest/globals';
import { AccessibilityInfo } from 'react-native';

import { rollEncounterDice, type CombatEncounterState } from '@mechanics';
import { CombatBoard, type DragController } from '@/components/combat/encounter/CombatBoard';
import { SLIP_EDGE, SLIP_LEFT_CLEAR, SLIP_W, slipPlace } from '@/components/combat/encounter/telegraph-place';
import { INTENT_SLIP_COPY } from '@/state/presenters/intent-slip.copy';
import { buildCombatViewModel, INTENT_ICONS, type CombatIntentVM, type CombatViewModel } from '@/state/presenters/combat-encounter.engine';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { withAllProviders } from '@/test-utils/withAllProviders';

const PHONE = { width: 390, height: 844, scale: 3, fontScale: 1 };
// eslint-disable-next-line @typescript-eslint/no-require-imports
const RN = require('react-native') as Record<string, unknown>;
const realUseWindowDimensions = RN.useWindowDimensions;
beforeAll(() => { Object.defineProperty(RN, 'useWindowDimensions', { configurable: true, value: () => PHONE }); });
afterAll(() => { Object.defineProperty(RN, 'useWindowDimensions', { configurable: true, value: realUseWindowDimensions }); });

const dragOf = (active: DragController['active'] = null): DragController =>
    ({ begin: () => undefined, end: () => undefined, active, x: { value: 0 }, y: { value: 0 } } as unknown as DragController);

const { store, combat } = startRealFight(REAL_FIGHT_FIXTURE, { seed: 16 });
const LIVE = rollEncounterDice(combat).state;

function board(vm: CombatViewModel, drag = dragOf()) {
    return withAllProviders(
        <CombatBoard
            vm={vm} drag={drag} stagedUids={[]}
            onApply={jest.fn()} onStage={jest.fn()} onUnstage={jest.fn()} onDiscard={jest.fn()}
            onSignature={jest.fn()} onEndPhase={jest.fn()} onInspect={jest.fn()}
        />,
        { store },
    ).tree;
}

const vmOf = (over: Partial<CombatEncounterState> = {}) => buildCombatViewModel({ ...LIVE, ...over });

function withKind(type: CombatIntentVM['type'], moveName: string | null = null): CombatViewModel {
    const vm = vmOf();
    const meta = INTENT_ICONS[type];
    return { ...vm, enemy: { ...vm.enemy, intent: { ...vm.enemy.intent, type, ...meta, moveName, words: [] } } };
}

const sign = () => screen.getByTestId('combat-intent');
const slip = () => screen.queryByTestId('combat-intent-slip');

describe('A1 — the sign and its slip', () => {
    it.each(['attack', 'defend', 'status', 'danger', 'unknown'] as const)('%s: a tap opens it, a second tap closes it', (type) => {
        render(board(withKind(type)));
        expect(slip()).toBeNull();
        expect(sign().props.accessibilityRole).toBe('button');
        fireEvent.press(sign());
        expect(screen.getByTestId('combat-intent-slip-kind').props.children).toBe(INTENT_ICONS[type].label);
        expect(String(screen.getByTestId('combat-intent-slip-line').props.children).length).toBeGreaterThan(0);
        fireEvent.press(sign());
        expect(slip()).toBeNull();
    });

    it('a DANGER not yet seen gives no name and no word; a seen one gives its name', () => {
        const view = render(board(withKind('danger')));
        fireEvent.press(sign());
        expect(screen.getByText(INTENT_SLIP_COPY.dangerUnseen)).toBeTruthy();
        expect(screen.queryByTestId('combat-intent-slip-name')).toBeNull();
        expect(screen.queryByTestId('combat-intent-slip-words')).toBeNull();
        view.unmount();
        render(board(withKind('danger', 'The Fall')));
        fireEvent.press(sign());
        expect(screen.getByTestId('combat-intent-slip-name').props.children).toBe('The Fall');
    });

    it('any touch on the board closes it, without taking the touch', () => {
        render(board(withKind('attack')));
        fireEvent.press(sign());
        const root = screen.getByTestId('combat-board');
        let took: unknown;
        act(() => { took = root.props.onStartShouldSetResponderCapture(); });
        expect(took).toBe(false);
        expect(slip()).toBeNull();
    });

    it('the touch that closed it on the sign does not open it again', () => {
        render(board(withKind('attack')));
        fireEvent.press(sign());
        act(() => { screen.getByTestId('combat-board').props.onStartShouldSetResponderCapture(); });
        fireEvent.press(sign());
        expect(slip()).toBeNull();
        // The next touch is a new one.
        act(() => { screen.getByTestId('combat-board').props.onStartShouldSetResponderCapture(); });
        fireEvent.press(sign());
        expect(slip()).not.toBeNull();
    });

    it('lifting a card or a die closes it, and so does a new turn', () => {
        const vm = withKind('attack');
        const view = render(board(vm));
        fireEvent.press(sign());
        expect(slip()).not.toBeNull();
        const card = vm.hand[0]!;
        view.rerender(board(vm, dragOf({ type: 'card', from: 'hand', uid: card.uid, card })));
        expect(slip()).toBeNull();
        view.rerender(board(vm));
        fireEvent.press(sign());
        view.rerender(board({ ...vm, turnLabel: 'TURN 9' }));
        expect(slip()).toBeNull();
    });

    it('a foe on the older badge has no button and no slip', () => {
        render(board(withKind('damage')));
        expect(sign().props.accessibilityRole).toBe('text');
        fireEvent.press(sign());
        expect(slip()).toBeNull();
    });
});

describe('what a screen reader hears of the sign and its slip', () => {
    const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
    afterEach(() => { announce.mockClear(); });
    afterAll(() => { announce.mockRestore(); });

    it('the sign names its kind only, says a tap opens the slip, and reports expanded', () => {
        render(board(withKind('attack')));
        expect(sign().props.accessibilityLabel).toBe(`Enemy intent: ${INTENT_ICONS.attack.label}.`);
        expect(sign().props.accessibilityHint).toBe(INTENT_SLIP_COPY.signHint);
        expect(sign().props.accessibilityState).toEqual({ expanded: false });
        fireEvent.press(sign());
        expect(sign().props.accessibilityState).toEqual({ expanded: true });
        fireEvent.press(sign());
        expect(sign().props.accessibilityState).toEqual({ expanded: false });
    });

    it('the slip is spoken once, by the announcement, and the sign\'s own label never repeats it', () => {
        render(board(withKind('attack')));
        expect(announce).not.toHaveBeenCalled();
        fireEvent.press(sign());
        expect(announce).toHaveBeenCalledTimes(1);
        const spoken = String(slip()!.props.accessibilityLabel);
        expect(announce).toHaveBeenCalledWith(spoken);
        // The sign reads the kind; the slip's words are not in it a second time.
        expect(String(sign().props.accessibilityLabel)).not.toContain(String(screen.getByTestId('combat-intent-slip-line').props.children));
        expect(spoken).not.toContain('Enemy intent');
        fireEvent.press(sign());
        expect(announce).toHaveBeenCalledTimes(1);
    });
});

describe('A2 — what the foe holds now', () => {
    const armed = vmOf({ enemyWords: { ward: 6, brittle: 0, leechTurns: 0, leechPotency: 0, unbroken: { barnacle: 1 } } });

    it('stands last on the slip, and the line under the sign is gone', () => {
        render(board(armed));
        expect(screen.getByTestId('combat-effect-enemy-word-unbroken')).toBeTruthy();
        expect(screen.queryByTestId('combat-caption-enemy-word-unbroken')).toBeNull();
        fireEvent.press(sign());
        expect(screen.getByTestId('combat-intent-slip-holding').props.children).toBe('Held now: a BARNACLE if its GUARD holds.');
        expect(String(slip()!.props.accessibilityLabel)).toMatch(/if its GUARD holds\.$/);
    });
});

describe('the slip\'s place', () => {
    const BOARDS: [number, boolean][] = [[390, false], [360, false], [360, true], [375, true], [1280, false], [1280, true]];
    it.each(BOARDS)(
        'at %i wide (boss %s) it is on the board, clear of the runes, its point under the sign', (w, boss) => {
            const p = slipPlace(w, boss);
            expect(p.left).toBeGreaterThanOrEqual(SLIP_LEFT_CLEAR - 0.001);
            expect(p.left + p.width).toBeLessThanOrEqual(w - SLIP_EDGE + 0.001);
            expect(p.width).toBeLessThanOrEqual(SLIP_W);
            expect(p.point).toBeGreaterThan(12);
            expect(p.point).toBeLessThan(p.width - 12);
        },
    );
});
