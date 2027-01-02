// guard-test: pins what the engine already does under each glossary definition, so a rule change that makes a word false (or an untrue one true) is seen.
/**
 * Hermetic E2E: the glossary's definitions, checked against the engine.
 * A test named "UNTRUE:" pins what the engine does where a definition is not so.
 */

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { Player } from '../../Character/characters.mock';
import type { Character } from '../../Character/types';
import type { Enemy, EnemyMove } from '../../Enemy/types';
import { ENEMY_REGISTRY, FloatEye } from '../../Enemy/enemy.library';
import { PHASES_AUTHORED_LEVEL } from '../../Enemy/enemy-phases';
import { clearSandboxCards, registerSandboxCards } from '../../Cards/cards.sandbox';
import { cardLibrary } from '../../Cards/cards.library';
import { equipmentLibrary } from '../../Items/equipment.library';
import { BARNACLE_ID } from '../../Cards/library/enemy-curses.cards';
import type { Card } from '../../Cards/types';
import type { ProgramCtx } from '../../Cards/card-program.types';
import { concreteDefaultRail, temperDieGear } from '../../Character/dieGear.reducer';
import { beginBlacksmith, createBlacksmithSession, temperBlacksmith } from '../../World/Blacksmith/blacksmith.engine';
import { deepClone } from '../../Utils';
import {
    discardCombatCard, endTurn, initializeCombatEncounter, payOffBarnacle, playCombatCard, resolveThreatPhase, rollEncounterDice, startTurn,
} from '../combat.engine';
import { getThreatSequence } from '../combat.threat';
import type { CombatEncounterState, CombatEvent, CombatManaDie } from '../combat.encounter.types';

const rng = (): number => 0.5;
const WILD: CombatManaDie = { id: 'w', color: 'wild', state: 'available', temporary: false, face: 'mana' };
const BODY: CombatManaDie = { ...WILD, id: 'b', color: 'body' };

function program(id: string, run: (c: ProgramCtx) => void): Card {
    return {
        id, name: id, color: 'any', description: 'x', tier: 1, rank: 1, cardType: 'skill', targetType: 'self',
        program: { free: { text: 'TEST.', run }, paid: { text: 'TEST.', run } },
    };
}
const named = (name: string): string => cardLibrary.find(c => c.name === name)!.id;

const CARDS: Card[] = [
    program('df-nothing', () => {}),
    program('df-inferno-3', c => { c.inferno(3); }),
    program('df-self-inferno-3', c => { c.inferno(3, 'self'); }),
    program('df-blizzard-3', c => { c.blizzard(3); }),
    program('df-blizzard-40', c => { c.blizzard(40); }),
    program('df-storm-2', c => { c.storm(2); }),
    program('df-mercy-3', c => { c.mercy(3, { exact: true }); }),
    program('df-leech-2', c => { c.leech(2); }),
    program('df-leech-3', c => { c.leech(3); }),
    program('df-heal-7', c => { c.heal(7, { exact: true }); }),
    program('df-thorns-3', c => { c.thorns(3, { exact: true }); }),
    program('df-guard-6', c => { c.guard(6, { exact: true }); }),
    program('df-vuln-75', c => { c.vulnerable(75, 2); }),
    program('df-deal-8', c => { c.deal(8, { exact: true }); }),
    program('df-status', c => { c.inferno(3); c.thorns(3, { exact: true }); c.guard(6, { exact: true }); }),
    program('df-play-curse', c => { c.playCurseFromHandWaived(); }),
    { id: 'df-plain-exile', name: 'Plain Exile', color: 'any', description: 'x', tier: 1, rank: 1, cardType: 'skill', targetType: 'self', paidExile: true, specialMechanics: [{ kind: 'guard', amount: 5 }] },
    { id: 'df-plain-guard', name: 'Plain Guard', color: 'any', description: 'x', tier: 1, rank: 1, cardType: 'skill', targetType: 'self', specialMechanics: [{ kind: 'guard', amount: 5 }] },
];

beforeAll(() => registerSandboxCards(CARDS));
afterAll(() => clearSandboxCards());

const WAIT: EnemyMove = { name: 'Wait', kind: 'unknown', text: 'It waits.' };
const HIT = (damage: number, hits?: number): EnemyMove =>
    ({ name: 'Hit', kind: 'attack', text: 'x', damage, ...(hits ? { hits } : {}) });
const word = (extra: Partial<EnemyMove>): EnemyMove => ({ name: 'Word', kind: 'status', text: 'x', ...extra });

/** A normal phases foe at its authored level that plays `moves` in order, then waits. */
function foe(moves: EnemyMove[]): Enemy {
    return {
        ...deepClone(FloatEye),
        id: 'enemy-definitions-fixture', difficulty: 'normal', level: PHASES_AUTHORED_LEVEL.normal,
        health: 1000, maxHealth: 2000, effects: [], keywords: undefined, stages: undefined,
        phases: [{ moves: [...moves, ...Array.from({ length: 6 }, () => WAIT)] }],
    };
}

function makePlayer(): Character {
    const p = deepClone(Player);
    p.baseStats = { heart: 5, body: 5, mind: 5 };
    p.health = 500; p.maxHealth = 500; p.effects = [];
    p.knownCards = ['grey-strike', 'grey-ward', 'grey-word', 'df-plain-guard', 'df-plain-exile'];
    return p;
}

