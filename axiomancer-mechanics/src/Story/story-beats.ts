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
    /** The boss `enemy` has been beaten. A boss never takes the mercy check. */
    | { kind: 'boss'; enemy: EnemySlug }
    /** The player has entered `map`. */
    | { kind: 'map'; map: MapName }
    /**
     * The event on `node` of `map` has resolved (the node is in that map's
     * `consumedNodes`): a fight won there, or a cutscene played. A later
     * chapter's door fight stages the same foe on every map, so its lord's
     * beat reads the node, not the foe.
     */
    | { kind: 'node'; map: MapName; node: NodeId };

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
 *
 * Chapters 2 to 4 have no scenes and no questline, so each is told on the
 * three moments every player meets on its map: the arrival (its `map`
 * trigger), the door fight won (a `node` trigger on the door), and the next
 * map's arrival, which closes the chapter. The Lantern Deep closes on the
 * deep stair's cutscene instead. Each map's lord is named only in the beat
 * told once he is beaten.
 */
export const STORY_BEATS: readonly StoryBeat[] = [
    {
        id: 'bw-lamp', act: 1, chapter: 1, order: 1,
        title: 'The one lamp',
        body: 'There was one Lamp over all this country, hung above a mountain inland on a chain of four hundred links. It burned without oil, and nothing beneath it cast a shadow. Then it was let down and broken and the pieces were sold to those who could pay. You came to the coast long after, on foot, and at the windmill a woman asked you to find her brother, and no one else would go.',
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
        body: "You found the boat's men under an overhang where the sea could not see their fire, seven at it and the master apart. Abel Corse had been master of the boat for forty years. That night he saw a white light on the head and put her on the rocks himself, and called it home. His daughter's boy was in the bow, eleven years old, and called the rocks twice. The master lived. The boy did not.",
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
        body: 'The warden had been paid a key when the lamp was taken, and he had never turned it. At the keep gate Serjeant Dunmore took it and let you pass, and told you to tell his son nothing. The boy went in at sixteen to serve the lord, and his shadow came out alone that evening. Each night the serjeant kneels and puts bread through the grate, and something takes it.',
        trigger: { kind: 'quest', questline: CHAPTER_1_LINE, step: 3 },
    },
    {
        id: 'bw-saint', act: 1, chapter: 1, order: 7,
        title: 'What the Saint bought',
        body: 'The lord of the sea keep bought the harbour lamp and sat down beside it to see what a man looked like who cast no shadow. He did not get up. The light took the edges from him year by year, and the town fed him its drowned through the sea door, and called him a saint because the ships still came. He was done now, and the town did not ask how.',
        trigger: { kind: 'boss', enemy: 'saint-beneath' },
    },
    {
        id: 'bw-far-bank', act: 1, chapter: 1, order: 8,
        title: 'The fire on the cliff',
        body: 'From the far bank the keep was dark and the tower was dark. You had carried the harbour\'s lamp out of that room, a splinter of the Lamp no longer than your thumb. At nightfall the town built a fire on the cliff with its own hands, and stood its children at the rail before it, and waited for what the water would do. Inland a mountain showed one point of fire that had not been there at dusk.',
        trigger: { kind: 'scene', map: 'breakwater', node: 'bw-b2' },
    },
    {
        id: 'cw-burners', act: 1, chapter: 2, order: 1,
        title: 'Fire by the night',
        body: 'Over the bridge the smoke that stood above the far bank had its source. Clamps smoked under sod in rings in every clearing, and the burners sold what came out of them by the night. No one in that wood asked what a fire was for, only how long you wanted it. On the bridge I told you that I had stood under the Lamp once. I said nothing more, and you did not ask.',
        trigger: { kind: 'map', map: 'charcoal-wood' },
    },
    {
        id: 'cw-collier', act: 1, chapter: 2, order: 2,
        title: 'The Collier',
        body: "What burned in the Lamp's place was whatever would. The burners' wood grew from a burying ground, and Absalom Tarr, the Collier, saw it so by his piece. His daughter lay in that ground. He had sold the fire that would have kept her. He buried the piece in the oldest kiln under the wayside cross and looked at it until only the looking was left. You took it from the ash. Her shoes were still on the chapel step.",
        trigger: { kind: 'node', map: 'charcoal-wood', node: 'cw-17' },
    },
    {
        id: 'cw-two-pieces', act: 1, chapter: 2, order: 3,
        title: 'Two pieces',
        body: "The stair to the crags was cut up the southern cliff before the burners came. Its rope rail had rotted through on the fourth flight, and a ledge below kept whoever had leaned on it. You carried two pieces now, the harbour's and the Collier's, and they would not lie quiet together. They leaned toward each other like the halves of a wound. I counted the steps for you. Above the last of them the beacon burned.",
        trigger: { kind: 'map', map: 'beacon-crags' },
    },
    {
        id: 'bc-beacon', act: 1, chapter: 3, order: 1,
        title: 'The beacon',
        body: 'The fire you saw from the far bank burned on the summit of the crags, and seen close it faced away from the valley. Not one light showed below. A house of brothers on that mountain kept its rule in the dark and would not buy a light, and they would have had you stay. The road went on past their door. The beacon had been lit the night you crossed the bridge.',
        trigger: { kind: 'map', map: 'beacon-crags' },
    },
    {
        id: 'bc-beaconward', act: 1, chapter: 3, order: 2,
        title: 'The Beaconward',
        body: 'Silas Penhallow, the Beaconward, kept the stone gate for a master he never saw. When fire came up the stair he lit the beacon from his piece, its glass turned down a shaft into the mountain. It never warned the valley. It told the thing below that fire was on the stair, and since the bridge the fire was yours. He asked if you had seen his master. You took his piece. His stool was worn to his shape.',
        trigger: { kind: 'node', map: 'beacon-crags', node: 'bc-15' },
    },
    {
        id: 'bc-under-ice', act: 1, chapter: 3, order: 3,
        title: 'Under the ice',
        body: 'The stair to the deep went down under the glacier, and the ice held climbers in its walls where the cold had stopped them, upright, still roped. On the way down I told you how the giant breathes below and how the great light hangs over it, before you could hear or see either. Then I stopped. At the mine mouth I had told you the galleries before you saw them too. You did not ask how I knew.',
        trigger: { kind: 'map', map: 'lantern-deep' },
    },
    {
        id: 'ld-descent', act: 1, chapter: 4, order: 1,
        title: 'The light below',
        body: 'The stair came down through the roof of a cavern so wide its far wall was a rumour. Far below a light hung over something very large, and the light was dimming. Everything under that roof was paid for, the ferry and the candles and the water in the channels. No one could tell you what the light was for, only what it cost. I told you the count of the steps down, and that I was near now.',
        trigger: { kind: 'map', map: 'lantern-deep' },
    },
    {
        id: 'ld-creditor', act: 1, chapter: 4, order: 2,
        title: 'The Creditor',
        body: "Obadiah Strand, the Creditor, held the debt of every lamp. The burners' smoke, the crag tolls and the ferry's fee ran into his books, ruled in an old, fine hand. His piece was a pledge, and he read it until only the reading was left. In his books you read what the light was for. The largest piece hangs over a giant that sleeps only while it burns, and it is failing. You took the pledge. His pen was wet.",
        trigger: { kind: 'node', map: 'lantern-deep', node: 'ld-16' },
    },
    {
        id: 'ld-asking', act: 1, chapter: 4, order: 3,
        title: 'The asking',
        body: 'I was waiting at the head of the deep stair, in the flesh. I was the last lamplighter. I kept the tally of the lights, and I was paid to lower the first one. I counted every mercy you gave and every finishing, and I saw each one. You came to be seen. Now you are, by the one witness left, and I forgive nothing. The pieces want to be whole, and so do I. I asked you for them.',
        trigger: { kind: 'node', map: 'lantern-deep', node: 'ld-18' },
    },
];
