/**
 * CombatBoard — the refused rune says why (EQ1 A6).
 *
 * A rune that cannot fire shows its reason on the column, not only in its
 * a11y label. Short of Conviction it reads "◆n" as before; refused by
 * `signatureCastBlock` for any other reason (no GUARD to turn into THORNS,
 * a SACRIFICE already armed) it carries a distinct
 * refused mark, and its details say the reason at their foot
 * (`signatureFoot`). The touch itself is `CombatBoard.signature-hold`.
 *
 * The fight is the real one: the default fixture is bw-w2's Quay-Crab, with no
 * GUARD up, so Lee Shore is refused there whatever the Conviction; The Open
 * Hand is never refused for a reason of its own. Each rune prints its own cost:
 * Owed in Blood ◆3, The Open Hand ◆4, Lee Shore ◆5 (LR1d A11).
 */

import React from 'react';
import { StyleSheet } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import { describe, expect, it, jest } from '@jest/globals';

import { getSignatureSkill, rollEncounterDice, type CombatEncounterState } from '@mechanics';
import { CombatBoard, type DragController } from '@/components/combat/encounter/CombatBoard';
import { buildCombatViewModel, type CombatSignatureVM } from '@/state/presenters/combat-encounter.engine';
import { signatureBlocked, signatureFoot } from '@/state/presenters/signature-skill.engine';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { withAllProviders } from '@/test-utils/withAllProviders';

const CARDS = ['grey-strike', 'grey-ward', 'grey-word', 'grey-strike'];
const noopDrag = (): DragController =>
    ({ begin: () => undefined, end: () => undefined, active: null, x: { value: 0 }, y: { value: 0 } } as unknown as DragController);
const RUBY = 'sig-ruby-signet';
const THORN = 'sig-defender-signet';
const HAND = 'sig-disarming-plea';
const WORN: CombatEncounterState['signatures'] = [HAND, RUBY, THORN];
const NO_GUARD = 'No GUARD to turn into THORNS';
const HAND_COST = getSignatureSkill(HAND)!.cost;
const THORN_COST = getSignatureSkill(THORN)!.cost;
const RUBY_COST = getSignatureSkill(RUBY)!.cost;

function fight(conviction: number) {
    const real = startRealFight(REAL_FIGHT_FIXTURE, { player: { knownCards: CARDS }, seed: 16 });
    const combat = { ...rollEncounterDice(real.combat).state, signatures: WORN, conviction, guard: 0 };
    return { ...real, combat };
}

const sig = (combat: CombatEncounterState, id: string): CombatSignatureVM =>
    buildCombatViewModel(combat).signatures.find(s => s.id === id)!;

describe('A6 — the signature VM splits short-of-Conviction from refused', () => {
    it('with Conviction to spare, Owed in Blood and The Open Hand are castable and Lee Shore is refused', () => {
        const { combat } = fight(9);
        expect(combat.enemy.name).toMatch(/quay-crab/i);
        expect(sig(combat, RUBY)).toMatchObject({ affordable: true, refused: false, reason: null });
        expect(sig(combat, HAND)).toMatchObject({ affordable: true, refused: false, reason: null });
        expect(sig(combat, THORN)).toMatchObject({ affordable: false, refused: true, reason: NO_GUARD });
    });

    it('short of Conviction, The Open Hand reads short while Lee Shore still reads refused', () => {
        const { combat } = fight(0);
        expect(sig(combat, HAND)).toMatchObject({ affordable: false, refused: false });
        expect(sig(combat, HAND).reason).toMatch(/Conviction/);
        // More Conviction would not lift the refusal, so the refusal is the reason.
        expect(sig(combat, THORN)).toMatchObject({ affordable: false, refused: true, reason: NO_GUARD });
    });

    it('a Owed in Blood whose next SACRIFICE is already armed is refused, not short', () => {
        const { combat } = fight(9);
        const armed = { ...combat, program: { ...(combat.program ?? {}), nextSacLeech: true } } as CombatEncounterState;
        expect(sig(armed, RUBY)).toMatchObject({
            affordable: false, refused: true, reason: 'Your next SACRIFICE already adds LEECH',
        });
    });
});

