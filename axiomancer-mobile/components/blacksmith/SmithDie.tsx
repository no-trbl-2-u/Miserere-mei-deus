/**
 * SmithDie: one die as the fight draws it (`CombatDie`), standing for the die
 * itself on the smith's bench and bill. It shows a mana face and says nothing
 * to a screen reader; the row it stands on names it.
 *
 * Inputs: `color` (the die), `size` (its front face, in points), `testID`.
 * Output: the drawn die.
 */

import React from 'react';

import { CombatDie } from '@/components/combat/encounter/CombatDie';
import type { DieGearColor } from '@mechanics';
import { STANCE_COLORS } from '@/state/presenters/combat-encounter.engine';
import { HUE } from '@/theme/axm';

export function SmithDie({ color, size, testID }: { color: DieGearColor; size: number; testID: string }) {
    return (
        <CombatDie
            die={{
                id: testID,
                color,
                colorHex: STANCE_COLORS[color] ?? HUE.fallbackGrey,
                glyph: '',
                stanceLabel: '',
                spent: false,
                isX: false,
                draggable: false,
                face: 'mana',
            }}
            size={size}
            nested
            testID={testID}
        />
    );
}
