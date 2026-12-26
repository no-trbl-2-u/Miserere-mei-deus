/**
 * Hermetic E2E Tests — MEMOIR presenter.
 *
 * Pins the VM shape end-to-end, then the quest, chronicle and remains
 * section contents.
 *
 * Hermetic = self-contained + deterministic + isolated.
 * See docs/testing.md for the full standard.
 */

import { afterEach, describe, it, expect, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import React from 'react';
import {
    BREAKWATER_CHAPTER_QUESTLINE, ENEMY_REGISTRY, completeQuest, createGameStore, createStartingWorld,
    listQuestlines, placeOnNode, settleQuestLog, startQuest, stepQuest,
    type GameState, type QuestLog, type RunLogEntry,
} from '@mechanics';

import MemoirScreen from '@/app/(tabs)/memoir/index';

import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import {
    selectMemoirViewModel,
    type MemoirViewModel,
} from '@/state/presenters/memoir.engine';
import { createAppStore, getEmitterForStore, type AppStore, type AppStoreState } from '@/state/store';
import { createAppActions } from '@/state/actions';
import { hydrateStoreWithGameState } from '@/state/menu/store-actions';
import { openQuestScreenAction } from '@/state/quest/store-actions';
import { questTitle } from '@/state/presenters/engine-id-copy';
import { withAllProviders } from '@/test-utils/withAllProviders';

jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true }),
}));

/** Renders the Ledger screen over a fresh app store carrying `patch`. */
function mountLedger(patch: Record<string, unknown>): void {
    const store = createAppStore({ adapter: createMemoryAdapter() });
    store.setState(patch as unknown as Partial<AppStoreState>);
    render(withAllProviders(React.createElement(MemoirScreen), { store }).tree);
}

afterEach(() => {
    jest.restoreAllMocks();
});

describe('selectMemoirViewModel: shape contract', () => {
    it('returns a fully-shaped MemoirViewModel for a fresh game', () => {
        const store = createGameStore(createMemoryAdapter());

        const vm: MemoirViewModel = selectMemoirViewModel(store.getState());

        // Headers + section eyebrows — all sourced from the VM so the
        // screen carries no inline literals (Hard Rule #8).
        expect(typeof vm.headerEyebrow).toBe('string');
        expect(vm.headerEyebrow.length).toBeGreaterThan(0);
        expect(typeof vm.headerSubline).toBe('string');
        expect(vm.headerSubline.length).toBeGreaterThan(0);
        expect(vm.chronicleEyebrow).toBe('✠ A CHRONICLE');
        expect(vm.questsEyebrow).toBe('✠ ERRANDS');
        expect(vm.questsActiveEyebrow).toBe('✠ AT HAND');
        expect(vm.questsCompletedEyebrow).toBe('✠ COMPLETED');
        expect(vm.questsForgottenEyebrow).toBe('✠ FORGOTTEN');

        // Sections — a fresh game's chronicle is empty.
        expect(Array.isArray(vm.chronicle)).toBe(true);
        expect(vm.chronicle.length).toBe(0);
        expect(Array.isArray(vm.quests.active)).toBe(true);
        expect(Array.isArray(vm.quests.completed)).toBe(true);
        expect(Array.isArray(vm.quests.forgotten)).toBe(true);

        // The VM carries no MEASURE section (GRACE band + philosophical bent).
        expect(vm).not.toHaveProperty('measureEyebrow');
        expect(vm).not.toHaveProperty('moralAlignment');
        expect(vm).not.toHaveProperty('exemplarQuote');

        // Empty-state copy locked per the brief.
        expect(vm.emptyChronicle).toBe('the page is bare.');
        expect(vm.emptyQuests).toBe('no errands written here.');
    });

    it('substitutes the player name into the header sub-line when available', () => {
        const store = createGameStore(createMemoryAdapter());
        // Fresh-game player is created with a default name. Confirm the
        // sub-line picks that name up rather than falling back.
        const playerName = store.getState().player?.name ?? '';
        const vm = selectMemoirViewModel(store.getState());

        if (playerName.length > 0) {
            expect(vm.headerSubline).toContain(playerName);
            expect(vm.headerSubline.endsWith('pilgrim.')).toBe(true);
        }
    });

    it('returns a deep-frozen view model so callers cannot mutate it', () => {
        const store = createGameStore(createMemoryAdapter());
        const vm = selectMemoirViewModel(store.getState());

        expect(Object.isFrozen(vm)).toBe(true);
        expect(Object.isFrozen(vm.quests)).toBe(true);
    });
});

