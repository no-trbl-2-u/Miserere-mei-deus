/**
 * A map's share of the shared experience tables: the Breakwater pays less for
 * its normals, elites and hazards, through the live node fights and the reducer,
 * and every other map pays in full. Its boss door asks for no level.
 */

import { describe, expect, it } from 'vitest';

import { DEFAULT_XP_BY_DIFFICULTY } from '../../Enemy';
import { claimHazardPuzzleOutcome } from '../../Game/hazard-puzzle.claim';
import { createNewGameState, gameReducer } from '../../Game/game.reducer';
import { totalEncounterXp } from '../../Game/combat-grants';
import type { GameState } from '../../Game/types';
import { generateEncounter } from '../encounter';
import { hazardPuzzleOutcome } from '../Hazard/puzzle/hazard-puzzle.outcome';
import { HAZARD_PUZZLE_REWARDS } from '../Hazard/puzzle/hazard-puzzle.tuning';
import { MAP_EXPERIENCE_SHARES, paidAtMapShare } from '../map-experience';
import { getMapDefinition } from '../map.registry';
import type { ContinentName, MapName } from '../map.library';
import { resolveEncounter } from '../MapEvents/handlers';
import { getNodeEventPool } from '../MapEvents/resolve-map-event';
import '../MapEvents/content';

const MAPS: ReadonlyArray<[ContinentName, MapName]> = [
    ['coastal-continent', 'breakwater'],
    ['coastal-continent', 'charcoal-wood'],
    ['northern-continent', 'beacon-crags'],
    ['northern-continent', 'lantern-deep'],
];

/** Every fight a map's nodes can stage, as the live handler builds it. */
function stagedFoes(continent: ContinentName, map: MapName) {
    const base = createNewGameState();
    return getMapDefinition(continent, map).nodes.flatMap(node =>
        (getNodeEventPool(continent, map, node.id)?.entries ?? []).flatMap(({ payload }) => {
            if (payload.kind !== 'encounter') return [];
            const state = { ...base, world: { ...base.world, currentMap: { ...base.world.currentMap, continent, name: map, currentNode: node.id } } } as GameState;
            const { event } = resolveEncounter(state, payload);
            return event.kind === 'encounter' ? [{ node: node.id, encounter: event.encounter }] : [];
        }));
}

describe('a map pays its own share of the experience tables', () => {
    it('holds the Breakwater\'s shares, and no other map has a row', () => {
        expect(MAP_EXPERIENCE_SHARES).toEqual({
            breakwater: { fights: { normal: 0.45, elite: 0.45 }, hazards: 0.25 },
        });
    });

    it.each(MAPS)('%s / %s: every node fight pays its share, by the staged difficulty', (continent, map) => {
        const foes = stagedFoes(continent, map);
        expect(foes.length).toBeGreaterThan(5);
        for (const { node, encounter } of foes) {
            const foe = encounter.enemies[0]!;
            const full = foe.level * DEFAULT_XP_BY_DIFFICULTY[foe.difficulty!];
            const share = map === 'breakwater' && foe.difficulty !== 'boss' ? 0.45 : 1;
            expect(foe.xpReward, `${node}/${foe.name}`).toBe(Math.round(full * share));
        }
    });

    it('a won Breakwater fight pays the share through the reducer, whether or not the origin is kept', () => {
        const { encounter } = stagedFoes('coastal-continent', 'breakwater').find(f => f.node === 'bw-w2')!;
        expect(totalEncounterXp(encounter)).toBe(14); // level 2 x 16 x 0.45
        const before = createNewGameState();
        for (const target of [encounter, encounter.enemies[0]!]) {
            const fighting = gameReducer(before, { type: 'START_COMBAT', payload: { target } });
            const after = gameReducer(fighting, { type: 'END_COMBAT', payload: { outcome: 'victory' } });
            expect(after.player.experience).toBe(before.player.experience + 14);
        }
    });

    it('a generated Breakwater fight pays the share too', () => {
        const node = getMapDefinition('coastal-continent', 'breakwater').nodes.find(n => n.id === 'bw-w2')!;
        const foe = generateEncounter(node, 6, { difficulty: 'normal', rng: () => 0 }).enemies[0]!;
        expect(foe.xpReward).toBe(Math.round(foe.level * DEFAULT_XP_BY_DIFFICULTY.normal * 0.45));
    });

    it('reads a foe with no difficulty as a normal, and leaves one with no experience alone', () => {
        const foe = stagedFoes('coastal-continent', 'charcoal-wood')[0]!.encounter.enemies[0]!;
        expect(paidAtMapShare({ ...foe, difficulty: undefined, xpReward: 100 }, 'breakwater').xpReward).toBe(45);
        const unpaid = { ...foe, xpReward: undefined };
        expect(paidAtMapShare(unpaid, 'breakwater')).toBe(unpaid);
    });
});

describe('a hazard pays the share of the map it is crossed on', () => {
    const cross = (map: MapName | undefined, p = 1) =>
        hazardPuzzleOutcome({ route: 'safe', result: { p }, playerLevel: 8, region: 'lantern-deep', map, seed: 1 });

    it('pays a quarter on the Breakwater, whatever region the puzzle was authored for', () => {
        expect(cross('breakwater').xp).toBe(30); // 10 x 8 x 1.5 x 0.25
        expect(cross('breakwater', 0.4).xp).toBe(20);
    });

    it('pays in full on every other map, and with no map', () => {
        for (const map of ['charcoal-wood', 'beacon-crags', 'lantern-deep', undefined] as const) {
            expect(cross(map).xp, String(map)).toBe(120);
        }
        expect(HAZARD_PUZZLE_REWARDS.xpPerLevel).toBe(10);
    });

    it('cuts the experience only: loot, purse and VITAE stay', () => {
        const { xp: _cut, ...breakwater } = cross('breakwater');
        const { xp: _full, ...elsewhere } = cross('charcoal-wood');
        expect(breakwater).toEqual(elsewhere);
        const state = createNewGameState();
        expect(claimHazardPuzzleOutcome(state, cross('breakwater')).state.player.experience).toBe(state.player.experience + 30);
    });
});
