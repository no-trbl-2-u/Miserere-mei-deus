/**
 * Blacksmith ("The Anvil") bill — hermetic unit suite.
 *
 * Everything bought waits on one bill, and a line's cross takes the last work
 * on that line back. The rule under test: after any mix of works and undos the
 * visit equals a fresh one that did only what is left, so the rail, the budget
 * and the bill are compared with a replay of `session.work` through the public
 * verbs, over a few hundred seeded sequences. The local stream below draws the
 * sequences; no global RNG is touched.
 */

import { describe, it, expect } from 'vitest';

import {
    createBlacksmithSession,
    beginBlacksmith,
    honeBlacksmith,
    temperBlacksmith,
    swapBlacksmith,
    chooseBlacksmithCardUpgrade,
    pickBlacksmithCardUpgrade,
    chooseBlacksmithIron,
    pickBlacksmithIronWeapon,
    confirmBlacksmithIron,
    continueBlacksmithCard,
    billOf,
    billTotal,
    undoBlacksmith,
    restoreBlacksmith,
    settleBlacksmith,
    ANVIL_VERB_PRICING as P,
} from '../blacksmith.engine';
import { DIE_GEAR_COLORS, concreteDefaultRail } from '../../../Character/dieGear.reducer';
import type { IronOffer } from '../../../Items/iron-trade';
import type {
    BlacksmithBillLineId,
    BlacksmithSession,
    BlacksmithVariantOffer,
    BlacksmithWork,
} from '../blacksmith.types';

/** Local fixtures: the shipped list is empty, the swap verb is still generic machinery. */
const VARIANTS: readonly BlacksmithVariantOffer[] = [
    { id: 'fixture-heart-wide-mana', name: 'Wide Fitting', gear: { dieColor: 'heart', specialFaces: 1, manaFaces: 3 } },
    { id: 'fixture-body-bare', name: 'Bare Fitting', gear: { dieColor: 'body', specialFaces: 0, manaFaces: 1 }, price: 2 },
];

const DECK = ['grey-strike', 'grey-strike', 'grey-ward', 'grey-word'];

const IRON: IronOffer = {
    pieceId: 'weapon-boat-breakers-hook',
    price: 40,
    carried: false,
    weapons: [
        { weaponId: 'weapon-siphoning-blade', name: 'Siphoning Blade', worn: true },
        { weaponId: 'weapon-colliers-rake', name: "Collier's Rake", worn: false },
    ],
};

const LINES: readonly BlacksmithBillLineId[] = [...DIE_GEAR_COLORS, 'card', 'iron'];

const forging = (budget = 200): BlacksmithSession =>
    beginBlacksmith(createBlacksmithSession(1, concreteDefaultRail(), budget, VARIANTS, DECK, IRON));

const upgradeCard = (s: BlacksmithSession, cardId: string): BlacksmithSession =>
    pickBlacksmithCardUpgrade(chooseBlacksmithCardUpgrade(s), cardId);

const tradeIron = (s: BlacksmithSession, weaponId: string, worn: boolean): BlacksmithSession =>
    confirmBlacksmithIron(pickBlacksmithIronWeapon(chooseBlacksmithIron(s), weaponId, worn));

