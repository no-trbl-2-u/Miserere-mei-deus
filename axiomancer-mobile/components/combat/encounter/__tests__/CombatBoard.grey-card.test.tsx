/**
 * CombatBoard — a card neither line of which can be played now is grey and
 * says why.
 *
 *   1. Against the engine, for every die set of the drop table and every card
 *      in play: `cardStuck` names a reason exactly when `playCombatCard`
 *      refuses both lines.
 *   2. The reasons: the missing colour, no die left, the foe's limit, a cost.
 *   3. On the board: the grey face and its tag, a second tap that does nothing,
 *      a drop into play that leaves the card standing in the hand, a drop on
 *      SCRAP that still scraps it, and nothing grey before the dice land.
 */

import React from 'react';
import { Text, View } from 'react-native';
import { act, render, screen } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { State } from 'react-native-gesture-handler';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';

import { BARNACLE_ID, cardLibrary, playCombatCard, rollEncounterDice, type CombatEncounterState, type CombatManaDie } from '@mechanics';
import { cardStuck, CombatBoard, GreyCard, HAND_CARD_W, resolveCardDrop, STAND_MS, type DragController } from '@/components/combat/encounter/CombatBoard';
import { buildCombatViewModel, PROGRAM_COPY, type CombatCardVM, type CombatViewModel } from '@/state/presenters/combat-encounter.engine';
import { realFightFixture, startRealFight } from '@/test-utils/realFight';
import { withAllProviders } from '@/test-utils/withAllProviders';

beforeEach(() => { jest.useFakeTimers({ doNotFake: ['queueMicrotask', 'nextTick'] }); });
afterEach(() => { jest.useRealTimers(); jest.restoreAllMocks(); });

const die = (color: CombatManaDie['color'], extra: Partial<CombatManaDie> = {}): CombatManaDie =>
    ({ id: `d-${color}`, color, state: 'available', temporary: false, face: 'mana', ...extra }) as CombatManaDie;
/** The die sets of the drop test's table. */
const TRAYS: Record<string, CombatManaDie[]> = {
    'all four lit': [die('heart'), die('body'), die('mind'), die('wild')],
    'heart only': [die('heart')],
    'body only': [die('body')],
    'mind only': [die('mind')],
    'the gold die only': [die('wild')],
    'only spent dice': [die('body', { state: 'spent' }), die('wild', { state: 'spent' })],
    'a miss and a spent die': [die('body', { face: 'miss' }), die('mind', { state: 'spent' })],
    'an X die and a miss': [die('x', { state: 'locked' }), die('heart', { face: 'miss' })],
};

function fight(hand: string[], dice: CombatManaDie[], over: Partial<CombatEncounterState> = {}) {
    const { store, combat } = startRealFight(realFightFixture({ level: 1, baseStats: { heart: 5, body: 5, mind: 5 } }), {
        deck: [...hand, 'grey-strike', 'grey-ward', 'grey-word', 'grey-strike', 'grey-ward'], seed: 5,
    });
    const s = rollEncounterDice(combat).state;
    const state: CombatEncounterState = {
        ...s,
        enemy: { ...s.enemy, health: 4000, maxHealth: 4000 },
        hand: hand.map((cardId, i) => ({ uid: `h${i}`, cardId })),
        dice, reserve: [], ...over,
    };
    return { store, state, vm: buildCombatViewModel(state) };
}
const tangle = (s: CombatEncounterState, n: number): Partial<CombatEncounterState> => ({ enemyWords: { ...s.enemyWords, tangle: n } as CombatEncounterState['enemyWords'] });

/** True when the engine takes the play: the card leaves the hand. */
const accepts = (s: CombatEncounterState, paid: boolean): boolean => {
    const left = (t: CombatEncounterState) => !t.hand.some((h) => h.uid === 'h0');
    if (!paid) return left(playCombatCard(s, { uid: 'h0' }, false).state);
    return s.dice.some((d) => left(playCombatCard(s, { uid: 'h0' }, true, d.id).state));
};

const IN_PLAY = cardLibrary.filter((c) => c.program && c.id !== BARNACLE_ID);

