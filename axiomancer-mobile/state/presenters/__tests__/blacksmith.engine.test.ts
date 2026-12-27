/**
 * Blacksmith presenter VM tests. The bench lays all four dice open, six faces
 * each: a face that can be worked stands (`work` names the trade), a flat one
 * does nothing and says why aloud. These hold that to the engine's own answer
 * for every die there can be, and pin the strip, the offers' LOUD reasons and
 * the words and numbers of the bill at the foot.
 */

import { describe, expect, it } from '@jest/globals';
import {
    createBlacksmithSession,
    beginBlacksmith,
    honeBlacksmith,
    temperBlacksmith,
    swapBlacksmith,
    undoBlacksmith,
    settleBlacksmith,
    chooseBlacksmithCardUpgrade,
    pickBlacksmithCardUpgrade,
    blacksmithCardUpgradeRefusal,
    chooseBlacksmithIron,
    pickBlacksmithIronWeapon,
    confirmBlacksmithIron,
    getCardById,
    getEquipmentPieceById,
    concreteDefaultRail,
    dieGearMissFaces,
    dieSpecialCap,
    validateDieGear,
    BLACKSMITH_WITNESS_VARIANTS,
    ANVIL_VERB_PRICING,
    DIE_GEAR_COLORS,
    type BlacksmithSession,
    type DieGearColor,
} from '@mechanics';

import {
    selectBlacksmithVM,
    selectHasActiveBlacksmith,
    withBenchTap,
    type BenchTaps,
    type BlacksmithDieVM,
} from '@/state/presenters/blacksmith.engine';
import { BLACKSMITH_SMITH_LINE, BLACKSMITH_SMITH_LINES } from '@/state/presenters/blacksmith.copy';

/** A local fixture: the shipped variant list is empty (EQ4a); the swap path is still generic. */
const FIXTURE_VARIANT = {
    id: 'fixture-heart-wide-mana',
    name: 'Fixture Fitting',
    gear: { dieColor: 'heart', specialFaces: 1, manaFaces: 3 },
} as const;

function forging(budget: number, variants = [] as const): BlacksmithSession {
    return beginBlacksmith(createBlacksmithSession(1, concreteDefaultRail(), budget, variants as never));
}

/** A bench whose `color` die has this many BOON and MANA faces; the other dice are the default ones. */
function benchOf(color: DieGearColor, specialFaces: number, manaFaces: number, budget = 100): BlacksmithSession {
    const rail = { ...concreteDefaultRail(), [color]: { dieColor: color, specialFaces, manaFaces } };
    return beginBlacksmith(createBlacksmithSession(1, rail, budget));
}

function dieOf(s: BlacksmithSession, color: DieGearColor, taps: BenchTaps = {}): BlacksmithDieVM {
    return selectBlacksmithVM({ blacksmith: { session: s } }, taps).dice.find((d) => d.color === color)!;
}

const kinds = (die: BlacksmithDieVM) => die.faces.map((f) => f.kind).join(' ');

/** Every die the engine allows: each colour with every legal count of BOON and MANA faces. */
const EVERY_DIE = DIE_GEAR_COLORS.flatMap((color) =>
    [0, 1, 2].flatMap((special) => [0, 1, 2, 3, 4, 5].map((mana) => ({ color, special, mana }))))
    .filter(({ color, special, mana }) =>
        validateDieGear({ dieColor: color, specialFaces: special, manaFaces: mana }, color) === null);

describe('selectHasActiveBlacksmith', () => {
    it('is false with no session and true with one', () => {
        expect(selectHasActiveBlacksmith({ blacksmith: { session: null } })).toBe(false);
        expect(
            selectHasActiveBlacksmith({ blacksmith: { session: forging(10) } }),
        ).toBe(true);
    });
});

