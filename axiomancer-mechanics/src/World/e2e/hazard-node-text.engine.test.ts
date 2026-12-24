/**
 * The words of the hazard at a node: every Breakwater hazard node resolves a
 * full set, five of them their own, the wreck and the tower switchbacks the
 * pooled hazard's, and no two nodes share a title. Pure data; no RNG.
 */

import { describe, expect, it } from 'vitest';

import {
    BREAKWATER_HAZARD_NODES, BREAKWATER_HAZARD_PUZZLES, getHazardDef, getHazardPuzzleCandidate,
    HAZARD_LIBRARY, hazardTextAtNode, type HazardText,
} from '../../index';
import { BREAKWATER_HAZARD_TEXTS } from '../MapEvents/content';

const FIELDS: ReadonlyArray<keyof HazardText> = [
    'title', 'scenario', 'intro', 'boardHeadline', 'safeBoardNote', 'riskBoardNote',
    'safeRouteName', 'riskRouteName', 'safeRouteDesc', 'riskRouteDesc',
];
const OWN = ['bw-m2', 'bw-p1', 'bw-m4', 'bw-t5', 'bw-l2'];
const POOLED = ['bw-h4', 'bw-d4'];
const hazardIdAt = (nodeId: string) => getHazardPuzzleCandidate(BREAKWATER_HAZARD_PUZZLES[nodeId]!).hazardId;
const textAt = (nodeId: string) => hazardTextAtNode(nodeId, hazardIdAt(nodeId));

describe('hazardTextAtNode', () => {
    it.each([...BREAKWATER_HAZARD_NODES])('%s has a title and all nine lines', (nodeId) => {
        const text = textAt(nodeId);
        for (const field of FIELDS) expect(text[field]?.trim(), field).toBeTruthy();
        expect(text.title).toBe(text.title.toUpperCase());
    });

    it('gives a set to exactly the five renamed nodes, words only', () => {
        expect(Object.keys(BREAKWATER_HAZARD_TEXTS).sort()).toEqual([...OWN].sort());
        for (const nodeId of OWN) {
            expect(Object.keys(BREAKWATER_HAZARD_TEXTS[nodeId]!).sort(), nodeId).toEqual([...FIELDS].sort());
        }
    });

    it.each(OWN)('%s takes no line from any pooled hazard', (nodeId) => {
        const text = textAt(nodeId);
        const pooled = new Set(HAZARD_LIBRARY.flatMap((def) => FIELDS.map((field) => def[field])));
        for (const field of FIELDS) expect(pooled.has(text[field]), field).toBe(false);
    });

    it('leaves the wreck and the tower switchbacks on their pooled text', () => {
        for (const nodeId of POOLED) expect(textAt(nodeId), nodeId).toBe(getHazardDef(hazardIdAt(nodeId)));
        expect(POOLED.map((n) => textAt(n).title)).toEqual(['THE RISING WATER', 'THE FAILING LEDGE']);
    });

    it('shares no title between two Breakwater hazard nodes', () => {
        const titles = BREAKWATER_HAZARD_NODES.map((n) => textAt(n).title);
        expect(new Set(titles).size).toBe(titles.length);
    });

    it('reads the pooled hazard off the map', () => {
        expect(hazardTextAtNode(null, 'bandit-hunt').title).toBe('THE LOOSED DOGS');
        expect(hazardTextAtNode('cw-3', 'bandit-hunt').title).toBe('THE LOOSED DOGS');
    });
});
