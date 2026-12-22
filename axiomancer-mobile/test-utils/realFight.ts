/**
 * Hermetic test helper — start a real fight the way the app does.
 *
 * Combat tests begin from game state, not a hand-built foe: a fixture save
 * stands on an Act 1 encounter node, the node's arrival event resolves to
 * its combat prelude, and `beginHazardEncounter` (what `<CombatGate>` calls)
 * stages the HP-scaled foe on the store. The live combat state is then
 * initialised from the store's player, flags and that foe, the same call
 * `<CombatEncounterPanel>` makes on mount.
 *
 * The default fixture is the Breakwater's bw-w2 (a float-eye at the map's
 * fight level); `REAL_BOSS_FIGHT_FIXTURE` is its chapter boss (bw-k2). Pass another fixture ref to fight a different node's foe;
 * pass `deck` and `seed` where a test needs a known hand, as the panel's own
 * `deck` and `seed` props do, and `player` where it needs exact save fields
 * (a known-card set, a health pool) on the fixture's player. `foe` swaps the
 * node's foe for another library foe at the node's level before the fight
 * is entered: no map node stages a foe that plays a deck now, so the deck
 * readouts are tested on the Death Beholder at the Act Boss's door
 * (`REAL_DECK_BOSS_FIGHT_FIXTURE` with `DECK_BOSS_FOE`).
 *
 * Functions:
 *   realFightFixture(player)    the default fixture with player overrides
 *   arriveAtRealFight(ref)      { store, actions, nodeEnemy, … } in the prelude
 *   startRealFight(ref, opts)   { store, actions, enemy, nodeEnemy, combat, … }
 */

import { scaleEnemyToLevel } from '@mechanics/World/encounter';
import {
    ENEMY_REGISTRY,
    initializeCombatEncounter,
    type CombatEncounterState,
    type Character,
    type Enemy,
    type StateFixture,
} from '@mechanics';

import {
    arriveFromFixture,
    createFixtureStore,
    type FixtureRef,
    type FixtureStoreHandle,
} from '@/test-utils/fixtureStore';

/** An Apprentice standing on the Breakwater's first fight (bw-w2), arriving. */
export const REAL_FIGHT_FIXTURE: StateFixture = Object.freeze<StateFixture>({
    id: 'real-fight-apprentice-bw-w2',
    description: 'Apprentice on the Breakwater\'s bw-w2 encounter; `arrive` opens its combat prelude. Mobile combat tests.',
    seed: 'fixture-real-fight-apprentice-bw-w2',
    preset: 'apprentice',
    world: { continent: 'coastal-continent', map: 'breakwater', node: 'bw-w2' },
    arrive: true,
});

/** An Apprentice at the Breakwater's chapter boss (bw-k2, the Saint Beneath): a boss on HP phases, no WITHDRAW. */
export const REAL_BOSS_FIGHT_FIXTURE: StateFixture = Object.freeze<StateFixture>({
    ...REAL_FIGHT_FIXTURE,
    id: 'real-fight-apprentice-bw-k2',
    description: 'Apprentice on the Breakwater\'s bw-k2 chapter boss (a boss); `arrive` opens its combat prelude. Mobile combat tests.',
    seed: 'fixture-real-fight-apprentice-bw-k2',
    world: { continent: 'coastal-continent', map: 'breakwater', node: 'bw-k2' },
});

/**
 * An Apprentice at the Lantern Deep's door (ld-16). The node stages the
 * Creditor, the Act Boss; a deck-foe test passes `foe: DECK_BOSS_FOE` to
 * fight the Death Beholder there instead, the one foe that still plays a deck.
 */
export const REAL_DECK_BOSS_FIGHT_FIXTURE: StateFixture = Object.freeze<StateFixture>({
    ...REAL_BOSS_FIGHT_FIXTURE,
    id: 'real-fight-apprentice-ld-16',
    description: 'Apprentice on the Lantern Deep\'s ld-16 door (the Creditor; deck-foe tests swap in the Death Beholder); `arrive` opens its combat prelude. Mobile combat tests.',
    seed: 'fixture-real-fight-apprentice-ld-16',
    world: { continent: 'northern-continent', map: 'lantern-deep', node: 'ld-16' },
});

