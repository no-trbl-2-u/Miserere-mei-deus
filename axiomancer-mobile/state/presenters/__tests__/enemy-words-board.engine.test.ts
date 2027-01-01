/**
 * Chapter 1's foes on the board (phases EN1f and EN1g): the live `phases` foes.
 * Their enemy words stand as chips (the foe's GUARD on its side; BRITTLE,
 * TANGLE, LEECH and SEIZED on yours), TANGLE refuses every card's FREE
 * line on the board as the engine does, and a GUARD-only move telegraphs
 * DEFEND with no number.
 */

import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import {
    clearSandboxCards, ENEMY_REGISTRY, getThreatSequence, registerSandboxCards, rollEncounterDice,
    type Card, type CombatEncounterState, type StateFixture,
} from '@mechanics';

import { buildCombatViewModel, effectChipA11y } from '../combat-encounter.engine';
import { programPlayVM } from '../card-program.engine';
import { GLYPH_COLORS } from '@/components/combat/statusGlyphs';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';

const DECK = ['grey-strike', 'grey-ward', 'grey-word', 'grey-strike', 'grey-ward'];

/**
 * The live fight at a Breakwater fight node, as the app stages it. The sea
 * cave's elite draws one of its two foes by seed (EN1j), so its test passes a
 * seed that draws the Tithe-Collector.
 */
function fightAt(node: string, seed = `fixture-en1f-${node}`): CombatEncounterState {
    const ref: StateFixture = {
        ...REAL_FIGHT_FIXTURE,
        id: `en1f-${node}`,
        seed,
        world: { ...REAL_FIGHT_FIXTURE.world!, node },
        player: { level: 1, baseStats: { heart: 5, body: 5, mind: 5 } },
    };
    const { combat } = startRealFight(ref, { deck: DECK, seed: 3 });
    return rollEncounterDice(combat).state;
}

/**
 * The same fight with the registry foe `slug` in the foe's seat. For a foe
 * Chapter 1 no longer stages at any node (EN3b), whose board coverage must
 * outlive the repoint.
 */
function asFoe(s: CombatEncounterState, slug: keyof typeof ENEMY_REGISTRY): CombatEncounterState {
    const enemy = { ...ENEMY_REGISTRY[slug] };
    return { ...s, enemy, threatPhases: getThreatSequence(enemy), currentPhaseIndex: 0 };
}

/** The fight with the foe about to play `move` in its opening loop. */
function at(s: CombatEncounterState, move: string): CombatEncounterState {
    const i = s.threatPhases.findIndex((p) => p.enemyMove?.name === move && p.enemyMove.phase === 0);
    expect(i).toBeGreaterThanOrEqual(0);
    return { ...s, currentPhaseIndex: i };
}

const NO_WORDS = { ward: 0, brittle: 0, leech: 0 };

describe('each fields, quays, pier and town node stages its own foe and portrait', () => {
    it.each([
        // Chapter 1's recast roster (EN3b): the Design table's foe at each node.
        ['bw-w2', 'Quay-Crab', 'quay-crab'], ['bw-w3', 'Coralback', 'coralback'],
        ['bw-h1', 'Net-Mender', 'net-mender'], ['bw-h2', 'Quay-Crab', 'quay-crab'],
        ['bw-h7', 'Brine-Widow', 'brine-widow'], ['bw-t1', 'Coralback', 'coralback'],
        ['bw-t2', 'Bilge-Stalker', 'bilge-stalker'], ['bw-t3', 'Brine-Widow', 'brine-widow'],
        ['bw-t6', 'Coralback', 'coralback'],
        ['bw-l1', 'Bilge-Stalker', 'bilge-stalker'], ['bw-d1', 'Net-Mender', 'net-mender'],
    ])('%s: %s', (node, name, art) => {
        const vm = buildCombatViewModel(fightAt(node));
        expect(vm.enemy.name).toBe(name);
        expect(vm.enemy.artKey).toBe(art);
        // An unbeaten foe's DANGER is listed, unnamed.
        expect(vm.enemy.dangers).toEqual([{ phase: 2, name: null }]);
    });
});

