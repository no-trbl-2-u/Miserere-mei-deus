/**
 * What a hazard card says it does, checked against what it does.
 *
 * Every card a hazard or a puzzle can deal is applied in the engine, free and
 * with a die, and the change to the hand and the dice is compared with what
 * its effect list predicts. READ THE WIND runs with no ✕, one and two, which
 * is where its added die appears and goes. The words, the close-up sentences
 * and the spoken labels are all drawn from that one list.
 */

import { describe, expect, it } from '@jest/globals';

import {
    applyHazardCard,
    createHazardSession,
    finishHazardRolling,
    getHazardCardDef,
    HAZARD_CRACK_CARD,
    HAZARD_DECK,
    HAZARD_PUZZLE_CARD_POOL,
    hazardStarterBag,
    powerHazardCard,
    selectHazardRoute,
    stageHazardCard,
} from '@mechanics';
import type { HazardCardDef, HazardDieKind, HazardSessionState } from '@mechanics';

import {
    cardVMFromId,
    hazardCardEffects,
    hazardEffectSentences,
    hazardEffectSpoken,
    hazardEffectWords,
    hazardHandCardSpokenLabel,
    hazardStagedCardSpokenLabel,
    type HazardCardEffect,
    type HazardCardEffectKind,
    type HazardCardVM,
} from '@/state/presenters/hazard.engine';

const BAG = hazardStarterBag();
const FACES: HazardDieKind[] = ['purple', 'gold', 'purple', 'gold'];
const ALL_KINDS: HazardCardEffectKind[] = ['draw', 'convert', 'gainDie', 'reroll', 'recast'];

/** Every card a hazard or puzzle can deal: the deck (puzzle-only cards included), the puzzle pool and CRACK. */
const DEALT: HazardCardDef[] = [
    ...new Map(
        [...HAZARD_DECK, ...HAZARD_PUZZLE_CARD_POOL.map(getHazardCardDef), HAZARD_CRACK_CARD].map((d) => [d.id, d]),
    ).values(),
];

type DieSpec = { id: string | null; kind: HazardDieKind | '*'; state: 'available' | 'spent' };

/** A playing board holding one card, `hexes` ✕ dice first, then a red and a blue die and a die for the card. */
function boardWith(def: HazardCardDef, hexes: number): HazardSessionState {
    const base = finishHazardRolling(selectHazardRoute(createHazardSession(7, BAG, 'cracked-cliff'), 'risk', BAG));
    const dice = [
        ...Array.from({ length: hexes }, (_, i) => ({ id: `x${i}`, kind: 'hex' as const, state: 'available' as const })),
        { id: 'r', kind: 'red' as const, state: 'available' as const },
        { id: 'b', kind: 'blue' as const, state: 'available' as const },
        { id: 'pw', kind: def.kind, state: 'available' as const },
    ];
    return {
        ...base,
        hand: [{ uid: 'card', cardId: def.id, dieId: null }],
        play: [],
        dice,
        drawPile: ['haul', 'grip', 'scram', 'leap', 'haul', 'grip'],
        rerollFaces: FACES.slice(),
    };
}

/** What the list says the dice become, from the board just before the card is applied. */
function predictDice(before: HazardSessionState, effects: readonly HazardCardEffect[]): DieSpec[] {
    let dice: DieSpec[] = before.dice.map((d) => ({ id: d.id, kind: d.kind, state: d.state }));
    const faces = FACES.slice();
    for (const fx of effects) {
        if (fx.kind === 'convert') {
            const hexes = dice.filter((d) => d.kind === 'hex' && d.state === 'available');
            const turned = fx.all ? hexes : hexes.slice(0, fx.count);
            dice = dice.map((d) => (turned.includes(d) ? { ...d, kind: fx.die ?? 'gold' } : d));
            if (fx.all && hexes.length <= 1) {
                dice.push(...Array.from({ length: fx.count }, () => ({ id: null, kind: fx.die ?? 'gold', state: 'available' as const })));
            }
        } else if (fx.kind === 'recast') {
            dice = dice.map((d) => (d.state === 'available' ? { id: null, kind: '*', state: 'available' } : d));
        } else if (fx.kind === 'gainDie') {
            dice.push(...Array.from({ length: fx.count }, () => ({ id: null, kind: fx.die ?? ('*' as const), state: 'available' as const })));
        } else if (fx.kind === 'reroll') {
            let budget = fx.count;
            dice = dice.map((d) => {
                if (d.state !== 'available' || budget <= 0) return d;
                budget -= 1;
                const face = faces.shift();
                return face === undefined ? d : { ...d, kind: face };
            });
        }
    }
    return dice;
}

