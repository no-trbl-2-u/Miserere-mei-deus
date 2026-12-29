/**
 * The board badges say how each effect ends: plain, an hourglass with the turns
 * left, an up arrow, or a dotted edge.
 */

import React from 'react';
import { StyleSheet } from 'react-native';
import { describe, expect, it } from '@jest/globals';
import { render, screen, within } from '@testing-library/react-native';
import type { CombatEncounterState } from '@mechanics';

import { EffectChips } from '@/components/combat/encounter/CombatCombatantPane';
import {
    enemyWordChips, spikeChips, weatherChips, type CombatEffectChipVM,
} from '@/state/presenters/combat-encounter.engine';

const state = (patch: object): CombatEncounterState => ({ enemy: {}, player: {}, ...patch }) as unknown as CombatEncounterState;

const weather = state({
    program: {
        el: { infShared: 0, infFoe: 3, infSelf: 0, blizzard: 2, storm: 4, frozen: true },
        spikes: { thorns: 3, reflect: 50, reflectTurns: 2 },
    },
});
const words = state({ enemyWords: { ward: 0, brittle: 2, tangle: 1, leechTurns: 0, leechPotency: 0, undertow: 'body' } });

const chips: CombatEffectChipVM[] = [
    ...weatherChips(weather, 'enemy'), ...spikeChips(weather), ...enemyWordChips(words, 'player'),
];

const chip = (id: string) => screen.getByTestId(`combat-effect-${id}`);
const edge = (id: string): string | undefined => StyleSheet.flatten(chip(id).props.style).borderStyle;
const hourglass = (id: string) => within(chip(id)).queryByTestId('effect-mark-hourglass');
const arrow = (id: string) => within(chip(id)).queryByTestId('effect-mark-grows');

describe('the marks on the badges', () => {
    it.each(['weather-foe-inferno', 'weather-blizzard', 'spike-thorns', 'enemy-word-brittle'])('%s is plain', (id) => {
        render(<EffectChips effects={chips} />);
        expect([hourglass(id), arrow(id), edge(id)]).toEqual([null, null, undefined]);
    });

    it('a timer wears an hourglass with the turns left', () => {
        render(<EffectChips effects={chips} />);
        expect(hourglass('spike-reflect')).toBeTruthy();
        expect(within(chip('spike-reflect')).getByText('2')).toBeTruthy();
        expect(within(chip('spike-reflect')).getByText('50%')).toBeTruthy();
    });

    it('STORM wears the up arrow', () => {
        render(<EffectChips effects={chips} />);
        expect(arrow('weather-storm')).toBeTruthy();
        expect(hourglass('weather-storm')).toBeNull();
    });

    it.each(['weather-frozen', 'enemy-word-tangle', 'enemy-word-seized'])('%s works once: a dotted edge', (id) => {
        render(<EffectChips effects={chips} />);
        expect(edge(id)).toBe('dotted');
        expect(hourglass(id)).toBeNull();
    });
});
