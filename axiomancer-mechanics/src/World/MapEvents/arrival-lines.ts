/**
 * The Breakwater's encounter arrival lines and tier reads (phase ET1a).
 *
 * One line per encounter node, written in the Narrator's voice. The line shows
 * on the narrator card (the cutscene screen) that plays before the fight's
 * reveal: as the last panel of the node's before-scene when it has one, else as
 * a one-panel card; an elite's card adds its "Holds the road to <place>" line.
 * The card plays once a run per node, with the before-scenes. The reveal itself
 * draws neither. A line that is still a placeholder gets no card (the mechanism
 * stays; no node uses it). Kept in their own table, keyed by node id, apart from
 * the encounter pools, so the pool rewrites never touch them.
 *
 * Authored content, never saved.
 */

import { breakwaterChapter, BREAKWATER_CHAPTER_HELD } from '../Continents/Coastal-Village/breakwater-chapter';
import { BC_ENCOUNTER_FOES, BREAKWATER_CHAPTER_KINDS, CW_ENCOUNTER_FOES, LD_ENCOUNTER_FOES } from './content';
import { registerArrivalCardSource } from './resolve-map-event';
import { CACHE_ACTION_PLACEHOLDER } from './types';

/** The tier a Breakwater encounter node frames its reveal at. */
export type BreakwaterEncounterTier = 'fight' | 'elite' | 'boss';

/** The Breakwater's 18 encounter nodes: 14 fights, 3 elites and the boss. */
export const BREAKWATER_ENCOUNTER_NODES: readonly string[] = Object.entries(BREAKWATER_CHAPTER_KINDS)
    .filter(([, row]) => row.kind === 'fight' || row.kind === 'elite' || row.kind === 'boss')
    .map(([id]) => id);

/**
 * The arrival line each encounter node shows, in the order a player meets them
 * (column by column from the windmill). An elite's line names no foe: the node
 * draws one of several.
 */
export const BREAKWATER_ARRIVAL_LINES: Readonly<Record<string, string>> = Object.freeze({
    'bw-w2': 'Under the frame the ditch mud stirs, and something armoured comes up out of it sideways, as it has for every walker since the last rope rotted through.',
    'bw-w3': 'Between the grey fields lie the old who walked out to glean one hungry winter and sat down. Something is moving among them, and it is coming your way.',
    'bw-m1': 'At the fork the ditch water lies black and still, and then it does not. Whatever lives in this coast\'s mud has come inland for you.',
    'bw-h1': 'One man on the quay goes on mending as you pass, and the rest will not look at him. They split his share the week he drowned. He has not noticed.',
    'bw-w5': 'One shape in the shallows has turned from the keep to face you. The tide goes round it and not through.',
    'bw-h2': 'What the town\'s book cannot price goes over the quay edge, and the children carry it down. The mud under the crane is fat on it, and so is what lives there.',
    'bw-t1': 'The harbour steps are worn hollow. Something is on them with you, slow, the way the old go down to see what the sea has brought.',
    'bw-h3': 'By the iron post a drowned man is mending. He raised his hand the night the lamp was sold. His share bought new nets. This is the last of them.',
    'bw-t2': 'From under the bridge arch something the town dragged ashore in a hull looks up at you. Then it is coming up the bank.',
    'bw-t3': 'A widow in a veil stiff with salt stands in the open gate. She has stood there so long the town goes round her, and no one remembers whose she was.',
    'bw-h7': 'At the end of the long pier a figure in black holds a coil of rope and watches the water for a swimmer. Any swimmer will do.',
    'bw-t6': 'In one window the chair is empty. That house put its grandmother out in the hard winter to save the fire, and she has come back up the hill changed.',
    'bw-l1': 'Three roads part here, and I can tell you where each goes. The thing coming out of the gorse took none of them. It came up out of a hull.',
    'bw-c1': 'The fishermen\'s children dare each other into this cave at the ebb, and the town lets them, for whatever comes out with them is salvage. What comes now is not.',
    'bw-d1': 'Nets hang drying between the hamlet\'s doors, and one man is still at his, mending by feel in the dark, though the net is rotten and so is he.',
    'bw-l4': 'The charts inland still show a light on this head, and strange ships steer for it onto the reef. Something keeps this path at night, between the dark tower and the sea.',
    'bw-d3': 'From the rise the whole coast lies dark below you, the keep, the tower, the town. Something has followed you up from the hamlet.',
    'bw-k2': 'His eyes open. Thirty years he kept them shut upon what he bought, and now he looks, and what he sees is a thief come down his stair in wet boots.',
});

