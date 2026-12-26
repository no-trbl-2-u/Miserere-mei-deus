/**
 * Hermetic component tests: the dev menu's HAZARD PUZZLES flow on the one
 * puzzle board (A15, A18, A19, A20, A21; 341 A20): the list, the live route
 * select before the clock, every engine move reached by touches on the
 * two-column hand, the clock expiry confirming the board as it stands, a manual
 * CONFIRM, and the outcome reaching the player after the walk.
 * HP3a (A1, A2, A4): the opening roll lands on the layout's faces and holds
 * the clock, a DRAW's cards come in reserve order, nothing reads an RNG, and
 * the board's results equal the engine's replay of its moves.
 * HP3b (A3): a reroll replays the cast tumble on the dice it turns, landing
 * on the layout's next set faces, and a gained die joins the post.
 */

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, within } from '@testing-library/react-native';
import React from 'react';

import { HazardDie } from '@/components/hazard/HazardDie';
import { DICE_ROLL_OVERLAY_MS } from '@/components/hazard/HazardOverlays';
import { HazardHand } from '@/components/hazard/hand/HazardHand';
import { HazardPuzzleDemo } from '@/components/hazard/puzzle/HazardPuzzleDemo';
import { HAZARD_PUZZLE_TICK_MS } from '@/components/hazard/puzzle/useHazardPuzzleClock';
import { HAZARD_SECOND_TOUCH_MS, hazardFlatName } from '@/state/presenters/hazard-hand.engine';
import { createAppStore } from '@/state/store';
import { CANDIDATE_FIXTURE } from '@/test-utils/hazardPuzzleCandidateFixture';
import { addRerollFixture, removeRerollFixture, REROLL_PUZZLE_ID } from '@/test-utils/hazardPuzzleRerollFixture';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { withAllProviders } from '@/test-utils/withAllProviders';
import {
    activeHazardPuzzleUnlocks,
    confirmHazardPuzzle,
    createHazardPuzzleSession,
    getHazardCardDef,
    getHazardPuzzleLayout,
    hazardProjectedProgress,
    playHazardPuzzleMoves,
    type BaseStats,
} from '@mechanics';

// The dice are dragged; the cards are plain touches.
jest.mock('react-native-gesture-handler', () => {
    const chainable = () => {
        const gesture: Record<string, unknown> = {};
        for (const method of ['minDistance', 'maxDistance', 'enabled', 'onStart', 'onUpdate', 'onEnd', 'onFinalize']) {
            gesture[method] = () => gesture;
        }
        return gesture;
    };
    return {
        Gesture: { Pan: chainable, Tap: chainable, Exclusive: (...gestures: unknown[]) => gestures[0] },
        GestureDetector: ({ children }: { children: React.ReactNode }) => children,
    };
});

beforeEach(() => {
    jest.useFakeTimers();
    globalThis.__AXM_HAZARD_SEED__ = 11;
});

afterEach(() => {
    jest.useRealTimers();
    delete (globalThis as { __AXM_HAZARD_SEED__?: number }).__AXM_HAZARD_SEED__;
});

/** Plays the opening roll out, so the board is live and the clock runs. */
function settleRoll() {
    act(() => {
        jest.advanceTimersByTime(DICE_ROLL_OVERLAY_MS);
    });
}

/** Opens a demo on a route; `settle: false` leaves the opening roll playing. */
function openDemo(id: string, route: 'safe' | 'risk', stats: BaseStats, settle: boolean) {
    const store = createAppStore({ adapter: createMemoryAdapter() });
    store.setState({ player: { ...store.getState().player, baseStats: stats } } as never);
    const { tree } = withAllProviders(<HazardPuzzleDemo />, { store });
    const screen = render(tree);
    fireEvent.press(screen.getByTestId(`hazard-puzzle-pick-${id}`));
    expect(screen.getByTestId('hazard-route-select')).toBeTruthy();
    fireEvent.press(screen.getByTestId(`hazard-route-${route}`));
    if (settle) settleRoll();
    return { screen, store };
}

/** Opens the hard demo on the risk route; `settle: false` leaves the opening roll playing. */
function openHardRisk(stats: BaseStats = { heart: 1, body: 1, mind: 1 }, settle = true) {
    return openDemo('demo-undercroft-hard', 'risk', stats, settle);
}

