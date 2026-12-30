// guard-test: pins the popup and pilgrim lines #2526 closed as already right, so it passes on the parent by design
/**
 * The effect popup's meta line for chips with no badge: an armed effect with no
 * amount still says how long it lasts; a standing state chip prints no line.
 * The chips come from a real fight and the presenter, and open in the real panel.
 */

import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { describe, expect, it, jest } from '@jest/globals';
import {
    cardLibrary, playSignatureSkill, rollEncounterDice,
    type CombatEncounterState, type SignatureSkill,
} from '@mechanics';

import type { CombatBoardProps } from '@/components/combat/encounter/CombatBoard';
import { CombatEncounterPanel } from '@/components/combat/encounter/CombatEncounterPanel';
import { buildCombatViewModel, type CombatEffectChipVM } from '@/state/presenters/combat-encounter.engine';
import * as armed from '@/state/presenters/armed-chips.engine';
import { REAL_FIGHT_FIXTURE, realFightFixture, startRealFight } from '@/test-utils/realFight';
import { withAllProviders } from '@/test-utils/withAllProviders';

const CARDS = ['grey-strike', 'grey-ward', 'grey-word', 'grey-strike', 'grey-ward'];

function mount() {
    const { store, enemy } = startRealFight(REAL_FIGHT_FIXTURE, {
        player: { knownCards: CARDS, baseStats: { heart: 8, body: 8, mind: 8 }, health: 160, maxHealth: 160 },
    });
    const { tree } = withAllProviders(
        <CombatEncounterPanel enemy={enemy} bootstrapPlayer={store.getState().player} deck={CARDS} seed={7} onExit={() => undefined} />,
        { store },
    );
    render(tree);
    act(() => { fireEvent.press(screen.getByTestId('combat-enter')); });
}

/** Opens a chip's popup the way the board does. */
function open(chip: CombatEffectChipVM) {
    const board = screen.UNSAFE_root.findAll(
        (n: { props: unknown }) => !!(n.props as Partial<CombatBoardProps>).drag && !!(n.props as Partial<CombatBoardProps>).stagedUids,
    )[0].props as CombatBoardProps;
    act(() => { board.onChip?.(chip); });
}

/** The chip a signature arms, read off the fight by the presenter. */
function armedBy(sig: SignatureSkill['id'], id: string): CombatEffectChipVM {
    const sacrifice = cardLibrary.find((c) => /^SACRIFICE \d+, DEAL/.test(c.program?.free?.text ?? ''))!;
    const { combat } = startRealFight(
        realFightFixture({ level: 1, baseStats: { heart: 5, body: 5, mind: 5 } }),
        { deck: [sacrifice.id, ...CARDS], seed: 5 },
    );
    const rolled: CombatEncounterState = rollEncounterDice(combat).state;
    const state = playSignatureSkill({ ...rolled, signatures: [sig], conviction: 12 }, sig).state;
    return buildCombatViewModel(state).player.effects.find((e) => e.effectId === `armed-${id}`)!;
}

describe('CombatEncounterPanel effect popup, chips with no badge', () => {
    it.each<[SignatureSkill['id'], string, string]>([
        ['sig-crimson-circlet', 'sacrifice-heals', 'until your next SACRIFICE'],
        ['sig-ruby-signet', 'sacrifice-leech', 'until your next SACRIFICE'],
        ['sig-defender-belt', 'guard-hold', "until the foe's turn ends"],
    ])('%s: the popup for %s prints how long it lasts', (sig, id, line) => {
        const chip = armedBy(sig, id);
        expect(chip.noBadge).toBe(true);
        mount();
        open(chip);
        expect(screen.getByTestId('combat-effect-tip-meta').props.children).toBe(line);
    });

    it('a standing state chip prints no meta line, even with a span', () => {
        mount();
        open({
            effectId: 'enemy-counter-lamp', intensity: 1, duration: 0, noBadge: true,
            glyph: { glyph: '☼', color: '#ff0', kind: 'statup', label: 'Lit' },
            gloss: 'The lamp.', span: 'until a Shutter puts it Dark',
        });
        expect(screen.getByTestId('combat-effect-tip')).toBeTruthy();
        expect(screen.queryByTestId('combat-effect-tip-meta')).toBeNull();
    });
});

describe('CombatEncounterPanel, an armed chip in the panel', () => {
    it('the popup plaque draws the chip\'s own icon', () => {
        mount();
        open({
            effectId: 'armed-longer-status', intensity: 1, duration: 0, icon: 'hourglass',
            glyph: { glyph: '?', color: '#ff0', kind: 'statup', label: 'Longer' }, gloss: 'Longer.',
        });
        expect(screen.getAllByTestId('effect-mark-hourglass', { includeHiddenElements: true }).length).toBeGreaterThan(0);
        expect(screen.queryByText('?')).toBeNull();
    });

    it('the pilgrim sheet prints an armed effect\'s amount, never intensity or turns', () => {
        // The presenter makes the chips from an armed ledger; only their way into the panel's own fight is stood in for.
        const ledger = { enemy: {}, player: {}, round: 1, program: { nextDouble: true, nextSacHeals: true, waives: 0, pendingHeal: 0, attackLess: 0 } };
        const chips = armed.armedChips(ledger as unknown as CombatEncounterState, 'player');
        expect(chips.map((c) => c.effectId)).toEqual(['armed-sacrifice-double', 'armed-sacrifice-heals']);
        const spy = jest.spyOn(armed, 'armedChips').mockImplementation((_state, side) => (side === 'player' ? chips : []));
        try {
            mount();
            const board = screen.UNSAFE_root.findAll(
                (n: { props: unknown }) => !!(n.props as Partial<CombatBoardProps>).drag && !!(n.props as Partial<CombatBoardProps>).stagedUids,
            )[0].props as CombatBoardProps;
            act(() => { board.onPlayerInspect?.(); });
            expect(screen.getByText('Sacrifice doubled  ·  2×')).toBeTruthy();
            expect(screen.getByText('Sacrifice heals')).toBeTruthy();
        } finally {
            spy.mockRestore();
        }
    });
});