/** The one library foe that still plays a deck, placed on no map node: pass it as `foe`. */
export const DECK_BOSS_FOE = 'death-beholder' as const;

/** The default fixture with `player` overrides (level, stats, known cards, …). */
export function realFightFixture(player: NonNullable<StateFixture['player']>): StateFixture {
    return { ...REAL_FIGHT_FIXTURE, player };
}

export interface RealFightOptions {
    /** The combat deck, as the panel's `deck` prop; defaults to the save's own deck. */
    readonly deck?: string[];
    /** The engine seed for the live combat state. Defaults to 7. */
    readonly seed?: number;
    /** Floating dice the save holds before the fight (not a fixture field). */
    readonly floatingDice?: Character['floatingDice'];
    /**
     * Save fields set on the player before the fight: exact known cards,
     * stats or a health pool the fixture's player overrides cannot express
     * (they add known cards, and derive max health from the level).
     */
    readonly player?: Partial<Character>;
    /** A library foe fought in place of the node's own, at the node's level. */
    readonly foe?: keyof typeof ENEMY_REGISTRY;
}

export interface RealFight extends RealFightArrival {
    /** The foe the store staged (`currentEncounter`), HP-scaled for live play. */
    readonly enemy: Enemy;
    /** The live combat state, initialised as `<CombatEncounterPanel>` does. */
    readonly combat: CombatEncounterState;
}

/** A fixture store standing in the encounter's combat prelude, before the fight is entered. */
export interface RealFightArrival extends FixtureStoreHandle {
    /** The foe exactly as the encounter node's event authored it. */
    readonly nodeEnemy: Enemy;
}

/**
 * Arrive at the fixture's encounter node: its event resolves to the combat
 * prelude (`event.pending`), the state `<CombatGate>` engages from.
 */
export function arriveAtRealFight(ref: FixtureRef = REAL_FIGHT_FIXTURE, options: RealFightOptions = {}): RealFightArrival {
    const handle = createFixtureStore(ref);
    if (options.floatingDice || options.player) {
        const player = handle.store.getState().player;
        const floating = options.floatingDice ? { floatingDice: options.floatingDice } : {};
        handle.store.setState({ player: { ...player, ...options.player, ...floating } });
    }
    arriveFromFixture(handle);
    const pending = handle.store.getState().event?.pending ?? null;
    if (!pending || pending.event.kind !== 'encounter') {
        throw new Error(`startRealFight: fixture '${handle.fixture.id}' did not arrive at an encounter.`);
    }
    const staged = pending.event.encounter.enemies[0];
    if (!staged) throw new Error(`startRealFight: fixture '${handle.fixture.id}' staged no foe.`);
    if (!options.foe) return { ...handle, nodeEnemy: staged };
    const nodeEnemy = scaleEnemyToLevel(ENEMY_REGISTRY[options.foe], staged.level);
    const event = { ...pending.event, encounter: { ...pending.event.encounter, enemies: [nodeEnemy] } };
    const slice = handle.store.getState().event!;
    handle.store.setState({ event: { ...slice, pending: { ...pending, event } } });
    return { ...handle, nodeEnemy };
}

/** Arrive at the fixture's encounter node and enter its fight through the store. */
export function startRealFight(ref: FixtureRef = REAL_FIGHT_FIXTURE, options: RealFightOptions = {}): RealFight {
    const arrival = arriveAtRealFight(ref, options);
    const enemy = arrival.actions.beginHazardEncounter();
    if (!enemy) throw new Error(`startRealFight: fixture '${arrival.fixture.id}' staged no foe.`);
    const state = arrival.store.getState();
    const combat = initializeCombatEncounter(state.player, enemy, options.deck, options.seed ?? 7);
    return { ...arrival, enemy, combat };
}
