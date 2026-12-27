/**
 * Hermetic E2E — Blacksmith encounter ("The Anvil") store flow + map
 * interception. Drives the anvil
 * through the store action layer: begin → forging (hone / temper / swap /
 * undo) → settle, and verifies:
 *   - a village's Anvil counter launches the session (the village screen's
 *     button), not a paced /event card;
 *   - HONE / TEMPER / SWAP drive the engine;
 *   - a cap OR afford refusal surfaces the reason LOUDLY and no-ops the
 *     rail + budget;
 *   - settling writes `outcome.rail` to `Character.dieGear` and deducts
 *     the bill from the wallet, once; an empty bill leaves the player as is.
 *
 * Seeded; no timers, no network. The upgrade transitions are
 * deterministic, so no roll pinning is needed.
 */

import { afterEach, describe, expect, it, jest } from '@jest/globals';
import {
    ANVIL_VERB_PRICING,
    billTotal,
    createMapState,
    getMapDefinition,
    getNodePrimaryEventKind,
    concreteDefaultRail,
    type GameState,
    type BlacksmithSession,
} from '@mechanics';

import { createAppActions, type AppActions } from '@/state/actions';
import { createAppStore, type AppStore } from '@/state/store';
import { selectHasActiveBlacksmith, selectBlacksmithVM } from '@/state/presenters/blacksmith.engine';
import { selectPacedEventRoute } from '@/state/presenters/event.engine';
import { selectVillageVM } from '@/state/presenters/village.engine';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { resolvePastScene } from '../../test-utils/pastScene';

afterEach(() => {
    jest.restoreAllMocks();
});

/** A local fixture: the shipped variant list is empty (EQ4a); the swap path is still generic. */
const FIXTURE_VARIANT = {
    id: 'fixture-heart-wide-mana',
    name: 'Fixture Fitting',
    gear: { dieColor: 'heart', specialFaces: 1, manaFaces: 3 },
} as const;

function makeStoreAndActions(): { store: AppStore; actions: AppActions } {
    const store = createAppStore({ adapter: createMemoryAdapter() });
    return { store, actions: createAppActions(store) };
}

function session(store: AppStore): BlacksmithSession {
    const s = store.getState().blacksmith.session;
    if (!s) throw new Error('expected an active blacksmith session');
    return s;
}

/** Give the player a known wallet so affordability + the bill are deterministic. */
function setCurrency(store: AppStore, currency: number): void {
    const state = store.getState() as unknown as GameState;
    store.setState({ player: { ...state.player, currency } } as never);
}

/** Seat the player on `nodeId` of the Breakwater, mirroring a reachable tap. */
function seatAt(store: AppStore, nodeId: string): void {
    const base = store.getState() as unknown as GameState;
    const map = createMapState(getMapDefinition('coastal-continent', 'breakwater'));
    store.setState({
        world: { ...base.world, currentMap: { ...map, currentNode: nodeId } },
    } as never);
}

function firstBlacksmithNode(): string {
    const def = getMapDefinition('coastal-continent', 'breakwater');
    const node = def.nodes.find(
        (n) => getNodePrimaryEventKind('coastal-continent', 'breakwater', n.id) === 'village',
    );
    if (!node) throw new Error('no village node on the Breakwater');
    return node.id;
}

describe('the village Anvil counter', () => {
    it('the authored Breakwater village (bw-t4, the harbour town) opens "The Anvil" from its counter', () => {
        const { store, actions } = makeStoreAndActions();
        expect(firstBlacksmithNode()).toBe('bw-t4');
        seatAt(store, firstBlacksmithNode());

        // The node resolves to a village hub; no anvil session opens by itself.
        expect(resolvePastScene(store, actions, 'village')).toBe(true);
        expect(selectHasActiveBlacksmith(store.getState())).toBe(false);
        const vm = selectVillageVM(store.getState());
        expect(vm.active).toBe(true);
        expect(vm.anvil).not.toBeNull();

        // The counter's button hands the payload's variants to the session.
        expect(actions.beginBlacksmith({ variants: vm.anvil?.variants })).toBe(true);
        expect(selectHasActiveBlacksmith(store.getState())).toBe(true);
        // The hub stays up underneath; the anvil is a counter, not a second event.
        expect(selectPacedEventRoute(store.getState())).toBe('/village');
        // The payload carries no swap variant today: the shipped list is empty.
        expect(session(store).variants).toHaveLength(0);
    });

    it('the first map has exactly its two authored villages, bw-t4 and bw-m5 (no invented cadence)', () => {
        const def = getMapDefinition('coastal-continent', 'breakwater');
        const villages = def.nodes.filter(
            (n) => getNodePrimaryEventKind('coastal-continent', 'breakwater', n.id) === 'village',
        ).map((n) => n.id);
        expect(villages).toEqual(['bw-t4', 'bw-m5']);
    });
});

