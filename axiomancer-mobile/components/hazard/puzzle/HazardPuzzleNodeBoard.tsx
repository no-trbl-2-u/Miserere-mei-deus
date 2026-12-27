/**
 * The puzzle a puzzle hazard node opens on `/hazard`: the stakes card (the one
 * goal, the node's own line and what the player's stats unlock), then the
 * puzzle board (`HazardPuzzleBoard`), with no route select. It is driven from
 * the store's `hazard.puzzle`. A run's puzzle records nothing beyond the run log.
 *
 * CONFIRM (or the clock running out) resolves the round and claims it onto the
 * player before he walks the road; the outcome panel's button closes the board,
 * and the hazard screen goes back to the map.
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';

import { getHazardPuzzleCandidate, type HazardPuzzleSession } from '@mechanics';

import { StakesCard } from '@/components/hazard/StakesCard';
import type { HazardPuzzleNodePlay } from '@/state/hazard/puzzle-node-actions';
import { useGameActions, useGameState } from '@/state/GameStoreProvider';
import { selectCurrentNodePlace } from '@/state/presenters/hazard.engine';
import { selectHazardPuzzleOutcomeVM } from '@/state/presenters/hazard-puzzle.engine';
import { selectHazardPuzzleStakes } from '@/state/presenters/hazard-stakes.engine';

import { HazardPuzzleBoard } from './HazardPuzzleBoard';

export interface HazardPuzzleNodeBoardProps {
    play: HazardPuzzleNodePlay;
    /** Hold the clock (stable smoke shots and screen tests). */
    clockPaused?: boolean;
}

export function HazardPuzzleNodeBoard({ play, clockPaused }: HazardPuzzleNodeBoardProps) {
    const actions = useGameActions();
    const world = useGameState((s) => s.world);
    const hazard = useGameState((s) => s.hazard);
    const stakes = useMemo(() => selectHazardPuzzleStakes({ hazard, world }), [hazard, world]);
    const layout = useMemo(() => getHazardPuzzleCandidate(play.candidateId), [play.candidateId]);
    // The stakes card shows once, before the board; another node starts over on its own.
    const [faced, setFaced] = useState(false);
    useEffect(() => setFaced(false), [play.nodeId, play.candidateId]);

    const { session, claim, timedOut } = play;
    const outcome = useMemo(
        () => (claim !== null && session.result ? selectHazardPuzzleOutcomeVM(session.result, claim.outcome, timedOut, claim) : null),
        [claim, session.result, timedOut],
    );
    const onMove = useCallback((next: HazardPuzzleSession) => actions.moveHazardPuzzleNode(() => next), [actions]);

    if (!faced && stakes !== null) return <StakesCard stakes={stakes} onFace={() => setFaced(true)} />;
    return (
        <HazardPuzzleBoard
            key={`${play.nodeId}:${play.candidateId}`}
            layout={layout}
            session={session}
            unlocks={play.unlocks}
            nodeId={play.nodeId}
            place={selectCurrentNodePlace({ world })}
            outcome={outcome}
            clockPaused={clockPaused}
            onMove={onMove}
            onConfirm={(late) => actions.confirmHazardPuzzleNode({ timedOut: late })}
            onDone={() => actions.leaveHazardPuzzleNode()}
            testID="hazard-puzzle-node"
        />
    );
}