// ---------------------------------------------------------------------------
// Quests section reads state.quests
// ---------------------------------------------------------------------------

/**
 * Build a synthetic `QuestLog`-shaped object and inject it via
 * `store.setState`. Cast through `any` because the engine's
 * `Quest` / `QuestLog` types pull from `./types` which the engine
 * dist currently doesn't emit (see engine-team handoff doc Issue 2).
 */
function setQuests(
    store: ReturnType<typeof createGameStore>,
    log: {
        available?: unknown[];
        active?: unknown[];
        completed?: unknown[];
    },
): void {
    // Type assertion needed for test mock data - setState expects AppStoreState partial
    store.setState({ quests: log } as unknown as Partial<AppStoreState>);
}

function makeQuest(
    name: string,
    objectives: Array<{
        id: string;
        type?: string;
        target?: string;
        text?: string;
        currentCount?: number;
        requiredCount?: number;
    }>,
    overrides: Record<string, unknown> = {},
): Record<string, unknown> {
    return {
        name,
        status: 'active',
        description: '',
        objectives: objectives.map((o) => ({
            id: o.id,
            type: o.type ?? 'reach',
            target: o.target ?? 'somewhere',
            text: o.text,
            currentCount: o.currentCount ?? 0,
            requiredCount: o.requiredCount ?? 1,
        })),
        ...overrides,
    };
}

describe('selectMemoirViewModel: quests section', () => {
    it('returns empty quest sections for a fresh game (engine creates an empty QuestLog)', () => {
        const store = createGameStore(createMemoryAdapter());

        const vm = selectMemoirViewModel(store.getState());

        expect(vm.quests.active).toEqual([]);
        expect(vm.quests.completed).toEqual([]);
        expect(vm.quests.forgotten).toEqual([]);
    });

    it('renders active quests with their objectives and a derived done flag', () => {
        const store = createGameStore(createMemoryAdapter());
        setQuests(store, {
            available: [],
            active: [
                makeQuest('Find the Lost Pilgrim', [
                    {
                        id: 'reach-cairn',
                        type: 'reach',
                        target: 'cairn-of-bone',
                        text: 'Reach the cairn of bone.',
                        currentCount: 1,
                        requiredCount: 1,
                    },
                    {
                        id: 'kill-watcher',
                        type: 'kill',
                        target: 'cairn-watcher',
                        currentCount: 0,
                        requiredCount: 2,
                    },
                ]),
            ],
            completed: [],
        });

        const vm = selectMemoirViewModel(store.getState());

        expect(vm.quests.active).toHaveLength(1);
        const quest = vm.quests.active[0];
        expect(quest.id).toBe('Find the Lost Pilgrim');
        expect(quest.name).toBe('Find the Lost Pilgrim');
        expect(quest.status).toBe('active');
        expect(quest.objectives).toHaveLength(2);

        // Objective with `text` uses it verbatim; the done flag derives
        // from currentCount >= requiredCount.
        expect(quest.objectives[0].text).toBe('Reach the cairn of bone.');
        expect(quest.objectives[0].done).toBe(true);

        // Objective without `text` falls back to a synthesized
        // `<type>: <target>` line; the kill is unfinished (0/2).
        expect(quest.objectives[1].text).toBe('kill: cairn-watcher');
        expect(quest.objectives[1].done).toBe(false);

        // CRITIQUE pass 7 HIGH drain: bullet glyph pinned on the VM
        // (`'✓'` for done, `'○'` for pending) so the screen carries
        // no display literals per Hard Rule #8.
        expect(quest.objectives[0].bullet).toBe('✓');
        expect(quest.objectives[1].bullet).toBe('○');
    });

    it('gives a finished errand its authored description and every step ticked', () => {
        const steps = listQuestlines().flatMap((line) => line.steps);
        expect(steps.length).toBeGreaterThan(0);
        const store = createGameStore(createMemoryAdapter());
        setQuests(store, { active: [], completed: steps.map((s) => s.quest.name) });

        const rows = selectMemoirViewModel(store.getState()).quests.completed;

        rows.forEach((row, i) => {
            const quest = steps[i].quest;
            expect(row.description).toBe(quest.description);
            expect(row.description.length).toBeGreaterThan(0);
            expect(row.objectives.map((o) => o.text)).toEqual(quest.objectives.map((o) => o.description));
            expect(row.objectives.length).toBeGreaterThan(0);
            expect(row.objectives.every((o) => o.done && o.bullet === '✓')).toBe(true);
        });
    });

    it('draws a finished errand with its description and ticked steps', () => {
        const { quest } = listQuestlines()[0].steps[0];
        mountLedger({ quests: { available: [], active: [], completed: [quest.name] } });

        expect(screen.getByText(quest.description)).toBeTruthy();
        for (const o of quest.objectives) expect(screen.getByText(`✓ ${o.description}`)).toBeTruthy();
    });

    it('keeps only the title of a finished errand no questline carries', () => {
        const store = createGameStore(createMemoryAdapter());
        setQuests(store, {
            available: [],
            active: [],
            completed: ['Tend the Hearth', 'Read the Stars'],
        });

        const vm = selectMemoirViewModel(store.getState());

        expect(vm.quests.completed).toHaveLength(2);
        expect(vm.quests.completed[0].name).toBe('Tend the Hearth');
        expect(vm.quests.completed[0].status).toBe('completed');
        expect(vm.quests.completed[0].objectives).toEqual([]);
        expect(vm.quests.completed[1].name).toBe('Read the Stars');
    });

    it('keeps the forgotten section empty (engine has no failed-quest concept today)', () => {
        const store = createGameStore(createMemoryAdapter());
        // Even when arbitrary stuff lives elsewhere on the log, forgotten stays empty
        // because the mapper has no source for it.
        setQuests(store, {
            available: [makeQuest('Available Quest', [])],
            active: [makeQuest('Active Quest', [])],
            completed: ['Completed Quest'],
        });

        const vm = selectMemoirViewModel(store.getState());

        expect(vm.quests.forgotten).toEqual([]);
    });
});