/** The dice faces the opening roll shows, in order. */
function rolledFaces(screen: ReturnType<typeof render>): string[] {
    // `HazardDie` is memoised; the rendered node is the wrapped function.
    const inner = (HazardDie as unknown as { type: React.ComponentType<unknown> }).type;
    return within(screen.getByTestId('hazard-dice-roll'))
        .UNSAFE_getAllByType(inner)
        .map((d) => (d.props as { kind: string }).kind);
}

/** The hand as the puzzle mounted it: its cards and dice. */
const handVM = (screen: ReturnType<typeof render>) => screen.UNSAFE_getByType(HazardHand).props.vm as React.ComponentProps<typeof HazardHand>['vm'];
const cardsOf = (screen: ReturnType<typeof render>) => {
    const vm = handVM(screen);
    return [...vm.left, ...vm.right].flatMap((c) => (c.state === 'undrawn' ? [] : [c]));
};
const diceOf = (screen: ReturnType<typeof render>) => handVM(screen).dice;

/** Shows a half, then plays it. */
function play(screen: ReturnType<typeof render>, uid: string, half: 'free' | 'die') {
    fireEvent.press(screen.getByTestId(`hazard-half-${uid}-${half}`));
    act(() => {
        jest.advanceTimersByTime(HAZARD_SECOND_TOUCH_MS);
    });
    fireEvent.press(screen.getByTestId(`hazard-half-${uid}-${half}`));
}

/** Touches through the walk to the result. */
const toResult = (screen: ReturnType<typeof render>) => fireEvent.press(screen.getByTestId('hazard-road-walk'));

