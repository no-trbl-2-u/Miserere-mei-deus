/**
 * The Barnacle on the board: its face, detail and spoken label say
 * SACRIFICE 15, APPLY says what it will really take, and applying it with no
 * die takes that VITAE and the card, also under TANGLE.
 *
 * The drag path needs `measureInWindow`, which jest cannot run, so the drop's
 * verdict is asked of its pure resolver and APPLY is the real press.
 */

import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { describe, expect, it, jest } from '@jest/globals';

import {
    BARNACLE_ID, BARNACLE_SACRIFICE, cardLibrary, getCard, getCardById, playCombatCard, rollEncounterDice,
    type CombatEncounterState,
} from '@mechanics';
import { initProgramLedger } from '@mechanics/Combat/combat.card-program';
import {
    CombatBoard, resolveCardDrop, resolveDieDropTarget, type CombatBoardProps, type DragController,
} from '@/components/combat/encounter/CombatBoard';
import { CombatEncounterPanel } from '@/components/combat/encounter/CombatEncounterPanel';
import { BARNACLE_NO_DIE } from '@/state/presenters/card-program.engine';
import { PROGRAM_COPY, buildCombatViewModel, detailStats, faceStats } from '@/state/presenters/combat-encounter.engine';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { withAllProviders } from '@/test-utils/withAllProviders';

const CARDS = ['grey-strike', 'grey-ward', 'grey-word', 'grey-strike'];
const TANGLED = { ward: 0, brittle: 0, leech: 0, tangle: 3 };

function fight(vitae = 160, extra: Partial<CombatEncounterState> = {}) {
    const { store, combat } = startRealFight(REAL_FIGHT_FIXTURE, {
        player: { knownCards: CARDS, baseStats: { heart: 8, body: 8, mind: 8 }, health: 160, maxHealth: 160 },
        seed: 16,
    });
    const s = rollEncounterDice(combat).state;
    return {
        store,
        s: { ...s, player: { ...s.player, health: vitae }, hand: [{ uid: 'bn1', cardId: BARNACLE_ID }, ...s.hand.slice(1)], ...extra } as CombatEncounterState,
    };
}
const barnacleOf = (s: CombatEncounterState) => buildCombatViewModel(s).hand.find((c) => c.cardId === BARNACLE_ID)!;

