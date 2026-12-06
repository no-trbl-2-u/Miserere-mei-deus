/**
 * A map-event resolve that changes persisted state saves at its outcome
 * (footgun `resolve-after-move-unsaved`).
 *
 * The move saves before the node's event resolves, so anything the resolve
 * changes (a quest step given, a reach ticked) lives only in memory until a
 * save. `resolveCurrentMapEventInner` branches on the event's kind: the
 * hazard, rest, cache, labyrinth and travel branches open a host screen that
 * saves at its own outcome; every other branch, and the fall-through tail,
 * must call `saveIfQuestsMoved` itself. A new `kind` branch that does neither
 * fails here, naming the kind.
 *
 * Reads the committed source, like the other source guards.
 */

// guard-test: pins the existing save-at-resolve-outcome behaviour of actions.ts (a source guard that already holds), so a new kind branch cannot skip the save

import { describe, expect, it } from '@jest/globals';
import { readFileSync } from 'fs';
import * as path from 'path';

const SOURCE = readFileSync(path.resolve(__dirname, '..', 'actions.ts'), 'utf8');

/** Branches whose host screen saves at its outcome. */
const HOST_SAVES = ['hazard', 'rest', 'loot-cache', 'labyrinth', 'travel'];

function innerBody(): string {
    const start = SOURCE.indexOf('function resolveCurrentMapEventInner(');
    expect(start).toBeGreaterThan(-1);
    const end = SOURCE.indexOf('\nfunction clearEventSlice(', start);
    expect(end).toBeGreaterThan(start);
    return SOURCE.slice(start, end);
}

/** Split the body at each `if (result.event.kind === '<kind>') {` branch. */
function branches(body: string): { kind: string; text: string }[] {
    const re = /if \(result\.event\.kind === '([\w-]+)'\) \{/g;
    const marks = [...body.matchAll(re)].map((m) => ({ kind: m[1], at: m.index ?? 0 }));
    const out = marks.map((m, i) => ({
        kind: m.kind,
        text: body.slice(m.at, i + 1 < marks.length ? marks[i + 1].at : body.length),
    }));
    out.push({ kind: '(tail)', text: body.slice(marks.length ? marks[marks.length - 1].at : 0) });
    return out;
}

describe('resolveCurrentMapEventInner saves what its resolve changed', () => {
    const parts = branches(innerBody());

    it('finds the known branches', () => {
        const kinds = parts.map((p) => p.kind);
        for (const k of [...HOST_SAVES, 'quest']) expect(kinds).toContain(k);
    });

    it('every branch outside the host-saving set calls saveIfQuestsMoved', () => {
        const missing = parts
            .filter((p) => p.kind !== '(tail)' && !HOST_SAVES.includes(p.kind))
            .filter((p) => !p.text.split('\n}\n')[0].includes('saveIfQuestsMoved('))
            .map((p) => p.kind);
        expect(missing).toEqual([]);
    });

    it('the fall-through after the last branch saves', () => {
        const last = parts[parts.length - 1].text;
        const tail = last.slice(last.indexOf('\n        }\n') + 1);
        expect(tail).toContain('saveIfQuestsMoved(');
    });

    it('the host-saving branches open a host that saves at its outcome', () => {
        for (const k of HOST_SAVES) {
            const p = parts.find((x) => x.kind === k);
            expect(p?.text).toMatch(/(begin\w+|open\w+|enter\w+)Action\(/);
        }
    });
});
