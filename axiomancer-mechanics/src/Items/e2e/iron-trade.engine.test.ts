/**
 * The smiths' own iron — hermetic engine suite: the trade at the Anvil from
 * offer to claim, each refusal, and the two armors on the equipment counter.
 */

import { describe, expect, it } from 'vitest';

import {
    ANVIL_VERB_PRICING,
    FRESH_VILLAGE_VISIT,
    GAME_STATE_VERSION,
    GREY_ARMOR_ID,
    GREY_WEAPON_ID,
    IRON_PRICE,
    IRON_WEAPON_NODES,
    applyIronTrade,
    beginBlacksmith,
    blacksmithIronRefusal,
    buyVillageEquipment,
    cancelBlacksmithIron,
    chooseBlacksmithIron,
    cloneEquipmentPiece,
    confirmBlacksmithIron,
    createBlacksmithSession,
    createNewGameState,
    getEquipmentPieceById,
    honeBlacksmith,
    ironOfferFor,
    leaveBlacksmith,
    continueBlacksmithCard,
    pickBlacksmithIronWeapon,
    villageEquipmentShopFor,
} from '../../index';
import { concreteDefaultRail } from '../../Character/dieGear.reducer';
import {
    dropCutNodes, dropRetiredFlags, dropRetiredMapFields, dropUnknownCardIds, migrate, refreshRelicText,
    seedFoesLedger,
} from '../../Game/game.migrate';
import type { BlacksmithSession, Character, GameState, IronTrade } from '../../index';

const HOOK = 'weapon-boat-breakers-hook';
const RAKE = 'weapon-colliers-rake';
const BLADE = 'weapon-siphoning-blade';

const piece = (id: string) => cloneEquipmentPiece(getEquipmentPieceById(id)!);

/** A new run's player with `currency` shillings and `spares` in the satchel. */
function player(currency = 100, spares: readonly string[] = []): Character {
    const base = createNewGameState({ characterId: 'the-chosen' }).player;
    return { ...base, currency, inventory: [...base.inventory, ...spares.map(piece)] };
}

const weaponIds = (p: Character) =>
    p.inventory.filter(i => i.category === 'equipment' && getEquipmentPieceById(i.id)?.slot === 'weapon').map(i => i.id);

const anvil = (p: Character, node = 'bw-t4'): BlacksmithSession =>
    beginBlacksmith(createBlacksmithSession(1, concreteDefaultRail(), p.currency, [], [], ironOfferFor(p, node)));

/** Offer, pick, confirm. */
function trade(s: BlacksmithSession, weaponId: string, worn: boolean): BlacksmithSession {
    return confirmBlacksmithIron(pickBlacksmithIronWeapon(chooseBlacksmithIron(s), weaponId, worn));
}

/** The host's claim: the trade, then the Anvil's other spend. */
function claim(p: Character, s: BlacksmithSession): Character {
    const outcome = leaveBlacksmith(continueBlacksmithCard(s)).outcome!;
    const settled = applyIronTrade(p, outcome.ironTrade!);
    if (!settled.ok) throw new Error(settled.refusal);
    return { ...settled.player, currency: settled.player.currency - outcome.spent };
}

describe('the offer', () => {
    it('names the region piece at each smith and nothing elsewhere', () => {
        expect(IRON_PRICE).toBe(40);
        expect(Object.keys(IRON_WEAPON_NODES)).toEqual(['bw-t4', 'cw-18', 'bc-12', 'ld-14']);
        for (const node of Object.keys(IRON_WEAPON_NODES)) {
            expect(ironOfferFor(player(), node)?.pieceId).toBe(IRON_WEAPON_NODES[node]);
        }
        expect(ironOfferFor(player(), 'bw-m5')).toBeNull();
        expect(ironOfferFor(player(), 'toString')).toBeNull();
    });

    it('lists the worn weapon once and each satchel id once', () => {
        const offer = ironOfferFor(player(100, [BLADE, BLADE, GREY_WEAPON_ID]), 'bw-t4')!;
        expect(offer.weapons.map(w => [w.weaponId, w.worn])).toEqual([
            [GREY_WEAPON_ID, true],
            [BLADE, false],
            [GREY_WEAPON_ID, false],
        ]);
    });
});