describe('the faces on the bench', () => {
    it('lays all four dice open, six faces each: BOON, then MANA, then MISS', () => {
        const vm = selectBlacksmithVM({ blacksmith: { session: forging(100) } });
        expect(vm.dice.map((d) => d.color)).toEqual(['heart', 'body', 'mind', 'wild']);
        expect(vm.dice.map((d) => d.label)).toEqual(['HEART', 'BODY', 'MIND', 'WILD']);
        for (const { color, special, mana } of EVERY_DIE) {
            const s = benchOf(color, special, mana);
            expect(kinds(dieOf(s, color)).split(' ')).toEqual([
                ...Array(special).fill('BOON'),
                ...Array(mana).fill('MANA'),
                ...Array(dieGearMissFaces(s.rail[color])).fill('MISS'),
            ]);
        }
    });

    it.each([100, ANVIL_VERB_PRICING.temper, ANVIL_VERB_PRICING.hone, 0])(
        'stands a face exactly when the engine takes its trade, on every die there can be, with %i shillings',
        (budget) => {
            // 15 for each of the three stance dice, 11 for the wild one.
            expect(EVERY_DIE).toHaveLength(56);
            for (const { color, special, mana } of EVERY_DIE) {
                const s = benchOf(color, special, mana, budget);
                const taken = {
                    hone: honeBlacksmith(s, color).work.length === 1,
                    temper: temperBlacksmith(s, color).work.length === 1,
                };
                dieOf(s, color).faces.forEach((face, place) => {
                    const last = place === 5;
                    const at = `${color} ${special}/${mana} face ${place} ${face.kind}`;
                    const expected = face.kind === 'MANA' && taken.temper ? 'temper'
                        : face.kind === 'MISS' && !last && taken.hone ? 'hone' : null;
                    expect([at, face.work]).toEqual([at, expected]);
                    // The one dark face that must stay is the last.
                    expect([at, face.nailed]).toEqual([at, last]);
                });
            }
        },
    );

    it('says each face aloud: its die, its place, what it is, and what a tap does and costs', () => {
        const label = (s: BlacksmithSession, color: DieGearColor, place: number) => dieOf(s, color).faces[place]!.a11yLabel;
        const s = forging(100);
        expect(label(s, 'heart', 0)).toBe('HEART die, face 1 of 6, BOON. Finished.');
        expect(label(s, 'heart', 1)).toBe('HEART die, face 2 of 6, MANA. Tap to temper it to BOON for 5 shillings.');
        expect(label(s, 'heart', 3)).toBe('HEART die, face 4 of 6, MISS. Tap to hone it to MANA for 3 shillings.');
        expect(label(s, 'heart', 5)).toBe('HEART die, face 6 of 6, MISS. This one must stay.');
        // The wild die holds one BOON and has it, so its MANA lies flat.
        expect(label(s, 'wild', 1)).toBe('WILD die, face 2 of 6, MANA. Lies flat: the gold die is capped at 1 BOON face.');
    });

    it('says why aloud when the purse is what lays a face flat', () => {
        const poor = dieOf(forging(1), 'heart').faces;
        expect(poor[1]!.a11yLabel).toMatch(/Lies flat: costs 5 SHILLINGS\b.*cover/);
        expect(poor[3]!.a11yLabel).toMatch(/Lies flat: costs 3 SHILLINGS\b.*cover/);
        // The nailed face stays for its own reason, whatever the purse.
        expect(poor[5]!.a11yLabel).toBe('HEART die, face 6 of 6, MISS. This one must stay.');
    });

    it('gives each die a hole for every BOON it takes, and fills them', () => {
        for (const { color, special, mana } of EVERY_DIE) {
            const die = dieOf(benchOf(color, special, mana), color);
            expect(die.holes).toBe(dieSpecialCap(color));
            expect(die.filled).toBe(special);
        }
        expect(dieOf(forging(100), 'heart').holesA11y).toBe('1 of 2 BOON faces made');
        expect(dieOf(forging(100), 'wild').holesA11y).toBe('1 of 1 BOON face made');
    });
});

