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
import { selectVisitFightOwed, selectVisitVM, type VisitVM } from '@/state/presenters/visit.engine';
import { createAppStore, type AppStore } from '@/state/store';
import { createMemoryAdapter, type MemoryAdapter } from '@/test-utils/memoryAdapter';
import { settledBreakwater } from '@/test-utils/settledBreakwater';
import { upgradeByA11yAction } from '@/test-utils/cardUpgrade';
import { visitSaleLine } from '@/state/presenters/visit.copy';

// The real visitors, and someone every night a test sleeps.
jest.mock('../../../axiomancer-mechanics/src/World/RestVisit/restvisit.content', () => {
    const actual = jest.requireActual('../../../axiomancer-mechanics/src/World/RestVisit/restvisit.content') as {
        RESTVISIT_TUNING: object;
    };
    return { ...actual, RESTVISIT_TUNING: { ...actual.RESTVISIT_TUNING, campChance: 1, villageChance: 1 } };
});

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

/** The night is rolled from the run's id, so a case names the run it sleeps in. */
function hurt(store: AppStore, run: number) {
    store.setState({
        runId: `night-${run}`,
        player: { ...gs(store).player, health: 100, maxHealth: 200, currency: 60, knownCards: DECK, combatRewardCards: [] },
    } as never);
}

/** Walks onto the west cliff road's rest. */
function atCamp(n = 0) {
    const run = boot(settledBreakwater('bw-w2'));
    hurt(run.store, n);
    expect(run.actions.moveTo('bw-w4').moved).toBe(true);
    run.actions.resolveCurrentMapEvent();
    if (!run.store.getState().rest.session) run.actions.continueToNode();
    expect(run.store.getState().rest.session).toBeTruthy();
    return run;
}

function atVillage(n = 0) {
    const run = boot(settledBreakwater('bw-t4'));
    hurt(run.store, n);
    run.actions.resolveCurrentMapEvent();
    if (run.store.getState().event.pending?.event.kind !== 'village') run.actions.continueToNode();
    expect(run.store.getState().event.pending?.event.kind).toBe('village');
    return run;
}

type Run = ReturnType<typeof boot>;
const vmOf = (run: Run): VisitVM => selectVisitVM(run.store.getState() as never)!;

/** The first run whose night answers `answer` the way `wanted` says, replayed fresh. */
function night(place: 'camp' | 'village', answer: 'rest' | 'attack' | 'greet', wanted: (run: Run) => boolean): number {
    for (let n = 0; n < 400; n++) {
        const run = place === 'camp' ? atCamp(n) : atVillage(n);
        if (place === 'camp') run.actions.chooseRestChoiceOffer('rest');
        else run.actions.restAtVillage();
        run.actions.answerVisit(answer);
        if (wanted(run)) return n;
    }
    throw new Error(`no run found: ${place} ${answer}`);
}

const healed = (run: Run) => gs(run.store).player.health - 100;
const chipLines = (run: Run) => vmOf(run).answered?.chips ?? [];

function screen(store: AppStore) {
    return render(
        <GameStoreProvider store={store}>
            <RestScreen />
        </GameStoreProvider>,
    );
}

const press = (ui: ReturnType<typeof screen>, id: string) => act(() => { fireEvent.press(ui.getByTestId(id)); });

