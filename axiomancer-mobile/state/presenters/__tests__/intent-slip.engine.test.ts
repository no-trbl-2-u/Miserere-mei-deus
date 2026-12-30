/**
 * The slip under the foe's sign (344.1, A1 and A2): a name and a line for each
 * kind, the words a move carries with no number for every move of every foe,
 * nothing given away for a DANGER not yet seen or a sign gone dark, and what
 * the foe holds now kept apart from its next move.
 */

import { describe, expect, it } from '@jest/globals';
import {
    ENEMY_REGISTRY, getThreatSequence, hasEnemyPhases, rollEncounterDice, type CombatEncounterState,
} from '@mechanics';

import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { buildCombatViewModel, INTENT_ICONS, NO_DANGERS_SEEN } from '../combat-encounter.engine';
import { holdingLine, intentSlip, intentSlipA11y, type IntentSlipVM } from '../intent-slip.engine';
import { INTENT_SLIP_COPY } from '../intent-slip.copy';

const { combat } = startRealFight(REAL_FIGHT_FIXTURE, { seed: 16 });
const BASE = rollEncounterDice(combat).state;
const NO_WORDS = { ward: 0, brittle: 0, leech: 0 };

function asFoe(slug: keyof typeof ENEMY_REGISTRY): CombatEncounterState {
    const enemy = { ...ENEMY_REGISTRY[slug] };
    return { ...BASE, enemy, threatPhases: getThreatSequence(enemy), currentPhaseIndex: 0 };
}

function slipOf(s: CombatEncounterState, seen: ReadonlySet<string> = NO_DANGERS_SEEN): IntentSlipVM {
    const { intent, holding } = buildCombatViewModel(s, seen).enemy;
    const slip = intentSlip(intent, holding ?? null);
    expect(slip).not.toBeNull();
    return slip!;
}

const PHASED = (Object.keys(ENEMY_REGISTRY) as (keyof typeof ENEMY_REGISTRY)[])
    .filter((slug) => hasEnemyPhases(ENEMY_REGISTRY[slug]));

describe('A1 — a name and a line for each kind', () => {
    it.each(['attack', 'defend', 'status', 'danger', 'unknown'] as const)('%s', (type) => {
        const slip = intentSlip({ type, label: INTENT_ICONS[type].label, moveName: null, words: [] });
        expect(slip!.kind).toBe(INTENT_ICONS[type].label);
        expect(slip!.line.length).toBeGreaterThan(0);
        expect(intentSlipA11y(slip!)).toContain(slip!.line);
    });

    it('a foe on the older badge has no slip', () => {
        expect(intentSlip({ type: 'damage', label: 'ATTACKS' })).toBeNull();
    });
});

describe('A1 — every move of every foe with phases', () => {
    it('there are foes to read', () => { expect(PHASED.length).toBeGreaterThan(10); });

    it.each(PHASED)('%s: no slip holds a digit, seen or not', (slug) => {
        const s = asFoe(slug);
        const names = new Set(s.threatPhases.map((p) => p.enemyMove!.name));
        s.threatPhases.forEach((p, i) => {
            for (const seen of [NO_DANGERS_SEEN, names]) {
                const slip = slipOf({ ...s, currentPhaseIndex: i }, seen);
                expect(JSON.stringify(slip)).not.toMatch(/\d/);
                if (p.enemyMove!.danger && !seen.has(p.enemyMove!.name)) {
                    expect(slip).toMatchObject({ name: '', words: [], line: INTENT_SLIP_COPY.dangerUnseen });
                }
            }
        });
    });

    it('names the words a move carries, in capitals', () => {
        const quay = asFoe('quay-crab');
        const shell = quay.threatPhases.findIndex((p) => p.enemyMove!.name === 'Shell Up');
        expect(slipOf({ ...quay, currentPhaseIndex: shell }).words).toContain('GUARD');
        const words = new Set(PHASED.flatMap((slug) => {
            const s = asFoe(slug);
            return s.threatPhases.flatMap((_p, i) => slipOf({ ...s, currentPhaseIndex: i }).words);
        }));
        for (const w of ['GUARD', 'HEAL', 'TANGLE', 'BARNACLE', 'SEIZED', 'VULNERABLE']) expect([...words]).toContain(w);
    });

    it.each([
        ['Swing', []],
        ['Afterimage', ['GUARD']],
        ['Black Veil', ['GUARD']],
        ['Gut Hook', ['BARNACLE']],
        ['Grasp', ['SEIZED']],
    ])('%s: a word its text calls yours is not one it carries', (name, words) => {
        const slug = PHASED.find((id) => asFoe(id).threatPhases.some((p) => p.enemyMove!.name === name))!;
        const s = asFoe(slug);
        const i = s.threatPhases.findIndex((p) => p.enemyMove!.name === name);
        expect(slipOf({ ...s, currentPhaseIndex: i }, new Set([name])).words).toEqual(words);
    });

    it('names a seen DANGER, and only a DANGER', () => {
        const s = asFoe('quay-crab');
        const i = s.threatPhases.findIndex((p) => p.enemyMove!.danger);
        const name = s.threatPhases[i]!.enemyMove!.name;
        expect(slipOf({ ...s, currentPhaseIndex: i }, new Set([name])).name).toBe(name);
        expect(slipOf({ ...s, currentPhaseIndex: 0 }, new Set([name])).name).toBe('');
    });
});

describe('a sign gone dark gives nothing away', () => {
    it('the Lamplighter in the Dark: UNKNOWN, no name, no words', () => {
        const s = { ...asFoe('lamplighter'), enemyRiders: { lamp: 'dark' as const } };
        s.threatPhases.forEach((_p, i) => {
            expect(slipOf({ ...s, currentPhaseIndex: i })).toMatchObject({ kind: 'UNKNOWN', name: '', words: [] });
        });
    });
});

describe('A2 — what the foe holds now', () => {
    it('an armed clause shows apart from the next move, unnumbered', () => {
        const s = { ...asFoe('quay-crab'), enemyWords: { ...NO_WORDS, ward: 6, unbroken: { barnacle: 1 } } };
        const slip = slipOf(s);
        expect(slip.holding).toBe('Held now: a BARNACLE if its GUARD holds.');
        expect(slip.line).not.toContain('BARNACLE');
    });

    it('nothing once the GUARD is broken, or with no clause', () => {
        const s = asFoe('quay-crab');
        expect(slipOf({ ...s, enemyWords: { ...NO_WORDS, ward: 0, unbroken: { barnacle: 1 } } }).holding).toBeNull();
        expect(slipOf({ ...s, enemyWords: { ...NO_WORDS, ward: 6 } }).holding).toBeNull();
    });

    it('names each thing a clause can pay', () => {
        expect(holdingLine({ damage: 4, hits: 2 })).toBe('Held now: a hit if its GUARD holds.');
        expect(holdingLine({ shock: 1, barnacle: 1 })).toBe('Held now: SHOCK and a BARNACLE if its GUARD holds.');
        expect(holdingLine({})).toBeNull();
    });
});