describe('where a worked face lies', () => {
    /** Works the bench by taps, the way the screen does, and keeps the record it keeps. */
    function tapped(steps: readonly ['hone' | 'temper', number][], start = forging(100), kept: BenchTaps = {}) {
        let s = start;
        let taps = kept;
        for (const [verb, place] of steps) {
            taps = withBenchTap(taps, s, 'heart', place);
            s = verb === 'hone' ? honeBlacksmith(s, 'heart') : temperBlacksmith(s, 'heart');
        }
        return { s, taps };
    }

    it('turns over the face that was tapped, and no other', () => {
        const { s, taps } = tapped([['hone', 4], ['temper', 2]]);
        expect(kinds(dieOf(s, 'heart', taps))).toBe('BOON MANA BOON MISS MANA MISS');
        // The dice nobody touched lie as they came.
        expect(kinds(dieOf(s, 'body', taps))).toBe('BOON MANA MANA MISS MISS MISS');
    });

    it('turns the face back when its work is taken back, and gives the next tap its place', () => {
        const { s, taps } = tapped([['hone', 3], ['hone', 4]]);
        const undone = undoBlacksmith(s, 'heart');
        expect(kinds(dieOf(undone, 'heart', taps))).toBe('BOON MANA MANA MANA MISS MISS');
        const again = tapped([['temper', 3]], undone, taps);
        expect(kinds(dieOf(again.s, 'heart', again.taps))).toBe('BOON MANA MANA BOON MISS MISS');
    });

    it('takes the first face that fits for a work with no tap on record, and still honours the next tap', () => {
        const before = honeBlacksmith(forging(100), 'heart');
        expect(kinds(dieOf(before, 'heart'))).toBe('BOON MANA MANA MANA MISS MISS');
        const { s, taps } = tapped([['temper', 2]], before);
        expect(kinds(dieOf(s, 'heart', taps))).toBe('BOON MANA BOON MANA MISS MISS');
    });

    it('lays a new fitting out afresh, and works on from there', () => {
        const start = honeBlacksmith(forging(100, [FIXTURE_VARIANT] as never), 'heart');
        const fitted = swapBlacksmith(start, FIXTURE_VARIANT.id);
        expect(kinds(dieOf(fitted, 'heart'))).toBe('BOON MANA MANA MANA MISS MISS');
        const { s, taps } = tapped([['temper', 3]], fitted);
        expect(kinds(dieOf(s, 'heart', taps))).toBe('BOON MANA MANA BOON MISS MISS');
    });

    it('never turns the nailed face, whatever the record says', () => {
        const s = honeBlacksmith(forging(100), 'heart');
        expect(kinds(dieOf(s, 'heart', { heart: [5] }))).toBe('BOON MANA MANA MANA MISS MISS');
    });

    it('keeps every place in step with the engine\'s counts through any run of taps', () => {
        let s = forging(100);
        let taps: BenchTaps = {};
        for (let step = 0; step < 40; step += 1) {
            const color = DIE_GEAR_COLORS[(step * 7) % 4]!;
            const standing = dieOf(s, color, taps).faces.flatMap((f, place) => (f.work ? [{ place, work: f.work }] : []));
            const pick = standing[(step * 5) % Math.max(1, standing.length)];
            if (step % 6 === 5 || !pick) s = undoBlacksmith(s, color);
            else {
                taps = withBenchTap(taps, s, color, pick.place);
                s = pick.work === 'hone' ? honeBlacksmith(s, color) : temperBlacksmith(s, color);
            }
            expect(s.phase).toBe('forging');
            for (const c of DIE_GEAR_COLORS) {
                const { faces } = dieOf(s, c, taps);
                expect(faces.filter((f) => f.kind === 'BOON')).toHaveLength(s.rail[c].specialFaces);
                expect(faces.filter((f) => f.kind === 'MANA')).toHaveLength(s.rail[c].manaFaces);
                expect(faces[5]!.kind).toBe('MISS');
            }
        }
    });
});

