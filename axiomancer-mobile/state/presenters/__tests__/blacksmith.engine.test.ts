/**
 * Blacksmith presenter VM tests. The forge
 * screen renders one offer per die (HONE / TEMPER) plus swap offers; each
 * offer carries `enabled` and, when disabled, the LOUD reason. These pin
 * the enabled/disabled + reason contract off pure engine sessions, and the
 * words and numbers of the bill at the foot.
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
    BLACKSMITH_WITNESS_VARIANTS,
    ANVIL_VERB_PRICING,
    type BlacksmithSession,
} from '@mechanics';

import { selectBlacksmithVM, selectHasActiveBlacksmith } from '@/state/presenters/blacksmith.engine';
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

describe('selectHasActiveBlacksmith', () => {
    it('is false with no session and true with one', () => {
        expect(selectHasActiveBlacksmith({ blacksmith: { session: null } })).toBe(false);
        expect(
            selectHasActiveBlacksmith({ blacksmith: { session: forging(10) } }),
        ).toBe(true);
    });
});

describe('forge offer VM (enabled / disabled + reason)', () => {
    it('exposes all four dice with a HONE and TEMPER offer each', () => {
        const vm = selectBlacksmithVM({ blacksmith: { session: forging(100) } });
        expect(vm.dice.map((d) => d.color)).toEqual(['heart', 'body', 'mind', 'wild']);
        for (const die of vm.dice) {
            expect(die.hone.verb).toBe('hone');
            expect(die.temper.verb).toBe('temper');
            expect(die.hone.price).toBe(ANVIL_VERB_PRICING.hone);
            expect(die.temper.price).toBe(ANVIL_VERB_PRICING.temper);
        }
    });

    it('enables an affordable, legal HONE with no reason', () => {
        const vm = selectBlacksmithVM({ blacksmith: { session: forging(100) } });
        const heart = vm.dice.find((d) => d.color === 'heart')!;
        expect(heart.hone.enabled).toBe(true);
        expect(heart.hone.reason).toBe('');
    });

    it('disables an unaffordable HONE and names the cost', () => {
        const vm = selectBlacksmithVM({ blacksmith: { session: forging(1) } });
        const heart = vm.dice.find((d) => d.color === 'heart')!;
        expect(heart.hone.enabled).toBe(false);
        expect(heart.hone.reason).toMatch(/cover/i);
    });

    it('disables a cap-violating HONE (at the 1-miss floor) with the engine reason', () => {
        // Two hones on heart → 4 mana / 1 miss; a third would break the floor.
        const s = honeBlacksmith(honeBlacksmith(forging(100), 'heart'), 'heart');
        const vm = selectBlacksmithVM({ blacksmith: { session: s } });
        const heart = vm.dice.find((d) => d.color === 'heart')!;
        expect(heart.hone.enabled).toBe(false);
        expect(heart.hone.reason).toMatch(/miss face/i);
    });

    it('lays each die out as six faces in net order: BOON, then MANA, then MISS', () => {
        const vm = selectBlacksmithVM({ blacksmith: { session: forging(100) } });
        const heart = vm.dice.find((d) => d.color === 'heart')!;
        const ORDER = ['BOON', 'MANA', 'MISS'];
        expect(heart.faces).toHaveLength(6);
        expect(heart.faces.filter((f) => f === 'BOON')).toHaveLength(heart.specialFaces);
        expect(heart.faces.filter((f) => f === 'MANA')).toHaveLength(heart.manaFaces);
        expect(heart.faces.filter((f) => f === 'MISS')).toHaveLength(heart.missFaces);
        expect([...heart.faces]).toEqual([...heart.faces].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)));
    });

    it('disables TEMPER on the wild die at its 1-special cap', () => {
        // Wild default is 1 special (its cap). TEMPER would push to 2 → refused.
        const vm = selectBlacksmithVM({ blacksmith: { session: forging(100) } });
        const wild = vm.dice.find((d) => d.color === 'wild')!;
        expect(wild.temper.enabled).toBe(false);
        expect(wild.temper.reason).toMatch(/cap/i);
    });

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

    it('the shipped anvil offers no swap, and the smith line and face key say what they should', () => {
        expect(BLACKSMITH_WITNESS_VARIANTS).toEqual([]);
        const vm = selectBlacksmithVM({ blacksmith: { session: forging(100, BLACKSMITH_WITNESS_VARIANTS as never) } });
        expect(vm.swaps).toHaveLength(0);
        expect(vm.smithLine).toBe(BLACKSMITH_SMITH_LINE);
        expect(vm.faceKey).toBe(
            "MANA pays for a card in its colour. BOON pays for a card and fires your weapon's special. MISS pays nothing.",
        );
        expect(vm.smithLine).not.toMatch(/CONVICTION/);
        expect(vm.faceKey).not.toMatch(/CONVICTION/);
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
        const heart = vm.dice.find((d) => d.color === 'heart')!;
        expect(heart.hone.enabled).toBe(false);
        expect(heart.hone.reason).toMatch(/costs \d+ SHILLINGS\b/);
        expect(heart.hone.reason).not.toContain('\u25C6');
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
            lines: [], total: 0, buttonLabel: 'LEAVE', buttonA11y: 'Leave the anvil. Nothing bought.',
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
            undoA11y: 'Take back the last temper on the heart die, 5 shillings back',
        });
        s = swapBlacksmith(s, FIXTURE_VARIANT.id);
        expect(billOf(s).lines[0]).toMatchObject({
            text: 'Heart, 2 hones, 1 temper, 1 new fitting',
            cost: 19,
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
        expect(vm.budget).toBe(92);
        // What the button says is what the settle charges.
        expect(settleBlacksmith(s).outcome!.spent).toBe(vm.bill.total);
    });
});
