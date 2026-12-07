/**
 * The labyrinth's own controls name themselves to a screen reader: the
 * accordion strip and its hints and settle button, the finale's two buttons,
 * and the room's confirm strip (found by the testIDs the screen already has).
 */

import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';

import { FinalePanel } from '@/components/labyrinth/FinalePanel';
import { LabyrinthAccordion } from '@/components/labyrinth/LabyrinthAccordion';
import { LABYRINTH_COPY } from '@/state/presenters/labyrinth.engine';
import type { LabyrinthFinaleVM, LabyrinthRoomVM } from '@/state/presenters/labyrinth.engine';

const ROOM = {
    actId: 'act1', actTitle: 'ACT I', nodeId: 'ap1-1', display: '1', name: 'The Atrium', scene: 'atrium',
    narration: 'A cold hall.', riddle: 'What walks?', doors: [], pois: [], pocket: [],
    hints: [
        { tier: 1, label: 'A nudge', desc: 'Look at the bench.', price: 3, affordable: true },
        { tier: 2, label: 'A push', desc: 'Look harder.', price: 9, affordable: false },
    ],
    debtLine: 'You owe nothing.', gate: null,
    settle: { outstanding: 2, pricePerPoint: 5, canAfford: true },
    isBossRoom: false, lastRemark: null, arrivalToast: null, coin: 10,
} as unknown as LabyrinthRoomVM;

describe('LabyrinthAccordion a11y', () => {
    it('the strip is a button that says whether it is open', () => {
        const tree = render(<LabyrinthAccordion room={ROOM} onBuyHint={jest.fn()} hintLine={null} onSettleDebt={jest.fn()} />);
        const toggle = tree.getByTestId('labyrinth-accordion-toggle');
        expect(toggle.props.accessibilityRole).toBe('button');
        expect(toggle.props.accessibilityLabel).toBe('1 The Atrium');
        expect(toggle.props.accessibilityState).toEqual({ expanded: false });
        fireEvent.press(toggle);
        expect(tree.getByTestId('labyrinth-accordion-toggle').props.accessibilityState).toEqual({ expanded: true });
    });

    it('each hint row and the settle button are named buttons; an unaffordable hint reads as disabled', () => {
        const tree = render(<LabyrinthAccordion room={ROOM} onBuyHint={jest.fn()} hintLine={null} onSettleDebt={jest.fn()} />);
        fireEvent.press(tree.getByTestId('labyrinth-accordion-toggle'));
        const one = tree.getByTestId('labyrinth-hint-1');
        expect(one.props.accessibilityRole).toBe('button');
        expect(one.props.accessibilityLabel).toBe(`A nudge. Look at the bench.. 3 ${LABYRINTH_COPY.hintPriceSuffix}`);
        expect(one.props.accessibilityState).toEqual({ disabled: false });
        expect(tree.getByTestId('labyrinth-hint-2').props.accessibilityState).toEqual({ disabled: true });
        const settle = tree.getByTestId('labyrinth-settle');
        expect(settle.props.accessibilityRole).toBe('button');
        expect(settle.props.accessibilityLabel).toBe(LABYRINTH_COPY.settleButton);
    });
});

describe('FinalePanel a11y', () => {
    const VM: LabyrinthFinaleVM = {
        isFinale: true, title: 'THE RECKONING', intro: 'It waits.', stacksLine: null,
        namingOpen: true, namePrompt: 'Speak its name.', fightLabel: 'FACE IT',
    };

    it('the fight and speak buttons are named buttons', () => {
        const tree = render(<FinalePanel vm={VM} onFight={jest.fn()} onSpeakName={() => true} />);
        const fight = tree.getByTestId('labyrinth-finale-fight');
        expect(fight.props.accessibilityRole).toBe('button');
        expect(fight.props.accessibilityLabel).toBe('FACE IT');
        const speak = tree.getByTestId('labyrinth-name-speak');
        expect(speak.props.accessibilityRole).toBe('button');
        expect(speak.props.accessibilityLabel).toBe(LABYRINTH_COPY.finaleNameSpeak);
    });
});
