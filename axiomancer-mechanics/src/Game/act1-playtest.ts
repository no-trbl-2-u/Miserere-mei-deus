/**
 * The fights a played combat playtest offers: every Act 1 ledger fight, each
 * with the state fixture that stands a player on its node at the level a full
 * clear brings to it, stats spent evenly, about to fight. The root script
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
import { ACT1_MAPS, act1FightLedger, stageStats, walkAct1, type Act1Fight } from './act1-progression';
import type { StateFixture } from './fixtures/state-fixture.types';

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
    fixture: StateFixture;
}

/** The continent a ledger map sits on. */
function continentOf(map: MapName): ContinentName {
    const entry = ACT1_MAPS.find(m => m.map === map);
    if (!entry) throw new Error(`'${map}' is not an Act 1 map`);
    return entry.continent;
}

/**
 * The fixture for one fight: the node, the level, the even spread, `arrive`
 * so the node's fight opens on boot. Kept small, since it rides in a URL.
 */
export function act1PlaytestFixture(fight: Act1Fight, playerLevel: number): StateFixture {
    return {
        id: `playtest-${fight.nodeId}`,
        seed: `playtest-${fight.nodeId}`,
        player: { level: playerLevel, baseStats: stageStats(playerLevel, 'even') },
        world: { continent: continentOf(fight.map), map: fight.map, node: fight.nodeId },
        arrive: true,
    };
}

/** Every Act 1 ledger fight in crossing order, each with its fixture. */
export function act1PlaytestFights(): Act1PlaytestFight[] {
    const ledger = act1FightLedger();
    const { fightLevels } = walkAct1(ledger);
    return ledger.map((fight, i) => {
        const playerLevel = fightLevels[i]!;
        return {
            fight: `${fight.nodeId}/${fight.enemySlug}`,
            continent: continentOf(fight.map),
            map: fight.map,
            nodeId: fight.nodeId,
            enemySlug: fight.enemySlug,
            isBoss: fight.isBoss,
            playerLevel,
            enemyLevel: fight.level ?? Math.max(ENEMY_REGISTRY[fight.enemySlug].level, playerLevel),
            fixture: act1PlaytestFixture(fight, playerLevel),
        };
    });
}
