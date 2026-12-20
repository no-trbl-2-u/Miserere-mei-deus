/**
 * The Story page through Chapters 2 to 4, played through the reducer: a game
 * started in the Charcoal Wood wins each door fight, takes each door's trip,
 * and reaches the deep stair. Each chapter's beats are told at the moments
 * every player meets (the arrival, the door fight won, the next map), and the
 * Lantern Deep's last beat waits for the deep stair.
 */

import { describe, expect, it } from 'vitest';

import { moveToNode, placeOnNode } from '../World/world.reducer';
import { resolveMapEvent } from '../World/MapEvents/resolve-map-event';
import { takeTravel } from '../World/MapEvents/travel';
import { createNewGameState, gameReducer } from '../Game/game.reducer';
import type { GameState } from '../Game/types';
import { resolvePastScene } from '../test-utils/past-scene';
import { STORY_BEATS } from './story-beats';

function seededRng(seed: number): () => number {
    let state = seed % 2147483647 || 1;
    return () => {
        state = (state * 48271) % 2147483647;
        return state / 2147483647;
    };
}

/** The story beats told once a real action has run on `s`. */
const told = (s: GameState) => gameReducer(s, { type: 'SAVE_GAME' }).codex.storyBeats ?? [];
const ids = (chapter: number) => STORY_BEATS.filter(b => b.chapter === chapter).map(b => b.id);

/** Stands the player on `before`, then walks into the door fight at `door` and ends it with `outcome`. */
function doorFight(state: GameState, before: string, door: string, outcome: 'victory' | 'flee'): GameState {
    const placed = { ...state, world: placeOnNode(state.world, before) };
    const { state: owed, event } = resolvePastScene({ ...placed, world: moveToNode(placed.world, door) }, seededRng(7));
    if (event.kind !== 'encounter') throw new Error(`expected a fight at ${door}, got ${event.kind}`);
    const fighting = gameReducer(owed, { type: 'START_COMBAT', payload: { target: event.encounter } });
    return outcome === 'victory'
        ? gameReducer(fighting, { type: 'END_COMBAT', payload: { outcome: 'victory', grantedLoot: [], grantedXp: 0 } })
        : gameReducer(fighting, { type: 'END_COMBAT', payload: { outcome: 'flee' } });
}

const winDoor = (state: GameState, before: string, door: string) => doorFight(state, before, door, 'victory');

/** Walks from the door to the exit and answers its arrival; a travel exit's trip is taken. */
function throughExit(state: GameState, exit: string): GameState {
    const { state: after, event } = resolvePastScene({ ...state, world: moveToNode(state.world, exit) }, seededRng(7));
    return event.kind === 'travel' ? takeTravel(after) : after;
}

describe('the Story page through Chapters 2 to 4', () => {
    it('tells each later chapter at its arrival, its door fight won and the next map, and ends on the deep stair', () => {
        let s = resolveMapEvent(createNewGameState({ startMap: 'charcoal-wood' }), seededRng(1)).state;
        expect(told(s)).toEqual(['cw-burners']);

        s = winDoor(s, 'cw-16', 'cw-17');
        expect(told(s)).toEqual(['cw-burners', 'cw-collier']);

        s = throughExit(s, 'cw-20');
        expect(s.world.currentMap.name).toBe('beacon-crags');
        expect(told(s)).toEqual([...ids(2), 'bc-beacon']);

        s = winDoor(s, 'bc-12', 'bc-15');
        expect(told(s)).toEqual([...ids(2), 'bc-beacon', 'bc-beaconward']);

        s = throughExit(s, 'bc-17');
        expect(s.world.currentMap.name).toBe('lantern-deep');
        expect(told(s)).toEqual([...ids(2), ...ids(3), 'ld-descent']);

        s = winDoor(s, 'ld-14', 'ld-16');
        expect(told(s)).toEqual([...ids(2), ...ids(3), 'ld-descent', 'ld-creditor']);

        s = throughExit(s, 'ld-18');
        expect(told(s)).toEqual([...ids(2), ...ids(3), ...ids(4)]);
        expect(told(s)[told(s).length - 1]).toBe('ld-asking');
    });

    it('a lord is not named while his door fight is unbeaten', () => {
        const s = resolveMapEvent(createNewGameState({ startMap: 'charcoal-wood' }), seededRng(1)).state;
        const fled = doorFight(s, 'cw-16', 'cw-17', 'flee');
        expect(told(fled)).toEqual(['cw-burners']);
    });
});