describe('the trade', () => {
    it('worn-only: hands over the grey blade and leaves wearing the iron', () => {
        const before = player(100);
        const s = trade(anvil(before), GREY_WEAPON_ID, true);
        expect(s.card).toMatchObject({ verb: 'iron', refused: false, cost: IRON_PRICE, title: piece(HOOK).name });
        expect(s.budget).toBe(100 - IRON_PRICE);
        const after = claim(before, s);
        expect(after.equipment.weapon?.id).toBe(HOOK);
        expect(after.currency).toBe(100 - IRON_PRICE);
        expect(weaponIds(after)).toEqual([HOOK]);
        expect(before.equipment.weapon?.id).toBe(GREY_WEAPON_ID);
        expect(before.currency).toBe(100);
    });

    it('a satchel weapon: the iron goes to the satchel and the worn weapon stays', () => {
        const before = player(100, [BLADE]);
        const after = claim(before, trade(anvil(before), BLADE, false));
        expect(after.equipment.weapon?.id).toBe(GREY_WEAPON_ID);
        expect(weaponIds(after)).toEqual([GREY_WEAPON_ID, HOOK]);
    });

    it('wearing none: the iron is worn', () => {
        const base = player(100, [BLADE]);
        const before: Character = {
            ...base,
            equipment: { ...base.equipment, weapon: null },
            inventory: base.inventory.filter(i => i.id !== GREY_WEAPON_ID),
        };
        const after = claim(before, trade(anvil(before), BLADE, false));
        expect(after.equipment.weapon?.id).toBe(HOOK);
        expect(weaponIds(after)).toEqual([HOOK]);
    });

    it('the same id held twice: one goes, one stays, from either place', () => {
        const before = player(100, [GREY_WEAPON_ID]);
        const fromSatchel = claim(before, trade(anvil(before), GREY_WEAPON_ID, false));
        expect(fromSatchel.equipment.weapon?.id).toBe(GREY_WEAPON_ID);
        expect(weaponIds(fromSatchel)).toEqual([GREY_WEAPON_ID, HOOK]);
        const fromHand = claim(before, trade(anvil(before), GREY_WEAPON_ID, true));
        expect(fromHand.equipment.weapon?.id).toBe(HOOK);
        expect(weaponIds(fromHand)).toEqual([GREY_WEAPON_ID, HOOK]);
    });

    it('an iron piece can itself be handed over, and bought again from its smith', () => {
        const start = player(200);
        const hooked = claim(start, trade(anvil(start), GREY_WEAPON_ID, true));
        const raked = claim(hooked, trade(anvil(hooked, 'cw-18'), HOOK, true));
        expect(raked.equipment.weapon?.id).toBe(RAKE);
        expect(weaponIds(raked)).toEqual([RAKE]);
        const again = claim(raked, trade(anvil(raked), RAKE, true));
        expect(weaponIds(again)).toEqual([HOOK]);
        expect(again.currency).toBe(200 - 3 * IRON_PRICE);
    });

    it('cancel from the pick or the confirm costs nothing', () => {
        const start = anvil(player(100));
        const picking = chooseBlacksmithIron(start);
        expect(picking.phase).toBe('iron-pick');
        expect(cancelBlacksmithIron(picking)).toEqual(start);
        const confirming = pickBlacksmithIronWeapon(picking, GREY_WEAPON_ID, true);
        expect(confirming.phase).toBe('iron-confirm');
        expect(confirming.budget).toBe(100);
        expect(cancelBlacksmithIron(confirming)).toEqual(start);
        const left = leaveBlacksmith(cancelBlacksmithIron(confirming));
        expect(left.outcome?.spent).toBe(0);
        expect(left.outcome).not.toHaveProperty('ironTrade');
    });

    it('ignores a weapon the offer does not list', () => {
        const picking = chooseBlacksmithIron(anvil(player(100)));
        expect(pickBlacksmithIronWeapon(picking, BLADE, false)).toBe(picking);
        expect(pickBlacksmithIronWeapon(picking, GREY_WEAPON_ID, false)).toBe(picking);
    });
});