describe('the strip of trades', () => {
    const strip = (s: BlacksmithSession) => selectBlacksmithVM({ blacksmith: { session: s } }).trades;

    it('shows both trades at the engine\'s prices', () => {
        expect(strip(forging(100))).toEqual([
            { verb: 'hone', price: ANVIL_VERB_PRICING.hone, short: false, finished: false, a11yLabel: 'Hone a MISS face to MANA: 3 shillings' },
            { verb: 'temper', price: ANVIL_VERB_PRICING.temper, short: false, finished: false, a11yLabel: 'Temper a MANA face to BOON: 5 shillings' },
        ]);
    });

    it('marks a price the purse can\'t cover, one trade at a time', () => {
        expect(strip(forging(5)).map((t) => t.short)).toEqual([false, false]);
        expect(strip(forging(4)).map((t) => t.short)).toEqual([false, true]);
        expect(strip(forging(2)).map((t) => t.short)).toEqual([true, true]);
        expect(strip(forging(2))[0]!.a11yLabel).toBe('Hone a MISS face to MANA: 3 shillings, more than you have left');
    });

    it('is finished with a trade once no die can take it', () => {
        const full = concreteDefaultRail();
        for (const color of DIE_GEAR_COLORS) full[color] = { dieColor: color, specialFaces: dieSpecialCap(color), manaFaces: 2 };
        const s = beginBlacksmith(createBlacksmithSession(1, full, 100));
        expect(strip(s).map((t) => t.finished)).toEqual([false, true]);
        for (const color of DIE_GEAR_COLORS) full[color] = { ...full[color], manaFaces: 5 - full[color].specialFaces };
        expect(strip(beginBlacksmith(createBlacksmithSession(1, full, 100))).map((t) => t.finished)).toEqual([true, true]);
    });
});

describe('the smith and his offers', () => {
    it('each Act 1 village has its own smith, read off the node the player stands on', () => {
        for (const nodeId of ['bw-t4', 'bw-m5', 'cw-18', 'bc-12', 'ld-14']) {
            const at = (currentNode: string) => selectBlacksmithVM({
                blacksmith: { session: forging(100) },
                world: { currentMap: { currentNode } },
            });
            expect(at(nodeId).smithLine).toBe(BLACKSMITH_SMITH_LINES[nodeId]);
            expect(at(nodeId).smithLine).not.toContain('[content]');
        }
        expect(BLACKSMITH_SMITH_LINES['bw-t4']).toMatch(/^Osric Kell says, /);
        expect(selectBlacksmithVM({
            blacksmith: { session: forging(100) },
            world: { currentMap: { currentNode: 'mw-3' } },
        }).smithLine).toBe(BLACKSMITH_SMITH_LINE);
    });

    it('the shipped anvil offers no swap, and the smith\'s line says what it should', () => {
        expect(BLACKSMITH_WITNESS_VARIANTS).toEqual([]);
        const vm = selectBlacksmithVM({ blacksmith: { session: forging(100, BLACKSMITH_WITNESS_VARIANTS as never) } });
        expect(vm.swaps).toHaveLength(0);
        expect(vm.smithLine).toBe(BLACKSMITH_SMITH_LINE);
        expect(vm.smithLine).not.toMatch(/CONVICTION/);
        expect(vm.dice[0]).not.toHaveProperty('specialConviction');
    });

    it('presents an affordable swap offer for a local variant', () => {
        const vm = selectBlacksmithVM({
            blacksmith: { session: forging(100, [FIXTURE_VARIANT] as never) },
        });
        expect(vm.swaps).toHaveLength(1);
        const swap = vm.swaps[0]!;
        expect(swap.offer.verb).toBe('swap');
        expect(swap.offer.id).toBe(`swap:${FIXTURE_VARIANT.id}`);
        expect(swap.offer.enabled).toBe(true);
    });

    it('disables the swap offer when the wallet cannot cover it', () => {
        const vm = selectBlacksmithVM({
            blacksmith: { session: forging(1, [FIXTURE_VARIANT] as never) },
        });
        const swap = vm.swaps[0]!;
        expect(swap.offer.enabled).toBe(false);
        expect(swap.offer.reason).toMatch(/cover/i);
    });
});

