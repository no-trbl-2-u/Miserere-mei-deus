/**
 * CombatBoard — a Signature skill is read by a tap and spent by a hold.
 *
 * What this suite pins, through the skill's own gestures on the real fight:
 *   1. A tap opens the details beside the skill and spends nothing; a second
 *      tap, or a touch anywhere else on the board, closes them.
 *   2. A full hold spends the skill once, and only once.
 *   3. Letting go early, sliding off, a card lifting, the phase resolving and
 *      the app going away all spend nothing.
 *   4. A skill short of Conviction, or refused, never fills, says why, and is
 *      reported once.
 *   5. A screen reader reads and spends with no hold.
 *   6. The names and where the details stand.
 */

import React from 'react';
import { AccessibilityInfo, AppState } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, jest } from '@jest/globals';

import {
    getSignatureSkill, playSignatureSkill, rollEncounterDice, type CombatEncounterState,
} from '@mechanics';
import { CombatBoard, type DragController } from '@/components/combat/encounter/CombatBoard';
import {
    signatureDetailsPlace, SIG_COLUMN_GAP, SIG_CONVICTION_CHIP_H, SIG_NAME_H, SIG_RUNE_SIZE,
} from '@/components/combat/encounter/SignatureColumn';
import { SKILL_HOLD_DRIFT, SKILL_HOLD_MS, SKILL_TAP_MS } from '@/components/combat/encounter/useSkillHold';
import { buildCombatViewModel } from '@/state/presenters/combat-encounter.engine';
import { getByGestureTestId } from 'react-native-gesture-handler/jest-utils';
import { holdSkill, skillDown, skillUp, skillWait, tapSkill } from '@/test-utils/holdSkill';
import { REAL_FIGHT_FIXTURE, startRealFight } from '@/test-utils/realFight';
import { withAllProviders } from '@/test-utils/withAllProviders';

const CARDS = ['grey-strike', 'grey-ward', 'grey-word', 'grey-strike'];
const HAND = 'sig-disarming-plea';
const RUBY = 'sig-ruby-signet';
const THORN = 'sig-defender-signet';
const WORN: CombatEncounterState['signatures'] = [HAND, RUBY, THORN];
const HAND_COST = getSignatureSkill(HAND)!.cost;

// eslint-disable-next-line @typescript-eslint/no-require-imports
const RN = require('react-native') as Record<string, unknown>;
const realUseWindowDimensions = RN.useWindowDimensions;
beforeAll(() => {
    Object.defineProperty(RN, 'useWindowDimensions', {
        configurable: true, value: () => ({ width: 390, height: 844, scale: 3, fontScale: 1 }),
    });
});
afterAll(() => {
    Object.defineProperty(RN, 'useWindowDimensions', { configurable: true, value: realUseWindowDimensions });
});

let appState: ((s: string) => void)[] = [];
beforeEach(() => {
    jest.useFakeTimers({ doNotFake: ['queueMicrotask', 'nextTick'] });
    appState = [];
    jest.spyOn(AppState, 'addEventListener').mockImplementation(((_e: string, cb: (s: string) => void) => {
        appState.push(cb);
        return { remove: () => { appState = appState.filter((x) => x !== cb); } };
    }) as never);
});
afterEach(() => { jest.useRealTimers(); jest.restoreAllMocks(); });

const drag = (active: unknown = null): DragController =>
    ({ begin: () => undefined, end: () => undefined, active, x: { value: 0 }, y: { value: 0 } } as unknown as DragController);

function mount(conviction: number) {
    const real = startRealFight(REAL_FIGHT_FIXTURE, { player: { knownCards: CARDS }, seed: 16 });
    const combat = { ...rollEncounterDice(real.combat).state, signatures: WORN, conviction, guard: 0 };
    const onSignature = jest.fn();
    const onSignatureRefused = jest.fn();
    const tree = (over: { drag?: DragController; resolving?: boolean } = {}) => withAllProviders(
        <CombatBoard
            vm={buildCombatViewModel(combat)} drag={over.drag ?? drag()} resolving={over.resolving ?? false} stagedUids={[]}
            onApply={jest.fn()} onStage={jest.fn()} onUnstage={jest.fn()} onDiscard={jest.fn()}
            onSignature={onSignature} onSignatureRefused={onSignatureRefused} onEndPhase={jest.fn()} onInspect={jest.fn()}
        />,
        { store: real.store },
    ).tree;
    const view = render(tree());
    return { combat, onSignature, onSignatureRefused, update: (over: Parameters<typeof tree>[0]) => view.rerender(tree(over)) };
}

