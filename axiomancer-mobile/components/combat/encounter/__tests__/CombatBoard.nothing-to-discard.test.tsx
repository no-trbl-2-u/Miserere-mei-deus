/**
 * CombatBoard — a card whose die line discards more than is left says so.
 *
 * With too few other cards in hand the die line is refused, and the card plays
 * FREE at once even with a matching die lit. While it stands or is dragged a
 * red tag gives the reason and the DISCARD on its die line is struck through;
 * for any other refusal, and for a line that can pay, neither shows.
 */

import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { State } from 'react-native-gesture-handler';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';

import { cardLibrary, rollEncounterDice, type CombatEncounterState } from '@mechanics';
import { CombatEncounterPanel } from '@/components/combat/encounter/CombatEncounterPanel';
import { CardTag, CombatBoard, type CombatBoardProps, resolveCardDrop, STAND_MS, type DragController } from '@/components/combat/encounter/CombatBoard';
import { buildCombatViewModel, cardTagText, type CombatCardVM, type CombatViewModel } from '@/state/presenters/combat-encounter.engine';
import { struckDiscard } from '@/state/presenters/paid-line.engine';
import { REAL_FIGHT_FIXTURE, realFightFixture, startRealFight } from '@/test-utils/realFight';
import { withAllProviders } from '@/test-utils/withAllProviders';

beforeEach(() => { jest.useFakeTimers({ doNotFake: ['queueMicrotask', 'nextTick'] }); });
afterEach(() => { jest.useRealTimers(); });

/** Every card in play whose die line opens on a DISCARD, with its count. */
const DISCARDERS = cardLibrary.flatMap((c) => {
    const n = /^DISCARD (\d+)/.exec(c.program?.paid?.text ?? '')?.[1];
    return n ? [{ id: c.id, n: Number(n) }] : [];
});

/** A live fight holding only `hand`, with one lit gold die that fits every card. */
function fight(hand: string[]): { store: ReturnType<typeof startRealFight>['store']; vm: CombatViewModel } {
    const { store, combat } = startRealFight(realFightFixture({ level: 1, baseStats: { heart: 5, body: 5, mind: 5 } }), {
        deck: [...hand, 'grey-strike', 'grey-ward', 'grey-word', 'grey-strike', 'grey-ward'], seed: 5,
    });
    const s: CombatEncounterState = {
        ...rollEncounterDice(combat).state,
        hand: hand.map((cardId, i) => ({ uid: `h${i}`, cardId })),
        dice: [{ id: 'w', color: 'wild', state: 'available', temporary: false, face: 'mana' }],
    };
    return { store, vm: buildCombatViewModel(s) };
}

const callbacks = () => ({
    onApply: jest.fn(), onStage: jest.fn(), onUnstage: jest.fn(), onDiscard: jest.fn(),
    onSignature: jest.fn(), onEndPhase: jest.fn(), onInspect: jest.fn(),
});
const drag = (): DragController =>
    ({ begin: () => undefined, end: () => undefined, active: null, x: { value: 0 }, y: { value: 0 } } as unknown as DragController);

function mount(vm: CombatViewModel, store: ReturnType<typeof startRealFight>['store']) {
    const cbs = callbacks();
    render(withAllProviders(<CombatBoard vm={vm} drag={drag()} stagedUids={[]} {...cbs} />, { store }).tree);
    return cbs;
}

async function tap(uid: string) {
    fireGestureHandler(getByGestureTestId(`combat-card-tap-hand-${uid}`), [
        { state: State.BEGAN }, { state: State.ACTIVE }, { state: State.END },
    ]);
    await act(async () => { await Promise.resolve(); await Promise.resolve(); });
    act(() => { jest.advanceTimersByTime(STAND_MS); });
}

describe('the tag and the struck DISCARD, against the engine', () => {
    it('there is such a card in play (non-vacuity)', () => {
        expect(DISCARDERS.length).toBeGreaterThan(0);
    });

    it.each(DISCARDERS)('$id alone in hand: nothing left, and it plays free with a matching die lit', ({ id }) => {
        const { vm } = fight([id]);
        const card = vm.hand[0];
        expect(cardTagText(card)).toBe('Nothing left to discard');
        const span = struckDiscard(card)!;
        expect(card.face.paidLine.slice(span.start, span.end)).toMatch(/^DISCARD (?:1|2 at random)$/);
        expect(resolveCardDrop(card, vm.dice)).toBe('play');
    });

    it.each(DISCARDERS)('$id with enough other cards: no tag, nothing struck', ({ id, n }) => {
        const card = fight([id, ...Array.from({ length: n }, () => 'grey-strike')]).vm.hand[0];
        expect(cardTagText(card)).toBeNull();
        expect(struckDiscard(card)).toBeNull();
    });

    it('with some cards left but too few, the tag counts them', () => {
        expect(cardTagText({ play: { ...fight(['grey-strike']).vm.hand[0].play!, paidDiscard: { discard: 2, held: 1 } } })).toBe('Only 1 left to discard');
    });
});

