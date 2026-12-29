/**
 * The touch on a Signature skill: which skill's details are open, and how far
 * a hold on one has come.
 *
 *   tap                 opens its details; a tap on the open one closes them
 *   hold                after `SKILL_TAP_MS` the details open and `fill` runs to
 *                       1; at `SKILL_HOLD_MS` the skill is spent, once
 *   let go early        `fill` drains and nothing is spent (a finger that slides
 *                       off, a call and the app going away count as this)
 *   hold a blocked one  its details open and say why; nothing fills
 *
 * The details close on a touch anywhere else (`watchTouch` on the board's root;
 * `keepTouch` on the column keeps them), on a spend, and when `closeKey`
 * changes (a card lifts, the phase resolves, a new turn).
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, AppState } from 'react-native';
import { Easing, cancelAnimation, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';

import { Haptics } from '@/lib/platform/haptics';
import type { CombatSignatureVM } from '@/state/presenters/combat-encounter.engine';
import { signatureBlocked, type SkillHold } from '@/state/presenters/signature-skill.engine';

/** A press shorter than this is a tap. */
export const SKILL_TAP_MS = 200;
/** How long a hold lasts, from the touch to the spend. */
export const SKILL_HOLD_MS = 1000;
/** How far a holding finger may drift, in points, before it has slid off. */
export const SKILL_HOLD_DRIFT = 22;
/**
 * A press let go this soon after the fill began is read as a tap that lost the
 * race to the timer: the native tap and the JS timer keep different clocks.
 */
const TAP_RACE_MS = 80;
const DRAIN_MS = 160;

export interface SkillTouch {
    /** The skill whose details are open, and where its hold stands. */
    open: { id: string; hold: SkillHold } | null;
    /** 0 to 1: the ring and the bar read the same value. */
    fill: SharedValue<number>;
    onTap: (id: string) => void;
    onHoldBegin: (id: string) => void;
    onHoldFull: (id: string) => void;
    onHoldEnd: (id: string) => void;
    /** A screen reader's `read` and `spend`. */
    onAction: (id: string, action: string) => void;
    watchTouch: () => false;
    keepTouch: () => false;
}

const skillOf = (signatures: readonly CombatSignatureVM[], id: string) => signatures.find((s) => s.id === id);

export function useSkillHold({ signatures, conviction, closeKey, onSpend, onRefused }: {
    signatures: readonly CombatSignatureVM[];
    conviction: number;
    closeKey: string;
    onSpend: (id: string) => void;
    /** A try at a skill that cannot be spent (never a tap that only reads it). */
    onRefused?: (s: CombatSignatureVM) => void;
}): SkillTouch {
    const [open, setOpen] = useState<SkillTouch['open']>(null);
    const fill = useSharedValue(0);
    // The hold in hand; `filling` once it has outlasted a tap. A full hold is
    // dropped before it spends, so one hold can never spend twice.
    const hold = useRef<{ id: string; at: number; timer: ReturnType<typeof setTimeout>; filling: boolean } | null>(null);
    // The press the timer won against the tap: its tap, when it lands, is spent.
    const raced = useRef<{ id: string; at: number } | null>(null);
    const live = useRef({ signatures, conviction, onSpend, onRefused });
    live.current = { signatures, conviction, onSpend, onRefused };

    /** Ends the hold in hand, if any. True when its fill had started. */
    const drop = useCallback((): boolean => {
        const h = hold.current;
        if (!h) return false;
        clearTimeout(h.timer);
        hold.current = null;
        cancelAnimation(fill);
        fill.value = withTiming(0, { duration: DRAIN_MS });
        return h.filling;
    }, [fill]);

    const onHoldBegin = useCallback((id: string) => {
        const held = hold.current;
        // A second finger on another skill waits its turn; a hold whose end
        // never came is cleared.
        if (held && held.id !== id && Date.now() - held.at < SKILL_HOLD_MS) return;
        drop();
        const timer = setTimeout(() => {
            const s = skillOf(live.current.signatures, id);
            const h = hold.current;
            if (!s || h?.id !== id) return;
            if (signatureBlocked(s, live.current.conviction) !== null) {
                setOpen({ id, hold: 'rest' });
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined);
                live.current.onRefused?.(s);
                return;
            }
            h.filling = true;
            setOpen({ id, hold: 'holding' });
            fill.value = 0;
            // The fill is the clock of the hold, so it runs under reduced motion too.
            fill.value = withTiming(1, { duration: SKILL_HOLD_MS - SKILL_TAP_MS, easing: Easing.linear });
        }, SKILL_TAP_MS);
        hold.current = { id, at: Date.now(), timer, filling: false };
    }, [fill, drop]);

    const onHoldFull = useCallback((id: string) => {
        if (hold.current?.id !== id || !hold.current.filling) return;
        drop();
        const s = skillOf(live.current.signatures, id);
        if (!s || signatureBlocked(s, live.current.conviction) !== null) return;
        setOpen(null);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
        live.current.onSpend(id);
    }, [drop]);

    const letGo = useCallback(() => {
        const h = hold.current;
        const id = h?.id;
        const late = h ? Date.now() - h.at - SKILL_TAP_MS : Infinity;
        if (drop() && id !== undefined) {
            if (late <= TAP_RACE_MS) {
                raced.current = { id, at: Date.now() };
                setOpen({ id, hold: 'rest' });
            } else setOpen({ id, hold: 'early' });
        }
    }, [drop]);
    const onHoldEnd = useCallback((id: string) => { if (hold.current?.id === id) letGo(); }, [letGo]);

    const onTap = useCallback((id: string) => {
        const h = hold.current;
        if (h?.filling) {
            // The tap landed first: the timer's fill was a hair early.
            if (Date.now() - h.at - SKILL_TAP_MS > TAP_RACE_MS) return;
            drop();
            raced.current = { id, at: Date.now() };
            setOpen({ id, hold: 'rest' });
            return;
        }
        const r = raced.current;
        raced.current = null;
        if (r && r.id === id && Date.now() - r.at <= TAP_RACE_MS) return;
        setOpen((prev) => (prev?.id === id ? null : { id, hold: 'rest' }));
    }, [drop]);

    const onAction = useCallback((id: string, action: string) => {
        const s = skillOf(live.current.signatures, id);
        if (!s) return;
        const blocked = signatureBlocked(s, live.current.conviction);
        if (action === 'read') setOpen({ id, hold: 'rest' });
        if (action !== 'spend') return;
        if (blocked === null) {
            setOpen(null);
            live.current.onSpend(id);
        } else {
            AccessibilityInfo.announceForAccessibility(blocked);
            live.current.onRefused?.(s);
        }
    }, []);

    // A touch that starts off the column closes the details. The root's capture
    // handler runs before the column's, so the close waits for both.
    const kept = useRef(false);
    const watchTouch = useCallback((): false => {
        kept.current = false;
        queueMicrotask(() => { if (!kept.current) setOpen(null); });
        return false;
    }, []);
    const keepTouch = useCallback((): false => { kept.current = true; return false; }, []);

    useEffect(() => { drop(); setOpen(null); }, [closeKey, drop]);
    useEffect(() => {
        const sub = AppState.addEventListener('change', (state) => { if (state !== 'active') letGo(); });
        return () => { sub.remove(); drop(); };
    }, [letGo, drop]);

    return useMemo(
        () => ({ open, fill, onTap, onHoldBegin, onHoldFull, onHoldEnd, onAction, watchTouch, keepTouch }),
        [open, fill, onTap, onHoldBegin, onHoldFull, onHoldEnd, onAction, watchTouch, keepTouch],
    );
}
