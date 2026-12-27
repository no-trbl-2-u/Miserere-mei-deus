/**
 * CombatBoard — a tap stands a card, a second tap plays it.
 *
 * What this suite pins:
 *   1. The touch table on a real `CombatEncounterPanel`, through the board's
 *      own gestures: tap stands, tap again stages, hold reads, a drag drags,
 *      another card takes the stand, a touch elsewhere lays the card down.
 *   2. A second tap before the card has stood does nothing.
 *   3. A tapped card and a dropped card get the same result for every verdict
 *      of `resolveCardDrop` that plays it (a card neither line can play is
 *      `CombatBoard.grey-card.test.tsx`).
 *   4. `standingFanLayout`: the standing card is whole, no covered card shows
 *      less than 20 points, and the card covers no die, for 1 to 7 cards.
 *   5. A screen reader stands, stages and reads a card with no gesture.
 */

import React from 'react';
import { View } from 'react-native';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { State } from 'react-native-gesture-handler';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';
import { getAnimatedStyle } from 'react-native-reanimated';

import {
    CombatBoard, FAN_REST_Y, HAND_CARD_H, HAND_CARD_W, HAND_FAN_PAD_BOTTOM, handFanLayout, resolveCardDrop, resolveCardTap,
    STAND_MIN_SLIVER, STAND_MS, STAND_PILL_LEFT, STAND_RISE, STAND_SCALE, standingFanLayout, useCombatBoardStyles,
    type CombatBoardProps, type DragController,
} from '@/components/combat/encounter/CombatBoard';
import { CombatEncounterPanel } from '@/components/combat/encounter/CombatEncounterPanel';
import { combatDieFootprint } from '@/components/combat/encounter/CombatDie';
import type { CombatCardVM } from '@/state/presenters/combat-encounter.engine';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { withAllProviders } from '@/test-utils/withAllProviders';

const CARDS = ['grey-strike', 'grey-ward', 'grey-word', 'grey-strike', 'grey-ward'];

beforeEach(() => {
    // `runOnJS` and the board's touch check hand over on microtasks.
    jest.useFakeTimers({ doNotFake: ['queueMicrotask', 'nextTick'] });
    // Jest lays nothing out: the play area is the big box, the Conviction box a small one far from it.
    jest.spyOn(View.prototype as unknown as { measure: (cb: (...a: number[]) => void) => void }, 'measure')
        .mockImplementation(function (this: { props?: { testID?: string } }, cb) {
            if (this.props?.testID === 'combat-trash') cb(0, 0, 40, 40, 900, 900);
            else cb(0, 0, 400, 400, 0, 0);
        });
});
afterEach(() => { jest.useRealTimers(); jest.restoreAllMocks(); });

function mountLiveBoard() {
    const { store, enemy } = startRealFight(REAL_FIGHT_FIXTURE, {
        player: { knownCards: CARDS, baseStats: { heart: 8, body: 8, mind: 8 }, health: 160, maxHealth: 160 },
    });
    const { tree } = withAllProviders(
        <CombatEncounterPanel enemy={enemy} bootstrapPlayer={store.getState().player} deck={CARDS} seed={7} onExit={() => undefined} />,
        { store },
    );
    render(tree);
    act(() => { fireEvent.press(screen.getByTestId('combat-enter')); });
    act(() => { jest.advanceTimersByTime(5000); });
}

const board = (): CombatBoardProps => screen.UNSAFE_root.findAll(
    (n: { props: unknown }) => !!(n.props as Partial<CombatBoardProps>).drag && !!(n.props as Partial<CombatBoardProps>).stagedUids,
)[0].props as CombatBoardProps;

const flush = () => act(async () => { await Promise.resolve(); await Promise.resolve(); });
const settle = () => act(() => { jest.advanceTimersByTime(STAND_MS); });

async function fire(id: string, points: Record<string, number>[] = [{}, {}, {}]) {
    const states = [State.BEGAN, State.ACTIVE, State.END];
    fireGestureHandler(getByGestureTestId(id), points.map((p, i) => ({ state: states[Math.min(i, 2)], ...p })) as never);
    await flush();
}
const tap = (uid: string) => fire(`combat-card-tap-hand-${uid}`);
const hold = (uid: string) => fire(`combat-card-hold-${uid}`);
/** The uid of the card standing in the hand, or null. */
const standing = (): string | null => board().vm.hand.map((c) => c.uid)
    .find((uid) => {
        const props = screen.queryByTestId(`combat-hand-${uid}`)?.props;
        return props?.['aria-selected'] ?? props?.accessibilityState?.selected;
    }) ?? null;

