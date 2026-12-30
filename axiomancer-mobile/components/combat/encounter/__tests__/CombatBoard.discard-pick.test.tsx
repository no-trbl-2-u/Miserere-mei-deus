/**
 * Choosing the card to DISCARD, on the board, through the real panel and
 * engine: the play asks once the die is placed, the touched card is the one
 * that goes, taking it back restores the hand and the die, and END asks too.
 */

import React from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { State } from 'react-native-gesture-handler';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';

import { BARNACLE_ID, cardLibrary, initializeCombatEncounter, rollEncounterDice } from '@mechanics';
import { CombatBoard, type CombatBoardProps, type DragController } from '@/components/combat/encounter/CombatBoard';
import { besideCard, DiscardPrompt, SIDE_EDGE } from '@/components/combat/encounter/DiscardPicker';
import { CombatEncounterPanel } from '@/components/combat/encounter/CombatEncounterPanel';
import { buildCombatViewModel, dieCanPowerCardVM } from '@/state/presenters/combat-encounter.engine';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { withAllProviders } from '@/test-utils/withAllProviders';

beforeEach(() => { jest.useFakeTimers({ doNotFake: ['queueMicrotask', 'nextTick'] }); });
afterEach(() => { jest.useRealTimers(); });

const named = (name: string): string => cardLibrary.find((c) => c.name === name)!.id;
const CURSE_ID = named('Grey Curse');
const SHIELD_BASH = named('Shield Bash');
const CRACKING_SWING = named('Cracking Swing');
const BRIAR_SURGE = named('Briar Surge');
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

    it('offers the hand\'s own cards, each drawn once, with the card being paid for and its die still staged', async () => {
        mount(SHIELD, [SHIELD_BASH]);
        const others = board().vm.hand.filter((c) => c.cardId !== SHIELD_BASH);
        const { uid } = await arm(SHIELD_BASH);
        press(`combat-apply-${uid}`);
        const fan = within(screen.getByTestId('combat-hand'));
        for (const card of others) {
            expect(screen.getAllByTestId(`combat-hand-${card.uid}`)).toHaveLength(1);
            // The control is inside the hand card itself, and the hand is where it is.
            expect(fan.getByTestId(`combat-discard-${card.uid}`)).toBeTruthy();
            expect(within(screen.getByTestId(`combat-hand-${card.uid}`)).getByTestId(`combat-discard-${card.uid}`)).toBeTruthy();
        }
        const hidden = { includeHiddenElements: true };
        expect(screen.getByTestId(`combat-staged-${uid}`, hidden)).toBeTruthy();
        expect(screen.getByTestId('combat-staged-die', hidden)).toBeTruthy();
        press('combat-discard-back');
        expect(screen.queryByTestId('combat-discard-scrim', hidden)).toBeNull();
        expect(screen.queryByTestId(`combat-discard-${others[0]!.uid}`)).toBeNull();
        for (const card of others) expect(screen.getAllByTestId(`combat-hand-${card.uid}`)).toHaveLength(1);
    });

    it('the hardware back button takes the play back', async () => {
        const listen = jest.spyOn(BackHandler, 'addEventListener');
        mount(SHIELD, [SHIELD_BASH]);
        const { uid } = await arm(SHIELD_BASH);
        press(`combat-apply-${uid}`);
        const [event, handler] = listen.mock.calls.at(-1)!;
        expect(event).toBe('hardwareBackPress');
        act(() => { expect((handler as () => boolean)()).toBe(true); });
        expect(picker()).toBeNull();
        expect(board().stagedUids).toEqual([]);
        expect(spentDice()).toBe(0);
        listen.mockRestore();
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
        // The board behind is out of a screen reader's reach, and its controls refuse a press.
        const hidden = { includeHiddenElements: true };
        expect(screen.queryByTestId('combat-end-phase')).toBeNull();
        act(() => { fireEvent.press(screen.getByTestId(`combat-apply-${uid}`, hidden)); });
        fireGestureHandler(getByGestureTestId(`combat-card-tap-play-${uid}`), [
            { state: State.BEGAN }, { state: State.ACTIVE }, { state: State.END },
        ]);
        act(() => {
            fireEvent(screen.getByTestId(`combat-hand-${uidOf('grey-strike')}`), 'accessibilityAction', { nativeEvent: { actionName: 'scrap' } });
            fireEvent(screen.getByTestId(`combat-hand-${uidOf('grey-ward')}`), 'accessibilityAction', { nativeEvent: { actionName: 'stage' } });
        });
        act(() => { fireEvent.press(screen.getByTestId('combat-end-phase', hidden)); });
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

describe('a full hand', () => {
    it('offers all seven others out of the hand, the Grey Curse apart, and takes the one touched', () => {
        const { store, enemy } = startRealFight(REAL_FIGHT_FIXTURE, { player: PLAYER });
        const rolled = rollEncounterDice(initializeCombatEncounter(store.getState().player, enemy, SHIELD, 7)).state;
        const vm = buildCombatViewModel({
            ...rolled,
            hand: [...SHIELD, BARNACLE_ID, BARNACLE_ID, BARNACLE_ID].map((cardId, i) => ({ uid: `f${i}`, cardId })),
        });
        const onApply = jest.fn();
        const drag = { begin: () => undefined, end: () => undefined, active: null, x: { value: 0 }, y: { value: 0 } } as unknown as DragController;
        render(withAllProviders(
            <CombatBoard vm={vm} drag={drag} stagedUids={['f0']}
                discardOptions={() => ({ count: 1, uids: ['f1', 'f3', 'f4', 'f5', 'f6', 'f7'] })}
                onApply={onApply} onStage={jest.fn()} onUnstage={jest.fn()} onDiscard={jest.fn()} onSignature={jest.fn()} onEndPhase={jest.fn()} onInspect={jest.fn()} />,
            { store },
        ).tree);
        press('combat-end-phase');
        const offered = ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7'];
        for (const uid of offered) expect(within(screen.getByTestId('combat-hand')).getByTestId(`combat-discard-${uid}`)).toBeTruthy();
        expect(screen.getByTestId('combat-discard-f2').props.accessibilityState).toMatchObject({ disabled: true });
        press('combat-discard-f7');
        expect(onApply).toHaveBeenCalledWith('f0', null, false, undefined, undefined, ['f7']);
    });
});

describe('a card played with no die that asks for a DISCARD', () => {
    it('is not in the lifted hand beside the cards it can take', () => {
        const { store, enemy } = startRealFight(REAL_FIGHT_FIXTURE, { player: PLAYER });
        const rolled = buildCombatViewModel(rollEncounterDice(initializeCombatEncounter(store.getState().player, enemy, SHIELD, 7)).state);
        // No die in the tray: a tap plays the card at once, unstaged.
        const vm = { ...rolled, dice: [] };
        const played = vm.hand.find((c) => c.cardId === 'grey-strike')!;
        const others = vm.hand.filter((c) => c.uid !== played.uid).map((c) => c.uid);
        const drag = { begin: () => undefined, end: () => undefined, active: null, x: { value: 0 }, y: { value: 0 } } as unknown as DragController;
        render(withAllProviders(
            <CombatBoard vm={vm} drag={drag} stagedUids={[]} discardOptions={() => ({ count: 1, uids: others })}
                onApply={jest.fn()} onStage={jest.fn()} onUnstage={jest.fn()} onDiscard={jest.fn()} onSignature={jest.fn()} onEndPhase={jest.fn()} onInspect={jest.fn()} />,
            { store },
        ).tree);
        // A screen reader's "stage" is the drop into play.
        act(() => { fireEvent(screen.getByTestId(`combat-hand-${played.uid}`), 'accessibilityAction', { nativeEvent: { actionName: 'stage' } }); });
        expect(picker()).toBeTruthy();
        const fan = within(screen.getByTestId('combat-hand'));
        expect(fan.queryByTestId(`combat-hand-${played.uid}`)).toBeNull();
        for (const uid of others) expect(fan.getByTestId(`combat-hand-${uid}`)).toBeTruthy();
    });
});

describe('the way out beside the card', () => {
    it.each([40, 200])('is as wide as its place (%i), so it never lies over the card being paid for', (width) => {
        render(<DiscardPrompt title="DISCARD 1" playedName="Shield Bash" top={0} side={{ top: 20, left: SIDE_EDGE, width }} onBack={() => undefined} />);
        expect(StyleSheet.flatten(screen.getByTestId('combat-discard-back').props.style)).toMatchObject({ left: SIDE_EDGE, width, minWidth: 0 });
    });

    it('takes the wider gap, so a card at the left edge still leaves the button room', () => {
        const box = { x: 10, width: 375 };
        expect(besideCard({ x: 10, width: 120 }, box)).toEqual({ left: 120 + SIDE_EDGE, width: 255 - SIDE_EDGE * 2 });
        expect(besideCard({ x: 265, width: 120 }, box)).toEqual({ left: SIDE_EDGE, width: 255 - SIDE_EDGE * 2 });
        expect(besideCard({ x: 137.5, width: 120 }, box)).toEqual({ left: SIDE_EDGE, width: 127.5 - SIDE_EDGE * 2 });
    });
});

describe('a screen turned while the choice is open', () => {
    // The module itself, as the sibling suites pin it: `import *` is a copy the board never reads.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const RN = require('react-native') as Record<string, unknown>;
    const real = RN.useWindowDimensions;
    const screenIs = (width: number, height: number) => Object.defineProperty(RN, 'useWindowDimensions', {
        configurable: true, value: () => ({ width, height, scale: 2, fontScale: 1 }),
    });
    afterEach(() => { Object.defineProperty(RN, 'useWindowDimensions', { configurable: true, value: real }); jest.restoreAllMocks(); });

    it('measures the room again, so the lifted cards move to the new middle', async () => {
        let width = 375;
        screenIs(375, 812);
        const measure = jest.spyOn(View.prototype as unknown as { measure: (cb: (...a: number[]) => void) => void }, 'measure')
            .mockImplementation((cb) => { cb(0, 0, width, 600, 0, 0); });
        const { store, enemy } = startRealFight(REAL_FIGHT_FIXTURE, { player: PLAYER });
        const vm = buildCombatViewModel(rollEncounterDice(initializeCombatEncounter(store.getState().player, enemy, SHIELD, 7)).state);
        const [a, ...others] = vm.hand.map((h) => h.uid);
        const drag = { begin: () => undefined, end: () => undefined, active: null, x: { value: 0 }, y: { value: 0 } } as unknown as DragController;
        // A new array each time, so the board renders on it.
        const view = () => withAllProviders(
            <CombatBoard vm={vm} drag={drag} stagedUids={[a!]} discardOptions={() => ({ count: 1, uids: others })}
                onApply={jest.fn()} onStage={jest.fn()} onUnstage={jest.fn()} onDiscard={jest.fn()} onSignature={jest.fn()} onEndPhase={jest.fn()} onInspect={jest.fn()} />,
            { store },
        ).tree;
        const settle = () => act(async () => { for (let i = 0; i < 6; i++) await Promise.resolve(); });
        const { rerender } = render(view());
        press('combat-end-phase');
        await settle();
        const opened = measure.mock.calls.length;
        expect(opened).toBeGreaterThan(0);
        rerender(view());
        await settle();
        expect(measure.mock.calls.length).toBe(opened);
        width = 812;
        screenIs(812, 375);
        rerender(view());
        await settle();
        expect(measure.mock.calls.length).toBeGreaterThan(opened);
        expect(picker()).not.toBeNull();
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
