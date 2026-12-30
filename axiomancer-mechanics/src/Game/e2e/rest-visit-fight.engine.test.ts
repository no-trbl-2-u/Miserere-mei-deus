/**
 * A fight that starts from a rest (348.4, A8): the answer only records the
 * fight, so the night is claimed and saved first; the win pays as any fight
 * plus the visitor's own prize; withdrawing moves nobody; a fall follows the
 * death rule and leaves the rest spent. The owed fight and its prize are saved.
 */

import { describe, expect, it } from 'vitest';

import { createStartingWorld } from '../../World';
import '../../World/MapEvents/content';
import {
    answerRestVisit, closeRestVisit, openVisitFight, NIGHT_FIGHT_PLACES,
    type VisitResult, type Visitor,
} from '../../World/RestVisit';
import { markNodeConsumed } from '../../World/world.reducer';
import { equipmentDropPool } from '../../Items/equipment-drop';
import { resolveDeath } from '../death';
import { createNewGameState } from '../game.reducer';
import { createGameStore } from '../store';
import type { PersistenceAdapter } from '../persistence/types';
import type { GameState } from '../types';

const NODE = 'bw-w4';

function caller(fight: Omit<Extract<VisitResult, { kind: 'fight' }>, 'kind'>): Visitor {
    const outcome = { id: 'fight', line: 'A fight.', results: [{ kind: 'fight' as const, ...fight }] };
    return {
        id: 'test-caller', name: 'Caller', kind: 'camp', nodeId: NODE,
        nights: [{ arriving: 'Someone.', answers: { rest: outcome, attack: outcome, greet: outcome } }],
    };
}

function memoryDisk(): PersistenceAdapter {
    let saved: GameState | null = null;
    return {
        load: () => (saved ? structuredClone(saved) : null),
        save: (state) => { saved = structuredClone(state); },
    };
}

/** Wounded and dying on the spent rest, the caller's visit open. */
function sleeping(): GameState {
    const base = createNewGameState();
    const world = createStartingWorld('breakwater');
    return {
        ...base,
        dying: true,
        player: { ...base.player, health: 5 },
        world: {
            ...world,
            currentMap: markNodeConsumed(
                { ...world.currentMap, currentNode: NODE, arrivedFrom: 'bw-w3', pendingArrival: null },
                NODE,
            ),
        },
        visitors: {
            met: ['test-caller'], nights: 1, villageNights: {}, boots: [],
            open: {
                visitorId: 'test-caller', nodeId: NODE, night: 0, seed: 7,
                healRoll: true, healAmount: 20, price: 0,
            },
        },
    };
}

/** Attacks the caller, closes the visit, and stages the owed fight on a store. */
function fighting(fight: Parameters<typeof caller>[0] = {}, disk = memoryDisk()) {
    const roster = [caller(fight)];
    const night = closeRestVisit(answerRestVisit(sleeping(), roster, 'attack'), roster);
    const store = createGameStore(disk);
    store.setState(night);
    store.getState().save();
    store.getState().startCombat(openVisitFight(store.getState())!);
    return { store, disk, night };
}

describe('a fight that starts from a rest', () => {
    it('records the fight and gives no heal, then stages a normal foe at the place level', () => {
        const roster = [caller({})];
        const night = answerRestVisit(sleeping(), roster, 'attack');

        expect(night.player.health).toBe(5);
        expect(night.dying).toBe(true);
        expect(night.visitors?.open?.answered?.chips).toEqual([{ kind: 'fight', gained: false }]);
        const foe = openVisitFight(night)!;
        expect(foe.difficulty).toBe('normal');
        expect(foe.level).toBe(NIGHT_FIGHT_PLACES[NODE]!.level);
        // Closing the visit keeps the fight owed.
        expect(closeRestVisit(night, roster).visitors?.fight).toEqual(night.visitors?.fight);
    });

    it('stages the foe a result names', () => {
        const night = answerRestVisit(sleeping(), [caller({ foe: 'wreck-picker' })], 'attack');
        expect(openVisitFight(night)!.id).toBe('enemy-wreck-picker');
    });

    it('pays the usual rewards and the prize at the win, after the game was closed', () => {
        const { disk, night } = fighting({ prize: { kind: 'equipment' } });

        const reloaded = createGameStore(disk);
        expect(reloaded.getState().visitors?.fight?.prize).toEqual({ kind: 'equipment' });
        reloaded.getState().startCombat(openVisitFight(reloaded.getState())!);
        const report = reloaded.getState().endCombat('victory');

        const after = reloaded.getState();
        expect(report.shillings).toBeGreaterThan(0);
        expect(after.player.currency).toBe(night.player.currency + report.shillings);
        expect(equipmentDropPool(after.player)).toHaveLength(equipmentDropPool(night.player).length - 1);
        expect(after.visitors?.fight).toBeUndefined();
        expect(after.world.currentMap.currentNode).toBe(NODE);
    });

    it('pays the prize for a spared foe too', () => {
        const { store, night } = fighting({ prize: { kind: 'shillings', amount: 9 } });
        const report = store.getState().endCombat('victory', undefined, { spared: true });
        const extra = report.spareReward?.kind === 'shillings' ? report.spareReward.amount : 0;
        expect(store.getState().player.currency).toBe(night.player.currency + report.shillings + extra + 9);
    });

    it('drops no prize when its chance fails', () => {
        const night = answerRestVisit(sleeping(), [caller({ prize: { kind: 'equipment' }, prizeChance: 0 })], 'attack');
        expect(night.visitors?.fight).toBeDefined();
        expect(night.visitors?.fight?.prize).toBeUndefined();
    });

    it('a withdraw moves nobody and forfeits the prize', () => {
        const { store, night } = fighting({ prize: { kind: 'shillings', amount: 9 } });
        store.getState().endCombat('flee');

        const after = store.getState();
        expect(after.world.currentMap.currentNode).toBe(NODE);
        expect(after.player.currency).toBe(night.player.currency);
        expect(after.visitors?.fight).toBeUndefined();
    });

    it('a fall follows the death rule and does not open the rest again', () => {
        const { store } = fighting({ prize: { kind: 'shillings', amount: 9 } });
        store.getState().endCombat('defeat');
        const fought = { ...store.getState(), dying: undefined };
        const { state, outcome } = resolveDeath(fought, 'fight');

        expect(outcome).toBe('revived');
        expect(state.player.health).toBe(1);
        expect(state.world.currentMap.currentNode).toBe('bw-w3');
        expect(state.world.currentMap.consumedNodes).toContain(NODE);
        expect(state.visitors?.fight).toBeUndefined();
    });
});
