/**
 * Hermetic e2e: a night visitor at a camp and in a village, driven through the
 * app's actions and the `/rest` screen with test visitors.
 */

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import {
    STARTING_CARD_IDS,
    getRng,
    setRng,
    setSeed,
    type GameState,
    type WorldState,
} from '@mechanics';

import RestScreen from '@/app/rest';
import { createAppActions } from '@/state/actions';
import { skipCurrentEvent } from '@/state/dev/skip-event';
import { GameStoreProvider } from '@/state/GameStoreProvider';
import { selectHasAnyActiveSession, selectOpenSessionRoute } from '@/state/presenters/navigation.engine';
import { selectRestVM } from '@/state/presenters/rest.engine';
import { selectVisitFightOwed, selectVisitVM } from '@/state/presenters/visit.engine';
import { createAppStore, type AppStore } from '@/state/store';
import { createMemoryAdapter, type MemoryAdapter } from '@/test-utils/memoryAdapter';
import { settledBreakwater } from '@/test-utils/settledBreakwater';
import { TEST_CAMP_LINE, TEST_COMMON_LINE } from '@/test-utils/visitors';

jest.mock('../../../axiomancer-mechanics/src/World/RestVisit/restvisit.content', () => ({
    RESTVISIT_TUNING: { campChance: 1, villageChance: 1, ownShare: 0, healChance: 1 },
    visitorsFor: () => (jest.requireActual('@/test-utils/visitors') as typeof import('@/test-utils/visitors')).TEST_VISITORS,
}));

jest.mock('@/lib/platform/router', () => {
    const router = { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true };
    return { useRouter: () => router };
});

const originalRng = getRng();
beforeEach(() => setSeed('night-visit'));
afterEach(() => setRng(originalRng));

/** Above the removal floor, so a removal can take one. */
const DECK = [...STARTING_CARD_IDS, 'sin-eater', 'rank-breath'];

const gs = (store: AppStore) => store.getState() as unknown as GameState;

function boot(world: WorldState, saved: GameState | null = null) {
    const adapter: MemoryAdapter = createMemoryAdapter(saved);
    const store = createAppStore({ adapter, overrides: saved ? undefined : { world } });
    const actions = createAppActions(store);
    return { store, actions, adapter };
}

function hurt(store: AppStore) {
    store.setState({ player: { ...gs(store).player, health: 100, maxHealth: 200, currency: 40, knownCards: DECK, combatRewardCards: [] } } as never);
}

/** Walks onto the west cliff road's rest. */
function atCamp() {
    const run = boot(settledBreakwater('bw-w2'));
    hurt(run.store);
    expect(run.actions.moveTo('bw-w4').moved).toBe(true);
    run.actions.resolveCurrentMapEvent();
    if (!run.store.getState().rest.session) run.actions.continueToNode();
    expect(run.store.getState().rest.session).toBeTruthy();
    return run;
}

function screen(store: AppStore) {
    return render(
        <GameStoreProvider store={store}>
            <RestScreen />
        </GameStoreProvider>,
    );
}

const press = (ui: ReturnType<typeof screen>, id: string) => act(() => { fireEvent.press(ui.getByTestId(id)); });

