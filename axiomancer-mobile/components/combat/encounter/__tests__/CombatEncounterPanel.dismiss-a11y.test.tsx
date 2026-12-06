/**
 * CombatEncounterPanel — every tap-to-dismiss scrim names itself to a screen
 * reader.
 *
 * The card detail, the status tip, the signature info, the momentum note, the
 * board glossary and the pilgrim sheet each lay a full-screen Pressable over
 * the board. Each carries a button role and a label, found by its existing
 * testID. A scrim that holds its own close button (the card detail and the
 * pilgrim sheet) steps out of the reader's tab order so the sheet's words and
 * its close button stay reachable; a scrim with no button inside reads the
 * words it covers and then says how to leave.
 */

import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { describe, expect, it } from '@jest/globals';

import type { CombatBoardProps } from '@/components/combat/encounter/CombatBoard';
import { CombatEncounterPanel } from '@/components/combat/encounter/CombatEncounterPanel';
import { MOMENTUM_GLOSS } from '@/state/combat/keywords';
import {
    COMBAT_CARD_DETAIL_DISMISS_A11Y, COMBAT_DISMISS_A11Y, COMBAT_PILGRIM_DISMISS_A11Y, dismissA11y,
    signatureInfoLines, type CombatEffectChipVM, type CombatSignatureVM,
} from '@/state/presenters/combat-encounter.engine';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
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

/** The board's props, read fresh after each commit. */
function board(): CombatBoardProps {
    return screen.UNSAFE_root.findAll(
        (n: { props: unknown }) => !!(n.props as Partial<CombatBoardProps>).drag && !!(n.props as Partial<CombatBoardProps>).stagedUids,
    )[0].props as CombatBoardProps;
}

function expectScrim(testID: string, label: string, hidden = false) {
    const scrim = screen.getByTestId(testID);
    expect(scrim.props.accessibilityRole).toBe('button');
    expect(scrim.props.accessibilityLabel).toBe(label);
    expect(scrim.props.accessible === false).toBe(hidden);
}

describe('dismissA11y', () => {
    it('reads what the scrim covers, then the way out, and skips empty parts', () => {
        expect(dismissA11y('TITLE', null, 'Body', undefined, '')).toBe(`TITLE. Body. ${COMBAT_DISMISS_A11Y}`);
        expect(dismissA11y()).toBe(COMBAT_DISMISS_A11Y);
    });
});

describe('CombatEncounterPanel dismiss scrims', () => {
    it('the card detail and its tap-anywhere wrappers name the same way out', () => {
        mount();
        const card = board().vm.hand[0];
        act(() => { board().onInspect(card); });
        expectScrim('combat-card-detail', COMBAT_CARD_DETAIL_DISMISS_A11Y, true);
        expectScrim('combat-card-detail-wrap', COMBAT_CARD_DETAIL_DISMISS_A11Y, true);
        expectScrim('combat-card-detail-body', COMBAT_CARD_DETAIL_DISMISS_A11Y, true);
        expect(screen.getByTestId('combat-card-detail-close').props.accessibilityRole).toBe('button');
    });

    it('the status tip reads its words, then dismiss', () => {
        mount();
        const chip: CombatEffectChipVM = {
            effectId: 'burn', glyph: { label: 'Burn', color: '#f00', glyph: '*', kind: 'debuff' } as CombatEffectChipVM['glyph'],
            intensity: 3, duration: 2, gloss: 'Takes damage each turn.',
        };
        act(() => { board().onChip?.(chip); });
        expectScrim('combat-effect-tip', dismissA11y('Burn', 'Takes damage each turn.', 'intensity 3 · 2 turns left'));
    });

    it('the signature info reads the rune, then dismiss', () => {
        mount();
        const sig: CombatSignatureVM = {
            id: 'rune', name: 'Mercy', description: 'Spare the foe.', cost: 2, affordable: false, icon: '*', reason: 'You have too little',
        };
        act(() => { board().onSignatureInfo?.(sig); });
        const lines = signatureInfoLines(sig);
        expectScrim('combat-signature-info', dismissA11y(sig.name, lines.lead, sig.description, lines.meta));
        expect(screen.getByTestId('combat-signature-info').props.accessibilityLabel).toContain(sig.description);
    });

    it('the momentum note reads its words, then dismiss', () => {
        mount();
        act(() => { board().onMomentumInfo?.(); });
        expectScrim('combat-momentum-info', dismissA11y(MOMENTUM_GLOSS.title, MOMENTUM_GLOSS.def, MOMENTUM_GLOSS.surge, MOMENTUM_GLOSS.meta));
    });

    it('the board glossary reads its words, then dismiss', () => {
        mount();
        fireEvent.press(screen.getByTestId('combat-conviction'));
        const label = screen.getByTestId('combat-gloss').props.accessibilityLabel as string;
        expectScrim('combat-gloss', label);
        expect(label.startsWith(`${(screen.getByTestId('combat-gloss-title').props.children as string)}. `)).toBe(true);
        expect(label.endsWith(`. ${COMBAT_DISMISS_A11Y}`)).toBe(true);
    });

    it('the pilgrim sheet steps aside for its own close button', () => {
        mount();
        act(() => { fireEvent.press(screen.getByTestId('combat-player-medallion')); });
        expectScrim('combat-pilgrim-modal', COMBAT_PILGRIM_DISMISS_A11Y, true);
        expect(screen.getByTestId('combat-pilgrim-close').props.accessibilityRole).toBe('button');
    });
});
