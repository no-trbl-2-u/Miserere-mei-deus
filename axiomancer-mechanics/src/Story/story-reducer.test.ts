import { describe, it, expect, vi } from 'vitest';

vi.mock('./story-beats', () => ({
    STORY_BEATS: [
        { id: 'ward', act: 1, chapter: 1, order: 1, title: 'Ward', body: 'x', trigger: { kind: 'map', map: 'breakwater' } },
        { id: 'eye', act: 1, chapter: 1, order: 2, title: 'Eye', body: 'x', trigger: { kind: 'boss', enemy: 'float-eye' } },
    ],
}));

import { createNewGameState, gameReducer } from '../Game/game.reducer';

describe('the reducer tells the beats a dispatched action earns', () => {
    it('tells the map beat on the first action and the boss beat once the foe is beaten', () => {
        const base = createNewGameState();
        const first = gameReducer(base, { type: 'SAVE_GAME' });
        expect(first.codex.storyBeats).toEqual(['ward']);
        const beaten = { ...first, codex: { ...first.codex, defeatedEnemies: ['float-eye' as const] } };
        expect(gameReducer(beaten, { type: 'SAVE_GAME' }).codex.storyBeats).toEqual(['ward', 'eye']);
    });
});
