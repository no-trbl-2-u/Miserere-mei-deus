/**
 * Turns on cards: a FREE corner with one timed effect wears an hourglass with
 * its turns, a corner already holding two effects does not, and no corner
 * holds more than two glyphs. Every REFLECT line says its turns.
 */

import React from 'react';
import { describe, expect, it } from '@jest/globals';
import { render, screen, within } from '@testing-library/react-native';
import { CARD_LANES, getCardById } from '@mechanics';

import { CombatCardFace, HAND_CARD_H, HAND_CARD_W } from '@/components/combat/encounter/CombatBoard';
import { programLinesFor } from '@/state/presenters/card-program.engine';
import { rewardCardVMs } from '@/state/presenters/combat-encounter.engine';

const IDS = [...new Set(CARD_LANES.flatMap((l) => l.cardIds))].filter((id) => getCardById(id));
const idOf = (name: string): string => IDS.find((id) => getCardById(id)!.name === name)!;
const draw = (id: string) => render(<CombatCardFace card={rewardCardVMs([id])[0]!} width={HAND_CARD_W} height={HAND_CARD_H} />);
const corner = () => screen.getByTestId('combat-card-face-free-corner');
const paid = () => screen.getByTestId('combat-card-face-paid-line');

describe('the hourglass on the FREE corner', () => {
    it.each([['Turn the Blow', '2'], ['Word', '1']])('%s wears it with %s', (name, turns) => {
        draw(idOf(name));
        const tag = within(corner()).getByTestId('combat-card-face-free-turns');
        expect(within(tag).getByTestId('effect-mark-hourglass')).toBeTruthy();
        expect(tag).toHaveTextContent(turns);
    });

    it.each(['Shared Wound', 'Feeding Mark', 'Cracking Swing', 'Crack the Armour', 'Mirror Barb', 'Riposte', 'Polished Shell'])(
        '%s holds two effects, so it does not, and its FREE line says the turns',
        (name) => {
            draw(idOf(name));
            expect(within(corner()).queryByTestId('effect-mark-hourglass')).toBeNull();
            expect(corner().props.accessibilityLabel).toMatch(/for \d turns?/);
        },
    );

    it('no FREE corner of any card holds more than two glyphs', () => {
        let full = 0;
        for (const id of IDS) {
            draw(id);
            if (screen.queryByTestId('combat-card-face-free-corner')) {
                const inside = within(corner());
                const glyphs = inside.queryAllByTestId(/^(free-mark-glyph-|combat-card-face-free-glyph$|effect-mark-)/).length;
                expect({ id, over: glyphs > 2 }).toEqual({ id, over: false });
                if (glyphs === 2) full += 1;
            }
            screen.unmount();
        }
        // The count must have matched something: some corners do hold two.
        expect(full).toBeGreaterThan(0);
    });
});

describe('a PAID line with a timer prints it', () => {
    it.each(['Mirror Barb', 'Riposte', 'Turn the Blow', 'Polished Shell'])('%s says "for 2 turns" after its REFLECT', (name) => {
        draw(idOf(name));
        expect(paid()).toHaveTextContent(/REFLECT \d+% for 2 turns/);
    });

    it('no FREE or PAID line prints a REFLECT percentage without its turns', () => {
        // A Global's line prints no duration (the Global template).
        const bare = IDS.filter((id) => !getCardById(id)!.program?.global).filter((id) => {
            const { free, paid: paidText } = programLinesFor(getCardById(id)!);
            return /REFLECT \d+%(?! for 2 turns)/.test(`${free} ${paidText}`);
        });
        expect(bare).toEqual([]);
    });
});

describe('the hand card holds a REFLECT line with its turns', () => {
    it('Riposte stands a fourth row instead of cutting its last words', () => {
        draw(idOf('Riposte'));
        expect(paid()).toHaveProp('numberOfLines', 4);
    });

    it('a line with no REFLECT timer keeps three rows', () => {
        draw(idOf('Cracking Swing'));
        expect(paid()).toHaveProp('numberOfLines', 3);
    });
});
