/**
 * The story beats: short passages in the Keeper's voice that the Story page of
 * the journal tells, one added each time the player reaches a point in the
 * story. The page reads the beats the player has been told, in this order, and
 * never one not yet told.
 */

import type { EnemySlug } from '../Enemy/enemy.library';
import type { MapName } from '../World/map.library';
import type { NodeId } from '../World/types';

/** What adds a beat; the reducer reads each kind off the state it just produced. */
export type StoryTrigger =
    /** The scene on `node` of `map` has played (the node is in that map's `seenScenes`). */
    | { kind: 'scene'; map: MapName; node: NodeId }
    /** Step `step` of questline `questline` is completed. */
    | { kind: 'quest'; questline: string; step: number }
    /** The foe `enemy` has been beaten (spared or finished). */
    | { kind: 'boss'; enemy: EnemySlug }
    /** The player has entered `map`. */
    | { kind: 'map'; map: MapName };

/** One beat of the story so far. */
export interface StoryBeat {
    /** Stable id; recorded in `CodexState.storyBeats` once told. */
    id: string;
    act: number;
    chapter: number;
    /** Position in the chapter; beats are told in this order. */
    order: number;
    title: string;
    body: string;
    trigger: StoryTrigger;
}

/** The authored beats, in story order. Chapter 1's are written in a later chunk. */
export const STORY_BEATS: readonly StoryBeat[] = [];