function expectDiceMatch(before: HazardSessionState, after: HazardSessionState, predicted: DieSpec[], where: string) {
    const beforeIds = new Set(before.dice.map((d) => d.id));
    expect({ where, n: after.dice.length }).toEqual({ where, n: predicted.length });
    after.dice.forEach((die, i) => {
        const want = predicted[i];
        if (want.id === null) expect({ where, i, fresh: !beforeIds.has(die.id) }).toEqual({ where, i, fresh: true });
        else expect({ where, i, id: die.id }).toEqual({ where, i, id: want.id });
        if (want.kind !== '*') expect({ where, i, kind: die.kind }).toEqual({ where, i, kind: want.kind });
        expect({ where, i, state: die.state }).toEqual({ where, i, state: want.state });
    });
}

describe('hazard card effects match the engine (A1)', () => {
    it('covers every card a hazard or puzzle can deal', () => {
        expect(DEALT.map((d) => d.id)).toEqual(expect.arrayContaining([...HAZARD_PUZZLE_CARD_POOL, 'crack', 'pole', 'blessing']));
    });

    for (const def of DEALT) {
        for (const powered of [false, true]) {
            for (const hexes of [0, 1, 2]) {
                const where = `${def.id} ${powered ? 'with a die' : 'free'}, ${hexes} ✕`;
                it(where, () => {
                    let s = stageHazardCard(boardWith(def, hexes), 'card', BAG);
                    if (powered) s = powerHazardCard(s, 'card', 'pw', BAG);
                    const effects = hazardCardEffects(def, powered && !def.dead);
                    const after = applyHazardCard(s, 'card', BAG);
                    const drawn = effects.filter((fx) => fx.kind === 'draw').reduce((n, fx) => n + fx.count, 0);
                    expect({ where, drawn: after.hand.length - s.hand.length }).toEqual({ where, drawn });
                    expectDiceMatch(s, after, predictDice(s, effects), where);
                });
            }
        }
    }

    it('uses every effect kind the presenter knows', () => {
        const seen = new Set(DEALT.flatMap((d) => [...hazardCardEffects(d, false), ...hazardCardEffects(d, true)]).map((fx) => fx.kind));
        expect([...seen].sort()).toEqual([...ALL_KINDS].sort());
    });

    it('gives every effect of every card words, a sentence and a spoken line', () => {
        for (const def of DEALT) {
            for (const powered of [false, true]) {
                for (const fx of hazardCardEffects(def, powered)) {
                    expect(hazardEffectWords([fx])).toMatch(/\S/);
                    expect(hazardEffectSentences([fx])).toMatch(/\.$/);
                    expect(hazardEffectSpoken([fx])).not.toContain('✕');
                }
            }
        }
    });

    it('fails on an effect kind with no words', () => {
        const unknown = { ...getHazardCardDef('footing'), effect: 'teleport' } as unknown as HazardCardDef;
        expect(() => hazardCardEffects(unknown, false)).toThrow(/no words/);
    });

    it('prints the short words of the table', () => {
        const words = (id: string) => [cardVMFromId(id).freeEffectLabel, cardVMFromId(id).poweredEffectLabel];
        expect(words('windread')).toEqual(['1 ✕→◆', 'ALL ✕→◆ +◆']);
        expect(words('pawn')).toEqual(['+1 YELLOW DIE', '+1 ◆ DRAW 2']);
        expect(words('breakneck')).toEqual(['DRAW 1', '+1 BLUE DIE']);
        expect(words('headlong')).toEqual(['TURN 1 DIE', '+1 RED DIE']);
        expect(words('stones')).toEqual(['TURN 1 DIE', 'TURN 2 DICE']);
        expect(words('footing')).toEqual(['DRAW 1', 'DRAW 2']);
        expect(words('pole')).toEqual(['RE-CAST', 'RE-CAST +DIE']);
        expect(words('haul')).toEqual([null, null]);
        expect(words('crack')).toEqual([null, null]);
    });

    it('writes the close-up sentences of the design', () => {
        const said = (id: string, powered: boolean) => hazardEffectSentences(hazardCardEffects(getHazardCardDef(id), powered));
        expect(said('windread', true)).toBe('Turns every ✕ yellow. With one or none to turn, adds a yellow die.');
        expect(said('windread', false)).toBe('Turns one ✕ yellow.');
        expect(said('pawn', false)).toBe('Adds a yellow die.');
        expect(said('pawn', true)).toBe('Adds a yellow die. Draws two cards.');
        expect(said('breakneck', true)).toBe('Adds a blue die.');
        expect(said('headlong', true)).toBe('Adds a red die.');
        expect(said('headlong', false)).toBe('Turns your first unspent die to a new face.');
        expect(said('stones', true)).toBe('Turns your first two unspent dice to new faces.');
        expect(said('haul', true)).toBeNull();
    });
});

