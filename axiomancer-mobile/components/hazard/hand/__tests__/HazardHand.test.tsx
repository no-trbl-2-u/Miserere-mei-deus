/**
 * The two-column hazard screen under a finger: a touch shows a half on the
 * road, a second plays it, a third takes it back; what each half says to a
 * screen reader; the post, the pile and CONFIRM.
 */

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React, { useState } from 'react';
import { StyleSheet } from 'react-native';

import { confirmHazardPuzzle, createHazardPuzzleSession, getHazardCardDef, type HazardPuzzleSession } from '@mechanics';

import { playEffect } from '@/lib/platform/audio';
import { Haptics } from '@/lib/platform/haptics';
import { handColumns, hazardFlatName, HAZARD_SECOND_TOUCH_MS, selectHazardHandVM } from '@/state/presenters/hazard-hand.engine';
import { hazardEffectSpoken, hazardCardEffects, hazardStatPairLabel } from '@/state/presenters/hazard.engine';
import { withAllProviders } from '@/test-utils/withAllProviders';

import type { DragController, DragPayload } from '../../hazardDrop';
import { HAND_CASES } from '../hand.cases';
import { HazardHand } from '../HazardHand';
import { useHandTouches } from '../useHandTouches';

jest.mock('@/lib/platform/audio', () => ({ playEffect: jest.fn() }));
jest.mock('react-native-gesture-handler', () => {
    const chainable = () => {
        const gesture: Record<string, unknown> = {};
        for (const method of ['minDistance', 'enabled', 'onStart', 'onUpdate', 'onEnd', 'onFinalize']) gesture[method] = () => gesture;
        return gesture;
    };
    return { Gesture: { Pan: chainable }, GestureDetector: ({ children }: { children: React.ReactNode }) => children };
});
jest.mock('../../hazardDrop', () => ({
    ...(jest.requireActual('../../hazardDrop') as object),
    measureRect: async () => ({ x: 0, y: 0, width: 750, height: 1334 }),
}));

let now = 1000;
let session: HazardPuzzleSession;
let setSession: (next: HazardPuzzleSession) => void;
const drag = { active: null, begin: jest.fn(), move: jest.fn(), end: jest.fn() } as unknown as DragController & {
    resolveDrop: (payload: DragPayload, x: number, y: number) => Promise<void>;
};
const onHold = jest.fn();
const onConfirm = jest.fn();

function Table({ id }: { id: string }) {
    const { layout, title } = HAND_CASES.find((c) => c.id === id)!;
    const [live, setLive] = useState(() => createHazardPuzzleSession(layout, layout.route));
    session = live;
    setSession = setLive;
    const { gold, opened, refused, touch, dropDie } = useHandTouches(live, setLive);
    return (
        <HazardHand
            vm={selectHazardHandVM(live, handColumns(layout, []), gold)}
            goal={live.goal} title={title} place={null} clock={{ label: '0:41', urgent: false }} confirmLabel="CONFIRM" open
            drag={drag} opened={opened} refused={refused} onTouch={touch} onHold={onHold} onDropDie={dropDie} onConfirm={onConfirm}
        />
    );
}
const open = (id: string) => render(withAllProviders(<Table id={id} />).tree);
const uidOf = (cardId: string) => session.board.hand.find((h) => h.cardId === cardId)!.uid;
const half = (uid: string, which: 'free' | 'die') => screen.getByTestId(`hazard-half-${uid}-${which}`);
/** A touch that comes long enough after the last to count as a new one. */
const touch = (uid: string, which: 'free' | 'die', after = HAZARD_SECOND_TOUCH_MS) => {
    now += after;
    fireEvent.press(half(uid, which));
};

const boxOf = (id: string) => StyleSheet.flatten(screen.getByTestId(id).props.style) as { left: number; top: number; width: number; height: number };
const play = (uid: string, which: 'free' | 'die') => {
    touch(uid, which);
    touch(uid, which);
};