describe('what a Barnacle says', () => {
    it('its face and detail print SACRIFICE 15 on the line that needs no die, and no die line', () => {
        const card = barnacleOf(fight().s);
        expect(card.face).toMatchObject({ paidLine: `SACRIFICE ${BARNACLE_SACRIFICE}`, dieless: true, freeGlyphKey: 'SACRIFICE', inert: false });
        expect(card.detail).toMatchObject({ freePill: `SACRIFICE ${BARNACLE_SACRIFICE}`, freeTag: 'NO DIE', diePaidLine: null, paidTag: '' });
        expect(card.detail.rule).toBe(getCardById(BARNACLE_ID)!.description);
        expect(card.detail.keywords.map((k) => k.name)).toEqual(['SACRIFICE']);
        expect(JSON.stringify(card)).not.toMatch(/utility|minor for now|minor right now/i);
    });

    it('no card in the game reaches the placeholder', () => {
        for (const id of [...cardLibrary.map((c) => c.id), BARNACLE_ID, 'pledge']) {
            const source = getCardById(id)!;
            const text = JSON.stringify([faceStats(getCard(id)!, source), detailStats(getCard(id)!, source)]);
            expect([id, /\butility\b|minor for now|minor right now/i.test(text)]).toEqual([id, false]);
        }
    });

    it('wears neither the TANGLE nor the curfew mark, and no other refusal', () => {
        const { s } = fight(160, { enemyWords: TANGLED });
        const card = barnacleOf({ ...s, enemyRiders: { ...s.enemyRiders, curfew: 1, played: 1 } as CombatEncounterState['enemyRiders'] });
        expect(card.play).toMatchObject({ freeBlock: null, paidBlock: BARNACLE_NO_DIE, unscrappable: true, payOff: 15 });
        expect(card.detail.readNote).not.toMatch(/can't be played/);
    });

    it.each([[160, 15], [15, 14], [7, 6], [1, 0]])('at %i VITAE it says %i', (vitae, cost) => {
        expect(barnacleOf(fight(vitae).s).play!.payOff).toBe(cost);
    });
});

describe('where it lands', () => {
    it('stages whatever the tray holds, so its price shows before APPLY', () => {
        const card = barnacleOf(fight().s);
        expect(resolveCardDrop(card, [])).toBe('stage');
        expect(resolveCardDrop(card, [{ color: 'body', spent: false, face: 'mana' }])).toBe('stage');
    });

    it('a die dropped on it is refused, with a reason', () => {
        const card = barnacleOf(fight().s);
        expect(resolveDieDropTarget({ color: 'wild' }, card.uid, true, [card.uid], () => card.stance, {}, () => card.play!.paidBlock)).toBeNull();
        expect(PROGRAM_COPY.blocked(card.name, card.play!.paidBlock!)).toBe("Barnacle can't be played now: it takes no die");
    });

    it('staged, APPLY prints and speaks the price, and there is no die socket', () => {
        const { store, s } = fight(7);
        const vm = buildCombatViewModel(s);
        const onApply = jest.fn();
        const drag = { begin: () => undefined, end: () => undefined, active: null, x: { value: 0 }, y: { value: 0 } } as unknown as DragController;
        const { tree } = withAllProviders(
            <CombatBoard vm={vm} drag={drag} stagedUids={['bn1']} onApply={onApply} onStage={jest.fn()} onUnstage={jest.fn()} onDiscard={jest.fn()} onSignature={jest.fn()} onEndPhase={jest.fn()} onInspect={jest.fn()} />,
            { store },
        );
        render(tree);
        const apply = screen.getByTestId('combat-apply-bn1');
        expect(within(apply).getByText('SACRIFICE 6')).toBeTruthy();
        expect(apply.props.accessibilityLabel).toBe('Apply: SACRIFICE 6 to be rid of the Barnacle');
        expect(screen.queryByTestId('combat-socket-bn1')).toBeNull();
        expect(screen.getByTestId('combat-staged-bn1').props.accessibilityLabel).toMatch(/SACRIFICE 15/);
        fireEvent.press(apply);
        expect(onApply).toHaveBeenCalledWith('bn1', null, false);
    });
});

describe('LEECH on the board', () => {
    it('both LEECH badges speak one number that drops, and no turns left', () => {
        const { store, s } = fight(160, { enemyWords: { ward: 0, brittle: 0, leech: 2 } });
        const vm = buildCombatViewModel({ ...s, program: { ...initProgramLedger(), leech: 3 } });
        const drag = { begin: () => undefined, end: () => undefined, active: null, x: { value: 0 }, y: { value: 0 } } as unknown as DragController;
        const { tree } = withAllProviders(
            <CombatBoard vm={vm} drag={drag} stagedUids={[]} onApply={jest.fn()} onStage={jest.fn()} onUnstage={jest.fn()} onDiscard={jest.fn()} onSignature={jest.fn()} onEndPhase={jest.fn()} onInspect={jest.fn()} />,
            { store },
        );
        render(tree);
        for (const [id, n] of [['enemy-word-leech', 2], ['program-leech', 3]] as const) {
            const said = screen.getByTestId(`combat-effect-${id}`).props.accessibilityLabel;
            expect(said).toContain(`Leech, intensity ${n}, drops by 1 each turn`);
            expect(said).not.toMatch(/turns? left/);
        }
    });
});

describe('in the app', () => {
    function mount() {
        const deck = [BARNACLE_ID, ...CARDS];
        const { store, enemy } = startRealFight(REAL_FIGHT_FIXTURE, {
            player: { knownCards: CARDS, baseStats: { heart: 8, body: 8, mind: 8 }, health: 160, maxHealth: 160 },
        });
        const { tree } = withAllProviders(
            <CombatEncounterPanel enemy={enemy} bootstrapPlayer={store.getState().player} deck={deck} seed={7} onExit={() => undefined} />,
            { store },
        );
        render(tree);
        act(() => { fireEvent.press(screen.getByTestId('combat-enter')); });
    }
    const board = (): CombatBoardProps => screen.UNSAFE_root.findAll(
        (n: { props: unknown }) => !!(n.props as Partial<CombatBoardProps>).drag && !!(n.props as Partial<CombatBoardProps>).stagedUids,
    )[0].props as CombatBoardProps;

    it('applied with no die it leaves the hand and takes the VITAE shown beside it', () => {
        mount();
        const card = board().vm.hand.find((c) => c.cardId === BARNACLE_ID)!;
        const before = board().vm.player.hp;
        const spent = board().vm.dice.filter((d) => d.spent).length;
        act(() => { board().onStage(card.uid); });
        act(() => { board().onApply(card.uid, null, false); });
        expect(board().vm.hand.some((c) => c.uid === card.uid)).toBe(false);
        expect(before - board().vm.player.hp).toBe(card.play!.payOff);
        expect(board().vm.dice.filter((d) => d.spent)).toHaveLength(spent);
    });

    it('its detail shows the written rule and no +DIE row', () => {
        mount();
        act(() => { board().onInspect(board().vm.hand.find((c) => c.cardId === BARNACLE_ID)!); });
        expect(screen.getByTestId('combat-card-detail-rule')).toHaveTextContent(/SACRIFICE 15 to be rid of it/);
        expect(screen.queryByText(/\+DIE/)).toBeNull();
    });
});

it('a body die spent on another card still knocks one off for nothing', () => {
    const { s } = fight();
    const body = { id: 'b', color: 'body' as const, state: 'available' as const, temporary: false, face: 'mana' as const };
    const other = s.hand.find((h) => h.cardId === 'grey-strike') ?? s.hand[1]!;
    const r = playCombatCard({ ...s, dice: [body] }, { uid: other.uid }, true, 'b');
    expect(r.state.hand.some((h) => h.cardId === BARNACLE_ID)).toBe(false);
    expect(r.state.player.health).toBe(s.player.health);
});