/** Spend every die that can still power a card, leaving the tray dead. */
function spendTray() {
    for (const d of board().vm.dice.filter((x) => !x.spent && x.face !== 'miss')) {
        act(() => { board().onApply(board().vm.hand[0].uid, d.id, true); });
    }
}

describe('resolveCardTap', () => {
    it('stands a card that lies, stages the one that has stood, and waits for one still rising', () => {
        expect(resolveCardTap(null, 'a', false)).toBe('stand');
        expect(resolveCardTap('b', 'a', true)).toBe('stand');
        expect(resolveCardTap('a', 'a', false)).toBe('ignore');
        expect(resolveCardTap('a', 'a', true)).toBe('stage');
    });
});

describe('the touch table, on a live fight', () => {
    it('a tap stands the card and plays nothing', async () => {
        mountLiveBoard();
        const [card] = board().vm.hand;
        await tap(card.uid);
        expect(standing()).toBe(card.uid);
        expect(board().stagedUids).toEqual([]);
        expect(screen.queryByTestId('combat-card-detail')).toBeNull();
    });

    it('a tap on the standing card stages it', async () => {
        mountLiveBoard();
        const [card] = board().vm.hand;
        await tap(card.uid);
        settle();
        await tap(card.uid);
        expect(board().stagedUids).toEqual([card.uid]);
        expect(standing()).toBeNull();
        expect(screen.getByTestId(`combat-staged-${card.uid}`)).toBeTruthy();
    });

    it('a second tap before the card has stood does nothing', async () => {
        mountLiveBoard();
        const [card] = board().vm.hand;
        await tap(card.uid);
        act(() => { jest.advanceTimersByTime(STAND_MS - 1); });
        await tap(card.uid);
        expect(board().stagedUids).toEqual([]);
        expect(standing()).toBe(card.uid);
        act(() => { jest.advanceTimersByTime(1); });
        await tap(card.uid);
        expect(board().stagedUids).toEqual([card.uid]);
    });

    it('a card held still opens its details, lying or standing', async () => {
        mountLiveBoard();
        const [card] = board().vm.hand;
        await hold(card.uid);
        expect(screen.getByTestId('combat-card-detail')).toBeTruthy();
        expect(standing()).toBeNull();
        act(() => { fireEvent.press(screen.getByTestId('combat-card-detail-close')); });
        await tap(card.uid);
        await hold(card.uid);
        expect(screen.getByTestId('combat-card-detail')).toBeTruthy();
        expect(board().stagedUids).toEqual([]);
    });

    it('a drag carries the card, standing or not, and a drop on the board stages it', async () => {
        mountLiveBoard();
        const [lying, stood] = board().vm.hand;
        const path = [{ absoluteX: 10, absoluteY: 700 }, { absoluteX: 60, absoluteY: 300 }, { absoluteX: 100, absoluteY: 100 }];
        await fire(`combat-card-drag-hand-${lying.uid}`, path);
        await flush();
        expect(board().stagedUids).toEqual([lying.uid]);
        await tap(stood.uid);
        await fire(`combat-card-drag-hand-${stood.uid}`, path);
        await flush();
        expect(board().stagedUids).toEqual([lying.uid, stood.uid]);
        expect(standing()).toBeNull();
    });

    it('a tap on another card stands that one and lays the first down', async () => {
        mountLiveBoard();
        const [first, second] = board().vm.hand;
        await tap(first.uid);
        settle();
        await tap(second.uid);
        expect(standing()).toBe(second.uid);
        expect(board().stagedUids).toEqual([]);
        // The new card has to stand in its turn before a tap plays it.
        await tap(second.uid);
        expect(board().stagedUids).toEqual([]);
    });

    it('a touch elsewhere on the board lays it down; one on the hand does not', async () => {
        mountLiveBoard();
        const [card] = board().vm.hand;
        await tap(card.uid);
        const root = screen.getByTestId('combat-board').props;
        const hand = screen.getByTestId('combat-hand').props;
        // React hands the capture phase to the outer view first.
        expect(root.onStartShouldSetResponderCapture()).toBe(false);
        expect(hand.onStartShouldSetResponderCapture()).toBe(false);
        await flush();
        expect(standing()).toBe(card.uid);
        expect(root.onStartShouldSetResponderCapture()).toBe(false);
        await flush();
        expect(standing()).toBeNull();
    });

    it('a new turn finds every card lying', async () => {
        mountLiveBoard();
        await tap(board().vm.hand[0].uid);
        await act(async () => { fireEvent.press(screen.getByTestId('combat-end-phase')); });
        act(() => { jest.advanceTimersByTime(8000); });
        expect(standing()).toBeNull();
    });
});

