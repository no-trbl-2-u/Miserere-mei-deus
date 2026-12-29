/**
 * The board's hold on a play whose DISCARD the player chooses. Nothing reaches
 * the engine until the last card is touched, so taking the play back is only
 * closing the choice.
 *
 * END plays every staged card first: it goes one card at a time here, stopping
 * at each that asks, and ends the turn after the last.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import type { programDiscardOptions } from '@mechanics';

/** The cards a play asks the player to DISCARD; null when it asks for none. */
export type DiscardOptions = (uid: string, paid: boolean) => ReturnType<typeof programDiscardOptions>;

/** Plays the card; `picks` are the cards chosen for its DISCARD. */
type Commit = (picks?: string[]) => void;

export interface DiscardAsk {
    uid: string;
    count: number;
    uids: readonly string[];
    picked: string[];
    commit: Commit;
}

export function useDiscardPick({ hand, turnKey, halted, options, applyStaged, onEndPhase, onTakeBack }: {
    hand: readonly { uid: string }[];
    turnKey: string;
    halted: boolean;
    options?: DiscardOptions;
    /** Plays one staged card the way its APPLY does; false when it stopped to ask. */
    applyStaged: (uid: string) => boolean;
    onEndPhase: () => void;
    onTakeBack: (uid: string) => void;
}) {
    const [ask, setAsk] = useState<DiscardAsk | null>(null);
    // The staged cards END has still to play (null = END was not pressed).
    const [queue, setQueue] = useState<string[] | null>(null);
    // Read by the board's handlers, which outlive a render.
    const asking = useRef(false);
    asking.current = ask !== null;

    const request = (uid: string, paid: boolean, commit: Commit): boolean => {
        const choice = options?.(uid, paid);
        if (!choice) { commit(); return true; }
        asking.current = true;
        setAsk({ uid, ...choice, picked: [], commit });
        return false;
    };

    const endTurn = (uids: readonly string[]) => {
        // A staged card an earlier DISCARD took is gone from the hand.
        const left = uids.filter((uid) => hand.some((c) => c.uid === uid));
        if (left.length > 0 && !applyStaged(left[0]!)) { setQueue(left); return; }
        if (left.length > 1) { setQueue(left.slice(1)); return; }
        setQueue(null);
        onEndPhase();
    };
    // Each later card is played off the hand the one before it left.
    const endTurnRef = useRef(endTurn);
    endTurnRef.current = endTurn;
    useEffect(() => {
        if (queue && !asking.current && !halted) endTurnRef.current(queue);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [queue]);

    const close = useCallback(() => {
        asking.current = false;
        setAsk(null);
        setQueue(null);
    }, []);
    useEffect(() => { close(); }, [turnKey, halted, close]);

    const pick = (uid: string) => {
        if (!ask || !asking.current || !ask.uids.includes(uid)) return;
        const picked = ask.picked.includes(uid) ? ask.picked.filter((u) => u !== uid) : [...ask.picked, uid];
        if (picked.length < ask.count) { setAsk({ ...ask, picked }); return; }
        asking.current = false;
        setAsk(null);
        ask.commit(picked);
        if (!queue) return;
        if (queue.length > 1) { setQueue(queue.slice(1)); return; }
        setQueue(null);
        onEndPhase();
    };

    const takeBack = () => {
        if (!ask) return;
        close();
        onTakeBack(ask.uid);
    };

    return { ask, asking, request, endTurn, pick, takeBack };
}
