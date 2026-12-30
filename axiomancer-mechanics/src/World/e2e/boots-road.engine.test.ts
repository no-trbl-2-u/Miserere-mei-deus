/** The Sea Boots walk past, the Shepherd's Boots see far (spec 347 A4, A5). */
import { describe, expect, it } from 'vitest';
import {
    createGameStore, createNewGameState, nullAdapter, getMapDefinition, getNodeEventPool,
    isEliteNode, createRestChoiceSession, chooseRestChoiceOffer,
    walkPast, walkPastTerms, canWalkPast, campUpgradeBarred, payCampPrice,
    mapShowsEveryStop, foeUnread, swapBoots, wornBoots,
    type BootsState, type GameState,
} from '../..';

const sea: BootsState = { worn: 'sea', left: {}, used: [] };

/** A run that walked from `from` onto `nodeId` and owes the fight there. */
function owing(nodeId: string, boots: BootsState = sea, from?: string): GameState {
    const base = createNewGameState({ characterId: 'the-chosen' });
    return {
        ...base,
        boots,
        world: {
            ...base.world,
            currentMap: { ...base.world.currentMap, currentNode: nodeId, pendingArrival: nodeId, arrivedFrom: from ?? null },
        },
    };
}

const map = createNewGameState({ characterId: 'the-chosen' }).world.currentMap;
const def = getMapDefinition(map.continent, map.name);
const held = def.holdRoadsUntilSettled ?? [];
const kinds = (id: string) => getNodeEventPool(map.continent, map.name, id)?.entries.map((e) => e.payload) ?? [];
const fightNodes = def.nodes.map((n) => n.id).filter((id) => kinds(id).some((p) => p.kind === 'encounter'));
const elite = fightNodes.filter((id) => isEliteNode(map.continent, map.name, id));
const lords = fightNodes.filter((id) => kinds(id).some((p) => p.kind === 'encounter' && p.isBoss));
const normal = fightNodes.filter((id) => !held.includes(id) && !elite.includes(id) && !lords.includes(id));

describe('the Sea Boots walk past a normal fight', () => {
    it('answers the arrival, keeps the node unspent and opens its roads', () => {
        const nodeId = normal[0]!;
        const after = walkPast(owing(nodeId));
        const here = after.world.currentMap;
        expect(here.currentNode).toBe(nodeId);
        expect(here.pendingArrival).toBeNull();
        expect(here.completedNodes).not.toContain(nodeId);
        expect(here.consumedNodes).not.toContain(nodeId);
        const onward = def.nodes.find((n) => n.id === nodeId)!.connectedNodes;
        expect(here.availableNodes).toEqual(expect.arrayContaining([...onward]));
    });

    it('pays nothing and counts for no quest', () => {
        const before = owing(normal[0]!);
        const after = walkPast(before);
        expect(after.player).toBe(before.player);
        expect(after.quests).toBe(before.quests);
        expect(after.runLog).toBe(before.runLog);
    });

    it('can be fought by walking back in', () => {
        const nodeId = normal[0]!;
        const store = createGameStore(nullAdapter, walkPast(owing(nodeId)));
        const away = store.getState().world.currentMap.availableNodes[0]!;
        store.getState().moveToNode(away);
        store.getState().moveToNode(nodeId);
        expect(store.getState().world.currentMap.pendingArrival).toBe(nodeId);
    });

    it('works once on a map, through the store', () => {
        const store = createGameStore(nullAdapter, owing(normal[0]!));
        store.getState().walkPast();
        expect(store.getState().boots?.used).toEqual(['sea:breakwater']);
        const second = owing(normal[1]!, store.getState().boots);
        expect(canWalkPast(second)).toBe(false);
        expect(walkPast(second)).toBe(second);
    });

    it('names the price and the foe before it is used', () => {
        const terms = walkPastTerms(owing(normal[0]!))!;
        expect(terms.price).toBe('Your next camp offers no upgrade.');
        expect(terms.enemySlugs.length).toBeGreaterThan(0);
    });

    it('is refused at every elite, lord and road-holding node of the Breakwater', () => {
        const refused = [...elite, ...lords, ...held];
        expect(elite.length).toBeGreaterThan(0);
        expect(lords.length).toBeGreaterThan(0);
        expect(held.length).toBeGreaterThan(0);
        for (const id of refused) expect([id, canWalkPast(owing(id))]).toEqual([id, false]);
    });

    it('is refused in any other pair and where no fight is owed', () => {
        expect(canWalkPast(owing(normal[0]!, { worn: 'own', left: {}, used: [] }))).toBe(false);
        const answered = walkPast(owing(normal[0]!));
        expect(canWalkPast({ ...answered, boots: sea })).toBe(false);
    });
});

describe('the price: the next camp offers no upgrade', () => {
    const camp = (upgradeBarred: boolean) => createRestChoiceSession(1, {
        shelter: 'camp', maxHealth: 40, health: 20, currency: 0,
        deckCardIds: createNewGameState({ characterId: 'the-chosen' }).player.knownCards,
        upgradeBarred,
    });

    it('is owed after a walk past and survives a change of boots', () => {
        const after = walkPast(owing(normal[0]!));
        expect(campUpgradeBarred(after)).toBe(true);
        const swapped = swapBoots({
            ...after,
            boots: { ...after.boots!, left: { [`breakwater:${normal[0]}`]: 'shepherd' } },
        });
        expect(wornBoots(swapped)).toBe('shepherd');
        expect(campUpgradeBarred(swapped)).toBe(true);
    });

    it('disables the upgrade at that camp only', () => {
        const barred = camp(true);
        expect(barred.offers.find((o) => o.id === 'upgrade')?.disabledReason).toContain('Sea Boots');
        expect(chooseRestChoiceOffer(barred, 'upgrade')).toBe(barred);
        expect(chooseRestChoiceOffer(camp(false), 'upgrade').phase).toBe('upgrade-pick');
    });

    it('is paid once a camp is taken', () => {
        const paid = payCampPrice(walkPast(owing(normal[0]!)));
        expect(campUpgradeBarred(paid)).toBe(false);
        expect(payCampPrice(paid)).toBe(paid);
    });
});

describe('the Shepherd\'s Boots', () => {
    it('show every stop and leave the foe unread, only while worn', () => {
        const worn = { boots: { ...sea, worn: 'shepherd' as const } };
        expect([mapShowsEveryStop(worn), foeUnread(worn)]).toEqual([true, true]);
        expect([mapShowsEveryStop({ boots: sea }), foeUnread({ boots: sea })]).toEqual([false, false]);
    });
});