/**
 * The forge prices in SHILLINGS. `◆` is the combat board's CONVICTION glyph,
 * so a forge price printed with it would read as costing a combat resource.
 */
describe('FE-023: forge prices carry the shilling suffix, never the conviction glyph', () => {
    it('an unaffordable offer states its price in shillings', () => {
        const vm = selectBlacksmithVM({ blacksmith: { session: forging(1) } });
        const dark = vm.dice.find((d) => d.color === 'heart')!.faces[3]!;
        expect(dark.work).toBeNull();
        expect(dark.a11yLabel).toMatch(/costs \d+ SHILLINGS\b/);
        expect(dark.a11yLabel).not.toContain('\u25C6');
    });

    it('no view-model string carries the conviction glyph', () => {
        const vm = selectBlacksmithVM({ blacksmith: { session: forging(500) } });
        expect(JSON.stringify(vm)).not.toContain('\u25C6');
    });
});

describe('card upgrade VM (Phase UP1e)', () => {
    const DECK = ['grey-strike', 'grey-strike', 'grey-ward'];
    const withDeck = (budget: number): BlacksmithSession =>
        beginBlacksmith(createBlacksmithSession(1, concreteDefaultRail(), budget, [], DECK));

    it('offers the upgrade at the anvil price, with the engine reason when greyed', () => {
        const open = selectBlacksmithVM({ blacksmith: { session: withDeck(20) } }).cardUpgrade!;
        expect(open.price).toBe(ANVIL_VERB_PRICING.upgrade);
        expect(open.enabled).toBe(true);
        const poor = selectBlacksmithVM({ blacksmith: { session: withDeck(1) } }).cardUpgrade!;
        expect(poor.enabled).toBe(false);
        expect(poor.reason).toBe(blacksmithCardUpgradeRefusal(withDeck(1)));
    });

    it('hands the picker one row per upgradable card, and the bill names the upgrade', () => {
        let s = chooseBlacksmithCardUpgrade(withDeck(20));
        const rows = selectBlacksmithVM({ blacksmith: { session: s } }).upgradeRows!;
        expect(rows.map((r) => [r.cardId, r.count])).toEqual([['grey-strike', 2], ['grey-ward', 1]]);
        s = pickBlacksmithCardUpgrade(s, 'grey-ward');
        const vm = selectBlacksmithVM({ blacksmith: { session: s } });
        expect(vm.upgradeRows).toBeNull();
        expect(vm.bill.lines).toEqual([{
            id: 'card',
            text: `${getCardById('grey-ward')!.name} to ${getCardById('grey-ward+')!.name}`,
            cost: ANVIL_VERB_PRICING.upgrade,
            count: '',
            color: null,
            cardId: 'grey-ward+',
            pieceId: null,
            a11yLabel: `${getCardById('grey-ward')!.name} to ${getCardById('grey-ward+')!.name}: 5 shillings`,
            undoA11y: 'Take back the card upgrade, 5 shillings back',
        }]);
    });
});

describe('the refusal VM', () => {
    it('is null while the smith works and carries his words when he refuses', () => {
        const worked = honeBlacksmith(forging(100), 'heart');
        expect(selectBlacksmithVM({ blacksmith: { session: worked } }).refusal).toBeNull();
        const refused = temperBlacksmith(worked, 'wild');
        const vm = selectBlacksmithVM({ blacksmith: { session: refused } });
        expect(vm.phase).toBe('card');
        expect(vm.refusal).toEqual({
            title: refused.card!.title,
            body: refused.card!.body,
            reason: refused.card!.reason,
        });
        // What was bought before the refusal still stands on the bill.
        expect(vm.bill.lines.map((l) => l.id)).toEqual(['heart']);
    });
});

