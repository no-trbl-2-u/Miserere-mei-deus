/**
 * The dev-menu HAZARD PUZZLES flow: the list of demo puzzles and of labelled
 * candidates (grouped by intended band; a candidate skips the route pick and
 * starts on its nominated route), the live `RouteSelect` (before a demo's clock
 * starts), then the same puzzle board the map's hazard nodes play
 * (`HazardPuzzleBoard`). The puzzle session lives in local state and is never
 * saved; only the outcome reaches the store (`claimHazardPuzzle`).
 *
 * Every move is also timed into the dev-only move log (HP2c A4): the attempt
 * starts when the opening roll settles, which is when the clock starts and so
 * when the solve really begins, and ends on the CONFIRM or the expiry. The log
 * and its panel exist only in dev builds (`isDevToolsEnabled`); a production
 * build records nothing and renders no panel. Each attempt that ends is also
 * posted once to the solve-time API when the build carries its URL and token
 * (phase BE1c, `usePostEndedPuzzleAttempts`).
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
    hazardPaysXp,
    activeHazardPuzzleUnlocks,
    confirmHazardPuzzle,
    createHazardPuzzleSession,
    getHazardPuzzleCandidate,
    getHazardPuzzleLayout,
    HAZARD_PUZZLE_CANDIDATES,
    type HazardPuzzleCandidate,
    type HazardPuzzleLayout,
    type HazardPuzzleMove,
    type HazardPuzzleSession,
    type HazardPuzzleUnlock,
    type HazardRouteKey,
} from '@mechanics';

import { CardDetailOverlay } from '@/components/hazard/HazardOverlays';
import { RouteSelect } from '@/components/hazard/RouteSelect';
import { isDevToolsEnabled } from '@/lib/buildProfile';
import { useGameActions, useGameState } from '@/state/GameStoreProvider';
import type { HazardCardVM } from '@/state/presenters/hazard.engine';
import {
    endHazardPuzzleAttempt,
    logHazardPuzzleMove,
    nameHazardPuzzleSolver,
    startHazardPuzzleAttempt,
    type HazardPuzzleLogAttempt,
} from '@/state/presenters/hazard-puzzle-log.engine';
import {
    hazardPuzzleClockFor,
    selectHazardPuzzleCandidateGroupsVM,
    selectHazardPuzzleListVM,
    selectHazardPuzzleOutcomeVM,
    selectHazardPuzzleRouteSelectVM,
    selectHazardPuzzleStripVM,
    selectHazardPuzzleUnlockLine,
    type HazardPuzzleOutcomeVM,
} from '@/state/presenters/hazard-puzzle.engine';
import { HUE } from '@/theme/axm';

import { HazardPuzzleBoard } from './HazardPuzzleBoard';
import { HazardPuzzleList } from './HazardPuzzleList';
import { HazardPuzzleLogPanel } from './HazardPuzzleLogPanel';
import { HazardPuzzleStrip } from './HazardPuzzleStrip';
import { usePostEndedPuzzleAttempts } from './usePostEndedPuzzleAttempts';

export interface HazardPuzzleDemoProps {
    /**
     * Open this demo straight away (smoke shots, deep links). A candidate's
     * id starts that candidate on its nominated route.
     */
    initialId?: string;
    /** With a demo's `initialId`, start this route straight away. */
    initialRoute?: HazardRouteKey;
    /** With both, confirm at once to show the outcome panel. */
    autoConfirm?: boolean;
    /** Hold the clock (stable smoke shots of the board). */
    clockPaused?: boolean;
    /** The candidate set the list groups (tests pass their own). */
    candidates?: readonly HazardPuzzleCandidate[];
}

interface Play {
    layout: HazardPuzzleLayout;
    session: HazardPuzzleSession;
    unlocks: HazardPuzzleUnlock[];
    /** Changes on every start, so each start mounts a new board with a new clock. */
    startKey: number;
}

function findLayout(id: string | undefined): HazardPuzzleLayout | null {
    if (!id) return null;
    try {
        return getHazardPuzzleLayout(id);
    } catch {
        return null;
    }
}

function findCandidate(id: string | undefined, candidates: readonly HazardPuzzleCandidate[]): HazardPuzzleCandidate | null {
    if (!id) return null;
    try {
        return getHazardPuzzleCandidate(id, candidates);
    } catch {
        return null;
    }
}