describe('cardStuck against the engine', () => {
    it.each(Object.keys(TRAYS))('tray: %s. Under TANGLE and without, a card is stuck exactly when the engine takes neither line', (tray) => {
        const wrong: string[] = [];
        let stuckSeen = 0;
        for (const card of IN_PLAY) for (const n of [0, 2]) {
            const base = fight([card.id, 'grey-strike', 'grey-ward'], TRAYS[tray]).state;
            const s = { ...base, ...tangle(base, n) };
            const vm = buildCombatViewModel(s);
            const stuck = cardStuck(vm.hand[0], vm.dice) !== null;
            const neither = !accepts(s, false) && !accepts(s, true);
            if (stuck) stuckSeen += 1;
            if (stuck !== neither) wrong.push(`${card.id}, TANGLE ${n}: stuck ${stuck}, engine takes neither ${neither}`);
            expect(resolveCardDrop(vm.hand[0], vm.dice) === 'stand').toBe(stuck);
        }
        expect(wrong).toEqual([]);
        if (tray !== 'all four lit' && tray !== 'the gold die only') expect(stuckSeen).toBeGreaterThan(0);
    });

    it.each(Object.keys(TRAYS))('tray: %s. Under the foe\'s card limit, once it is reached every card is stuck on the limit and the engine takes none', (tray) => {
        for (const card of IN_PLAY) {
            const base = fight([card.id, 'grey-strike', 'grey-ward'], TRAYS[tray]).state;
            const s = { ...base, enemyRiders: { curfew: 1, played: 1 } } as CombatEncounterState;
            const vm = buildCombatViewModel(s);
            expect(vm.hand[0].play?.shutBy).toBe('limit');
            expect(cardStuck(vm.hand[0], vm.dice)).toBe(PROGRAM_COPY.stuckLimit);
            expect(resolveCardDrop(vm.hand[0], vm.dice)).toBe('stand');
            expect(accepts(s, false) || accepts(s, true)).toBe(false);
        }
    });

    it('a card limit not yet reached leaves the cards as they were', () => {
        const base = fight([IN_PLAY[0].id, 'grey-ward'], TRAYS['all four lit']).state;
        const s = { ...base, enemyRiders: { curfew: 2, played: 1 } } as CombatEncounterState;
        const vm = buildCombatViewModel(s);
        expect(vm.hand[0].play?.shutBy).toBeNull();
        expect(cardStuck(vm.hand[0], vm.dice)).toBeNull();
        expect(accepts(s, false)).toBe(true);
    });

    it('a Barnacle is never stuck', () => {
        for (const dice of Object.values(TRAYS)) {
            const { state } = fight([BARNACLE_ID, 'grey-strike'], dice);
            const vm = buildCombatViewModel({ ...state, ...tangle(state, 3) });
            expect(cardStuck(vm.hand[0], vm.dice)).toBeNull();
        }
    });
});

describe('what the tag says', () => {
    const TANGLED = { freeBlock: 'tangled', paidBlock: null, paidDiscard: null, shutBy: 'tangle' as const };
    const lit = (color: string) => ({ color, spent: false, face: 'mana' as const });

    it('names the colour that is missing', () => {
        expect(cardStuck({ stance: 'heart', play: TANGLED }, [lit('mind')])).toBe('Tangled: needs a purple die');
        expect(cardStuck({ stance: 'body', play: TANGLED }, [lit('mind')])).toBe('Tangled: needs a red die');
        expect(cardStuck({ stance: 'mind', play: TANGLED }, [lit('body')])).toBe('Tangled: needs a blue die');
    });

    it('says when no die is left, whatever the card’s colour', () => {
        const spent = [{ ...lit('heart'), spent: true }, { ...lit('body'), face: 'miss' as const }];
        for (const stance of ['heart', 'any']) {
            expect(cardStuck({ stance, play: TANGLED }, spent)).toBe('No die left. It lifts when you end your turn.');
        }
    });

    it('a foe’s limit on cards, and a cost the card itself cannot pay', () => {
        expect(cardStuck({ stance: 'any', play: { freeBlock: 'x', paidBlock: 'x', shutBy: 'limit' } }, [lit('body')])).toBe('No more cards this turn');
        const floor = 'that SACRIFICE would leave you below 1 VITAE';
        expect(cardStuck({ stance: 'any', play: { freeBlock: floor, paidBlock: floor } }, [lit('body')])).toBe('That SACRIFICE would leave you below 1 VITAE');
        expect(cardStuck({ stance: 'any', play: { ...TANGLED, paidBlock: 'x', paidDiscard: { discard: 1, held: 0 } } }, [lit('body')])).toBe('Nothing left to discard');
    });

    it('fits the card at 360 wide: no word is wider than it', () => {
        // Rosarivo's widest mean advance, on the tag's 12pt line less its padding.
        const widest = (text: string) => Math.max(...text.split(' ').map((w) => w.length)) * 12 * 0.62;
        for (const text of [PROGRAM_COPY.stuckTangled('heart'), PROGRAM_COPY.stuckNoDie, PROGRAM_COPY.stuckLimit, PROGRAM_COPY.discardTag(0)]) {
            expect(widest(text)).toBeLessThanOrEqual(HAND_CARD_W - 8);
        }
    });
});

