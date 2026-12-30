/**
 * CONTINUE RESTING's seven nights (348.4, A15): each comes at its chance with
 * its heal, loss, fight or flask; the other two answers never heal and leave
 * `dying` as it was. And a fight's prize that asks the player is asked after
 * the win.
 */

import { describe, expect, it } from 'vitest';

import '../../MapEvents/content';
import { createNewGameState } from '../../../Game/game.reducer';
import type { GameState } from '../../../Game/types';
import { upgradableCardIds } from '../../../Cards/card-upgrades';
import { buildCombatDeck } from '../../../Combat/combat.deck';
import {
    answerRestVisit, closeRestVisit, pickInRestVisit, rollNight, settleVisitFight,
    type OpenVisit, type VisitAnswerId, type VisitResult, type Visitor,
} from '..';
import { visitRng } from '../restvisit.roll';

function visitor(restResults: readonly VisitResult[] = [], attack: readonly VisitResult[] = []): Visitor {
    const outcome = (id: string, results: readonly VisitResult[]) => ({ id, line: id, results });
    return {
        id: 'test-caller', name: 'Caller', kind: 'camp', nodeId: 'bw-w4',
        nights: [{
            arriving: 'Someone.',
            answers: { rest: outcome('rest', restResults), attack: outcome('attack', attack), greet: outcome('greet', []) },
        }],
    };
}

const visit = (seed: number): OpenVisit => ({
    visitorId: 'test-caller', nodeId: 'bw-w4', night: 0, seed, healAmount: 20, price: 0,
});

function sleeping(seed: number): GameState {
    const base = createNewGameState();
    return {
        ...base,
        dying: true,
        player: { ...base.player, maxHealth: 100, health: 50, knownCards: Array<string>(12).fill('grey-strike') },
        visitors: { met: ['test-caller'], nights: 1, villageNights: {}, boots: [], open: visit(seed) },
    };
}

/** What one night did, as a label. */
function nightOf(seed: number): string {
    const after = answerRestVisit(sleeping(seed), [visitor()], 'rest');
    const kinds = after.visitors!.open!.answered!.chips.map(c => c.kind);
    if (kinds.includes('fight')) return `fight:${after.player.health}`;
    return `${after.player.health}:${kinds.includes('flask') ? 'flask' : '-'}:${after.dying ? 'dying' : 'mended'}`;
}

describe('the seven nights', () => {
    it('come at their chances, each with its heal, loss, fight or flask', () => {
        const runs = 20000;
        const seen: Record<string, number> = {};
        for (let seed = 1; seed <= runs; seed++) {
            const label = nightOf(seed);
            seen[label] = (seen[label] ?? 0) + 1;
        }
        const expected: Record<string, number> = {
            'fight:30': 0.1,
            '40:-:dying': 0.15,
            '50:-:dying': 0.15,
            '60:-:mended': 0.2,
            '60:flask:mended': 0.1,
            '70:-:mended': 0.2,
            '70:flask:mended': 0.1,
        };
        expect(Object.keys(seen).sort()).toEqual(Object.keys(expected).sort());
        for (const [label, chance] of Object.entries(expected)) {
            expect(Math.abs(seen[label]! / runs - chance)).toBeLessThan(0.01);
        }
    });

    it('gives a camp visitor their own result half the time', () => {
        let own = 0;
        for (let seed = 1; seed <= 4000; seed++) {
            if (rollNight(visit(seed), visitor(), visitRng(seed)).own) own++;
        }
        expect(Math.abs(own / 4000 - 0.5)).toBeLessThan(0.03);
    });

    it('never comes at you on a night that leaves the boots by your feet', () => {
        const stake: Visitor = { ...visitor([{ kind: 'boots', how: 'given' }]), kind: 'village', nodeId: 'bw-t4', bootsId: 'x' };
        for (let seed = 1; seed <= 2000; seed++) {
            const night = rollNight(visit(seed), stake, visitRng(seed));
            expect(night.results.some(r => r.kind === 'fight')).toBe(false);
            expect(night.own).toBe(true);
        }
    });

    it('a loss never takes the last point of VITAE', () => {
        for (let seed = 1; seed <= 500; seed++) {
            const start = sleeping(seed);
            const after = answerRestVisit({ ...start, player: { ...start.player, health: 3 } }, [visitor()], 'rest');
            expect(after.player.health).toBeGreaterThanOrEqual(1);
        }
    });

    it.each<VisitAnswerId>(['attack', 'greet'])('%s never heals and leaves dying', (answer) => {
        for (let seed = 1; seed <= 200; seed++) {
            const after = answerRestVisit(sleeping(seed), [visitor()], answer);
            expect(after.player.health).toBe(50);
            expect(after.dying).toBe(true);
        }
    });
});

describe('a prize that asks', () => {
    it('is asked after the win and paid by the pick', () => {
        const roster = [visitor([], [{ kind: 'fight', prize: { kind: 'upgrade', choose: 'pick' } }])];
        const night = closeRestVisit(answerRestVisit(sleeping(3), roster, 'attack'), roster);

        const won = settleVisitFight(night, undefined, roster);

        expect(won.visitors!.fight).toBeUndefined();
        const ask = won.visitors!.open!.answered!.ask!;
        expect(ask.kind).toBe('upgrade');
        const cardId = upgradableCardIds(buildCombatDeck(won.player))[0]!;
        const done = closeRestVisit(pickInRestVisit(won, roster, { cardId }), roster);
        expect(done.visitors!.open).toBeUndefined();
        expect(buildCombatDeck(done.player)).toContain(`${cardId}+`);
    });
});
