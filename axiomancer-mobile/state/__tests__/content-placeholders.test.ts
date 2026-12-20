// guard-test: pins today's placeholder slots, so it passes on the parent by design
/**
 * Placeholder words stay on one list and only shrink (footgun
 * `rules-slots-are-placeholders`).
 *
 * A check that refuses placeholders reads `content-placeholders.ts`; this test
 * keeps that list true. The per-file count ratchet this file once held is
 * retired: `scripts/no-content-placeholders.test.mjs` now fails on any mark in
 * shipping source outside the file that defines it.
 */
import * as fs from 'fs';
import * as path from 'path';

import { CONTENT_PLACEHOLDER_SLOTS } from '../presenters/content-placeholders';
import { HAZARD_RULES_BOARD, HAZARD_RULES_CARD } from '../presenters/hazard-rules.copy';

const MARKER = '[content]';
const REPO = path.resolve(__dirname, '../../..');

function count(text: string): number {
    return text.split(MARKER).length - 1;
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
