/** Pass, Warden's and Patron's Boots on a hazard, a camp, a wage and a cache. */
import { afterAll, describe, expect, it } from 'vitest';
import {
    createGameStore, createNewGameState, nullAdapter, resolveMapEvent, claimHazardPuzzleOutcome,
    createLootCacheChoiceSession, chooseLootCacheChoiceOffer, takeBothLootCacheOffers,
    hazardOutcomeInBoots, hazardPaysXp, patronBootsFee, restByWardenBoots, wardenBootsCanRest,
    bootsUseLeft, spendBootsUse, wearBoots, wornBoots, PATRON_BOOTS_FEE,
    type BootsId, type GameState, type HazardOutcome, type HazardPuzzleOutcome,
} from '../..';
import { FloatEye } from '../../Enemy/enemy.library';
import { getRng, setRng, setSeed } from '../../Utils/rng';

const originalRng = getRng();
afterAll(() => setRng(originalRng));

const wearing = (worn: BootsId, nodeId?: string): GameState => {
    const base = createNewGameState({ characterId: 'the-chosen' });
    const currentMap = { ...base.world.currentMap, currentNode: nodeId ?? base.world.currentMap.currentNode };
    return {
        ...base,
        player: { ...base.player, health: 60, maxHealth: 80, currency: 50 },
        world: { ...base.world, currentMap },
        boots: { worn, left: {}, used: [] },
    };
};

const failed: HazardOutcome = {
    tier: 'failure', wins: 0, losses: 3, rewards: [], consequences: ['minhp', 'maxhp', 'deadcard'],
    offerCards: [], canSkip: false, reserveBonus: 0, penaltyVitae: 9,
};
const short: HazardPuzzleOutcome = {
    route: 'safe', p: 0.2, completed: false, xp: 30, items: [], shillings: 0, vitaeLoss: 12, scar: 5,
};

describe('Pass Boots (A6)', () => {
    it('a failed crossing on the three-round board costs nothing, once a map', () => {
        const state = wearing('pass');
        const spared = hazardOutcomeInBoots(state, failed);
        expect(spared).toEqual({ outcome: { ...failed, consequences: [], penaltyVitae: 0 }, spared: true });
        expect(hazardOutcomeInBoots(spendBootsUse(state, 'pass'), failed)).toEqual({ outcome: failed, spared: false });
    });

    it('leaves a cleared crossing, and any crossing in other boots, as it was', () => {
        const cleared: HazardOutcome = { ...failed, tier: 'complete', wins: 1, losses: 2 };
        expect(hazardOutcomeInBoots(wearing('pass'), cleared).outcome).toBe(cleared);
        expect(hazardOutcomeInBoots(wearing('own'), failed).outcome).toBe(failed);
    });

    it('a short puzzle takes no VITAE and no scar once, and pays no XP while worn', () => {
        const state = wearing('pass');
        const first = claimHazardPuzzleOutcome(state, short);
        expect(first).toMatchObject({ vitaeLost: 0, scarApplied: 0 });
        expect(first.state.player.experience).toBe(state.player.experience);
        expect(bootsUseLeft(first.state, 'pass')).toBe(false);
        const second = claimHazardPuzzleOutcome(first.state, short);
        expect(second).toMatchObject({ vitaeLost: 12, scarApplied: 5 });
        expect(second.state.player.experience).toBe(state.player.experience);
    });

    it('a solved puzzle pays its purse but no XP, and keeps the use', () => {
        const solved = { ...short, p: 1, completed: true, shillings: 7, vitaeLoss: 0, scar: 0 };
        const claim = claimHazardPuzzleOutcome(wearing('pass'), solved);
        expect(claim.outcome.xp).toBe(0);
        expect(claim.state.player.currency).toBe(57);
        expect(bootsUseLeft(claim.state, 'pass')).toBe(true);
        expect(hazardPaysXp(wearing('own'))).toBe(true);
    });
});

/** Standing on the used camp `bw-w4`. */
const atUsedCamp = (worn: BootsId = 'warden'): GameState => {
    const state = wearing(worn, 'bw-w4');
    const map = state.world.currentMap;
    return {
        ...state,
        world: { ...state.world, currentMap: { ...map, completedNodes: ['bw-w4'], consumedNodes: ['bw-w4'] } },
    };
};

