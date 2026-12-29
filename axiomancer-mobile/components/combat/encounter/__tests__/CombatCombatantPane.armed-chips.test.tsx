/** An armed one-time effect's badge: its drawn icon, its amount and a dotted edge. */

import React from 'react';
import { StyleSheet } from 'react-native';
import { describe, expect, it } from '@jest/globals';
import { render, screen, within } from '@testing-library/react-native';
import type { CombatEncounterState } from '@mechanics';

import { EffectChips } from '@/components/combat/encounter/CombatCombatantPane';
import { armedChips } from '@/state/presenters/armed-chips.engine';

const state = (patch: object): CombatEncounterState => ({ enemy: {}, player: {}, round: 1, ...patch }) as unknown as CombatEncounterState;

const armed = state({
    program: { nextDouble: true, nextDealBonus: 3, nextSacHeals: true, waives: 0, pendingHeal: 0, attackLess: 0 },
    enemyRiders: { lengthenStatus: 1 },
});

const chip = (id: string) => screen.getByTestId(`combat-effect-armed-${id}`);

describe('the armed badges', () => {
    it.each([
        ['sacrifice-double', 'SACRIFICE', '2×'],
        ['next-deal', 'DEAL', '+3'],
        ['sacrifice-heals', 'SACRIFICE', null],
    ])('%s draws the glyph with its amount inside a dotted edge', (id, keyword, badge) => {
        render(<EffectChips effects={armedChips(armed, 'player')} />);
        expect(StyleSheet.flatten(chip(id).props.style).borderStyle).toBe('dotted');
        expect(within(chip(id)).getAllByLabelText(new RegExp(keyword, 'i'), { includeHiddenElements: true }).length).toBeGreaterThan(0);
        if (badge) expect(within(chip(id)).getByText(badge)).toBeTruthy();
    });

    it('a longer status wears the hourglass as its icon', () => {
        render(<EffectChips effects={armedChips(armed, 'enemy')} />);
        expect(within(chip('longer-status')).getByTestId('effect-mark-hourglass', { includeHiddenElements: true })).toBeTruthy();
        expect(within(chip('longer-status')).getByText('+1')).toBeTruthy();
    });

    it('nothing armed, no badge', () => {
        expect(armedChips(state({ program: {} }), 'player')).toEqual([]);
    });
});
