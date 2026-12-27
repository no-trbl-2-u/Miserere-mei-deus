/**
 * Drives the board's own gestures on a Signature skill, one step at a time, so
 * a suite can let time pass while the finger is down. Needs jest's fake timers.
 */

import { act } from '@testing-library/react-native';
import { jest } from '@jest/globals';
import { getByGestureTestId } from 'react-native-gesture-handler/jest-utils';

import { SKILL_HOLD_MS } from '@/components/combat/encounter/useSkillHold';

type Handler = (e: unknown, ok?: boolean) => void;
const handlersOf = (testId: string) =>
    (getByGestureTestId(testId) as unknown as { handlers: Record<string, Handler | undefined> }).handlers;

/** Finger down on a skill, and nothing more. */
export function skillDown(id: string): void {
    act(() => { handlersOf(`combat-skill-hold-${id}`).onBegin?.({}); });
}

/** Lets `ms` pass; the long press goes off at `SKILL_HOLD_MS` in all. */
export function skillWait(id: string, ms: number, already = 0): void {
    act(() => { jest.advanceTimersByTime(ms); });
    if (already + ms >= SKILL_HOLD_MS) act(() => { handlersOf(`combat-skill-hold-${id}`).onStart?.({}); });
}

/** The gesture ends: the finger lifts, slides off or is taken away. */
export function skillUp(id: string, full = false): void {
    act(() => { handlersOf(`combat-skill-hold-${id}`).onFinalize?.({}, full); });
}

/** Holds a skill for `ms`, then lets go. */
export function holdSkill(id: string, ms: number = SKILL_HOLD_MS): void {
    skillDown(id);
    skillWait(id, ms);
    skillUp(id, ms >= SKILL_HOLD_MS);
}

/** A short press: the hold begins and fails, and the tap goes off. */
export function tapSkill(id: string): void {
    skillDown(id);
    skillUp(id);
    act(() => { handlersOf(`combat-skill-tap-${id}`).onEnd?.({}, true); });
}
