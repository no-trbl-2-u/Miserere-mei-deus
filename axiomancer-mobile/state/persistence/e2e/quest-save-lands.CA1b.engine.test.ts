/**
 * Hermetic E2E: a quest change is in the stored slot without a clean exit.
 *
 * The run saw a quest the tracker showed missing from the stored slot for
 * 15 s, and a hard kill with no `pagehide` lost it. Each case here plays the
 * app's own path on the real AsyncStorage adapter (its official jest mock,
 * the production 500 ms debounce) and reads the stored bytes 1 s past the
 * debounce, with no `flush()` and no `<SaveOnExit>`: what a killed tab
 * would leave behind.
 *
 *   A4  the first quest, given by the windmill's arrival scene (`bw-w1`)
 *   A5  a reach ticked on arrival at the quest screen (`bw-c2`)
 *       (the turn-in and the accept after it save on their own; they are
 *       pinned as regression guards, not as proof of the arrival save)
 *   A5  a step settled on arrival (`bw-l5`), the step paying no item: an item
 *       reward saves on its own, which would hide a missing arrival save
 */

/* eslint-disable @typescript-eslint/no-require-imports */

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import {
    BREAKWATER_CHAPTER_QUESTLINE_ID,
    BREAKWATER_CHAPTER_STEPS,
    completeNode,
    giveQuestStep,
    isBeforeScene,
    placeOnNode,
    type GameState,
} from '@mechanics';