describe('HazardPuzzleDemo', () => {
    it('lists the three demos', () => {
        const { tree } = withAllProviders(<HazardPuzzleDemo />);
        const screen = render(tree);
        expect(screen.getByTestId('hazard-puzzle-list')).toBeTruthy();
        expect(screen.getByTestId('hazard-puzzle-pick-demo-cliff-easy')).toBeTruthy();
        expect(screen.getByTestId('hazard-puzzle-pick-demo-ashfall-medium')).toBeTruthy();
        expect(screen.getByTestId('hazard-puzzle-pick-demo-undercroft-hard')).toBeTruthy();
    });

    it('picks the route on the live RouteSelect, and the clock does not run until then', () => {
        const { tree } = withAllProviders(<HazardPuzzleDemo />);
        const screen = render(tree);
        fireEvent.press(screen.getByTestId('hazard-puzzle-pick-demo-undercroft-hard'));
        expect(screen.getByTestId('hazard-route-select')).toBeTruthy();
        expect(screen.getByTestId('hazard-route-safe')).toBeTruthy();
        expect(screen.getByText('HARD · 60 S')).toBeTruthy();
        expect(screen.queryByTestId('hazard-puzzle-clock')).toBeNull();
        act(() => {
            jest.advanceTimersByTime(120 * HAZARD_PUZZLE_TICK_MS);
        });
        expect(screen.getByTestId('hazard-route-select')).toBeTruthy();
        expect(screen.queryByTestId('hazard-puzzle-outcome')).toBeNull();
        fireEvent.press(screen.getByTestId('hazard-puzzle-back'));
        expect(screen.getByTestId('hazard-puzzle-list')).toBeTruthy();
    });

    it('starts the board with the hard risk clock, hand and reserve', () => {
        const { screen } = openHardRisk();
        expect(screen.getByTestId('hazard-hand-screen')).toBeTruthy();
        expect(screen.queryByTestId('hazard-board')).toBeNull();
        expect(screen.getByTestId('hazard-puzzle-clock').props.children).toBe('1:00');
        expect(screen.getByText('2 to draw')).toBeTruthy();
        expect(screen.getAllByTestId(/^hazard-hand-c\d+$/)).toHaveLength(3);
        expect(screen.getAllByTestId(/^hazard-die-d\d+$/)).toHaveLength(3);
    });

    it('a Mind of 3 unlocks a second SCRAMBLE into the hand, and the route pick names it', () => {
        const store = createAppStore({ adapter: createMemoryAdapter() });
        store.setState({ player: { ...store.getState().player, baseStats: { heart: 1, body: 1, mind: 3 } } } as never);
        const screen = render(withAllProviders(<HazardPuzzleDemo />, { store }).tree);
        fireEvent.press(screen.getByTestId('hazard-puzzle-pick-demo-undercroft-hard'));
        expect(screen.getByTestId('hazard-puzzle-reserve').props.children).toBe('2 CARDS IN RESERVE');
        expect(screen.getByTestId('hazard-puzzle-unlocks').props.children).toBe('Your stats unlock: SCRAMBLE joins the hand (MIND 3).');
        fireEvent.press(screen.getByTestId('hazard-route-risk'));
        settleRoll();
        expect(screen.getAllByTestId(/^hazard-hand-c\d+$/)).toHaveLength(4);
    });

    it('reaches every engine move by touch (A20)', () => {
        const { screen } = openHardRisk();
        // A card with no effect: played, then taken back.
        const plain = cardsOf(screen).find((c) => c.uid !== 'c1')!.uid;
        play(screen, plain, 'free');
        expect(cardsOf(screen).find((c) => c.uid === plain)!.state).toBe('played');
        fireEvent.press(screen.getByTestId(`hazard-half-${plain}-free`));
        expect(cardsOf(screen).find((c) => c.uid === plain)!.state).toBe('open');
        // SURE FOOTING with the purple die: it draws, so it locks and its die is spent.
        play(screen, 'c1', 'die');
        expect(screen.getByTestId('hazard-fold-c1')).toBeTruthy();
        expect(diceOf(screen).find((d) => d.id === 'd4')!.state).toBe('spent');
        expect(cardsOf(screen).map((c) => c.name)).toContain('Iron Grip');
        expect(screen.queryByText('2 to draw')).toBeNull();
        // Holding a card reads it.
        fireEvent(screen.getByTestId(`hazard-half-${plain}-free`), 'longPress');
        expect(screen.getByTestId('hazard-card-detail')).toBeTruthy();
        fireEvent.press(screen.getByTestId('hazard-card-detail'));
        expect(screen.queryByTestId('hazard-card-detail')).toBeNull();
        // CONFIRM resolves the round, he walks, and the result shows.
        fireEvent.press(screen.getByTestId('hazard-play-button'));
        expect(screen.queryByTestId('hazard-puzzle-outcome')).toBeNull();
        toResult(screen);
        expect(screen.getByTestId('hazard-puzzle-outcome')).toBeTruthy();
    });

    it('when the clock runs out, confirms the board as it stands and pays the outcome', () => {
        const { screen, store } = openHardRisk();
        const before = store.getState().player;
        act(() => {
            jest.advanceTimersByTime(59 * HAZARD_PUZZLE_TICK_MS);
        });
        expect(screen.queryByTestId('hazard-puzzle-outcome')).toBeNull();
        expect(screen.getByTestId('hazard-puzzle-clock').props.children).toBe('0:01');
        act(() => {
            jest.advanceTimersByTime(HAZARD_PUZZLE_TICK_MS);
        });
        toResult(screen);
        expect(screen.getByTestId('hazard-puzzle-outcome-headline').props.children).toBe('TIME RAN OUT');
        const after = store.getState().player;
        expect(after.experience).toBeGreaterThan(before.experience);
        expect(after.health).toBeLessThan(before.health);
        // The board is locked: no more clock and no second claim.
        act(() => {
            jest.advanceTimersByTime(30 * HAZARD_PUZZLE_TICK_MS);
        });
        expect(store.getState().player.experience).toBe(after.experience);
    });

    it('after a timed-out board and CLAIM, the next board still times out', () => {
        const { screen, store } = openHardRisk();
        act(() => {
            jest.advanceTimersByTime(60 * HAZARD_PUZZLE_TICK_MS);
        });
        toResult(screen);
        expect(screen.getByTestId('hazard-puzzle-outcome-headline').props.children).toBe('TIME RAN OUT');
        fireEvent.press(screen.getByTestId('hazard-puzzle-done'));
        fireEvent.press(screen.getByTestId('hazard-puzzle-pick-demo-undercroft-hard'));
        fireEvent.press(screen.getByTestId('hazard-route-risk'));
        expect(screen.getByTestId('hazard-dice-roll')).toBeTruthy();
        settleRoll();
        expect(screen.getByTestId('hazard-puzzle-clock').props.children).toBe('1:00');
        const xp = store.getState().player.experience;
        act(() => {
            jest.advanceTimersByTime(60 * HAZARD_PUZZLE_TICK_MS);
        });
        toResult(screen);
        expect(screen.getByTestId('hazard-puzzle-outcome-headline').props.children).toBe('TIME RAN OUT');
        expect(store.getState().player.experience).toBeGreaterThan(xp);
    });

    it('a manual CONFIRM resolves at once, without waiting for the clock', () => {
        const { screen } = openHardRisk();
        fireEvent.press(screen.getByTestId('hazard-play-button'));
        toResult(screen);
        expect(screen.getByTestId('hazard-puzzle-outcome-headline').props.children).toBe('FELL SHORT');
        fireEvent.press(screen.getByTestId('hazard-puzzle-done'));
        expect(screen.getByTestId('hazard-puzzle-list')).toBeTruthy();
    });

    it('plays the live roll onto the layout\'s dice faces, and the clock waits for it (HP3a A1)', () => {
        const { screen } = openHardRisk({ heart: 1, body: 1, mind: 1 }, false);
        const roll = screen.getByTestId('hazard-dice-roll');
        expect(roll).toBeTruthy();
        expect(within(roll).getByText('RISK ROUTE')).toBeTruthy();
        // The overlay rolls the layout's own faces, in layout order, and the board under it holds the same dice.
        const layout = getHazardPuzzleLayout('demo-undercroft-hard');
        expect(rolledFaces(screen)).toEqual([...layout.dice]);
        expect(diceOf(screen).map((d) => d.kind)).toEqual([...layout.dice]);
        expect(screen.getAllByTestId(/^hazard-die-d\d+$/)).toHaveLength(layout.dice.length);
        // The clock holds while the roll plays.
        act(() => {
            jest.advanceTimersByTime(DICE_ROLL_OVERLAY_MS - 1);
        });
        expect(screen.getByTestId('hazard-dice-roll')).toBeTruthy();
        expect(screen.getByTestId('hazard-puzzle-clock').props.children).toBe('1:00');
        // The roll settles; only then does the clock start counting.
        act(() => {
            jest.advanceTimersByTime(1);
        });
        expect(screen.queryByTestId('hazard-dice-roll')).toBeNull();
        expect(screen.getByTestId('hazard-puzzle-clock').props.children).toBe('1:00');
        act(() => {
            jest.advanceTimersByTime(HAZARD_PUZZLE_TICK_MS);
        });
        expect(screen.getByTestId('hazard-puzzle-clock').props.children).toBe('0:59');
    });

    it('the roll lands on the faces the stat unlocks add (HP3a A1)', () => {
        // The easy demo's Mind of 3 adds a die.
        const stats = { heart: 1, body: 1, mind: 3 };
        const { screen } = openDemo('demo-cliff-easy', 'safe', stats, false);
        const layout = getHazardPuzzleLayout('demo-cliff-easy');
        const session = createHazardPuzzleSession(layout, 'safe', activeHazardPuzzleUnlocks(layout, stats));
        expect(session.board.dice.length).toBe(layout.dice.length + 1);
        expect(rolledFaces(screen)).toEqual(session.board.dice.map((d) => d.kind));
    });

    it('a DRAW brings the reserve in reserve order, reading no RNG (HP3a A2)', () => {
        const random = jest.spyOn(Math, 'random');
        const { screen } = openHardRisk();
        const before = cardsOf(screen).map((c) => c.uid);
        play(screen, 'c1', 'die');
        const drawn = cardsOf(screen).filter((c) => !before.includes(c.uid)).sort((a, b) => a.index - b.index);
        // The reserve's own order: the layout's reserve list, from the top.
        const { reserve } = getHazardPuzzleLayout('demo-undercroft-hard');
        expect(drawn.map((c) => c.name)).toEqual(reserve.slice(0, drawn.length).map((id) => hazardFlatName(getHazardCardDef(id).name)));
        expect(drawn.length).toBeGreaterThan(0);
        expect(random).not.toHaveBeenCalled();
        random.mockRestore();
    });

    it('the board\'s result equals the engine\'s replay of the same moves (HP3a A4)', () => {
        const { screen } = openHardRisk();
        play(screen, 'c1', 'die');
        play(screen, 'c2', 'free');
        const layout = getHazardPuzzleLayout('demo-undercroft-hard');
        const replay = playHazardPuzzleMoves(createHazardPuzzleSession(layout, 'risk', []), [
            { type: 'stage', uid: 'c1' },
            { type: 'power', uid: 'c1', dieId: 'd4' },
            { type: 'apply', uid: 'c1' },
            { type: 'stage', uid: 'c2' },
        ]);
        expect(cardsOf(screen).map((c) => c.uid).sort()).toEqual([...replay.board.hand, ...replay.board.play].map((e) => e.uid).sort());
        expect(diceOf(screen).map((d) => [d.id, d.kind, d.state])).toEqual(replay.board.dice.map((d) => [d.id, d.kind, d.state]));
        expect(handVM(screen).totals).toEqual(hazardProjectedProgress(replay.board));
        fireEvent.press(screen.getByTestId('hazard-play-button'));
        toResult(screen);
        const result = confirmHazardPuzzle(replay).result;
        expect(result).not.toBeNull();
        expect(screen.getByTestId('hazard-puzzle-outcome-headline').props.children).toBe(
            result!.cleared ? 'CLEARED' : 'FELL SHORT',
        );
    });

    describe('rerolls and gained dice (HP3b A3)', () => {
        beforeEach(() => {
            addRerollFixture();
        });
        afterEach(removeRerollFixture);

        // Hand c1 fx-reroll, c2 fx-gain-die, c3..c5 the hard demo's cards; dice d6 purple, d7 red, d8 blue.
        const openReroll = () => openDemo(REROLL_PUZZLE_ID, 'risk', { heart: 1, body: 1, mind: 1 }, true);

        it('a reroll replays the cast tumble on the die it turns and lands on the layout\'s next face', () => {
            const random = jest.spyOn(Math, 'random');
            const { screen } = openReroll();
            expect(screen.queryAllByTestId(/^hazard-die-roll-/)).toHaveLength(0);
            play(screen, 'c1', 'free');
            // Only the turned die tumbles, and it lands on the first set face.
            expect(screen.getByTestId('hazard-die-roll-d6-1')).toBeTruthy();
            expect(screen.queryAllByTestId(/^hazard-die-roll-/)).toHaveLength(1);
            expect(diceOf(screen).map((d) => d.kind)).toEqual(['gold', 'red', 'blue']);
            expect(random).not.toHaveBeenCalled();
            random.mockRestore();
        });

        it('a powered reroll tumbles each die it turns, staggered, onto the next faces in order', () => {
            const { screen } = openReroll();
            play(screen, 'c1', 'die');
            // The purple die powers the card, so the reroll turns the two dice still available.
            expect(diceOf(screen).map((d) => d.kind)).toEqual(['purple', 'gold', 'gold']);
            expect(screen.UNSAFE_getByType(HazardHand).props.dieRolls).toEqual({ d7: { count: 1, order: 0 }, d8: { count: 1, order: 1 } });
            expect(screen.getByTestId('hazard-die-roll-d7-1')).toBeTruthy();
            expect(screen.getByTestId('hazard-die-roll-d8-1')).toBeTruthy();
        });

        it('a gained die joins the post and does not tumble', () => {
            const { screen } = openReroll();
            const before = diceOf(screen).map((d) => d.id);
            play(screen, 'c2', 'free');
            const gained = diceOf(screen).filter((d) => !before.includes(d.id));
            expect(gained).toHaveLength(1);
            expect(gained[0]).toMatchObject({ kind: 'purple', temporary: true });
            expect(screen.getByTestId(`hazard-die-${gained[0].id}`)).toBeTruthy();
            expect(screen.queryAllByTestId(/^hazard-die-roll-/)).toHaveLength(0);
        });

        it('the board\'s dice equal the engine\'s replay of the same reroll and gain', () => {
            const { screen } = openReroll();
            play(screen, 'c2', 'free');
            play(screen, 'c1', 'free');
            const layout = getHazardPuzzleLayout(REROLL_PUZZLE_ID);
            const replay = playHazardPuzzleMoves(createHazardPuzzleSession(layout, 'risk', []), [
                { type: 'stage', uid: 'c2' },
                { type: 'apply', uid: 'c2' },
                { type: 'stage', uid: 'c1' },
                { type: 'apply', uid: 'c1' },
            ]);
            expect(diceOf(screen).map((d) => [d.id, d.kind])).toEqual(replay.board.dice.map((d) => [d.id, d.kind]));
        });
    });

    it('opens straight on a demo and route from the deep link, and auto-confirm shows the outcome', () => {
        const { tree } = withAllProviders(
            <HazardPuzzleDemo initialId="demo-cliff-easy" initialRoute="safe" autoConfirm />,
        );
        const screen = render(tree);
        expect(screen.getByTestId('hazard-hand-screen')).toBeTruthy();
        toResult(screen);
        expect(screen.getByTestId('hazard-puzzle-outcome')).toBeTruthy();
    });
});