describe('blacksmith forging drives the engine', () => {
    it('HONE adds a mana face to the target die', () => {
        const { store, actions } = makeStoreAndActions();
        setCurrency(store, 100);
        expect(actions.beginBlacksmith()).toBe(true);
        expect(actions.beginBlacksmith()).toBe(false); // one anvil at a time
        // The forge opens straight onto the work screen: no intro phase (168.5).
        expect(session(store).phase).toBe('forging');
        actions.startBlacksmithForging(); // a no-op on a visit already forging
        expect(session(store).phase).toBe('forging');

        const before = session(store).rail.heart.manaFaces;
        actions.honeBlacksmith('heart');
        // No card to acknowledge: the bench stays open.
        expect(session(store).phase).toBe('forging');
        expect(session(store).card).toBeNull();
        expect(session(store).rail.heart.manaFaces).toBe(before + 1);
    });

    it('TEMPER trades a mana face for a special face', () => {
        const { store, actions } = makeStoreAndActions();
        setCurrency(store, 100);
        actions.beginBlacksmith();
        actions.startBlacksmithForging();

        const gear = session(store).rail.heart;
        expect(gear.manaFaces).toBeGreaterThanOrEqual(1); // default heart has a mana face
        actions.temperBlacksmith('heart');
        expect(session(store).card).toBeNull();
        expect(session(store).rail.heart.specialFaces).toBe(gear.specialFaces + 1);
        expect(session(store).rail.heart.manaFaces).toBe(gear.manaFaces - 1);
    });

    it('SWAP installs an offered variant gear piece', () => {
        const { store, actions } = makeStoreAndActions();
        setCurrency(store, 100);
        actions.beginBlacksmith({ variants: [FIXTURE_VARIANT] });
        actions.startBlacksmithForging();

        actions.swapBlacksmith(FIXTURE_VARIANT.id);
        expect(session(store).card).toBeNull();
        expect(session(store).rail.heart.manaFaces).toBe(
            FIXTURE_VARIANT.gear.manaFaces,
        );
    });

    it('a line\'s undo takes back its last work and its shillings', () => {
        const { store, actions } = makeStoreAndActions();
        setCurrency(store, 100);
        actions.beginBlacksmith();
        const opened = session(store);
        actions.honeBlacksmith('heart');
        const honed = session(store);
        actions.temperBlacksmith('heart');
        actions.undoBlacksmith('heart');
        expect(session(store)).toEqual(honed);
        actions.undoBlacksmith('heart');
        expect(session(store)).toEqual(opened);
        actions.undoBlacksmith('heart'); // nothing left on the line
        expect(session(store)).toEqual(opened);
    });
});

describe('blacksmith refusals are loud and no-op', () => {
    it('an unaffordable HONE refuses with a reason and leaves rail + budget untouched', () => {
        const { store, actions } = makeStoreAndActions();
        setCurrency(store, 100);
        actions.beginBlacksmith({ budget: 1 }); // hone costs 3
        actions.startBlacksmithForging();

        const railBefore = JSON.stringify(session(store).rail);
        const budgetBefore = session(store).budget;

        actions.honeBlacksmith('heart');
        expect(session(store).phase).toBe('card');
        expect(session(store).card?.reason).not.toBe('');
        expect(session(store).budget).toBe(budgetBefore); // no charge
        expect(JSON.stringify(session(store).rail)).toBe(railBefore); // no change

        actions.continueBlacksmithCard();
        expect(session(store).phase).toBe('forging');
        expect(session(store).card).toBeNull();
    });

    it('a cap-violating HONE (past the 1-miss floor) refuses loudly', () => {
        const { store, actions } = makeStoreAndActions();
        setCurrency(store, 100);
        actions.beginBlacksmith({ budget: 100 });
        actions.startBlacksmithForging();

        // Heart default 1 special / 2 mana / 3 miss. Two hones → 4 mana / 1
        // miss (legal). The third would erase the last miss face → refused.
        actions.honeBlacksmith('heart');
        actions.honeBlacksmith('heart');
        const railBefore = JSON.stringify(session(store).rail);
        actions.honeBlacksmith('heart');
        expect(session(store).phase).toBe('card');
        expect(session(store).card?.reason).toMatch(/miss face/i);
        expect(JSON.stringify(session(store).rail)).toBe(railBefore);
    });

    it('the presenter lays the same face flat for the same reason', () => {
        const { store, actions } = makeStoreAndActions();
        setCurrency(store, 100);
        actions.beginBlacksmith({ budget: 1 });
        actions.startBlacksmithForging();

        const vm = selectBlacksmithVM(store.getState());
        const dark = vm.dice.find((d) => d.color === 'heart')!.faces.filter((f) => f.kind === 'MISS' && !f.nailed);
        expect(dark).toHaveLength(2);
        for (const face of dark) {
            expect(face.work).toBeNull();
            expect(face.a11yLabel).toMatch(/cover/i);
        }
    });
});

