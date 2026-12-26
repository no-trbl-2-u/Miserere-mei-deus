/**
 * The played combat playtest's fights: one per ledger fight, each fixture a
 * valid document that stands the player on the fight's node at the ledger's
 * level and opens that fight on arrival.
 */

import { describe, expect, it } from 'vitest';

import { buildCombatDeck } from '../Combat/combat.deck';
import { ENEMY_REGISTRY, type EnemySlug } from '../Enemy/enemy.library';
import { resolveMapEvent } from '../World/MapEvents/resolve-map-event';
import { act1PlaytestFights } from './act1-playtest';
import { act1FightLedger, stageStats, walkAct1 } from './act1-progression';
import { buildStateFromFixture, validateStateFixture } from './fixtures';

describe('act1PlaytestFights', () => {
    const fights = act1PlaytestFights();

    it('lists every ledger fight in crossing order at the level a full clear brings', () => {
        const ledger = act1FightLedger();
        const { fightLevels } = walkAct1(ledger);
        expect(fights.map(f => f.fight)).toEqual(ledger.map(f => `${f.nodeId}/${f.enemySlug}`));
        expect(fights.map(f => f.playerLevel)).toEqual(fightLevels);
        expect(fights.filter(f => f.isBoss).length).toBeGreaterThan(0);
    });

    it('each fixture survives a JSON round trip, the way it rides in a link', () => {
        for (const f of fights) {
            const again = JSON.parse(JSON.stringify(f.fixture));
            expect(validateStateFixture(again)).toEqual(f.fixture);
        }
    });

    it('each fixture stands the player on the node, at the level, stats spent evenly unless a run built them, and opens its fight', () => {
        for (const f of fights) {
            const state = buildStateFromFixture(f.fixture);
            expect(state.world.currentMap.name).toBe(f.map);
            expect(state.world.currentMap.currentNode).toBe(f.nodeId);
            expect(state.player.level).toBe(f.playerLevel);
            if (!f.built) expect(state.player.baseStats).toMatchObject(stageStats(f.playerLevel, 'even'));
            expect(f.fixture.arrive).toBe(true);
            expect(resolveMapEvent(state, () => 0).event.kind, f.fight).toBe('encounter');
        }
    });

    it('the Saint is met with the deck, stats and gear a run built, copy for copy; no other fight is', () => {
        expect(fights.filter(f => f.built).map(f => f.fight)).toEqual(['bw-k2/saint-beneath']);
        const saint = fights.find(f => f.built)!;
        const { player } = buildStateFromFixture(saint.fixture);
        const deck = buildCombatDeck(player);
        expect(deck).toHaveLength(26);
        expect(deck.filter(id => id === 'grey-strike+')).toHaveLength(3);
        expect(deck).toEqual(saint.fixture.player!.deck);
        const { heart, body, mind } = player.baseStats;
        // No more points than the level gives.
        const spent = (s: { heart: number; body: number; mind: number }): number => s.heart + s.body + s.mind;
        expect(heart + body + mind).toBe(spent(stageStats(saint.playerLevel, 'even')));
        expect([player.equipment.weapon?.id, player.equipment.armor?.id, ...player.equipment.relics.map(r => r?.id)])
            .toEqual(saint.fixture.player!.worn);
    });

    it('opens the foe the sheet names, whatever the node\'s draw rolls', () => {
        for (const f of fights) {
            const state = buildStateFromFixture(f.fixture);
            for (const roll of [0, 0.5, 0.999]) {
                const { event } = resolveMapEvent(state, () => roll, f.fixture.stagedEvent);
                const foe = event.kind === 'encounter' ? event.encounter.enemies[0]?.id : undefined;
                expect(foe, f.fight).toBe(ENEMY_REGISTRY[f.enemySlug as EnemySlug].id);
            }
        }
    });
});