// `useWindowDimensions` is read off the module at call time, so pin it there.
// eslint-disable-next-line @typescript-eslint/no-require-imports -- the module object itself, not an import's copy of it
const RN = require('react-native') as Record<string, unknown>;
const realUseWindowDimensions = RN.useWindowDimensions;
afterEach(() => {
    Object.defineProperty(RN, 'useWindowDimensions', { configurable: true, value: realUseWindowDimensions });
});

beforeEach(() => {
    jest.spyOn(Date, 'now').mockImplementation(() => now);
});
afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
});

describe('a touch, a second and a third', () => {
    it('shows the half on the road, plays it, and takes it back', () => {
        open('bw-m2');
        const haul = uidOf('haul');
        const dice = screen.getAllByTestId(/^hazard-die-d/).length;
        touch(haul, 'die');
        expect(session.board.play).toEqual([]);
        expect(screen.getByTestId('hazard-half-gold')).toBeTruthy();
        expect(screen.getByTestId('hazard-road-preview')).toBeTruthy();
        expect(screen.getByTestId('hazard-road-change-force').props.children).toBe(`+${getHazardCardDef('haul').fp}`);

        touch(haul, 'die');
        expect(session.board.play.map((p) => p.uid)).toEqual([haul]);
        expect(playEffect).toHaveBeenCalledWith('die');
        expect(screen.queryByTestId('hazard-half-gold')).toBeNull();
        expect(screen.getByTestId('hazard-half-used')).toBeTruthy();
        expect(screen.getByTestId('hazard-badge-back')).toBeTruthy();
        expect(screen.getAllByTestId(/^hazard-die-d/)).toHaveLength(dice - 1);

        touch(haul, 'free');
        expect(session.board.play).toEqual([]);
        expect(screen.queryByTestId('hazard-half-used')).toBeNull();
        expect(screen.getAllByTestId(/^hazard-die-d/)).toHaveLength(dice);
    });

    it('a double tap only shows the half', () => {
        open('bw-m2');
        const haul = uidOf('haul');
        touch(haul, 'free');
        touch(haul, 'free', HAZARD_SECOND_TOUCH_MS - 1);
        expect(session.board.play).toEqual([]);
        touch(haul, 'free');
        expect(session.board.play).toHaveLength(1);
    });

    it('a half with no die for it buzzes and plays nothing', () => {
        const warned = jest.spyOn(Haptics, 'notificationAsync').mockResolvedValue(undefined as never);
        open('bw-m2');
        touch(uidOf('scram'), 'die');
        expect(warned).toHaveBeenCalledWith(Haptics.NotificationFeedbackType.Warning);
        expect(screen.queryByTestId('hazard-half-gold')).toBeNull();
        expect(session.board.play).toEqual([]);
    });

    it('holding a card asks to read it and plays nothing', () => {
        open('bw-m2');
        const haul = uidOf('haul');
        fireEvent(half(haul, 'free'), 'longPress');
        expect(onHold).toHaveBeenCalledWith(haul);
        expect(session.board.play).toEqual([]);
    });
});