describe('a visitor at a camp', () => {
    it('comes before the dream, claims the night with no heal, and says nothing of any result', () => {
        const run = atCamp();
        const ui = screen(run.store);
        act(() => run.actions.chooseRestChoiceOffer('rest'));

        expect(ui.getByTestId('visit-line').props.children).toBe(vmOf(run).arriving);
        expect(vmOf(run).name).toBe('The Offering-Bearer');
        expect(ui.queryByText(/heal|VITAE|shillings/i)).toBeNull();
        for (const name of ['CONTINUE RESTING', 'SURPRISE ATTACK', 'WAKE AND GREET']) {
            expect(ui.getByLabelText(name)).toBeTruthy();
        }
        expect(ui.queryByTestId('visit-continue')).toBeNull();
        expect(ui.queryByTestId('visit-chips')).toBeNull();
        expect(ui.queryByTestId('rest-night')).toBeNull();
        expect(gs(run.store).player.health).toBe(100);
        expect(gs(run.store).world.currentMap.consumedNodes).toContain('bw-w4');
        expect(selectHasAnyActiveSession(run.store.getState())).toBe(true);
    });

    it('CONTINUE RESTING names the heal, and the dawn follows without paying twice', () => {
        const run = atCamp(night('camp', 'rest', (r) => healed(r) > 0 && !vmOf(r).ask));
        const ui = screen(run.store);
        act(() => run.actions.chooseRestChoiceOffer('rest'));
        press(ui, 'visit-answer-rest');
        const gained = healed(run);
        expect(ui.getByText(`+${gained} VITAE`)).toBeTruthy();

        press(ui, 'visit-continue');
        expect(ui.queryByTestId('visit-panel')).toBeNull();
        const dawn = selectRestVM(run.store.getState() as never);
        expect(dawn.health).toBe(gs(run.store).player.health);
        expect(dawn.outcome?.healed).toBe(0);
        act(() => { run.actions.claimRestOutcome(); });
        expect(healed(run)).toBe(gained);
        expect(selectHasAnyActiveSession(run.store.getState())).toBe(false);
    });

    it('a night that hurts names the VITAE lost', () => {
        const n = night('camp', 'rest', (r) => healed(r) < 0 && !gs(r.store).visitors?.fight);
        const run = atCamp(n);
        run.actions.chooseRestChoiceOffer('rest');
        run.actions.answerVisit('rest');
        expect(chipLines(run)).toContain(`-${-healed(run)} VITAE`);
    });

    it('WAKE AND GREET asks on the removal list and cannot be left until picked', () => {
        const run = atCamp(night('camp', 'greet', (r) => vmOf(r).ask?.kind === 'remove-card'));
        const ui = screen(run.store);
        act(() => run.actions.chooseRestChoiceOffer('rest'));
        press(ui, 'visit-answer-greet');
        expect(ui.queryByTestId('visit-continue')).toBeNull();
        act(() => run.actions.closeVisit());
        expect(ui.getByTestId('visit-remove')).toBeTruthy();

        press(ui, 'visit-remove-card-sin-eater');
        expect(gs(run.store).player.knownCards).not.toContain('sin-eater');
        expect(ui.getByText(/^Removed /)).toBeTruthy();
    });

    it('survives closing the game, with the same visitor', () => {
        const first = atCamp();
        act(() => first.actions.chooseRestChoiceOffer('rest'));
        const before = vmOf(first);

        const saved = JSON.parse(JSON.stringify(first.adapter.load())) as GameState;
        const again = boot(settledBreakwater(), saved);
        expect(vmOf(again)).toEqual(before);
        expect(selectOpenSessionRoute(again.store.getState())).toBe('/rest');
        const ui = screen(again.store);
        press(ui, 'visit-answer-attack');
        expect(ui.getByTestId('visit-line')).toBeTruthy();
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

    it('a pick owed by a night fight comes back after the win', () => {
        const n = night('camp', 'attack', (r) => gs(r.store).visitors?.fight?.prize?.kind === 'upgrade');
        const run = atCamp(n);
        run.actions.chooseRestChoiceOffer('rest');
        run.actions.answerVisit('attack');
        run.actions.closeVisit();
        expect(run.store.getState().rest.session).toBeNull();
        expect(run.actions.beginVisitFight()).not.toBeNull();
        run.actions.endCombat('victory');
        expect(vmOf(run).ask?.kind).toBe('upgrade');
        expect(selectOpenSessionRoute(run.store.getState())).toBe('/rest');
    });
});

describe('a rest with boots on', () => {
    const wear = (run: Run, worn: 'warden' | 'quiet') =>
        run.store.setState({ boots: { worn, left: {}, used: [] } } as never);

    /** Works the camp through without sleeping, then opens it again with the Warden's Boots. */
    function wardensRest() {
        const run = atCamp();
        wear(run, 'warden');
        run.actions.chooseRestChoiceOffer('upgrade');
        run.actions.pickRestChoiceUpgrade(run.store.getState().rest.session!.upgradableCardIds[0]!);
        expect(run.actions.claimRestOutcome().applied).toBe(true);
        expect(selectVisitVM(run.store.getState() as never)).toBeNull();
        expect(run.actions.restByWardenBoots()).toBe(true);
        expect(run.store.getState().rest.session).toBeTruthy();
        return run;
    }

    it('brings a visitor to a camp rest taken with the Warden\'s Boots', () => {
        const run = wardensRest();
        const ui = screen(run.store);
        act(() => run.actions.chooseRestChoiceOffer('rest'));
        expect(vmOf(run).name).toBe('The Offering-Bearer');
        press(ui, 'visit-answer-attack');
        expect(ui.getByTestId('visit-line')).toBeTruthy();
    });

    it('brings nobody to the Quiet Boots, at a camp or in a village', () => {
        const camp = atCamp();
        wear(camp, 'quiet');
        camp.actions.chooseRestChoiceOffer('rest');
        expect(selectVisitVM(camp.store.getState() as never)).toBeNull();

        const village = atVillage();
        wear(village, 'quiet');
        expect(village.actions.restAtVillage()).toMatchObject({ ok: true, spent: 6 });
        expect(selectVisitVM(village.store.getState() as never)).toBeNull();
    });
});

describe('a visitor in a village', () => {
    it('refuses a short purse before anyone is rolled', () => {
        const run = atVillage();
        run.store.setState({ player: { ...gs(run.store).player, currency: 5 } } as never);
        expect(run.actions.restAtVillage().ok).toBe(false);
        expect(gs(run.store).visitors).toBeUndefined();
    });

    it('drops a visit that cannot be opened before it rolls the next, at a camp and in a village', () => {
        const dead = {
            met: [], nights: 1, villageNights: {}, boots: [],
            open: { visitorId: 'gone', nodeId: 'bw-w4', night: 0, seed: 1, healAmount: 20, price: 0 },
        };
        const camp = atCamp();
        camp.store.setState({ visitors: dead } as never);
        camp.actions.chooseRestChoiceOffer('rest');
        expect(vmOf(camp).name).toBe('The Offering-Bearer');

        const village = atVillage();
        village.store.setState({ visitors: dead } as never);
        expect(village.actions.restAtVillage()).toMatchObject({ visited: true });
        expect(gs(village.store).visitors?.open?.visitorId).not.toBe('gone');
    });

    it('takes nothing until the answer, and the village rest is used', () => {
        const run = atVillage();
        expect(run.actions.restAtVillage()).toEqual({ ok: true, spent: 0, scarMended: 0, visited: true });
        expect(gs(run.store).player).toMatchObject({ health: 100, currency: 60 });
        expect(vmOf(run).arriving.length).toBeGreaterThan(0);
        expect(selectOpenSessionRoute(run.store.getState())).toBe('/rest');
        expect(run.actions.restAtVillage().ok).toBe(false);
    });

    it('takes the price only with a heal', () => {
        const quiet = (r: Run) => !gs(r.store).visitors?.fight
            && !chipLines(r).some((c) => c.includes('shillings')) && !vmOf(r).ask;
        const slept = atVillage(night('village', 'rest', (r) => quiet(r) && healed(r) > 0));
        slept.actions.restAtVillage();
        slept.actions.answerVisit('rest');
        expect(gs(slept.store).player.currency).toBe(54);

        const awake = atVillage(night('village', 'rest', (r) => quiet(r) && healed(r) === 0));
        awake.actions.restAtVillage();
        awake.actions.answerVisit('rest');
        expect(gs(awake.store).player.currency).toBe(60);
    });

    /** A run whose surprise attack starts a fight, answered and left. */
    function intoTheFight() {
        const n = night('village', 'attack', (r) => !!gs(r.store).visitors?.fight);
        const run = atVillage(n);
        run.actions.restAtVillage();
        run.actions.answerVisit('attack');
        expect(selectVisitFightOwed(run.store.getState())).toBe(false);
        run.actions.closeVisit();
        expect(selectVisitFightOwed(run.store.getState())).toBe(true);
        return run;
    }

    it('a fight is staged after the visit, and walking away sends the player nowhere', () => {
        const { store, actions } = intoTheFight();
        expect(actions.beginVisitFight()).not.toBeNull();
        actions.fleeEncounter();
        actions.endCombat('flee');
        expect(gs(store).world.currentMap.currentNode).toBe('bw-t4');
        expect(gs(store).visitors?.fight).toBeUndefined();
        expect(store.getState().event.pending?.event.kind).toBe('village');
    });

    it('an owed fight survives closing the game', () => {
        const first = intoTheFight();
        const saved = JSON.parse(JSON.stringify(first.adapter.load())) as GameState;
        const again = boot(settledBreakwater(), saved);
        expect(selectVisitFightOwed(again.store.getState())).toBe(true);
        expect(again.actions.beginVisitFight()).not.toBeNull();
    });
});

describe('the picks a visitor asks for, pressed on the screen', () => {
    /** A run whose greeting ends on an ask of `kind`, opened on the screen and greeted. */
    function greeted(place: 'camp' | 'village', kind: 'die' | 'sale' | 'upgrade') {
        const n = night(place, 'greet', (r) => vmOf(r).ask?.kind === kind);
        const run = place === 'camp' ? atCamp(n) : atVillage(n);
        const ui = screen(run.store);
        if (place === 'camp') act(() => run.actions.chooseRestChoiceOffer('rest'));
        else act(() => { run.actions.restAtVillage(); });
        press(ui, 'visit-answer-greet');
        return { run, ui };
    }

    it('a die pick names the die, is written as a chip, and lets the visit close', () => {
        const { run, ui } = greeted('village', 'die');
        const ask = vmOf(run).ask;
        if (ask?.kind !== 'die') throw new Error('no die ask');
        expect(ui.getByTestId('visit-die')).toBeTruthy();
        expect(ui.queryByTestId('visit-continue')).toBeNull();
        const pick = ask.dice[0]!;
        expect(ui.getByLabelText(`Pick the ${pick.label} die`)).toBeTruthy();
        press(ui, `visit-die-${pick.die}`);
        expect(ui.queryByTestId('visit-die')).toBeNull();
        expect(chipLines(run).some((c) => c.endsWith(`${pick.label} die`))).toBe(true);
        expect(ui.getByText(chipLines(run).find((c) => c.endsWith(`${pick.label} die`))!)).toBeTruthy();
        expect(ui.getByTestId('visit-continue')).toBeTruthy();
    });

    it('a sale shows its name and price, and BUY takes exactly that price', () => {
        const { run, ui } = greeted('village', 'sale');
        const ask = vmOf(run).ask;
        if (ask?.kind !== 'sale') throw new Error('no sale ask');
        expect(ui.getByText(visitSaleLine(ask.name, ask.price))).toBeTruthy();
        expect(ui.getByLabelText(`Buy ${ask.name} for ${ask.price} shillings`)).toBeTruthy();
        press(ui, 'visit-buy');
        expect(gs(run.store).player.currency).toBe(60 - ask.price);
        expect(ui.queryByTestId('visit-sale')).toBeNull();
        expect(chipLines(run).length).toBeGreaterThan(0);
        expect(ui.getByTestId('visit-continue')).toBeTruthy();
    });

    it('NOT TODAY takes nothing and closes the offer', () => {
        const { run, ui } = greeted('village', 'sale');
        const before = gs(run.store).player;
        press(ui, 'visit-decline');
        expect(ui.queryByTestId('visit-sale')).toBeNull();
        expect(gs(run.store).player.currency).toBe(before.currency);
        expect(gs(run.store).player.knownCards).toEqual(before.knownCards);
        expect(ui.getByTestId('visit-continue')).toBeTruthy();
    });

    it('BUY does nothing when the purse is short', () => {
        const { run, ui } = greeted('village', 'sale');
        act(() => { run.store.setState({ player: { ...gs(run.store).player, currency: 0 } } as never); });
        expect(ui.getByLabelText(/^Buy .* shillings$/)).toBeDisabled();
        press(ui, 'visit-buy');
        expect(gs(run.store).player.currency).toBe(0);
        expect(ui.getByTestId('visit-sale')).toBeTruthy();
    });

    it('an upgrade ask is answered on the beads, and reads upgraded', () => {
        const { run, ui } = greeted('camp', 'upgrade');
        expect(ui.getByTestId('card-upgrade-sheet')).toBeTruthy();
        act(() => { upgradeByA11yAction(ui); });
        expect(ui.queryByTestId('card-upgrade-sheet')).toBeNull();
        expect(chipLines(run).some((c) => c.endsWith(' upgraded'))).toBe(true);
        expect(ui.getByTestId('visit-continue')).toBeTruthy();
    });
});
