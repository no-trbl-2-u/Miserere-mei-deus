/**
 * Hermetic E2E: the FREE-line floor report (spec 323, A2).
 *
 * Fixture lane cards pin one flagged and one unflagged line, and one card on
 * the FREE-differs-from-PAID list and several off it. The report is a
 * measurement: nothing here fails on what the live library prints.
 */

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { clearSandboxCards, registerSandboxCards } from '../cards.sandbox';
import type { Card } from '../types';
import type { ProgramCtx } from '../card-program.types';
import type { CardLane } from '../card.lanes';
import { probeFreeLines, reportLanes, renderFreeLinesReport, effectSplit, playFreeLine } from '../card.free-lines';

function card(id: string, free: (c: ProgramCtx) => void, paid: (c: ProgramCtx) => void, extra: Partial<Card['program']> = {}): Card {
    return {
        id, name: id, color: 'any', description: 'A free-line probe fixture.',
        tier: 1, rank: 1, cardType: 'skill', targetType: 'self',
        program: { free: { text: 'TEST.', run: free }, paid: { text: 'TEST.', run: paid }, ...extra },
    };
}

const CARDS: Card[] = [
    // Flagged: unconditional, DEAL 1 is under grey's best, no family keyword.
    card('fl-weak', c => c.deal(1), c => c.deal(8)),
    // Unflagged: a bigger line.
    card('fl-strong', c => c.deal(9), c => c.deal(14)),
    // Does nothing in the empty state (heals at full VITAE).
    card('fl-heal', c => c.heal(5), c => c.heal(9)),
    // On the differs list: GUARD on FREE, DEAL on PAID.
    card('fl-differs', c => c.guard(3), c => c.deal(7)),
    // Off: the same effect at another number.
    card('fl-number', c => c.deal(2), c => c.deal(9)),
    // Off: a SACRIFICE cost on the PAID line only.
    card('fl-cost', c => c.deal(4), c => { c.sacrifice(2); c.deal(9); }),
    // Off: a keyword the FREE line only reads.
    card('fl-read', c => { if (c.q.foeInferno > 0) c.deal(4); else c.deal(3); }, c => c.deal(9)),
    // Off: a different glyph and an EXILE on the PAID line.
    card('fl-glyph', c => c.guard(3), c => c.guard(6), { paid: { text: 'GUARD 6 ◆.', run: c => c.guard(6), exile: true } }),
];

const LANE: CardLane = { id: 'fixture', name: 'Fixture', cardIds: CARDS.map(c => c.id), testDeck: CARDS.map(c => c.id) };

beforeAll(() => registerSandboxCards(CARDS));
afterAll(() => clearSandboxCards());

describe('the FREE-line floor report', () => {
    const report = () => probeFreeLines([LANE]);
    const row = (id: string) => report().rows.find(r => r.cardId === id)!;

    it('lists every card of the lanes it is given', () => {
        expect(report().rows.map(r => r.cardId)).toEqual(CARDS.map(c => c.id));
    });

    it('measures the grey yardstick at the probe fighter', () => {
        const g = report().yardstick;
        expect(g.deal).toBeGreaterThan(0);
        expect(g.guard).toBeGreaterThan(0);
        expect(g.vulnerablePct).toBeGreaterThan(0);
        expect(g.vulnerableTurns).toBe(1);
    });

    it('flags an unconditional line at or under grey, and not a bigger one', () => {
        expect(row('fl-weak').flags).toContain('at-or-under-grey');
        expect(row('fl-strong').flags).toEqual([]);
    });

    it('flags a line that does nothing in the empty state and records the primed outcome', () => {
        const r = row('fl-heal');
        expect(r.flags).toContain('nothing-empty');
        expect(r.empty.text).toBe('nothing');
        expect(r.primed.text).toMatch(/^HEAL \d+/);
    });

    it('does not call a line that reads the fight unconditional', () => {
        expect(row('fl-read').conditional).toBe(true);
        expect(row('fl-read').flags).not.toContain('at-or-under-grey');
    });

    it('lists a card whose FREE line does a different effect from the PAID line', () => {
        const differs = report().differs.map(r => r.cardId);
        expect(differs).toEqual(['fl-differs']);
        expect(effectSplit(row('fl-differs'))).toEqual({ freeOnly: ['GUARD'], paidOnly: ['DEAL'] });
    });

    it('leaves off a different number, a cost, a read keyword and a glyph', () => {
        const differs = report().differs.map(r => r.cardId);
        for (const id of ['fl-number', 'fl-cost', 'fl-read', 'fl-glyph']) expect(differs).not.toContain(id);
    });

    it('is deterministic', () => {
        expect(playFreeLine('fl-strong', 'primed')).toEqual(playFreeLine('fl-strong', 'primed'));
    });

    it('renders one table per family and the differs table', () => {
        const md = renderFreeLinesReport(report());
        expect(md).toContain('## Fixture');
        expect(md).toContain('## FREE line does a different effect from the PAID line');
        expect(md).toContain('AT OR UNDER GREY');
    });
});

describe('the live registry', () => {
    it('probes the four families without throwing and never lists the grey office', () => {
        const lanes = reportLanes();
        expect(lanes.map(l => l.id)).not.toContain('grey');
        const report = probeFreeLines(lanes);
        expect(report.rows.length).toBe(lanes.reduce((n, l) => n + l.cardIds.length, 0));
    });
});