function open(moves: EnemyMove[]): CombatEncounterState {
    const s = initializeCombatEncounter(makePlayer(), foe(moves), ['df-nothing', 'grey-strike'], 7);
    return rollEncounterDice(s, rng).state;
}

function hold(s: CombatEncounterState, hand: string[], dice: CombatManaDie[] = [{ ...WILD }]): CombatEncounterState {
    return { ...s, hand: hand.map((cardId, i) => ({ uid: `h${i}`, cardId })), dice };
}

/** Plays `cardId` alone from a fresh hand, FREE or with `die`. */
function cast(s: CombatEncounterState, cardId: string, die: CombatManaDie | null = WILD) {
    const staged = hold(s, [cardId], die ? [{ ...die }] : [{ ...WILD }]);
    return playCombatCard(staged, { uid: 'h0' }, die !== null, die?.id, rng);
}

/** The foe's turn, then your next turn starts. */
function round(s: CombatEncounterState): { state: CombatEncounterState; foeEvents: CombatEvent[]; startEvents: CombatEvent[] } {
    const f = resolveThreatPhase(s, rng);
    const y = startTurn(f.state, rng);
    return { state: y.state, foeEvents: f.events, startEvents: y.events };
}

const taken = (events: readonly CombatEvent[]): number[] =>
    events.flatMap(e => (e.kind === 'damage-dealt' && e.target === 'self' ? [e.amount] : []));
const dealt = (events: readonly CombatEvent[]): number[] =>
    events.flatMap(e => (e.kind === 'damage-dealt' && e.target === 'enemy' ? [e.amount] : []));
const ticks = (events: readonly CombatEvent[], id: string): number[] =>
    events.flatMap(e => (e.kind === 'dot-tick' && e.effectId === id ? [e.amount] : []));

/** Banks a wild die and lets it ripen to 2 pips through real turns. */
function twoPips(): { state: CombatEncounterState; die: CombatManaDie; pipsByTurn: number[] } {
    let s = hold(open([]), [], [{ ...WILD }]);
    const pipsByTurn: number[] = [];
    s = endTurn(s).state;
    pipsByTurn.push(s.reserve![0]!.pips ?? 0);
    for (let i = 0; i < 3; i++) {
        s = round(s).state;
        pipsByTurn.push(s.reserve![0]!.pips ?? 0);
        s = { ...s, dice: [] };
    }
    return { state: s, die: s.reserve![0]!, pipsByTurn };
}

function pipped(cardId: string, pips: number) {
    const { state, die } = twoPips();
    const d = { ...die, pips };
    return playCombatCard({ ...hold(state, [cardId], []), reserve: [d], guard: 0 }, { uid: 'h0' }, true, d.id, rng);
}

describe('PIP: "Adds 2 intensity, or 5 GUARD, per PIP. A Reserve die gains 1 PIP each turn, up to 2."', () => {
    it('a Reserve die gains 1 pip each turn, up to 2', () => {
        expect(twoPips().pipsByTurn).toEqual([0, 1, 2, 2]);
    });

    it('a plain GUARD card adds 5 GUARD per pip: 5, then 15 at 2 pips', () => {
        expect(pipped('df-plain-guard', 0).state.guard).toBe(5);
        expect(pipped('df-plain-guard', 2).state.guard).toBe(15);
    });

    it('grey Blow has neither GUARD nor a status, and deals 5 at 0 pips and at 2', () => {
        expect([0, 2].map(pips => dealt(pipped('grey-strike', pips).events))).toEqual([[5], [5]]);
    });

    it('a plain status card (grey Word) adds 2 intensity per pip: VULNERABLE 25, then 29 at 2 pips', () => {
        const vuln = (pips: number) => pipped('grey-word', pips).state.enemy.effects.find(e => e.effectId === 'debuff_vulnerable')!.intensity;
        expect([vuln(0), vuln(2)]).toEqual([25, 29]);
    });

    it('UNTRUE: a program card ignores pips, GUARD, INFERNO and THORNS all as at 0 pips', () => {
        const dry = pipped('df-status', 0).state;
        const wet = pipped('df-status', 2);
        expect([wet.state.guard, wet.state.program!.el.infFoe, wet.state.program!.spikes.thorns]).toEqual([6, 3, 3]);
        expect(dry.guard).toBe(wet.state.guard);
        expect(wet.events.some(e => e.kind === 'pips-cashed')).toBe(false);
        expect(wet.state.reserve).toEqual([]);
    });

    it('UNTRUE: a lane card (Hunker Down) gains the same GUARD at 2 pips as at 0; only the three greys have none', () => {
        const id = named('Hunker Down');
        expect(pipped(id, 2).state.guard).toBe(pipped(id, 0).state.guard);
        expect(cardLibrary.filter(c => !c.program).map(c => c.id)).toEqual(['grey-strike', 'grey-ward', 'grey-word']);
    });
});

