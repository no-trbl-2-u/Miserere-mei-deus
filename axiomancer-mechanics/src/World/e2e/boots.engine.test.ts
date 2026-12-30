/** Dead men's boots: one pair worn, the old pair left behind. */
import { describe, expect, it } from 'vitest';
import {
    createGameStore, createNewGameState, migrate, GAME_STATE_VERSION, nullAdapter,
    BOOTS_PAIRS, BOOTS_PAIR_IDS, bootsAt, bootsUseLeft, hasComeByBoots, leftBoots, wornBoots,
    swapBoots, wearBoots, BOOTS_FINDINGS, BOOTS_LAST_LINES, BOOTS_CHAPEL_LINE,
    equipmentLibrary, relicLibrary, consumableLibrary,
    type GameState, type PersistenceAdapter,
} from '../..';
import { FloatEye } from '../../Enemy/enemy.library';
import { getRng } from '../../Utils/rng';
import { runOverState, freshRunKeepingCharacter } from '../../Game/death';

const fresh = (): GameState => createNewGameState({ characterId: 'the-chosen' });

/** A new run standing on `bw-h5` with the Sea Boots left there. */
function atSeaBoots(): GameState {
    const base = fresh();
    return {
        ...base,
        world: { ...base.world, currentMap: { ...base.world.currentMap, currentNode: 'bw-h5' } },
        boots: { worn: 'own', left: { 'breakwater:bw-h5': 'sea' }, used: [] },
    };
}

const standingOn = (state: GameState, nodeId: string): GameState => ({
    ...state,
    world: { ...state.world, currentMap: { ...state.world.currentMap, currentNode: nodeId } },
});

function memoryAdapter(): PersistenceAdapter & { saved: GameState | null } {
    const box = {
        saved: null as GameState | null,
        load: () => box.saved,
        save: (s: GameState) => { box.saved = JSON.parse(JSON.stringify(s)) as GameState; },
    };
    return box;
}

describe('one pair worn, the old pair left behind', () => {
    it('starts in its own boots with nothing left anywhere', () => {
        expect(wornBoots(fresh())).toBe('own');
        expect(leftBoots(fresh())).toEqual([]);
    });

    it('takes a pair, leaves the worn one there, and swaps back on return', () => {
        const store = createGameStore(nullAdapter, atSeaBoots());
        const carried = store.getState().player.inventory;
        store.getState().swapBoots();
        expect(wornBoots(store.getState())).toBe('sea');
        expect(bootsAt(store.getState(), 'breakwater', 'bw-h5')).toBe('own');
        expect(store.getState().player.inventory).toEqual(carried);
        store.getState().swapBoots();
        expect(wornBoots(store.getState())).toBe('own');
        expect(bootsAt(store.getState(), 'breakwater', 'bw-h5')).toBe('sea');
    });

    it('does nothing where no pair stands', () => {
        const state = fresh();
        expect(swapBoots(state)).toBe(state);
    });

    it('a handed-over pair goes on and the worn one stays on the node, once', () => {
        const state = standingOn(wearBoots(standingOn(fresh(), 'bw-h5'), 'gambler'), 'bw-h6');
        expect(wornBoots(state)).toBe('gambler');
        expect(bootsAt(state, 'breakwater', 'bw-h5')).toBe('own');
        expect(wearBoots(state, 'gambler')).toBe(state);
        expect(hasComeByBoots(state, 'gambler')).toBe(true);
    });

    it('a pair not laid stands nowhere; a laid one stands on its source node until taken', () => {
        const unlaid = { ...BOOTS_PAIRS, sea: { ...BOOTS_PAIRS.sea, laid: false } };
        expect(bootsAt(fresh(), 'breakwater', 'bw-h5', unlaid)).toBeNull();
        const state = standingOn(fresh(), 'bw-h5');
        expect(bootsAt(state, 'breakwater', 'bw-h5')).toBe('sea');
        const taken = swapBoots(state);
        expect(wornBoots(taken)).toBe('sea');
        expect(bootsAt(taken, 'breakwater', 'bw-h5')).toBe('own');
    });

    it('works once a map for each pair, and swapping does not refill it', () => {
        const store = createGameStore(nullAdapter, atSeaBoots());
        store.getState().swapBoots();
        expect(bootsUseLeft(store.getState(), 'sea')).toBe(true);
        store.getState().spendBootsUse('sea');
        store.getState().swapBoots();
        store.getState().swapBoots();
        expect(wornBoots(store.getState())).toBe('sea');
        expect(bootsUseLeft(store.getState(), 'sea')).toBe(false);
        const elsewhere = store.getState();
        const world = { ...elsewhere.world, currentMap: { ...elsewhere.world.currentMap, name: 'charcoal-wood' as const } };
        expect(bootsUseLeft({ ...elsewhere, world }, 'sea')).toBe(true);
    });

    it('has no use to spend for a pair not worn', () => {
        expect(bootsUseLeft(fresh(), 'sea')).toBe(false);
    });
});