describe('a tap and a drop give the same result', () => {
    type Resolver = (payload: unknown, x: number, y: number) => Promise<void>;
    const OPEN = { freeBlock: null, paidBlock: null };
    const CASES: [string, Partial<NonNullable<CombatCardVM['play']>> | null, boolean][] = [
        ['a matching die in the tray', OPEN, true],
        ['no die left', OPEN, false],
        ['the paid line shut', { freeBlock: null, paidBlock: 'why' }, true],
        ['the free line shut', { freeBlock: 'why', paidBlock: null }, true],
        ['a Barnacle', { ...OPEN, payOff: 15 }, false],
        ['a plain card', null, true],
    ];

    function mountStub(play: (typeof CASES)[number][1], withDie: boolean) {
        const { store, combat } = startRealFight(REAL_FIGHT_FIXTURE, { player: { knownCards: CARDS }, seed: 16 });
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const { buildCombatViewModel } = require('@/state/presenters/combat-encounter.engine') as typeof import('@/state/presenters/combat-encounter.engine');
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const { rollEncounterDice } = require('@mechanics') as typeof import('@mechanics');
        const real = buildCombatViewModel(rollEncounterDice(combat).state);
        const card = { ...real.hand[0], play: play ?? undefined } as CombatCardVM;
        const dice = real.dice.map((d) => ({ ...d, face: 'mana' as const, spent: !withDie }));
        const vm = { ...real, hand: [card, ...real.hand.slice(1)], dice };
        const cbs = {
            onApply: jest.fn(), onStage: jest.fn(), onUnstage: jest.fn(), onDiscard: jest.fn(),
            onSignature: jest.fn(), onEndPhase: jest.fn(), onInspect: jest.fn(),
        };
        const drag = { begin: () => undefined, end: () => undefined, active: null, x: { value: 0 }, y: { value: 0 } } as unknown as DragController;
        const view = render(withAllProviders(<CombatBoard vm={vm} drag={drag} stagedUids={[]} {...cbs} />, { store }).tree);
        const result = () => ({
            applied: cbs.onApply.mock.calls, staged: cbs.onStage.mock.calls,
        });
        return { card, dice, drag, view, result };
    }

    it.each(CASES)('%s', async (_name, play, withDie) => {
        const dropped = mountStub(play, withDie);
        const resolver = (dropped.drag as DragController & { resolveDrop?: Resolver }).resolveDrop!;
        await act(async () => { await resolver({ type: 'card', from: 'hand', uid: dropped.card.uid, card: dropped.card }, 100, 100); });
        const drop = JSON.stringify(dropped.result());
        dropped.view.unmount();

        const tapped = mountStub(play, withDie);
        await tap(tapped.card.uid);
        settle();
        await tap(tapped.card.uid);
        expect(JSON.stringify(tapped.result())).toBe(drop);
        // Non-vacuity: the result is the verdict's own.
        const verdict = resolveCardDrop(tapped.card, tapped.dice);
        const { applied, staged } = tapped.result();
        expect([applied.length, staged.length]).toEqual({ play: [1, 0], stage: [0, 1], stand: [0, 0] }[verdict]);
    });

    it('with no die left the second tap plays the card at once, on a live fight', async () => {
        mountLiveBoard();
        spendTray();
        const card = board().vm.hand[0];
        await tap(card.uid);
        settle();
        await tap(card.uid);
        expect(board().stagedUids).toEqual([]);
        expect(board().vm.hand.some((c) => c.uid === card.uid)).toBe(false);
    });
});

