/**
 * Hermetic E2E: choosing the cards a PAID line DISCARDs.
 *
 *   - The engine says a choice is wanted (`programDiscardOptions`) and a play
 *     carries it (`playCombatCard`'s `discardUids`).
 *   - A choice the line cannot take is refused and spends nothing.
 *   - A play that names no card is picked for at random, and says so.
 *   - "At random" and "your hand" never ask.
 *   - A Barnacle can go, for no VITAE; the Grey Curse cannot.
 *   - The bots choose, with no randomness, and their fights end.
 */

import { describe, expect, it } from 'vitest';

import { Player } from '../../Character/characters.mock';
import { ENEMY_REGISTRY, Sandbag_01 } from '../../Enemy/enemy.library';
import { enemyPhaseKeywords } from '../../Enemy/enemy-keywords';
import { cardLibrary, getCardById } from '../../Cards/cards.library';
import { BARNACLE_ID } from '../../Cards/library/enemy-curses.cards';
import { deepClone } from '../../Utils';
import { setSeed } from '../../Utils/rng';
import {
    botDiscards, initializeCombatEncounter, payOffBarnacle, playCombatCard, programDiscardOptions, programLineBlock,
    programLineDiscardShortfall, resolveThreatPhase, rollEncounterDice, startTurn,
} from '../combat.engine';
import { initProgramLedger, isCurseCard } from '../combat.card-program';
import { playSimPhase } from '../combat.encounter.sim';
import type { CombatEncounterState, CombatManaDie } from '../combat.encounter.types';

const named = (name: string): string => cardLibrary.find(c => c.name === name)!.id;
const BASH = named('Shield Bash');
const SWING = named('Cracking Swing');
const SHED = named('Shed the Shell');
const BARBS = named('Loose the Barbs');
const HUNKER = named('Hunker Down');
const WILD = { id: 'w', color: 'wild' as const, state: 'available' as const, temporary: false, face: 'mana' as const };
const BODY = { ...WILD, id: 'b', color: 'body' as const };
const GREY_CURSE = named('Grey Curse');

function fight(hand: string[], dice: CombatManaDie[] = [{ ...WILD }]): CombatEncounterState {
    const enemy = { ...deepClone(Sandbag_01), health: 500, maxHealth: 500 };
    const s = rollEncounterDice(initializeCombatEncounter(deepClone(Player), enemy, [...hand, ...Array(10).fill(HUNKER)], 7)).state;
    return {
        ...s, program: s.program ?? initProgramLedger(),
        hand: hand.map((cardId, i) => ({ uid: `t${i}`, cardId })),
        player: { ...s.player, health: 100, maxHealth: 200, knownCards: [...hand] }, dice, reserve: [], guard: 0,
    };
}

const paid = (s: CombatEncounterState, picks?: string[], die = 'w') =>
    playCombatCard(s, { uid: 't0' }, true, die, undefined, undefined, undefined, picks);
const uids = (s: CombatEncounterState) => s.hand.map(h => h.uid);
const thrown = (r: ReturnType<typeof paid>) => r.events.find(e => e.kind === 'cards-discarded');

