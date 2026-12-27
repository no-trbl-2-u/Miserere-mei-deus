/**
 * The two-column hand's touches: which half is gold, when it was touched, and
 * what each touch does to the session, with the board's own buzz and sounds.
 *
 * Inputs: `session`, the round; `commit`, called with the session after a
 * touch that changed it and the session's own moves that did. Outputs: the
 * gold half, the locked card opened to be read, the last refused card, and the
 * handlers for a touch and a dropped die.
 */

import { useCallback, useRef, useState } from 'react';

import type { HazardPuzzleMove, HazardPuzzleSession } from '@mechanics';

import { playEffect } from '@/lib/platform/audio';
import { Haptics, type ImpactFeedbackStyle } from '@/lib/platform/haptics';
import { dropDieOnCard, touchHalf, type HazardHalf, type HazardHalfPick, type HazardTouch } from '@/state/presenters/hazard-hand.engine';

export interface HandTouches {
    gold: HazardHalfPick | null;
    /** The locked card opened to be read; the others stay folded. */
    opened: string | null;
    refused: { uid: string; count: number } | null;
    touch: (uid: string, half: HazardHalf) => void;
    dropDie: (uid: string, dieId: string) => void;
}

const buzz = (style: ImpactFeedbackStyle) => {
    Haptics.impactAsync(style).catch(() => undefined);
};

export function useHandTouches(session: HazardPuzzleSession, commit: (next: HazardPuzzleSession, moves: readonly HazardPuzzleMove[]) => void): HandTouches {
    const [gold, setGold] = useState<HazardHalfPick | null>(null);
    const [opened, setOpened] = useState<string | null>(null);
    const [refused, setRefused] = useState<HandTouches['refused']>(null);
    const goldAt = useRef(0);

    const answer = useCallback(
        (uid: string, after: HazardTouch, withDie: boolean) => {
            setGold(after.gold);
            switch (after.result) {
                case 'shown':
                    goldAt.current = Date.now();
                    buzz(Haptics.ImpactFeedbackStyle.Light);
                    break;
                case 'played':
                case 'locked-in':
                    setOpened(null);
                    buzz(after.result === 'played' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Rigid);
                    if (withDie) playEffect('die');
                    break;
                case 'taken-back':
                    setOpened(null);
                    buzz(Haptics.ImpactFeedbackStyle.Light);
                    break;
                case 'refused':
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
                    setRefused((last) => ({ uid, count: (last?.count ?? 0) + 1 }));
                    break;
                case 'held':
                    // Only a locked card can be touched and hold still, apart from a double tap on the gold half.
                    if (after.gold?.uid !== uid) setOpened((last) => (last === uid ? null : uid));
                    break;
            }
            if (after.session !== session) commit(after.session, after.moves);
        },
        [session, commit],
    );

    return {
        gold,
        opened,
        refused,
        touch: useCallback((uid, half) => answer(uid, touchHalf(session, gold, { uid, half }, Date.now() - goldAt.current), half === 'die'), [answer, session, gold]),
        dropDie: useCallback((uid, dieId) => answer(uid, dropDieOnCard(session, gold, uid, dieId), true), [answer, session, gold]),
    };
}