describe('SCOUR: "Remove statuses from the caster equal to SCOUR."', () => {
    const lay = (ids: string[], n: number) => {
        let s = open([word({ enemyCleanse: n })]);
        for (const id of ids) s = cast(s, id).state;
        return resolveThreatPhase(s, rng);
    };
    const stripped = (events: readonly CombatEvent[]) =>
        events.flatMap(e => (e.kind === 'enemy-word' && e.word === 'scour' ? e.stripped ?? [] : []));

    it('SCOUR 1 removes the only status, LEECH', () => {
        const r = lay(['df-leech-2'], 1);
        expect(stripped(r.events)).toEqual(['LEECH']);
        expect(r.state.program!.leech).toBe(0);
    });

    it('SCOUR 2 removes two: INFERNO and STORM', () => {
        expect(stripped(lay(['df-inferno-3', 'df-storm-2'], 2).events)).toEqual(['INFERNO', 'STORM']);
    });

    it('SCOUR 9 takes BLIZZARD then MERCY off the foe', () => {
        const r = lay(['df-blizzard-3', 'df-mercy-3'], 9);
        expect(stripped(r.events)).toEqual(['BLIZZARD', 'MERCY']);
        expect(r.state.program!.el.blizzard).toBe(0);
        expect(r.state.program!.mercy.total).toBe(0);
        expect(r.state.program!.mercy.clock).toBe(0);
    });

    it('SCOUR 1 takes one of BLIZZARD and MERCY and leaves the other', () => {
        const r = lay(['df-blizzard-3', 'df-mercy-3'], 1);
        expect(stripped(r.events)).toEqual(['BLIZZARD']);
        expect(r.state.program!.mercy.total).toBe(3);
    });

    it('VULNERABLE is a status it removes, and a count below what is held leaves the rest', () => {
        const all = lay(['df-vuln-75'], 9);
        expect(stripped(all.events)).toEqual(['debuff_vulnerable']);
        expect(all.state.enemy.effects).toEqual([]);
        const one = lay(['df-leech-2', 'df-inferno-3'], 1);
        expect(stripped(one.events)).toEqual(['LEECH']);
        expect(one.state.program!.el.infFoe).toBeGreaterThan(0);
    });

    it('SCOUR takes FROZEN off the foe', () => {
        const s = round(cast(open([HIT(5), word({ enemyCleanse: 9 })]), 'df-blizzard-40').state).state;
        expect(s.program!.el.frozen).toBe(true);
        const r = resolveThreatPhase(s, rng);
        expect(stripped(r.events)).toContain('FROZEN');
        expect(r.state.program!.el.frozen).toBe(false);
    });

    it('no live foe reaches the older threat cleanse that spares the last affliction', () => {
        const users = Object.values(ENEMY_REGISTRY).filter(f => getThreatSequence(deepClone(f)).some(p =>
            [p.threatAction, p.branch?.then.threatAction, p.branch?.else.threatAction]
                .some(a => a?.effects.some(e => (e.enemyCleanse ?? 0) > 0))));
        expect(users).toEqual([]);
    });
});

describe('FROZEN: "Take double damage from the next DEAL. Triggers when BLIZZARD blocks the whole attack."', () => {
    /** BLIZZARD 40 against a hit of 5, then your next turn. */
    const frozen = () => {
        const r = round(cast(open([HIT(5)]), 'df-blizzard-40').state);
        return { ...r, state: r.state };
    };

    it('BLIZZARD blocking the whole attack freezes the foe', () => {
        const r = frozen();
        expect(taken(r.foeEvents)).toEqual([]);
        expect(r.state.program!.el.frozen).toBe(true);
    });

    it('a program DEAL 8 lands 16 and spends it', () => {
        const r = cast(frozen().state, 'df-deal-8');
        expect(dealt(r.events)).toEqual([16]);
        expect(r.state.program!.el.frozen).toBe(false);
    });

    it('UNTRUE: the grey Blow, PAID or FREE, lands its plain number and leaves FROZEN up', () => {
        const paid = cast(frozen().state, 'grey-strike');
        expect(dealt(paid.events)).toEqual([5]);
        expect(paid.state.program!.el.frozen).toBe(true);
        const free = cast(paid.state, 'grey-strike', null);
        expect(dealt(free.events)).toEqual([2]);
        expect(free.state.program!.el.frozen).toBe(true);
        expect(dealt(cast(free.state, 'df-deal-8').events)).toEqual([16]);
    });

    it('a THORNS answer is a DEAL: it is doubled 3 to 6 and spends FROZEN', () => {
        const s = cast(cast(open([HIT(5)]), 'df-thorns-3').state, 'df-blizzard-40').state;
        const f = resolveThreatPhase(s, rng);
        expect(f.events.flatMap(e => (e.kind === 'spike-struck' ? [e.amount] : []))).toEqual([6]);
        expect(f.state.program!.el.frozen).toBe(false);
    });
});