// ---------------------------------------------------------------------------
// Chronicle and fall count from the run's log, newest first
// ---------------------------------------------------------------------------

function setRunLog(store: ReturnType<typeof createGameStore>, runLog: RunLogEntry[]): void {
    store.setState({ runLog } as Partial<AppStoreState>);
}

function chronicleOf(store: AppStore): string[] {
    return selectMemoirViewModel(store.getState()).chronicle.map((e) => e.label);
}

function fallsOf(store: AppStore): number {
    return selectMemoirViewModel(store.getState()).remains.deathCount;
}

const FOE = ENEMY_REGISTRY['death-beholder']!;
const LINE = BREAKWATER_CHAPTER_QUESTLINE;
const LAST = LINE.steps[LINE.steps.length - 1]!;

/**
 * One fight won, the chapter's last errand turned in at the river bridge and
 * one fall, each through the app's own store actions.
 */
function playedRun() {
    const adapter = createMemoryAdapter();
    const store = createAppStore({ adapter, overrides: { world: placeOnNode(createStartingWorld('breakwater'), 'bw-b1') } });
    const actions = createAppActions(store);
    actions.startCombat(FOE);
    actions.endCombat('victory');
    let quests = store.getState().quests;
    for (const step of LINE.steps.slice(0, -1)) {
        quests = completeQuest(startQuest(quests, stepQuest(LINE, step)), step.quest.name);
    }
    quests = completeQuestObjectives(startQuest(quests, stepQuest(LINE, LAST)), LAST.quest.name);
    store.setState({ quests } as never);
    openQuestScreenAction(store, { questline: LINE.id, node: LINE.steps.length + 1, description: 'A line.' });
    expect(actions.turnInQuestStep()).toBe(true);
    actions.playerDied('fight');
    return { adapter, store, actions };
}

