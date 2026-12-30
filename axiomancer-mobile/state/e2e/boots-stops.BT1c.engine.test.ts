/** The store side of the Pass, Warden's and Patron's Boots. */
import { createNewGameState, getRng, PATRON_BOOTS_FEE, setRng, setSeed, type BootsId, type GameState, type HazardOutcome } from '@mechanics';

import { createAppActions } from '@/state/actions';
import { selectCacheVM } from '@/state/presenters/cache.engine';
import { CACHE_CHOICE_TITLE } from '@/state/presenters/cache.copy';
import { selectHazardViewModel } from '@/state/presenters/hazard.engine';
import { selectHazardPuzzleOutcomeVM } from '@/state/presenters/hazard-puzzle.engine';
import { createAppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { settledBreakwater } from '@/test-utils/settledBreakwater';

const originalRng = getRng();
beforeEach(() => setSeed('boots-stops'));
afterEach(() => setRng(originalRng));

function boot(worn: BootsId, currency = 50, nodeId?: string) {
    const base = createNewGameState({ characterId: 'the-chosen' });
    const currentMap = { ...base.world.currentMap, currentNode: nodeId ?? base.world.currentMap.currentNode };
    const overrides: Partial<GameState> = {
        player: { ...base.player, health: 40, maxHealth: 80, currency },
        world: { ...base.world, currentMap },
        boots: { worn, left: {}, used: [] },
    };
    const adapter = createMemoryAdapter(null);
    const store = createAppStore({ adapter, overrides });
    const state = () => store.getState() as unknown as GameState;
    return { store, actions: createAppActions(store), adapter, state };
}

describe("Patron's Boots at the cache", () => {
    it('A8: pays both offers for the fee, and the title says so', () => {
        const { store, actions, state } = boot('patron');
        actions.beginLootCacheChoice({ currency: 6, seed: 3 });
        const offered = selectCacheVM(store.getState());
        expect(offered.title).toContain(`${PATRON_BOOTS_FEE} SHILLINGS`);
        const items = store.getState().cache.session!.itemCandidates.length;
        const before = state().player;

        actions.takeBothLootCacheOffers();
        const after = state().player;
        expect(after.currency).toBe(before.currency + 6 - PATRON_BOOTS_FEE);
        expect(after.inventory).toHaveLength(before.inventory.length + items);
        expect(after).not.toEqual(before);
        const vm = selectCacheVM(store.getState());
        expect(vm.outcome?.chosen).toBe('both');
        expect(vm.outcome?.card).not.toBeNull();
    });

    it('A8: a short purse is one offer under the usual title', () => {
        const { store, actions, state } = boot('patron', PATRON_BOOTS_FEE - 1);
        actions.beginLootCacheChoice({ currency: 6, seed: 3 });
        const vm = selectCacheVM(store.getState());
        expect(vm.takeBoth).toBeNull();
        expect(vm.title).toBe(CACHE_CHOICE_TITLE);
        const before = state().player.currency;
        actions.takeBothLootCacheOffers();
        expect(state().player.currency).toBe(before);
        expect(store.getState().cache.session?.phase).toBe('offer');
    });
});

const FAILED: HazardOutcome = {
    tier: 'failure', wins: 0, losses: 3, rewards: [], consequences: ['minhp', 'maxhp', 'deadcard'],
    offerCards: [], canSkip: false, reserveBonus: 0, penaltyVitae: 9,
};

describe('Pass Boots on the three-round board', () => {
    function failedCrossing(worn: BootsId) {
        const run = boot(worn);
        run.actions.beginHazard({ seed: 1, hazardId: undefined });
        const session = run.store.getState().hazard.session!;
        run.store.setState({ hazard: { ...run.store.getState().hazard, session: { ...session, phase: 'rewards', outcome: FAILED } } });
        return run;
    }

    it('A6: the ledger shows no cost and the claim takes none', () => {
        const { store, actions, state, adapter } = failedCrossing('pass');
        const vm = selectHazardViewModel(store.getState());
        expect(vm.rewards?.consequences).toEqual([]);
        expect(vm.rewards?.penaltyNote).toBeNull();
        expect(vm.rewards?.sparedNote).not.toBeNull();
        const before = state();

        expect(actions.claimHazardRewards(null).applied).toBe(true);
        expect(state().player.health).toBe(before.player.health);
        expect(state().player.maxHealth).toBe(before.player.maxHealth);
        expect(state().flags).toEqual(before.flags);
        expect(adapter.load()?.boots?.used).toEqual(['pass:breakwater']);
    });

    it('other boots pay the whole cost', () => {
        const { actions, state } = failedCrossing('own');
        const before = state().player;
        actions.claimHazardRewards(null);
        expect(state().player.health).toBeLessThan(before.health);
        expect(state().player.maxHealth).toBeLessThan(before.maxHealth);
    });
});

describe("Warden's Boots at a used camp", () => {
    it('A7: opens the rest screen again and saves the use', () => {
        const { store, actions, state, adapter } = boot('warden', 50, 'bw-w4');
        const map = state().world.currentMap;
        store.setState({ world: { ...state().world, currentMap: { ...map, completedNodes: ['bw-w4'], consumedNodes: ['bw-w4'] } } } as never);

        expect(actions.restByWardenBoots()).toBe(true);
        expect(store.getState().rest.session).not.toBeNull();
        expect(adapter.load()?.boots?.unpaidWins).toBe(1);
        actions.chooseRestChoiceOffer('rest');
        expect(actions.claimRestOutcome().applied).toBe(true);
        expect(state().world.currentMap.consumedNodes).toContain('bw-w4');
        expect(actions.restByWardenBoots()).toBe(false);
    });
});

describe('Pass Boots on a puzzle node', () => {
    it('A6: a crossing left unplayed costs nothing, pays no XP and saves the use', () => {
        const base = createNewGameState({ characterId: 'the-chosen' });
        const adapter = createMemoryAdapter(null);
        const store = createAppStore({
            adapter,
            overrides: { world: settledBreakwater('bw-m1'), player: base.player, boots: { worn: 'pass', left: {}, used: [] } },
        });
        const actions = createAppActions(store);
        const state = () => store.getState() as unknown as GameState;
        expect(actions.moveTo('bw-p1').moved).toBe(true);
        actions.resolveCurrentMapEvent();
        const before = state().player;

        const claim = actions.confirmHazardPuzzleNode();
        expect(claim).toMatchObject({ vitaeLost: 0, scarApplied: 0 });
        expect(claim?.outcome.xp).toBe(0);
        const result = store.getState().hazard.puzzle!.session.result!;
        const chips = selectHazardPuzzleOutcomeVM(result, claim!.outcome, false).rewards;
        expect(chips.filter((chip) => chip.includes('XP'))).toEqual([]);
        expect(state().player.health).toBe(before.health);
        expect(adapter.load()?.boots?.used).toEqual(['pass:breakwater']);
    });
});