describe('BLIZZARD: "Each attack deals less damage equal to BLIZZARD. BLIZZARD is decremented by 1 each turn after its first."', () => {
    const run = (moves: EnemyMove[], card: string, turns: number) => {
        let s = cast(open(moves), card).state;
        const hits: number[][] = [];
        const left: number[] = [];
        for (let i = 0; i < turns; i++) {
            const r = round(s);
            s = r.state;
            hits.push(taken(r.foeEvents));
            left.push(s.program!.el.blizzard);
        }
        return { hits, left };
    };

    it('each hit of a multi-hit attack is cut: 10 x2 lands 7, 7', () => {
        expect(run([HIT(10, 2)], 'df-nothing', 1).hits).toEqual([[10, 10]]);
        expect(run([HIT(10, 2)], 'df-blizzard-3', 1).hits).toEqual([[7, 7]]);
    });

    it('it does not drop on the turn it is laid; BLIZZARD 3 cuts 3, 3, 2, 1', () => {
        const r = run([HIT(10), HIT(10), HIT(10), HIT(10)], 'df-blizzard-3', 4);
        expect(r.hits).toEqual([[7], [7], [8], [9]]);
        expect(r.left).toEqual([3, 2, 1, 0]);
    });
});

describe('TANGLE: "The next cards you play cannot be FREE, equal to TANGLE. Each PAID card removes 1. The rest ends with the opponent\'s turn."', () => {
    const tangled = () => round(open([word({ tangle: 2 })])).state;

    it('TANGLE 2 refuses a FREE play; one PAID card leaves 1', () => {
        const s = tangled();
        expect(s.enemyWords!.tangle).toBe(2);
        expect(cast(s, 'grey-strike', null).events.map(e => e.kind)).toEqual(['effect-fizzled']);
        const one = cast(s, 'grey-strike').state;
        expect(one.enemyWords!.tangle).toBe(1);
        expect(cast(one, 'grey-strike', null).events[0]!.kind).toBe('effect-fizzled');
        const none = cast(one, 'grey-strike').state;
        expect(dealt(cast(none, 'grey-strike', null).events)).toEqual([2]);
    });

    it('the rest holds through your turn and is gone after the foe\'s turn', () => {
        const s = tangled();
        const r = round(s);
        expect(r.state.enemyWords!.tangle).toBe(0);
        expect(dealt(cast(r.state, 'grey-strike', null).events)).toEqual([2]);
    });
});

describe('VULNERABLE: "Take extra damage equal to the percentage of VULNERABLE."', () => {
    const laidOnYou = (moves: EnemyMove[]) => {
        let s = open(moves);
        for (let i = 0; i < moves.length - 1; i++) s = round(s).state;
        return { s, hit: taken(round(s).foeEvents) };
    };
    const pct = (s: CombatEncounterState) => s.player.effects.find(e => e.effectId === 'debuff_vulnerable')?.intensity;

    it('on the foe, 75% turns DEAL 8 into 14', () => {
        const s = cast(open([]), 'df-vuln-75').state;
        expect(dealt(cast(s, 'df-deal-8').events)).toEqual([14]);
    });

    it('a foe-laid 25% turns a hit of 20 into 25', () => {
        expect(laidOnYou([word({ vulnerable: { pct: 25, turns: 2 } }), HIT(20)]).hit).toEqual([25]);
    });

    it('UNTRUE: a foe-laid 50% stops at 30: a hit of 20 lands 26, not 30', () => {
        const r = laidOnYou([word({ vulnerable: { pct: 50, turns: 2 } }), HIT(20)]);
        expect(pct(r.s)).toBe(30);
        expect(r.hit).toEqual([26]);
    });

    it('UNTRUE: two foe-laid 25% stop at 30 too, while the foe takes a card\'s 75 in full', () => {
        const v = word({ vulnerable: { pct: 25, turns: 3 } });
        const r = laidOnYou([v, v, HIT(20)]);
        expect(pct(r.s)).toBe(30);
        expect(r.hit).toEqual([26]);
    });
});

describe('TEMPER: "Turn a mana face into a BOON face. Upgrade acquired at the Blacksmith."', () => {
    const bench = () => beginBlacksmith(createBlacksmithSession(1, concreteDefaultRail(), 100));

    it.each(['heart', 'body', 'mind'] as const)('the stock %s die goes 1 BOON / 2 mana to 2 / 1', color => {
        const s = temperBlacksmith(bench(), color);
        expect([s.rail[color].specialFaces, s.rail[color].manaFaces]).toEqual([2, 1]);
    });

    it('the stock gold die is already at its cap of 1 BOON face and is refused', () => {
        const s = temperBlacksmith(bench(), 'wild');
        expect([s.rail.wild.specialFaces, s.rail.wild.manaFaces]).toEqual([1, 1]);
        expect(temperDieGear(makePlayer(), 'wild').reason).toBe('TEMPER refused: the gold die is capped at 1 BOON face');
    });
});

describe('UNBROKEN: "If any GUARD remains after the opponent\'s turn, trigger the effect that follows."', () => {
    const brace = () => open([word({ kind: 'defend', ward: 8, unbroken: { damage: 9 } })]);
    const armed = () => round(brace()).state;

    it('GUARD broken on your turn triggers nothing', () => {
        let s = armed();
        s = cast(s, 'df-deal-8').state;
        const a = round(s);
        const b = round(a.state);
        expect([...taken(a.startEvents), ...taken(b.startEvents)]).toEqual([]);
    });

    it('UNTRUE: GUARD left after your turn pays one whole foe turn later, at the start of your next turn', () => {
        const a = resolveThreatPhase(armed(), rng);
        expect(taken(a.events)).toEqual([]);
        expect(a.state.enemyWords!.unbrokenHeld).toBeDefined();
        const y = startTurn(a.state, rng);
        expect(taken(y.events)).toEqual([9]);
    });
});

