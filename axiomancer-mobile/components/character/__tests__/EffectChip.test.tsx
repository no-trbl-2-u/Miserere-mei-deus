/** An effect with no timer shows its stacks alone, never "0r". */

import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { describe, expect, it } from '@jest/globals';

import { EffectChip } from '@/components/character/EffectChip';
import type { CharacterEffectRow } from '@/state/presenters/character.engine';
import { withAllProviders } from '@/test-utils/withAllProviders';

const meta = (duration: number | null) => {
    const effect: CharacterEffectRow = {
        effectId: 'e', name: 'Held', kind: 'debuff', tint: 'debuff', duration, intensity: 3, description: '',
    };
    render(withAllProviders(<EffectChip effect={effect} />).tree);
    return screen.getByText(/×3/);
};

describe('EffectChip turns', () => {
    it.each<[number | null, string]>([[2, '2r ×3'], [null, '∞ ×3'], [0, '×3'], [-1, '×3']])(
        'duration %s reads %s', (duration, text) => {
            expect(meta(duration).props.children.join('')).toBe(text);
        },
    );
});
