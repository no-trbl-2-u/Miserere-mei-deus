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
    program: { nextDouble: true, nextDealBonus: 3, nextSacHeals: true, nextSacLeech: true, waives: 0, pendingHeal: 0, attackLess: 0 },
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

    it.each([
        ['sacrifice-heals', 'HEAL'],
        ['sacrifice-leech', 'LEECH'],
    ])('%s prints the %s glyph where a number would stand', (id, keyword) => {
        render(<EffectChips effects={armedChips(armed, 'player')} />);
        const badge = within(chip(id)).getByTestId(`combat-effect-badge-icon-armed-${id}`);
        expect(within(badge).getAllByLabelText(new RegExp(keyword, 'i'), { includeHiddenElements: true }).length).toBeGreaterThan(0);
    });

    it('a longer status wears the hourglass as its icon', () => {
        render(<EffectChips effects={armedChips(armed, 'enemy')} />);
        expect(within(chip('longer-status')).getByTestId('effect-mark-hourglass', { includeHiddenElements: true })).toBeTruthy();
        expect(within(chip('longer-status')).getByText('+1')).toBeTruthy();
    });

    it('a full row of badges is held to the width it sits in, so it wraps', () => {
        render(<EffectChips effects={armedChips(armed, 'player')} testID="row" />);
        expect(StyleSheet.flatten(screen.getByTestId('row').props.style)).toMatchObject({ flexWrap: 'wrap', maxWidth: '100%' });
    });

    it('nothing armed, no badge', () => {
        expect(armedChips(state({ program: {} }), 'player')).toEqual([]);
    });
});
