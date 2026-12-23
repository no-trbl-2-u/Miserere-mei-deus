/**
 * CombatBoard — the passive rule pieces: the any-order Surge chip, the dead
 * gold die, the hands of four to six, and what `iron-fired` shows.
 *
 * Each fight is a real one with the piece worn; the rules are the engine's.
 */

import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import {
    armorLibrary, GREY_ARMOR_ID, GREY_WEAPON_ID, rollEncounterDice, weaponLibrary,
    type CombatEncounterState, type CombatEvent,
} from '@mechanics';
import { CombatGear, useGearFired } from '@/components/combat/encounter/CombatGear';
import {
    CombatBoard, type CombatBoardProps, type DragController,
} from '@/components/combat/encounter/CombatBoard';
import { CombatEncounterPanel } from '@/components/combat/encounter/CombatEncounterPanel';
import { combatDieA11yLabel } from '@/components/combat/encounter/CombatDie';
import {
    buildCombatViewModel, dieCanPowerCardVM, selectCombatLogHistory, selectCombatLogLines,
} from '@/state/presenters/combat-encounter.engine';
import { MOMENTUM_GLOSS } from '@/state/combat/keywords';
import { MOMENTUM_ANY_ORDER_GLOSS } from '@/state/combat/momentum';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { withAllProviders } from '@/test-utils/withAllProviders';

const INSETS = { top: 47, bottom: 34, left: 0, right: 0 };
const noopDrag = (): DragController =>
    ({ begin: () => undefined, end: () => undefined, active: null, x: { value: 0 }, y: { value: 0 } } as unknown as DragController);

/** The grey pair with `ids` worn over it. */
function wearing(...ids: string[]) {
    const pick = (library: typeof weaponLibrary, fallback: string) =>
        library.find((p) => ids.includes(p.id)) ?? library.find((p) => p.id === fallback)!;
    return { weapon: pick(weaponLibrary, GREY_WEAPON_ID), armor: pick(armorLibrary, GREY_ARMOR_ID), relics: [] };
}

function fight(...ids: string[]) {
    return startRealFight(REAL_FIGHT_FIXTURE, { seed: 16, player: { equipment: wearing(...ids) } });
}

/** The first roll (from seed 1 up) under the Habit that turns up a gold mana face. */
function deadenedRoll(): { state: CombatEncounterState; store: ReturnType<typeof fight>['store'] } {
    const { combat, store } = fight('armor-dark-rule-habit');
    for (let seed = 1; seed < 60; seed++) {
        let n = seed;
        const rng = () => { n = (n * 48271) % 2147483647; return n / 2147483647; };
        const state = rollEncounterDice(combat, rng).state;
        if (state.dice.some((d) => d.deadened)) return { state, store };
    }
    throw new Error('no deadened die in sixty rolls');
}

function renderBoard(state: CombatEncounterState, store: ReturnType<typeof fight>['store']) {
    const props: CombatBoardProps = {
        vm: buildCombatViewModel(state), drag: noopDrag(), stagedUids: [],
        onApply: jest.fn(), onStage: jest.fn(), onUnstage: jest.fn(), onDiscard: jest.fn(),
        onSignature: jest.fn(), onEndPhase: jest.fn(), onInspect: jest.fn(),
    };
    render(withAllProviders(
        <SafeAreaInsetsContext.Provider value={INSETS}><CombatBoard {...props} /></SafeAreaInsetsContext.Provider>,
        { store },
    ).tree);
    return props.vm;
}

describe("the Surge chip under the Climber's Irons", () => {
    const live = (state: CombatEncounterState): CombatEncounterState => ({
        ...state,
        momentumV2: { color: 'heart', length: 2 },
        iron: state.iron ? { ...state.iron, chain: ['mind', 'heart'] } : state.iron,
    });

    it('lights the colours played and offers the ones not in the chain', () => {
        const { combat, store } = fight('weapon-climbers-irons');
        const vm = renderBoard(live(rollEncounterDice(combat).state), store);
        expect(vm.momentumV2).toMatchObject({ anyOrder: true, chain: ['mind', 'heart'], next: null, anyOf: ['body'] });
        expect(screen.getByTestId('combat-momentum-next-body')).toBeTruthy();
        expect(screen.queryByTestId('combat-momentum-next-mind')).toBeNull();
        expect(screen.getByTestId('combat-momentum-v2').props.accessibilityLabel)
            .toBe('Momentum 2 of 3 — any order; BODY to advance.');
    });

    it('offers two colours after one play', () => {
        const { combat, store } = fight('weapon-climbers-irons');
        const state = rollEncounterDice(combat).state;
        renderBoard({ ...state, momentumV2: { color: 'body', length: 1 }, iron: { ...state.iron!, chain: ['body'] } }, store);
        expect(screen.getByTestId('combat-momentum-next-heart')).toBeTruthy();
        expect(screen.getByTestId('combat-momentum-next-mind')).toBeTruthy();
    });

    it('keeps the wheel\'s one next colour with no Irons worn', () => {
        const { combat } = fight();
        const vm = buildCombatViewModel({ ...combat, momentumV2: { color: 'heart', length: 1 } });
        expect(vm.momentumV2).toMatchObject({ anyOrder: false, next: 'body', anyOf: [] });
    });
});

