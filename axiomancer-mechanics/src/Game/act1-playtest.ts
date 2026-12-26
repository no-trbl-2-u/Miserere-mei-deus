/**
 * The fights a played combat playtest offers: every Act 1 ledger fight, each
 * with the state fixture that stands a player on its node at the level a full
 * clear brings to it, stats spent evenly, about to fight. A fight in
 * `BUILT_RUNS` stands the player a real run brought there instead: the opening
 * deck no longer beats the Saint, so a verdict on it would say nothing. The root script
 * `scripts/combat-playtest.mjs` turns these into the links and the verdict
 * sheet T plays from; the numbers beside them come from the committed reports,
 * never from here.
 *
 * Functions:
 *   act1PlaytestFixture(fight, playerLevel)  one fight's fixture
 *   act1PlaytestFights()                     every ledger fight with its fixture
 */

import { ENEMY_REGISTRY } from '../Enemy/enemy.library';
import type { ContinentName, MapName } from '../World/map.library';
import { getNodeEventPool } from '../World/MapEvents/resolve-map-event';
import { ACT1_MAPS, act1FightLedger, stageStats, walkAct1, type Act1Fight } from './act1-progression';
import type { StateFixture, StateFixturePlayer } from './fixtures/state-fixture.types';

/** One ledger fight, ready to play. `fight` matches the measured report's key. */
export interface Act1PlaytestFight {
    fight: string;
    continent: ContinentName;
    map: MapName;
    nodeId: string;
    enemySlug: string;
    isBoss: boolean;
    playerLevel: number;
    enemyLevel: number;
    /** Set when the fixture deals a deck a run built, not the opening one (`BUILT_RUNS`). */
    built?: true;
    fixture: StateFixture;
}

/**
 * The player a whole simulated run brought to a fight, by ledger key: its
 * stats, its deck copy for copy and the gear it wore. The Saint's is the
 * explorer persona's seed 3 at f0bb6d2e, which won every card on the way.
 */
const BUILT_RUNS: Readonly<Record<string, Omit<StateFixturePlayer, 'level'>>> = {
    'bw-k2/saint-beneath': {
        baseStats: { heart: 14, body: 3, mind: 5 },
        deck: [
            'grey-strike+', 'grey-strike+', 'grey-strike+', 'grey-ward+', 'grey-ward', 'grey-word', 'grey-word',
            'df-e-09c', 'bp-m-01d', 'mc-e-07b', 'mc-e-07b', 'mc-p-06a', 'mc-m-08a', 'mc-e-07b', 'mc-m-06c++',
            'mc-p-07b', 'mc-p-02b', 'mc-e-08b', 'mc-p-02b', 'mc-p-07b', 'bp-p-09b', 'mc-p-03b', 'bp-p-03a',
            'bp-p-01a', 'bp-e-10d', 'bp-p-06d',
        ],
        worn: ['weapon-siphoning-blade', 'armor-bracing-coat', 'relic-disarming-plea', 'relic-ruby-signet', 'relic-mirror-brooch'],
    },
};

/** A ledger fight's key, as the measured report writes it. */
const keyOf = (fight: Act1Fight): string => `${fight.nodeId}/${fight.enemySlug}`;

/** The continent a ledger map sits on. */
function continentOf(map: MapName): ContinentName {
    const entry = ACT1_MAPS.find(m => m.map === map);
    if (!entry) throw new Error(`'${map}' is not an Act 1 map`);
    return entry.continent;
}

/**
 * The fixture for one fight: the node, the level, the even spread (or the
 * player a run built, where `BUILT_RUNS` has one), `arrive`
 * so the node's fight opens on boot. A node that draws one of several foes
 * stages the ledger's, so the fight that opens is the one the sheet names.
 * Kept small, since it rides in a URL.
 */
export function act1PlaytestFixture(fight: Act1Fight, playerLevel: number): StateFixture {
    const continent = continentOf(fight.map);
    const draws = getNodeEventPool(continent, fight.map, fight.nodeId)?.entries ?? [];
    const staged = draws.length > 1
        ? draws.find(e => e.payload.kind === 'encounter' && e.payload.enemySlug === fight.enemySlug)?.payload
        : undefined;
    return {
        id: `playtest-${fight.nodeId}`,
        seed: `playtest-${fight.nodeId}`,
        player: { level: playerLevel, ...(BUILT_RUNS[keyOf(fight)] ?? { baseStats: stageStats(playerLevel, 'even') }) },
        world: { continent, map: fight.map, node: fight.nodeId },
        arrive: true,
        ...(staged ? { stagedEvent: staged } : {}),
    };
}

/** Every Act 1 ledger fight in crossing order, each with its fixture. */
export function act1PlaytestFights(): Act1PlaytestFight[] {
    const ledger = act1FightLedger();
    const { fightLevels } = walkAct1(ledger);
    return ledger.map((fight, i) => {
        const playerLevel = fightLevels[i]!;
        return {
            fight: keyOf(fight),
            continent: continentOf(fight.map),
            map: fight.map,
            nodeId: fight.nodeId,
            enemySlug: fight.enemySlug,
            isBoss: fight.isBoss,
            playerLevel,
            enemyLevel: fight.level ?? Math.max(ENEMY_REGISTRY[fight.enemySlug].level, playerLevel),
            ...(keyOf(fight) in BUILT_RUNS ? { built: true as const } : {}),
            fixture: act1PlaytestFixture(fight, playerLevel),
        };
    });
}
