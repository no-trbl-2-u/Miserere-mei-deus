/**
 * Every card outside a fight prints the number the fight's hand prints on turn
 * one, worn gear counted. The expected card is the real one: the fight is
 * started from the same player, its dice rolled, and its hand read through the
 * board's own presenter. `readNote` is left out: it is the one line of the
 * inspect panel that says what a fight refuses right now.
 */

import { beforeAll, describe, expect, it } from '@jest/globals';
import {
    beginBlacksmith,
    cardLibrary,
    chooseBlacksmithCardUpgrade,
    chooseRestChoiceOffer,
    concreteDefaultRail,
    createBlacksmithSession,
    createRestChoiceSession,
    getRelicById,
    initializeCombatEncounter,
    nextUpgradeId,
    rollEncounterDice,
    upgradableCardIds,
    type Character,
    type Enemy,
} from '@mechanics';

import { selectBlacksmithVM } from '@/state/presenters/blacksmith.engine';
import { selectCacheVM } from '@/state/presenters/cache.engine';
import { cardUpgradeSameLine } from '@/state/presenters/card-upgrade.copy';
import { cardUpgradePreviewVM, type CardUpgradeRowVM } from '@/state/presenters/card-upgrade.engine';
import { buildCombatViewModel, cardVMsFor, type CombatCardVM } from '@/state/presenters/combat-encounter.engine';
import { printedLine, selectDeckViewModel } from '@/state/presenters/deck.engine';
import { selectRestVM } from '@/state/presenters/rest.engine';
import { selectVillageVM } from '@/state/presenters/village.engine';
import { startRealFight } from '@/test-utils/realFight';

/** A card and every upgrade it can take. */
function withUpgrades(id: string): string[] {
    const next = nextUpgradeId(id);
    return next === undefined ? [id] : [id, ...withUpgrades(next)];
}
const CARDS = cardLibrary.flatMap((c) => withUpgrades(c.id));

/** +5 Body, +5 Heart, +5 Mind while worn. */
const WORN = ['relic-crimson-circlet', 'relic-ruby-signet', 'relic-bleeding-signet'].map((id) => getRelicById(id)!);
const BARE = { weapon: null, armor: null, relics: [] };

const LEVELS = Array.from({ length: 12 }, (_, i) => i + 1);
/** Each stat takes every value from 1 to 12, and no two are equal, so a number
 *  scaled by the wrong stat shows. */
const statsAt = (n: number) => ({ body: n, mind: (n + 3) % 12 + 1, heart: (n + 7) % 12 + 1 });
const CASES = LEVELS.flatMap((n) => [
    { n, gear: 'nothing worn', equipment: BARE },
    { n, gear: 'three stat relics worn', equipment: { ...BARE, relics: WORN } },
]);

let base: Character;
let enemy: Enemy;
beforeAll(() => {
    const fight = startRealFight();
    base = fight.store.getState().player as Character;
    enemy = fight.enemy;
});

const playerWith = (baseStats: Character['baseStats'], equipment: Character['equipment']): Character =>
    ({ ...base, baseStats, equipment, knownCards: [...CARDS], combatRewardCards: [] });

const printed = (card: CombatCardVM) => ({
    name: card.name, face: card.face, detail: { ...card.detail, readNote: null },
    freeLine: card.topActionText, paidLine: card.bottomActionText,
});

/** Every card as the fight's hand prints it on turn one, five to a fight. */
function handsOnTurnOne(player: Character): Map<string, CombatCardVM> {
    const out = new Map<string, CombatCardVM>();
    for (let i = 0; i < CARDS.length; i += 5) {
        const start = initializeCombatEncounter(player, enemy, CARDS.slice(i, i + 5), 7);
        for (const card of buildCombatViewModel(rollEncounterDice(start).state).hand) out.set(card.cardId, card);
    }
    return out;
}

function smithRows(player: Character): readonly CardUpgradeRowVM[] {
    const session = chooseBlacksmithCardUpgrade(beginBlacksmith(createBlacksmithSession(1, concreteDefaultRail(), 100, [], CARDS)));
    return selectBlacksmithVM({ blacksmith: { session }, player }).upgradeRows!;
}

function restRows(player: Character): readonly CardUpgradeRowVM[] {
    const session = chooseRestChoiceOffer(createRestChoiceSession(1, {
        shelter: 'camp', maxHealth: 100, health: 50, currency: 100, deckCardIds: CARDS,
    }), 'upgrade');
    return selectRestVM({ rest: { session }, player }).upgrade!;
}

