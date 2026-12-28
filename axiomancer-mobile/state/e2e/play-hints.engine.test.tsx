/**
 * The fight's how-to-play hints: the ordered table as a pure function, then
 * the live fight route, where each line goes once the player does its thing
 * and stays gone for the run.
 */
import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';

import CombatEncounterScreen from '@/app/combat-encounter';
import { CombatBoard, type CombatBoardProps, type DragController } from '@/components/combat/encounter/CombatBoard';
import { rollEncounterDice } from '@mechanics';
import { buildCombatViewModel, INTENT_ICONS, type CombatIntentVM } from '@/state/presenters/combat-encounter.engine';
import { END_TURN_BADGE_HINT, PLAY_HINT_COPY } from '@/components/combat/encounter/play-hint.copy';
import { RESTART_NOTICE_COPY } from '@/components/combat/encounter/restart-notice.copy';
import { PLAY_HINT_FLAGS, playHintDue, type PlayHintFacts } from '@/state/combat/play-hint';
import { createAppActions } from '@/state/actions';
import { devSettingsStore } from '@/state/dev/dev-settings';
import { createAppStore, type AppStore } from '@/state/store';
import { fightRecorder } from '@/lib/fightRecorder';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { withAllProviders } from '@/test-utils/withAllProviders';

beforeEach(() => {
    jest.useFakeTimers();
    devSettingsStore.set({ forceMercyCheck: false, playLogging: false });
});

afterEach(() => {
    devSettingsStore.set({ forceMercyCheck: false, playLogging: true });
    void fightRecorder.end('retreat');
    jest.useRealTimers();
});

const ALL = Object.values(PLAY_HINT_FLAGS);
const EVERYTHING: PlayHintFacts = { canStage: true, priceUnpaid: true, intentShown: true, signReads: true, cannotAfford: true };

describe('the hint table', () => {
    it('A3: shows one hint, in the order stage, pay, end turn, scrap', () => {
        const flags: string[] = [];
        const shown: string[] = [];
        for (let due = playHintDue(flags, EVERYTHING); due; due = playHintDue(flags, EVERYTHING)) {
            shown.push(due.line);
            flags.push(PLAY_HINT_FLAGS[due.id]);
        }
        expect(shown).toEqual([
            PLAY_HINT_COPY.stage, PLAY_HINT_COPY.pay, PLAY_HINT_COPY.endTurn, PLAY_HINT_COPY.scrap,
        ]);
    });

    it('skips a hint whose condition does not hold, without retiring it', () => {
        expect(playHintDue([], { ...EVERYTHING, canStage: false, priceUnpaid: false })?.id).toBe('endTurn');
        expect(playHintDue([], EVERYTHING)?.id).toBe('stage');
    });

    it('says the sign can be tapped only where it can', () => {
        const due = { ...EVERYTHING, canStage: false, priceUnpaid: false };
        expect(playHintDue([], due)?.line).toBe(PLAY_HINT_COPY.endTurn);
        expect(playHintDue([], { ...due, signReads: false })?.line).toBe(END_TURN_BADGE_HINT);
    });

    it('A5: shows nothing once all four are done', () => {
        expect(playHintDue(ALL, EVERYTHING)).toBeNull();
    });
});

const CARDS = ['grey-strike', 'grey-strike', 'grey-strike', 'grey-strike', 'grey-strike'];

function liveFight() {
    return startRealFight(REAL_FIGHT_FIXTURE, {
        player: { knownCards: CARDS, baseStats: { heart: 8, body: 8, mind: 8 }, health: 160, maxHealth: 160 },
    });
}

function openFight(store: AppStore) {
    const view = render(withAllProviders(<CombatEncounterScreen />, { store }).tree);
    act(() => { jest.advanceTimersByTime(5000); });
    act(() => { fireEvent.press(screen.getByTestId('combat-enter')); });
    act(() => { jest.advanceTimersByTime(5000); });
    return view;
}

function board(): CombatBoardProps {
    return screen.UNSAFE_root.findAll(
        (n: { props: unknown }) => !!(n.props as Partial<CombatBoardProps>).drag && !!(n.props as Partial<CombatBoardProps>).stagedUids,
    )[0].props as CombatBoardProps;
}

const LINES = Object.values(PLAY_HINT_COPY);
/** Every hint line now on screen. */
const onScreen = () => LINES.filter((line) => screen.queryByText(line) !== null);

function stageFirst(): string {
    const uid = board().vm.hand[0]!.uid;
    act(() => { board().onStage(uid); });
    return uid;
}

