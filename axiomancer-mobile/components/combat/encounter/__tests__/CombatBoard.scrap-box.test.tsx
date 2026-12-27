/**
 * CombatBoard — the Conviction box takes a scrap.
 *
 * What this suite pins:
 *   1. The box is shut at rest, opens while a card that may be scrapped is in
 *      the air, and says what the engine would pay (2, 1, 0 left, or trades).
 *   2. On a live fight, through the card's own drag: a card let go on the box
 *      is scrapped and never played, from every place in the hand, and "+1"
 *      rises only when the scrap paid.
 *   3. A Curse leaves the box shut, and dropping one there says why.
 *   4. No bin stands over the hand.
 *   5. A screen reader scraps a card with no drag.
 */

import React from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { State } from 'react-native-gesture-handler';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';

import { rollEncounterDice, type CombatEncounterState } from '@mechanics';
import { CombatBoard, type CombatBoardProps, type DragController } from '@/components/combat/encounter/CombatBoard';
import { CombatEncounterPanel } from '@/components/combat/encounter/CombatEncounterPanel';
import { PAID_RISE_MS, SCRAP_BOX_H, SCRAP_BOX_W } from '@/components/combat/encounter/ScrapBox';
import { SCRAP_BOX_COPY } from '@/components/combat/encounter/scrap-box.copy';
import { buildCombatViewModel, PROGRAM_COPY, type CombatCardVM } from '@/state/presenters/combat-encounter.engine';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { textWidth } from '@/test-utils/fontAdvance';
import { withAllProviders } from '@/test-utils/withAllProviders';

const CARDS = ['grey-strike', 'grey-ward', 'grey-word', 'grey-strike', 'grey-ward'];
/** Where the box stands in these tests: inside the play region, as on a phone. */
const BOX = { x: 6, y: 140 };
const ON_BOX = { absoluteX: BOX.x + SCRAP_BOX_W / 2, absoluteY: BOX.y + SCRAP_BOX_H / 2 };
const FROM_HAND = { absoluteX: 200, absoluteY: 700 };

beforeEach(() => {
    jest.useFakeTimers({ doNotFake: ['queueMicrotask', 'nextTick'] });
    jest.spyOn(View.prototype as unknown as { measure: (cb: (...a: number[]) => void) => void }, 'measure')
        .mockImplementation(function (this: { props?: { testID?: string } }, cb) {
            if (this.props?.testID === 'combat-trash') cb(0, 0, SCRAP_BOX_W, SCRAP_BOX_H, BOX.x, BOX.y);
            else cb(0, 0, 400, 500, 0, 0);
        });
});
afterEach(() => { jest.useRealTimers(); jest.restoreAllMocks(); });

const left = () => screen.queryByTestId('combat-scrap-left')?.props.children ?? null;
const flush = () => act(async () => { for (let i = 0; i < 6; i++) await Promise.resolve(); });

function renderBoard(over: Partial<CombatEncounterState> = {}, active: (hand: CombatCardVM[]) => unknown = () => null) {
    const { store, combat } = startRealFight(REAL_FIGHT_FIXTURE, { player: { knownCards: CARDS }, seed: 16 });
    const vm = buildCombatViewModel({ ...rollEncounterDice(combat).state, ...over });
    const drag = {
        begin: () => undefined, end: () => undefined, active: active(vm.hand), x: { value: 0 }, y: { value: 0 },
    } as unknown as DragController;
    const onDiscard = jest.fn();
    const onStage = jest.fn();
    const onApply = jest.fn();
    render(withAllProviders(
        <CombatBoard
            vm={vm} drag={drag} stagedUids={[]} onApply={onApply} onStage={onStage} onUnstage={jest.fn()}
            onDiscard={onDiscard} onSignature={jest.fn()} onEndPhase={jest.fn()} onInspect={jest.fn()}
        />, { store },
    ).tree);
    return { vm, drag, onDiscard, onStage, onApply };
}
const lifted = (from: 'hand' | 'play' = 'hand', play?: Partial<NonNullable<CombatCardVM['play']>>) => (hand: CombatCardVM[]) =>
    ({ type: 'card', from, uid: hand[0].uid, card: { ...hand[0], play: play ? { ...hand[0].play, ...play } : hand[0].play } });

