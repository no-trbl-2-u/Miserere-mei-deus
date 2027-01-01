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
import { StyleSheet, View } from 'react-native';

import { getHazardPuzzleCandidate, type HazardPuzzleSession } from '@mechanics';

import { BootsAskPanel } from '@/components/exploration/BootsAskPanel';
import { bootsAsk, puzzleBootsCanSpare } from '@/state/presenters/boots.engine';
import { BOOTS_ASK_KEEP_COST } from '@/state/presenters/boots.copy';
import { StakesCard } from '@/components/hazard/StakesCard';
import type { HazardPuzzleNodePlay } from '@/state/hazard/puzzle-node-actions';
import { useGameActions, useGameState, useGameStore } from '@/state/GameStoreProvider';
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
    const store = useGameStore();
    // A failure the Pass Boots could spare is asked before it is claimed; the clock waits.
    const [asking, setAsking] = useState<{ late: boolean } | null>(null);
    const world = useGameState((s) => s.world);
    const hazard = useGameState((s) => s.hazard);
    const boots = useGameState((s) => s.boots);
    const stakes = useMemo(() => selectHazardPuzzleStakes({ hazard, world, boots }), [hazard, world, boots]);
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
    const onConfirm = (late: boolean) => {
        if (puzzleBootsCanSpare(store.getState(), layout.region, session)) setAsking({ late });
        else actions.confirmHazardPuzzleNode({ timedOut: late });
    };
    const answer = (spare: boolean) => {
        setAsking(null);
        actions.confirmHazardPuzzleNode({ timedOut: asking?.late === true, spare });
    };
    return (
        <>
        <HazardPuzzleBoard
            key={`${play.nodeId}:${play.candidateId}`}
            layout={layout}
            session={session}
            unlocks={play.unlocks}
            nodeId={play.nodeId}
            place={selectCurrentNodePlace({ world })}
            outcome={outcome}
            clockPaused={clockPaused || asking !== null}
            onMove={onMove}
            onConfirm={onConfirm}
            onDone={() => actions.leaveHazardPuzzleNode()}
            testID="hazard-puzzle-node"
        />
        {asking !== null && session.phase === 'playing' && (
            <View style={styles.ask}>
                <BootsAskPanel
                    ask={bootsAsk('pass')}
                    backLabel={BOOTS_ASK_KEEP_COST}
                    onUse={() => answer(true)}
                    onBack={() => answer(false)}
                />
            </View>
        )}
        </>
    );
}

const styles = StyleSheet.create({
    ask: { ...StyleSheet.absoluteFillObject, zIndex: 80, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.85)' },
});