describe('INFERNO: "Lose VITAE equal to INFERNO at the start of the turn. INFERNO is then decremented by 1."', () => {
    it('on the foe, 3 burns 3, 2, 1 at the start of its turns, before it acts, and you lose nothing', () => {
        let s = cast(open([HIT(5)]), 'df-inferno-3').state;
        const burns: number[] = [];
        const left: number[] = [];
        for (let i = 0; i < 4; i++) {
            const r = round(s);
            s = r.state;
            if (i === 0) {
                expect(r.foeEvents.findIndex(e => e.kind === 'dot-tick')).toBeLessThan(
                    r.foeEvents.findIndex(e => e.kind === 'damage-dealt' && e.target === 'self'));
            }
            burns.push(...ticks(r.foeEvents, 'inferno'));
            left.push(s.program!.el.infFoe);
        }
        expect(burns).toEqual([3, 2, 1]);
        expect(left).toEqual([2, 1, 0, 0]);
        expect(s.player.health).toBe(495);
    });

    it('on you, 3 burns 3, 2, 1 at the start of your turns, past GUARD, and the foe loses nothing', () => {
        let s = cast(open([]), 'df-self-inferno-3').state;
        const burns: number[] = [];
        for (let i = 0; i < 4; i++) {
            const f = resolveThreatPhase({ ...s, guard: 50 }, rng);
            expect(ticks(f.events, 'inferno')).toEqual([]);
            const y = startTurn(f.state, rng);
            s = y.state;
            burns.push(...ticks(y.events, 'inferno'));
        }
        expect(burns).toEqual([3, 2, 1]);
        expect([s.player.health, s.enemy.health, s.program!.el.infSelf]).toEqual([494, 1000, 0]);
    });
});

describe('THORNS: "When attacked, DEAL damage equal to THORNS. THORNS is decremented by 1 each attack."', () => {
    const struck = (s: CombatEncounterState) => {
        const r = resolveThreatPhase(s, rng);
        return {
            back: r.events.flatMap(e => (e.kind === 'spike-struck' ? [e.amount] : [])),
            thorns: r.state.program!.spikes.thorns, state: r.state,
        };
    };

    it('THORNS 3 hit three times in one attack move answers 3, 2, 1 and ends', () => {
        const r = struck(cast(open([HIT(5, 3)]), 'df-thorns-3').state);
        expect(r.back).toEqual([3, 2, 1]);
        expect(r.thorns).toBe(0);
    });

    it('a turn with no attack does not drop it, and an attack GUARD stops whole still counts', () => {
        const waited = struck(cast(open([WAIT]), 'df-thorns-3').state);
        expect([waited.back, waited.thorns]).toEqual([[], 3]);
        const blocked = struck({ ...cast(open([HIT(5)]), 'df-thorns-3').state, guard: 50 });
        expect([blocked.back, blocked.thorns]).toEqual([[3], 2]);
    });
});

describe('BRITTLE: "Each GUARD gained is reduced by BRITTLE. Decrement BRITTLE at the end of the opponent\'s turn."', () => {
    it('BRITTLE 3 cuts GUARD 6 to 3, 4, 5, then 6', () => {
        let s = open([word({ brittle: 3 })]);
        const gains: number[] = [];
        for (let i = 0; i < 4; i++) {
            s = round(s).state;
            gains.push(cast({ ...s, guard: 0 }, 'df-guard-6').state.guard!);
        }
        expect(gains).toEqual([3, 4, 5, 6]);
    });

    it('each separate gain is cut: two GUARD 6 cards give 3 + 3, a plain card\'s 5 gives 2, FREE Ward 2 gives 0', () => {
        const s = { ...round(open([word({ brittle: 3 })])).state, guard: 0 };
        expect(cast(cast(s, 'df-guard-6').state, 'df-guard-6').state.guard).toBe(6);
        expect(cast(s, 'grey-ward').state.guard).toBe(2);
        expect(cast(s, 'grey-ward', null).state.guard).toBe(0);
    });

    it('the turn that lays it does not drop it: it is still 3 on your turn', () => {
        expect(round(open([word({ brittle: 3 })])).state.enemyWords!.brittle).toBe(3);
    });
});

describe('DISCARD: "Remove a card from the hand."', () => {
    const bash = () => named('Shield Bash');
    const swing = () => named('Cracking Swing');

    it('a chosen DISCARD takes that card from the hand to the discard pile', () => {
        const s = hold(open([]), [bash(), 'grey-strike', 'grey-ward']);
        const r = playCombatCard(s, { uid: 'h0' }, true, 'w', rng, undefined, undefined, ['h2']);
        expect(r.state.hand.map(h => h.uid)).toEqual(['h1']);
        expect(r.state.discard).toContain('grey-ward');
    });

    it('"at random" removes 2 from the hand', () => {
        const s = hold(open([]), [swing(), 'grey-strike', 'grey-ward', 'grey-word']);
        const r = playCombatCard(s, { uid: 'h0' }, true, 'w', rng);
        expect(r.state.hand).toHaveLength(1);
    });
});