describe('A6 — the column shows the three states', () => {
    function renderBoard(conviction: number) {
        const { store, combat } = fight(conviction);
        const { tree } = withAllProviders(
            <CombatBoard
                vm={buildCombatViewModel(combat)} drag={noopDrag()} stagedUids={[]}
                onApply={jest.fn()} onStage={jest.fn()} onUnstage={jest.fn()} onDiscard={jest.fn()}
                onSignature={jest.fn()} onEndPhase={jest.fn()} onInspect={jest.fn()}
            />,
            { store },
        );
        render(tree);
    }
    const label = (id: string) => screen.getByTestId(`combat-signature-${id}`).props.accessibilityLabel as string;
    const ring = (id: string) => StyleSheet.flatten(screen.getByTestId(`combat-skill-rune-${id}`).props.style) as Record<string, unknown>;

    it('castable: a solid ring and no refused mark', () => {
        renderBoard(9);
        expect(screen.queryByTestId(`combat-signature-refused-${RUBY}`)).toBeNull();
        expect(ring(RUBY).borderStyle).toBe('solid');
        expect(label(RUBY)).not.toMatch(/refused|Needs/);
    });

    it('short of Conviction: each rune prints its own "◆n" on a solid ring, no refused mark', () => {
        renderBoard(0);
        expect(screen.queryByTestId(`combat-signature-refused-${RUBY}`)).toBeNull();
        expect(ring(RUBY).borderStyle).toBe('solid');
        expect(screen.getAllByText(`◆${RUBY_COST}`).length).toBe(1);
        expect(screen.getAllByText(`◆${HAND_COST}`).length).toBe(1);
        expect(screen.queryByTestId(`combat-signature-refused-${HAND}`)).toBeNull();
        expect(label(RUBY)).toContain(`Needs ${RUBY_COST}. You have 0.`);
        expect(label(RUBY)).not.toMatch(/refused/);
    });

    it('refused: a dashed ring and the refused mark, even short of Conviction', () => {
        renderBoard(0);
        expect(screen.getByTestId(`combat-signature-refused-${THORN}`)).toBeTruthy();
        expect(ring(THORN).borderStyle).toBe('dashed');
        expect(label(THORN)).toMatch(/refused: .*No GUARD/);
    });
});

describe('A6 — the line at the foot of the details', () => {
    it('a refused skill says the engine\'s reason, however much Conviction there is', () => {
        for (const have of [0, 9]) {
            const { combat } = fight(have);
            expect(signatureFoot(sig(combat, THORN), have, 'rest')).toEqual({ line: NO_GUARD, tone: 'blocked' });
        }
    });

    it('a short skill names both numbers', () => {
        const { combat } = fight(2);
        expect(signatureFoot(sig(combat, HAND), 2, 'rest')).toEqual({ line: `Needs ${HAND_COST}. You have 2.`, tone: 'blocked' });
        // A blocked skill never reads as filling.
        expect(signatureFoot(sig(combat, HAND), 2, 'holding').tone).toBe('blocked');
    });

    it('a castable skill says what the hold is doing', () => {
        const { combat } = fight(9);
        const s = sig(combat, RUBY);
        expect(signatureBlocked(s, 9)).toBeNull();
        expect(signatureFoot(s, 9, 'rest')).toEqual({ line: `Hold to spend ${RUBY_COST}`, tone: 'ready' });
        expect(signatureFoot(s, 9, 'holding')).toEqual({ line: 'Keep holding', tone: 'holding' });
        expect(signatureFoot(s, 9, 'early')).toEqual({ line: 'Let go early: nothing spent', tone: 'early' });
    });
});