describe('a chosen DISCARD', () => {
    it('asks for the count and the cards that may go, the played card left out', () => {
        expect(programDiscardOptions(fight([BASH, HUNKER, BARBS]), 't0', true)).toEqual({ count: 1, uids: ['t1', 't2'] });
    });

    it.each(['t1', 't2', 't3'])('discards %s and no other, and the line resolves', pick => {
        const s = fight([BASH, HUNKER, HUNKER, HUNKER]);
        const r = paid(s, [pick]);
        expect(uids(r.state)).toEqual(['t1', 't2', 't3'].filter(u => u !== pick));
        expect(r.state.guard).toBeGreaterThan(0);
        expect(thrown(r)).toEqual({ kind: 'cards-discarded', cardIds: [HUNKER] });
    });

    it('fires the chosen card\'s "if discarded" line', () => {
        const s = fight([BASH, HUNKER, BARBS]);
        expect(paid(s, ['t2']).state.program!.spikes.thorns).toBeGreaterThan(0);
        expect(paid(s, ['t1']).state.program!.spikes.thorns).toBe(0);
    });

    it.each([
        ['no card', []], ['too many', ['t1', 't2']], ['the played card', ['t0']], ['a card not in hand', ['zz']], ['the Grey Curse', ['t3']],
    ])('refuses %s and spends nothing', (_name, picks) => {
        const s = fight([BASH, HUNKER, HUNKER, GREY_CURSE]);
        const r = paid(s, picks);
        expect(r.events).toHaveLength(1);
        expect(r.events[0]!.kind).toBe('effect-fizzled');
        expect({ ...r.state, log: s.log }).toEqual(s);
    });

    it('with no other card in hand it asks nothing and is refused as short', () => {
        const s = fight([BASH]);
        expect(programDiscardOptions(s, 't0', true)).toBeNull();
        expect(programLineDiscardShortfall(s, 't0', true)).toEqual({ discard: 1, held: 0 });
        expect(paid(s).events[0]!.kind).toBe('effect-fizzled');
    });

    it('a play that names no card has one picked at random, by the seed, and the event says so', () => {
        const s = fight([BASH, HUNKER, HUNKER, HUNKER]);
        const play = () => { setSeed(11); return paid(s); };
        expect(thrown(play())).toEqual({ kind: 'cards-discarded', cardIds: [HUNKER], random: true });
        expect(play().state.hand).toEqual(play().state.hand);
        const kept = new Set(Array.from({ length: 30 }, (_, seed) => { setSeed(seed); return uids(paid(s).state).join(); }));
        expect(kept.size).toBe(3);
    });
});

describe('the lines that never ask', () => {
    it('only the two DISCARD 2 cards say "at random", and only they and the whole hand ask for nothing', () => {
        const lines = cardLibrary.flatMap(c => (/^DISCARD/.test(c.program?.paid?.text ?? '') ? [[c.name, c.program!.paid!.text, c.id] as const] : []));
        const asks = (id: string) => programDiscardOptions(fight([id, HUNKER, HUNKER, HUNKER]), 't0', true);
        expect(lines).not.toHaveLength(0);
        for (const [name, text, id] of lines) {
            const silent = /^DISCARD (\d+ at random|your hand)/.test(text);
            expect(asks(id), name).toEqual(silent ? null : { count: 1, uids: ['t1', 't2', 't3'] });
        }
        expect(lines.filter(l => /at random/.test(l[1])).map(l => l[0]).filter(n => !n.endsWith('+')).sort())
            .toEqual(['Briar Surge', 'Cracking Swing']);
    });

    it.each([['an "at random" line', SWING], ['the whole hand', SHED], ['a line with no DISCARD', HUNKER], ['a plain card', 'grey-strike']])(
        'refuses a choice given to %s', (_name, id) => {
            const s = fight([id, HUNKER, HUNKER]);
            const r = paid(s, ['t1']);
            expect(r.events.map(e => e.kind)).toEqual(['effect-fizzled']);
            expect(r.state.dice).toEqual(s.dice);
            expect(r.state.hand).toEqual(s.hand);
        });

    it('refuses an empty choice given to a plain card: no choice is `undefined`, not an empty list', () => {
        const s = fight(['grey-strike', HUNKER]);
        expect(paid(s, []).events.map(e => e.kind)).toEqual(['effect-fizzled']);
        expect(paid(s).events.map(e => e.kind)).not.toContain('effect-fizzled');
    });

    it('the whole hand goes without being called random', () => {
        expect(thrown(paid(fight([SHED, HUNKER, HUNKER])))).toEqual({ kind: 'cards-discarded', cardIds: [HUNKER, HUNKER] });
    });
});