describe('the sea cave elite stages its own foe and portrait, with both DANGERs unnamed', () => {
    it('bw-c1 draws the Cave Choir, the Tithe-Collector or Saltwick Swarm by seed, each with both DANGERs unnamed', () => {
        const seen = new Map<string, string>();
        for (let i = 0; i < 40 && seen.size < 3; i++) {
            const vm = buildCombatViewModel(fightAt('bw-c1', `fixture-en1h-bw-c1-${i}`));
            seen.set(vm.enemy.name, vm.enemy.artKey);
            expect(vm.enemy.dangers).toEqual([{ phase: 2, name: null }, { phase: 3, name: null }]);
        }
        expect([...seen.entries()].sort()).toEqual([
            ['Saltwick Swarm', 'saltwick-swarm'], ['The Cave Choir', 'cave-choir'], ['The Tithe-Collector', 'tithe-collector'],
        ]);
    });
});

describe('the hoard and the LEDGER stand on the foe\'s side as counters', () => {
    it('the hoard shows its card count with a caption and its own a11y span', () => {
        const s = fightAt('bw-l1');
        expect(buildCombatViewModel(s).enemy.effects.some((e) => e.effectId === 'enemy-counter-hoard')).toBe(false);
        const vm = buildCombatViewModel({ ...s, enemyRiders: { hoard: ['grey-strike', 'grey-ward', 'grey-word'] } });
        const chip = vm.enemy.effects.find((e) => e.effectId === 'enemy-counter-hoard')!;
        expect(chip.intensity).toBe(3);
        expect(chip.caption).toBe('3 cards taken from your discard');
        expect(chip.gloss).toMatch(/come back when it dies/);
        expect(effectChipA11y(chip)).toContain('until the foe dies');
        expect(vm.player.effects.some((e) => e.effectId.startsWith('enemy-counter-'))).toBe(false);
    });

    it('a foe that buries (the Root-Wife) shows its hoard as buried cards, given back at its DANGER', () => {
        const s = fightAt('bw-l1');
        const wife = { ...s, enemy: { ...s.enemy, ...ENEMY_REGISTRY['root-wife'], effects: [] } };
        expect(buildCombatViewModel(wife).enemy.effects.some((e) => e.effectId === 'enemy-counter-buried')).toBe(false);
        const vm = buildCombatViewModel({ ...wife, enemyRiders: { hoard: ['grey-strike'] } });
        const chip = vm.enemy.effects.find((e) => e.effectId === 'enemy-counter-buried')!;
        expect(chip.intensity).toBe(1);
        expect(chip.glyph.label).toBe('Buried');
        expect(chip.caption).toBe('1 card buried from your discard');
        expect(chip.gloss).toMatch(/DANGERs give them back/);
        expect(effectChipA11y(chip)).toContain('until its DANGER gives them back');
        expect(vm.enemy.effects.some((e) => e.effectId === 'enemy-counter-hoard')).toBe(false);
    });

    it('the LEDGER shows what it has counted, and clears with its Audit', () => {
        const s = fightAt('bw-c1');
        expect(buildCombatViewModel(s).enemy.effects.some((e) => e.effectId === 'enemy-counter-ledger')).toBe(false);
        const vm = buildCombatViewModel({ ...s, enemyRiders: { ledger: 4 } });
        const chip = vm.enemy.effects.find((e) => e.effectId === 'enemy-counter-ledger')!;
        expect(chip.intensity).toBe(4);
        expect(chip.caption).toBe('your scraps and spent Conviction');
        expect(effectChipA11y(chip)).toContain('until its Audit clears it');
    });
});