describe('the refusals', () => {
    const refused = (s: BlacksmithSession, reason: string) => {
        const after = chooseBlacksmithIron(s);
        expect(after.phase).toBe('card');
        expect(after.card).toMatchObject({ refused: true, reason, cost: 0 });
        expect(after.budget).toBe(s.budget);
        expect(after.ironTrade).toBe(s.ironTrade);
    };

    it('no weapon to hand over', () => {
        const base = player(100);
        refused(anvil({
            ...base,
            equipment: { ...base.equipment, weapon: null },
            inventory: base.inventory.filter(i => i.id !== GREY_WEAPON_ID),
        }), 'no weapon to hand over');
    });

    it('short of the price', () => {
        refused(anvil(player(IRON_PRICE - 1)), `you can't cover the ${IRON_PRICE} it costs`);
    });

    it('already carrying the piece', () => {
        refused(anvil(player(100, [HOOK])), 'you already carry this piece');
    });

    it('one iron a visit', () => {
        refused(continueBlacksmithCard(trade(anvil(player(200)), GREY_WEAPON_ID, true)), 'one iron a visit');
    });

    it('shares the budget with the other services, both ways', () => {
        const afterHone = continueBlacksmithCard(honeBlacksmith(anvil(player(IRON_PRICE + 1)), 'heart'));
        refused(afterHone, `you can't cover the ${IRON_PRICE} it costs`);
        const afterIron = continueBlacksmithCard(trade(anvil(player(IRON_PRICE + 1)), GREY_WEAPON_ID, true));
        expect(honeBlacksmith(afterIron, 'heart').card?.refused).toBe(true);
        expect(ANVIL_VERB_PRICING.hone).toBeGreaterThan(1);
    });

    it('rechecks the budget at the confirm', () => {
        const confirming = pickBlacksmithIronWeapon(chooseBlacksmithIron(anvil(player(100))), GREY_WEAPON_ID, true);
        const after = confirmBlacksmithIron({ ...confirming, budget: 0 });
        expect(after.card?.refused).toBe(true);
        expect(after).not.toHaveProperty('ironTrade');
        expect(after).not.toHaveProperty('ironGiven');
    });
});

describe('the swap at claim', () => {
    const agreed: IronTrade = { pieceId: HOOK, price: IRON_PRICE, given: { weaponId: GREY_WEAPON_ID, worn: true } };

    it('changes nothing when it refuses: short, already carried, or the weapon gone', () => {
        const cases: [Character, IronTrade][] = [
            [player(IRON_PRICE - 1), agreed],
            [player(100, [HOOK]), agreed],
            [player(100), { ...agreed, given: { weaponId: BLADE, worn: false } }],
            [player(100), { ...agreed, given: { weaponId: BLADE, worn: true } }],
            [player(100), { ...agreed, pieceId: GREY_ARMOR_ID }],
        ];
        for (const [p, t] of cases) {
            const snapshot = structuredClone(p);
            expect(applyIronTrade(p, t).ok).toBe(false);
            expect(p).toEqual(snapshot);
        }
    });

    it('cannot be applied twice', () => {
        const once = applyIronTrade(player(200), agreed);
        if (!once.ok) throw new Error(once.refusal);
        expect(applyIronTrade(once.player, agreed).ok).toBe(false);
    });
});

describe('a session without iron', () => {
    it('is untouched by the iron verbs and seals the same outcome as before', () => {
        const s = beginBlacksmith(createBlacksmithSession(1, concreteDefaultRail(), 100));
        expect(s).not.toHaveProperty('iron');
        expect(chooseBlacksmithIron(s)).toBe(s);
        expect(confirmBlacksmithIron(s)).toBe(s);
        expect(cancelBlacksmithIron(s)).toBe(s);
        expect(blacksmithIronRefusal(s)).toBe('no iron is sold here');
        expect(leaveBlacksmith(s).outcome).not.toHaveProperty('ironTrade');
    });
});

