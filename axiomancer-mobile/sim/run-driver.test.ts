/**
 * The headless run driver (phase SM1e, A9): a whole Breakwater run through
 * the app's store actions, every node kind resolved through its screen's
 * action, the same seed giving the same run, and a step with no legal move
 * throwing with the node. Nothing here asserts a sim number (a measurement, never a bar): the tests
 * check the driver, never the game's balance.
 */

import {
    ANVIL_VERB_PRICING,
    BREAKWATER_HAZARD_NODES,
    CAUTIOUS_POLICY,
    CHARACTER_ROSTER,
    DEFENDER_POLICY,
    WANDERER_POLICY,
    buildCombatDeck,
    characterDeck,
    getRunPolicy,
    nextUpgradeId,
    type RunPolicy,
} from '@mechanics';

import { playRun, type PlayRunOptions } from './run-driver';
import { spentTotal } from './run-money';
import { describeScreen, RunCrashError, RunStuckError } from './run-stuck';
import { playRuns } from './sim-runs';

/** A wanderer that records every seam it was asked. */
function spying(base: RunPolicy = WANDERER_POLICY): { policy: RunPolicy; asked: Map<string, number> } {
    const asked = new Map<string, number>();
    const policy = { ...base } as Record<string, unknown>;
    for (const [key, value] of Object.entries(base)) {
        if (typeof value !== 'function') continue;
        policy[key] = (...args: unknown[]) => {
            asked.set(key, (asked.get(key) ?? 0) + 1);
            return (value as (...a: unknown[]) => unknown)(...args);
        };
    }
    return { policy: policy as unknown as RunPolicy, asked };
}

/** Play one run, recording each distinct screen the driver answered. */
function tracedRun(options: Omit<PlayRunOptions, 'onStep'>) {
    const screens = new Set<string>();
    const result = playRun({
        ...options,
        onStep: (store) => {
            screens.add(describeScreen(store.getState()).split(':')[0]!);
            const kind = store.getState().event?.pending?.event.kind;
            if (kind) screens.add(`event:${kind}`);
        },
    });
    return { result, screens };
}