describe('a Barnacle', () => {
    it('can be chosen: no VITAE is paid, and it is in the discard, not EXILE', () => {
        const s = fight([BASH, HUNKER, BARNACLE_ID]);
        const r = paid(s, ['t2']);
        expect(r.state.player.health).toBe(s.player.health);
        expect(r.state.discard).toContain(BARNACLE_ID);
        expect(r.state.program!.exiled).toEqual([]);
        expect(uids(r.state)).toEqual(['t1']);
    });

    it('can be the only card that goes, and goes at random and with the whole hand; the Grey Curse stays', () => {
        expect(programDiscardOptions(fight([BASH, BARNACLE_ID, GREY_CURSE]), 't0', true)).toEqual({ count: 1, uids: ['t1'] });
        expect(programLineBlock(fight([BASH, GREY_CURSE]), 't0', true)).not.toBeNull();
        for (const id of [SWING, SHED]) {
            const r = paid(fight([id, BARNACLE_ID, HUNKER, GREY_CURSE]));
            expect(uids(r.state)).toEqual(['t3']);
            expect(r.state.discard).toContain(BARNACLE_ID);
        }
    });

    it('thrown to the discard it can be drawn again', () => {
        let s = paid(fight([BASH, BARNACLE_ID]), ['t1']).state;
        s = { ...s, hand: [], drawPile: [] };
        s = startTurn(resolveThreatPhase(s).state).state;
        expect([...s.hand.map(h => h.cardId), ...s.drawPile, ...s.discard]).toContain(BARNACLE_ID);
        expect(s.discard).not.toContain(BARNACLE_ID);
    });

    it('paid off or knocked off by a body die it is in EXILE, with or without a ledger open', () => {
        for (const ledger of [initProgramLedger(), undefined]) {
            const s = { ...fight([HUNKER, BARNACLE_ID, 'grey-strike'], [{ ...BODY }]), program: ledger };
            const off = [payOffBarnacle(s, 't1'), playCombatCard(s, { uid: 't2' }, true, 'b')];
            for (const r of off) {
                expect(r.state.hand.some(h => h.cardId === BARNACLE_ID)).toBe(false);
                expect(r.state.program?.exiled).toContain(BARNACLE_ID);
                expect(r.state.discard).not.toContain(BARNACLE_ID);
                expect(r.events).toContainEqual({ kind: 'card-exiled', cardId: BARNACLE_ID });
            }
        }
    });
});

describe('the bots', () => {
    it('throw the card worth least to keep: a Barnacle before a card that does something', () => {
        expect(botDiscards(fight([BASH, HUNKER, BARNACLE_ID]), 't0', true)).toEqual(['t2']);
        expect(botDiscards(fight([BASH, HUNKER, BARBS]), 't0', true)).toHaveLength(1);
        expect(botDiscards(fight([SWING, HUNKER, HUNKER]), 't0', true)).toBeUndefined();
        expect(botDiscards(fight([BASH]), 't0', true)).toBeUndefined();
    });

    it('never have a chosen DISCARD picked for them, and every fight against a Barnacle foe ends', () => {
        const discarders = cardLibrary.filter(c => /^DISCARD 1\b/.test(c.program?.paid?.text ?? '')).map(c => c.id);
        const deck = [...discarders.slice(0, 6), BARBS, HUNKER, HUNKER, HUNKER, HUNKER, BASH];
        const foes = Object.values(ENEMY_REGISTRY).filter(e => enemyPhaseKeywords(e).includes('barnacle')).slice(0, 4);
        let chosen = 0;
        for (const [i, foe] of foes.entries()) {
            const player = { ...deepClone(Player), knownCards: [...new Set(deck)] };
            let s = rollEncounterDice(initializeCombatEncounter(player, deepClone(foe), deck, 20 + i)).state;
            let phases = 0;
            for (; phases < 80 && !s.finalOutcome; phases++) {
                s = playSimPhase(s, 'greedy', () => 0.5).state;
                if (!s.finalOutcome) s = resolveThreatPhase(s).state;
            }
            expect(s.finalOutcome, foe.name).toBeTruthy();
            for (const e of s.log) if (e.kind === 'cards-discarded') { expect(e.random).toBeUndefined(); chosen++; }
        }
        expect(chosen).toBeGreaterThan(0);
    });
});

it('the Grey Curse here is a real Curse', () => {
    expect(getCardById(GREY_CURSE)).toBeDefined();
    expect(isCurseCard(GREY_CURSE)).toBe(true);
});