const line = () => screen.queryByTestId('combat-skill-details-line')?.props.children ?? null;
const isOpen = () => screen.queryByTestId('combat-skill-details') !== null;
const isFilling = () => screen.queryByTestId('combat-skill-ring') !== null;
const PART = SKILL_HOLD_MS / 2;

describe('a tap', () => {
    it('opens the details and spends nothing', () => {
        const { onSignature } = mount(6);
        tapSkill(HAND);
        expect(screen.getByTestId('combat-skill-details-name').props.children).toBe('The Open Hand');
        expect(screen.getByTestId('combat-skill-details-cost').props.children).toEqual(['◆ ', HAND_COST]);
        expect(line()).toBe(`Hold to spend ${HAND_COST}`);
        expect(isFilling()).toBe(false);
        act(() => { jest.advanceTimersByTime(SKILL_HOLD_MS * 2); });
        expect(onSignature).not.toHaveBeenCalled();
    });

    it('on the open skill closes them; on another skill moves them', () => {
        mount(9);
        tapSkill(HAND);
        tapSkill(RUBY);
        expect(screen.getByTestId('combat-skill-details-name').props.children).toBe('Owed in Blood');
        tapSkill(RUBY);
        expect(isOpen()).toBe(false);
    });

    it('anywhere else on the board closes them; a touch on a skill does not', async () => {
        mount(6);
        tapSkill(HAND);
        const root = screen.getByTestId('combat-board').props;
        const skills = screen.getByTestId('combat-signature-bar').findAll(
            (n: { type: unknown; props: { onStartShouldSetResponderCapture?: unknown } }) =>
                typeof n.type === 'string' && !!n.props.onStartShouldSetResponderCapture,
        );
        const flush = () => act(async () => { await Promise.resolve(); await Promise.resolve(); });
        // React hands the capture phase to the outer view first.
        expect(root.onStartShouldSetResponderCapture()).toBe(false);
        expect(skills[0].props.onStartShouldSetResponderCapture()).toBe(false);
        await flush();
        expect(isOpen()).toBe(true);
        expect(root.onStartShouldSetResponderCapture()).toBe(false);
        await flush();
        expect(isOpen()).toBe(false);
    });
});

describe('a hold', () => {
    it('fills once it has outlasted a tap, and full it spends the skill once', () => {
        const { combat, onSignature } = mount(6);
        skillDown(HAND);
        expect(isOpen()).toBe(false);
        skillWait(HAND, SKILL_TAP_MS);
        expect(line()).toBe('Keep holding');
        expect(isFilling()).toBe(true);
        expect(onSignature).not.toHaveBeenCalled();
        skillWait(HAND, SKILL_HOLD_MS - SKILL_TAP_MS, SKILL_TAP_MS);
        expect(onSignature.mock.calls).toEqual([[HAND]]);
        expect(isOpen()).toBe(false);
        // A finger that stays down spends nothing more.
        act(() => { jest.advanceTimersByTime(SKILL_HOLD_MS * 3); });
        skillUp(HAND, true);
        expect(onSignature).toHaveBeenCalledTimes(1);
        // The engine takes the price it named.
        expect(playSignatureSkill(combat, HAND).state.conviction).toBe(6 - HAND_COST);
    });

    it('let go early (the finger lifts or slides off) spends nothing and says so', () => {
        const { onSignature } = mount(6);
        holdSkill(HAND, SKILL_HOLD_MS - 1);
        expect(onSignature).not.toHaveBeenCalled();
        expect(line()).toBe('Let go early: nothing spent');
        // And the next full hold still works.
        holdSkill(HAND);
        expect(onSignature).toHaveBeenCalledTimes(1);
    });

    it.each(['inactive', 'background'])('the app going %s counts as letting go', (state) => {
        const { onSignature } = mount(6);
        skillDown(HAND);
        skillWait(HAND, PART);
        act(() => { appState.forEach((cb) => cb(state)); });
        expect(line()).toBe('Let go early: nothing spent');
        skillWait(HAND, PART, PART);
        skillUp(HAND, true);
        expect(onSignature).not.toHaveBeenCalled();
    });

    it.each([
        ['a card lifting', { drag: drag({ type: 'card', from: 'hand', uid: 'x', card: {} }) }],
        ['the phase resolving', { resolving: true }],
    ])('%s ends it with nothing spent', (_name, over) => {
        const { onSignature, update } = mount(6);
        skillDown(HAND);
        skillWait(HAND, PART);
        update(over);
        skillWait(HAND, PART, PART);
        skillUp(HAND, true);
        expect(onSignature).not.toHaveBeenCalled();
        expect(isOpen()).toBe(false);
    });

    it('a second finger on another skill spends neither twice nor the other', () => {
        const { onSignature } = mount(9);
        skillDown(HAND);
        skillWait(HAND, PART);
        skillDown(RUBY);
        skillWait(HAND, PART, PART);
        act(() => { jest.advanceTimersByTime(PART); });
        skillUp(RUBY, true);
        skillUp(HAND, true);
        expect(onSignature.mock.calls).toEqual([[HAND]]);
    });
});