describe('the armors on the equipment counter', () => {
    const state = (p: Character): GameState => ({ ...createNewGameState({ characterId: 'the-chosen' }), player: p });
    const sold = ['armor-wreck-salvors-harness', 'armor-dark-rule-habit'];

    it('adds each armor at its own village only, beside the random pair', () => {
        for (const [node, id] of [['bw-t4', sold[0]!], ['bc-12', sold[1]!]] as const) {
            const shop = villageEquipmentShopFor(state(player()), node);
            expect(shop.pieceIds).toHaveLength(3);
            expect(shop.pieceIds[2]).toBe(id);
            expect(shop.price).toBe(40);
        }
        for (const node of ['bw-m5', 'cw-18', 'ld-14', 'toString']) {
            const ids = villageEquipmentShopFor(state(player()), node).pieceIds;
            expect(ids).toHaveLength(2);
            expect(ids.filter(id => sold.includes(id))).toEqual([]);
        }
    });

    it('sells it unworn into the satchel, then stops offering it', () => {
        const start = state(player(100));
        const shop = villageEquipmentShopFor(start, 'bw-t4');
        const bought = buyVillageEquipment({ ...start, flags: [] }, FRESH_VILLAGE_VISIT, shop, sold[0]!);
        if (!bought.ok) throw new Error(bought.refusal);
        expect(bought.spent).toBe(40);
        expect(bought.state.player.equipment.armor?.id).toBe(GREY_ARMOR_ID);
        expect(bought.state.player.inventory.some(i => i.id === sold[0])).toBe(true);
        expect(villageEquipmentShopFor(state(bought.state.player), 'bw-t4').pieceIds).not.toContain(sold[0]);
    });
});

describe('a save written while only the older pieces existed', () => {
    const weapon = (id: string, name: string, description: string, effect: object) =>
        ({ id, name, description, category: 'equipment', slot: 'weapon', effect });
    const armor = (id: string, name: string, description: string, effect: object) =>
        ({ ...weapon(id, name, description, effect), slot: 'armor' });

    const staff = weapon('weapon-stormcaller-staff', 'Stormcaller Staff',
        'Your DEALs deal +2 while the foe has any weather on it. Your special lays INFERNO 2 on the foe.',
        { condition: 'foe-has-weather', bonus: 2, special: { kind: 'inferno', amount: 2 } });
    const coat = armor('armor-scavengers-coat', "Scavenger's Coat",
        'Each time you pay by discarding, draw 1. +1 hit on the purple die.',
        { trigger: 'discard-pay', payoff: { kind: 'draw', amount: 1 }, die: { color: 'heart', change: 'miss-to-mana' } });
    const blade = weapon('weapon-siphoning-blade', 'Siphoning Blade',
        'HEAL 3 on each card DEAL. Your special heals 4.',
        { trigger: 'card-deal', payoff: { kind: 'heal', amount: 3 }, special: { kind: 'heal', amount: 4 } });
    const mail = armor('armor-bloodward-mail', 'Bloodward Mail',
        'Each SACRIFICE gives you GUARD 2. One hit on the red die becomes a special.',
        { trigger: 'sacrifice', payoff: { kind: 'guard', amount: 2 }, die: { color: 'body', change: 'mana-to-special' } });

    const written = () => {
        const state = createNewGameState({ characterId: 'the-chosen' });
        const relics = state.player.equipment.relics;
        return JSON.stringify({
            ...state,
            player: {
                ...state.player,
                currency: 55,
                equipment: { weapon: staff, armor: coat, relics },
                inventory: [staff, coat, blade, mail, ...relics.filter(r => r !== null)],
            },
        });
    };

    const load = (json: string): GameState => {
        const raw = JSON.parse(json);
        return seedFoesLedger(refreshRelicText(dropRetiredMapFields(dropCutNodes(dropRetiredFlags(
            dropUnknownCardIds(migrate(raw, raw.version)))))));
    };

    it('loads at the same version with every worn and carried piece unchanged', () => {
        const json = written();
        const before = JSON.parse(json);
        const loaded = load(json);
        expect(GAME_STATE_VERSION).toBe(41);
        expect(loaded.version).toBe(41);
        expect(loaded.player.equipment).toEqual(before.player.equipment);
        expect(loaded.player.inventory).toEqual(before.player.inventory);
        expect(loaded.player.currency).toBe(55);
    });

    it('can then trade one of those pieces away at a smith', () => {
        const loaded = load(written()).player;
        const after = claim(loaded, trade(anvil(loaded), 'weapon-stormcaller-staff', true));
        expect(after.equipment.weapon?.id).toBe(HOOK);
        expect(after.equipment.armor).toEqual(coat);
        expect(weaponIds(after)).toEqual(['weapon-siphoning-blade', HOOK]);
    });
});