const winAFight = (store: ReturnType<typeof createGameStore>) => {
    store.getState().startCombat(FloatEye);
    return store.getState().endCombat('victory');
};

describe("Warden's Boots (A7)", () => {
    it('opens a used camp again, once a map, and it resolves as a rest', () => {
        const opened = restByWardenBoots(atUsedCamp());
        expect(opened.world.currentMap.pendingArrival).toBe('bw-w4');
        expect(opened.world.currentMap.consumedNodes).not.toContain('bw-w4');
        expect(resolveMapEvent(opened).event.kind).toBe('rest');
        expect(wardenBootsCanRest(atUsedCamp())).toBe(true);
        expect(wardenBootsCanRest(opened)).toBe(false);
        expect(bootsUseLeft(opened, 'warden')).toBe(false);
    });

    it('does nothing in other boots, at an unused camp, or off a camp', () => {
        for (const state of [atUsedCamp('own'), wearing('warden', 'bw-w4'), wearing('warden')]) {
            expect(restByWardenBoots(state)).toBe(state);
        }
    });

    it('the next won fight pays no wage, the one after pays, even with the boots off', () => {
        const store = createGameStore(nullAdapter, atUsedCamp());
        store.getState().restByWardenBoots();
        store.setState(wearBoots(store.getState(), 'sea'));
        expect(wornBoots(store.getState())).toBe('sea');
        store.getState().startCombat(FloatEye);
        store.getState().endCombat('flee');
        const purse = store.getState().player.currency;
        expect(winAFight(store).shillings).toBe(0);
        expect(store.getState().player.currency).toBe(purse);
        const paid = winAFight(store);
        expect(paid.shillings).toBeGreaterThan(0);
        expect(store.getState().player.currency).toBe(purse + paid.shillings);
    });
});

describe("Warden's Boots on a spared foe (A7)", () => {
    const spareShillings = (unpaidWins: number) => {
        const paid: number[] = [];
        for (let seed = 0; seed < 40; seed++) {
            setSeed(`spare-${seed}`);
            const state = wearing('own');
            const store = createGameStore(nullAdapter, { ...state, boots: { ...state.boots!, unpaidWins } });
            store.getState().startCombat(FloatEye);
            const report = store.getState().endCombat('victory', undefined, { spared: true });
            if (report.spareReward?.kind !== 'shillings') continue;
            expect(store.getState().player.currency).toBe(50 + report.shillings + report.spareReward.amount);
            paid.push(report.shillings + report.spareReward.amount);
        }
        expect(paid.length).toBeGreaterThan(0);
        return paid;
    };

    it("the Spare table's shillings are forfeit with the wage", () => {
        expect(spareShillings(1).every((n) => n === 0)).toBe(true);
        expect(spareShillings(0).every((n) => n > 0)).toBe(true);
    });
});

describe("Patron's Boots (A8)", () => {
    const session = (bothFee: number | null) => createLootCacheChoiceSession(1, {
        cardCandidate: 'grey-strike', itemCandidates: [], currencyCandidate: 6, bothFee,
    });

    it('asks its fee only when worn and the purse holds it', () => {
        const state = wearing('patron');
        expect(patronBootsFee(state)).toBe(PATRON_BOOTS_FEE);
        expect(patronBootsFee({ ...state, player: { ...state.player, currency: PATRON_BOOTS_FEE - 1 } })).toBeNull();
        expect(patronBootsFee(wearing('own'))).toBeNull();
    });

    it('takes both offers for the fee, and only one without it', () => {
        expect(takeBothLootCacheOffers(session(10)).outcome).toEqual({
            chosen: 'both', fee: 10, rewardCardId: 'grey-strike', items: [], currency: 6,
        });
        const one = session(null);
        expect(takeBothLootCacheOffers(one)).toBe(one);
        expect(chooseLootCacheChoiceOffer(session(10), 'card').outcome?.chosen).toBe('card');
    });
});
