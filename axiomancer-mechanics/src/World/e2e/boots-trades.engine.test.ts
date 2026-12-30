/** Gambler's, Lamplighter's and Carrier's Boots (spec 347 A16-A18). */
import { describe, expect, it } from 'vitest';
import {
    createGameStore, createNewGameState, nullAdapter,
    bootsUseLeft, cacheShillings, carrierCounters, gamblerCanRethrow, gamblerRethrow, lamplighterSees,
    buyVillageCard, buyVillageEquipment, FRESH_VILLAGE_VISIT, GAMBLER_BOOTS_OFFER,
    type BootsId, type GameState, type PersistenceAdapter,
} from '../..';
import { resolveLootCache } from '../MapEvents/handlers';
import { resolveMapEvent } from '../MapEvents/resolve-map-event';
import { runOverState, freshRunKeepingCharacter } from '../../Game/death';

const wearing = (worn: BootsId, base: GameState = createNewGameState({ characterId: 'the-chosen' })): GameState => ({
    ...base,
    boots: { worn, left: {}, used: [] },
});

/** A seeded-enough draw: the same sequence on every call. */
const draws = (): (() => number) => {
    let n = 0;
    return () => ((n += 7) % 97) / 97;
};

const draft = { offers: ['a', 'b', 'c'], upgrade: null };

const village = (state: GameState) =>
    resolveMapEvent(state, () => 0, { kind: 'village', villageName: 'Saltmouth', cardShop: true } as never).state;

describe("the Gambler's Boots", () => {
    it('throw three cards back for two new ones, once a map', () => {
        const state = wearing('gambler');
        const first = gamblerRethrow(state, draft, draws())!;
        expect(first.offers).toHaveLength(GAMBLER_BOOTS_OFFER);
        const again = gamblerRethrow(state, { offers: first.offers, upgrade: null }, draws())!;
        for (const id of again.offers) expect(first.offers).not.toContain(id);
        expect(bootsUseLeft(first.state, 'gambler')).toBe(false);
        expect(gamblerRethrow(first.state, { offers: first.offers, upgrade: null }, draws())).toBeNull();
    });

    it('are refused on an elite reward, a relic alone, and in another pair', () => {
        const state = wearing('gambler');
        expect(gamblerCanRethrow(state, draft)).toBe(true);
        expect(gamblerCanRethrow(state, { ...draft, elite: true })).toBe(false);
        expect(gamblerCanRethrow(state, { offers: [], upgrade: null })).toBe(false);
        expect(gamblerCanRethrow(wearing('sea'), draft)).toBe(false);
    });
});

describe("the Lamplighter's Boots", () => {
    it('pay half a cache, rounded down, and see into it', () => {
        expect(cacheShillings(wearing('lamplighter'), 15)).toBe(7);
        expect(cacheShillings(wearing('own'), 15)).toBe(15);
        expect(lamplighterSees(wearing('lamplighter'))).toBe(true);
        expect(lamplighterSees(wearing('own'))).toBe(false);
        const state = wearing('lamplighter');
        const paid = resolveLootCache(state, { kind: 'loot-cache', currency: 15 } as never);
        expect(paid.event).toMatchObject({ currency: 7 });
        expect(paid.state.player.currency).toBe(state.player.currency + 7);
    });
});

describe("the Carrier's Boots", () => {
    it('bring nothing before a village has been entered', () => {
        expect(carrierCounters(wearing('carrier'))).toBeNull();
    });

    it("bring the last village's two counters, two shillings dearer", () => {
        const entered = village(wearing('carrier'));
        const home = entered.lastVillage!;
        const camp = carrierCounters(entered)!;
        expect(camp.villageName).toBe('Saltmouth');
        expect(camp.cardShop!.cardIds).toEqual(home.cardShop!.cardIds);
        expect(camp.cardShop!.price).toBe(home.cardShop!.price + 2);
        expect(camp.equipmentShop!.price).toBe(home.equipmentShop!.price + 2);
        const rich = { ...entered, player: { ...entered.player, currency: 500 } };
        const card = buyVillageCard(rich, FRESH_VILLAGE_VISIT, camp.cardShop!, camp.cardShop!.cardIds[0]!);
        expect(card.ok && card.spent).toBe(camp.cardShop!.price);
        const gear = buyVillageEquipment(rich, FRESH_VILLAGE_VISIT, camp.equipmentShop!, camp.equipmentShop!.pieceIds[0]!);
        expect(gear.ok && gear.spent).toBe(camp.equipmentShop!.price);
    });

    it('bring nothing to any other pair', () => {
        expect(carrierCounters(village(wearing('own')))).toBeNull();
    });

    it('remembers the village across a save, and forgets it with the run', () => {
        const box = { saved: null as GameState | null };
        const adapter: PersistenceAdapter = {
            load: () => box.saved,
            save: (s) => { box.saved = JSON.parse(JSON.stringify(s)) as GameState; },
        };
        const state = village(wearing('carrier'));
        createGameStore(adapter, state).getState().save();
        expect(createGameStore(adapter).getState().lastVillage).toEqual(state.lastVillage);
        expect(runOverState(state).lastVillage).toBeUndefined();
        expect(freshRunKeepingCharacter(state).lastVillage).toBeUndefined();
        const store = createGameStore(nullAdapter, state);
        store.getState().resetRun({ keepCharacter: false });
        expect(store.getState().lastVillage).toBeUndefined();
    });
});
