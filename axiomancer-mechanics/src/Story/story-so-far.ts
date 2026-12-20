/**
 * The story so far: which beats a state has earned (`advanceStoryBeats`, run by
 * the reducer after every action) and what the Story page shows
 * (`selectStorySoFar`). A beat is told once and stays told across runs
 * (`CodexState.storyBeats`); a beat whose trigger fires before the beats ahead
 * of it in its chapter are told waits, so the page always reads in order.
 */

import type { GameState } from '../Game/types';
import type { MapState } from '../World/types';
import { getQuestline, questlineStep } from '../World/questline';
import { STORY_BEATS, type StoryBeat, type StoryTrigger } from './story-beats';

/** Every map state the run holds: the current map and the ones departed through a door. */
function heldMaps(state: GameState): MapState[] {
    const world = state.world;
    if (!world) return [];
    return [world.currentMap, ...Object.values(world.mapStates ?? {})].filter((m): m is MapState => !!m);
}

/** Whether `trigger` has fired in `state` (a read of the state, so it never fires twice). */
export function triggerFired(state: GameState, trigger: StoryTrigger): boolean {
    switch (trigger.kind) {
        case 'scene':
            return heldMaps(state).some(m => m.name === trigger.map && (m.seenScenes ?? []).includes(trigger.node));
        case 'map':
            return heldMaps(state).some(m => m.name === trigger.map);
        case 'node':
            return heldMaps(state).some(m => m.name === trigger.map && (m.consumedNodes ?? []).includes(trigger.node));
        case 'boss':
            return (state.codex.defeatedEnemies ?? []).includes(trigger.enemy);
        case 'quest': {
            const line = getQuestline(trigger.questline);
            const step = line ? questlineStep(line, trigger.step) : undefined;
            return step !== undefined && (state.quests?.completed ?? []).includes(step.quest.name);
        }
    }
}

/** The beats in story order: act, chapter, then `order`. */
function inStoryOrder(beats: readonly StoryBeat[]): StoryBeat[] {
    return [...beats].sort((a, b) => a.act - b.act || a.chapter - b.chapter || a.order - b.order);
}

/** Consecutive beats of one act and chapter, in the order given. */
function groupChapters(ordered: readonly StoryBeat[]): StoryBeat[][] {
    const out: StoryBeat[][] = [];
    for (const beat of ordered) {
        const last = out[out.length - 1];
        if (last && last[0]!.act === beat.act && last[0]!.chapter === beat.chapter) last.push(beat);
        else out.push([beat]);
    }
    return out;
}

/**
 * The state with every beat its triggers now earn added to `codex.storyBeats`:
 * a beat whose trigger has fired is told only once every beat before it in its
 * chapter is told. Returns `state` itself when nothing is added.
 */
export function advanceStoryBeats(state: GameState, beats: readonly StoryBeat[] = STORY_BEATS): GameState {
    if (beats.length === 0 || !state.codex) return state;
    const told = state.codex.storyBeats ?? [];
    if (beats.every(b => told.includes(b.id))) return state;
    const next = [...told];
    for (const chapter of groupChapters(inStoryOrder(beats))) {
        for (const beat of chapter) {
            if (next.includes(beat.id)) continue;
            if (!triggerFired(state, beat.trigger)) break;
            next.push(beat.id);
        }
    }
    if (next.length === told.length) return state;
    return { ...state, codex: { ...state.codex, storyBeats: next } };
}

/** One told beat on the page. */
export interface StoryPageBeat {
    id: string;
    title: string;
    body: string;
    /** The newest told beat in story order. */
    newest: boolean;
    /** Told and not yet seen on the page. */
    unread: boolean;
}

/** One chapter's told beats, in order. */
export interface StoryPageChapter {
    act: number;
    chapter: number;
    beats: StoryPageBeat[];
}

/** What the Story page shows. */
export interface StorySoFar {
    chapters: StoryPageChapter[];
    /** The id of the newest told beat, or null while none is told. */
    newestId: string | null;
    /** How many told beats are unread. */
    unread: number;
}

/**
 * The told beats grouped by act and chapter in story order, with the newest
 * and the unread marked. A beat not yet told is never in it.
 */
export function selectStorySoFar(
    state: Pick<GameState, 'codex'>,
    beats: readonly StoryBeat[] = STORY_BEATS,
): StorySoFar {
    const told = new Set(state.codex.storyBeats ?? []);
    const read = new Set(state.codex.storyRead ?? []);
    const shown = inStoryOrder(beats).filter(b => told.has(b.id));
    const newestId = shown.length > 0 ? shown[shown.length - 1]!.id : null;
    const chapters = groupChapters(shown).map(group => ({
        act: group[0]!.act,
        chapter: group[0]!.chapter,
        beats: group.map(b => ({
            id: b.id,
            title: b.title,
            body: b.body,
            newest: b.id === newestId,
            unread: !read.has(b.id),
        })),
    }));
    return { chapters, newestId, unread: shown.filter(b => !read.has(b.id)).length };
}
