import { describe, it, expect } from 'vitest';

import { advanceStoryBeats, selectStorySoFar } from './story-so-far';
import type { StoryBeat } from './story-beats';
import { createNewGameState, gameReducer, GAME_STATE_VERSION } from '../Game/game.reducer';
import { migrate } from '../Game/game.migrate';
import { BREAKWATER_CHAPTER_QUESTLINE, BREAKWATER_CHAPTER_QUESTLINE_ID } from '../World/breakwater-chapter.questline';
import { registerQuestline } from '../World/questline';
import type { MapName } from '../World/map.library';
import type { GameState } from '../Game/types';

const beat = (id: string, chapter: number, order: number, trigger: StoryBeat['trigger']): StoryBeat =>
    ({ id, act: 1, chapter, order, title: id.toUpperCase(), body: `body ${id}`, trigger });

const MAP = beat('a', 1, 1, { kind: 'map', map: 'breakwater' });
const SCENE = beat('b', 1, 2, { kind: 'scene', map: 'breakwater', node: 'bw-w1' });
const BOSS = beat('c', 1, 3, { kind: 'boss', enemy: 'float-eye' });
const QUEST = beat('d', 1, 4, { kind: 'quest', questline: BREAKWATER_CHAPTER_QUESTLINE_ID, step: 1 });
const LATER = beat('z', 2, 1, { kind: 'boss', enemy: 'float-eye' });
const ALL = [MAP, SCENE, BOSS, QUEST, LATER];

function fresh(): GameState {
    registerQuestline(BREAKWATER_CHAPTER_QUESTLINE);
    return createNewGameState();
}

function onMap(s: GameState, name: MapName, seenScenes: string[] = []): GameState {
    return { ...s, world: { ...s.world, currentMap: { ...s.world.currentMap, name, seenScenes } } };
}

function beaten(s: GameState): GameState {
    return { ...s, codex: { ...s.codex, defeatedEnemies: ['float-eye'] } };
}

describe('advanceStoryBeats triggers', () => {
    it('a map trigger tells its beat when the map is entered, not on another map', () => {
        expect(advanceStoryBeats(onMap(fresh(), 'breakwater'), [MAP]).codex.storyBeats).toEqual(['a']);
        expect(advanceStoryBeats(onMap(fresh(), 'charcoal-wood'), [MAP]).codex.storyBeats).toBeUndefined();
    });

    it('a map trigger also reads a map the player departed through a door', () => {
        const base = onMap(fresh(), 'charcoal-wood');
        const departed = { ...base, world: { ...base.world, mapStates: { breakwater: onMap(fresh(), 'breakwater').world.currentMap } } };
        expect(advanceStoryBeats(departed, [MAP]).codex.storyBeats).toEqual(['a']);
    });

    it('a scene trigger tells its beat when that node is in seenScenes, not another node', () => {
        expect(advanceStoryBeats(onMap(fresh(), 'breakwater', ['bw-w1']), [SCENE]).codex.storyBeats).toEqual(['b']);
        expect(advanceStoryBeats(onMap(fresh(), 'breakwater', ['bw-w2']), [SCENE]).codex.storyBeats).toBeUndefined();
    });

    it('a boss trigger tells its beat once the foe is beaten', () => {
        expect(advanceStoryBeats(fresh(), [BOSS]).codex.storyBeats).toBeUndefined();
        expect(advanceStoryBeats(beaten(fresh()), [BOSS]).codex.storyBeats).toEqual(['c']);
    });

    it('a quest trigger tells its beat once the step quest is completed', () => {
        const base = fresh();
        expect(advanceStoryBeats(base, [QUEST]).codex.storyBeats).toBeUndefined();
        const name = BREAKWATER_CHAPTER_QUESTLINE.steps[0]!.quest.name;
        const done = { ...base, quests: { ...base.quests, completed: [name] } };
        expect(advanceStoryBeats(done, [QUEST]).codex.storyBeats).toEqual(['d']);
    });

    it('a node trigger tells its beat once that node is spent on that map, not on another map or node', () => {
        const NODE = beat('n', 2, 1, { kind: 'node', map: 'charcoal-wood', node: 'cw-17' });
        const spent = (name: MapName, consumedNodes: string[]): GameState => {
            const s = onMap(fresh(), name);
            return { ...s, world: { ...s.world, currentMap: { ...s.world.currentMap, consumedNodes } } };
        };
        expect(advanceStoryBeats(spent('charcoal-wood', ['cw-17']), [NODE]).codex.storyBeats).toEqual(['n']);
        expect(advanceStoryBeats(spent('charcoal-wood', ['cw-16']), [NODE]).codex.storyBeats).toBeUndefined();
        expect(advanceStoryBeats(spent('beacon-crags', ['cw-17']), [NODE]).codex.storyBeats).toBeUndefined();
        const moved = spent('beacon-crags', []);
        const departed = { ...moved, world: { ...moved.world, mapStates: { 'charcoal-wood': spent('charcoal-wood', ['cw-17']).world.currentMap } } };
        expect(advanceStoryBeats(departed, [NODE]).codex.storyBeats).toEqual(['n']);
    });

    it('a quest trigger naming an unregistered questline never fires', () => {
        const ghost = beat('g', 1, 1, { kind: 'quest', questline: 'no-such-line', step: 1 });
        expect(advanceStoryBeats(fresh(), [ghost]).codex.storyBeats).toBeUndefined();
    });
});