describe('a GUARD-only move telegraphs DEFEND, with no number', () => {
    it.each([
        ['bw-w2', 'Shell Up'], ['bw-w3', 'Crown Down'], ['bw-h2', 'Shell Up'],
    ])('%s: %s', (node, move) => {
        const intent = buildCombatViewModel(at(fightAt(node), move)).enemy.intent;
        expect([intent.type, intent.label, intent.moveName]).toEqual(['defend', 'DEFEND', move]);
        expect(`${intent.label} ${intent.description} ${intent.moveName}`).not.toMatch(/\d/);
        expect(intent.damage).toBe(0);
    });

    // The benched Float-Eye and Gallows Crow stage at no Chapter 1 node, and still telegraph DEFEND without a number.
    it.each<[slug: 'float-eye' | 'gallows-crow', move: 'Shut Lid' | 'Take Wing']>([['float-eye', 'Shut Lid'], ['gallows-crow', 'Take Wing']])('benched %s: %s', (slug, move) => {
        const intent = buildCombatViewModel(at(asFoe(fightAt('bw-w2'), slug), move)).enemy.intent;
        expect([intent.type, intent.label, intent.moveName]).toEqual(['defend', 'DEFEND', move]);
        expect(`${intent.label} ${intent.description} ${intent.moveName}`).not.toMatch(/\d/);
        expect(intent.damage).toBe(0);
    });
});

describe('the enemy words stand on the board as chips', () => {
    it('the foe\'s GUARD shows on its side, with its live number', () => {
        const s = fightAt('bw-h2');
        expect(buildCombatViewModel(s).enemy.effects.some((e) => e.effectId === 'enemy-word-guard')).toBe(false);
        const warded = buildCombatViewModel({ ...s, enemyWords: { ...NO_WORDS, ward: 11 } }).enemy.effects;
        expect(warded).toContainEqual(expect.objectContaining({ effectId: 'enemy-word-guard', intensity: 11 }));
        expect(warded.find((e) => e.effectId === 'enemy-word-guard')!.gloss)
            .toBe('Prevents 1 DEAL damage per stack of GUARD. Fades at the start of the foe\'s next turn.');
    });

    it('BRITTLE, TANGLE, LEECH and SEIZED show on yours', () => {
        const s = fightAt('bw-h1');
        const vm = buildCombatViewModel({
            ...s, enemyWords: { ward: 0, brittle: 3, leech: 2, tangle: 1, undertow: 'body' },
        });
        const ids = vm.player.effects.map((e) => e.effectId);
        expect(ids).toEqual(expect.arrayContaining([
            'enemy-word-brittle', 'enemy-word-tangle', 'enemy-word-leech', 'enemy-word-seized',
        ]));
        const leech = vm.player.effects.find((e) => e.effectId === 'enemy-word-leech')!;
        expect(leech).toMatchObject({ intensity: 2, duration: 0 });
        expect(effectChipA11y(leech)).toContain('drops by 1');
        expect(vm.enemy.effects.some((e) => e.effectId.startsWith('enemy-word-'))).toBe(false);
    });
});

