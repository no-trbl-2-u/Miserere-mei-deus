/**
 * Hermetic E2E: an unfinished chest, hazard or rest is still there after a reload.
 *
 * Each case walks to the place through the app's own actions, closes the store
 * with the screen open (the save the app takes on its way out), and boots a new
 * store from the saved bytes.
 *
 *   A5  the same screen opens again, the place unspent and nothing paid
 *   A6  finished: the place is spent, paid once and does not open again, and a
 *       quest that counts the arrival counts it once
 *   A7  a TAKE and a close at once keeps what was taken
 *   A8  an errand the arrival completes is logged in the run log, with the place's reward
 */

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import {
    createStartingWorld,
    getRng,
    isBeforeScene,
    setRng,
    setSeed,
    type GameState,
    type MapName,
    type Quest,
    type WorldState,
} from '@mechanics';

import { createAppActions, type AppActions } from '@/state/actions';
import { selectExplorationViewModel } from '@/state/presenters/exploration.engine';
import { selectHasAnyActiveSession } from '@/state/presenters/navigation.engine';
import { createAppStore, type AppStore } from '@/state/store';
import { createMemoryAdapter, type MemoryAdapter } from '@/test-utils/memoryAdapter';
import { settledBreakwater } from '@/test-utils/settledBreakwater';

// These cases are about the place itself: nobody comes in the night (spec 348).
jest.mock('../../../../axiomancer-mechanics/src/World/RestVisit/restvisit.content', () => ({
    ...(jest.requireActual('../../../../axiomancer-mechanics/src/World/RestVisit/restvisit.content') as object),
    visitorsFor: () => [],
}));

const originalRng = getRng();

beforeEach(() => setSeed('unfinished-place'));
afterEach(() => setRng(originalRng));

interface Run { store: AppStore; actions: AppActions; adapter: MemoryAdapter }

function boot(saved: GameState | null, overrides?: Partial<GameState>): Run {
    const adapter = createMemoryAdapter(saved);
    const store = createAppStore({ adapter, overrides });
    return { store, actions: createAppActions(store), adapter };
}

const gs = ({ store }: Run): GameState => store.getState() as unknown as GameState;
const mapOf = (run: Run) => gs(run).world.currentMap;

/** What the map screen does with an owed arrival: resolve it, through its scene when it has one. */
function arrive(run: Run): void {
    run.actions.resolveCurrentMapEvent();
    const pending = run.store.getState().event?.pending?.event;
    if (pending && isBeforeScene(pending)) run.actions.continueToNode();
}

/** Boot from the bytes a slot holds, with no save of its own: a kill. */
function reopen(run: Run): Run {
    const saved = JSON.parse(JSON.stringify(run.adapter.load())) as GameState;
    setSeed('a new session');
    return boot(saved);
}

/** Close the app (its last save) and open it again, resolving what the map still owes as its screen does. */
function reload(run: Run): Run {
    run.actions.save();
    const again = reopen(run);
    if (selectExplorationViewModel(again.store.getState()).arrivalPending) arrive(again);
    return again;
}

const firstOffer = (run: Run): string | null =>
    run.store.getState().hazard.session?.outcome?.offerCards[0]?.id ?? null;

/** Plays the rounds of a crossing to its outcome: every card staged, or one card a round to fail it. */
function playCrossing({ store, actions }: Run, route: 'safe' | 'risk', tryHard: boolean): void {
    const session = () => store.getState().hazard.session;
    actions.selectHazardRoute(route);
    actions.finishHazardRolling();
    for (let round = 0; round < 6 && session()?.phase === 'playing'; round++) {
        const hand = session()?.hand ?? [];
        for (const card of tryHard ? hand : hand.slice(0, 1)) actions.stageHazardCard(card.uid);
        actions.resolveHazardRound();
        actions.continueHazardAfterResolve();
    }
    expect(session()?.phase).toBe('outcome');
    actions.acknowledgeHazardOutcome();
}

interface Place {
    readonly name: string;
    readonly world: () => WorldState;
    readonly node: string;
    /** The open session, or null when its screen is closed. */
    readonly session: (run: Run) => unknown;
    /** Plays the place to its end. */
    readonly finish: (run: Run) => void;
}

const charcoal = (): WorldState => createStartingWorld('charcoal-wood' as MapName);

