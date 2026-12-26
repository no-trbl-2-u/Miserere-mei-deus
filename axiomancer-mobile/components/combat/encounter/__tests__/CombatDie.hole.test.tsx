/**
 * A die that missed falls through the shelf: a hole and no cube, whatever its
 * colour, while a spent die stays up as a dimmed cube. The two differ in shape,
 * not only in shade. A cracked, deadened or X die, dead for another reason,
 * keeps its cube.
 */
import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { describe, expect, it } from '@jest/globals';

import { CombatDie, combatDieA11yLabel, combatDieFootprint, dieFallsThrough } from '@/components/combat/encounter/CombatDie';
import { STANCE_COLORS, type CombatDieVM } from '@/state/presenters/combat-encounter.engine';

const COLOURS = ['heart', 'body', 'mind', 'wild'] as const;
const die = (color: CombatDieVM['color'], over: Partial<CombatDieVM> = {}): CombatDieVM => ({
    id: 'd', color, colorHex: STANCE_COLORS[color as 'heart'] ?? '#c9a24b', glyph: '♥', stanceLabel: String(color).toUpperCase(),
    spent: false, isX: false, draggable: true, face: 'mana', ...over,
} as CombatDieVM);

describe.each(COLOURS)('a %s die', (color) => {
    it('that missed draws a hole and no cube', () => {
        render(<CombatDie die={die(color, { face: 'miss', draggable: false })} size={47} />);
        expect(screen.getByTestId('combat-hole-d')).toBeTruthy();
        expect(screen.queryByTestId('combat-cube-d')).toBeNull();
    });

    it('that is spent draws a dimmed cube and no hole', () => {
        render(<CombatDie die={die(color, { spent: true, draggable: false })} size={47} />);
        expect(screen.getByTestId('combat-cube-d')).toBeTruthy();
        expect(screen.queryByTestId('combat-hole-d')).toBeNull();
        expect(screen.getByTestId('combat-die-d').props.style.opacity).toBeLessThan(1);
    });
});

describe('the hole', () => {
    it('keeps the whole die’s box and says what it said', () => {
        const missed = die('mind', { face: 'miss', draggable: false });
        render(<CombatDie die={missed} size={47} />);
        const el = screen.getByTestId('combat-die-d');
        expect(el.props.style).toMatchObject(combatDieFootprint(47));
        expect(el.props.accessibilityLabel).toBe(combatDieA11yLabel(missed));
    });

    it('is only for a miss: a cracked, deadened or X die stays up', () => {
        expect(dieFallsThrough(die('body', { face: 'miss' }))).toBe(true);
        for (const over of [{ cracked: true }, { deadened: true }, { isX: true }]) {
            expect(dieFallsThrough(die('body', { face: 'miss', ...over }))).toBe(false);
        }
        expect(dieFallsThrough(die('body', { face: 'special' }))).toBe(false);
        expect(dieFallsThrough(die('body', { face: undefined }))).toBe(false);
    });
});