describe('on the board', () => {
    const { id } = DISCARDERS[0];

    it('nothing shows while the card lies; standing, it wears the tag and the struck DISCARD, and a second tap plays it free', async () => {
        const { store, vm } = fight([id]);
        const cbs = mount(vm, store);
        expect(screen.queryByTestId('combat-card-tag')).toBeNull();
        expect(screen.queryByTestId('combat-card-face-struck')).toBeNull();
        // A screen reader needs no standing card to hear it.
        expect(screen.getByTestId('combat-hand-h0').props.accessibilityLabel).toContain('Nothing left to discard.');
        await tap('h0');
        expect(screen.getByTestId('combat-card-tag')).toHaveTextContent('Nothing left to discard');
        expect(screen.getAllByTestId('combat-card-face-struck').length).toBeGreaterThan(0);
        await tap('h0');
        expect(cbs.onApply).toHaveBeenCalledWith('h0', null, false);
        expect(cbs.onStage).not.toHaveBeenCalled();
    });

    it.each([
        ['a line that can pay', { paidBlock: null, paidDiscard: null }],
        ['a line refused for its SACRIFICE', { paidBlock: 'why', paidDiscard: null, paidShortfall: { cost: 5, vitae: 3 } }],
        ['a die line shut by the foe', { paidBlock: 'why', paidDiscard: null }],
    ])('%s: standing, it wears neither', async (_name, play) => {
        const { store, vm } = fight([id, 'grey-strike', 'grey-ward']);
        const card = { ...vm.hand[0], play: { ...vm.hand[0].play!, ...play } } as CombatCardVM;
        mount({ ...vm, hand: [card, ...vm.hand.slice(1)] }, store);
        await tap('h0');
        expect(screen.queryByTestId('combat-card-tag')).toBeNull();
        expect(screen.queryByTestId('combat-card-face-struck')).toBeNull();
    });

    it('the tag drawn over the dragged card says the same', () => {
        const { store, vm } = fight([id]);
        render(withAllProviders(<CardTag text={cardTagText(vm.hand[0])} />, { store }).tree);
        expect(screen.getByTestId('combat-card-tag')).toHaveTextContent('Nothing left to discard');
    });
});

describe('on the board, with the engine\'s own read (no hand-set discard)', () => {
    it.each(DISCARDERS)('$id with enough other cards: standing, it wears neither', async ({ id, n }) => {
        const { store, vm } = fight([id, ...Array.from({ length: n }, () => 'grey-strike')]);
        mount(vm, store);
        await tap('h0');
        expect(screen.queryByTestId('combat-card-tag')).toBeNull();
        expect(screen.queryByTestId('combat-card-face-struck')).toBeNull();
    });
});

describe('the dragged card\'s ghost, in the panel', () => {
    function mountPanel() {
        const { store, enemy } = startRealFight(REAL_FIGHT_FIXTURE, {
            player: { knownCards: ['grey-strike', 'grey-ward', 'grey-word'], baseStats: { heart: 8, body: 8, mind: 8 }, health: 160, maxHealth: 160 },
        });
        render(withAllProviders(
            <CombatEncounterPanel enemy={enemy} bootstrapPlayer={store.getState().player} deck={['grey-strike', 'grey-ward', 'grey-word', 'grey-strike', 'grey-ward']} seed={7} onExit={() => undefined} />,
            { store },
        ).tree);
        act(() => { fireEvent.press(screen.getByTestId('combat-enter')); });
        act(() => { jest.advanceTimersByTime(5000); });
        const board = (): CombatBoardProps => screen.UNSAFE_root.findAll(
            (n: { props: unknown }) => !!(n.props as Partial<CombatBoardProps>).drag && !!(n.props as Partial<CombatBoardProps>).stagedUids,
        )[0].props as CombatBoardProps;
        return board;
    }
    const ghost = () => screen.getByTestId('combat-drag-ghost', { includeHiddenElements: true });
    const within = (testID: string) => screen.queryAllByTestId(testID, { includeHiddenElements: true })
        .filter((n) => { for (let p = n.parent; p; p = p.parent) if (p === ghost()) return true; return false; });

    it('a card with nothing to discard carries the tag and the struck DISCARD', () => {
        const board = mountPanel();
        const card = fight([DISCARDERS[0].id]).vm.hand[0];
        act(() => { board().drag.begin({ type: 'card', from: 'hand', uid: card.uid, card }, 100, 600); });
        expect(within('combat-card-tag')).toHaveLength(1);
        expect(within('combat-card-tag')[0]).toHaveTextContent('Nothing left to discard');
        expect(within('combat-card-face-struck').length).toBeGreaterThan(0);
    });

    it('a card whose die line can pay carries neither, in the ghost that just showed both', () => {
        const board = mountPanel();
        const { id, n } = DISCARDERS[0];
        const stuck = fight([id]).vm.hand[0];
        act(() => { board().drag.begin({ type: 'card', from: 'hand', uid: stuck.uid, card: stuck }, 100, 600); });
        expect(within('combat-card-tag')).toHaveLength(1);
        expect(within('combat-card-face-struck').length).toBeGreaterThan(0);
        const card = fight([id, ...Array.from({ length: n }, () => 'grey-strike')]).vm.hand[0];
        act(() => { board().drag.begin({ type: 'card', from: 'hand', uid: card.uid, card }, 100, 600); });
        expect(within('combat-card-face-paid-line').length).toBeGreaterThan(0);
        expect(within('combat-card-tag')).toHaveLength(0);
        expect(within('combat-card-face-struck')).toHaveLength(0);
    });
});
