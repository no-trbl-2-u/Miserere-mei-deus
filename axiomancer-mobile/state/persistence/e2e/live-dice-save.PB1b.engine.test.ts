/**
 * Hermetic E2E: the save keeps the live dice.
 *
 * Played through the app's own actions, reloaded from the bytes a slot would
 * hold (`createAppStore` over the saved JSON, or CONTINUE's
 * `hydrateStoreWithGameState`).
 *
 *   A3  save, roll, save, load: the next roll is the unbroken run's; two loads
 *       from two points of a run do not open a fight on the same dice
 *   A4  a reload during a fight, or on an open chest, hazard or rest, deals the
 *       same foe, hand, dice, offers and hazard
 */

import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import {
    createStartingWorld,
    getRng,
    initializeCombatEncounter,
    isBeforeScene,
    rollEncounterDice,
    setRng,
    setSeed,
    type CombatEncounterState,
    type Enemy,
    type GameState,
    type MapName,
    type WorldState,
} from '@mechanics';

import { createAppActions, type AppActions } from '@/state/actions';
import { hydrateStoreWithGameState } from '@/state/menu/store-actions';
import { createAppStore, type AppStore } from '@/state/store';
import { createMemoryAdapter, type MemoryAdapter } from '@/test-utils/memoryAdapter';
import { settledBreakwater } from '@/test-utils/settledBreakwater';

const originalRng = getRng();

beforeEach(() => setSeed('live-dice-save'));
afterEach(() => setRng(originalRng));

interface Run { store: AppStore; actions: AppActions; adapter: MemoryAdapter }

function runOn(world: WorldState): Run {
    const adapter = createMemoryAdapter();
    const store = createAppStore({ adapter, overrides: { world } });
    return { store, actions: createAppActions(store), adapter };
}

const bytesOf = (adapter: MemoryAdapter): GameState => JSON.parse(JSON.stringify(adapter.load())) as GameState;

/** Close the app and open it again: only the bytes survive, and the session's random state is another one. */
function reload(run: Run): Run {
    const saved = bytesOf(run.adapter);
    setSeed('a new session');
    const adapter = createMemoryAdapter(saved);
    const store = createAppStore({ adapter });
    return { store, actions: createAppActions(store), adapter };
}

const rolls = (n: number): number[] => Array.from({ length: n }, () => getRng().random());

/** Resolve the node underfoot, through its scene when it has one. */
function arrive({ store, actions }: Run): void {
    actions.resolveCurrentMapEvent();
    const pending = store.getState().event?.pending?.event;
    if (pending && isBeforeScene(pending)) actions.continueToNode();
}

/** Enter the fight underfoot as the combat route does: stage it, deal it, roll its dice. */
function enterFight(run: Run): { enemy: Enemy; combat: CombatEncounterState } {
    arrive(run);
    const enemy = run.actions.beginHazardEncounter();
    if (!enemy) throw new Error('expected a fight');
    const combat = rollEncounterDice(initializeCombatEncounter(run.store.getState().player, enemy)).state;
    return { enemy, combat };
}

/** What the player sees of a fresh fight: the foe, the hand in order, the dice. */
const dealt = ({ enemy, combat }: { enemy: Enemy; combat: CombatEncounterState }) => ({
    foe: enemy.id, level: enemy.level, health: enemy.health,
    hand: combat.hand.map((c) => c.cardId),
    pile: combat.drawPile,
    dice: combat.dice,
});

const VARIED_DECK = [
    'grey-strike', 'grey-ward', 'grey-word', 'grey-strike', 'grey-ward', 'grey-word', 'grey-strike', 'grey-word', 'grey-ward', 'grey-strike',
];

/** A run a road away from bw-w2, with a deck whose order shows. */
function beforeTheFight(): Run {
    const run = runOn(settledBreakwater());
    run.store.setState({ player: { ...run.store.getState().player, knownCards: VARIED_DECK, combatRewardCards: [] } });
    return run;
}

describe('A3: a load goes on from the live dice', () => {
    it('the next roll after a load is the one an unbroken run gives', () => {
        const run = runOn(settledBreakwater());
        run.actions.save();
        rolls(500);
        run.actions.save();
        const unbroken = rolls(6);

        reload(run);
        expect(rolls(6)).toEqual(unbroken);

        // CONTINUE swaps the state into the store already open.
        setSeed('a new session');
        hydrateStoreWithGameState(run.store, bytesOf(run.adapter));
        expect(rolls(6)).toEqual(unbroken);
    });

    it('two loads from two points of a run do not open on the same dice', () => {
        const run = beforeTheFight();
        run.actions.save();
        const first = reload(run);
        first.actions.moveTo('bw-w2');
        const one = dealt(enterFight(first));

        // The same run, one fight later.
        first.actions.fleeEncounter();
        first.actions.endCombat('flee');
        first.actions.save();
        const second = reload(first);
        second.actions.moveTo('bw-w2');
        const two = dealt(enterFight(second));
        expect([two.hand, two.dice]).not.toEqual([one.hand, one.dice]);
    });
});

describe('A4: a reload deals the same place again', () => {
    it('a fight: the same foe, hand, pile and dice, however far it was played', () => {
        const run = beforeTheFight();
        rolls(9); // The run has rolled since it was born.
        run.actions.moveTo('bw-w2');
        const before = dealt(enterFight(run));
        // Mid-fight: turns were rolled, and the app takes its save on the way out.
        rolls(40);
        run.actions.save();

        const again = reload(run);
        expect(dealt(enterFight(again))).toEqual(before);

        // And again: a second reload still cannot roll it better.
        rolls(7);
        again.actions.save();
        expect(dealt(enterFight(reload(again)))).toEqual(before);
    });

    it('a fight walked away from no longer holds its dice', () => {
        const run = beforeTheFight();
        run.actions.moveTo('bw-w2');
        enterFight(run);
        run.actions.fleeEncounter();
        run.actions.endCombat('flee');
        run.actions.save();
        expect(run.adapter.load()?.rngState).toBe(getRng().getState());
    });

    it('trying the same fight again holds the dice of the new try', () => {
        const run = beforeTheFight();
        run.actions.moveTo('bw-w2');
        enterFight(run);
        const held = run.adapter.load()?.rngState;
        run.actions.fleeEncounter();
        run.actions.endCombat('flee');
        run.actions.moveTo('bw-w2');
        expect(run.adapter.load()?.rngState).toBe(getRng().getState());
        expect(run.adapter.load()?.rngState).not.toBe(held);
    });

    const charcoal = (): WorldState => createStartingWorld('charcoal-wood' as MapName);

    const places: [string, () => WorldState, string, (s: AppStore) => unknown][] = [
        ['chest', charcoal, 'cw-2', (s: AppStore) => s.getState().cache.session],
        ['hazard', charcoal, 'cw-3', (s: AppStore) => s.getState().hazard.session],
        ['rest', () => settledBreakwater('bw-w2'), 'bw-w4', (s: AppStore) => s.getState().rest.session],
        ['hazard puzzle', () => settledBreakwater('bw-m1'), 'bw-p1', (s: AppStore) => s.getState().hazard.puzzle],
    ];
    it.each(places)('a %s: the save its arrival took opens the same one', (_name, world, node, session) => {
        const run = runOn(world());
        expect(run.actions.moveTo(node).moved).toBe(true);
        arrive(run);
        const open = session(run.store);
        expect(open).toBeTruthy();

        const again = reload(run);
        arrive(again);
        expect(session(again.store)).toEqual(open);
    });
});