describe('a locked card folds and a used die leaves (341 A14)', () => {
    const fingers = (n: number) => ({ nativeEvent: { touches: Array.from({ length: n }, () => ({})) } });
    const table = () => screen.getByTestId('hazard-hand-screen');
    /** The left column of River meadow, top to bottom: haul, windread, oath. */
    const column = () => ['haul', 'windread', 'oath'].map((id) => boxOf(`hazard-hand-${[...session.board.hand, ...session.board.play].find((e) => e.cardId === id)!.uid}`));

    it('becomes one line where it lies, and the card under it moves up', () => {
        open('bw-m2');
        const wind = uidOf('windread');
        const before = column();
        play(wind, 'free');
        const after = column();
        expect(screen.getByTestId(`hazard-fold-${wind}`)).toBeTruthy();
        expect(screen.getByTestId('hazard-badge-lock')).toBeTruthy();
        expect(screen.queryByTestId(`hazard-half-${wind}-free`)).toBeNull();
        expect([after[0], after[1]!.top]).toEqual([before[0], before[1]!.top]);
        expect(before[2]!.top - after[2]!.top).toBeCloseTo(before[1]!.height - after[1]!.height, 5);
        expect(after[1]!.height).toBeLessThan(before[1]!.height / 2);
    });

    it('a card that can still come back stays open', () => {
        open('bw-m2');
        const before = column();
        const haul = uidOf('haul');
        play(haul, 'free');
        expect(screen.queryByTestId(`hazard-fold-${haul}`)).toBeNull();
        expect(column()).toEqual(before);
    });

    it('a touch opens it to be read, and another touch or any play folds it', () => {
        open('bw-m2');
        const wind = uidOf('windread');
        play(wind, 'free');
        const line = () => screen.queryByTestId(`hazard-fold-${wind}`);
        fireEvent.press(line()!);
        expect(line()).toBeNull();
        expect(half(wind, 'free')).toBeTruthy();
        expect(session.board.play).toHaveLength(1);
        touch(wind, 'free');
        expect(line()).toBeTruthy();
        fireEvent.press(line()!);
        const haul = uidOf('haul');
        touch(haul, 'free');
        expect(line()).toBeNull();
        touch(haul, 'free');
        expect(line()).toBeTruthy();
        expect(session.board.play).toHaveLength(2);
    });

    it('nothing moves while a finger is down', () => {
        open('bw-m2');
        const wind = uidOf('windread');
        const before = column();
        touch(wind, 'free');
        fireEvent(table(), 'touchStart', fingers(2));
        touch(wind, 'free');
        expect(session.board.play).toHaveLength(1);
        expect(column()).toEqual(before);
        fireEvent(table(), 'touchEnd', fingers(1));
        expect(column()).toEqual(before);
        fireEvent(table(), 'touchEnd', fingers(0));
        expect(column()[2]!.top).toBeLessThan(before[2]!.top);
    });

    it('the dice stay in view while a finger is down, though seven become six', () => {
        open('crowd');
        const dice = () => screen.getAllByTestId(/^hazard-die-d/).length;
        // Ten dice, five stacks. Three spent leave seven, still stacked.
        for (const cardId of ['haul', 'grip', 'scram']) play(uidOf(cardId), 'die');
        const left = session.board.dice.filter((d) => d.state === 'available').length;
        expect(left).toBe(7);
        const stacks = dice();
        expect(stacks).toBe(5);
        const last = uidOf('leap');
        touch(last, 'die');
        fireEvent(table(), 'touchStart', fingers(1));
        touch(last, 'die');
        expect(session.board.dice.filter((d) => d.state === 'available')).toHaveLength(6);
        // That was the last blue one, so its stack alone is gone.
        expect(dice()).toBe(stacks - 1);
        fireEvent(table(), 'touchEnd', fingers(0));
        expect(dice()).toBe(6);
        // And back: the six stay apart under the finger, then stack.
        fireEvent(table(), 'touchStart', fingers(1));
        touch(last, 'die');
        expect(session.board.dice.filter((d) => d.state === 'available')).toHaveLength(7);
        expect(dice()).toBe(6);
        fireEvent(table(), 'touchEnd', fingers(0));
        expect(dice()).toBe(stacks);
    });

    it('the post closes up over a used die, and its die comes back with its card', () => {
        open('bw-m2');
        const haul = uidOf('haul');
        const slots = () => screen.getAllByTestId('hazard-post-slot').length;
        const [before, dice] = [slots(), session.board.dice.length];
        expect(before).toBe(dice);
        play(haul, 'die');
        expect(slots()).toBe(before - 1);
        expect(screen.getAllByTestId(/^hazard-die-d/)).toHaveLength(dice - 1);
        touch(haul, 'die');
        expect(slots()).toBe(before);
        expect(screen.getAllByTestId(/^hazard-die-d/)).toHaveLength(dice);
    });

    it('CONFIRM folds nothing that was open', () => {
        open('bw-m2');
        play(uidOf('haul'), 'free');
        act(() => setSession(confirmHazardPuzzle(session)));
        expect(screen.queryAllByTestId(/^hazard-fold-/)).toEqual([]);
    });
});