describe('on the board', () => {
    it('a card that is not grey leaves touch to its parent, so the hidden drag ghost takes none', async () => {
        const { toJSON, rerender } = await render(<GreyCard on><Text>face</Text></GreyCard>);
        const wrapper = () => (toJSON() as { props: { pointerEvents?: string } }).props.pointerEvents;
        expect(wrapper()).toBe('none');
        await rerender(<GreyCard on={false}><Text>face</Text></GreyCard>);
        expect(wrapper()).toBeUndefined();
    });

    type Resolver = (payload: unknown, x: number, y: number) => Promise<void>;

    /** Let the thrown dice land: their report crosses back on a microtask. */
    const land = () => act(async () => { jest.advanceTimersByTime(5000); await Promise.resolve(); await Promise.resolve(); });

    async function mount(vm: CombatViewModel, store: ReturnType<typeof startRealFight>['store'], at: { trash?: boolean } = {}) {
        jest.spyOn(View.prototype as unknown as { measure: (cb: (...a: number[]) => void) => void }, 'measure')
            .mockImplementation(function (this: { props?: { testID?: string } }, cb) {
                if (this.props?.testID === 'combat-trash' && !at.trash) cb(0, 0, 40, 40, 900, 900);
                else cb(0, 0, 400, 400, 0, 0);
            });
        const cbs = {
            onApply: jest.fn(), onStage: jest.fn(), onUnstage: jest.fn(), onDiscard: jest.fn(),
            onSignature: jest.fn(), onEndPhase: jest.fn(), onInspect: jest.fn(),
        };
        const drag = { begin: () => undefined, end: () => undefined, active: null, x: { value: 0 }, y: { value: 0 } } as unknown as DragController;
        const tree = (v: CombatViewModel) => withAllProviders(<CombatBoard vm={v} drag={drag} stagedUids={[]} {...cbs} />, { store }).tree;
        const view = render(tree(vm));
        await land();
        const drop = async (card: CombatCardVM) => {
            const resolver = (drag as DragController & { resolveDrop?: Resolver }).resolveDrop!;
            await act(async () => { await resolver({ type: 'card', from: 'hand', uid: card.uid, card }, 100, 100); });
        };
        return {
            cbs, drop,
            show: async (v: CombatViewModel) => { view.rerender(tree(v)); await land(); },
            /** Show a new roll and stop while its dice are still in the air. */
            throwAgain: async (v: CombatViewModel) => { await act(async () => { view.rerender(tree(v)); await Promise.resolve(); }); },
        };
    }
    async function tap(uid: string) {
        fireGestureHandler(getByGestureTestId(`combat-card-tap-hand-${uid}`), [
            { state: State.BEGAN }, { state: State.ACTIVE }, { state: State.END },
        ]);
        await act(async () => { await Promise.resolve(); await Promise.resolve(); });
        act(() => { jest.advanceTimersByTime(STAND_MS); });
    }
    const stands = (uid: string) => {
        const props = screen.getByTestId(`combat-hand-${uid}`).props;
        return (props['aria-selected'] ?? props.accessibilityState?.selected) === true;
    };
    const greys = () => screen.queryAllByTestId('combat-card-grey').length;

    /** A purple card and a grey-office one under TANGLE 2, with a blue die lit. */
    const PURPLE = IN_PLAY.find((c) => {
        const { vm } = fight([c.id, 'grey-strike'], [die('mind')]);
        return vm.hand[0].stance === 'heart' && !vm.hand[0].play?.freeBlock && !vm.hand[0].play?.paidBlock;
    })!;
    function tangled(dice = [die('mind')]) {
        const f = fight([PURPLE.id, 'grey-strike'], dice);
        const state = { ...f.state, ...tangle(f.state, 2) };
        return { ...f, state, vm: buildCombatViewModel(state) };
    }

    it('greys only the card no die fits; a tap stands it with the tag, a second tap plays nothing', async () => {
        const { vm, store } = tangled();
        const { cbs } = await mount(vm, store);
        expect(greys()).toBe(1);
        // Its wrapper is wider than the card: a touch there belongs to the card beside it.
        expect(screen.getByTestId('combat-card-grey').props.pointerEvents).toBe('none');
        expect(screen.queryByTestId('combat-card-tag')).toBeNull();
        expect(screen.getByTestId('combat-hand-h0').props.accessibilityLabel).toContain('Tangled: needs a purple die.');
        await tap('h0');
        expect(stands('h0')).toBe(true);
        expect(screen.getByTestId('combat-card-tag')).toHaveTextContent('Tangled: needs a purple die');
        await tap('h0');
        expect(stands('h0')).toBe(true);
        expect(cbs.onApply).not.toHaveBeenCalled();
        expect(cbs.onStage).not.toHaveBeenCalled();
    });

    it('dropped into play it goes back to the hand and stands with the same tag', async () => {
        const { vm, store } = tangled();
        const { cbs, drop } = await mount(vm, store);
        await drop(vm.hand[0]);
        expect(stands('h0')).toBe(true);
        expect(screen.getByTestId('combat-card-tag')).toHaveTextContent('Tangled: needs a purple die');
        expect(screen.queryByTestId('combat-drop-reject')).toBeNull();
        expect(cbs.onApply).not.toHaveBeenCalled();
        expect(cbs.onStage).not.toHaveBeenCalled();
    });

    it('dropped into play before the dice are thrown it stands nothing: there is no tag to show yet', async () => {
        const { vm, store } = tangled();
        const { cbs, drop } = await mount({ ...vm, diceRolled: false }, store);
        await drop(vm.hand[0]);
        expect(stands('h0')).toBe(false);
        expect(screen.queryByTestId('combat-card-tag')).toBeNull();
        expect(cbs.onApply).not.toHaveBeenCalled();
        expect(cbs.onStage).not.toHaveBeenCalled();
    });

    it('dropped into play while the dice are still tumbling it stands nothing, and stands once they land', async () => {
        const { state, vm, store } = tangled();
        const { cbs, drop, throwAgain } = await mount(vm, store);
        await throwAgain(buildCombatViewModel({ ...state, dice: [die('mind', { id: 'd-new' })] }));
        expect(greys()).toBe(0);
        await drop(vm.hand[0]);
        expect(stands('h0')).toBe(false);
        expect(screen.queryByTestId('combat-card-tag')).toBeNull();
        expect(cbs.onApply).not.toHaveBeenCalled();
        expect(cbs.onStage).not.toHaveBeenCalled();
        await act(async () => { jest.advanceTimersByTime(5000); await Promise.resolve(); await Promise.resolve(); });
        await drop(vm.hand[0]);
        expect(stands('h0')).toBe(true);
    });

    it('dropped on SCRAP it is scrapped', async () => {
        const { vm, store } = tangled();
        const { cbs, drop } = await mount(vm, store, { trash: true });
        await drop(vm.hand[0]);
        expect(cbs.onDiscard).toHaveBeenCalledWith('h0');
    });

    it('playing the matching die ungreys the hand when TANGLE reaches 0, and a fitting die ungreys at once', async () => {
        const { state, store } = tangled([die('mind', { state: 'spent' })]);
        const { show } = await mount(buildCombatViewModel(state), store);
        expect(greys()).toBe(2);
        await show(buildCombatViewModel({ ...state, dice: [die('heart')] }));
        expect(greys()).toBe(0);
        const one = { ...state, ...tangle(state, 1), dice: [die('heart')], hand: [...state.hand, { uid: 'h2', cardId: PURPLE.id }] };
        const paid = playCombatCard(one, { uid: 'h2' }, true, 'd-heart').state;
        expect(paid.enemyWords?.tangle ?? 0).toBe(0);
        await show(buildCombatViewModel(paid));
        expect(greys()).toBe(0);
    });

    it('nothing is grey while the dice are in the air, or before they are thrown', async () => {
        const { vm, store } = tangled();
        const { show } = await mount({ ...vm, dice: [], diceRolled: false }, store);
        expect(greys()).toBe(0);
        await show(vm);
        expect(greys()).toBe(1);
    });
});