/** A seeded stream of floats in [0, 1) (mulberry32). */
function stream(seed: number): () => number {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/** One random press: a work of any kind or a cross; a refusal is heard out at once. */
function randomPress(s: BlacksmithSession, next: () => number): BlacksmithSession {
    const pick = <T>(xs: readonly T[]): T => xs[Math.floor(next() * xs.length)]!;
    const press = (): BlacksmithSession => {
        switch (Math.floor(next() * 9)) {
            case 0: case 1: case 2: return honeBlacksmith(s, pick(DIE_GEAR_COLORS));
            case 3: case 4: return temperBlacksmith(s, pick(DIE_GEAR_COLORS));
            case 5: return swapBlacksmith(s, pick(VARIANTS).id);
            case 6: return upgradeCard(s, pick(s.upgradableCardIds));
            case 7: {
                const weapon = pick(IRON.weapons);
                return tradeIron(s, weapon.weaponId, weapon.worn);
            }
            default: return undoBlacksmith(s, pick(LINES));
        }
    };
    return continueBlacksmithCard(press());
}

/** One finished work, done again through the verb a player presses. */
function redo(s: BlacksmithSession, work: BlacksmithWork): BlacksmithSession {
    switch (work.verb) {
        case 'hone': return honeBlacksmith(s, work.color);
        case 'temper': return temperBlacksmith(s, work.color);
        case 'swap': return swapBlacksmith(s, VARIANTS.find(v => v.gear.dieColor === work.color)!.id);
        case 'upgrade': return upgradeCard(s, work.cardUpgrade.fromCardId);
        case 'iron': return tradeIron(s, work.ironTrade.given.weaponId, work.ironTrade.given.worn);
    }
}

describe('blacksmith bill — any mix of works and undos', () => {
    const SEQUENCES = 400;
    const PRESSES = 40;

    it('leaves the rail, the budget and the bill of a fresh visit that did only what is left', () => {
        const linesSeen = new Set<BlacksmithBillLineId>();
        const linesUndone = new Set<BlacksmithBillLineId>();
        let mostLines = 0;

        for (let seed = 1; seed <= SEQUENCES; seed++) {
            const next = stream(seed);
            const purse = 10 + Math.floor(next() * 150);
            let s = forging(purse);
            for (let n = 0; n < PRESSES; n++) {
                const before = s;
                s = randomPress(s, next);

                const at = `seed ${seed}, press ${n}`;
                const lines = billOf(s);
                expect(s.phase, at).toBe('forging');
                expect(lines.length, at).toBeLessThanOrEqual(6);
                expect(lines.reduce((sum, line) => sum + line.cost, 0), at).toBe(billTotal(s));
                expect(s.budget + billTotal(s), at).toBe(purse);
                expect(s.budget, at).toBeGreaterThanOrEqual(0);

                mostLines = Math.max(mostLines, lines.length);
                lines.forEach(line => linesSeen.add(line.id));
                if (s.work.length < before.work.length) {
                    const gone = before.work.find(w => !s.work.includes(w))!;
                    linesUndone.add('color' in gone ? gone.color : gone.verb === 'upgrade' ? 'card' : 'iron');
                }
            }

            const fresh = s.work.reduce(redo, forging(purse));
            expect(fresh.phase, `seed ${seed}`).toBe('forging');
            expect(fresh.rail, `seed ${seed}`).toEqual(s.rail);
            expect(fresh.budget, `seed ${seed}`).toBe(s.budget);
            expect(billOf(fresh), `seed ${seed}`).toEqual(billOf(s));
            expect(settleBlacksmith(fresh).outcome, `seed ${seed}`).toEqual(settleBlacksmith(s).outcome);
        }

        // The sequences reached what they claim to cover.
        expect([...linesSeen].sort()).toEqual([...LINES].sort());
        expect([...linesUndone].sort()).toEqual([...LINES].sort());
        expect(mostLines).toBe(6);
    });

    it('undoing every line gives back the purse and the dice the player came with', () => {
        for (let seed = 1; seed <= 50; seed++) {
            const next = stream(seed);
            let s = forging(120);
            for (let n = 0; n < 20; n++) s = randomPress(s, next);
            for (const line of LINES) {
                while (billOf(s).some(l => l.id === line)) s = undoBlacksmith(s, line);
            }
            expect(s).toEqual(forging(120));
        }
    });
});

describe('blacksmith bill — the lines', () => {
    it('is empty before anything is bought', () => {
        expect(billOf(forging())).toEqual([]);
        expect(billTotal(forging())).toBe(0);
    });

    it('lists the dice in rail order, then the card, then the iron, whatever was bought first', () => {
        let s = tradeIron(forging(), 'weapon-colliers-rake', false);
        s = upgradeCard(s, 'grey-ward');
        s = honeBlacksmith(s, 'wild');
        s = temperBlacksmith(s, 'mind');
        s = honeBlacksmith(s, 'body');
        s = honeBlacksmith(s, 'heart');
        expect(billOf(s).map(line => line.id)).toEqual(['heart', 'body', 'mind', 'wild', 'card', 'iron']);
        expect(billTotal(s)).toBe(3 * P.hone + P.temper + P.upgrade + IRON.price);
    });

    it('sums a die\'s works on one line and names the last, which its cross takes back', () => {
        let s = honeBlacksmith(honeBlacksmith(forging(), 'heart'), 'heart');
        s = temperBlacksmith(s, 'heart');
        s = swapBlacksmith(s, 'fixture-heart-wide-mana');
        expect(billOf(s)).toEqual([{
            id: 'heart',
            cost: 2 * P.hone + P.temper + P.swap,
            honed: 2,
            tempered: 1,
            swapped: 1,
            last: { verb: 'swap', cost: P.swap },
        }]);
    });

    it('keeps an offer\'s own price on its line', () => {
        const s = swapBlacksmith(forging(), 'fixture-body-bare');
        expect(billOf(s)).toMatchObject([{ id: 'body', cost: 2, last: { verb: 'swap', cost: 2 } }]);
    });
});

describe('blacksmith bill — taking a work back', () => {
    it('goes back one work at a time on a die, the last first', () => {
        const start = forging();
        const honed = honeBlacksmith(start, 'heart');
        const tempered = temperBlacksmith(honed, 'heart');
        const swapped = swapBlacksmith(tempered, 'fixture-heart-wide-mana');
        expect(undoBlacksmith(swapped, 'heart')).toEqual(tempered);
        expect(undoBlacksmith(tempered, 'heart')).toEqual(honed);
        expect(undoBlacksmith(honed, 'heart')).toEqual(start);
    });

    it('takes back one die\'s last work and leaves the work done after it on another', () => {
        const s = temperBlacksmith(honeBlacksmith(forging(), 'heart'), 'body');
        const undone = undoBlacksmith(s, 'heart');
        expect(undone.rail.heart).toEqual(concreteDefaultRail().heart);
        expect(undone.rail.body).toEqual(s.rail.body);
        expect(undone.budget).toBe(200 - P.temper);
        expect(billOf(undone).map(line => line.id)).toEqual(['body']);
    });

    it('takes the card\'s line whole, and a card can then be bought again', () => {
        const start = forging();
        const bought = upgradeCard(start, 'grey-ward');
        expect(chooseBlacksmithCardUpgrade(bought).card?.reason).toMatch(/one card a visit/);
        const undone = undoBlacksmith(bought, 'card');
        expect(undone).toEqual(start);
        const again = upgradeCard(undone, 'grey-strike');
        expect(billOf(again)).toEqual([
            { id: 'card', cost: P.upgrade, cardUpgrade: { fromCardId: 'grey-strike', toCardId: 'grey-strike+' } },
        ]);
    });

    it('takes the iron\'s line whole, and the iron can then be bought again for another weapon', () => {
        const start = forging();
        const bought = tradeIron(start, 'weapon-siphoning-blade', true);
        expect(chooseBlacksmithIron(bought).card?.reason).toBe('one iron a visit');
        const undone = undoBlacksmith(bought, 'iron');
        expect(undone).toEqual(start);
        const again = tradeIron(undone, 'weapon-colliers-rake', false);
        expect(billOf(again)).toMatchObject([
            { id: 'iron', cost: IRON.price, ironTrade: { given: { weaponId: 'weapon-colliers-rake', worn: false } } },
        ]);
    });

    it('gives back shillings that a refused work was short of', () => {
        const s = honeBlacksmith(forging(P.temper), 'heart');
        expect(temperBlacksmith(s, 'body').phase).toBe('card');
        const tempered = temperBlacksmith(undoBlacksmith(s, 'heart'), 'body');
        expect(tempered.budget).toBe(0);
        expect(billOf(tempered).map(line => line.id)).toEqual(['body']);
    });

    it('returns the same visit for a line with nothing on it', () => {
        const s = honeBlacksmith(forging(), 'heart');
        for (const line of LINES.filter(id => id !== 'heart')) expect(undoBlacksmith(s, line)).toBe(s);
    });

    it('returns the same visit outside the forging phase', () => {
        const worked = honeBlacksmith(forging(), 'wild');
        const ironPick = chooseBlacksmithIron(worked);
        const elsewhere: Record<string, BlacksmithSession> = {
            intro: createBlacksmithSession(1, concreteDefaultRail(), 200),
            'upgrade-pick': chooseBlacksmithCardUpgrade(worked),
            'iron-pick': ironPick,
            'iron-confirm': pickBlacksmithIronWeapon(ironPick, 'weapon-siphoning-blade', true),
            card: temperBlacksmith(worked, 'wild'),
            done: settleBlacksmith(worked),
        };
        for (const [phase, s] of Object.entries(elsewhere)) {
            expect(s.phase).toBe(phase);
            expect(undoBlacksmith(s, 'wild')).toBe(s);
        }
    });

    it('never changes the visit it was handed', () => {
        const s = temperBlacksmith(honeBlacksmith(forging(), 'heart'), 'heart');
        const snapshot = structuredClone(s);
        undoBlacksmith(s, 'heart');
        expect(s).toEqual(snapshot);
    });
});

describe('blacksmith bill — paying it', () => {
    it('pays the whole bill and closes in one step, the iron\'s price riding on its trade', () => {
        let s = honeBlacksmith(honeBlacksmith(forging(), 'heart'), 'heart');
        s = temperBlacksmith(s, 'body');
        s = upgradeCard(s, 'grey-word');
        s = tradeIron(s, 'weapon-siphoning-blade', true);
        const done = settleBlacksmith(s);
        expect(done.phase).toBe('done');
        expect(done.outcome).toEqual({
            rail: s.rail,
            spent: 2 * P.hone + P.temper + P.upgrade,
            honed: 2,
            tempered: 1,
            swapped: 0,
            cardUpgrade: { fromCardId: 'grey-word', toCardId: 'grey-word+' },
            ironTrade: {
                pieceId: IRON.pieceId,
                price: IRON.price,
                given: { weaponId: 'weapon-siphoning-blade', worn: true },
            },
        });
        expect(done.outcome!.spent + done.outcome!.ironTrade!.price).toBe(billTotal(s));
        expect(settleBlacksmith(done)).toBe(done);
    });

    it('settles an empty bill for nothing and leaves the dice as they came', () => {
        const undone = undoBlacksmith(honeBlacksmith(forging(), 'heart'), 'heart');
        for (const s of [forging(), undone]) {
            const done = settleBlacksmith(s);
            expect(done.phase).toBe('done');
            expect(done.outcome).toEqual({
                rail: concreteDefaultRail(), spent: 0, honed: 0, tempered: 0, swapped: 0, cardUpgrade: null,
            });
        }
    });

    it('will not settle while a card or a weapon is being picked, or a refusal is open', () => {
        const worked = honeBlacksmith(forging(), 'wild');
        const ironPick = chooseBlacksmithIron(worked);
        for (const s of [
            chooseBlacksmithCardUpgrade(worked),
            ironPick,
            pickBlacksmithIronWeapon(ironPick, 'weapon-siphoning-blade', true),
            temperBlacksmith(worked, 'wild'),
        ]) {
            expect(settleBlacksmith(s)).toBe(s);
        }
    });
});

describe('restoreBlacksmith — a saved bill on a fresh visit', () => {
    /** The work as a save gives it back. */
    const saved = (s: BlacksmithSession): BlacksmithWork[] => JSON.parse(JSON.stringify(s.work));

    it('gives the same bill, purse and dice, whatever was bought', () => {
        for (let seed = 1; seed <= 100; seed++) {
            const next = stream(seed);
            const purse = 10 + Math.floor(next() * 150);
            let s = forging(purse);
            for (let n = 0; n < 20; n++) s = randomPress(s, next);
            expect(restoreBlacksmith(forging(purse), saved(s)), `seed ${seed}`).toEqual(s);
        }
    });

    it('leaves off work the purse, the dice or the smith no longer allow, and keeps the rest', () => {
        const s = honeBlacksmith(tradeIron(swapBlacksmith(honeBlacksmith(forging(), 'body'), VARIANTS[0]!.id), 'weapon-colliers-rake', false), 'mind');
        const plain = beginBlacksmith(createBlacksmithSession(1, concreteDefaultRail(), 200));
        const back = restoreBlacksmith(plain, saved(s));
        expect(back.phase).toBe('forging');
        expect(back.work.map(w => w.verb)).toEqual(['hone', 'hone']);
        expect(billTotal(back)).toBe(2 * P.hone);

        const poor = restoreBlacksmith(forging(P.hone), saved(s));
        expect(poor.phase).toBe('forging');
        expect(poor.budget).toBe(0);
        expect(billTotal(poor)).toBe(P.hone);
    });
});
