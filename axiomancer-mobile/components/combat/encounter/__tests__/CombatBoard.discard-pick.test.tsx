/**
 * Choosing the card to DISCARD, on the board, through the real panel and
 * engine: the play asks once the die is placed, the touched card is the one
 * that goes, taking it back restores the hand and the die, and END asks too.
 */

import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { State } from 'react-native-gesture-handler';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';

import { BARNACLE_ID, initializeCombatEncounter, rollEncounterDice } from '@mechanics';
import { CombatBoard, type CombatBoardProps, type DragController } from '@/components/combat/encounter/CombatBoard';
import { CombatEncounterPanel } from '@/components/combat/encounter/CombatEncounterPanel';
import { buildCombatViewModel, dieCanPowerCardVM } from '@/state/presenters/combat-encounter.engine';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { withAllProviders } from '@/test-utils/withAllProviders';

beforeEach(() => { jest.useFakeTimers({ doNotFake: ['queueMicrotask', 'nextTick'] }); });
afterEach(() => { jest.useRealTimers(); });

const CURSE_ID = 'bp-curse';
const SHIELD_BASH = 'df-p-02b';
const CRACKING_SWING = 'df-p-03c';
const BRIAR_SURGE = 'df-e-05c';
const PLAYER = { knownCards: ['grey-strike'], baseStats: { heart: 8, body: 8, mind: 8 }, health: 160, maxHealth: 160 };

const board = (): CombatBoardProps => screen.UNSAFE_root.findAll(
    (n: { props: unknown }) => !!(n.props as Partial<CombatBoardProps>).drag && !!(n.props as Partial<CombatBoardProps>).stagedUids,
)[0].props as CombatBoardProps;

const uidOf = (cardId: string) => board().vm.hand.find((c) => c.cardId === cardId)!.uid;
const hand = () => board().vm.hand.map((c) => c.cardId).sort();
const discardPile = () => board().vm.discardCards.map((c) => c.id);
const spentDice = () => board().vm.dice.filter((d) => d.spent).length;
const picker = () => screen.queryByTestId('combat-discard-pick');

/** A seed on which each card of `armed` has its own die, in a five-card deck (so the hand is the deck). */
function seedFor(deck: string[], armed: string[]): number {
    const { store, enemy } = startRealFight(REAL_FIGHT_FIXTURE, { player: PLAYER });
    for (let seed = 1; seed < 400; seed++) {
        const vm = buildCombatViewModel(rollEncounterDice(initializeCombatEncounter(store.getState().player, enemy, deck, seed)).state);
        const free = [...vm.dice];
        const fits = armed.every((cardId) => {
            const card = vm.hand.find((c) => c.cardId === cardId);
            const i = free.findIndex((d) => !d.spent && d.draggable && !!card && dieCanPowerCardVM(d, card.stance));
            if (i < 0) return false;
            free.splice(i, 1);
            return true;
        });
        if (fits && armed.every((id) => !vm.hand.find((c) => c.cardId === id)!.play?.paidBlock)) return seed;
    }
    throw new Error('no seed arms the hand');
}

function mount(deck: string[], armed: string[]) {
    const seed = seedFor(deck, armed);
    const { store, enemy } = startRealFight(REAL_FIGHT_FIXTURE, { player: PLAYER });
    render(withAllProviders(
        <CombatEncounterPanel enemy={enemy} bootstrapPlayer={store.getState().player} deck={deck} seed={seed} onExit={() => undefined} />,
        { store },
    ).tree);
    act(() => { fireEvent.press(screen.getByTestId('combat-enter')); });
    act(() => { jest.advanceTimersByTime(5000); });
}

/** Stage `cardId` and tap a die onto it, as a player does with one card staged; later cards take theirs by the same gate. */
async function arm(cardId: string) {
    const uid = uidOf(cardId);
    act(() => { board().onStage(uid); });
    const card = board().vm.hand.find((c) => c.uid === uid)!;
    const die = board().vm.dice.find((d) => !d.spent && d.draggable && dieCanPowerCardVM(d, card.stance))!;
    fireGestureHandler(getByGestureTestId(`combat-die-tap-${die.id}`), [
        { state: State.BEGAN }, { state: State.ACTIVE }, { state: State.END },
    ]);
    await act(async () => { await Promise.resolve(); });
    expect(screen.getByTestId(`combat-apply-${uid}`).props.accessibilityLabel).toMatch(/^Apply powered/);
    return { uid, die };
}

const press = (id: string) => { act(() => { fireEvent.press(screen.getByTestId(id)); }); };

const SHIELD = [SHIELD_BASH, BARNACLE_ID, CURSE_ID, 'grey-strike', 'grey-ward'];