describe('advanceStoryBeats order', () => {
    it('holds a beat whose trigger fired early until the beats before it are told', () => {
        const early = beaten(onMap(fresh(), 'charcoal-wood'));
        expect(advanceStoryBeats(early, [MAP, SCENE, BOSS]).codex.storyBeats).toBeUndefined();
        const cleared = beaten(onMap(fresh(), 'breakwater', ['bw-w1']));
        expect(advanceStoryBeats(cleared, [MAP, SCENE, BOSS]).codex.storyBeats).toEqual(['a', 'b', 'c']);
    });

    it('tells the held beat on a later action once the beat ahead of it is told', () => {
        const early = beaten(onMap(fresh(), 'charcoal-wood'));
        const waiting = advanceStoryBeats(early, [SCENE, BOSS]);
        expect(waiting.codex.storyBeats).toBeUndefined();
        const later = advanceStoryBeats(onMap(waiting, 'breakwater', ['bw-w1']), [SCENE, BOSS]);
        expect(later.codex.storyBeats).toEqual(['b', 'c']);
    });

    it('a later chapter does not wait on an earlier one', () => {
        expect(advanceStoryBeats(beaten(fresh()), [SCENE, LATER]).codex.storyBeats).toEqual(['z']);
    });

    it('returns the same state when nothing is added or there are no beats', () => {
        const base = fresh();
        expect(advanceStoryBeats(base, [])).toBe(base);
        expect(advanceStoryBeats(base, [BOSS])).toBe(base);
    });

    it('keeps a told beat told and does not tell it twice', () => {
        const base = beaten(fresh());
        const once = advanceStoryBeats(base, [BOSS]);
        expect(advanceStoryBeats(once, [BOSS])).toBe(once);
    });
});

describe('across runs', () => {
    it('a told beat stays told after a new run, with or without the character', () => {
        const base = fresh();
        const told = { ...base, codex: { ...base.codex, storyBeats: ['a'] } };
        expect(gameReducer(told, { type: 'RESET_RUN', payload: { keepCharacter: true } }).codex.storyBeats).toEqual(['a']);
        expect(gameReducer(told, { type: 'RESET_RUN', payload: { keepCharacter: false } }).codex.storyBeats).toEqual(['a']);
    });
});