describe('HazardPuzzleDemo — the candidates (HP4d A8)', () => {
    it('with no candidate yet, still lists the demos and shows three empty labelled groups', () => {
        const { tree } = withAllProviders(<HazardPuzzleDemo candidates={[]} />);
        const screen = render(tree);
        expect(screen.getByTestId('hazard-puzzle-pick-demo-undercroft-hard')).toBeTruthy();
        expect(screen.getByTestId('hazard-puzzle-candidates')).toBeTruthy();
        for (const heading of ['EASY · 0', 'MEDIUM · 0', 'HARD · 0']) expect(screen.getByText(heading)).toBeTruthy();
        expect(screen.getAllByText('None authored yet.')).toHaveLength(3);
        expect(screen.queryAllByTestId(/^hazard-puzzle-candidate-cand-/)).toHaveLength(0);
    });

    it('lists each candidate by its label inside its intended band group', () => {
        const { tree } = withAllProviders(<HazardPuzzleDemo candidates={CANDIDATE_FIXTURE} />);
        const screen = render(tree);
        const easy = screen.getByTestId('hazard-puzzle-candidate-group-easy');
        expect(within(easy).getByText('EASY · 2')).toBeTruthy();
        expect(within(easy).getByText('one trap, two decoys')).toBeTruthy();
        expect(within(easy).getByText('spend the gold first')).toBeTruthy();
        const hard = screen.getByTestId('hazard-puzzle-candidate-group-hard');
        expect(within(hard).getByText('the long way round')).toBeTruthy();
        expect(within(hard).getByText('THE FAILING LEDGE · SAFE ROUTE')).toBeTruthy();
        expect(screen.queryByText('None authored yet.')).toBeNull();
    });

    it('picking a candidate skips the route pick and starts the board on its nominated route, at its intended band clock', () => {
        const { tree } = withAllProviders(<HazardPuzzleDemo candidates={CANDIDATE_FIXTURE} />);
        const screen = render(tree);
        fireEvent.press(screen.getByTestId('hazard-puzzle-candidate-cand-hard-a'));
        expect(screen.queryByTestId('hazard-route-select')).toBeNull();
        settleRoll();
        expect(screen.getByTestId('hazard-hand-screen')).toBeTruthy();
        expect(typeof screen.UNSAFE_getByType(HazardHand).props.goal).toBe('number');
        expect(screen.getByTestId('hazard-puzzle-clock').props.children).toBe('1:00');
    });

    it('plays a risk-route candidate on risk, and DONE returns to the list with the demos still reachable', () => {
        const { tree } = withAllProviders(<HazardPuzzleDemo candidates={CANDIDATE_FIXTURE} />);
        const screen = render(tree);
        fireEvent.press(screen.getByTestId('hazard-puzzle-candidate-cand-medium-a'));
        settleRoll();
        expect(screen.UNSAFE_getByType(HazardHand).props.goal).toHaveLength(2);
        expect(screen.getByTestId('hazard-puzzle-clock').props.children).toBe('1:15');
        fireEvent.press(screen.getByTestId('hazard-play-button'));
        toResult(screen);
        expect(screen.getByTestId('hazard-puzzle-outcome')).toBeTruthy();
        fireEvent.press(screen.getByTestId('hazard-puzzle-done'));
        expect(screen.getByTestId('hazard-puzzle-list')).toBeTruthy();
        fireEvent.press(screen.getByTestId('hazard-puzzle-pick-demo-cliff-easy'));
        expect(screen.getByTestId('hazard-route-select')).toBeTruthy();
    });

    it('deep-links a candidate by id onto its nominated route', () => {
        const { tree } = withAllProviders(
            <HazardPuzzleDemo initialId="cand-easy-b" candidates={CANDIDATE_FIXTURE} autoConfirm />,
        );
        const screen = render(tree);
        expect(screen.getByTestId('hazard-hand-screen')).toBeTruthy();
        expect(screen.UNSAFE_getByType(HazardHand).props.goal).toHaveLength(2);
        toResult(screen);
        expect(screen.getByTestId('hazard-puzzle-outcome')).toBeTruthy();
    });
});
