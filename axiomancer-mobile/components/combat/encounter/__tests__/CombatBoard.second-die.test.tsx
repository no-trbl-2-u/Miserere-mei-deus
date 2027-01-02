/**
 * CombatBoard — the second die on the board (the Cradle Hammer): the cue, both
 * dice staged with the capped number, taking either back, and the refusals.
 *
 * Each fight is a real one with the piece worn; every answer is the engine's
 * `secondDieOffer`, and APPLY is replayed through `playCombatCard`.
 */

import React from 'react';
import { StyleSheet } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import {
    armorLibrary, GREY_ARMOR_ID, GREY_WEAPON_ID, playCombatCard, rollEncounterDice, secondDieOffer, weaponLibrary,
    type CombatEncounterState,
} from '@mechanics';
import {
    CombatBoard, type CombatBoardProps, type DragController,
} from '@/components/combat/encounter/CombatBoard';
import { buildCombatViewModel, SECOND_DIE_COPY } from '@/state/presenters/combat-encounter.engine';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { tapCombatDie } from '@/test-utils/tapCombatDie';
import { withAllProviders } from '@/test-utils/withAllProviders';
import { forceSlate } from '@/theme/slate';
import { THEMES } from '@/theme/themes';

const INSETS = { top: 47, bottom: 34, left: 0, right: 0 };
const noopDrag = (): DragController =>
    ({ begin: () => undefined, end: () => undefined, active: null, x: { value: 0 }, y: { value: 0 } } as unknown as DragController);

const HAMMER = 'weapon-cradle-hammer';
const UID = 'gs';

/** A rolled turn with one grey Strike in hand and three gold dice. */
function fight(weaponId: string = HAMMER) {
    const equipment = {
        weapon: weaponLibrary.find((w) => w.id === weaponId)!,
        armor: armorLibrary.find((a) => a.id === GREY_ARMOR_ID)!,
        relics: [],
    };
    const { combat, store } = startRealFight(REAL_FIGHT_FIXTURE, { seed: 16, player: { equipment } });
    const rolled = rollEncounterDice(combat).state;
    const state: CombatEncounterState = {
        ...rolled,
        hand: [{ uid: UID, cardId: 'grey-strike' }],
        dice: ['a', 'b', 'c'].map((id) => ({ id, color: 'wild', face: 'mana', state: 'available', temporary: false })),
    };
    return { state, store };
}

function renderBoard({ state, store }: ReturnType<typeof fight>) {
    const vm = buildCombatViewModel(state);
    const onApply = jest.fn<CombatBoardProps['onApply']>();
    const onUnstage = jest.fn();
    const props: CombatBoardProps = {
        vm, drag: noopDrag(), stagedUids: [UID],
        onApply, onStage: jest.fn(), onUnstage, onDiscard: jest.fn(),
        onSignature: jest.fn(), onEndPhase: jest.fn(), onInspect: jest.fn(),
        secondDie: vm.takesSecondDie
            ? (uid, second, first, x) => secondDieOffer(state, uid, second, first, x)
            : undefined,
    };
    const tree = (stagedUids: string[], drag = props.drag) => withAllProviders(
        <SafeAreaInsetsContext.Provider value={INSETS}><CombatBoard {...props} drag={drag} stagedUids={stagedUids} /></SafeAreaInsetsContext.Provider>,
        { store },
    ).tree;
    const view = render(tree([UID]));
    const lift = (dieId: string) => view.rerender(tree([UID], {
        ...noopDrag(), active: { type: 'die', dieId, die: vm.dice.find((d) => d.id === dieId)! },
    } as DragController));
    return { onApply, onUnstage, lift, restage: (uids: string[]) => view.rerender(tree(uids)) };
}

const adds = (state: CombatEncounterState): number => {
    const offer = secondDieOffer(state, UID, 'b', 'a');
    if (!offer.ok) throw new Error(offer.reason);
    return offer.adds;
};