describe('no card prints an effect that does nothing (A2)', () => {
    it('never prints a zero or an empty effect', () => {
        for (const def of DEALT) {
            const vm = cardVMFromId(def.id);
            for (const label of [vm.freeEffectLabel, vm.poweredEffectLabel]) {
                if (label === null) continue;
                expect({ id: def.id, label }).not.toEqual({ id: def.id, label: expect.stringMatching(/(^|\s)0(\s|$)|^\s*$/) });
            }
            for (const fx of [...vm.freeEffects, ...vm.poweredEffects]) {
                expect({ id: def.id, fx, nothing: fx.count <= 0 && !fx.all }).toEqual({ id: def.id, fx, nothing: false });
            }
        }
    });
});

describe('spoken card labels name each effect (A3)', () => {
    const staged = (id: string, dieId: string | null): HazardCardVM => ({ ...cardVMFromId(id), poweredByDieId: dieId });

    it('a hand card names both halves, with every effect of each', () => {
        for (const def of DEALT) {
            const vm = cardVMFromId(def.id);
            const label = hazardHandCardSpokenLabel(vm);
            for (const fx of [...vm.poweredEffects, ...vm.freeEffects]) {
                expect({ id: def.id, label }).toEqual({ id: def.id, label: expect.stringContaining(hazardEffectSpoken([fx])) });
            }
        }
        expect(hazardHandCardSpokenLabel(cardVMFromId('pawn'))).toBe(
            'PAWNED BREATH, purple card in hand. Powered: -2 force, -2 escape. Adds a yellow die. Draws two cards. Free: -2 force, -2 escape. Adds a yellow die. ',
        );
    });

    it('a plain number card is said as before', () => {
        const vm = cardVMFromId('haul');
        expect(hazardHandCardSpokenLabel(vm)).toBe(
            `DEAD-MAN HAUL, red card in hand. Powered: ${vm.powered.force} force, 0 escape. Free: ${vm.free.force} force, 0 escape. `,
        );
    });

    it('a staged card names the effects of the half it counts', () => {
        for (const def of DEALT) {
            for (const dieId of [null, 'd1']) {
                const vm = staged(def.id, def.dead ? null : dieId);
                const label = hazardStagedCardSpokenLabel(vm);
                const half = vm.poweredByDieId !== null ? vm.poweredEffects : vm.freeEffects;
                for (const fx of half) {
                    expect({ id: def.id, dieId, label }).toEqual({ id: def.id, dieId, label: expect.stringContaining(hazardEffectSpoken([fx])) });
                }
            }
        }
        expect(hazardStagedCardSpokenLabel(staged('windread', null))).toContain('Turns one blocked die yellow.');
        expect(hazardStagedCardSpokenLabel(staged('windread', 'd1'))).toContain(
            'Turns every blocked die yellow. With one or none to turn, adds a yellow die.',
        );
    });
});
