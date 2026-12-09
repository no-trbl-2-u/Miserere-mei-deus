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

/** The questline Chapter 1's quest-step beats read. */
const CHAPTER_1_LINE = 'breakwater-chapter-1';

/**
 * The authored beats, in story order. Chapter 1's eight sit on the Breakwater's
 * mandatory road and its quest chain, so every player reaches every one, and
 * each tells only what the scenes and quests before it have shown. They land
 * as written, with no ballot (T, 2026-12-08).
 */
export const STORY_BEATS: readonly StoryBeat[] = [
    {
        id: 'bw-lamp', act: 1, chapter: 1, order: 1,
        title: 'The one lamp',
        body: 'There was one lamp over all this country, hung on a chain of four hundred links. It burned without oil, and nothing beneath it cast a shadow. Then it was let down and broken and the pieces were sold to those who could pay. You came to the coast long after, on foot, and at the windmill a woman asked you to find her brother, and no one else would go.',
        trigger: { kind: 'scene', map: 'breakwater', node: 'bw-w1' },
    },
    {
        id: 'bw-sold-light', act: 1, chapter: 1, order: 2,
        title: 'The harbour light',
        body: 'The tower on the far head has no fire in it. Thirty years gone the council sat one evening and sold the harbour lamp to the lord of the keep by a show of hands. Each house that raised a hand was paid in coin. No word was sent to the ships. That night the sea came up the harbour steps as far as the third stair, and stood there, and went down again.',
        trigger: { kind: 'scene', map: 'breakwater', node: 'bw-h3' },
    },
    {
        id: 'bw-wreck', act: 1, chapter: 1, order: 3,
        title: 'The boat on the rocks',
        body: 'She lay on the outer reef with her back broken across it. Her nets were aboard and her oars were shipped and there was no one in her. The town calls that reef the Gape and fishes in its lee. No one from the town had gone out to look for her men. It went on with its work in the dark, and showed no lantern.',
        trigger: { kind: 'scene', map: 'breakwater', node: 'bw-h4' },
    },
    {
        id: 'bw-master', act: 1, chapter: 1, order: 4,
        title: 'What the master did',
        body: "You found seven men under an overhang where the sea could not see their fire. Abel Corse had been master of the boat for forty years. That night he saw a white light on the head and put her on the rocks himself, and called it home. His daughter's boy was in the bow, eleven years old, and called the rocks twice.",
        trigger: { kind: 'quest', questline: CHAPTER_1_LINE, step: 1 },
    },
    {
        id: 'bw-log', act: 1, chapter: 1, order: 5,
        title: 'The log of a light',
        body: 'Enoch Marrable climbed the tower each dusk and entered a light that was not there. The town paid him four shillings a week to write it, so the charts inland still showed the head as lit and the ships still came. He told you what the master had seen. It was no lamp of his. It was the sea door under the keep, standing open.',
        trigger: { kind: 'quest', questline: CHAPTER_1_LINE, step: 2 },
    },
    {
        id: 'bw-gate', act: 1, chapter: 1, order: 6,
        title: "The serjeant's bread",
        body: 'The warden had been paid a key with the lamp, and he had never turned it. At the keep gate Serjeant Dunmore took it and let you pass, and told you to tell his son nothing. The boy went in at sixteen to serve the lord, and his shadow came out alone that evening. Each night the serjeant kneels and puts bread through the grate, and something takes it.',
        trigger: { kind: 'quest', questline: CHAPTER_1_LINE, step: 3 },
    },
    {
        id: 'bw-saint', act: 1, chapter: 1, order: 7,
        title: 'The Saint Beneath',
        body: 'The lord of the sea keep bought the harbour lamp and sat down beside it to see what a man looked like who cast no shadow. He did not get up. The light took the edges from him year by year, and the town fed him its drowned through the sea door, and called him a saint because the ships still came. He was done now, by mercy or by the blade, and the town did not ask which.',
        trigger: { kind: 'boss', enemy: 'saint-beneath' },
    },
    {
        id: 'bw-far-bank', act: 1, chapter: 1, order: 8,
        title: 'The fire on the cliff',
        body: 'From the far bank the keep was dark and the tower was dark. You had carried a splinter of the lamp out of that room, no longer than your thumb. At nightfall the town built a fire on the cliff with its own hands, and stood its children at the rail before it, and waited for what the water would do. Inland a mountain showed one point of fire that had not been there at dusk.',
        trigger: { kind: 'scene', map: 'breakwater', node: 'bw-b2' },
    },
];