describe('the headless run driver', () => {
    let fetchSpy: jest.SpyInstance | null = null;
    beforeEach(() => {
        if (typeof globalThis.fetch === 'function') fetchSpy = jest.spyOn(globalThis, 'fetch');
    });
    afterEach(() => {
        fetchSpy?.mockRestore();
        fetchSpy = null;
    });

    it('plays a new game as a roster character to a run end, through every Breakwater node kind', () => {
        const { policy, asked } = spying();
        const { result, screens } = tracedRun({ policy, seed: 8 });
        expect(['run-over', 'chapter-clear']).toContain(result.outcome);
        // A cleared chapter met the boss, and its last fight with it took some of the boss's VITAE.
        if (result.outcome === 'chapter-clear') {
            expect(result.bossDamagePct).toBeGreaterThan(0);
            expect(result.bossDamagePct).toBeLessThanOrEqual(100);
        }
        expect(result.characterId).toBe(CHARACTER_ROSTER[0]!.id);
        expect(result.runId).toMatch(/^[0-9a-f]{16}$/);
        // The node kinds the Breakwater carries, each answered on its own screen.
        for (const screen of ['event:cutscene', 'event:encounter', 'event:village', 'rest', 'cache', 'hazard', 'quest', 'travel', 'item-reward']) {
            expect(screens).toContain(screen);
        }
        // The seams a player is asked on the way. No `hazardPolicy`: every
        // Breakwater hazard is a puzzle the `noisy-greedy` bot plays (HP6c).
        for (const seam of ['chooseCharacter', 'chooseRoad', 'takeTravel', 'pickReward', 'chooseRest', 'chooseCacheOffer', 'visitVillage', 'fightPolicy', 'flee', 'raiseStat', 'takeItem']) {
            expect(asked.get(seam) ?? 0).toBeGreaterThan(0);
        }
        // The deck carried from node to node: the character's ten cards are still in it.
        const dealt = characterDeck(CHARACTER_ROSTER[0]!).length;
        expect(Object.values(result.deckByLane).reduce((a, b) => a + b, 0)).toBeGreaterThanOrEqual(dealt);
        // It posts nothing: the play-log gate is shut under the driver.
        expect(fetchSpy?.mock.calls.length ?? 0).toBe(0);
        // The player on first standing on each node: the start node at level 1, every stood-on node kept.
        expect(Object.values(result.arrivals)[0]?.level).toBe(1);
        expect(result.arrivals[result.furthestNodeId]).toBeDefined();
        for (const a of Object.values(result.arrivals)) expect(a.vitae).toBeLessThanOrEqual(a.maxVitae);
        // The money balances: the end purse is the start plus every gain less every spend, and the village visited took some.
        if (result.outcome === 'chapter-clear') {
            expect(result.money.start + result.money.earned - spentTotal(result.money)).toBe(result.currency);
        }
        expect(result.money.earned).toBeGreaterThan(0);
        expect(result.money.spent.gear).toBe(0);
    });

    it('plays a Breakwater hazard as its puzzle with the noisy-greedy bot, never the three-round board', () => {
        const { policy, asked } = spying();
        const puzzles = new Set<string>();
        let oldBoard = 0;
        const result = playRun({
            policy,
            seed: 8,
            onStep: (store) => {
                const hazard = store.getState().hazard;
                if (hazard?.puzzle) puzzles.add(hazard.puzzle.nodeId);
                if (hazard?.session) oldBoard++;
            },
        });
        expect(['run-over', 'chapter-clear']).toContain(result.outcome);
        // The wreck is on the story route: every run that clears the chapter plays it.
        expect(puzzles.size).toBeGreaterThan(0);
        for (const nodeId of puzzles) expect(BREAKWATER_HAZARD_NODES as readonly string[]).toContain(nodeId);
        expect(oldBoard).toBe(0);
        expect(asked.get('hazardPolicy') ?? 0).toBe(0);
    });

    it('gives the same run for the same seed and policy', () => {
        expect(playRun({ policy: WANDERER_POLICY, seed: 2 })).toEqual(playRun({ policy: WANDERER_POLICY, seed: 2 }));
    });

    it('runs the death rule: a dying player who loses the first fight ends the run', () => {
        const result = playRun({
            policy: WANDERER_POLICY,
            seed: 3,
            onStart: (store) => store.setState({ player: { ...store.getState().player, health: 1 }, dying: true } as never),
        });
        expect(result.outcome).toBe('run-over');
        expect(result.fights.lost).toBe(1);
        expect(result.vitae).toBe(0);
        // It never met the boss: null, not 0.
        expect(result.bossDamagePct).toBeNull();
    });

    it('reads how much of the boss a run took when it fell to it, from the last fight with it', () => {
        // A boss far past the run's reach (level 50: since EP1a's lighter opening fights a seed-1 run beats a level-30 one).
        const result = playRun({ policy: getRunPolicy('merciful')!, seed: 1, tuning: { bossLevel: 50 } });
        expect(result.outcome).toBe('run-over');
        expect(result.endNodeId).toBe('bw-k2');
        expect(result.bossDamagePct).toBeGreaterThan(0);
        expect(result.bossDamagePct).toBeLessThan(100);
    });

    it('throws, naming the node and the state, when a step has no legal move', () => {
        const lost: RunPolicy = { ...WANDERER_POLICY, chooseRoad: () => null };
        expect(() => playRun({ policy: lost, seed: 1 })).toThrow(RunStuckError);
        try {
            playRun({ policy: lost, seed: 1 });
        } catch (error) {
            const stuck = error as RunStuckError;
            expect(stuck.node).toBe('bw-w1');
            expect(stuck.message).toMatch(/run stuck at breakwater\/bw-w1 .*screen map.*no road leads to anything unfinished/);
        }
    });

    it('counts each node\'s withdrawals, so a policy can walk away once and fight the next time', () => {
        const seen: number[] = [];
        const shy: RunPolicy = {
            ...WANDERER_POLICY,
            flee: (ctx) => {
                seen.push(ctx.fledHere);
                return ctx.fledHere === 0;
            },
        };
        const result = playRun({ policy: shy, seed: 1 });
        expect(['run-over', 'chapter-clear']).toContain(result.outcome);
        expect(result.fights.fled).toBeGreaterThan(0);
        expect(seen).toContain(1);
        expect(Math.max(...seen)).toBe(1);
    });

    it('tells the road seam what each road leads to, and the travel seam the work left in reach', () => {
        const roads: { elite: boolean; story: boolean; distanceToExit: number | null; distanceToStory: number | null }[] = [];
        const trips: number[] = [];
        const reading: RunPolicy = {
            ...WANDERER_POLICY,
            chooseRoad: (ctx) => {
                roads.push(...ctx.options);
                return WANDERER_POLICY.chooseRoad(ctx);
            },
            takeTravel: (ctx) => {
                trips.push(ctx.unfinishedReachable);
                return WANDERER_POLICY.takeTravel(ctx);
            },
        };
        playRun({ policy: reading, seed: 8 });
        // Filled from the map, the pools and the chapter questline at every step.
        expect(roads.some((o) => o.elite)).toBe(true);
        expect(roads.some((o) => o.story)).toBe(true);
        expect(roads.some((o) => o.distanceToStory !== null)).toBe(true);
        expect(roads.every((o) => o.distanceToExit === null || o.distanceToExit >= 0)).toBe(true);
        expect(trips.length).toBeGreaterThan(0);
        expect(trips.every((n) => Number.isInteger(n) && n >= 0)).toBe(true);
    });

    it('throws when the policy names a road that is not legal', () => {
        const wrong: RunPolicy = { ...WANDERER_POLICY, chooseRoad: () => 'bw-k2' };
        expect(() => playRun({ policy: wrong, seed: 1 })).toThrow(/'bw-k2', which is not a legal road/);
    });

    describe('the village anvil', () => {
        const PURSE = 400;
        const rich = (store: Parameters<NonNullable<PlayRunOptions['onStart']>>[0]) =>
            store.setState({ player: { ...store.getState().player, currency: PURSE } } as never);

        /** Play one run with a full purse, logging each anvil ask and answer and the final player. */
        function withAnvilLog(base: RunPolicy, seed: number, answer?: RunPolicy['visitAnvil'], onStep?: PlayRunOptions['onStep']) {
            const asks: { ctx: Parameters<RunPolicy['visitAnvil']>[0]; decision: ReturnType<RunPolicy['visitAnvil']> }[] = [];
            const policy: RunPolicy = {
                ...base,
                visitAnvil: (ctx) => {
                    const decision = (answer ?? base.visitAnvil)(ctx);
                    asks.push({ ctx, decision });
                    return decision;
                },
            };
            const result = playRun({ policy, seed, onStart: rich, onStep });
            return { asks, result };
        }

        it.each([['a lane bot', DEFENDER_POLICY], ['a persona', CAUTIOUS_POLICY]] as const)(
            '%s with shillings spends them at an anvil and owns the result', (_name, base) => {
                // The deck as it stands on the first step after the first paying visit.
                let asked = false;
                let deckAfter: string[] | null = null;
                const { asks, result } = withAnvilLog(
                    base,
                    4,
                    (ctx) => {
                        const decision = base.visitAnvil(ctx);
                        asked ||= decision.budget > 0;
                        return decision;
                    },
                    (store) => {
                        if (asked) deckAfter ??= buildCombatDeck(store.getState().player);
                    },
                );
                const spending = asks.find((a) => a.decision.budget > 0);
                expect(spending).toBeDefined();
                expect(spending!.ctx.prices).toEqual({
                    hone: ANVIL_VERB_PRICING.hone, temper: ANVIL_VERB_PRICING.temper, upgrade: ANVIL_VERB_PRICING.upgrade,
                });
                // The shillings went into the anvil, by the run's own ledger. Never compare this run's end
                // purse with an anvil-shut run's: the two take different paths after the first visit.
                expect(result.money.spent.anvil).toBeGreaterThanOrEqual(ANVIL_VERB_PRICING.upgrade);
                // And the card it asked to upgrade came out upgraded.
                const upgraded = nextUpgradeId(spending!.decision.upgradeCardId!)!;
                const copies = (deck: readonly string[]) => deck.filter((id) => id === upgraded).length;
                expect(copies(deckAfter!)).toBe(copies(spending!.ctx.deck) + 1);
            });

        it('works a die to its caps and pays exactly what that came to, once', () => {
            const budget = 2 * ANVIL_VERB_PRICING.hone + ANVIL_VERB_PRICING.temper;
            let visits = 0;
            let heart: unknown = null;
            const { result } = withAnvilLog(
                WANDERER_POLICY,
                4,
                () => {
                    visits += 1;
                    return { budget: visits === 1 ? budget : 0, upgradeCardId: null, colors: ['heart'] };
                },
                (store) => {
                    if (visits > 0) heart ??= store.getState().player.dieGear?.heart;
                },
            );
            expect(visits).toBeGreaterThan(0);
            // From 1 BOON, 2 MANA and 3 MISS: two hones reach the last MISS face, then one temper empties the budget.
            expect(heart).toMatchObject({ specialFaces: 2, manaFaces: 3 });
            expect(result.money.spent.anvil).toBe(budget);
        });

        it('keeps back the bed\'s price when under half VITAE', () => {
            const { asks } = withAnvilLog(DEFENDER_POLICY, 4);
            const hurt = asks.filter((a) => a.ctx.bedPrice !== null && a.ctx.health < a.ctx.maxHealth * 0.5);
            for (const a of hurt) expect(a.decision.budget).toBeLessThanOrEqual(a.ctx.currency - a.ctx.bedPrice!);
            for (const a of asks) expect(a.decision.budget).toBeLessThanOrEqual(a.ctx.currency);
        });

        it('replays the same spending for a seed, and the Wanderer spends differently across seeds', () => {
            const a = withAnvilLog(WANDERER_POLICY, 6);
            expect(withAnvilLog(WANDERER_POLICY, 6).asks.map((x) => x.decision)).toEqual(a.asks.map((x) => x.decision));
            const other = withAnvilLog(WANDERER_POLICY, 7);
            expect(JSON.stringify(other.asks.map((x) => x.decision))).not.toEqual(JSON.stringify(a.asks.map((x) => x.decision)));
        });

        it('throws when the policy spends more than the purse, or upgrades a card that cannot take one', () => {
            expect(() => withAnvilLog(WANDERER_POLICY, 4, (ctx) => ({ budget: ctx.currency + 1, upgradeCardId: null, colors: [] })))
                .toThrow(/budget of/);
            expect(() => withAnvilLog(WANDERER_POLICY, 4, (ctx) => ({ budget: ctx.currency, upgradeCardId: 'nope', colors: [] })))
                .toThrow(/cannot take one/);
            expect(() => withAnvilLog(WANDERER_POLICY, 4, (ctx) => ({ budget: ctx.currency, upgradeCardId: null, colors: ['heart', 'heart'] })))
                .toThrow(/colour/);
        });
    });

    it('calls a run stuck past its step budget', () => {
        expect(() => playRun({ policy: WANDERER_POLICY, seed: 1, maxSteps: 5 })).toThrow(/no run end in 5 steps/);
    });

    it('records a stuck run in a batch and plays the rest', () => {
        const runs = playRuns(WANDERER_POLICY, { runs: 2, seed: 1 }, (options) =>
            options.seed === 1 ? playRun({ ...options, maxSteps: 4 }) : playRun(options));
        // Four steps: the windmill's scene, the continue to its own event (none),
        // that event's dismissal, the road to the first fight.
        expect(runs[0]).toMatchObject({ policy: 'wanderer', seed: 1, stuck: true, node: 'bw-w2' });
        expect(runs[1]).toMatchObject({ policy: 'wanderer', seed: 2 });
        expect('stuck' in runs[1]!).toBe(false);
    });

    it('clears an owed node when its node-resolved arrives: a run of many fights, rests and quests leaves no unresolved node', () => {
        const resolved: string[] = [];
        const result = playRun({
            policy: WANDERER_POLICY,
            seed: 8,
            onStep: (store) => {
                const here = store.getState().world.currentMap.currentNode;
                if (!resolved.includes(here)) resolved.push(here);
            },
        });
        // The run stands on many fight, rest and quest nodes, each owed on arrival and each resolved.
        expect(resolved.length).toBeGreaterThan(20);
        expect(result.findings.filter((f) => f.kind === 'node-unresolved')).toEqual([]);
    });

    it('throws a crash with the node, the deck, the quests and the last events when a step raises', () => {
        // The second road: one node has been entered, so the event log has something to show.
        let roads = 0;
        const boom: RunPolicy = {
            ...WANDERER_POLICY,
            chooseRoad: (ctx) => {
                if (++roads > 1) throw new Error('boom');
                return WANDERER_POLICY.chooseRoad(ctx);
            },
        };
        let thrown: unknown;
        try {
            playRun({ policy: boom, seed: 1 });
        } catch (error) {
            thrown = error;
        }
        expect(thrown).toBeInstanceOf(RunCrashError);
        const crash = thrown as RunCrashError;
        expect(crash.node).toBe('bw-w2');
        expect(crash.message).toMatch(/run crashed at breakwater\/bw-w2 .*boom/);
        expect(crash.detail!.deckSize).toBeGreaterThan(0);
        expect(crash.detail!.lastEvents.length).toBeGreaterThan(0);
        expect(Array.isArray(crash.detail!.quests)).toBe(true);
    });

    it('fills a stuck error with the same detail as it leaves the driver', () => {
        let roads = 0;
        const lost: RunPolicy = {
            ...WANDERER_POLICY,
            chooseRoad: (ctx) => (++roads > 1 ? null : WANDERER_POLICY.chooseRoad(ctx)),
        };
        let thrown: unknown;
        try {
            playRun({ policy: lost, seed: 1 });
        } catch (error) {
            thrown = error;
        }
        const stuck = thrown as RunStuckError;
        expect(stuck.kind).toBe('stuck');
        expect(stuck.detail!.deckSize).toBeGreaterThan(0);
        expect(stuck.detail!.lastEvents.length).toBeGreaterThan(0);
    });
});
