/**
 * The Breakwater's encounter arrival lines and tier reads (phase ET1a).
 *
 * One line per encounter node. The line shows on the narrator card (the
 * cutscene screen) that plays before the fight's reveal (NV1w, A24): as the
 * last panel of the node's before-scene when it has one, else as a one-panel
 * card; an elite's card adds its "Holds the road to <place>" line. The
 * reveal itself draws neither. A node whose line is still a `[content]`
 * placeholder gets no card. Kept in their own table, keyed by node id, apart
 * from the encounter pools, so the pool rewrites never touch them. Every line
 * is a `[content]` placeholder until T's sitting writes the words.
 *
 * Authored content, never saved.
 */

import { breakwaterChapter, BREAKWATER_CHAPTER_HELD } from '../Continents/Coastal-Village/breakwater-chapter';
import { BREAKWATER_CHAPTER_KINDS } from './content';
import { registerArrivalCardSource } from './resolve-map-event';

/** The tier a Breakwater encounter node frames its reveal at. */
export type BreakwaterEncounterTier = 'fight' | 'elite' | 'boss';

/** The Breakwater's 19 encounter nodes: 15 fights, 3 elites and the boss. */
export const BREAKWATER_ENCOUNTER_NODES: readonly string[] = Object.entries(BREAKWATER_CHAPTER_KINDS)
    .filter(([, row]) => row.kind === 'fight' || row.kind === 'elite' || row.kind === 'boss')
    .map(([id]) => id);

/** The arrival line each encounter node shows (`[content]` until T's sitting). */
export const BREAKWATER_ARRIVAL_LINES: Readonly<Record<string, string>> = Object.freeze(
    Object.fromEntries(
        BREAKWATER_ENCOUNTER_NODES.map((id) => [id, `[content] ${BREAKWATER_CHAPTER_KINDS[id]!.place}.`]),
    ),
);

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

/** True for a `[content]` placeholder line (T has not approved words for it yet). */
export function isPlaceholderLine(line: string): boolean {
    return line.startsWith('[content]');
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
 * the node has no approved arrival line. An elite's panel adds the road line
 * it holds on a second row.
 */
export function arrivalCardPanel(nodeId: string | undefined): string | undefined {
    const line = nodeId === undefined ? undefined : (testApprovedLines.get(nodeId) ?? arrivalLineAt(nodeId));
    if (line === undefined || isPlaceholderLine(line)) return undefined;
    const held = breakwaterEncounterTier(nodeId) === 'elite' ? heldRoadPlaceAt(nodeId) : undefined;
    return held === undefined ? line : `${line}\nHolds the road to ${held}`;
}

registerArrivalCardSource(arrivalCardPanel);