describe('the gesture the skill really wears', () => {
    const config = (kind: 'hold' | 'tap') => (getByGestureTestId(`combat-skill-${kind}-${HAND}`) as unknown as {
        config: { minDurationMs?: number; maxDist?: number; maxDurationMs?: number; shouldCancelWhenOutside?: boolean };
    }).config;
    /** The platform ends a long press whose finger travels past `maxDist`. */
    const slide = (points: number) => {
        const { maxDist, shouldCancelWhenOutside } = config('hold');
        if (points > (maxDist ?? Infinity) && shouldCancelWhenOutside !== undefined) skillUp(HAND);
    };

    it('is a long press of the hold\'s length, that gives up past the drift, beside a tap that ends at the tap\'s length', () => {
        mount(6);
        expect(config('hold')).toMatchObject({ minDurationMs: SKILL_HOLD_MS, maxDist: SKILL_HOLD_DRIFT });
        expect(config('tap')).toMatchObject({ maxDurationMs: SKILL_TAP_MS });
        expect(SKILL_HOLD_DRIFT).toBe(22);
    });

    it('a finger that drifts past the drift lets go early; one inside it holds on to the spend', () => {
        const { onSignature } = mount(6);
        skillDown(HAND);
        skillWait(HAND, PART);
        slide(SKILL_HOLD_DRIFT - 1);
        expect(line()).toBe('Keep holding');
        slide(SKILL_HOLD_DRIFT + 1);
        expect(line()).toBe('Let go early: nothing spent');
        skillWait(HAND, PART, PART);
        expect(onSignature).not.toHaveBeenCalled();
        holdSkill(HAND);
        expect(onSignature).toHaveBeenCalledTimes(1);
    });
});

describe('a tap that loses the race to the timer', () => {
    const tapEnds = () => act(() => {
        (getByGestureTestId(`combat-skill-tap-${HAND}`) as unknown as { handlers: Record<string, (e: unknown, ok: boolean) => void> })
            .handlers.onEnd({}, true);
    });

    it('finalize first: the details open, not "Let go early", and the tap does not close them', () => {
        const { onSignature } = mount(6);
        skillDown(HAND);
        act(() => { jest.advanceTimersByTime(SKILL_TAP_MS + 5); });
        expect(line()).toBe('Keep holding');
        skillUp(HAND);
        tapEnds();
        expect(isOpen()).toBe(true);
        expect(line()).toBe(`Hold to spend ${HAND_COST}`);
        expect(onSignature).not.toHaveBeenCalled();
    });

    it('tap first: the fill is dropped and the details stay open', () => {
        mount(6);
        skillDown(HAND);
        act(() => { jest.advanceTimersByTime(SKILL_TAP_MS + 5); });
        tapEnds();
        skillUp(HAND);
        expect(isOpen()).toBe(true);
        expect(line()).toBe(`Hold to spend ${HAND_COST}`);
    });

    it('a press let go well after the tap window is still a let go early', () => {
        mount(6);
        holdSkill(HAND, SKILL_TAP_MS + 300);
        expect(line()).toBe('Let go early: nothing spent');
    });
});