export function HazardPuzzleDemo({
    initialId,
    initialRoute,
    autoConfirm,
    clockPaused,
    candidates = HAZARD_PUZZLE_CANDIDATES,
}: HazardPuzzleDemoProps) {
    const actions = useGameActions();
    const baseStats = useGameState((s) => s.player.baseStats);
    const paysXp = useGameState((s) => hazardPaysXp(s));
    const [picked, setPicked] = useState<HazardPuzzleLayout | null>(() => findLayout(initialId));
    const [play, setPlay] = useState<Play | null>(null);
    const [outcome, setOutcome] = useState<HazardPuzzleOutcomeVM | null>(null);
    const [detailCard, setDetailCard] = useState<HazardCardVM | null>(null);
    const startCount = useRef(0);
    // The dev-only move log (HP2c A4). The open attempt is the last entry;
    // nothing is recorded outside dev builds.
    const logging = isDevToolsEnabled();
    const [solver, setSolver] = useState('');
    const [attempts, setAttempts] = useState<HazardPuzzleLogAttempt[]>([]);
    // A candidate posts its intended band; a demo layout posts null.
    const intendedBandFor = useCallback(
        (layoutId: string) => findCandidate(layoutId, candidates)?.intendedBand ?? null,
        [candidates],
    );
    usePostEndedPuzzleAttempts(attempts, intendedBandFor);

    const logMoves = useCallback(
        (moves: readonly HazardPuzzleMove[]) => {
            if (!logging || moves.length === 0) return;
            const at = Date.now();
            setAttempts((list) => {
                const open = list[list.length - 1];
                if (!open) return list;
                const logged = moves.reduce(
                    (attempt, m) => logHazardPuzzleMove(attempt, { kind: m.type, uid: m.uid, dieId: m.type === 'power' ? m.dieId : undefined }, at),
                    open,
                );
                return [...list.slice(0, -1), logged];
            });
        },
        [logging],
    );

    const start = useCallback(
        (layout: HazardPuzzleLayout, route: HazardRouteKey) => {
            const unlocks = activeHazardPuzzleUnlocks(layout, baseStats);
            startCount.current += 1;
            const startKey = startCount.current;
            setPlay({
                layout,
                unlocks,
                session: createHazardPuzzleSession(layout, route, unlocks),
                startKey,
            });
            setOutcome(null);
        },
        [baseStats],
    );

    const finish = useCallback(
        (timedOut: boolean) => {
            if (!play || play.session.phase !== 'playing') return;
            const resolved = confirmHazardPuzzle(play.session);
            const result = resolved.result;
            if (!result) return;
            const claim = actions.claimHazardPuzzle(play.layout, resolved.route, result.p);
            setPlay({ ...play, session: resolved });
            setOutcome(selectHazardPuzzleOutcomeVM(result, claim.outcome, timedOut, claim));
            if (logging) {
                const at = Date.now();
                setAttempts((list) =>
                    list.length === 0
                        ? list
                        : [
                              ...list.slice(0, -1),
                              endHazardPuzzleAttempt(
                                  list[list.length - 1],
                                  {
                                      kind: timedOut ? 'expiry' : 'confirm',
                                      cleared: result.cleared,
                                      // Floored like the outcome panel's line: a short resolve never reads 100.
                                      reachedPercent: Math.floor(result.p * 100),
                                  },
                                  at,
                              ),
                          ],
                );
            }
        },
        [actions, play, logging],
    );

    useEffect(() => {
        if (picked && initialRoute && !play && !outcome) start(picked, initialRoute);
        // Deep-link start only: runs once the picked layout is set.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [picked]);

    useEffect(() => {
        const candidate = findCandidate(initialId, candidates);
        if (candidate) start(candidate, candidate.route);
        // Deep-link start of a candidate on its nominated route, once on mount.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (autoConfirm && play && play.session.phase === 'playing' && !outcome) finish(false);
    }, [autoConfirm, play, outcome, finish]);

    const list = useMemo(() => selectHazardPuzzleListVM(), []);
    const candidateGroups = useMemo(() => selectHazardPuzzleCandidateGroupsVM(candidates), [candidates]);
    const pickCandidate = (id: string) => {
        const candidate = findCandidate(id, candidates);
        if (candidate) start(candidate, candidate.route);
    };

    if (play) {
        return (
            <HazardPuzzleBoard
                key={play.startKey}
                layout={play.layout}
                session={play.session}
                unlocks={play.unlocks}
                nodeId={null}
                place={null}
                outcome={outcome}
                clockPaused={clockPaused}
                onRolled={() => {
                    if (!logging) return;
                    // The clock starts here, so the solve starts here.
                    const at = Date.now();
                    setAttempts((list) => [
                        ...list,
                        startHazardPuzzleAttempt({
                            layoutId: play.layout.id,
                            route: play.session.route,
                            solver,
                            clockSeconds: hazardPuzzleClockFor(play.layout, play.session.route),
                            at,
                        }),
                    ]);
                }}
                onMove={(next, moves) => {
                    setPlay({ ...play, session: next });
                    logMoves(moves);
                }}
                onConfirm={finish}
                onDone={() => {
                    setPlay(null);
                    setOutcome(null);
                    setPicked(null);
                }}
                testID="hazard-puzzle-board"
            />
        );
    }

    if (picked) {
        const unlocks = activeHazardPuzzleUnlocks(picked, baseStats);
        return (
            <View style={styles.root} testID="hazard-puzzle-routes">
                <HazardPuzzleStrip
                    reserveLabel={selectHazardPuzzleStripVM(createHazardPuzzleSession(picked, 'safe', unlocks), 0).reserveLabel}
                    unlockLine={selectHazardPuzzleUnlockLine(unlocks)}
                    onBack={() => setPicked(null)}
                />
                <View style={styles.surface}>
                    <RouteSelect
                        vm={selectHazardPuzzleRouteSelectVM(picked, unlocks, paysXp)}
                        onPick={(route) => start(picked, route)}
                        onInspect={setDetailCard}
                    />
                </View>
                {detailCard !== null ? <CardDetailOverlay card={detailCard} onClose={() => setDetailCard(null)} /> : null}
            </View>
        );
    }

    const listView = (
        <HazardPuzzleList
            items={list}
            onPick={(id) => setPicked(findLayout(id))}
            candidateGroups={candidateGroups}
            onPickCandidate={pickCandidate}
        />
    );
    if (!logging) return listView;
    return (
        <View style={styles.root}>
            {listView}
            <HazardPuzzleLogPanel
                attempts={attempts}
                solver={solver}
                onSolverChange={(next) => {
                    setSolver(next);
                    // A name typed after a solve still labels what is already logged.
                    setAttempts((list2) => nameHazardPuzzleSolver(list2, next));
                }}
                onClear={() => setAttempts([])}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: HUE.inkBg },
    // The route select is absolute-fill, so it needs this box.
    surface: { flex: 1 },
});
