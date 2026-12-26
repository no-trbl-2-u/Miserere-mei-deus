/**
 * Hermetic E2E (A8): the card pick a won fight owes is still there after a
 * reload, with the same offers, upgrade and relic; answered, it is not.
 */

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { createCharacter, getEquipmentPieceById, getRelicById, relicLibrary, STARTING_CARD_IDS, type Equipment, type GameState } from '@mechanics';

import {
    claimCombatRewardAction,
    claimCombatUpgradeAction,
    reopenOwedRewardAction,
    rollCombatRewardAction,
    settleEliteRelicAction,
} from '@/state/combat/store-actions';
import { confirmItemRewardAction } from '@/state/item-reward/store-actions';
import { createAppStore, type AppStore } from '@/state/store';
import { createMemoryAdapter, type MemoryAdapter } from '@/test-utils/memoryAdapter';

const ELITE = { difficulty: 'elite', name: 'The Creditor' } as never;

let roll: ReturnType<typeof jest.spyOn>;
beforeEach(() => { roll = jest.spyOn(Math, 'random').mockReturnValue(0.3); });
afterEach(() => roll.mockRestore());

function boot(saved: GameState | null): { store: AppStore; adapter: MemoryAdapter } {
    const adapter = createMemoryAdapter(saved);
    return { store: createAppStore({ adapter }), adapter };
}

const gs = (store: AppStore): GameState => store.getState() as unknown as GameState;

/** A new store on the bytes the slot holds, with no save of its own: a kill. */
const reopen = ({ adapter }: { adapter: MemoryAdapter }) =>
    boot(JSON.parse(JSON.stringify(adapter.load())) as GameState);

describe.each([
    { name: 'plain fight', enemy: undefined },
    { name: 'elite', enemy: ELITE },
])('the pick after a $name', ({ enemy }) => {
    it('is the same pick after a reload, however the dice fall', () => {
        const run = boot(null);
        rollCombatRewardAction(run.store, enemy);
        const shown = run.store.getState().combatReward;
        expect(shown.offers.length).toBeGreaterThan(0);

        roll.mockReturnValue(0.9);
        const again = reopen(run);
        expect(reopenOwedRewardAction(again.store)).toBe('cards');
        const reopened = again.store.getState().combatReward;
        expect(reopened.offers).toEqual(shown.offers);
        expect(reopened.upgrade).toEqual(shown.upgrade);
        expect(reopened.claimed).toBe(false);
    });

    it.each(['pick', 'skip'] as const)('is gone after a %s and a reload', (answer) => {
        const run = boot(null);
        const [card] = rollCombatRewardAction(run.store, enemy);
        const again = reopen(run);
        reopenOwedRewardAction(again.store);
        claimCombatRewardAction(again.store, answer === 'pick' ? card! : null);

        const after = reopen(again);
        expect(gs(after.store).owedCardReward).toBeUndefined();
        expect(reopenOwedRewardAction(after.store)).toBeNull();
        expect((gs(after.store).player.combatRewardCards ?? []).includes(card!)).toBe(answer === 'pick');
    });
});

it('a lane pick keeps its lane line after a reload', () => {
    const run = boot(null);
    const worn = [
        getRelicById('relic-crimson-circlet')!,
        getEquipmentPieceById('weapon-siphoning-blade')!,
        getEquipmentPieceById('armor-bloodward-mail')!,
    ];
    const { id, name, level, baseStats } = gs(run.store).player;
    const dressed = createCharacter({ id, name, level, baseStats, inventory: worn, equipment: worn });
    run.store.setState({ player: { ...gs(run.store).player, ...dressed } } as never);
    rollCombatRewardAction(run.store);
    const line = run.store.getState().combatReward.laneLine;
    expect(line).toBe('Blood Price set, 3 of 5: two cards from Blood Price.');
    const again = reopen(run);
    reopenOwedRewardAction(again.store);
    expect(again.store.getState().combatReward.laneLine).toBe(line);
});

it('the elite upgrade, taken after a reload, is taken once', () => {
    const run = boot(null);
    run.store.setState({ player: { ...gs(run.store).player, knownCards: [...STARTING_CARD_IDS] } } as never);
    rollCombatRewardAction(run.store, ELITE);
    const upgrade = run.store.getState().combatReward.upgrade!;
    expect(upgrade).toBeTruthy();
    const again = reopen(run);
    reopenOwedRewardAction(again.store);
    expect(again.store.getState().combatReward.upgrade).toEqual(upgrade);
    claimCombatUpgradeAction(again.store, upgrade.fromCardId);
    const after = reopen(again);
    const { player } = gs(after.store);
    expect([...player.knownCards, ...(player.combatRewardCards ?? [])]).toContain(upgrade.toCardId);
    expect(reopenOwedRewardAction(after.store)).toBeNull();
});

it('the elite relic is offered again after a reload, and held once when answered', () => {
    roll.mockReturnValue(0);
    const run = boot(null);
    expect(settleEliteRelicAction(run.store, ELITE, relicLibrary as readonly Equipment[])).toBe(true);
    const relic = run.store.getState().combatReward.relicDrop!.item;
    const again = reopen(run);
    expect(reopenOwedRewardAction(again.store)).toBe('relic');
    expect(again.store.getState().itemReward.queue.map((e) => e.item.id)).toEqual([relic.id]);
    confirmItemRewardAction(again.store);
    const after = reopen(again);
    expect(gs(after.store).player.inventory.filter((i) => i.id === relic.id)).toHaveLength(1);
    expect(reopenOwedRewardAction(after.store)).toBeNull();
});
