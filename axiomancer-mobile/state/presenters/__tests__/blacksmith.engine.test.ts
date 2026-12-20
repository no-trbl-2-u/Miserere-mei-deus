/**
 * Blacksmith presenter VM tests. The forge
 * screen renders one offer per die (HONE / TEMPER) plus swap offers; each
 * offer carries `enabled` and, when disabled, the LOUD reason. These pin
 * the enabled/disabled + reason contract off pure engine sessions.
 */

import { describe, expect, it } from '@jest/globals';
import {
    createBlacksmithSession,
    beginBlacksmith,
    honeBlacksmith,
    continueBlacksmithCard,
    chooseBlacksmithCardUpgrade,
    pickBlacksmithCardUpgrade,
    blacksmithCardUpgradeRefusal,
    leaveBlacksmith,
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
        let s = forging(100);
        s = honeBlacksmith(s, 'heart');
        s = continueBlacksmithCard(s);
        s = honeBlacksmith(s, 'heart');
        s = continueBlacksmithCard(s);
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

    it('hands the picker one row per upgradable card, and the ledger names the upgrade', () => {
        let s = chooseBlacksmithCardUpgrade(withDeck(20));
        const rows = selectBlacksmithVM({ blacksmith: { session: s } }).upgradeRows!;
        expect(rows.map((r) => [r.cardId, r.count])).toEqual([['grey-strike', 2], ['grey-ward', 1]]);
        s = leaveBlacksmith(continueBlacksmithCard(pickBlacksmithCardUpgrade(s, 'grey-ward')));
        const vm = selectBlacksmithVM({ blacksmith: { session: s } });
        expect(vm.upgradeRows).toBeNull();
        expect(vm.outcome!.chips.some((c) => c.startsWith('UPGRADED: '))).toBe(true);
    });
});
