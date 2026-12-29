/**
 * Hermetic tests — the forge teaches its own words (cluster S5-talk-C12).
 *
 * The smith sold "drawing a miss out true" and "hardening a face into
 * something that pays", then printed `1 BOON · 2 MANA · 3 MISS` per die, two
 * buttons labelled HONE and TEMPER, and a PURSE counted in `s`. Not one of
 * those words is introduced anywhere else in the game.
 *
 * Contract asserted here: holding a face says which of the three it is and
 * what it pays; every face on the bench names itself; the strip states the
 * trade HONE and TEMPER each make; the purse and every price are a number by a
 * coin, read aloud in shillings, and a printed unit is SHILLINGS (CRITIQUE LOW,
 * the pass-84 village fix's residue); and no control offers to charge a player
 * "diamonds" — the combat board's CONVICTION glyph.
 */

import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, within } from '@testing-library/react-native';
import React from 'react';

import BlacksmithScreen from '@/app/blacksmith/index';
import { BLACKSMITH_SMITH_LINE } from '@/state/presenters/blacksmith.copy';
import { createAppActions } from '@/state/actions';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { createAppStore, type AppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';

// Hoisted above the imports by babel-plugin-jest-hoist: this screen pops the
// route the moment its slice empties, so the router must be stubbed.
jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({
        replace: jest.fn(),
        push: jest.fn(),
        back: jest.fn(),
        canGoBack: () => true,
    }),
}));

/** A budget that leaves every trade affordable, so no price turns red. */
const FAT_PURSE = 500;

/** Flatten a `<Text>`'s children into the string a player reads. */
function textOf(node: { props: { children?: unknown } }): string {
    const children = node.props.children;
    return (Array.isArray(children) ? children : [children])
        .map((c) => (typeof c === 'number' ? String(c) : typeof c === 'string' ? c : ''))
        .join('');
}

/** An anvil visit, rendered. It opens straight onto the work screen (168.5). */
function forge() {
    const store: AppStore = createAppStore({ adapter: createMemoryAdapter() });
    const actions = createAppActions(store);
    actions.beginBlacksmith({ budget: FAT_PURSE });
    return render(
        <GameStoreProvider store={store}>
            <BlacksmithScreen />
        </GameStoreProvider>,
    );
}

/** One of the heart die's faces of each kind, by its place. */
const PLACE = { BOON: 0, MANA: 1, MISS: 3 } as const;
const KINDS = ['BOON', 'MANA', 'MISS'] as const;

/** What a face says when a finger rests on it. */
function heldNote(kind: (typeof KINDS)[number]) {
    const r = forge();
    fireEvent(r.getByTestId(`blacksmith-die-heart-face-${PLACE[kind]}`), 'longPress');
    return r.getByTestId('blacksmith-face-note');
}

describe('the smith names the faces he is selling (S5-talk-C12)', () => {
    it('opens straight onto the work screen, the smith\'s line where the intro was', () => {
        const r = forge();

        expect(r.queryByTestId('blacksmith-intro')).toBeNull();
        expect(r.queryByTestId('blacksmith-begin')).toBeNull();
        // The store stands on the windmill, a node with no smith of its own.
        expect(textOf(r.getByTestId('blacksmith-smith-line'))).toContain(BLACKSMITH_SMITH_LINE);
        expect(r.getByTestId('blacksmith-forging')).toBeTruthy();
    });

    it('says what MISS, MANA and BOON each pay when the face is held', () => {
        expect(heldNote('MISS')).toHaveTextContent(/^MISS.*powers nothing/);
        expect(heldNote('MANA')).toHaveTextContent(/^MANA.*powers one paid line of a card/);
        expect(heldNote('BOON')).toHaveTextContent(/^BOON.*Powers a card of the die's color.*weapon.*special/);
        for (const kind of KINDS) expect(heldNote(kind)).not.toHaveTextContent(/CONVICTION/);
    });
});

describe('the forging table decodes its own readouts (S5-talk-C12)', () => {
    it('names each face where it lies', () => {
        const r = forge();

        for (const kind of KINDS) {
            expect(r.getByTestId(`blacksmith-die-heart-face-${PLACE[kind]}`).props.accessibilityLabel)
                .toContain(`HEART die, face ${PLACE[kind] + 1} of 6, ${kind}`);
        }
    });

    it('states the trade HONE and TEMPER each make', () => {
        const r = forge();

        expect(r.getByTestId('blacksmith-trade-hone').props.accessibilityLabel).toMatch(/^Hone a MISS face to MANA: /);
        expect(r.getByTestId('blacksmith-trade-temper').props.accessibilityLabel).toMatch(/^Temper a MANA face to BOON: /);
    });

    it('reads the purse out in shillings, the unit the prices are in', () => {
        const purse = within(forge().getByLabelText(`${FAT_PURSE} shillings`));

        expect(textOf(purse.getByTestId('blacksmith-budget'))).toBe(`${FAT_PURSE}`);
    });

    it('gives each price in shillings, not a bare `s`', () => {
        const r = forge();

        for (const verb of ['hone', 'temper']) {
            const price = textOf(r.getByTestId(`blacksmith-trade-${verb}-price`));
            expect(price).toMatch(/^\d+$/);
            expect(r.getByTestId(`blacksmith-trade-${verb}`).props.accessibilityLabel).toMatch(new RegExp(`: ${price} shillings$`));
        }
        fireEvent.press(r.getByTestId('blacksmith-tab-card'));
        expect(textOf(r.getByTestId('blacksmith-offer-upgrade-price'))).toMatch(/^\d+ SHILLINGS$/);
    });

    it('never offers to charge a screen reader in diamonds', () => {
        const r = forge();
        const priced = [
            'blacksmith-trade-hone', 'blacksmith-trade-temper',
            `blacksmith-die-heart-face-${PLACE.MISS}`, `blacksmith-die-heart-face-${PLACE.MANA}`,
        ];

        for (const id of priced) {
            const label = r.getByTestId(id).props.accessibilityLabel as string;
            expect(label).not.toMatch(/diamond/i);
            expect(label).toContain('shillings');
        }
    });
});
