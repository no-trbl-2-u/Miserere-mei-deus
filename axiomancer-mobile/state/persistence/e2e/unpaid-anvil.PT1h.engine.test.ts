/**
 * Hermetic E2E (A17): a smith's bill still unpaid when the game was closed.
 *
 * Every reload here is a kill: a new store on the bytes the slot holds, with no
 * save of its own. The same smith opens again over his village with the same
 * bill, purse and dice; paying then charges once; a save with no bill opens on
 * the map as ever.
 */

import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import {
    ANVIL_VERB_PRICING as P,
    GREY_WEAPON_ID,
    IRON_PRICE,
    IRON_WEAPON_NODES,
    billOf,
    billTotal,
    cloneEquipmentPiece,
    getEquipmentPieceById,
    getRng,
    setRng,
    setSeed,
    type BlacksmithSession,
    type GameState,
} from '@mechanics';

import { createAppActions, type AppActions } from '@/state/actions';
import { selectHasAnyActiveSession } from '@/state/presenters/navigation.engine';
import { createAppStore, type AppStore } from '@/state/store';
import { createMemoryAdapter, type MemoryAdapter } from '@/test-utils/memoryAdapter';
import { settledBreakwater } from '@/test-utils/settledBreakwater';

/** The harbour town, whose smith sells his own iron. */
const TOWN = 'bw-t4';
const PURSE = 100;
const originalRng = getRng();

beforeEach(() => setSeed('unpaid-anvil'));
afterEach(() => setRng(originalRng));

interface Run { store: AppStore; actions: AppActions; adapter: MemoryAdapter }

function boot(saved: GameState | null, overrides?: Partial<GameState>): Run {
    const adapter = createMemoryAdapter(saved);
    const store = createAppStore({ adapter, overrides });
    return { store, actions: createAppActions(store), adapter };
}

const gs = ({ store }: Run): GameState => store.getState() as unknown as GameState;
const slot = (run: Run): GameState => JSON.parse(JSON.stringify(run.adapter.load())) as GameState;
const eventOf = (run: Run) => run.store.getState().event?.pending?.event;

function sessionOf(run: Run): BlacksmithSession {
    const session = run.store.getState().blacksmith.session;
    if (!session) throw new Error('expected an open anvil');
    return session;
}

/** Boot from the bytes the slot holds, then what the map does with an unpaid bill. */
function reopen(run: Run): Run {
    setSeed('a new session');
    const again = boot(slot(run));
    expect(selectHasAnyActiveSession(again.store.getState())).toBe(false);
    again.actions.reopenUnpaidAnvil();
    return again;
}

/** Standing in the town with the smith's screen open. */
function atTheSmith(): Run {
    const run = boot(null);
    const blade = cloneEquipmentPiece(getEquipmentPieceById(GREY_WEAPON_ID)!);
    const player = {
        ...gs(run).player, currency: PURSE, knownCards: ['grey-strike', 'grey-ward'], inventory: [], equipment: { weapon: blade },
    };
    run.store.setState({ world: settledBreakwater(TOWN), player } as never);
    run.actions.resolveCurrentMapEvent('village');
    const event = eventOf(run);
    if (event?.kind !== 'village' || !event.anvil) throw new Error('expected a village with a smith');
    expect(run.actions.beginBlacksmith({ variants: event.anvil.variants })).toBe(true);
    return run;
}

/** Two hones, a temper, a card and the smith's iron. */
function buyOfEach(run: Run): void {
    const { actions } = run;
    actions.honeBlacksmith('heart');
    actions.honeBlacksmith('heart');
    actions.temperBlacksmith('heart');
    actions.chooseBlacksmithCardUpgrade();
    actions.pickBlacksmithCardUpgrade(sessionOf(run).upgradableCardIds[0]!);
    const weapon = sessionOf(run).iron!.weapons[0]!;
    actions.chooseBlacksmithIron();
    actions.pickBlacksmithIronWeapon(weapon.weaponId, weapon.worn);
    actions.confirmBlacksmithIron();
}

const FULL_BILL = 2 * P.hone + P.temper + P.upgrade + IRON_PRICE;

describe('the bill after the game is closed', () => {
    it('is the same bill, purse and dice, over the same village', () => {
        const run = atTheSmith();
        buyOfEach(run);
        expect(billTotal(sessionOf(run))).toBe(FULL_BILL);

        const again = reopen(run);
        expect(eventOf(again)?.kind).toBe('village');
        expect(gs(again).world.currentMap.currentNode).toBe(TOWN);
        const before = sessionOf(run);
        const after = sessionOf(again);
        expect(billOf(after)).toEqual(billOf(before));
        expect(after.rail).toEqual(before.rail);
        expect(after.budget).toBe(before.budget);
        expect(gs(again).player.currency).toBe(PURSE);
        expect(gs(again).player.dieGear).toEqual(gs(run).player.dieGear);
    });

    it('is charged once, and does not come back after it is paid', () => {
        const run = atTheSmith();
        buyOfEach(run);
        const again = reopen(run);
        expect(again.actions.settleBlacksmith()).not.toBeNull();
        expect(gs(again).player.currency).toBe(PURSE - FULL_BILL);

        const paid = boot(slot(again));
        expect(slot(again)).not.toHaveProperty('unpaidAnvil');
        expect(paid.actions.reopenUnpaidAnvil()).toBe(false);
        expect(selectHasAnyActiveSession(paid.store.getState())).toBe(false);
        expect(gs(paid).player.currency).toBe(PURSE - FULL_BILL);
        expect(gs(paid).player.equipment?.weapon?.id).toBe(IRON_WEAPON_NODES[TOWN]);
    });

    it('can still be taken back line by line, and an emptied bill is not kept', () => {
        const run = atTheSmith();
        run.actions.honeBlacksmith('body');
        const again = reopen(run);
        again.actions.undoBlacksmith('body');
        expect(sessionOf(again).budget).toBe(PURSE);
        expect(slot(again)).not.toHaveProperty('unpaidAnvil');
    });

    it('holds a second close', () => {
        const run = atTheSmith();
        run.actions.honeBlacksmith('body');
        const again = reopen(run);
        again.actions.honeBlacksmith('mind');
        expect(billTotal(sessionOf(reopen(again)))).toBe(2 * P.hone);
    });
});

describe('with no bill to bring back', () => {
    it('a visit where nothing was bought opens on the map', () => {
        const run = atTheSmith();
        run.store.getState().save();
        expect(slot(run)).not.toHaveProperty('unpaidAnvil');
        const again = reopen(run);
        expect(selectHasAnyActiveSession(again.store.getState())).toBe(false);
    });

    it('a bill for another place is dropped and opens nothing', () => {
        const run = atTheSmith();
        run.actions.honeBlacksmith('body');
        const saved = slot(run);
        const elsewhere = boot({ ...saved, world: settledBreakwater() });
        expect(elsewhere.actions.reopenUnpaidAnvil()).toBe(false);
        expect(selectHasAnyActiveSession(elsewhere.store.getState())).toBe(false);
        expect(gs(elsewhere).unpaidAnvil).toBeUndefined();
        expect(gs(elsewhere).player.currency).toBe(PURSE);
    });
});