/**
 * The later maps' fight lines: the Charcoal Wood's, the Beacon Crags' and the
 * Lantern Deep's encounter rows that carry a line of their own (the door
 * fights name their lords there). Each plays on the same narrator card as a
 * Breakwater arrival line, before the reveal, since the reveal shows only the
 * foe's own description.
 */
export const LATER_MAP_ARRIVAL_LINES: Readonly<Record<string, string>> = Object.freeze(Object.fromEntries(
    [CW_ENCOUNTER_FOES, BC_ENCOUNTER_FOES, LD_ENCOUNTER_FOES]
        .flatMap(table => Object.entries(table))
        .flatMap(([id, foe]) => (foe.description ? [[id, foe.description] as const] : [])),
));

/** The arrival line for a node, or undefined when the node has none. */
export function arrivalLineAt(nodeId: string | undefined): string | undefined {
    return nodeId === undefined ? undefined : BREAKWATER_ARRIVAL_LINES[nodeId];
}

/** The tier a Breakwater node frames its reveal at, or undefined off the chapter's encounter nodes. */
export function breakwaterEncounterTier(nodeId: string | undefined): BreakwaterEncounterTier | undefined {
    const row = nodeId === undefined ? undefined : BREAKWATER_CHAPTER_KINDS[nodeId];
    if (!row) return undefined;
    if (row.kind === 'fight' || row.kind === 'elite' || row.kind === 'boss') return row.kind;
    return undefined;
}

/**
 * The place a held node's road leads to: the first node its own roads name
 * ("Holds the road to <place>"). Undefined for a node that holds nothing.
 */
export function heldRoadPlaceAt(nodeId: string | undefined): string | undefined {
    if (nodeId === undefined || !(BREAKWATER_CHAPTER_HELD as readonly string[]).includes(nodeId)) return undefined;
    const node = breakwaterChapter.nodes.find((n) => n.id === nodeId);
    const far = node?.connectedNodes[0];
    return far === undefined ? undefined : BREAKWATER_CHAPTER_KINDS[far]?.place;
}

/** A node's place name from the chapter's node list, or undefined. */
export function breakwaterPlaceAt(nodeId: string | undefined): string | undefined {
    return nodeId === undefined ? undefined : BREAKWATER_CHAPTER_KINDS[nodeId]?.place;
}

/** True for a placeholder line (T has not approved words for it yet). */
export function isPlaceholderLine(line: string): boolean {
    return line.startsWith(CACHE_ACTION_PLACEHOLDER);
}

/** Test-only approved lines, keyed by node id. */
const testApprovedLines = new Map<string, string>();

/** Test-only: stand an approved line in for a node's placeholder; `undefined` clears it. */
export function _setApprovedArrivalLineForTest(nodeId: string, line: string | undefined): void {
    if (line === undefined) testApprovedLines.delete(nodeId);
    else testApprovedLines.set(nodeId, line);
}

/**
 * The panel the narrator card plays before a fight's reveal, or undefined when
 * the node has no approved arrival line: a Breakwater node's arrival line, else
 * a later map's fight line. A Breakwater elite's panel adds the road line it
 * holds on a second row.
 */
export function arrivalCardPanel(nodeId: string | undefined): string | undefined {
    const line = nodeId === undefined
        ? undefined
        : (testApprovedLines.get(nodeId) ?? arrivalLineAt(nodeId) ?? LATER_MAP_ARRIVAL_LINES[nodeId]);
    if (line === undefined || isPlaceholderLine(line)) return undefined;
    const held = breakwaterEncounterTier(nodeId) === 'elite' ? heldRoadPlaceAt(nodeId) : undefined;
    return held === undefined ? line : `${line}\nHolds the road to ${held}`;
}

registerArrivalCardSource(arrivalCardPanel);