describe('the second die, with the Cradle Hammer worn', () => {
    it('cues only once the card has its die, then stages both and APPLYs them', async () => {
        const f = fight();
        const n = adds(f.state);
        expect(n).toBeGreaterThan(0);
        const { onApply } = renderBoard(f);
        expect(screen.queryByTestId('combat-second-hint')).toBeNull();
        expect(screen.queryByTestId(`combat-second-${UID}`)).toBeNull();

        await tapCombatDie('a');
        expect(screen.getByTestId('combat-second-hint').props.children).toBe(SECOND_DIE_COPY.hint(n));
        expect(screen.getByTestId(`combat-second-socket-${UID}`)).toBeTruthy();

        await tapCombatDie('b');
        expect(screen.queryByTestId('combat-second-hint')).toBeNull();
        expect(screen.getByTestId(`combat-return-first-${UID}`)).toBeTruthy();
        expect(screen.getByTestId(`combat-return-second-${UID}`)).toBeTruthy();
        expect(screen.getByTestId(`combat-second-adds-${UID}`).props.children).toBe(SECOND_DIE_COPY.staged(n));
        expect(screen.getByText('APPLY · 2 DICE')).toBeTruthy();

        fireEvent.press(screen.getByTestId(`combat-apply-${UID}`));
        expect(onApply).toHaveBeenCalledWith(UID, 'a', true, undefined, 'b');
        const played = playCombatCard(f.state, { uid: UID }, true, 'a', undefined, undefined, 'b');
        const spent = played.events.filter((e) => e.kind === 'die-spent').map((e) => (e.kind === 'die-spent' ? e.dieId : ''));
        expect(spent).toEqual(expect.arrayContaining(['a', 'b']));
    });

    it('takes either die back', async () => {
        const { onApply, onUnstage } = renderBoard(fight());
        await tapCombatDie('a');
        await tapCombatDie('b');
        fireEvent.press(screen.getByTestId(`combat-return-second-${UID}`));
        expect(screen.queryByTestId(`combat-return-second-${UID}`)).toBeNull();
        expect(screen.getByTestId(`combat-second-socket-${UID}`)).toBeTruthy();

        await tapCombatDie('b');
        fireEvent.press(screen.getByTestId(`combat-return-first-${UID}`));
        fireEvent.press(screen.getByTestId(`combat-apply-${UID}`));
        // The die that stayed powers the card.
        expect(onApply).toHaveBeenCalledWith(UID, 'b', true);
        expect(onUnstage).not.toHaveBeenCalled();
    });

    it('clears both dice when the card leaves staging', async () => {
        const { restage } = renderBoard(fight());
        await tapCombatDie('a');
        await tapCombatDie('b');
        expect(screen.getByTestId(`combat-return-second-${UID}`)).toBeTruthy();
        restage([]);
        restage([UID]);
        expect(screen.queryByTestId('combat-staged-die')).toBeNull();
        expect(screen.queryByTestId(`combat-second-${UID}`)).toBeNull();
    });

    it('invites none when the first DEAL already kills, and says why on a drop', async () => {
        const f = fight();
        const { onApply } = renderBoard({ ...f, state: { ...f.state, enemy: { ...f.state.enemy, health: 1 } } });
        await tapCombatDie('a');
        expect(screen.queryByTestId('combat-second-hint')).toBeNull();
        expect(screen.queryByTestId(`combat-second-${UID}`)).toBeNull();
        await tapCombatDie('b');
        expect(screen.getByTestId('combat-drop-reject').props.children.join('')).toBe(`✕ ${SECOND_DIE_COPY.kills}`);
        fireEvent.press(screen.getByTestId(`combat-apply-${UID}`));
        expect(onApply).toHaveBeenCalledWith(UID, 'a', true);
    });

    it('is once a turn: a spent use shows no cue and refuses with the reason', async () => {
        const f = fight();
        const iron = f.state.iron!;
        renderBoard({ ...f, state: { ...f.state, iron: { ...iron, turn: { ...iron.turn, hammerUsed: true } } } });
        await tapCombatDie('a');
        expect(screen.queryByTestId('combat-second-hint')).toBeNull();
        await tapCombatDie('b');
        expect(screen.getByTestId('combat-drop-reject').props.children.join(''))
            .toBe('✕ you have used the second die this turn');
        expect(screen.queryByTestId(`combat-second-${UID}`)).toBeNull();
    });

    it('leaves the board as it was with no Hammer worn', async () => {
        const f = fight(GREY_WEAPON_ID);
        expect(buildCombatViewModel(f.state).takesSecondDie).toBe(false);
        const { onApply } = renderBoard(f);
        await tapCombatDie('a');
        await tapCombatDie('b');
        expect(screen.queryByTestId(`combat-second-${UID}`)).toBeNull();
        expect(screen.queryByTestId('combat-second-hint')).toBeNull();
        expect(screen.queryByTestId('combat-drop-reject')).toBeNull();
        fireEvent.press(screen.getByTestId(`combat-apply-${UID}`));
        expect(onApply).toHaveBeenCalledWith(UID, 'a', true);
    });
});

describe('the second socket in the slate look', () => {
    afterEach(() => forceSlate(null));

    it('stands on the gold marker while a second die is dragged, like the first socket', async () => {
        forceSlate('slate-on-paper');
        const theme = THEMES['slate-on-paper'];
        const { lift, restage } = renderBoard(fight());
        await tapCombatDie('a');
        expect(screen.getByTestId('slate-second-socket')).toBeTruthy();
        expect(screen.queryByTestId('slate-second-socket-gold')).toBeNull();

        lift('b');
        expect(screen.getByTestId('slate-second-socket-gold')).toBeTruthy();
        expect(StyleSheet.flatten(screen.getByTestId(`combat-second-glyph-${UID}`).props.style).color).toBe(theme.markers.gold.ink);

        restage([UID]);
        expect(screen.queryByTestId('slate-second-socket-gold')).toBeNull();
    });
});
