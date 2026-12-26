/**
 * The two-column hazard screen under a finger: a touch shows a half on the
 * road, a second plays it, a third takes it back; what each half says to a
 * screen reader; the post, the pile and CONFIRM.
 */

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React, { useState } from 'react';
import { StyleSheet } from 'react-native';

import { createHazardPuzzleSession, getHazardCardDef, type HazardPuzzleSession } from '@mechanics';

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
const drag = { active: null, begin: jest.fn(), move: jest.fn(), end: jest.fn() } as unknown as DragController & {
    resolveDrop: (payload: DragPayload, x: number, y: number) => Promise<void>;
};
const onHold = jest.fn();
const onConfirm = jest.fn();

function Table({ id }: { id: string }) {
    const { layout, title } = HAND_CASES.find((c) => c.id === id)!;
    const [live, setLive] = useState(() => createHazardPuzzleSession(layout, layout.route));
    session = live;
    const { gold, refused, touch, dropDie } = useHandTouches(live, setLive);
    return (
        <HazardHand
            vm={selectHazardHandVM(live, handColumns(layout, []), gold)}
            goal={live.goal} title={title} place={null} clock={{ label: '0:41', urgent: false }} confirmLabel="CONFIRM" open
            drag={drag} refused={refused} onTouch={touch} onHold={onHold} onDropDie={dropDie} onConfirm={onConfirm}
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

    it('a half that did something wears the lock and stays', () => {
        open('bw-m2');
        const wind = uidOf('windread');
        touch(wind, 'free');
        touch(wind, 'free');
        expect(screen.getByTestId('hazard-badge-lock')).toBeTruthy();
        touch(wind, 'free');
        expect(session.board.play.map((p) => p.uid)).toEqual([wind]);
        expect(half(wind, 'free').props.accessibilityState).toMatchObject({ disabled: true });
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

describe('a die dragged onto a card', () => {
    it('turns that card\'s right half gold, and one it does not fit buzzes', async () => {
        const warned = jest.spyOn(Haptics, 'notificationAsync').mockResolvedValue(undefined as never);
        open('bw-m2');
        const haul = uidOf('haul');
        const frame = StyleSheet.flatten(screen.getByTestId(`hazard-hand-${haul}`).props.style) as { left: number; top: number };
        const drop = (kind: 'red' | 'purple') => {
            const die = session.board.dice.find((d) => d.kind === kind)!;
            return act(async () => drag.resolveDrop({ type: 'die', dieId: die.id, die: die as never }, frame.left + 20, frame.top + 20));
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

    it('let go over nothing does nothing', async () => {
        open('bw-m2');
        const die = session.board.dice[0]!;
        await act(async () => drag.resolveDrop({ type: 'die', dieId: die.id, die: die as never }, -1, -1));
        await act(async () => drag.resolveDrop({ type: 'die', dieId: die.id, die: die as never }, 300, 20));
        expect(screen.queryByTestId('hazard-half-gold')).toBeNull();
    });
});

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
                expect(said).toContain(powered ? /half for a (red|blue|purple|yellow) die/.exec(said)![0] : 'free half');
                expect(said).toContain(hazardStatPairLabel(powered ? (def.fp ?? def.f) : def.f, powered ? (def.ep ?? def.e) : def.e));
                expect(said).toContain(hazardEffectSpoken(hazardCardEffects(def, powered)));
                if (powered) expect(said).toMatch(/Takes your (red|blue|purple|yellow) die\./);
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
        expect(said(wind, 'free')).toContain('Played. It cannot be taken back.');
    });

    it('the two counts read as progress', () => {
        open('bw-m2');
        const [force, escape] = session.goal as [number, number];
        for (const [kind, need] of [['force', force], ['escape', escape]] as const) {
            const count = screen.getByTestId(`hazard-road-count-${kind}`);
            expect(count.props.accessibilityRole).toBe('progressbar');
            expect(count.props.accessibilityValue).toMatchObject({ now: 0, max: need });
        }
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
        const play = (cardId: string, which: 'free' | 'die') => {
            const uid = uidOf(cardId);
            touch(uid, which);
            touch(uid, which);
        };
        play('windread', 'die');
        play('footing', 'free');
        play('haul', 'die');
        play('grip', 'die');
        play('scram', 'free');
        expect(screen.getByTestId('hazard-play-button').props.accessibilityLabel).toContain('The goal is reached.');
        expect(fill()).not.toBe(empty);
    });
});
