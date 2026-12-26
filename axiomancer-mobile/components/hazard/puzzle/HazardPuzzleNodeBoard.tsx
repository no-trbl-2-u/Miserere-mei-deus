/**
 * The puzzle board a puzzle hazard node opens on `/hazard`: the stakes card
 * (the one goal, with the node's own line and what the player's stats unlock),
 * then the two-column hand (`HazardHand`), with no route select. It is driven
 * from the store's `hazard.puzzle`: the clock, which starts when the opening
 * dice roll settles, the touches, the reroll tumble, and the outcome panel. A
 * run's puzzle records nothing beyond the run log.
 *
 * CONFIRM (or the clock running out) resolves the round and claims it onto
 * the player, then he walks the road as far as it was built. The outcome panel
 * and its sound come after the walk, and a touch skips to them; the panel's
 * button closes the board, and the hazard screen goes back to the map.
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getHazardPuzzleCandidate, type HazardPuzzleSession } from '@mechanics';

import { CardDetailOverlay, DiceRollOverlay } from '@/components/hazard/HazardOverlays';
import { StakesCard } from '@/components/hazard/StakesCard';
import { HazardHand } from '@/components/hazard/hand/HazardHand';
import { useHandTouches } from '@/components/hazard/hand/useHandTouches';
import { hazardRoadPlace } from '@/components/hazard/road/road.places';
import { useRoadWalk } from '@/components/hazard/road/useRoadWalk';
import { useHazardDrag } from '@/components/hazard/useHazardDrag';
import { useVerdictSound } from '@/components/hazard/useVerdictSound';
import type { HazardPuzzleNodePlay } from '@/state/hazard/puzzle-node-actions';
import { useGameActions, useGameState } from '@/state/GameStoreProvider';
import { handColumns, selectHazardHandVM } from '@/state/presenters/hazard-hand.engine';
import { hazardEntryCardVM, selectCurrentNodePlace, type HazardCardVM, type HazardDieRoll } from '@/state/presenters/hazard.engine';
import {
    hazardPuzzleClockFor,
    nextHazardPuzzleDieRolls,
    selectHazardPuzzleDiceChange,
    selectHazardPuzzleOutcomeVM,
    selectHazardPuzzleStripVM,
    selectHazardPuzzleUnlockLine,
    selectHazardPuzzleViewModel,
} from '@/state/presenters/hazard-puzzle.engine';
import { HAZARD_ROAD_WALK_LABEL } from '@/state/presenters/hazard-puzzle.copy';
import { selectHazardPuzzleStakes } from '@/state/presenters/hazard-stakes.engine';
import { HUE } from '@/theme/axm';

import { HazardPuzzleOutcomePanel } from './HazardPuzzleOutcomePanel';
import { useHazardPuzzleClock } from './useHazardPuzzleClock';

export interface HazardPuzzleNodeBoardProps {
    play: HazardPuzzleNodePlay;
    /** Hold the clock (stable smoke shots and screen tests). */
    clockPaused?: boolean;
    /** The node's own line, read over the stakes card before the clock starts. */
    line?: string | null;
}

