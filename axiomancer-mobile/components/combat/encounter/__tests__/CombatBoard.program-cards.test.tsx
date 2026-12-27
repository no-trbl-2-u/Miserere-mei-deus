/**
 * CombatBoard — program cards (Globals, Curses, SACRIFICE lines).
 *
 * The board half of the presenter test: a staged line the engine refuses
 * names the refusal on its APPLY ribbon and does not commit; an armed
 * "SACRIFICE any amount" line shows an amount stepper and commits the amount
 * chosen; a Global in play is listed and opens its card. Cards are found by
 * what they are, never by id.
 */

import React from 'react';
import { StyleSheet } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { afterEach, describe, expect, it, jest } from '@jest/globals';

import {
    cardLibrary, rollEncounterDice, playCombatCard,
    type Card, type CombatEncounterState,
} from '@mechanics';
import { CombatBoard, X_STEP_MIN_W, type DragController } from '@/components/combat/encounter/CombatBoard';
import { buildCombatViewModel, type CombatViewModel } from '@/state/presenters/combat-encounter.engine';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { withAllProviders } from '@/test-utils/withAllProviders';
import { tapCombatDie } from '@/test-utils/tapCombatDie';

const find = (pred: (c: Card) => boolean): Card => {
    const card = cardLibrary.find((c) => c.program && pred(c));
    if (!card) throw new Error('no library card matches');
    return card;
};
const SACRIFICE_FREE = find((c) => /^SACRIFICE \d+, DEAL/.test(c.program?.free?.text ?? ''));
const X_LINE = find((c) => /SACRIFICE X \(max/.test(c.program?.paid?.text ?? ''));
const GLOBAL = find((c) => c.cardType === 'global');

const noopDrag = (): DragController =>
    ({ begin: () => undefined, end: () => undefined, active: null, x: { value: 0 }, y: { value: 0 } } as unknown as DragController);

const boardCallbacks = () => ({
    onApply: jest.fn(), onStage: jest.fn(), onUnstage: jest.fn(), onDiscard: jest.fn(),
    onSignature: jest.fn(), onEndPhase: jest.fn(), onInspect: jest.fn(),
});

function open(hand: string[], vitae: number): { store: ReturnType<typeof withAllProviders>['store']; s: CombatEncounterState } {
    const { store, combat } = startRealFight(REAL_FIGHT_FIXTURE, {
        player: { baseStats: { heart: 5, body: 5, mind: 5 } },
        deck: [...hand, 'grey-strike', 'grey-ward', 'grey-word'],
        seed: 9,
    });
    const s = rollEncounterDice(combat).state;
    return { store, s: {
        ...s,
        hand: hand.map((cardId, i) => ({ uid: `h${i}`, cardId })),
        player: { ...s.player, health: vitae },
        dice: [{ id: 'w', color: 'wild', state: 'available', temporary: false, face: 'mana' }],
        reserve: [],
    } };
}

function mount(vm: CombatViewModel, staged: string[], store: ReturnType<typeof withAllProviders>['store']) {
    const cbs = boardCallbacks();
    const { tree } = withAllProviders(<CombatBoard vm={vm} drag={noopDrag()} stagedUids={staged} {...cbs} />, { store });
    render(tree);
    return cbs;
}

afterEach(() => { jest.clearAllMocks(); });

describe('CombatBoard — program cards', () => {
    it('a FREE line the engine refuses names the refusal and does not commit', () => {
        const { store, s: opened } = open([SACRIFICE_FREE.id], 2);
        const vm = buildCombatViewModel(opened);
        const cbs = mount(vm, ['h0'], store);
        const ribbon = screen.getByTestId('combat-apply-h0');
        expect(screen.getByText(/below 1 VITAE/)).toBeTruthy();
        fireEvent.press(ribbon);
        expect(cbs.onApply).not.toHaveBeenCalled();
    });

    it('an armed X line shows the amount stepper and commits the amount chosen', async () => {
        const { store, s: opened } = open([X_LINE.id], 100);
        const vm = buildCombatViewModel(opened);
        const cbs = mount(vm, ['h0'], store);
        expect(screen.queryByTestId('combat-x-h0')).toBeNull();
        await tapCombatDie('w');
        expect(screen.getByTestId('combat-x-value-h0').props.children).toBe('1');
        expect(screen.getByTestId('combat-x-label-h0').props.children).toBe('SACRIFICE');
        fireEvent.press(screen.getByTestId('combat-x-more-h0'));
        fireEvent.press(screen.getByTestId('combat-x-more-h0'));
        expect(screen.getByTestId('combat-x-value-h0').props.children).toBe('3');
        expect(screen.getByTestId('combat-x-label-h0').props.children).toBe('SACRIFICE');
        // The picker shows the chosen number; the card's own face prints its
        // whole line, X and its cap included, never a bare "X" value.
        const faceLines = screen.getAllByTestId('combat-card-face-paid-line').map((n) => String(n.props.accessibilityLabel));
        expect(faceLines.some((v) => /SACRIFICE X \(max/.test(v))).toBe(true);
        expect(faceLines.some((v) => /^X$/.test(v.trim()))).toBe(false);
        fireEvent.press(screen.getByTestId('combat-apply-h0'));
        expect(cbs.onApply).toHaveBeenCalledWith('h0', 'w', true, 3);
    });

    // 12 is the largest base amount this fixture's X line reaches (its cap);
    // the harness cannot step to 21, so 21 is not pinned here.
    it('the stepper keeps a two-digit amount (12) whole: the amount never shrinks, the label gives way', async () => {
        const target = 12;
        const { store, s: opened } = open([X_LINE.id], 100);
        mount(buildCombatViewModel(opened), ['h0'], store);
        await tapCombatDie('w');
        for (let n = 1; n < target; n++) fireEvent.press(screen.getByTestId('combat-x-more-h0'));
        const amount = screen.getByTestId('combat-x-value-h0');
        const label = screen.getByTestId('combat-x-label-h0');
        expect(amount.props.children).toBe(String(target));
        expect(label.props.children).toBe('SACRIFICE');
        // A1: the amount cannot shrink. A2: the label can, and cuts itself short.
        expect(StyleSheet.flatten(amount.props.style).flexShrink).toBe(0);
        expect(StyleSheet.flatten(label.props.style).flexShrink).toBe(1);
        expect(label.props.numberOfLines).toBe(1);
        // A2: the label is the left sibling of the amount, in one row.
        const row = screen.getByTestId('combat-x-h0');
        const ids: string[] = [];
        const walk = (n: any) => { if (typeof n === 'string') return; if (n.props?.testID?.startsWith('combat-x-label') || n.props?.testID?.startsWith('combat-x-value')) ids.push(n.props.testID); n.children.forEach(walk); };
        walk(row);
        expect([...new Set(ids)]).toEqual(['combat-x-label-h0', 'combat-x-value-h0']);
        let middle = label.parent!;
        while (!StyleSheet.flatten(middle.props.style)?.flexDirection) middle = middle.parent!;
        expect(StyleSheet.flatten(middle.props.style).flexDirection).toBe('row');
    });

    it('− and + are full-size targets, and share none of their area with APPLY or each other (339 A20)', async () => {
        const { store, s: opened } = open([X_LINE.id], 100);
        mount(buildCombatViewModel(opened), ['h0'], store);
        // With no amount to choose, the ribbon keeps its touch area on every side.
        expect(screen.getByTestId('combat-apply-h0').props.hitSlop).toBe(8);
        await tapCombatDie('w');
        const flat = (id: string) => StyleSheet.flatten(screen.getByTestId(id).props.style);
        for (const id of ['combat-x-less-h0', 'combat-x-more-h0']) {
            expect(flat(id).minWidth).toBeGreaterThanOrEqual(44);
            expect(flat(id).height).toBeGreaterThanOrEqual(36);
            // No reach past the drawn button.
            expect(screen.getByTestId(id).props.hitSlop).toBeUndefined();
        }
        // The amount block ends under the buttons with a gap, and the ribbon
        // below starts there: no upward reach, no pull into the block.
        expect(flat('combat-x-h0').paddingBottom).toBeGreaterThan(0);
        expect(screen.getByTestId('combat-apply-h0').props.hitSlop.top).toBe(0);
        expect(flat('combat-apply-h0').marginTop).toBe(0);
    });

    it('− and + fit side by side across the narrowest staged card as it is drawn', () => {
        const { store, s: opened } = open([X_LINE.id, X_LINE.id, X_LINE.id], 100);
        // Three staged cards draw the compact width (the tap-to-power path needs exactly one, so none is armed here;
        // the amount block and the APPLY ribbon both take the card's width).
        mount(buildCombatViewModel(opened), ['h0', 'h1', 'h2'], store);
        const ribbon = Number(StyleSheet.flatten(screen.getByTestId('combat-apply-h0').props.style).width);
        const lone = (() => {
            screen.unmount();
            const { store: one, s: single } = open([X_LINE.id], 100);
            mount(buildCombatViewModel(single), ['h0'], one);
            return Number(StyleSheet.flatten(screen.getByTestId('combat-apply-h0').props.style).width);
        })();
        expect(ribbon).toBeLessThan(lone);
        // Both buttons and the gap between them fit the narrowest drawn card.
        expect(2 * X_STEP_MIN_W + 4).toBeLessThanOrEqual(ribbon);
    });

    it('lists a Global in play and opens its card', () => {
        const { store, s: opened } = open([GLOBAL.id], 100);
        const s = playCombatCard(opened, { uid: 'h0' }, false).state;
        const cbs = mount(buildCombatViewModel(s), [], store);
        expect(screen.getByTestId('combat-globals')).toBeTruthy();
        expect(buildCombatViewModel(s).globals[0].a11y).not.toMatch(/copy/);
        fireEvent.press(screen.getByTestId(`combat-global-${s.program!.globals[0].uid}`));
        expect(cbs.onInspect).toHaveBeenCalledWith(expect.objectContaining({ cardId: GLOBAL.id }));
    });

    it('two copies of a Global in play render as two chips, keyed by instance', () => {
        const { store, s: opened } = open([GLOBAL.id, GLOBAL.id], 100);
        let s = playCombatCard(opened, { uid: 'h0' }, false).state;
        s = playCombatCard(s, { uid: 'h1' }, false).state;
        const uids = s.program!.globals.map((g) => g.uid);
        expect(uids).toHaveLength(2);
        expect(new Set(uids).size).toBe(2);
        // Each copy names itself, so a screen reader hears two different chips.
        const labels = buildCombatViewModel(s).globals.map((g) => g.a11y);
        expect(labels[0]).toMatch(/^[^,]+, copy 1 of 2, a Global in play /);
        expect(labels[1]).toMatch(/^[^,]+, copy 2 of 2, a Global in play /);
        // Restored in `finally`, so a failure here cannot leave console.error
        // muted for the rest of the file.
        const errors = jest.spyOn(console, 'error').mockImplementation(() => undefined);
        try {
            mount(buildCombatViewModel(s), [], store);
            for (const uid of uids) expect(screen.getByTestId(`combat-global-${uid}`)).toBeTruthy();
            const keyWarnings = errors.mock.calls.filter((c) => /same key|unique "key"/.test(String(c[0])));
            expect(keyWarnings).toEqual([]);
        } finally {
            errors.mockRestore();
        }
    });
});
