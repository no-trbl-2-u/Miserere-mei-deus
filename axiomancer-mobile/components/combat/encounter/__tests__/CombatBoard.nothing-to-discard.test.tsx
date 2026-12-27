/**
 * CombatBoard — a card whose die line discards more than is left says so.
 *
 * With too few other cards in hand the die line is refused, and the card plays
 * FREE at once even with a matching die lit. While it stands or is dragged a
 * red tag gives the reason and the DISCARD on its die line is struck through;
 * for any other refusal, and for a line that can pay, neither shows.
 */

import React from 'react';
import { act, render, screen } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { State } from 'react-native-gesture-handler';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';

import { cardLibrary, rollEncounterDice, type CombatEncounterState } from '@mechanics';
import { CardTag, CombatBoard, resolveCardDrop, STAND_MS, type DragController } from '@/components/combat/encounter/CombatBoard';
import { buildCombatViewModel, cardTagText, type CombatCardVM, type CombatViewModel } from '@/state/presenters/combat-encounter.engine';
import { struckDiscard } from '@/state/presenters/paid-line.engine';
import { realFightFixture, startRealFight } from '@/test-utils/realFight';
import { withAllProviders } from '@/test-utils/withAllProviders';

beforeEach(() => { jest.useFakeTimers({ doNotFake: ['queueMicrotask', 'nextTick'] }); });
afterEach(() => { jest.useRealTimers(); });

/** Every card in play whose die line opens on a random DISCARD, with its count. */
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
        expect(card.face.paidLine.slice(span.start, span.end)).toMatch(/^DISCARD \d+$/);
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
