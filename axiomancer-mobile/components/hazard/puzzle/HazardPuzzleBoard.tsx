/**
 * The one hazard puzzle board, played by the seven map nodes
 * (`HazardPuzzleNodeBoard`) and the dev menu (`HazardPuzzleDemo`): the opening
 * dice roll, the two-column hand and its touches, the clock, the walk after
 * CONFIRM, and the outcome panel with its sound.
 *
 * Whoever mounts it owns the session. Inputs: the puzzle as it stands, and
 * `outcome` once the round is resolved and claimed. Outputs: each touch that
 * changed the session, CONFIRM or the clock running out, and the panel's
 * button. Mount it with a `key` per start, so a new puzzle gets a new clock.
 */

import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { HazardPuzzleLayout, HazardPuzzleMove, HazardPuzzleSession, HazardPuzzleUnlock } from '@mechanics';

import { CardDetailOverlay, DiceRollOverlay } from '@/components/hazard/HazardOverlays';
import { HazardHand } from '@/components/hazard/hand/HazardHand';
import { useHandTouches } from '@/components/hazard/hand/useHandTouches';
import { hazardRoadPlace } from '@/components/hazard/road/road.places';
import { useRoadWalk } from '@/components/hazard/road/useRoadWalk';
import { useHazardDrag } from '@/components/hazard/useHazardDrag';
import { useVerdictSound } from '@/components/hazard/useVerdictSound';
import { handColumns, selectHazardHandVM } from '@/state/presenters/hazard-hand.engine';
import { hazardEntryCardVM, type HazardCardVM, type HazardDieRoll } from '@/state/presenters/hazard.engine';
import { HAZARD_ROAD_WALK_LABEL } from '@/state/presenters/hazard-puzzle.copy';
import {
    hazardPuzzleClockFor,
    nextHazardPuzzleDieRolls,
    selectHazardPuzzleDiceChange,
    selectHazardPuzzleStripVM,
    selectHazardPuzzleViewModel,
    type HazardPuzzleOutcomeVM,
} from '@/state/presenters/hazard-puzzle.engine';
import { HUE } from '@/theme/axm';

import { HazardPuzzleOutcomePanel } from './HazardPuzzleOutcomePanel';
import { useHazardPuzzleClock } from './useHazardPuzzleClock';

export interface HazardPuzzleBoardProps {
    layout: HazardPuzzleLayout;
    session: HazardPuzzleSession;
    unlocks: readonly HazardPuzzleUnlock[];
    /** The map node it is played on, which names its painting; null off the map. */
    nodeId: string | null;
    /** The place's name; null heads the board with the puzzle's own title. */
    place: string | null;
    /** The result, once the round is resolved and claimed. */
    outcome: HazardPuzzleOutcomeVM | null;
    /** Hold the clock (stable smoke shots and screen tests). */
    clockPaused?: boolean;
    /** The opening roll has settled, so the clock starts. */
    onRolled?: () => void;
    onMove: (next: HazardPuzzleSession, moves: readonly HazardPuzzleMove[]) => void;
    /** CONFIRM, or the clock running out. */
    onConfirm: (timedOut: boolean) => void;
    onDone: () => void;
    testID?: string;
}

export function HazardPuzzleBoard(props: HazardPuzzleBoardProps) {
    const { layout, session, unlocks, nodeId, place, outcome, clockPaused, onRolled, onMove, onConfirm, onDone, testID } = props;
    const [rolled, setRolled] = useState(false);
    const [dieRolls, setDieRolls] = useState<Readonly<Record<string, HazardDieRoll>>>({});
    const [detailCard, setDetailCard] = useState<HazardCardVM | null>(null);
    const { drag, ghost } = useHazardDrag();

    const playing = session.phase === 'playing';
    const seconds = hazardPuzzleClockFor(layout, session.route);
    const remaining = useHazardPuzzleClock(seconds, rolled && playing && !clockPaused, () => onConfirm(true));

    const commit = useCallback(
        (next: HazardPuzzleSession, moves: readonly HazardPuzzleMove[]) => {
            setDieRolls((rolls) => nextHazardPuzzleDieRolls(rolls, selectHazardPuzzleDiceChange(session, next).rerolled));
            onMove(next, moves);
        },
        [onMove, session],
    );
    const { gold, opened, refused, touch, dropDie } = useHandTouches(session, commit);
    const columns = useMemo(() => handColumns(layout, unlocks), [layout, unlocks]);
    const { walk, done, skip } = useRoadWalk(outcome !== null ? session.result : null);
    useVerdictSound(done ? session.result?.cleared ?? null : null);

    const vm = selectHazardPuzzleViewModel(layout, session, 'playing', place, nodeId);
    const strip = selectHazardPuzzleStripVM(session, remaining);
    // Both keep their identity between touches, so the clock's tick redraws no card.
    const hand = useMemo(() => selectHazardHandVM(session, columns, playing ? gold : null), [session, columns, playing, gold]);
    const inspect = useCallback(
        (uid: string) => {
            const entry = [...session.board.hand, ...session.board.play].find((e) => e.uid === uid);
            if (entry) setDetailCard(hazardEntryCardVM(entry, session.board, { bin: false }));
        },
        [session.board],
    );

    return (
        <View style={styles.root} testID={testID}>
            <HazardHand
                vm={hand}
                goal={session.goal}
                title={vm.title}
                place={hazardRoadPlace(nodeId)}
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
                onConfirm={() => onConfirm(false)}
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
            {done && outcome ? <HazardPuzzleOutcomePanel vm={outcome} onDone={onDone} /> : null}
            {!rolled && playing && vm.routeKey !== null ? (
                <DiceRollOverlay
                    dice={vm.dice}
                    routeLabel={vm.routeLabel}
                    routeKey={vm.routeKey}
                    onDone={() => {
                        setRolled(true);
                        onRolled?.();
                    }}
                />
            ) : null}
            {playing && detailCard !== null ? <CardDetailOverlay card={detailCard} onClose={() => setDetailCard(null)} /> : null}
            {ghost}
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: HUE.inkBg },
});