describe('EXILE: "Send the card to the EXILE pile instead of the discard."', () => {
    // Every library card whose PAID line prints EXILE as its last word.
    const spells = cardLibrary.filter(c => /(^|\. )EXILE$/.test(c.program?.paid?.text ?? ''));
    const play = (cardId: string, die: CombatManaDie | null) => {
        const s = hold(open([]), [cardId, 'grey-strike', 'grey-ward', 'grey-word'], [{ ...WILD }]);
        return playCombatCard(s, { uid: 'h0' }, die !== null, die?.id, rng);
    };
    const piles = (s: CombatEncounterState) => ({ exile: s.program?.exiled ?? [], discard: s.discard });

    it('the library prints EXILE on PAID lines, and on no FREE line', () => {
        expect(spells.length).toBeGreaterThanOrEqual(20);
        expect(cardLibrary.filter(c => /\bEXILE$/.test(c.program?.free?.text ?? ''))).toEqual([]);
    });

    it.each(spells.map(c => [c.name, c.id] as const))('%s PAID goes to EXILE, not the discard', (_name, id) => {
        const r = play(id, WILD);
        expect(r.events).toContainEqual({ kind: 'card-exiled', cardId: id });
        expect(piles(r.state).exile).toEqual([id]);
        expect(piles(r.state).discard).not.toContain(id);
        expect(r.state.hand.map(h => h.cardId)).not.toContain(id);
    });

    it.each(spells.map(c => [c.name, c.id] as const))('%s FREE goes to the discard, not EXILE', (_name, id) => {
        const r = play(id, null);
        expect(piles(r.state).exile).toEqual([]);
        expect(piles(r.state).discard).toContain(id);
    });

    it('a plain card\'s PAID EXILE does the same', () => {
        const r = play('df-plain-exile', WILD);
        expect(piles(r.state).exile).toEqual(['df-plain-exile']);
        expect(piles(r.state).discard).not.toContain('df-plain-exile');
    });

    it('a Curse another card plays goes to EXILE too', () => {
        const curse = named('Grey Curse');
        const s = hold(open([]), ['df-play-curse', curse]);
        const r = playCombatCard(s, { uid: 'h0' }, true, 'w', rng);
        expect(piles(r.state).exile).toEqual([curse]);
        expect(piles(r.state).discard).not.toContain(curse);
    });
});

describe('BARNACLE: "Add a Barnacle to your hand. Barnacle: SACRIFICE 15 or spend a body die on any card to EXILE this card."', () => {
    const held = () => {
        const s = round(open([word({ barnacle: 1 })])).state;
        return { s, barnacles: s.hand.filter(h => h.cardId === BARNACLE_ID) };
    };
    const withCard = (cardId: string, die: CombatManaDie) => {
        const { s, barnacles } = held();
        const staged = { ...s, hand: [{ uid: 'h0', cardId }, ...barnacles], dice: [{ ...die }] };
        return playCombatCard(staged, { uid: 'h0' }, true, die.id, rng).state;
    };

    it('the word adds one Barnacle to your hand', () => {
        expect(held().barnacles).toHaveLength(1);
    });

    it.each(['grey-strike', 'grey-ward', 'grey-word', 'df-deal-8', 'df-nothing'])('a body die spent on %s puts it in EXILE', id => {
        const s = withCard(id, BODY);
        expect(s.hand.some(h => h.cardId === BARNACLE_ID)).toBe(false);
        expect(s.program!.exiled).toContain(BARNACLE_ID);
    });

    it('a gold die does not', () => {
        expect(withCard('grey-strike', WILD).hand.map(h => h.cardId)).toEqual([BARNACLE_ID]);
    });

    it('SACRIFICE 15 pays 500 down to 485 and EXILEs it', () => {
        const { s, barnacles } = held();
        const r = payOffBarnacle(s, barnacles[0]!.uid).state;
        expect(r.player.health).toBe(485);
        expect(r.program!.exiled).toEqual([BARNACLE_ID]);
        expect(r.discard).not.toContain(BARNACLE_ID);
    });
});

describe('GUARD: "Prevents 1 DEAL damage per stack of GUARD. Fades at the start of your next turn."', () => {
    it('GUARD 6 takes 6 off the attack: 10 lands 4, and two hits of 5 land 0 and 4', () => {
        expect(taken(resolveThreatPhase({ ...open([HIT(10)]), guard: 6 }, rng).events)).toEqual([4]);
        expect(taken(resolveThreatPhase({ ...open([HIT(5, 2)]), guard: 6 }, rng).events)).toEqual([4]);
    });

    it('what is left stays through the foe\'s turn and is gone when yours starts', () => {
        const f = resolveThreatPhase({ ...open([HIT(4)]), guard: 6 }, rng);
        expect([taken(f.events), f.state.guard]).toEqual([[], 2]);
        expect(startTurn(f.state, rng).state.guard).toBe(0);
    });

    it('the foe\'s GUARD 8 stops a DEAL 8 whole and is gone at the start of its next turn', () => {
        const s = round(open([word({ kind: 'defend', ward: 8 })])).state;
        const hit = cast(s, 'df-deal-8').state;
        expect([hit.enemy.health, hit.enemyWords!.ward]).toEqual([1000, 0]);
        expect(round(s).state.enemyWords!.ward).toBe(0);
    });

    it('it stops VULNERABLE\'s extra too: DEAL 8 at 75% meets GUARD 8 and lands 6 of 14', () => {
        const s = cast(round(open([word({ kind: 'defend', ward: 8 })])).state, 'df-vuln-75').state;
        expect(cast(s, 'df-deal-8').state.enemy.health).toBe(994);
    });

    it('it stops your THORNS answering a held UNBROKEN hit: 3 comes off GUARD 8, none off VITAE', () => {
        const braced = round(open([
            word({ kind: 'defend', ward: 8, unbroken: { damage: 9 } }), word({ kind: 'defend', ward: 8 }),
        ])).state;
        const f = resolveThreatPhase(cast(braced, 'df-thorns-3').state, rng);
        const y = startTurn(f.state, rng);
        expect([f.state.enemyWords!.ward, f.state.enemy.health, y.state.enemy.health]).toEqual([8, 1000, 1000]);
        expect(y.state.enemyWords!.ward).toBe(5);
        expect(y.state.enemyWords!.ward).toBe(5);
    });
});

