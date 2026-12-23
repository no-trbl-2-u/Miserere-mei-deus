/**
 * FREE-line marks (`free-face.engine.ts`): every lane card's class is pinned,
 * so a new or reworded card that falls to `waiting` is seen.
 */

import { describe, it, expect } from '@jest/globals';
import { CARD_LANES, getCardById, scaleCardForStats, upgradeCard, type Card } from '@mechanics';

import { programLinesFor } from '../card-program.engine';
import { freeFace, type FreeFace } from '../free-face.engine';

/** Every lane card but the grey starters and the Globals. */
const LANE_CARDS: Card[] = [...new Set(CARD_LANES.filter((l) => l.id !== 'grey').flatMap((l) => l.cardIds))]
    .map((id) => getCardById(id)!)
    .filter((c) => !c.program?.global);

const byName = (name: string): Card => LANE_CARDS.find((c) => c.name === name)!;
const faceOf = (name: string): FreeFace => freeFace(byName(name));

/** A hex or multiplier face as one row: mark, amounts, pilled PAID text. */
function hexRow(face: FreeFace): string | null {
    const pills = 'pills' in face ? face.pills.map((p) => p.text).join(' ') : '';
    if (face.mark === 'multiplier') return `${face.keyword} ${face.amount} -> ${pills}`;
    if (face.mark === 'hex') return `${face.form} ${face.amounts.join(' ')} -> ${pills}`;
    return null;
}

const HEXES: Record<string, string> = {
    Brimming: 'one 4 -> 10',
    Reclaim: 'one 2 -> 6',
    'Spiked Shell': 'one 4 -> 9',
    'Shared Mending': 'one 3 -> 6',
    'Call Back a Kindness': 'one 1 -> 2',
    'Repaid in Kind': 'one 1× -> 2×',
    Cornered: 'either 3 6 -> 6 14',
    'Brace in Rime': 'either 4 8 -> 9 18',
    'What Grace Owes': 'either 3 6 -> 6 12',
    Sanctuary: 'either 3 5 -> 7 11',
    'Stay the Hand': 'either 2 3 -> 5 5',
    'Overflowing Cup': 'either 4 2 -> 9 5',
    'Full Tally': 'DEAL ½ -> =',
    'Raise the Drift': 'GUARD 1× -> 2×',
    'Spite Growth': 'THORNS ½ -> =',
    'Weight of Grace': 'DEAL 1× -> 2×',
    'Spread the Mantle': 'GUARD 1× -> 2×',
    Transfusion: 'both 3 6 -> 5 12',
    // A PAID "+ your X" prints no multiplier, so only the printed amount is pilled.
    'Bristling Blow': 'both 2 ½ -> 4',
    Thornwall: 'both 2 1× -> 3 2×',
    'Mended Wrath': 'both 2 1× -> 4 2×',
    'Cool the Burn': 'both 2 1× -> 4 2×',
    'Purifying Light': 'both 1 2 -> all 5',
};

const WAITING = [
    'Weave the Three', 'Kind Cut', 'Raised Stakes',
    'Call Lightning Twice', 'Stir the Thundersnow', 'Hurl Your Fire', 'Douse the Flames',
    'Spit Fire', 'Hastened Reckoning', 'Scarred Resolve', 'Swelling Grace',
    'Kindled Prayer', 'Deep Well',
];

describe('freeFace over every lane card', () => {
    const faces = LANE_CARDS.map((card) => ({ name: card.name, face: freeFace(card) }));
    const named = (...marks: FreeFace['mark'][]): string[] =>
        faces.filter((f) => marks.includes(f.face.mark)).map((f) => f.name);

    it('splits the 103 into 24 glyph, 43 tile, 23 hex and multiplier, 13 waiting', () => {
        expect(LANE_CARDS).toHaveLength(103);
        expect(named('glyph')).toHaveLength(24);
        expect(named('tile')).toHaveLength(43);
        expect(named('hex', 'multiplier')).toHaveLength(23);
        expect(named('waiting').sort()).toEqual([...WAITING].sort());
    });

    it('names the 23 hex and multiplier cards with their amounts and PAID pills', () => {
        const rows = faces.flatMap((f) => {
            const row = hexRow(f.face);
            return row ? [[f.name, row]] : [];
        });
        expect(Object.fromEntries(rows)).toEqual(HEXES);
    });

    it('puts every pill on the text it names in the PAID line', () => {
        for (const card of LANE_CARDS) {
            const face = freeFace(card);
            if (!('pills' in face)) continue;
            const { paid } = programLinesFor(card);
            for (const pill of face.pills) expect(paid.slice(pill.start, pill.end)).toBe(pill.text);
        }
    });

    it('keeps each card its mark when upgraded and when scaled by stats', () => {
        const kind = (card: Card): string => {
            const face = freeFace(card);
            return face.mark === 'hex' ? `hex ${face.form}` : face.mark;
        };
        const moved: string[] = [];
        for (const card of LANE_CARDS) {
            const variants: Card[] = [scaleCardForStats(card, { heart: 9, body: 9, mind: 9 })];
            for (let up = upgradeCard(card); up; up = upgradeCard(up)) variants.push(up);
            for (const variant of variants) {
                if (kind(variant) !== kind(card)) moved.push(`${variant.id}: ${kind(card)} -> ${kind(variant)}`);
            }
        }
        expect(moved).toEqual([]);
    });
});

describe('freeFace parts', () => {
    it('gives a glyph its keyword and amount as the pill prints them', () => {
        expect(faceOf('Collect the Debt')).toMatchObject({ mark: 'glyph', part: { keyword: 'GUARD', amount: '3' } });
    });

    it.each([
        ['Uneven Trade', ['SACRIFICE', '−4'], ['DEAL', '6']],
        ['Pinpricks', ['SACRIFICE', '−1'], ['SACRIFICE', '−1']],
        ['Feeding Mark', ['VULNERABLE', '+10%'], ['DEAL', '3']],
        ['Grim Resolve', ['GUARD', '3'], ['CONVICTION', '+1']],
        ['Mend the Shell', ['THORNS', '2'], ['HEAL', '2']],
        ['Hedge Strike', ['GUARD', '2'], ['THORNS', '2']],
    ])('splits %s into its two voted halves', (name, ...halves) => {
        const parts = halves.map(([keyword, amount]) => ({ keyword, amount }));
        expect(faceOf(name)).toMatchObject({ mark: 'tile', parts });
    });

    it('gives a tile both keywords in printed order', () => {
        expect(faceOf('Salve')).toMatchObject({
            mark: 'tile',
            parts: [{ keyword: 'HEAL', amount: '2' }, { keyword: 'DRAW', amount: '1' }],
        });
    });

    it('reads a SACRIFICE as a loss and a duration as no third thing', () => {
        expect(faceOf('Shared Wound')).toMatchObject({
            mark: 'tile',
            parts: [{ keyword: 'SACRIFICE', amount: '−3' }, { keyword: 'VULNERABLE', amount: '+20%' }],
        });
    });

    it('marks CONVICTION on a tile', () => {
        expect(faceOf('Binding Vow')).toMatchObject({ parts: [{ keyword: 'SACRIFICE' }, { keyword: 'CONVICTION', amount: '+2' }] });
    });

    it('says the FREE line word for word', () => {
        expect(faceOf('Salve').freeLine).toBe('HEAL 2, DRAW 1');
    });

    it('leaves a grey starter waiting and a Global on its plate', () => {
        expect(freeFace(getCardById('grey-strike')!).mark).toBe('waiting');
        expect(freeFace(getCardById('bp-p-10c')!).mark).toBe('global');
    });
});