const PLACES: readonly Place[] = [
    {
        name: 'chest', world: charcoal, node: 'cw-2',
        session: (r) => r.store.getState().cache.session,
        finish: (r) => { r.actions.chooseLootCacheChoiceOffer('item'); r.actions.claimLootCacheChoiceOutcome(); },
    },
    {
        name: 'hazard', world: charcoal, node: 'cw-3',
        session: (r) => r.store.getState().hazard.session,
        finish: (r) => {
            playCrossing(r, 'safe', true);
            expect(r.actions.claimHazardRewards(firstOffer(r)).applied).toBe(true);
        },
    },
    {
        name: 'hazard puzzle', world: () => settledBreakwater('bw-m1'), node: 'bw-p1',
        session: (r) => r.store.getState().hazard.puzzle ?? null,
        finish: (r) => { expect(r.actions.confirmHazardPuzzleNode()).not.toBeNull(); r.actions.leaveHazardPuzzleNode(); },
    },
    {
        name: 'rest', world: () => settledBreakwater('bw-w2'), node: 'bw-w4',
        session: (r) => r.store.getState().rest.session,
        finish: (r) => { r.actions.chooseRestChoiceOffer('rest'); expect(r.actions.claimRestOutcome().applied).toBe(true); },
    },
];

/** A run hurt enough for a rest to show and strong enough for any crossing, walked onto the place. */
function walkOnto(place: Place, quests: readonly Quest[] = []): Run {
    const run = boot(null, { world: place.world() });
    const { player, quests: log } = gs(run);
    run.store.setState({
        player: { ...player, health: 100, maxHealth: 200 },
        quests: { ...log, active: [...log.active, ...quests] },
    } as never);
    expect(run.actions.moveTo(place.node).moved).toBe(true);
    arrive(run);
    expect(place.session(run)).toBeTruthy();
    return run;
}

const quest = (name: string, type: 'reach' | 'hazard', target: string | undefined, mapName: string): Quest => ({
    name, description: '', mapName, reward: { kind: 'currency', amount: 7 }, status: 'active',
    objectives: [{ id: 'o', type, ...(target ? { target } : {}), description: '', requiredCount: 2, currentCount: 0 }],
} as unknown as Quest);

const countOf = (run: Run, name: string): number | undefined =>
    gs(run).quests.active.find((q) => q.name === name)?.objectives[0]?.currentCount;

