/**
 * The camp and common visitors of Chapter 1 against the spec's tables: who they
 * are, what each answer does, and that only the common ones give equipment.
 */

import { describe, expect, it } from 'vitest';

import { createNewGameState } from '../../../Game/game.reducer';
import { answerRestVisit, pickInRestVisit, rollRestVisit, visitorsFor, type VisitResult, type Visitor, type VisitHost, type VisitorState } from '..';

/** The camp and common visitors; the two village ones are `restvisit-villages`' subject. */
const ROSTER = visitorsFor('breakwater').filter(v => v.kind !== 'village');

/** A result as one short word, with its second after a slash. */
function word(r: VisitResult): string {
    const parts: (string | number | undefined)[] = [r.kind];
    if (r.kind === 'shillings') parts.push(r.amount);
    if (r.kind === 'next-fight') parts.push(r.effect, r.amount, r.turns);
    if (r.kind === 'curse-die' || r.kind === 'hone-die') parts.push(r.die);
    if (r.kind === 'remove-card' || r.kind === 'flask') parts.push(r.count);
    if (r.kind === 'upgrade') parts.push(r.choose);
    if (r.kind === 'lose-vitae') parts.push(r.percent);
    if (r.kind === 'free-card' && r.upgraded) parts.push('upgraded');
    if (r.kind === 'equipment') parts.push(r.slot);
    if (r.kind === 'flask' || r.kind === 'equipment') parts.push(r.price === undefined ? undefined : `@${r.price}`);
    if (r.kind === 'fight' && r.prize) parts.push(`prize(${word(r.prize)})`, r.prizeChance);
    const own = parts.filter(p => p !== undefined).join(' ');
    return r.second ? `${own} / ${word(r.second)}` : own;
}

function table(v: Visitor): string[] {
    const { answers } = v.nights[0]!;
    return (['rest', 'attack', 'greet'] as const).map(id => {
        const answer = answers[id];
        const outcomes = 'results' in answer ? [answer] : answer;
        return outcomes.map(o => o.results.map(word).join(', ')).join(' | ');
    });
}

describe('Chapter 1 night visitors', () => {
    it('has the three camp visitors at their rests and the three common ones', () => {
        expect(ROSTER.map(v => [v.id, v.kind, v.kind === 'common' ? null : v.nodeId])).toEqual([
            ['offering-bearer', 'camp', 'bw-w4'],
            ['swimmer', 'camp', 'bw-h5'],
            ['door-taker', 'camp', 'bw-l3'],
            ['salvage-pedlar', 'common', null],
            ['lodger', 'common', null],
            ['wreckers-lookout', 'common', null],
        ]);
    });

    it('does what the tables say', () => {
        expect(Object.fromEntries(ROSTER.map(v => [v.id, table(v)]))).toEqual({
            'offering-bearer': [
                'lose-card / shillings -10 | ',
                'shillings 25, next-fight vulnerable 25 2 | fight prize(upgrade pick / shillings 10)',
                'remove-card 2 / shillings 10 | lose-card / shillings -10, upgrade pick / shillings 10',
            ],
            swimmer: [
                'shillings -20, curse-die heart / curse-die body | ',
                'lose-upgrade / curse-die body | fight prize(shillings 25)',
                'free-card upgraded | shillings 25, curse-die body / curse-die heart',
            ],
            'door-taker': [
                'next-fight brittle 3 | ',
                'upgrade pick / shillings 10 | lose-vitae 10, remove-card 1 / shillings -5',
                'next-fight thorns 5, hone-die / shillings 5 | shillings -8, upgrade random / next-fight thorns 2',
            ],
            'salvage-pedlar': [
                ' | shillings -4',
                'shillings 2 | flask 1',
                'equipment @40 / shillings 2 | flask 1 @3',
            ],
            lodger: [
                ' | shillings 3',
                'shillings -3 | fight',
                'flask 1 | next-fight thorns 1',
            ],
            'wreckers-lookout': [
                ' | next-fight brittle 1',
                'shillings 4 | fight prize(equipment / shillings 4) 0.1',
                'shillings 4 | equipment armor @40 / shillings 4',
            ],
        });
    });

    it('gives every answer more than one result', () => {
        for (const v of ROSTER) {
            for (const answer of Object.values(v.nights[0]!.answers)) {
                const outcomes = 'results' in answer ? [answer] : answer;
                expect(new Set(outcomes.map(o => o.results.map(word).join())).size).toBe(2);
            }
        }
    });

    it('lets only the common visitors give equipment', () => {
        const givers = ROSTER.filter(v => table(v).some(row => row.includes('equipment')));
        expect(givers.every(v => v.kind === 'common')).toBe(true);
    });

    it('has an arriving line and a line for every outcome, each within the rest cap', () => {
        const lines = ROSTER.flatMap(v => {
            const { arriving, answers } = v.nights[0]!;
            return [arriving, ...Object.values(answers).flatMap(a => ('results' in a ? [a] : a)).flatMap(o =>
                [o.line, ...o.results.flatMap(r => (r.second?.line ? [r.second.line] : []))])];
        });
        for (const line of lines) {
            expect(line.split(' ').length).toBeLessThanOrEqual(45);
            expect(line).not.toMatch(/["!;]/);
        }
    });

    it('runs every answer of every visitor to its end', () => {
        const base = createNewGameState();
        const stuck: string[] = [];
        for (const v of ROSTER) {
            for (const answer of ['rest', 'attack', 'greet'] as const) {
                for (let seed = 0; seed < 40; seed++) {
                    const nodeId = v.kind === 'common' ? 'bw-t4' : v.nodeId;
                    const open = { visitorId: v.id, nodeId, night: 0, seed, healAmount: 5, price: 0 };
                    const visitors: VisitorState = { met: [], nights: 1, villageNights: {}, boots: [], open };
                    let state = answerRestVisit({ ...base, visitors }, ROSTER, answer);
                    for (let i = 0; i < 6; i++) {
                        const ask = state.visitors?.open?.answered?.ask;
                        if (!ask) break;
                        const pick = ask.cardIds ? { cardId: ask.cardIds[0] } : ask.dice ? { die: ask.dice[0] } : { skip: true };
                        state = pickInRestVisit(state, ROSTER, pick);
                    }
                    const waiting = state.visitors?.open?.answered?.waiting;
                    if (waiting === undefined || waiting.length > 0) stuck.push(`${v.id} ${answer} ${seed}`);
                }
            }
        }
        expect(stuck).toEqual([]);
    });

    it('draws a common visitor in a village whose own visitor is not written', () => {
        const came = new Set<string>();
        for (let i = 0; i < 400; i++) {
            const host = { runId: `run-${i}`, player: {}, flags: {} } as unknown as VisitHost;
            const night = { nodeId: 'bw-t4', place: 'village' as const, roster: ROSTER, healAmount: 1, price: 6 };
            const { visit } = rollRestVisit(host, night);
            if (visit) came.add(visit.visitorId);
        }
        expect([...came].sort()).toEqual(['lodger', 'salvage-pedlar', 'wreckers-lookout']);
    });
});