describe('the bill VM', () => {
    const HOOK = 'weapon-boat-breakers-hook';
    const BLADE = { weaponId: 'weapon-siphoning-blade', name: 'Siphoning Blade', worn: true };
    const billOf = (s: BlacksmithSession) => selectBlacksmithVM({ blacksmith: { session: s } }).bill;

    it('is empty and says LEAVE with nothing bought, and again once all of it is taken back', () => {
        const empty = {
            lines: [],
            total: 0,
            openA11y: 'The bill, 0 shillings. Tap to open it.',
            foldA11y: 'Fold the bill',
            buttonLabel: 'LEAVE', buttonA11y: 'Leave the anvil. Nothing bought.',
        };
        expect(billOf(forging(100))).toEqual(empty);
        expect(billOf(undoBlacksmith(honeBlacksmith(forging(100), 'heart'), 'heart'))).toEqual(empty);
        expect(selectBlacksmithVM({ blacksmith: { session: null } }).bill).toEqual(empty);
    });

    it('counts a die\'s works in words, one or many, and its cross names the last', () => {
        let s = honeBlacksmith(forging(100, [FIXTURE_VARIANT] as never), 'heart');
        expect(billOf(s).lines[0]).toEqual({
            id: 'heart',
            text: 'Heart, 1 hone',
            cost: 3,
            count: 'x1',
            color: 'heart',
            cardId: null,
            pieceId: null,
            a11yLabel: 'Heart, 1 hone: 3 shillings',
            undoA11y: 'Take back the last hone on the heart die, 3 shillings back',
        });
        s = temperBlacksmith(honeBlacksmith(s, 'heart'), 'heart');
        expect(billOf(s).lines[0]).toMatchObject({
            text: 'Heart, 2 hones, 1 temper',
            cost: 11,
            count: 'x3',
            undoA11y: 'Take back the last temper on the heart die, 5 shillings back',
        });
        s = swapBlacksmith(s, FIXTURE_VARIANT.id);
        expect(billOf(s).lines[0]).toMatchObject({
            text: 'Heart, 2 hones, 1 temper, 1 new fitting',
            cost: 19,
            count: 'x4',
            undoA11y: 'Take back the last new fitting on the heart die, 8 shillings back',
        });
    });

    it('names both weapons on the iron\'s line and wears the new one\'s picture', () => {
        const start = beginBlacksmith(createBlacksmithSession(1, concreteDefaultRail(), 50, [], [], {
            pieceId: HOOK, price: 40, carried: false, weapons: [BLADE],
        }));
        const s = confirmBlacksmithIron(
            pickBlacksmithIronWeapon(chooseBlacksmithIron(start), BLADE.weaponId, BLADE.worn),
        );
        const text = `${getEquipmentPieceById(HOOK)!.name} for your ${BLADE.name}`;
        expect(billOf(s).lines).toEqual([{
            id: 'iron',
            text,
            cost: 40,
            count: '',
            color: null,
            cardId: null,
            pieceId: HOOK,
            a11yLabel: `${text}: 40 shillings`,
            undoA11y: 'Take back the weapon trade, 40 shillings back',
        }]);
    });

    it('puts the total on the button, and the purse shows what is left after it', () => {
        const s = temperBlacksmith(honeBlacksmith(forging(100), 'mind'), 'body');
        const vm = selectBlacksmithVM({ blacksmith: { session: s } });
        expect(vm.bill.lines.map((l) => l.id)).toEqual(['body', 'mind']);
        expect(vm.bill.total).toBe(8);
        expect(vm.bill.buttonLabel).toBe('PAY 8 AND GO');
        expect(vm.bill.buttonA11y).toBe('Pay 8 shillings and leave the anvil');
        expect(vm.bill.openA11y).toBe('The bill, 8 shillings. Tap to open it.');
        expect(vm.budget).toBe(92);
        // What the button says is what the settle charges.
        expect(settleBlacksmith(s).outcome!.spent).toBe(vm.bill.total);
    });
});