/** A finished objective set, as the fight or the road would leave it. */
function completeQuestObjectives(log: QuestLog, name: string): QuestLog {
    return {
        ...log,
        active: log.active.map((q) =>
            q.name !== name
                ? q
                : { ...q, objectives: q.objectives.map((o) => ({ ...o, currentCount: o.requiredCount })) },
        ),
    };
}

const PLAYED = [
    'FELL IN A FIGHT',
    `FINISHED ${LAST.quest.name.toUpperCase()}`,
    `FELLED ${FOE.name.toUpperCase()}`,
];

describe('selectMemoirViewModel: chronicle', () => {
    it('is empty for a run with no log', () => {
        const store = createGameStore(createMemoryAdapter());
        expect(selectMemoirViewModel(store.getState()).chronicle).toEqual([]);
    });

    it('reads each kind of entry, newest first', () => {
        const store = createGameStore(createMemoryAdapter());
        setRunLog(store, [
            { kind: 'fight', foe: 'enemy-a', foeName: 'Old Marrow', node: 'bw-w1', spared: false },
            { kind: 'fight', foe: 'enemy-a', foeName: 'Old Marrow', node: 'bw-w2', spared: true },
            { kind: 'fall', cause: 'hazard', node: 'bw-w3' },
            { kind: 'fall', cause: 'fight', node: 'bw-w4' },
            { kind: 'errand', quest: 'starting-quest' },
        ]);
        const rows = selectMemoirViewModel(store.getState()).chronicle;
        expect(rows.map((r) => [r.kind, r.label, r.body])).toEqual([
            ['errand', `FINISHED ${questTitle('starting-quest').toUpperCase()}`, 'an errand is done.'],
            ['fall', 'FELL IN A FIGHT', 'the path turns dark.'],
            ['fall', 'FELL TO A HAZARD', 'the path turns dark.'],
            ['fight', 'SPARED OLD MARROW', 'mercy, and it was owed.'],
            ['fight', 'FELLED OLD MARROW', 'a foe falls.'],
        ]);
        expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length);
    });

    it('shows a FINISHED line for each of the chapter\'s four errands, newest first', () => {
        const store = createAppStore({ adapter: createMemoryAdapter() });
        for (const step of LINE.steps) {
            const state = store.getState() as unknown as GameState;
            const started = startQuest(state.quests, stepQuest(LINE, step));
            const settled = settleQuestLog({ ...state, quests: started }, completeQuest(started, step.quest.name));
            store.setState({ ...settled.state } as never);
        }
        const rows = selectMemoirViewModel(store.getState()).chronicle;
        expect(rows.map((r) => r.label)).toEqual(
            LINE.steps.map((step) => `FINISHED ${step.quest.name.toUpperCase()}`).reverse(),
        );
    });

    it('lists every entry of the run, past twelve', () => {
        const store = createGameStore(createMemoryAdapter());
        setRunLog(store, Array.from({ length: 30 }, (_, i) => ({
            kind: 'fight' as const, foe: `enemy-${i}`, foeName: `Foe ${i}`, node: 'bw-w1', spared: false,
        })));
        const rows = selectMemoirViewModel(store.getState()).chronicle;
        expect(rows).toHaveLength(30);
        expect(rows[0]?.label).toBe('FELLED FOE 29');
        expect(rows[29]?.label).toBe('FELLED FOE 0');
    });

    it('draws the rows on the screen', () => {
        mountLedger({ runLog: [{ kind: 'fall', cause: 'hazard', node: 'bw-w3' }] });
        expect(screen.getByText('FELL TO A HAZARD')).toBeTruthy();
    });

    it('lists the fight, the errand and the fall the app played', () => {
        expect(chronicleOf(playedRun().store)).toEqual(PLAYED);
    });

    it('still lists the run after a reload', () => {
        const { adapter, store } = playedRun();
        store.getState().save();

        const rebooted = createAppStore({ adapter });
        expect(chronicleOf(rebooted)).toEqual(PLAYED);

        const loaded = createAppStore({ adapter: createMemoryAdapter() });
        hydrateStoreWithGameState(loaded, adapter.load()!);
        expect(chronicleOf(loaded)).toEqual(PLAYED);
        expect(fallsOf(loaded)).toBe(1);
    });

    it('loses nothing to a burst of other events', () => {
        const { store } = playedRun();
        const emitter = getEmitterForStore(store)!;
        for (let level = 2; level <= 60; level++) {
            emitter.emit({ type: 'character:levelup', payload: { state: { player: { level } } } as never });
        }
        expect(chronicleOf(store)).toEqual(PLAYED);
    });

    it('does not carry the last run into a loaded save with no log', () => {
        const { store } = playedRun();
        const { runLog: _none, ...older } = createGameStore(createMemoryAdapter()).getState();
        hydrateStoreWithGameState(store, older as GameState);
        expect(chronicleOf(store)).toEqual([]);
        expect(fallsOf(store)).toBe(0);
    });
});