describe('a card outside a fight prints the number the fight will use', () => {
    it.each(CASES)('at body $n with $gear', ({ n, equipment }) => {
        const player = playerWith(statsAt(n), equipment);
        const hand = handsOnTurnOne(player);
        expect([...hand.keys()].sort()).toEqual([...CARDS].sort());
        const inHand = new Map([...hand].map(([id, card]) => [id, JSON.stringify(printed(card))]));
        // Compared as text first: `toEqual` on some thirty thousand cards is slow.
        const expectHand = (card: CombatCardVM) => {
            if (JSON.stringify(printed(card)) === inHand.get(card.cardId)) return;
            expect(printed(card)).toEqual(printed(hand.get(card.cardId)!));
        };

        const deck = selectDeckViewModel({ player } as never).groups.flatMap((g) => g.cards);
        expect(deck).toHaveLength(CARDS.length);
        for (const row of deck) {
            expectHand(row.face);
            const { freePill, diePaidLine } = hand.get(row.cardId)!.detail;
            const free = printedLine(freePill);
            const paid = diePaidLine === null ? free : printedLine(diePaidLine);
            expect([row.freeText, row.paidText ?? row.freeText]).toEqual([free, paid]);
        }

        const shop = selectVillageVM({
            event: { pending: { event: { kind: 'village', merchants: [], cardShop: { cardIds: CARDS, price: 6 } } } },
            player,
            flags: [],
        } as never).cardShop!.cards;
        expect(shop).toHaveLength(CARDS.length);
        for (const card of shop) expectHand(card.face);

        const offer = cardVMsFor(player, CARDS);
        expect(offer).toHaveLength(CARDS.length);
        offer.forEach(expectHand);

        for (const rows of [smithRows(player), restRows(player)]) {
            expect(rows.map((r) => r.cardId)).toEqual(upgradableCardIds(CARDS));
            for (const { preview } of rows) {
                expectHand(preview!.beforeCard);
                expectHand(preview!.afterCard);
            }
        }
    });

    it('a card a cache gives, too', () => {
        const player = playerWith({ body: 3, mind: 3, heart: 3 }, { ...BARE, relics: WORN });
        const cache = {
            session: { phase: 'outcome', itemCandidates: [], outcome: { chosen: 'card', rewardCardId: 'grey-strike', items: [], currency: 0 } },
        };
        const card = selectCacheVM({ cache, player } as never).outcome!.card!;
        expect(printed(card)).toEqual(printed(handsOnTurnOne(player).get('grey-strike')!));
    });

    it('worn gear moves the number', () => {
        const stats = { body: 5, mind: 5, heart: 5 };
        const [bare] = cardVMsFor(playerWith(stats, BARE), ['grey-strike']);
        const [worn] = cardVMsFor(playerWith(stats, { ...BARE, relics: WORN }), ['grey-strike']);
        expect(worn.face.heroText).not.toBe(bare.face.heroText);
    });
});

describe('an upgrade that rounds away', () => {
    const preview = (stats: Character['baseStats'], id: string, equipment = BARE as Character['equipment']) =>
        cardUpgradePreviewVM(playerWith(stats, equipment), id)!;
    const LOW = { body: 1, mind: 1, heart: 1 };

    it('says so once, naming only stats that hide it, and never beside a change', () => {
        const seen = new Set<string>();
        for (const n of LEVELS) {
            const stats = statsAt(n);
            for (const id of upgradableCardIds(CARDS)) {
                const vm = preview(stats, id);
                if (vm.sameLine === null) continue;
                seen.add(vm.sameLine.replace(/ \d+/g, ''));
                expect([id, vm.changeLine, vm.changed]).toEqual([id, null, { paid: [], free: false, freeAmounts: [] }]);
                expect([vm.after.freeText, vm.after.paidText]).toEqual([vm.before.freeText, vm.before.paidText]);
                // At the neutral 5 every upgrade shows, so a named stat is always below it.
                for (const [, name, value] of vm.sameLine.matchAll(/([A-Z]+) (\d+)/g)) {
                    expect(stats[name.toLowerCase() as keyof typeof stats]).toBe(Number(value));
                    expect(Number(value)).toBeLessThan(5);
                }
            }
        }
        expect(seen.size).toBeGreaterThan(0);
    });

    it('is never missing: a change that shows at the neutral 5 and not here always has the line', () => {
        for (const n of [1, 2, 3, 4]) {
            const stats = { body: n, mind: n, heart: n };
            for (const id of upgradableCardIds(CARDS)) {
                const vm = preview(stats, id);
                if (vm.changeLine !== null || preview({ body: 5, mind: 5, heart: 5 }, id).changeLine === null) continue;
                expect([id, vm.sameLine]).toEqual([id, expect.stringMatching(/^The same for now, at /)]);
            }
        }
    });

    it('names the stat with its value, and joins several', () => {
        expect(preview({ body: 2, mind: 9, heart: 9 }, 'grey-strike').sameLine).toBe('The same for now, at BODY 2');
        expect(preview({ body: 9, mind: 2, heart: 3 }, 'grey-word').sameLine).toBe('The same for now, at HEART 3');
        expect(cardUpgradeSameLine([{ stat: 'heart', value: 1 }, { stat: 'mind', value: 1 }]))
            .toBe('The same for now, at HEART 1 and MIND 1');
        expect(cardUpgradeSameLine([{ stat: 'heart', value: 1 }, { stat: 'body', value: 1 }, { stat: 'mind', value: 1 }]))
            .toBe('The same for now, at HEART 1, BODY 1 and MIND 1');
    });

    it('is silent at the starting stats, and once worn gear lifts the stat', () => {
        for (const id of upgradableCardIds(CARDS)) {
            expect([id, preview({ body: 5, mind: 5, heart: 5 }, id).sameLine]).toEqual([id, null]);
            expect([id, preview(LOW, id, { ...BARE, relics: WORN }).sameLine]).toEqual([id, null]);
        }
    });
});