describe('HEAL: "Restore VITAE equal to HEAL."', () => {
    const hurt = (s: CombatEncounterState, health: number) => ({ ...s, player: { ...s.player, health } });

    it('HEAL 7 restores 7, and stops at your max VITAE', () => {
        expect(cast(hurt(open([]), 100), 'df-heal-7').state.player.health).toBe(107);
        expect(cast(hurt(open([]), 496), 'df-heal-7').state.player.health).toBe(500);
    });

    it('a foe\'s HEAL 6 restores 6, and stops at its max VITAE', () => {
        const mend = () => open([word({ enemyHeal: 6 })]);
        expect(resolveThreatPhase(mend(), rng).state.enemy.health).toBe(1006);
        const full = mend();
        expect(resolveThreatPhase({ ...full, enemy: { ...full.enemy, health: 1998 } }, rng).state.enemy.health).toBe(2000);
    });

    it('a move that prints it halves your HEAL: 7 restores 3 under the veil', () => {
        const s = { ...hurt(open([]), 100), enemyRiders: { veil: true } };
        expect(cast(s, 'df-heal-7').state.player.health).toBe(103);
    });
});

describe('LEECH: "Lose VITAE equal to the stack of LEECH each turn. The opponent HEALS the amount lost and LEECH is decremented by 1."', () => {
    it('on the foe, 3 takes 3, 2, 1 at the start of its turns and you heal the same', () => {
        const first = open([]);
        let s = cast({ ...first, player: { ...first.player, health: 100 } }, 'df-leech-3').state;
        const track: number[][] = [];
        for (let i = 0; i < 4; i++) {
            const before = [s.enemy.health, s.player.health];
            s = round(s).state;
            track.push([before[0]! - s.enemy.health, s.player.health - before[1]!, s.program!.leech]);
        }
        expect(track).toEqual([[3, 3, 2], [2, 2, 1], [1, 1, 0], [0, 0, 0]]);
    });

    it('on you, 3 takes 3, 2, 1 at the start of your turns, past GUARD, and the foe heals the same', () => {
        let s = resolveThreatPhase(open([word({ leech: 3 })]), rng).state;
        const track: number[][] = [];
        for (let i = 0; i < 4; i++) {
            const before = [s.player.health, s.enemy.health];
            const y = startTurn({ ...s, guard: 50 }, rng).state;
            track.push([before[0]! - y.player.health, y.enemy.health - before[1]!, y.enemyWords!.leech]);
            s = resolveThreatPhase(y, rng).state;
        }
        expect(track).toEqual([[3, 3, 2], [2, 2, 1], [1, 1, 0], [0, 0, 0]]);
    });

    it('a new LEECH adds to the number', () => {
        expect(cast(cast(open([]), 'df-leech-3').state, 'df-leech-2').state.program!.leech).toBe(5);
        const s = round(open([word({ leech: 3 }), word({ leech: 2 })])).state;
        expect(round(s).state.enemyWords!.leech).toBe(3);
    });
});

describe('SHOCK: "When dealt damage from DEAL, take additional damage equal to SHOCK. SHOCK is decremented by 1 each turn."', () => {
    const shock = (s: CombatEncounterState) => s.player.effects.find(e => e.effectId === 'debuff_shock')?.intensity ?? 0;

    it('on you, SHOCK 2 makes a hit of 5 land 7, then 6, then 5', () => {
        let s = round(open([word({ shock: 2 }), HIT(5), HIT(5), HIT(5)])).state;
        const hits: number[] = [];
        const left = [shock(s)];
        for (let i = 0; i < 3; i++) {
            const r = round(s);
            s = r.state;
            hits.push(...taken(r.foeEvents));
            left.push(shock(s));
        }
        expect(hits).toEqual([7, 6, 5]);
        expect(left).toEqual([2, 1, 0, 0]);
    });

    it('it joins every hit of an attack: 5 x2 lands 7, 7', () => {
        const s = round(open([word({ shock: 2 }), HIT(5, 2)])).state;
        expect(taken(round(s).foeEvents)).toEqual([7, 7]);
    });

    it('on the foe, SHOCK 2 makes DEAL 8 land 10, then 9 after your turn ends; a THORNS 3 DEAL takes it too', () => {
        const base = open([HIT(1)]);
        const s = {
            ...base,
            enemy: { ...base.enemy, effects: [{ effectId: 'debuff_shock', intensity: 2, remainingDuration: -1, appliedAt: 1, tier: 1 as const }] },
        };
        expect(dealt(cast(s, 'df-deal-8').events)).toEqual([10]);
        const f = resolveThreatPhase(cast(s, 'df-thorns-3').state, rng);
        expect(f.events.flatMap(e => (e.kind === 'spike-struck' ? [e.amount] : []))).toEqual([4]);
        expect(dealt(cast(startTurn(f.state, rng).state, 'df-deal-8').events)).toEqual([9]);
    });
});