describe('blacksmith settle pays the bill and closes the visit', () => {
    it('writes the upgraded rail to dieGear and deducts the bill from the wallet in one step', () => {
        const { store, actions } = makeStoreAndActions();
        setCurrency(store, 100);
        const heartBefore = concreteDefaultRail().heart.manaFaces;

        actions.beginBlacksmith(); // budget defaults to the 100 wallet
        actions.startBlacksmithForging();
        actions.honeBlacksmith('heart');
        const bill = billTotal(session(store));
        expect(bill).toBe(ANVIL_VERB_PRICING.hone);
        // Nothing is paid before the settle.
        expect((store.getState() as unknown as GameState).player.currency).toBe(100);

        const result = actions.settleBlacksmith();
        expect(result).toMatchObject({ applied: true, spent: bill, honed: 1, tempered: 0, swapped: 0 });

        const state = store.getState() as unknown as GameState;
        expect(state.player.dieGear?.heart?.manaFaces).toBe(heartBefore + 1);
        expect(state.player.currency).toBe(100 - bill);
        // Slice cleared → the gate unmounts the screen.
        expect(selectHasActiveBlacksmith(store.getState())).toBe(false);

        // A second tap finds no visit and charges nothing.
        expect(actions.settleBlacksmith().applied).toBe(false);
        expect(store.getState().player).toBe(state.player);
    });

    it('pays for what is left on the bill, not for what was taken back', () => {
        const { store, actions } = makeStoreAndActions();
        setCurrency(store, 100);
        actions.beginBlacksmith();
        actions.honeBlacksmith('heart');
        actions.temperBlacksmith('body');
        actions.undoBlacksmith('heart');

        expect(actions.settleBlacksmith()).toMatchObject({ spent: ANVIL_VERB_PRICING.temper, honed: 0, tempered: 1 });
        const { player } = store.getState() as unknown as GameState;
        expect(player.currency).toBe(100 - ANVIL_VERB_PRICING.temper);
        expect(player.dieGear?.heart).toEqual(concreteDefaultRail().heart);
    });

    it('an empty bill leaves the very same player, whether nothing was bought or all of it went back', () => {
        for (const undoIt of [false, true]) {
            const { store, actions } = makeStoreAndActions();
            setCurrency(store, 100);
            const before = store.getState().player;
            actions.beginBlacksmith();
            if (undoIt) {
                actions.honeBlacksmith('heart');
                actions.undoBlacksmith('heart');
            }
            expect(actions.settleBlacksmith()).toEqual({
                applied: true, spent: 0, honed: 0, tempered: 0, swapped: 0, upgradedToCardId: null, ironPieceId: null,
            });
            expect(store.getState().player).toBe(before);
            expect(selectHasActiveBlacksmith(store.getState())).toBe(false);
        }
    });

    it('does nothing while a card is being picked or a refusal is open: the work and the visit stay', () => {
        const { store, actions } = makeStoreAndActions();
        const { player } = store.getState() as unknown as GameState;
        store.setState({ player: { ...player, currency: 100, knownCards: ['grey-strike'] } } as never);
        const before = store.getState().player;
        actions.beginBlacksmith();
        actions.honeBlacksmith('heart');
        actions.chooseBlacksmithCardUpgrade();
        expect(session(store).phase).toBe('upgrade-pick');
        expect(actions.settleBlacksmith().applied).toBe(false);
        actions.cancelBlacksmithCardUpgrade();
        actions.temperBlacksmith('wild');
        expect(session(store).phase).toBe('card');
        expect(actions.settleBlacksmith().applied).toBe(false);

        expect(session(store).work).toHaveLength(1);
        expect(store.getState().player).toBe(before);
    });

    it('abandon clears the anvil without touching the player', () => {
        const { store, actions } = makeStoreAndActions();
        setCurrency(store, 100);
        actions.beginBlacksmith();
        actions.startBlacksmithForging();
        actions.honeBlacksmith('heart');
        actions.abandonBlacksmith();

        expect(selectHasActiveBlacksmith(store.getState())).toBe(false);
        const state = store.getState() as unknown as GameState;
        expect(state.player.currency).toBe(100); // no charge on abandon
    });
});