describe('a skill that cannot be spent', () => {
    it.each([
        ['short of Conviction', HAND, 2, `Needs ${HAND_COST}. You have 2.`],
        ['refused for its own reason', THORN, 9, 'No GUARD to turn into THORNS'],
    ])('%s: nothing fills, and it says why', (_name, id, have, why) => {
        const { onSignature, onSignatureRefused } = mount(have);
        skillDown(id);
        skillWait(id, SKILL_TAP_MS);
        expect(line()).toBe(why);
        expect(isFilling()).toBe(false);
        expect(screen.queryByTestId('combat-skill-details-fill')).toBeNull();
        skillWait(id, SKILL_HOLD_MS, SKILL_TAP_MS);
        skillUp(id, true);
        expect(onSignature).not.toHaveBeenCalled();
        expect(onSignatureRefused).toHaveBeenCalledTimes(1);
        expect(onSignatureRefused).toHaveBeenCalledWith(expect.objectContaining({ id }));
    });

    it('a tap that only reads it reports nothing', () => {
        const { onSignatureRefused } = mount(2);
        tapSkill(HAND);
        expect(line()).toBe(`Needs ${HAND_COST}. You have 2.`);
        expect(onSignatureRefused).not.toHaveBeenCalled();
    });
});

describe('a screen reader', () => {
    const run = (id: string, actionName: string) => act(() => {
        fireEvent(screen.getByTestId(`combat-signature-${id}`), 'accessibilityAction', { nativeEvent: { actionName } });
    });

    it('reads and spends with no hold', () => {
        const say = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
        const { onSignature, onSignatureRefused } = mount(4);
        expect(screen.getByTestId(`combat-signature-${HAND}`).props.accessibilityActions)
            .toEqual([{ name: 'read', label: 'Read it' }, { name: 'spend', label: `Spend ${HAND_COST} Conviction` }]);
        run(HAND, 'read');
        expect(isOpen()).toBe(true);
        expect(say.mock.calls.flat().join(' ')).toContain('The Open Hand');
        expect(onSignature).not.toHaveBeenCalled();
        run(HAND, 'spend');
        expect(onSignature.mock.calls).toEqual([[HAND]]);
        run(THORN, 'spend');
        expect(onSignature).toHaveBeenCalledTimes(1);
        expect(onSignatureRefused).toHaveBeenCalledTimes(1);
        expect(say).toHaveBeenLastCalledWith('No GUARD to turn into THORNS');
    });
});

describe('the names and the details\' place', () => {
    const measure = (hud: number, tray: number) => act(() => {
        fireEvent(screen.getByTestId('combat-hud'), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 390, height: hud } } });
        fireEvent(screen.getByTestId('combat-tray-layer'), 'layout', { nativeEvent: { layout: { x: 0, y: tray, width: 390, height: 74 } } });
    });

    it('each skill shows its name where there is room, and no name where there is not', () => {
        mount(6);
        measure(143, 475);
        for (const id of WORN) expect(screen.getByTestId(`combat-skill-name-${id}`).props.children).toBe(getSignatureSkill(id)!.name);
        measure(143, 298);
        for (const id of WORN) expect(screen.queryByTestId(`combat-skill-name-${id}`)).toBeNull();
    });

    it('the point stands level with its skill, and the details rise to clear the dice', () => {
        const TOP = 151;
        for (const names of [true, false]) for (let i = 0; i < 3; i++) {
            const middle = TOP + SIG_CONVICTION_CHIP_H + SIG_COLUMN_GAP
                + i * (SIG_RUNE_SIZE + SIG_COLUMN_GAP + (names ? SIG_NAME_H : 0)) + SIG_RUNE_SIZE / 2;
            const { top, point } = signatureDetailsPlace(i, names, TOP, 475, 150);
            expect(top + point).toBe(middle);
            expect(top + 150).toBeLessThan(475);
            // The point stays on the details' own edge.
            expect(point).toBeGreaterThan(0);
            expect(point).toBeLessThan(150);
        }
    });
});