describe('a chosen DISCARD', () => {
    it('asks after the die, with nothing spent yet, and the touched card is the one discarded', async () => {
        mount(SHIELD, [SHIELD_BASH]);
        const before = hand();
        const { uid } = await arm(SHIELD_BASH);
        expect(picker()).toBeNull();
        press(`combat-apply-${uid}`);
        expect(screen.getByTestId('combat-discard-title')).toHaveTextContent('DISCARD 1: touch a card');
        expect(hand()).toEqual(before);
        expect(discardPile()).toEqual([]);
        expect(spentDice()).toBe(0);
        // The card being played is not offered.
        expect(screen.queryByTestId(`combat-discard-${uid}`)).toBeNull();
        press(`combat-discard-${uidOf('grey-ward')}`);
        expect(picker()).toBeNull();
        expect(discardPile()).toContain('grey-ward');
        expect(hand()).toEqual([BARNACLE_ID, CURSE_ID, 'grey-strike'].sort());
        expect(spentDice()).toBe(1);
    });

    it('takes a Barnacle, never the Grey Curse', async () => {
        mount(SHIELD, [SHIELD_BASH]);
        const { uid } = await arm(SHIELD_BASH);
        press(`combat-apply-${uid}`);
        const curse = screen.getByTestId(`combat-discard-${uidOf(CURSE_ID)}`);
        expect(curse.props.accessibilityState).toMatchObject({ disabled: true });
        expect(curse.props.accessibilityLabel).toMatch(/cannot be discarded$/);
        fireEvent.press(curse);
        expect(picker()).not.toBeNull();
        expect(discardPile()).toEqual([]);
        const vitae = board().vm.player.hp;
        press(`combat-discard-${uidOf(BARNACLE_ID)}`);
        expect(discardPile()).toContain(BARNACLE_ID);
        expect(hand()).toContain(CURSE_ID);
        expect(board().vm.player.hp).toBe(vitae);
    });

    it('taking it back returns the card to the hand and the die to the tray', async () => {
        mount(SHIELD, [SHIELD_BASH]);
        const before = hand();
        const { uid, die } = await arm(SHIELD_BASH);
        press(`combat-apply-${uid}`);
        press('combat-discard-back');
        expect(picker()).toBeNull();
        expect(board().stagedUids).toEqual([]);
        expect(hand()).toEqual(before);
        expect(discardPile()).toEqual([]);
        expect(board().vm.dice.find((d) => d.id === die.id)!.spent).toBe(false);
        // Staged again it holds no die, and the die goes on again.
        act(() => { board().onStage(uid); });
        expect(screen.getByTestId(`combat-apply-${uid}`).props.accessibilityLabel).toMatch(/^Apply free/);
    });

    it('nothing else on the board acts while it is open', async () => {
        mount(SHIELD, [SHIELD_BASH]);
        const { uid } = await arm(SHIELD_BASH);
        press(`combat-apply-${uid}`);
        const before = { hand: hand(), round: board().vm.roundLabel, conviction: board().vm.conviction };
        press(`combat-apply-${uid}`);
        fireGestureHandler(getByGestureTestId(`combat-card-tap-play-${uid}`), [
            { state: State.BEGAN }, { state: State.ACTIVE }, { state: State.END },
        ]);
        act(() => {
            fireEvent(screen.getByTestId(`combat-hand-${uidOf('grey-strike')}`), 'accessibilityAction', { nativeEvent: { actionName: 'scrap' } });
            fireEvent(screen.getByTestId(`combat-hand-${uidOf('grey-ward')}`), 'accessibilityAction', { nativeEvent: { actionName: 'stage' } });
        });
        press('combat-end-phase');
        await act(async () => { await Promise.resolve(); });
        expect(picker()).not.toBeNull();
        expect(board().stagedUids).toEqual([uid]);
        expect({ hand: hand(), round: board().vm.roundLabel, conviction: board().vm.conviction }).toEqual(before);
    });

    it('END with the armed card staged asks, then plays it and ends the turn', async () => {
        mount(SHIELD, [SHIELD_BASH]);
        await arm(SHIELD_BASH);
        const turn = board().vm.turnLabel;
        press('combat-end-phase');
        expect(picker()).not.toBeNull();
        expect(board().vm.turnLabel).toBe(turn);
        press(`combat-discard-${uidOf('grey-ward')}`);
        expect(picker()).toBeNull();
        expect(board().vm.turnLabel).not.toBe(turn);
        expect(board().stagedUids).toEqual([]);
    });

    it('END goes on past a later staged card that was thrown to the DISCARD', async () => {
        mount(SHIELD, [SHIELD_BASH]);
        await arm(SHIELD_BASH);
        act(() => { board().onStage(uidOf('grey-ward')); });
        act(() => { board().onStage(uidOf('grey-strike')); });
        const turn = board().vm.turnLabel;
        press('combat-end-phase');
        press(`combat-discard-${uidOf('grey-ward')}`);
        await act(async () => { await Promise.resolve(); });
        expect(picker()).toBeNull();
        expect(board().vm.turnLabel).not.toBe(turn);
        expect(board().stagedUids).toEqual([]);
    });

    it('END asks at the first card that needs it; taking it back ends nothing', async () => {
        mount(SHIELD, [SHIELD_BASH]);
        const ward = uidOf('grey-ward');
        act(() => { board().onStage(ward); });
        const uid = uidOf(SHIELD_BASH);
        act(() => { board().onStage(uid); });
        const card = board().vm.hand.find((c) => c.uid === uid)!;
        const die = board().vm.dice.find((d) => !d.spent && d.draggable && dieCanPowerCardVM(d, card.stance))!;
        // A tap arms only while one card is staged.
        act(() => { board().onUnstage(ward); });
        fireGestureHandler(getByGestureTestId(`combat-die-tap-${die.id}`), [
            { state: State.BEGAN }, { state: State.ACTIVE }, { state: State.END },
        ]);
        await act(async () => { await Promise.resolve(); });
        act(() => { board().onStage(ward); });
        const turn = board().vm.turnLabel;
        // The ward was staged again after the shield, so END asks for the shield first.
        press('combat-end-phase');
        await act(async () => { await Promise.resolve(); });
        expect(picker()).not.toBeNull();
        press('combat-discard-back');
        await act(async () => { await Promise.resolve(); });
        expect(board().vm.turnLabel).toBe(turn);
        expect(hand()).toContain(SHIELD_BASH);
        expect(board().stagedUids).not.toContain(uid);
    });

    it.each([CRACKING_SWING, BRIAR_SURGE])('%s says "at random" and does not ask', async (cardId) => {
        mount([cardId, 'grey-strike', 'grey-ward', 'grey-word', 'grey-strike'], [cardId]);
        const { uid } = await arm(cardId);
        press(`combat-apply-${uid}`);
        expect(picker()).toBeNull();
        expect(hand()).not.toContain(cardId);
        expect(spentDice()).toBe(1);
    });
});