describe('SHOCK and UNBROKEN stand on the board', () => {
    const SHOCK = { effectId: 'debuff_shock', remainingDuration: -1, intensity: 2, appliedAt: 1, tier: 1 as const };

    it('SHOCK shows on your status row with its number, no timer, and its gloss', () => {
        const s = fightAt('bw-h1');
        const chip = buildCombatViewModel({ ...s, player: { ...s.player, effects: [SHOCK] } })
            .player.effects.find((e) => e.effectId === 'debuff_shock')!;
        expect(chip).toMatchObject({ intensity: 2, duration: 0 });
        expect(chip.glyph.label).toBe('Shock');
        expect(chip.gloss).toMatch(/decremented by 1/);
        expect(effectChipA11y(chip)).toContain('drops by 1');
    });

    it('SHOCK on the foe shows on its row too: the status works on either side', () => {
        const s = fightAt('bw-h1');
        const chip = buildCombatViewModel({ ...s, enemy: { ...s.enemy, effects: [SHOCK] } })
            .enemy.effects.find((e) => e.effectId === 'debuff_shock')!;
        expect(chip).toMatchObject({ intensity: 2, duration: 0 });
    });

    it('an armed UNBROKEN shows on the foe beside its GUARD, its clause a note and not a caption', () => {
        const s = fightAt('bw-h2');
        const warded = (ward: number) => buildCombatViewModel({
            ...s, enemyWords: { ...NO_WORDS, ward, unbroken: { damage: 4, hits: 2 } },
        }).enemy.effects.find((e) => e.effectId === 'enemy-word-unbroken');
        expect(warded(6)).toMatchObject({ noBadge: true, note: 'DEAL 4 x2 if GUARD holds' });
        expect(warded(6)!.caption).toBeUndefined();
        expect(effectChipA11y(warded(6)!)).toContain('DEAL 4 x2 if GUARD holds');
        expect(warded(6)!.gloss).toMatch(/If any GUARD remains after the opponent's turn/);
        expect(warded(0)).toBeUndefined();
    });
});

describe('the foes own counters stand on the board, never on the telegraph', () => {
    it('the Green Jelly HELD cards show on its side with their count', () => {
        const s = fightAt('bw-t2');
        expect(buildCombatViewModel(s).enemy.effects.some((e) => e.effectId === 'enemy-counter-held')).toBe(false);
        const held = buildCombatViewModel({ ...s, enemyRiders: { held: ['grey-strike', 'grey-ward'] } });
        expect(held.enemy.effects).toContainEqual(expect.objectContaining({ effectId: 'enemy-counter-held', intensity: 2 }));
        expect(held.enemy.effects.find((e) => e.effectId === 'enemy-counter-held')!.gloss).toMatch(/swallowed/);
        expect(held.player.effects.some((e) => e.effectId.startsWith('enemy-counter-'))).toBe(false);
    });

    it('the Curfew-Ringer Toll count shows on its side', () => {
        const s = asFoe(fightAt('bw-w2'), 'curfew-ringer');
        const tolled = buildCombatViewModel({ ...s, enemyRiders: { tolls: 3 } });
        expect(tolled.enemy.effects).toContainEqual(expect.objectContaining({ effectId: 'enemy-counter-toll', intensity: 3 }));
    });

    it('a Toll telegraphs ATTACK with no number, however high the count', () => {
        const s = { ...at(asFoe(fightAt('bw-w2'), 'curfew-ringer'), 'Toll'), enemyRiders: { tolls: 4 } };
        const intent = buildCombatViewModel(s).enemy.intent;
        expect([intent.type, intent.moveName]).toEqual(['attack', 'Toll']);
        expect(`${intent.label} ${intent.description} ${intent.moveName}`).not.toMatch(/\d/);
        expect(intent.damage).toBe(0);
    });

    it('a Green Jelly move that reads your last turn telegraphs a kind, not a number', () => {
        for (const move of ['Engulf', 'Show You Your Face', 'Reflection']) {
            const s = { ...at(asFoe(fightAt('bw-w2'), 'green-jelly'), move), directDamageDealt: 7 };
            const intent = buildCombatViewModel(s).enemy.intent;
            expect(`${intent.label} ${intent.description} ${intent.moveName}`).not.toMatch(/\d/);
            expect(intent.damage).toBe(0);
        }
    });
});

describe('the curfew refuses plays on the board, as the engine does', () => {
    it('a card reads refused on both lines once the limit is played, and the chip counts what is left', () => {
        const s = fightAt('bw-t3');
        const open = buildCombatViewModel({ ...s, enemyRiders: { curfew: 2, played: 1 } });
        expect(open.hand.every((c) => !c.play?.freeBlock && !c.play?.paidBlock)).toBe(true);
        expect(open.player.effects).toContainEqual(expect.objectContaining({ effectId: 'enemy-counter-curfew', intensity: 1 }));
        const shut = buildCombatViewModel({ ...s, enemyRiders: { curfew: 2, played: 2 } });
        expect(shut.hand.length).toBeGreaterThan(0);
        for (const card of shut.hand) {
            expect(card.play?.freeBlock).toMatch(/curfew/);
            expect(card.play?.paidBlock).toMatch(/curfew/);
        }
        expect(shut.player.effects).toContainEqual(expect.objectContaining({ effectId: 'enemy-counter-curfew', intensity: 0 }));
    });
});

describe('TANGLE refuses every FREE line on the board, as the engine does', () => {
    it('a plain card\'s FREE line reads refused while TANGLE holds, and free again after', () => {
        const s = fightAt('bw-h1');
        expect(buildCombatViewModel(s).hand.every((c) => !c.play?.freeBlock)).toBe(true);
        const tangled = buildCombatViewModel({ ...s, enemyWords: { ...NO_WORDS, tangle: 1 } });
        expect(tangled.hand.length).toBeGreaterThan(0);
        for (const card of tangled.hand) {
            expect(card.play?.freeBlock).toMatch(/tangled/);
            // A die still pays: the PAID line is not refused by TANGLE.
            expect(card.play?.paidBlock ?? null).toBeNull();
        }
    });
});

describe('the enemy-word chips carry their real kind, die and span', () => {
    const chipsOf = (words: Record<string, unknown>) =>
        buildCombatViewModel({ ...fightAt('bw-h1'), enemyWords: { ...NO_WORDS, ...words } } as CombatEncounterState);

    it('GUARD is a boon, BRITTLE a cut, LEECH a drain, TANGLE and SEIZED control, each in its own colour', () => {
        const vm = chipsOf({ ward: 4, brittle: 2, leech: 1, tangle: 1, undertow: 'mind' });
        const glyph = (side: 'enemy' | 'player', id: string) => (vm[side].effects.find((e) => e.effectId === id)!).glyph;
        expect(glyph('enemy', 'enemy-word-guard')).toMatchObject({ kind: 'statup', color: GLYPH_COLORS.statup });
        expect(glyph('player', 'enemy-word-brittle')).toMatchObject({ kind: 'statdown', color: GLYPH_COLORS.statdown });
        expect(glyph('player', 'enemy-word-leech')).toMatchObject({ kind: 'dot', color: GLYPH_COLORS.dot });
        expect(glyph('player', 'enemy-word-tangle')).toMatchObject({ kind: 'control', color: GLYPH_COLORS.control });
        expect(glyph('player', 'enemy-word-seized')).toMatchObject({ kind: 'control', color: GLYPH_COLORS.control });
    });

    it.each(['heart', 'body', 'mind'] as const)('SEIZED names the %s die it lifts', (die) => {
        const chip = chipsOf({ undertow: die }).player.effects.find((e) => e.effectId === 'enemy-word-seized')!;
        expect(chip.caption).toContain(die.charAt(0).toUpperCase() + die.slice(1));
        expect(effectChipA11y(chip)).toContain(chip.caption!);
    });

    it('each chip says how long it lasts, not always "until the foe\'s next turn"', () => {
        const vm = chipsOf({ ward: 4, brittle: 2, leech: 1, tangle: 1, undertow: 'body' });
        const a11y = (side: 'enemy' | 'player', id: string) => effectChipA11y(vm[side].effects.find((e) => e.effectId === id)!);
        expect(a11y('enemy', 'enemy-word-guard')).toContain("until the foe's next turn");
        expect(a11y('player', 'enemy-word-brittle')).toContain("drops by 1 at the end of the foe's turn");
        expect(a11y('player', 'enemy-word-tangle')).toContain('until that many cards are paid for, or your turn ends');
        expect(a11y('player', 'enemy-word-seized')).toContain('until your next roll');
        expect(a11y('player', 'enemy-word-leech')).toContain('drops by 1 each turn');
    });
});

describe('the FREE shortfall belongs to the SACRIFICE floor alone', () => {
    const TITHE: Card = {
        id: 'ew-sacrifice', name: 'ew-sacrifice', color: 'any', description: 'A sacrifice fixture.',
        tier: 1, rank: 1, cardType: 'skill', targetType: 'enemy',
        program: {
            free: { text: 'SACRIFICE 2, DEAL 7', run: (c) => { c.sacrifice(2); c.deal(7); } },
            paid: { text: 'SACRIFICE 4, DEAL 16', run: (c) => { c.sacrifice(4); c.deal(16); } },
        },
    };
    beforeAll(() => registerSandboxCards([TITHE]));
    afterAll(() => clearSandboxCards());

    const base = (): CombatEncounterState => {
        const s = fightAt('bw-h1');
        return { ...s, hand: [{ uid: 'h0', cardId: 'ew-sacrifice' }], player: { ...s.player, health: 2 } };
    };

    it('at the floor with no TANGLE: the refusal and its shortfall agree', () => {
        const vm = programPlayVM(base(), 'h0', 'ew-sacrifice');
        expect(vm.freeBlock).toBeTruthy();
        expect(vm.freeShortfall).not.toBeNull();
    });

    it('under TANGLE the refusal is TANGLE, so no SACRIFICE is owed', () => {
        const vm = programPlayVM({ ...base(), enemyWords: { ...NO_WORDS, tangle: 1 } }, 'h0', 'ew-sacrifice');
        expect(vm.freeBlock).toMatch(/tangled/);
        expect(vm.freeShortfall).toBeNull();
    });

    it('the PAID shortfall too: a shut curfew is the refusal, so no SACRIFICE is owed', () => {
        const open = programPlayVM(base(), 'h0', 'ew-sacrifice');
        expect(open.paidShortfall).not.toBeNull();
        const shut = programPlayVM({ ...base(), enemyRiders: { curfew: 1, played: 1 } }, 'h0', 'ew-sacrifice');
        expect(shut.paidBlock).toMatch(/curfew/);
        expect(shut.paidShortfall).toBeNull();
        expect(shut.paidDiscard).toBeNull();
    });
});

describe('the Lightless Brother\'s NAMES stand on his side as a counter', () => {
    it('shows the names read, on the VERSE state, as Names and never as Verse', () => {
        const s = asFoe(fightAt('bw-l1'), 'lightless-brother');
        expect(buildCombatViewModel(s).enemy.effects.some((e) => e.effectId === 'enemy-counter-names')).toBe(false);
        const vm = buildCombatViewModel({ ...s, enemyRiders: { verse: 3 } });
        const chip = vm.enemy.effects.find((e) => e.effectId === 'enemy-counter-names')!;
        expect(chip).toMatchObject({ intensity: 3, glyph: { label: 'Names', color: GLYPH_COLORS.dot } });
        expect(chip.caption).toBe('3 names read over the font');
        expect(chip.gloss).toMatch(/The Youngest Name Last hits for each, then clears them/);
        expect(effectChipA11y(chip)).toContain('until The Youngest Name Last clears them');
        expect(vm.enemy.effects.some((e) => e.effectId === 'enemy-counter-verse')).toBe(false);
        expect(vm.player.effects.some((e) => e.effectId.startsWith('enemy-counter-'))).toBe(false);
        const one = buildCombatViewModel({ ...s, enemyRiders: { verse: 1 } }).enemy.effects
            .find((e) => e.effectId === 'enemy-counter-names')!;
        expect(one.caption).toBe('1 name read over the font');
    });
});

describe('the Beaconward\'s SIGNAL stands on his side as a counter', () => {
    it('shows from the first turn, 0 included, with the dice paid this turn toward it', () => {
        const s = asFoe(fightAt('bw-l1'), 'beaconward');
        const chip = (st: CombatEncounterState) =>
            buildCombatViewModel(st).enemy.effects.find((e) => e.effectId === 'enemy-counter-signal');
        expect(chip(s)).toMatchObject({ intensity: 0, glyph: { label: 'Signal', color: GLYPH_COLORS.dot } });
        expect(chip(s)!.caption).toBe('0 of 3 dice paid this turn');
        const lit = chip({ ...s, enemyRiders: { signal: 2, paidDice: 2 } })!;
        expect(lit.intensity).toBe(2);
        expect(lit.caption).toBe('2 of 3 dice paid this turn');
        expect(chip({ ...s, enemyRiders: { paidDice: 5 } })!.caption).toBe('3 of 3 dice paid this turn');
        expect(lit.gloss).toMatch(/Pay 3 or more dice in a turn and SIGNAL rises 1/);
        expect(effectChipA11y(lit)).toContain('until Fire on the Stair clears it');
        const vm = buildCombatViewModel({ ...s, enemyRiders: { signal: 2 } });
        expect(vm.player.effects.some((e) => e.effectId === 'enemy-counter-signal')).toBe(false);
        // A foe with no SIGNAL shows none.
        expect(chip(asFoe(fightAt('bw-l1'), 'lightless-brother'))).toBeUndefined();
    });
});