jest.mock('@react-native-async-storage/async-storage', () =>
    require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

import AsyncStorage from '@react-native-async-storage/async-storage';

import { createAppActions, type AppActions } from '@/state/actions';
import { startNewGameAction } from '@/state/menu/store-actions';
import { createAsyncStorageAdapter, DEFAULT_DEBOUNCE_MS } from '@/state/persistence/asyncStorageAdapter';
import { DEFAULT_MIGRATIONS, unwrap, type StoredEnvelope } from '@/state/persistence/migrations';
import { slotStorageKey } from '@/state/persistence/saveSlots';
import { createAppStore, type AppStore } from '@/state/store';

const SLOT = 1;
const { fishermen, lighthouse, keep } = BREAKWATER_CHAPTER_STEPS;

beforeEach(() => {
    jest.useFakeTimers();
});

afterEach(async () => {
    jest.useRealTimers();
    await AsyncStorage.clear();
    jest.restoreAllMocks();
});

interface Run {
    store: AppStore;
    actions: AppActions;
}

/** NEW GAME in slot 1 on the real adapter, its first write landed. */
async function newRun(): Promise<Run> {
    const adapter = createAsyncStorageAdapter();
    await adapter.preload();
    const store = createAppStore({ adapter });
    startNewGameAction(store, adapter, SLOT, undefined, 'the-chosen');
    await adapter.flush();
    return { store, actions: createAppActions(store) };
}

function gs(store: AppStore): GameState {
    return store.getState() as unknown as GameState;
}

/** The debounce and 1 s more pass; nothing flushes, nothing hides the page. */
async function waitPastDebounce(): Promise<void> {
    await jest.advanceTimersByTimeAsync(DEFAULT_DEBOUNCE_MS + 1_000);
}

/** The state the stored slot holds now, read off its bytes. */
async function storedSlot(): Promise<GameState> {
    const raw = await AsyncStorage.getItem(slotStorageKey(SLOT));
    expect(raw).not.toBeNull();
    return unwrap(JSON.parse(raw as string) as StoredEnvelope, DEFAULT_MIGRATIONS);
}

const names = (quests: readonly { name: string }[]): string[] => quests.map((q) => q.name);

/** Resolve the node underfoot, through its before-scene when it has one (the map screen's arrival). */
function arrive({ store, actions }: Run): void {
    actions.resolveCurrentMapEvent();
    const pending = store.getState().event?.pending?.event;
    if (pending && isBeforeScene(pending)) actions.continueToNode();
}

/**
 * Seat the run on `from` (its elite beaten, so the held road is open) with the
 * quests `seat` gives, written to the slot, then walk to `to`.
 */
async function walk(run: Run, from: string, to: string, seat: (s: GameState) => GameState): Promise<void> {
    const seated = seat(gs(run.store));
    run.store.setState({ quests: seated.quests, world: completeNode(placeOnNode(seated.world, from), from) } as never);
    run.store.getState().save();
    await waitPastDebounce();
    expect(run.actions.moveTo(to).moved).toBe(true);
    // The move's own save lands before the arrival resolves. A write still
    // pending would read the later state when it fires and hide a missing save.
    await waitPastDebounce();
}

describe('a quest change reaches the stored slot within 1 s past the debounce, with no clean exit', () => {
    it('A4: the first quest, given by the windmill scene on bw-w1', async () => {
        const run = await newRun();
        expect(names((await storedSlot()).quests.active)).toEqual([]);

        arrive(run);
        expect(names(gs(run.store).quests.active)).toEqual([fishermen]);

        await waitPastDebounce();
        const saved = await storedSlot();
        expect(saved.world.currentMap.currentNode).toBe('bw-w1');
        expect(names(saved.quests.active)).toEqual([fishermen]);
        expect(saved.world.currentMap.seenScenes).toContain('bw-w1');
    });

    it('A5: a reach ticked on arrival is stored before any button; then the turn-in and accept still land (bw-c2)', async () => {
        const run = await newRun();
        await walk(run, 'bw-c1', 'bw-c2', (s) => giveQuestStep(s, BREAKWATER_CHAPTER_QUESTLINE_ID, 1));
        arrive(run);
        expect(run.store.getState().quest?.open?.node).toBe(2);

        // The reach the arrival ticked, before any button on the quest screen:
        // the only assertion here that depends on the arrival save.
        await waitPastDebounce();
        let saved = await storedSlot();
        const met = saved.quests.active.find((q) => q.name === fishermen);
        expect(met?.objectives.every((o) => o.currentCount >= o.requiredCount)).toBe(true);

        expect(run.actions.turnInQuestStep()).toBe(true);
        await waitPastDebounce();
        saved = await storedSlot();
        expect(saved.world.currentMap.currentNode).toBe('bw-c2');
        expect(saved.quests.completed).toContain(fishermen);

        expect(run.actions.acceptQuestStep()).toBe(true);
        await waitPastDebounce();
        saved = await storedSlot();
        expect(names(saved.quests.active)).toEqual([lighthouse]);
    });

    it('A5: a step settled on arrival at bw-l5, paying no item', async () => {
        const run = await newRun();
        await walk(run, 'bw-l4', 'bw-l5', (s) => {
            const given = giveQuestStep(s, BREAKWATER_CHAPTER_QUESTLINE_ID, 1);
            const one = { ...given, quests: { ...given.quests, active: [], completed: [fishermen] } };
            const two = giveQuestStep(one, BREAKWATER_CHAPTER_QUESTLINE_ID, 2);
            // No relic or item on the step: the item-reward offer saves on its
            // own and would land the settle even with no arrival save.
            const bare = two.quests.active.map((q) => ({ ...q, reward: { kind: 'currency' as const, amount: 1 }, rewards: [] }));
            return { ...two, quests: { ...two.quests, active: bare } } as GameState;
        });
        arrive(run);
        expect(gs(run.store).quests.completed).toContain(lighthouse);

        await waitPastDebounce();
        const saved = await storedSlot();
        expect(saved.world.currentMap.currentNode).toBe('bw-l5');
        expect(saved.quests.completed).toContain(lighthouse);
        expect(names(saved.quests.active)).not.toContain(lighthouse);

        // And the step the lighthouse offers, accepted on its quest screen.
        expect(run.actions.acceptQuestStep()).toBe(true);
        await waitPastDebounce();
        expect(names((await storedSlot()).quests.active)).toEqual([keep]);
    });
});