describe('a choice the fight outruns', () => {
    it('closes when the board takes no more plays, and for two cards asks until both are touched', () => {
        const { store, enemy } = startRealFight(REAL_FIGHT_FIXTURE, { player: PLAYER });
        const vm = buildCombatViewModel(rollEncounterDice(initializeCombatEncounter(store.getState().player, enemy, SHIELD, 7)).state);
        const [a, b, c] = vm.hand.map((h) => h.uid);
        const onApply = jest.fn();
        const drag = { begin: () => undefined, end: () => undefined, active: null, x: { value: 0 }, y: { value: 0 } } as unknown as DragController;
        const view = (halted: boolean) => withAllProviders(
            <CombatBoard vm={vm} drag={drag} stagedUids={[a!]} halted={halted} discardOptions={() => ({ count: 2, uids: [b!, c!] })}
                onApply={onApply} onStage={jest.fn()} onUnstage={jest.fn()} onDiscard={jest.fn()} onSignature={jest.fn()} onEndPhase={jest.fn()} onInspect={jest.fn()} />,
            { store },
        ).tree;
        const { rerender } = render(view(false));
        press('combat-end-phase');
        expect(screen.getByTestId('combat-discard-title')).toHaveTextContent('DISCARD 2: touch a card');
        press(`combat-discard-${b}`);
        expect(screen.getByTestId('combat-discard-title')).toHaveTextContent('DISCARD 1: touch a card');
        // Touched again, it is taken off the choice.
        press(`combat-discard-${b}`);
        expect(screen.getByTestId('combat-discard-title')).toHaveTextContent('DISCARD 2: touch a card');
        press(`combat-discard-${b}`);
        press(`combat-discard-${c}`);
        expect(onApply).toHaveBeenCalledWith(a, null, false, undefined, undefined, [b, c]);
        press('combat-end-phase');
        rerender(view(true));
        expect(picker()).toBeNull();
    });

    it('END plays the cards before the one that asks, then ends the turn after the pick', async () => {
        const { store, enemy } = startRealFight(REAL_FIGHT_FIXTURE, { player: PLAYER });
        const vm = buildCombatViewModel(rollEncounterDice(initializeCombatEncounter(store.getState().player, enemy, SHIELD, 7)).state);
        const [a, b, c] = vm.hand.map((h) => h.uid);
        const onApply = jest.fn();
        const onEndPhase = jest.fn();
        const drag = { begin: () => undefined, end: () => undefined, active: null, x: { value: 0 }, y: { value: 0 } } as unknown as DragController;
        render(withAllProviders(
            <CombatBoard vm={vm} drag={drag} stagedUids={[a!, b!]} discardOptions={(uid) => (uid === b ? { count: 1, uids: [c!] } : null)}
                onApply={onApply} onStage={jest.fn()} onUnstage={jest.fn()} onDiscard={jest.fn()} onSignature={jest.fn()} onEndPhase={onEndPhase} onInspect={jest.fn()} />,
            { store },
        ).tree);
        press('combat-end-phase');
        await act(async () => { await Promise.resolve(); });
        expect(onApply.mock.calls).toEqual([[a, null, false]]);
        expect(picker()).not.toBeNull();
        expect(onEndPhase).not.toHaveBeenCalled();
        press(`combat-discard-${c}`);
        expect(onApply.mock.calls[1]).toEqual([b, null, false, undefined, undefined, [c]]);
        expect(onEndPhase).toHaveBeenCalledTimes(1);
    });
});
