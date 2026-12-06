// guard-test: pins today's placeholder slots and per-file counts, so it passes on the parent by design
/**
 * Placeholder words stay on one list and only shrink (footgun
 * `rules-slots-are-placeholders`).
 *
 * The four hazard rules slots are placeholders by design until their words are
 * approved. A check that refuses placeholders reads `content-placeholders.ts`;
 * this test keeps that list true, and ratchets the per-file count of the
 * marker over the game's source so a new placeholder cannot slip in.
 */
import * as fs from 'fs';
import * as path from 'path';

import { CONTENT_PLACEHOLDER_SLOTS } from '../presenters/content-placeholders';
import { HAZARD_RULES_BOARD, HAZARD_RULES_CARD } from '../presenters/hazard-rules.copy';
import record from './content-placeholders.counts.json';

const MARKER = '[content]';
const REPO = path.resolve(__dirname, '../../..');
const SKIP_DIRS = new Set(['node_modules', '__tests__', 'fixtures', 'e2e', 'test-utils', '.expo', 'dist', 'coverage']);
const SOURCE_EXT = /\.(ts|tsx|js|jsx|mjs)$/;
const TEST_FILE = /\.(test|spec)\.[a-z]+$|\.fixture\.[a-z]+$/;

function walk(dir: string, out: string[]): void {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.isDirectory()) {
            if (!SKIP_DIRS.has(entry.name) && !entry.name.startsWith('.')) walk(path.join(dir, entry.name), out);
        } else if (SOURCE_EXT.test(entry.name) && !TEST_FILE.test(entry.name)) {
            out.push(path.join(dir, entry.name));
        }
    }
}

function count(text: string): number {
    return text.split(MARKER).length - 1;
}

function currentCounts(): Record<string, number> {
    const files: string[] = [];
    walk(path.join(REPO, 'axiomancer-mobile'), files);
    walk(path.join(REPO, 'axiomancer-mechanics/src'), files);
    const counts: Record<string, number> = {};
    for (const file of files.sort()) {
        const n = count(fs.readFileSync(file, 'utf8'));
        if (n > 0) counts[path.relative(REPO, file).split(path.sep).join('/')] = n;
    }
    return counts;
}

function expectNone(items: string[], howToFix: string): void {
    if (items.length > 0) throw new Error(`${howToFix}\n  ${items.join('\n  ')}`);
}

const HAZARD_FILE = 'axiomancer-mobile/state/presenters/hazard-rules.copy.ts';
const exportedSlots = [...HAZARD_RULES_CARD, HAZARD_RULES_BOARD];

describe('content placeholder allow-list', () => {
    it('every listed slot is still a placeholder in its file', () => {
        const landed: string[] = [];
        for (const slot of CONTENT_PLACEHOLDER_SLOTS) {
            const source = fs.readFileSync(path.join(REPO, slot.file), 'utf8');
            const at = source.indexOf(`'${slot.id}'`);
            const tail = at < 0 ? '' : source.slice(at, source.indexOf('}', at));
            if (!tail.includes(MARKER)) {
                landed.push(`${slot.id} in ${slot.file}`);
            }
        }
        expectNone(landed, `These slots are no longer ${MARKER}: the words landed, so drop them from CONTENT_PLACEHOLDER_SLOTS in content-placeholders.ts.`);
    });

    it('hazard-rules.copy.ts holds no placeholder slot that is not listed', () => {
        const listed = new Set(CONTENT_PLACEHOLDER_SLOTS.filter((s) => s.file === HAZARD_FILE).map((s) => s.id));
        const unlisted = exportedSlots.filter((s) => s.text.includes(MARKER) && !listed.has(s.id)).map((s) => s.id);
        expectNone(unlisted, 'Add these to CONTENT_PLACEHOLDER_SLOTS, or write their words.');
        const source = fs.readFileSync(path.join(REPO, HAZARD_FILE), 'utf8');
        expect([HAZARD_FILE, count(source)]).toEqual([HAZARD_FILE, listed.size]);
    });
});

describe('content placeholder ratchet', () => {
    const actual = currentCounts();
    const recorded = record as Record<string, number>;

    it('no file gains a placeholder or goes over its recorded count', () => {
        const rose = Object.keys(actual)
            .filter((f) => (recorded[f] ?? 0) < actual[f])
            .map((f) => `${f}: ${recorded[f] ?? 0} -> ${actual[f]}`);
        expectNone(rose, `A ${MARKER} was added to game source. Write the words, or (for a deliberate slot) list it in content-placeholders.ts and raise the record in content-placeholders.counts.json.`);
    });

    it('the record is exact: a falling count lowers it too', () => {
        const fell = Object.keys(recorded)
            .filter((f) => (actual[f] ?? 0) < recorded[f])
            .map((f) => `${f}: ${recorded[f]} -> ${actual[f] ?? 0}`);
        expectNone(fell, `A ${MARKER} count fell. Lower content-placeholders.counts.json to match (set the number, or delete the file's entry at 0), so it only ratchets down.`);
    });
});
