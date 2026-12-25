/**
 * The hazard overlays, the item and equipment modals, the tooltip scrim, the
 * two sheets and the kit's pressable name themselves to a screen reader: each
 * is found by the testID it already had and read for a role and a label. A
 * scrim whose card holds its own buttons steps out of the reader's order; a
 * scrim with no button inside reads what it covers, then how to leave.
 */

import { describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import React from 'react';
import { Text } from 'react-native';
import { armorLibrary, createCharacter, GREY_ARMOR_ID, type Equipment } from '@mechanics';

import { KitPressable } from '@/components/experience/KitSurface';
import { CardDetailOverlay, OutcomeOverlay, ResolveFlashOverlay } from '@/components/hazard/HazardOverlays';
import { HazardPuzzleOutcomePanel } from '@/components/hazard/puzzle/HazardPuzzleOutcomePanel';
import { HazardPuzzleStrip } from '@/components/hazard/puzzle/HazardPuzzleStrip';
import { EquipmentDetailModal } from '@/components/inventory/EquipmentDetailModal';
import { ItemModal } from '@/components/inventory/ItemModal';
import { FeedbackSheet } from '@/components/menu/FeedbackSheet';
import { RulesGlossarySheet } from '@/components/settings/RulesGlossarySheet';
import { DISMISS_A11Y, dismissA11y } from '@/state/presenters/a11y-labels';
import { selectEquipmentDetailViewModel } from '@/state/presenters/equipment-detail.engine';
import type { HazardCardVM, HazardOutcomeVM, HazardResolveFlashVM } from '@/state/presenters/hazard.engine';
import { HAZARD_PUZZLE_BACK_LABEL, HAZARD_PUZZLE_CLAIM_LABEL } from '@/state/presenters/hazard-puzzle.copy';
import type { ItemModalViewModel } from '@/state/presenters/inventory.modal.engine';
import { FEEDBACK_COPY, SETTINGS_COPY } from '@/state/presenters/settings.engine';
import { createAppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { withAllProviders } from '@/test-utils/withAllProviders';

function expectNamed(testID: string, role: string, label: string | undefined, hidden = false) {
    const node = screen.getByTestId(testID);
    expect(node.props.accessibilityRole).toBe(role);
    expect(node.props.accessibilityLabel).toBe(label);
    expect(node.props.accessible === false).toBe(hidden);
}

describe('hazard overlays', () => {
    const flash: HazardResolveFlashVM = {
        cleared: false, verdict: 'The door holds', roundRoman: 'II', carryNote: 'Momentum carried',
        stats: [
            { key: 'force', label: 'FORCE', got: 5, need: 4, ok: true },
            { key: 'escape', label: 'ESCAPE', got: 2, need: 3, ok: false },
        ],
    };
    const outcome: HazardOutcomeVM = { tier: 'complete', word: 'Victory', sub: 'Complete', line: 'Done.', ctaLabel: 'Continue', marks: [] };
    const card: HazardCardVM = {
        uid: 'u', cardId: 'c', name: 'Test Card', kind: 'red', rarity: 'common', dead: false, utility: false,
        free: { force: 3, escape: 1 }, powered: { force: 5, escape: 2 }, freeEffectLabel: '', poweredEffectLabel: '',
        flavor: 'Free action description', keywords: [{ id: 'k', name: 'SALVAGE', desc: 'Keep it.' }],
        dieAvailable: true, poweredByDieId: null, applied: false, salvageLabel: null,
    };

    it('the resolve flash reads the round, the verdict, each stat and the tap to continue', () => {
        render(<ResolveFlashOverlay flash={flash} onDone={jest.fn()} />);
        expectNamed(
            'hazard-resolve-flash', 'button',
            'ROUND II — FAILED. The door holds. FORCE 5 / 4 ✓. ESCAPE 2 / 3 ✕. Momentum carried. TAP TO CONTINUE',
        );
    });

    it('the outcome continue button reads its own label', () => {
        render(<OutcomeOverlay outcome={outcome} onContinue={jest.fn()} />);
        expectNamed('hazard-outcome-continue', 'button', 'Continue');
    });

    it('the card detail reads the card and its keywords, then dismiss; the ledger tap steps aside', () => {
        render(<CardDetailOverlay card={card} onClose={jest.fn()} />);
        expectNamed('hazard-card-detail', 'button', dismissA11y('Test Card', 'SALVAGE: Keep it.'));
        expectNamed('hazard-card-detail-keywords-tap', 'button', dismissA11y('Test Card'), true);
    });

    it('the puzzle claim and back buttons read their visible words', () => {
        render(
            <>
                <HazardPuzzleOutcomePanel
                    vm={{ cleared: true, mark: 'O', headline: 'Through', reachedLabel: 'Reached', rewards: [], penalties: [] }}
                    onDone={jest.fn()}
                />
                <HazardPuzzleStrip clockLabel={null} clockUrgent={false} reserveLabel="0" unlockLine="" onBack={jest.fn()} />
            </>,
        );
        expectNamed('hazard-puzzle-done', 'button', HAZARD_PUZZLE_CLAIM_LABEL);
        expectNamed('hazard-puzzle-back', 'button', HAZARD_PUZZLE_BACK_LABEL);
    });
});

describe('item and equipment modals', () => {
    const itemVm: ItemModalViewModel = {
        itemId: 'p', name: 'Test Potion', description: 'Heals', mode: 'use', confirmPrompt: 'Drink?', confirmLabel: 'DRINK',
        previewLines: [], statDeltas: [], effectDeltas: [], itemModifiers: [], replacingName: null, notWornLine: null,
    };

    it('the item modal scrim reads its name then dismiss; its card is not a stop', () => {
        const { tree } = withAllProviders(<ItemModal modalVm={itemVm} onConfirm={jest.fn()} onCancel={jest.fn()} />);
        render(tree);
        expectNamed('item-modal-backdrop', 'button', dismissA11y('Test Potion'), true);
        expectNamed('item-modal-card', 'none', 'Test Potion', true);
    });

    it('the equipment detail scrim reads its name then dismiss; its card is not a stop', () => {
        const armor = armorLibrary.find((a) => a.id === GREY_ARMOR_ID) as Equipment;
        const store = createAppStore({ adapter: createMemoryAdapter() });
        const base = store.getState().player;
        store.setState({ player: { ...base, ...createCharacter({ id: base.id, name: base.name, level: base.level, baseStats: base.baseStats, inventory: [armor], equipment: [] }) } });
        const vm = selectEquipmentDetailViewModel(store.getState(), armor.id)!;
        render(<EquipmentDetailModal vm={vm} onClose={jest.fn()} onEquip={jest.fn()} onUnequip={jest.fn()} />);
        expectNamed('equip-detail-backdrop', 'button', dismissA11y(vm.name), true);
        expectNamed('equipment-detail-modal', 'none', vm.name, true);
    });
});

describe('sheets and kit', () => {
    it('the feedback and rules sheets name their scrims from their own close words', () => {
        render(
            <>
                <FeedbackSheet visible onSubmit={() => undefined} onClose={jest.fn()} />
                <RulesGlossarySheet visible onClose={jest.fn()} />
            </>,
        );
        expectNamed('feedback-sheet-backdrop', 'button', FEEDBACK_COPY.cancel);
        expectNamed('rules-glossary-sheet-backdrop', 'button', SETTINGS_COPY.rulesGlossaryClose);
    });

    it('the kit pressable is a button with the label it was given, worn or plain', () => {
        const piece = 'action-button-vellum' as React.ComponentProps<typeof KitPressable>['piece'];
        render(
            <>
                <KitPressable piece={piece} wear accessibilityLabel="Worn" testID="kit-worn"><Text>A</Text></KitPressable>
                <KitPressable piece={piece} wear={false} accessibilityLabel="Plain" testID="kit-plain"><Text>B</Text></KitPressable>
                <KitPressable piece={piece} wear={false} plainOpacity accessibilityLabel="Faded" testID="kit-faded"><Text>C</Text></KitPressable>
            </>,
        );
        expectNamed('kit-worn', 'button', 'Worn');
        expectNamed('kit-plain', 'button', 'Plain');
        expectNamed('kit-faded', 'button', 'Faded');
    });
});

describe('dismiss words', () => {
    it('share one word', () => {
        expect(dismissA11y()).toBe(DISMISS_A11Y);
    });
});