describe('boots in the save', () => {
    it('survives a save and load', () => {
        const adapter = memoryAdapter();
        const store = createGameStore(adapter, atSeaBoots());
        store.getState().swapBoots();
        store.getState().spendBootsUse('sea');
        const loaded = createGameStore(adapter).getState();
        expect(loaded.boots).toEqual({
            worn: 'sea', left: { 'breakwater:bw-h5': 'own' }, used: ['sea:breakwater'],
        });
    });

    it('loads an older save in its own boots', () => {
        const old = JSON.parse(JSON.stringify(fresh())) as GameState;
        delete old.boots;
        expect(wornBoots(migrate(old, GAME_STATE_VERSION))).toBe('own');
    });

    it('starts over with a new run', () => {
        const worn = swapBoots(atSeaBoots());
        expect(runOverState(worn).boots).toBeUndefined();
        expect(freshRunKeepingCharacter(worn).boots).toBeUndefined();
        const store = createGameStore(nullAdapter, worn);
        store.getState().resetRun({ keepCharacter: false });
        expect(wornBoots(store.getState())).toBe('own');
    });
});

describe('boots are not equipment', () => {
    it('name nine pairs, none of them a droppable or carried item', () => {
        expect(BOOTS_PAIR_IDS).toHaveLength(9);
        const items = new Set([...equipmentLibrary, ...relicLibrary, ...consumableLibrary].map((i) => i.name));
        for (const id of BOOTS_PAIR_IDS) expect(items.has(BOOTS_PAIRS[id].name)).toBe(false);
    });
});

describe('a fight in any pair', () => {
    it('pays the same and keeps the boots on', () => {
        const run = (worn: 'own' | 'shepherd') => {
            getRng().setState(7);
            const store = createGameStore(nullAdapter, { ...fresh(), boots: { worn, left: {}, used: [] } });
            store.getState().startCombat(structuredClone(FloatEye));
            const report = store.getState().endCombat('victory', store.getState().player);
            return { report, player: { ...store.getState().player, id: '' }, worn: wornBoots(store.getState()) };
        };
        const own = run('own');
        const booted = run('shepherd');
        expect(booted.report).toEqual(own.report);
        expect(booted.player).toEqual(own.player);
        expect(booted.worn).toBe('shepherd');
    });
});

describe('the seven pairs on the road', () => {
    const road = [
        ['sea', 'breakwater', 'bw-h5'], ['pass', 'breakwater', 'bw-p3'],
        ['warden', 'charcoal-wood', 'cw-2'], ['patron', 'charcoal-wood', 'cw-6'],
        ['carrier', 'charcoal-wood', 'cw-13'], ['shepherd', 'beacon-crags', 'bc-4'],
        ['quiet', 'breakwater', 'bw-m3'],
    ] as const;

    it.each(road)('%s stands on %s %s of a new run', (pair, map, nodeId) => {
        expect(bootsAt(fresh(), map, nodeId)).toBe(pair);
    });

    it('lays no other pair: the two visitor pairs wait', () => {
        const laid = BOOTS_PAIR_IDS.filter((id) => BOOTS_PAIRS[id].laid);
        expect([...laid].sort()).toEqual(road.map(([pair]) => pair).sort());
    });

    it('has a finding for every pair that stands somewhere, and a last line for all nine', () => {
        const onANode = BOOTS_PAIR_IDS.filter((id) => BOOTS_PAIRS[id].source.kind === 'node');
        expect(Object.keys(BOOTS_FINDINGS).sort()).toEqual([...onANode].sort());
        expect(Object.keys(BOOTS_LAST_LINES).sort()).toEqual([...BOOTS_PAIR_IDS].sort());
        expect(BOOTS_CHAPEL_LINE.length).toBeGreaterThan(0);
    });
});
