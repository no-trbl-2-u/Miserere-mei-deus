/**
 * The close-up and the board say what a card does: an effect line only for
 * a half that does something, a sentence for each effect, no scrap line on a
 * puzzle (it has no bin), and spoken labels that name each effect.
 */

import React from 'react';
import { render } from '@testing-library/react-native';

import {
    createHazardPuzzleSession,
    createHazardSession,
    hazardStarterBag,
    getHazardCardDef,
    getHazardPuzzleLayout,
    HAZARD_CRACK_CARD,
    HAZARD_DECK,
} from '@mechanics';
import {
    cardVMFromId,
    hazardEffectSentences,
    hazardEffectSpoken,
    selectHazardViewModel,
    type HazardCardVM,
    type HazardViewModel,
} from '@/state/presenters/hazard.engine';
import { selectHazardPuzzleViewModel } from '@/state/presenters/hazard-puzzle.engine';

import { CardDetailOverlay } from '../HazardOverlays';
import { HazardBoard, type DragController } from '../HazardBoard';

jest.mock('react-native-reanimated', () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Reanimated = require('react-native-reanimated/mock');
    Reanimated.default.call = () => {};
    return Reanimated;
});

jest.mock('react-native-gesture-handler', () => {
    const chainable = () => {
        const gesture: Record<string, unknown> = {};
        for (const method of ['minDistance', 'maxDistance', 'enabled', 'onStart', 'onUpdate', 'onEnd', 'onFinalize']) {
            gesture[method] = () => gesture;
        }
        return gesture;
    };
    return {
        Gesture: { Pan: chainable, Tap: chainable, Exclusive: (...gestures: unknown[]) => gestures[0] },
        GestureDetector: ({ children }: { children: React.ReactNode }) => children,
    };
});

const ALL_IDS = [...HAZARD_DECK.map((d) => d.id), HAZARD_CRACK_CARD.id];

/** A puzzle board's hand holding `cardId`, read through the puzzle presenter. */
function puzzleCard(cardId: string): HazardCardVM {
    const layout = getHazardPuzzleLayout('demo-undercroft-hard');
    const session = createHazardPuzzleSession(layout, 'risk');
    const withCard = { ...session, board: { ...session.board, hand: [{ uid: 'z', cardId, dieId: null }] } };
    return selectHazardPuzzleViewModel(layout, withCard).hand[0];
}

/** A three-round hazard's hand card, read through the live presenter. */
function liveCard(cardId: string): HazardCardVM {
    const session = createHazardSession(7, hazardStarterBag(), 'cracked-cliff');
    return selectHazardViewModel({ hazard: { session: { ...session, hand: [{ uid: 'z', cardId, dieId: null }] } } }).hand[0];
}

describe('the close-up prints only what a half does (A2)', () => {
    it.each(ALL_IDS)('%s: an effect line and a sentence for each half that does something, none otherwise', (id) => {
        const card = cardVMFromId(id);
        const { queryByTestId } = render(<CardDetailOverlay card={card} onClose={jest.fn()} />);
        for (const [half, words, effects] of [
            ['free', card.freeEffectLabel, card.freeEffects],
            ['die', card.poweredEffectLabel, card.poweredEffects],
        ] as const) {
            const line = queryByTestId(`hazard-card-effect-${half}`);
            const sentence = queryByTestId(`hazard-card-effect-text-${half}`);
            if (effects.length === 0) {
                expect(line).toBeNull();
                expect(sentence).toBeNull();
            } else {
                expect(line).not.toBeNull();
                expect([line!.props.children].flat().join('')).toBe(`⬡ ${words}`);
                expect(sentence!.props.children).toBe(hazardEffectSentences(effects));
            }
        }
    });

    it('drops the scrap line and the SALVAGE keyword on a puzzle, which has no bin', () => {
        expect(getHazardCardDef('haul').salvage).toBeDefined();
        const card = puzzleCard('haul');
        expect(card.salvageLabel).toBeNull();
        const { queryByText } = render(<CardDetailOverlay card={card} onClose={jest.fn()} />);
        expect(queryByText(/scrap for/)).toBeNull();
        expect(queryByText('SALVAGE')).toBeNull();
    });

    it('keeps the scrap line on the three-round hazard', () => {
        const card = liveCard('haul');
        expect(card.salvageLabel).not.toBeNull();
        const { getByText } = render(<CardDetailOverlay card={card} onClose={jest.fn()} />);
        expect(getByText(`scrap for ${card.salvageLabel}`)).toBeTruthy();
    });
});

describe('the board speaks each effect (A3)', () => {
    const drag: DragController = { begin: jest.fn(), move: jest.fn(), end: jest.fn(), active: null };
    const props = {
        drag,
        onStage: jest.fn(),
        onUnstage: jest.fn(),
        onPower: jest.fn(),
        onApply: jest.fn(),
        onDiscard: jest.fn(),
        onResolve: jest.fn(),
        onInspect: jest.fn(),
    };

    it('names the effects of a hand card and of a staged one', () => {
        const layout = getHazardPuzzleLayout('demo-undercroft-hard');
        const session = createHazardPuzzleSession(layout, 'risk');
        const board = {
            ...session.board,
            hand: [{ uid: 'h1', cardId: 'pawn', dieId: null }],
            play: [{ uid: 'p1', cardId: 'windread', dieId: session.board.dice[0].id }],
        };
        const vm: HazardViewModel = selectHazardPuzzleViewModel(layout, { ...session, board });
        const { getByTestId } = render(<HazardBoard {...props} vm={vm} />);
        const hand = getByTestId('hazard-hand-h1').props.accessibilityLabel as string;
        expect(hand).toContain(hazardEffectSpoken(vm.hand[0].poweredEffects));
        expect(hand).toContain('Adds a yellow die. Draws two cards.');
        const staged = getByTestId('hazard-staged-p1').props.accessibilityLabel as string;
        expect(staged).toContain('Turns every blocked die yellow. With one or none to turn, adds a yellow die.');
    });
});