describe('selectStorySoFar', () => {
    it('is empty while nothing is told', () => {
        expect(selectStorySoFar(fresh(), ALL)).toEqual({ chapters: [], newestId: null, unread: 0 });
    });

    it('groups told beats by chapter in order, never shows an untold one, and marks newest and unread', () => {
        const base = fresh();
        const state = { ...base, codex: { ...base.codex, storyBeats: ['b', 'a', 'z'], storyRead: ['a'] } };
        const page = selectStorySoFar(state, ALL);
        expect(page.chapters.map(c => [c.chapter, c.beats.map(b => b.id)])).toEqual([[1, ['a', 'b']], [2, ['z']]]);
        expect(page.newestId).toBe('z');
        expect(page.unread).toBe(2);
        const flat = page.chapters.flatMap(c => c.beats);
        expect(flat.find(b => b.id === 'a')).toMatchObject({ newest: false, unread: false });
        expect(flat.find(b => b.id === 'b')).toMatchObject({ newest: false, unread: true });
        expect(flat.find(b => b.id === 'z')).toMatchObject({ newest: true, unread: true, title: 'Z', body: 'body z' });
        expect(flat.some(b => b.id === 'c' || b.id === 'd')).toBe(false);
    });

    it('ignores a told id the list no longer holds', () => {
        const base = fresh();
        const state = { ...base, codex: { ...base.codex, storyBeats: ['gone'] } };
        expect(selectStorySoFar(state, ALL)).toEqual({ chapters: [], newestId: null, unread: 0 });
    });
});

describe('MARK_STORY_READ and old saves', () => {
    it('marks every told beat read, and leaves a state with none unread as it is', () => {
        const base = fresh();
        const told = { ...base, codex: { ...base.codex, storyBeats: ['a', 'b'] } };
        const read = gameReducer(told, { type: 'MARK_STORY_READ' });
        expect(read.codex.storyRead).toEqual(['a', 'b']);
        expect(gameReducer(read, { type: 'MARK_STORY_READ' })).toBe(read);
    });

    it('a save written before the fields loads with none told and none read', () => {
        const old = createNewGameState();
        const { storyBeats: _a, storyRead: _b, ...codex } = old.codex;
        const loaded = migrate({ ...old, codex }, GAME_STATE_VERSION);
        expect(loaded.codex.storyBeats).toBeUndefined();
        expect(selectStorySoFar(loaded, ALL)).toEqual({ chapters: [], newestId: null, unread: 0 });
    });
});

describe('story order across acts and chapters, whatever order the list is given in', () => {
    const at = (id: string, act: number, chapter: number, order: number): StoryBeat =>
        ({ ...beat(id, chapter, order, { kind: 'boss', enemy: 'float-eye' }), act });
    const A2C1 = at('a2c1', 2, 1, 1);
    const A1C2 = at('a1c2', 1, 2, 1);
    const A1C1O2 = at('a1c1o2', 1, 1, 2);
    const A1C1O1 = at('a1c1o1', 1, 1, 1);
    const SHUFFLED = [A2C1, A1C1O2, A1C2, A1C1O1];

    it('selectStorySoFar sorts by act, then chapter, then order', () => {
        const base = fresh();
        const state = { ...base, codex: { ...base.codex, storyBeats: SHUFFLED.map(b => b.id) } };
        const page = selectStorySoFar(state, SHUFFLED);
        expect(page.chapters.map(c => [c.act, c.chapter, c.beats.map(b => b.id)])).toEqual([
            [1, 1, ['a1c1o1', 'a1c1o2']],
            [1, 2, ['a1c2']],
            [2, 1, ['a2c1']],
        ]);
        expect(page.newestId).toBe('a2c1');
    });

    it('advanceStoryBeats tells them in that order from an unsorted list', () => {
        expect(advanceStoryBeats(beaten(fresh()), SHUFFLED).codex.storyBeats).toEqual(['a1c1o1', 'a1c1o2', 'a1c2', 'a2c1']);
    });

    it('a beat that never fires holds only its own chapter, not a later chapter or act', () => {
        const never: StoryBeat = { ...at('never', 1, 1, 1), trigger: { kind: 'scene', map: 'breakwater', node: 'nowhere' } };
        expect(advanceStoryBeats(beaten(fresh()), [A2C1, A1C2, never]).codex.storyBeats).toEqual(['a1c2', 'a2c1']);
    });

    it('a scene on another map never tells a scene beat, and a state with no world holds no maps', () => {
        const here = onMap(fresh(), 'charcoal-wood', ['bw-w1']);
        expect(advanceStoryBeats(here, [SCENE]).codex.storyBeats).toBeUndefined();
        const noWorld = { ...fresh(), world: undefined } as unknown as GameState;
        expect(advanceStoryBeats(noWorld, [SCENE]).codex.storyBeats).toBeUndefined();
    });
});