/** Commit the staged card with a die that can power it (every grey card takes any). */
function pay(uid: string) {
    const die = board().vm.dice.find((d) => !d.spent && !d.isX && d.face !== 'miss')!;
    act(() => { board().onApply(uid, die.id, true); });
    act(() => { jest.advanceTimersByTime(1000); });
}

function endTurn() {
    act(() => { board().onEndPhase(); });
    act(() => { jest.advanceTimersByTime(5000); });
}

function scrapFirst() {
    act(() => { board().onDiscard(board().vm.hand[0]!.uid); });
}

describe('the hints on the fight', () => {
    it('A3/A4: one line at a time, each gone when its thing is done', () => {
        const { store, adapter } = liveFight();
        openFight(store);
        expect(onScreen()).toEqual([PLAY_HINT_COPY.stage]);

        const uid = stageFirst();
        expect(onScreen()).toEqual([PLAY_HINT_COPY.pay]);

        pay(uid);
        expect(store.getState().flags).toContain(PLAY_HINT_FLAGS.pay);
        expect(onScreen()).toEqual([PLAY_HINT_COPY.endTurn]);

        endTurn();
        expect(store.getState().flags).toContain(PLAY_HINT_FLAGS.endTurn);
        // Nothing to scrap for while every card can still be paid for; spend
        // until one cannot.
        for (let i = 0; i < 4 && onScreen().length === 0; i += 1) pay(stageFirst());
        expect(onScreen()).toEqual([PLAY_HINT_COPY.scrap]);

        scrapFirst();
        expect(onScreen()).toEqual([]);
        expect(adapter.load()?.flags).toEqual(expect.arrayContaining(ALL));
    });

    it('A4: a new run teaches again', () => {
        const first = liveFight();
        const view = openFight(first.store);
        stageFirst();
        view.unmount();

        openFight(liveFight().store);
        expect(onScreen()).toEqual([PLAY_HINT_COPY.stage]);
    });

    it('A5: a run that has done all four sees no hint in a later fight', () => {
        const { store } = liveFight();
        store.setState((s) => ({ flags: [...((s as unknown as { flags?: string[] }).flags ?? []), ...ALL] }) as never);
        openFight(store);
        expect(onScreen()).toEqual([]);
        stageFirst();
        expect(onScreen()).toEqual([]);
        endTurn();
        expect(onScreen()).toEqual([]);
    });

    it('a restarted fight shows no hint, a staged card included, and its notice leaves once a card is staged', () => {
        const fight = liveFight();
        openFight(fight.store).unmount();

        // The app closes and opens again: only the save survives, and the node's arrival is played again.
        const store = createAppStore({ adapter: createMemoryAdapter(fight.adapter.load()) });
        const actions = createAppActions(store);
        actions.resolveCurrentMapEvent();
        expect(actions.beginHazardEncounter()).not.toBeNull();
        openFight(store);
        expect(screen.getByTestId('combat-restart-notice')).toHaveTextContent(RESTART_NOTICE_COPY);
        expect(onScreen()).toEqual([]);
        stageFirst();
        expect(onScreen()).toEqual([]);
        expect(screen.queryByTestId('combat-restart-notice')).toBeNull();
    });
});

describe('the end-turn hint on the board reads the foe\'s sign', () => {
    const { store, combat } = startRealFight(REAL_FIGHT_FIXTURE, { seed: 16 });
    const live = buildCombatViewModel(rollEncounterDice(combat).state);
    const drag = { begin: () => undefined, end: () => undefined, active: null, x: { value: 0 }, y: { value: 0 } } as unknown as DragController;
    const mountWith = (type: CombatIntentVM['type']) => {
        const vm = { ...live, enemy: { ...live.enemy, intent: { ...live.enemy.intent, type, ...INTENT_ICONS[type], moveName: null, words: [] } } };
        render(withAllProviders(
            <CombatBoard
                vm={vm} drag={drag} stagedUids={[]} hintFlags={[PLAY_HINT_FLAGS.stage, PLAY_HINT_FLAGS.pay]}
                onApply={jest.fn()} onStage={jest.fn()} onUnstage={jest.fn()} onDiscard={jest.fn()}
                onSignature={jest.fn()} onEndPhase={jest.fn()} onInspect={jest.fn()}
            />,
            { store },
        ).tree);
    };

    it('a foe whose sign can be tapped says END ends the turn', () => {
        mountWith('attack');
        expect(screen.getByTestId('combat-stage-hint')).toHaveTextContent(PLAY_HINT_COPY.endTurn);
    });

    it('a foe on the older badge, which a tap does not read, gets the badge line', () => {
        mountWith('damage');
        expect(screen.getByTestId('combat-stage-hint')).toHaveTextContent(END_TURN_BADGE_HINT);
    });
});