describe.each(PLACES)('an open $name', (place) => {
    it('A5: opens again after a reload, unspent and unpaid, as often as it is closed', () => {
        const run = walkOnto(place);
        const open = place.session(run);
        const before = gs(run).player;

        let again = reload(run);
        again = reload(again);
        expect(place.session(again)).toEqual(open);
        expect(gs(again).player).toEqual(before);
        expect(mapOf(again).currentNode).toBe(place.node);
        expect(mapOf(again).pendingArrival).toBe(place.node);
        expect(mapOf(again).consumedNodes).not.toContain(place.node);
        expect(mapOf(again).completedNodes).not.toContain(place.node);
    });

    it('A6: finished after a reload, it is spent, paid once and does not open again', () => {
        const unbroken = walkOnto(place);
        const before = gs(unbroken).player;
        place.finish(unbroken);
        const paid = gs(unbroken).player;
        expect(paid).not.toEqual(before);

        setSeed('unfinished-place');
        const run = reload(walkOnto(place));
        place.finish(run);
        // Killed on the next frame: only the finish's own save is on disk.
        const again = reopen(run);
        expect(gs(again).player).toEqual(JSON.parse(JSON.stringify(gs(run).player)));
        expect(mapOf(again).consumedNodes).toContain(place.node);
        expect(mapOf(again).completedNodes).toContain(place.node);
        expect(mapOf(again).pendingArrival ?? null).toBeNull();

        const player = gs(again).player;
        again.actions.resolveCurrentMapEvent();
        expect(selectHasAnyActiveSession(again.store.getState())).toBe(false);
        expect(gs(again).player).toEqual(player);
        expect(gs(run).player).toEqual(paid);
    });

    it('A6: a quest that counts the arrival counts it once', () => {
        const mapName = place.world().currentMap.name;
        const run = walkOnto(place, [
            quest('reach it', 'reach', place.node, mapName),
            quest('cross one', 'hazard', undefined, mapName),
        ]);
        const again = reload(reload(run));
        expect(countOf(again, 'reach it')).toBe(0);
        expect(countOf(again, 'cross one')).toBe(0);
        place.finish(again);
        expect(countOf(again, 'reach it')).toBe(1);
        const crossed = place.name.startsWith('hazard') ? 1 : 0;
        expect(countOf(again, 'cross one')).toBe(crossed);
        expect(countOf(reload(again), 'cross one')).toBe(crossed);
        expect(countOf(reload(again), 'reach it')).toBe(1);
    });

    it('A8: an errand the arrival completes is logged in the run log', () => {
        const mapName = place.world().currentMap.name;
        const errand = { ...quest('the errand', 'reach', place.node, mapName), questline: 'pb1c-errand-line' } as Quest;
        const objective = errand.objectives[0]!;
        const run = walkOnto(place, [{ ...errand, objectives: [{ ...objective, requiredCount: 1 }] }]);
        expect(gs(run).runLog ?? []).not.toContainEqual({ kind: 'errand', quest: 'the errand' });
        place.finish(run);
        expect(gs(run).quests.completed).toContain('the errand');
        expect(gs(run).runLog).toContainEqual({ kind: 'errand', quest: 'the errand' });
    });

    it('opens from a save an older build took between the move and the screen', () => {
        const run = walkOnto(place);
        const world = gs(run).world;
        const { currentMap } = world;
        // The older build completed the node on the move.
        const old = {
            ...run.adapter.load()!,
            world: { ...world, currentMap: { ...currentMap, completedNodes: [...currentMap.completedNodes, place.node] } },
        };
        const again = boot(JSON.parse(JSON.stringify(old)) as GameState);
        expect(selectExplorationViewModel(again.store.getState()).arrivalPending).toBe(true);
        arrive(again);
        expect(place.session(again)).toBeTruthy();
        place.finish(again);
        expect(mapOf(again).completedNodes.filter((id) => id === place.node)).toHaveLength(1);
        expect(mapOf(again).consumedNodes).toContain(place.node);
    });

    it('finishing it after stepping off spends that place, never the one underfoot', () => {
        const run = walkOnto(place);
        const world = gs(run).world;
        run.store.setState({ world: { ...world, currentMap: { ...world.currentMap, currentNode: 'elsewhere', pendingArrival: 'elsewhere' } } } as never);
        place.finish(run);
        expect(mapOf(run).consumedNodes).toContain(place.node);
        expect(mapOf(run).consumedNodes).not.toContain('elsewhere');
        expect(mapOf(run).pendingArrival).toBe('elsewhere');
    });
});

describe('A7: a TAKE is kept', () => {
    it.each(['card', 'item'] as const)('the %s taken from a chest is in the save the TAKE wrote', (offer) => {
        const run = walkOnto(PLACES[0]!);
        const before = gs(run).player;
        run.actions.chooseLootCacheChoiceOffer(offer);
        const outcome = run.store.getState().cache.session?.outcome;
        // The ledger is open; the app is killed before MOVE ON.
        const again = reopen(run);
        const { player } = gs(again);
        if (offer === 'card') {
            expect(player.combatRewardCards).toEqual([...(before.combatRewardCards ?? []), outcome?.rewardCardId]);
        } else {
            expect(player.currency).toBe(before.currency + (outcome?.currency ?? 0));
            expect(player.inventory).toHaveLength(before.inventory.length + (outcome?.items.length ?? 0));
        }
        expect(mapOf(again).consumedNodes).toContain('cw-2');
        expect(selectExplorationViewModel(again.store.getState()).arrivalPending).toBe(false);

        // MOVE ON in the run that was not closed pays nothing more.
        const paid = gs(run).player;
        run.actions.claimLootCacheChoiceOutcome();
        expect(gs(run).player).toBe(paid);
        expect(run.store.getState().cache.session).toBeNull();
    });
});

describe('a fatal crossing', () => {
    it('leaves the hazard open to cross again, and the reload stands the player where the death rule put them', () => {
        const hazard = PLACES[1]!;
        const run = walkOnto(hazard);
        run.store.setState({ player: { ...gs(run).player, health: 1 } } as never);
        playCrossing(run, 'risk', false);
        expect(run.actions.claimHazardRewards(firstOffer(run)).outcome).toBe('revived');
        const again = reload(run);
        expect(mapOf(again).currentNode).toBe('cw-1');
        expect(mapOf(again).consumedNodes).not.toContain('cw-3');
        expect(mapOf(again).completedNodes).not.toContain('cw-3');
        expect(again.store.getState().hazard.session).toBeNull();
    });
});