describe('a crowded table (341 A15)', () => {
    it('stacks ten dice by colour with a count', () => {
        open('crowd');
        expect(['red', 'blue', 'purple', 'gold', 'hex'].map((k) => screen.getByTestId(`hazard-post-count-${k}`).props.children)).toEqual([3, 2, 1, 3, 1]);
        screen.unmount();
        open('bw-m2');
        expect(screen.queryByTestId(/^hazard-post-count-/)).toBeNull();
    });

    it.each([{ id: 'crowd', scrolls: false }, { id: 'crowd-13', scrolls: true }])('$id at 390 by 844 scrolls: $scrolls', ({ id, scrolls }) => {
        Object.defineProperty(RN, 'useWindowDimensions', { configurable: true, value: () => ({ width: 390, height: 844, scale: 1, fontScale: 1 }) });
        open(id);
        expect(screen.getByTestId('hazard-hand-cards').props.scrollEnabled).toBe(scrolls);
    });
});

describe('a die dragged onto a card', () => {
    it('turns that card\'s right half gold, and one it does not fit buzzes', async () => {
        const warned = jest.spyOn(Haptics, 'notificationAsync').mockResolvedValue(undefined as never);
        open('bw-m2');
        const haul = uidOf('haul');
        const [table, card] = [boxOf('hazard-hand-cards'), boxOf(`hazard-hand-${haul}`)];
        const drop = (kind: 'red' | 'purple') => {
            const die = session.board.dice.find((d) => d.kind === kind)!;
            return act(async () => drag.resolveDrop({ type: 'die', dieId: die.id, die: die as never }, table.left + card.left + 20, table.top + card.top + 20));
        };
        await drop('purple');
        expect(warned).toHaveBeenCalled();
        expect(screen.queryByTestId('hazard-half-gold')).toBeNull();
        await drop('red');
        expect(screen.getByTestId('hazard-half-gold')).toBeTruthy();
        expect(session.board.play).toEqual([]);
        touch(haul, 'die');
        expect(session.board.play).toHaveLength(1);
    });

    it('let go over CONFIRM or the road reaches no card scrolled out under it', async () => {
        Object.defineProperty(RN, 'useWindowDimensions', { configurable: true, value: () => ({ width: 390, height: 844, scale: 1, fontScale: 1 }) });
        const warned = jest.spyOn(Haptics, 'notificationAsync').mockResolvedValue(undefined as never);
        open('crowd-13');
        const list = boxOf('hazard-hand-cards');
        const die = session.board.dice.find((d) => d.kind === 'gold')!;
        const dropAt = (y: number) => act(async () => drag.resolveDrop({ type: 'die', dieId: die.id, die: die as never }, list.left + 20, y));
        // The seventh card on the left runs on under CONFIRM.
        await dropAt(list.top + list.height + 12);
        fireEvent.scroll(screen.getByTestId('hazard-hand-cards'), { nativeEvent: { contentOffset: { x: 0, y: 60 } } });
        // And the first is now up over the road.
        await dropAt(list.top - 20);
        expect(screen.queryByTestId('hazard-half-gold')).toBeNull();
        expect(warned).not.toHaveBeenCalled();
        await dropAt(list.top + 40);
        expect(screen.getByTestId('hazard-half-gold')).toBeTruthy();
    });

    it('let go over nothing does nothing', async () => {
        open('bw-m2');
        const die = session.board.dice[0]!;
        await act(async () => drag.resolveDrop({ type: 'die', dieId: die.id, die: die as never }, -1, -1));
        await act(async () => drag.resolveDrop({ type: 'die', dieId: die.id, die: die as never }, 300, 20));
        expect(screen.queryByTestId('hazard-half-gold')).toBeNull();
    });
});

const COLOR_WORD = { red: 'red', blue: 'blue', purple: 'purple', gold: 'yellow' } as const;