describe('selectMemoirViewModel: the fall count', () => {
    it.each(['fight', 'hazard'] as const)('rises by one after a survived death (%s)', (cause) => {
        const { store, actions } = playedRun();
        // A rest's heal, so the next death is survived too.
        store.setState({ dying: undefined } as never);
        expect(actions.playerDied(cause)).toBe('revived');
        expect(fallsOf(store)).toBe(2);
        expect(selectMemoirViewModel(store.getState()).remains.deathLine).toBe('you have fallen 2 times.');
    });
});

// ---------------------------------------------------------------------------
// Remains section: death tally + keepsake read-back
// ---------------------------------------------------------------------------

function setFlags(store: ReturnType<typeof createGameStore>, flags: string[]): void {
    store.setState({ flags } as Partial<AppStoreState>);
}

describe('selectMemoirViewModel: remains (Phase 6)', () => {
    it('defaults to zero deaths and no keepsakes for a fresh game', () => {
        const store = createGameStore(createMemoryAdapter());
        const vm = selectMemoirViewModel(store.getState());
        expect(vm.remainsEyebrow).toBe('✠ REMAINS');
        expect(vm.remainsKeepsakesEyebrow).toBe('✠ KEEPSAKES');
        expect(vm.remains.deathCount).toBe(0);
        expect(vm.remains.deathLine).toBe('you have not yet fallen.');
        expect(vm.remains.keepsakes).toEqual([]);
        expect(vm.remains.showKeepsakes).toBe(false);
    });

    it('draws no keepsakes block while none is held, and keeps the souls line', () => {
        mountLedger({ flags: [] });
        expect(screen.queryByTestId('memoir-keepsakes')).toBeNull();
        expect(screen.queryByText('✠ KEEPSAKES')).toBeNull();
        expect(screen.getByTestId('memoir-souls-line')).toBeTruthy();
    });

    it('draws the keepsakes block once one is held', () => {
        mountLedger({ flags: ['night-keepsake:kept'] });
        expect(screen.getByText('✠ KEEPSAKES')).toBeTruthy();
        expect(screen.getByTestId('memoir-keepsake-0').props.children).toBe('kept');
    });

    it('counts the logged falls, not the hazard-death flags', () => {
        const store = createGameStore(createMemoryAdapter());
        setFlags(store, ['hazard-death:1000', 'hazard-death:2000']);
        expect(selectMemoirViewModel(store.getState()).remains.deathCount).toBe(0);

        setRunLog(store, [{ kind: 'fall', cause: 'fight', node: 'bw-w1' }]);
        expect(selectMemoirViewModel(store.getState()).remains.deathLine).toBe(
            'you have fallen once.',
        );
    });

    it('merges night-keepsake and cache-keepsake flags with the prefix stripped', () => {
        const store = createGameStore(createMemoryAdapter());
        setFlags(store, [
            'night-keepsake:An oar\'s rhythm, remembered wrong',
            'cache-keepsake:A dead stranger\'s luck, inherited',
        ]);
        const vm = selectMemoirViewModel(store.getState());
        expect(vm.remains.keepsakes).toContain("An oar's rhythm, remembered wrong");
        expect(vm.remains.keepsakes).toContain("A dead stranger's luck, inherited");
        expect(vm.remains.keepsakes).toHaveLength(2);
    });

    it('returns keepsakes reverse-chronological (most recently banked first)', () => {
        const store = createGameStore(createMemoryAdapter());
        setFlags(store, [
            'night-keepsake:first kept',
            'cache-keepsake:second kept',
            'night-keepsake:third kept',
        ]);
        const vm = selectMemoirViewModel(store.getState());
        expect(vm.remains.keepsakes).toEqual(['third kept', 'second kept', 'first kept']);
    });

    it('de-dupes a repeated keepsake label defensively', () => {
        const store = createGameStore(createMemoryAdapter());
        setFlags(store, ['night-keepsake:same label', 'night-keepsake:same label']);
        const vm = selectMemoirViewModel(store.getState());
        expect(vm.remains.keepsakes).toEqual(['same label']);
    });

    it('ignores unrelated flags (hazard-scar:, gleaning-token-banked:)', () => {
        const store = createGameStore(createMemoryAdapter());
        setFlags(store, ['hazard-scar:5', 'gleaning-token-banked:some-token']);
        const vm = selectMemoirViewModel(store.getState());
        expect(vm.remains.deathCount).toBe(0);
        expect(vm.remains.keepsakes).toEqual([]);
    });

    it('includes remains in the frozen view model', () => {
        const store = createGameStore(createMemoryAdapter());
        setFlags(store, ['hazard-death:1000', 'night-keepsake:kept']);
        const vm = selectMemoirViewModel(store.getState());
        expect(Object.isFrozen(vm.remains)).toBe(true);
        expect(Object.isFrozen(vm.remains.keepsakes)).toBe(true);
    });

    // Harvest's persistent Soul jar read-back.
    function setBankedSouls(store: ReturnType<typeof createGameStore>, bankedSouls: number): void {
        const player = store.getState().player;
        store.setState({ player: { ...player, bankedSouls } } as Partial<AppStoreState>);
    }

    it('defaults to an empty jar for a fresh game', () => {
        const store = createGameStore(createMemoryAdapter());
        const vm = selectMemoirViewModel(store.getState());
        expect(vm.remains.bankedSouls).toBe(0);
        expect(vm.remains.soulsLine).toBe('the jar is empty.');
    });

    it('reads player.bankedSouls and pluralizes the line', () => {
        const store = createGameStore(createMemoryAdapter());
        setBankedSouls(store, 1);
        expect(selectMemoirViewModel(store.getState()).remains.soulsLine).toBe(
            'the jar holds a single soul.',
        );

        setBankedSouls(store, 7);
        const vm = selectMemoirViewModel(store.getState());
        expect(vm.remains.bankedSouls).toBe(7);
        expect(vm.remains.soulsLine).toBe('the jar holds 7 souls.');
    });

    it('floors a missing/non-finite bankedSouls to 0 defensively', () => {
        const store = createGameStore(createMemoryAdapter());
        const player = store.getState().player;
        store.setState({ player: { ...player, bankedSouls: Number.NaN } } as Partial<AppStoreState>);
        expect(selectMemoirViewModel(store.getState()).remains.bankedSouls).toBe(0);
    });

    // Milestone epithet layered onto the same line.
    it('stays plain below the lowest milestone tier', () => {
        const store = createGameStore(createMemoryAdapter());
        setBankedSouls(store, 9);
        expect(selectMemoirViewModel(store.getState()).remains.soulsLine).toBe(
            'the jar holds 9 souls.',
        );
    });

    it('appends the tier-10 epithet at the boundary', () => {
        const store = createGameStore(createMemoryAdapter());
        setBankedSouls(store, 10);
        expect(selectMemoirViewModel(store.getState()).remains.soulsLine).toBe(
            'the jar holds 10 souls. the harvest deepens.',
        );
    });

    it('appends the tier-25 epithet, superseding tier-10', () => {
        const store = createGameStore(createMemoryAdapter());
        setBankedSouls(store, 25);
        expect(selectMemoirViewModel(store.getState()).remains.soulsLine).toBe(
            'the jar holds 25 souls. the reaping is remembered.',
        );
    });

    it('appends the tier-50 epithet, superseding lower tiers', () => {
        const store = createGameStore(createMemoryAdapter());
        setBankedSouls(store, 50);
        expect(selectMemoirViewModel(store.getState()).remains.soulsLine).toBe(
            'the jar holds 50 souls. the harvest is legend.',
        );
    });
});