describe('the box', () => {
    it('is shut at rest, and no bin stands over the hand', () => {
        renderBoard();
        expect(screen.queryByTestId('combat-scrap-here')).toBeNull();
        expect(left()).toBeNull();
        expect(screen.queryByText('SCRAP')).toBeNull();
        expect(screen.getByTestId('combat-conviction')).toBeTruthy();
    });

    it.each([
        ['nothing scrapped', { conviction: 0, scrapsThisTurn: 0 }, '2 left'],
        ['one scrapped', { conviction: 1, scrapsThisTurn: 1 }, '1 left'],
        ['two scrapped', { conviction: 2, scrapsThisTurn: 2 }, '0 left'],
        ['a nearly full pool', { conviction: 11, scrapsThisTurn: 0 }, '1 left'],
        ['a full pool', { conviction: 12, scrapsThisTurn: 0 }, '0 left'],
    ])('with a card in the air and %s it says what still pays', (_name, over, says) => {
        renderBoard(over, lifted());
        expect(screen.getByTestId('combat-scrap-here').props.children).toBe('SCRAP HERE');
        expect(left()).toBe(says);
    });

    it('its words fit inside its border on one line each', () => {
        renderBoard({ conviction: 12, scrapsThisTurn: 0 }, lifted());
        const styleOf = (id: string) => StyleSheet.flatten(screen.getByTestId(id).props.style);
        const wide = (id: string, text: string) => textWidth(styleOf(id).fontFamily!, text, styleOf(id).fontSize!) + 1;
        const { borderWidth, paddingHorizontal } = styleOf('combat-scrap-box');
        const inner = SCRAP_BOX_W - 2 * (borderWidth as number) - 2 * (paddingHorizontal as number);
        expect(wide('combat-scrap-here', SCRAP_BOX_COPY.here)).toBeLessThanOrEqual(inner);
        // Both ends of the top row are set in the same type.
        for (const says of [SCRAP_BOX_COPY.left(2), SCRAP_BOX_COPY.trades]) {
            expect(wide('combat-scrap-left', '◆ 12') + wide('combat-scrap-left', says)).toBeLessThanOrEqual(inner);
        }
        expect(styleOf('combat-scrap-left').lineHeight! + styleOf('combat-scrap-here').lineHeight!)
            .toBeLessThanOrEqual(SCRAP_BOX_H - 2 * (borderWidth as number));
    });

    it('stays shut for a Curse, and for a card lifted back off the board', () => {
        renderBoard({}, lifted('hand', { unscrappable: true }));
        expect(screen.queryByTestId('combat-scrap-here')).toBeNull();
        screen.unmount();
        renderBoard({}, lifted('play'));
        expect(screen.queryByTestId('combat-scrap-here')).toBeNull();
    });

    it('a Curse dropped on it is refused with its reason, and nothing is played', async () => {
        const { vm, drag, onDiscard, onStage, onApply } = renderBoard();
        vm.hand[0] = { ...vm.hand[0], play: { ...vm.hand[0].play!, unscrappable: true } };
        const resolver = (drag as DragController & { resolveDrop?: (p: unknown, x: number, y: number) => Promise<void> }).resolveDrop!;
        await act(async () => {
            await resolver({ type: 'card', from: 'hand', uid: vm.hand[0].uid, card: vm.hand[0] }, ON_BOX.absoluteX, ON_BOX.absoluteY);
        });
        expect(screen.getByTestId('combat-drop-reject').props.children).toContain(PROGRAM_COPY.noScrap);
        for (const f of [onDiscard, onStage, onApply]) expect(f).not.toHaveBeenCalled();
    });
});

describe('on a live fight', () => {
    function mountLive() {
        const { store, enemy } = startRealFight(REAL_FIGHT_FIXTURE, {
            player: { knownCards: CARDS, baseStats: { heart: 8, body: 8, mind: 8 }, health: 160, maxHealth: 160 },
        });
        render(withAllProviders(
            <CombatEncounterPanel enemy={enemy} bootstrapPlayer={store.getState().player} deck={CARDS} seed={7} onExit={() => undefined} />,
            { store },
        ).tree);
        act(() => { fireEvent.press(screen.getByTestId('combat-enter')); });
        act(() => { jest.advanceTimersByTime(5000); });
    }
    const board = (): CombatBoardProps => screen.UNSAFE_root.findAll(
        (n: { props: unknown }) => !!(n.props as Partial<CombatBoardProps>).drag && !!(n.props as Partial<CombatBoardProps>).stagedUids,
    )[0].props as CombatBoardProps;
    async function dropOnBox(uid: string) {
        fireGestureHandler(getByGestureTestId(`combat-card-drag-hand-${uid}`), [
            { state: State.BEGAN, ...FROM_HAND }, { state: State.ACTIVE, ...FROM_HAND },
            { state: State.ACTIVE, ...ON_BOX }, { state: State.END, ...ON_BOX },
        ] as never);
        await flush();
        await flush();
    }
    const rising = () => screen.queryByTestId('combat-scrap-paid') !== null;

    it.each([0, 1, 2, 3, 4])('the card at place %i goes to the discard, is never played, and "+1" rises', async (place) => {
        mountLive();
        const before = board().vm;
        const { uid } = before.hand[place];
        await dropOnBox(uid);
        const after = board().vm;
        expect(after.hand.map((c) => c.uid)).toEqual(before.hand.map((c) => c.uid).filter((u) => u !== uid));
        expect(after.discardCount).toBe(before.discardCount + 1);
        expect(after.conviction).toBe(before.conviction + 1);
        expect(after.enemy.hp).toBe(before.enemy.hp);
        expect(board().stagedUids).toEqual([]);
        expect(rising()).toBe(true);
        act(() => { jest.advanceTimersByTime(PAID_RISE_MS); });
        expect(rising()).toBe(false);
    });

    it('the third scrap still takes the card, and nothing rises', async () => {
        mountLive();
        for (const paying of [2, 1]) {
            expect(board().vm.scrap.paying).toBe(paying);
            await dropOnBox(board().vm.hand[0].uid);
        }
        act(() => { jest.advanceTimersByTime(PAID_RISE_MS); });
        const before = board().vm;
        expect(before.scrap.paying).toBe(0);
        await dropOnBox(before.hand[0].uid);
        expect(board().vm.hand).toHaveLength(before.hand.length - 1);
        expect(board().vm.conviction).toBe(before.conviction);
        expect(rising()).toBe(false);
    });

    it('a screen reader scraps a card with no drag, and hears that it paid', () => {
        const say = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
        mountLive();
        const before = board().vm;
        const { uid } = before.hand[0];
        act(() => { fireEvent(screen.getByTestId(`combat-hand-${uid}`), 'accessibilityAction', { nativeEvent: { actionName: 'scrap' } }); });
        expect(board().vm.hand.some((c) => c.uid === uid)).toBe(false);
        expect(board().vm.conviction).toBe(before.conviction + 1);
        expect(say).toHaveBeenLastCalledWith('+1 Conviction');
    });
});