export function HazardPuzzleNodeBoard({ play, clockPaused, line }: HazardPuzzleNodeBoardProps) {
    const actions = useGameActions();
    const world = useGameState((s) => s.world);
    const hazard = useGameState((s) => s.hazard);
    const stakes = useMemo(() => selectHazardPuzzleStakes({ hazard, world }), [hazard, world]);
    const layout = useMemo(() => getHazardPuzzleCandidate(play.candidateId), [play.candidateId]);
    // The stakes card shows once, before the board; the clock waits on the roll after it.
    const [faced, setFaced] = useState(false);
    const [rolled, setRolled] = useState(false);
    const [dieRolls, setDieRolls] = useState<Readonly<Record<string, HazardDieRoll>>>({});
    const [detailCard, setDetailCard] = useState<HazardCardVM | null>(null);
    const { drag, ghost } = useHazardDrag();

    const session = play.session;
    const playing = session.phase === 'playing' && play.claim === null;
    const seconds = hazardPuzzleClockFor(layout, session.route);
    const running = faced && rolled && playing && !clockPaused;
    const remaining = useHazardPuzzleClock(seconds, running, 1, () => actions.confirmHazardPuzzleNode({ timedOut: true }));

    // A new puzzle (another node) starts over on its own stakes card.
    useEffect(() => {
        setFaced(false);
        setRolled(false);
        setDieRolls({});
    }, [play.nodeId, play.candidateId]);

    const commit = useCallback(
        (next: HazardPuzzleSession) => {
            setDieRolls((rolls) => nextHazardPuzzleDieRolls(rolls, selectHazardPuzzleDiceChange(session, next).rerolled));
            actions.moveHazardPuzzleNode(() => next);
        },
        [actions, session],
    );
    const { gold, opened, refused, touch, dropDie } = useHandTouches(session, commit);
    const columns = useMemo(() => handColumns(layout, play.unlocks), [layout, play.unlocks]);
    const { walk, done, skip } = useRoadWalk(play.claim !== null ? session.result : null);
    useVerdictSound(done ? session.result?.cleared ?? null : null);

    if (!faced && stakes !== null) {
        return (
            <View style={styles.root}>
                {line ? <Text style={styles.line} testID="hazard-node-line">{line}</Text> : null}
                {play.unlocks.length > 0 ? (
                    <Text style={styles.line} testID="hazard-puzzle-unlocks">{selectHazardPuzzleUnlockLine(play.unlocks)}</Text>
                ) : null}
                <StakesCard stakes={stakes} onFace={() => setFaced(true)} />
            </View>
        );
    }

    const vm = selectHazardPuzzleViewModel(layout, session, 'playing', selectCurrentNodePlace({ world }), play.nodeId);
    const strip = selectHazardPuzzleStripVM(session, remaining);
    const outcome =
        done && play.claim !== null && session.result
            ? selectHazardPuzzleOutcomeVM(session.result, play.claim.outcome, play.timedOut, play.claim)
            : null;
    const inspect = (uid: string) => {
        const entry = [...session.board.hand, ...session.board.play].find((e) => e.uid === uid);
        if (entry) setDetailCard(hazardEntryCardVM(entry, session.board, { bin: false }));
    };

    return (
        <View style={styles.root} testID="hazard-puzzle-node">
            <HazardHand
                vm={selectHazardHandVM(session, columns, playing ? gold : null)}
                goal={session.goal}
                title={vm.title}
                place={hazardRoadPlace(play.nodeId)}
                clock={{ label: strip.clockLabel, urgent: strip.clockUrgent }}
                confirmLabel={vm.resolveLabel}
                open={playing}
                walk={walk}
                drag={drag}
                dieRolls={dieRolls}
                opened={opened}
                refused={refused}
                onTouch={touch}
                onHold={inspect}
                onDropDie={dropDie}
                onConfirm={() => actions.confirmHazardPuzzleNode()}
            />
            {walk && !done ? (
                <Pressable
                    onPress={skip}
                    accessibilityRole="button"
                    accessibilityLabel={HAZARD_ROAD_WALK_LABEL}
                    style={StyleSheet.absoluteFill}
                    testID="hazard-road-walk"
                />
            ) : null}
            {outcome ? <HazardPuzzleOutcomePanel vm={outcome} onDone={() => actions.leaveHazardPuzzleNode()} /> : null}
            {!rolled && playing && vm.routeKey !== null ? (
                <DiceRollOverlay
                    dice={vm.dice}
                    routeLabel={vm.routeLabel}
                    routeKey={vm.routeKey}
                    onDone={() => setRolled(true)}
                />
            ) : null}
            {playing && detailCard !== null ? <CardDetailOverlay card={detailCard} onClose={() => setDetailCard(null)} /> : null}
            {ghost}
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: HUE.inkBg },
    line: {
        color: HUE.white,
        fontSize: 14,
        lineHeight: 20,
        fontStyle: 'italic',
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 4,
    },
});