describe('MERCY: "The opponent HEALS equal to MERCY then increase the MERCY stack. The first MERCY sets a timer for 3 turns. Each turn decrement the counter. When the timer ends, DEAL damage equal to 2× the MERCY stack."', () => {
    const mercy = (s: CombatEncounterState) => [s.program!.mercy.total, s.program!.mercy.clock];

    it('the foe HEALs 3 and the stack rises by 3; the first starts the timer at 3', () => {
        const s = cast(open([]), 'df-mercy-3').state;
        expect([s.enemy.health, ...mercy(s)]).toEqual([1003, 3, 3]);
    });

    it('a later MERCY adds to the stack and leaves the timer where it is; the end DEALs twice the stack', () => {
        let s = round(cast(open([]), 'df-mercy-3').state).state;
        expect(mercy(s)).toEqual([3, 2]);
        s = cast(s, 'df-mercy-3').state;
        expect(mercy(s)).toEqual([6, 2]);
        s = round(s).state;
        expect(mercy(s)).toEqual([6, 1]);
        const health = s.enemy.health;
        s = round(s).state;
        expect([health - s.enemy.health, ...mercy(s)]).toEqual([12, 0, 0]);
    });

    it('a foe at max VITAE heals nothing and the stack still rises', () => {
        const full = open([]);
        const s = cast({ ...full, enemy: { ...full.enemy, health: 2000 } }, 'df-mercy-3').state;
        expect([s.enemy.health, ...mercy(s)]).toEqual([2000, 3, 3]);
    });
});

describe('BOON: "Powers a card of the die\'s color and triggers your weapon special, if you wear one."', () => {
    const boon = (color: CombatManaDie['color']): CombatManaDie => ({ ...WILD, id: 'boon', color, face: 'special' });
    const play = (worn: boolean, die: CombatManaDie, cardId = 'df-guard-6') => {
        const player = makePlayer();
        player.health = 100;
        player.equipment = {
            relics: [], armor: null,
            weapon: worn ? deepClone(equipmentLibrary.find(e => e.id === 'weapon-siphoning-blade')!) : null,
        };
        const s = rollEncounterDice(initializeCombatEncounter(player, foe([]), [cardId], 7), rng).state;
        return playCombatCard(hold(s, [cardId], [die]), { uid: 'h0' }, true, die.id, rng);
    };

    it('a worn weapon special fires: the Siphoning Blade heals 4 and the card still plays', () => {
        const r = play(true, boon('wild'));
        expect([r.state.player.health, r.state.guard]).toEqual([104, 6]);
        expect(r.events.some(e => e.kind === 'special-fired')).toBe(true);
    });

    it('with no weapon worn it only powers its card', () => {
        const r = play(false, boon('wild'));
        expect([r.state.player.health, r.state.guard, r.state.conviction]).toEqual([100, 6, 0]);
        expect(r.events.some(e => e.kind === 'special-fired')).toBe(false);
    });

    it('it powers a card of its own color and no other', () => {
        const strike = named('Nettle Poke');
        const color = cardLibrary.find(c => c.id === strike)!.color as CombatManaDie['color'];
        const other = color === 'heart' ? 'body' : 'heart';
        expect(play(false, boon(color), strike).events.some(e => e.kind === 'card-played')).toBe(true);
        expect(play(false, boon(other), strike).events.map(e => e.kind)).toEqual(['effect-fizzled']);
    });
});

describe('CURSE: "A dead card that holds a hand slot until it leaves your hand. It cannot be scrapped."', () => {
    const curse = () => named('Grey Curse');

    it('it stays in the hand through a turn and refuses a scrap', () => {
        const s = hold(open([]), [curse(), 'grey-strike']);
        const r = discardCombatCard(s, 'h0');
        expect(r.events.map(e => e.kind)).toEqual(['effect-fizzled']);
        expect(round(r.state).state.hand.map(h => h.cardId)).toContain(curse());
    });

    it('a Barnacle refuses a scrap too, and a DISCARD takes it out of the hand', () => {
        const s = hold(open([]), [BARNACLE_ID, named('Shield Bash')]);
        expect(discardCombatCard(s, 'h0').state.hand).toHaveLength(2);
        const r = playCombatCard(s, { uid: 'h1' }, true, 'w', rng, undefined, undefined, ['h0']);
        expect(r.state.hand).toEqual([]);
        expect(r.state.discard).toContain(BARNACLE_ID);
    });
});