describe('what a screen reader hears (341 A12)', () => {
    it('every half of every card is a button that says the card, the half, its numbers, its effects, its die and what a touch does', () => {
        open('every-card');
        for (const { uid, cardId } of session.board.hand) {
            const def = getHazardCardDef(cardId);
            for (const which of ['free', 'die'] as const) {
                const powered = which === 'die';
                const button = half(uid, which);
                const said = button.props.accessibilityLabel as string;
                expect(button.props.accessibilityRole).toBe('button');
                expect(said).toContain(hazardFlatName(def.name));
                expect(said).toContain(powered ? `half for a ${COLOR_WORD[def.kind]} die` : 'free half');
                expect(said).toContain(hazardStatPairLabel(powered ? (def.fp ?? def.f) : def.f, powered ? (def.ep ?? def.e) : def.e));
                expect(said).toContain(hazardEffectSpoken(hazardCardEffects(def, powered)));
                // The table has one die of each colour, so each card takes its own.
                if (powered) expect(said).toContain(`Takes your ${COLOR_WORD[def.kind]} die.`);
                expect(said).toContain('Touch to see it, again to play it.');
            }
        }
    });

    it('says when a half is shown, played, locked, or has no die', () => {
        open('bw-m2');
        const [haul, wind, scram] = [uidOf('haul'), uidOf('windread'), uidOf('scram')];
        const said = (uid: string, which: 'free' | 'die') => half(uid, which).props.accessibilityLabel as string;
        expect(said(scram, 'die')).toContain('No die you have fits it.');
        touch(haul, 'die');
        expect(said(haul, 'die')).toContain('Touch again to play it.');
        touch(haul, 'die');
        expect(said(haul, 'die')).toContain('Played with a red die. Touch to take it back.');
        expect(said(haul, 'free')).toContain('The other half is played. Touch to take it back.');
        touch(wind, 'free');
        touch(wind, 'free');
        expect(screen.getByTestId(`hazard-fold-${wind}`).props.accessibilityLabel).toContain('Played. It cannot be taken back.');
        expect(screen.getByTestId(`hazard-fold-${wind}`).props.accessibilityState).toEqual({ expanded: false });
    });

    it('the two counts read as progress', () => {
        open('bw-m2');
        const [force, escape] = session.goal as [number, number];
        for (const [kind, need] of [['force', force], ['escape', escape]] as const) {
            const count = screen.getByTestId(`hazard-road-count-${kind}`);
            expect(count.props.accessibilityRole).toBe('progressbar');
            expect(count.props.accessibilityValue).toMatchObject({ now: 0, max: need });
        }
        play(uidOf('haul'), 'free');
        expect(screen.getByTestId('hazard-road-count-force').props.accessibilityValue).toMatchObject({ now: getHazardCardDef('haul').f, max: force });
    });
});

describe('the post, the pile and CONFIRM', () => {
    it('one place says how many cards are left to draw, and goes when none are', () => {
        open('bw-m2');
        expect(screen.getByTestId('hazard-hand-pile').props.accessibilityLabel).toBe('2 to draw');
        const footing = uidOf('footing');
        const before = session.board.hand.length;
        touch(footing, 'die');
        touch(footing, 'die');
        expect(screen.queryByTestId('hazard-hand-pile')).toBeNull();
        expect(session.board.hand).toHaveLength(before - 1 + 2);
    });

    it('CONFIRM can be pressed before the goal is met, and fills once it is', () => {
        open('bw-t5');
        const fill = () => (StyleSheet.flatten(screen.getByTestId('hazard-play-button').props.style) as { backgroundColor: string }).backgroundColor;
        const empty = fill();
        fireEvent.press(screen.getByTestId('hazard-play-button'));
        expect(onConfirm).toHaveBeenCalledTimes(1);
        expect(screen.getByTestId('hazard-play-button').props.accessibilityLabel).toContain('not reached yet');
        play(uidOf('windread'), 'die');
        play(uidOf('footing'), 'free');
        play(uidOf('haul'), 'die');
        play(uidOf('grip'), 'die');
        play(uidOf('scram'), 'free');
        expect(screen.getByTestId('hazard-play-button').props.accessibilityLabel).toContain('The goal is reached.');
        expect(fill()).not.toBe(empty);
    });
});