describe('standingFanLayout', () => {
    const W = HAND_CARD_W * STAND_SCALE;
    const PILL_LEFT = STAND_PILL_LEFT;
    const spans = (screenW: number, n: number, s: number) => {
        const { step } = handFanLayout(screenW, n);
        const rest = (screenW - HAND_CARD_W - (n - 1) * step) / 2;
        const left = standingFanLayout(screenW, n, s).map((dx, i) => rest + i * step + dx);
        const standLeft = left[s] - (W - HAND_CARD_W) / 2;
        return { left, standLeft, standRight: standLeft + W };
    };

    it.each([360, 375, 390, 430])('at %i wide, for 1 to 7 cards, the standing one is whole and none is under 20 points', (screenW) => {
        for (let n = 1; n <= 7; n++) for (let s = 0; s < n; s++) {
            const { left, standLeft, standRight } = spans(screenW, n, s);
            expect(standLeft - PILL_LEFT).toBeGreaterThanOrEqual(0);
            expect(standRight).toBeLessThanOrEqual(screenW);
            // The first and the last card stay on the screen, whichever one stands.
            expect(left[0]).toBeGreaterThanOrEqual(0);
            expect(left[n - 1] + HAND_CARD_W).toBeLessThanOrEqual(screenW);
            for (let i = 0; i < n; i++) {
                if (i === s) continue;
                // What is over card i: the next card to its right and, on top of all, the standing one.
                const from = i > s ? Math.max(left[i], standRight) : left[i];
                const next = i + 1 < n && i + 1 !== s ? left[i + 1] : Infinity;
                const to = Math.min(left[i] + HAND_CARD_W, next, i < s ? standLeft : Infinity);
                expect(to - from).toBeGreaterThanOrEqual(STAND_MIN_SLIVER - 1e-6);
            }
        }
    });

    it.each([360, 375, 390, 430])('at %i wide a hand of 8 to 10 stays on the screen too, each card showing', (screenW) => {
        for (let n = 8; n <= 10; n++) for (let s = 0; s < n; s++) {
            const { left, standLeft, standRight } = spans(screenW, n, s);
            expect(standLeft - PILL_LEFT).toBeGreaterThanOrEqual(-1e-6);
            expect(standRight).toBeLessThanOrEqual(screenW);
            expect(left[0]).toBeGreaterThanOrEqual(0);
            expect(left[n - 1] + HAND_CARD_W).toBeLessThanOrEqual(screenW);
            for (let i = 0; i + 1 < n; i++) if (i !== s && i + 1 !== s) expect(left[i + 1] - left[i]).toBeGreaterThanOrEqual(12);
        }
    });

    it('parts nothing for a card alone', () => {
        expect(standingFanLayout(390, 1, 0)[0]).toBeCloseTo(0, 6);
    });

    it('a standing card covers no die, and nothing in the parted fan falls into the dock below', () => {
        const { result } = renderHook(() => useCombatBoardStyles());
        const sheet = result.current;
        // Up from the top edge of the fan's row of cards to the top of the standing card's pill.
        const pillTop = (HAND_CARD_H / 2 - (sheet.freePill.top as number)) * STAND_SCALE - HAND_CARD_H / 2 - FAN_REST_Y;
        const headroom = (sheet.dock.height as number) - HAND_FAN_PAD_BOTTOM - HAND_CARD_H;
        const underDice = (sheet.diceRow.minHeight as number) - combatDieFootprint(47).height;
        expect(pillTop - headroom).toBeLessThanOrEqual(underDice);
        expect(-(sheet.freePill.left as number) * STAND_SCALE).toBeCloseTo(STAND_PILL_LEFT, 6);
        expect(FAN_REST_Y + STAND_RISE).toBeLessThanOrEqual(HAND_FAN_PAD_BOTTOM);
    });

    it('the standing card is level, larger, and above its neighbours, which lie level too', async () => {
        mountLiveBoard();
        const hand = board().vm.hand;
        await tap(hand[1].uid);
        act(() => { jest.advanceTimersByTime(STAND_MS * 2); });
        const move = (uid: string) => Object.assign({}, ...(getAnimatedStyle(screen.getByTestId(`combat-hand-${uid}`) as never) as unknown as { transform: object[] }).transform) as
            { translateX: number; translateY: number; rotate: string; scale: number };
        const up = move(hand[1].uid);
        expect([up.rotate, up.scale]).toEqual(['0deg', STAND_SCALE]);
        for (const c of [hand[0], hand[2]]) {
            expect(move(c.uid).rotate).toBe('0deg');
            expect(move(c.uid).translateY - up.translateY).toBe(STAND_RISE);
        }
    });
});

describe('a screen reader', () => {
    const run = (uid: string, actionName: string) => act(() => {
        fireEvent(screen.getByTestId(`combat-hand-${uid}`), 'accessibilityAction', { nativeEvent: { actionName } });
    });

    it('stands, stages and reads a card with no gesture', () => {
        mountLiveBoard();
        const [first, second] = board().vm.hand;
        expect(screen.getByTestId(`combat-hand-${first.uid}`).props.accessibilityActions.map((a: { name: string }) => a.name))
            .toEqual(['stand', 'stage', 'read', 'scrap']);
        run(first.uid, 'stand');
        expect(standing()).toBe(first.uid);
        run(second.uid, 'stage');
        expect(board().stagedUids).toEqual([second.uid]);
        run(first.uid, 'read');
        expect(screen.getByTestId('combat-card-detail')).toBeTruthy();
    });
});