describe('the dead gold die under the Dark-Rule Habit', () => {
    it('reads dead, cannot be dragged and powers nothing', () => {
        const { state, store } = deadenedRoll();
        const vm = renderBoard(state, store);
        const die = vm.dice.find((d) => d.deadened)!;
        expect(die).toMatchObject({ color: 'wild', face: 'miss', draggable: false });
        expect(dieCanPowerCardVM(die, 'body')).toBe(false);
        expect(combatDieA11yLabel(die)).toContain('DEADENED');
        expect(screen.getByTestId(`combat-deadened-${die.id}`)).toBeTruthy();
    });

    it('logs the line the roll pushed', () => {
        const { state } = deadenedRoll();
        expect(selectCombatLogHistory(state).map((h) => h.text))
            .toContain('The Dark-Rule Habit: the gold die is dead.');
    });
});

describe('the hand the worn piece fills to', () => {
    it.each([
        ['weapon-cradle-hammer', 4],
        [GREY_WEAPON_ID, 5],
        ['armor-wreck-salvors-harness', 6],
    ])('%s: %i cards in the fan', (id, size) => {
        const { combat, store } = fight(id as string);
        renderBoard(rollEncounterDice(combat).state, store);
        expect(screen.getAllByTestId(/^combat-hand-.+/)).toHaveLength(size as number);
    });
});

describe('iron-fired', () => {
    const event: CombatEvent = {
        kind: 'iron-fired', rule: 'big-hand', itemId: 'armor-wreck-salvors-harness',
        itemName: "Wreck-Salvor's Harness", amount: 3,
    };

    it('is a player-side log line with no float', () => {
        const [line] = selectCombatLogLines([event]);
        expect(line).toMatchObject({
            kind: 'iron-fired', side: 'player', text: "Wreck-Salvor's Harness: -3 VITAE.", float: null,
        });
        const { combat } = fight();
        expect(selectCombatLogHistory({ ...combat, log: [event] }).map((h) => h.text))
            .toEqual(["Wreck-Salvor's Harness: -3 VITAE."]);
    });

    it('lights the rule piece\'s own chip and no other', () => {
        const { combat, store } = fight('armor-wreck-salvors-harness');
        const gear = buildCombatViewModel(combat).gear;
        const Chips = ({ fx }: { fx: CombatBoardProps['fx'] }) => <CombatGear gear={gear} fired={useGearFired(fx)} />;
        render(withAllProviders(<Chips fx={{ seq: 1, events: [event] }} />, { store }).tree);
        expect(screen.getByTestId('combat-gear-armor-wreck-salvors-harness').props.accessibilityLabel)
            .toBe("Wreck-Salvor's Harness: Hand 6. Turn end: 1 VITAE per card held, never last. Fired 1 time this fight.");
        expect(screen.getByTestId(`combat-gear-${GREY_WEAPON_ID}`).props.accessibilityLabel).toContain('Fired 0 times');
    });
});

describe('the six rule pieces on the gear chips', () => {
    const cases: Array<[string, string]> = [
        ['weapon-boat-breakers-hook', 'First scrap: swap with top discard, no Conviction · Special: +2 Conviction'],
        ['weapon-colliers-rake', 'Bank 2 dice. Banked dice gain no pips · Special: +2 Conviction'],
        ['weapon-climbers-irons', 'Surge: any order. Broken chain: -1 Conviction · Special: +2 Conviction'],
        ['weapon-cradle-hammer', 'Second die: DEAL twice (max +16). Hand 4 · Special: +2 Conviction'],
        ['armor-wreck-salvors-harness', 'Hand 6. Turn end: 1 VITAE per card held, never last'],
        ['armor-dark-rule-habit', 'First FREE Attack or Skill twice. Gold die: special only'],
    ];
    it.each(cases)('%s has a chip that says its rule', (id, line) => {
        const { combat } = fight(id);
        expect(buildCombatViewModel(combat).gear.find((g) => g.itemId === id)?.line).toBe(line);
    });
});

/** The panel's Surge popup, opened from the momentum chip on a real fight. */
function openMomentumPopup(...ids: string[]) {
    const { store, enemy } = startRealFight(REAL_FIGHT_FIXTURE, { seed: 16, player: { equipment: wearing(...ids) } });
    render(withAllProviders(
        <CombatEncounterPanel enemy={enemy} bootstrapPlayer={store.getState().player} seed={7} onExit={jest.fn()} />,
        { store },
    ).tree);
    act(() => { fireEvent.press(screen.getByTestId('combat-enter')); });
    act(() => { jest.advanceTimersByTime(5000); });
    act(() => { fireEvent.press(screen.getByTestId('combat-momentum-v2')); });
    return screen.getByTestId('combat-momentum-info-def').props.children as string;
}

describe('the Surge popup', () => {
    beforeEach(() => { jest.useFakeTimers(); });
    afterEach(() => { jest.useRealTimers(); });

    it("says any order under the Climber's Irons", () => {
        expect(openMomentumPopup('weapon-climbers-irons')).toBe(MOMENTUM_ANY_ORDER_GLOSS.def);
    });

    it('keeps the wheel\'s words without them', () => {
        expect(openMomentumPopup()).toBe(MOMENTUM_GLOSS.def);
    });
});

describe('the broken chain, read aloud', () => {
    const broken = (...ids: string[]) => {
        const state = rollEncounterDice(fight(...ids).combat).state;
        return buildCombatViewModel({
            ...state, momentumV2: null, log: [...state.log, { kind: 'momentum-broken' } as CombatEvent],
        }).momentumV2.a11y;
    };

    it('names the repeated colour under the Irons, and the wheel\'s order without them', () => {
        expect(broken('weapon-climbers-irons')).toBe(
            'Momentum BROKEN — a repeated colour collapsed the chain. Play any coloured card to start again.',
        );
        expect(broken()).toBe(
            'Momentum BROKEN — the chain collapsed to nothing. Play the right next colour to rebuild it.',
        );
    });
});
