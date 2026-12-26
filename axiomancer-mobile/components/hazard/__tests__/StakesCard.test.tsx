/**
 * 154.5 (A5): the stakes card says three things, the place, the goal and the
 * time, in a TYPE_ROLES face. Costs and pay stay in the presenter. 341 A18: the
 * goal line wears the road's step and lamp, and the card holds the place's own
 * line and what the player's stats unlock.
 */

import React from 'react';
import { render, within } from '@testing-library/react-native';

import { StakesCard } from '../StakesCard';
import { TYPE_ROLES } from '@/theme/axm';
import { RoadLampIcon, RoadStepIcon } from '../road/RoadPieces';
import { hazardPuzzleStakesGoalParts } from '@/state/presenters/hazard-puzzle.copy';

const STAKES = {
    place: 'River meadow',
    kindLine: 'Hazard · holds the road',
    goalLine: 'Goal: Force 18 | Escape 10',
    goalParts: hazardPuzzleStakesGoalParts([18, 10]),
    timeLine: 'Time: 60 secs',
    lines: [
        { key: 'fail', label: 'FALLING SHORT COSTS', values: ['Up to −4 VITAE'] },
        { key: 'clear', label: 'CLEARING PAYS', values: ['XP and a find'] },
        { key: 'opens', label: 'Opens', values: ['the road to Moored ship'] },
    ],
    cta: 'Face it',
};

describe('StakesCard', () => {
    it('shows the place, the goal and the time, and no costs, pay or road', () => {
        const view = render(<StakesCard stakes={STAKES as never} onFace={() => undefined} />);
        expect(view.getByTestId('hazard-stakes-place').props.children).toBe('River meadow');
        expect(view.getByTestId('hazard-stakes-goal').props.accessibilityLabel).toBe('Goal: Force 18 | Escape 10');
        expect(view.getByText('Time: 60 secs')).toBeTruthy();
        expect(view.queryByText(/VITAE/)).toBeNull();
        expect(view.queryByText(/CLEARING PAYS/)).toBeNull();
        expect(view.queryByTestId('hazard-stakes-opens')).toBeNull();
        expect(view.queryByTestId('hazard-stakes-kind')).toBeNull();
    });

    it('sets the goal in a legible role face, not the thin condensed one', () => {
        const view = render(<StakesCard stakes={STAKES as never} onFace={() => undefined} />);
        const texts = within(view.getByTestId('hazard-stakes-goal')).getAllByText(/./);
        expect(texts.map((t) => t.props.children)).toEqual(['Goal:', 'Force 18', '|', 'Escape 10']);
        for (const t of texts) expect(JSON.stringify(t.props.style)).toContain(TYPE_ROLES.sectionHead.fontFamily);
    });

    it('puts one step by Force and one lamp by Escape, on either kind of goal', () => {
        for (const goal of [27, [18, 10]] as const) {
            const goalParts = hazardPuzzleStakesGoalParts(goal);
            expect(goalParts.filter((p) => p.picture === 'step').map((p) => p.text.split(' ')[0])).toEqual(['Force']);
            expect(goalParts.filter((p) => p.picture === 'lamp').map((p) => p.text.split(' ')[0])).toEqual(['Escape']);
            const view = render(<StakesCard stakes={{ ...STAKES, goalParts } as never} onFace={() => undefined} />);
            expect([view.UNSAFE_getAllByType(RoadStepIcon), view.UNSAFE_getAllByType(RoadLampIcon)].map((found) => found.length)).toEqual([1, 1]);
            view.unmount();
        }
    });

    it('holds the place\'s own line and the unlocks when there are any', () => {
        const view = render(<StakesCard stakes={{ ...STAKES, storyLine: 'The toll gate stands open.', unlockLine: 'Your stats unlock: +1 RED die (HEART 4).' } as never} onFace={() => undefined} />);
        expect(view.getByTestId('hazard-node-line').props.children).toBe('The toll gate stands open.');
        expect(view.getByTestId('hazard-puzzle-unlocks')).toBeTruthy();
        view.rerender(<StakesCard stakes={STAKES as never} onFace={() => undefined} />);
        expect(view.queryByTestId('hazard-node-line')).toBeNull();
        expect(view.queryByTestId('hazard-puzzle-unlocks')).toBeNull();
    });
});