describe('a visitor at a camp', () => {
    it('comes before the dream, claims the night with no heal, and shows no result', () => {
        const { store, actions } = atCamp();
        const ui = screen(store);
        act(() => actions.chooseRestChoiceOffer('rest'));

        expect(ui.getByTestId('visit-line').props.children).toBe(TEST_CAMP_LINE);
        // Nothing on the screen says what an answer may do.
        expect(ui.queryByText(/heal|VITAE|rest can/i)).toBeNull();
        for (const name of ['CONTINUE RESTING', 'SURPRISE ATTACK', 'WAKE AND GREET']) {
            expect(ui.getByLabelText(name)).toBeTruthy();
        }
        expect(ui.queryByTestId('visit-continue')).toBeNull();
        expect(ui.queryByTestId('visit-chips')).toBeNull();
        expect(ui.queryByTestId('rest-night')).toBeNull();
        expect(gs(store).player.health).toBe(100);
        expect(gs(store).world.currentMap.consumedNodes).toContain('bw-w4');
        expect(selectHasAnyActiveSession(store.getState())).toBe(true);
    });

    it('CONTINUE RESTING heals, names the change, and the dawn follows without paying twice', () => {
        const { store, actions } = atCamp();
        const ui = screen(store);
        act(() => actions.chooseRestChoiceOffer('rest'));
        press(ui, 'visit-answer-rest');
        const healed = gs(store).player.health - 100;
        expect(healed).toBeGreaterThan(0);
        expect(ui.getByText(`+${healed} VITAE`)).toBeTruthy();

        press(ui, 'visit-continue');
        expect(ui.queryByTestId('visit-panel')).toBeNull();
        const dawn = selectRestVM(store.getState() as never);
        expect(dawn.health).toBe(gs(store).player.health);
        expect(dawn.outcome?.healed).toBe(0);
        act(() => { actions.claimRestOutcome(); });
        expect(gs(store).player.health).toBe(100 + healed);
        expect(selectHasAnyActiveSession(store.getState())).toBe(false);
    });

    it('SURPRISE ATTACK gives no heal', () => {
        const { store, actions } = atCamp();
        const ui = screen(store);
        act(() => actions.chooseRestChoiceOffer('rest'));
        press(ui, 'visit-answer-attack');
        expect(gs(store).player.health).toBe(100);
        expect(gs(store).player.currency).toBe(65);
        expect(ui.getByText('+25 shillings')).toBeTruthy();
    });

    it('WAKE AND GREET asks on the removal list and cannot be left until picked', () => {
        const { store, actions } = atCamp();
        const ui = screen(store);
        act(() => actions.chooseRestChoiceOffer('rest'));
        press(ui, 'visit-answer-greet');
        expect(ui.queryByTestId('visit-continue')).toBeNull();
        act(() => actions.closeVisit());
        expect(ui.getByTestId('visit-remove')).toBeTruthy();

        press(ui, 'visit-remove-card-sin-eater');
        expect(gs(store).player.knownCards).not.toContain('sin-eater');
        expect(ui.getByText(/^Removed /)).toBeTruthy();
        expect(ui.getByTestId('visit-continue')).toBeTruthy();
    });

    it('survives closing the game, with the same visitor', () => {
        const first = atCamp();
        act(() => first.actions.chooseRestChoiceOffer('rest'));
        const before = selectVisitVM(first.store.getState() as never);

        const saved = JSON.parse(JSON.stringify(first.adapter.load())) as GameState;
        const again = boot(settledBreakwater(), saved);
        expect(selectVisitVM(again.store.getState() as never)).toEqual(before);
        expect(selectOpenSessionRoute(again.store.getState())).toBe('/rest');
        const ui = screen(again.store);
        press(ui, 'visit-answer-rest');
        press(ui, 'visit-continue');
        expect(gs(again.store).visitors?.open).toBeUndefined();
        expect(gs(again.store).player.health).toBeGreaterThan(100);
    });

    it('the dev SKIP EVENT rests with nobody coming', () => {
        const { store, actions } = atCamp();
        skipCurrentEvent(store, actions);
        expect(selectVisitVM(store.getState() as never)).toBeNull();
        expect(gs(store).player.health).toBeGreaterThan(100);
    });

    it('UPGRADE A CARD brings nobody', () => {
        const { store, actions } = atCamp();
        actions.chooseRestChoiceOffer('upgrade');
        expect(selectVisitVM(store.getState() as never)).toBeNull();
    });
});

describe('a visitor in a village', () => {
    function atVillage() {
        const run = boot(settledBreakwater('bw-t4'));
        hurt(run.store);
        run.actions.resolveCurrentMapEvent();
        if (run.store.getState().event.pending?.event.kind !== 'village') run.actions.continueToNode();
        expect(run.store.getState().event.pending?.event.kind).toBe('village');
        return run;
    }

    /** Answers with the fight and leaves the bedside. */
    function intoTheFight() {
        const run = atVillage();
        run.actions.restAtVillage();
        run.actions.answerVisit('greet');
        expect(selectVisitFightOwed(run.store.getState())).toBe(false);
        run.actions.closeVisit();
        expect(selectVisitFightOwed(run.store.getState())).toBe(true);
        expect(run.actions.beginVisitFight()).not.toBeNull();
        return run;
    }

    it('a fight is staged after the visit, and walking away sends the player nowhere', () => {
        const { store, actions } = intoTheFight();
        actions.fleeEncounter();
        actions.endCombat('flee');
        expect(gs(store).world.currentMap.currentNode).toBe('bw-t4');
        expect(gs(store).visitors?.fight).toBeUndefined();
        expect(gs(store).player.currency).toBe(40);
    });

    it('a win pays the visitor\'s prize', () => {
        const { store, actions } = intoTheFight();
        actions.endCombat('victory');
        expect(gs(store).player.currency).toBeGreaterThanOrEqual(70);
        expect(gs(store).visitors?.fight).toBeUndefined();
    });

    it('an owed fight survives closing the game', () => {
        const first = atVillage();
        first.actions.restAtVillage();
        first.actions.answerVisit('greet');
        first.actions.closeVisit();
        const saved = JSON.parse(JSON.stringify(first.adapter.load())) as GameState;
        const again = boot(settledBreakwater(), saved);
        expect(selectVisitFightOwed(again.store.getState())).toBe(true);
        expect(again.actions.beginVisitFight()).not.toBeNull();
    });

    it('takes nothing until the answer, and the village rest is used', () => {
        const { store, actions } = atVillage();
        const result = actions.restAtVillage();
        expect(result).toEqual({ ok: true, spent: 0, scarMended: 0, visited: true });
        expect(gs(store).player).toMatchObject({ health: 100, currency: 40 });
        expect(selectVisitVM(store.getState() as never)?.arriving).toBe(TEST_COMMON_LINE);
        expect(selectOpenSessionRoute(store.getState())).toBe('/rest');
        expect(actions.restAtVillage().ok).toBe(false);
    });

    it('takes the price only with the heal', () => {
        const rested = atVillage();
        rested.actions.restAtVillage();
        rested.actions.answerVisit('rest');
        expect(gs(rested.store).player.currency).toBe(34);
        expect(gs(rested.store).player.health).toBeGreaterThan(100);

        const attacked = atVillage();
        attacked.actions.restAtVillage();
        attacked.actions.answerVisit('attack');
        expect(gs(attacked.store).player).toMatchObject({ health: 100, currency: 65 });
    });
});
