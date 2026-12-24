/**
 * The dev-menu HAZARD PUZZLES flow on the live hazard surface: the list of
 * demo puzzles and of labelled candidates (grouped by intended band; a
 * candidate skips the route pick and starts on its nominated route), the
 * live `RouteSelect` (before a demo's clock starts), the live
 * `HazardBoard` under the clock with the shared drag controller, and the
 * outcome. The puzzle session lives in local state and is never saved; the
 * engine runs every move, the presenter shapes every view (the board is the
 * live `HazardViewModel`), and only the outcome reaches the store
 * (`claimHazardPuzzle`).
 *
 * The board opens like a live hazard: picking a route plays the live
 * `DiceRollOverlay`, landing on the layout's own dice faces (after unlocks),
 * and the clock starts only when the roll settles. A DRAW's cards join the
 * hand with the live board's hand-entry animation, in reserve order. A
 * reroll replays the cast tumble in the tray on each die it turns, landing
 * on the layout's next `rerollFaces`; a gained die arrives in the tray as a
 * live salvage die does (conjured, fading in). All of it is presentation
 * only: every face and card is the layout's, nothing is rolled or shuffled.
 *
 * Board moves, all through the live board's own gestures (a puzzle has no
 * bin, so the board gets no discard handler and draws none):
 *  - drag a hand card into the play area → stage;
 *  - tap a staged card, or drag it out → unstage;
 *  - drag a die onto a staged card of its colour (or gold) → power;
 *  - a staged card's APPLY → apply (a DRAW card draws from the reserve);
 *  - CONFIRM (or the clock running out) → resolve;
 *  - tap a hand card → read it.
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
    activeHazardPuzzleUnlocks,
    applyHazardPuzzleCard,
    confirmHazardPuzzle,
    createHazardPuzzleSession,
    getHazardPuzzleCandidate,
    getHazardPuzzleLayout,
    HAZARD_PUZZLE_CANDIDATES,
    powerHazardPuzzleCard,
    stageHazardPuzzleCard,
    unstageHazardPuzzleCard,
    type HazardPuzzleCandidate,
    type HazardPuzzleLayout,
    type HazardPuzzleSession,
    type HazardPuzzleUnlock,
    type HazardRouteKey,
} from '@mechanics';

import { HazardBoard } from '@/components/hazard/HazardBoard';
import { CardDetailOverlay, DiceRollOverlay } from '@/components/hazard/HazardOverlays';
import { RouteSelect } from '@/components/hazard/RouteSelect';
import { useHazardDrag } from '@/components/hazard/useHazardDrag';
import { isDevToolsEnabled } from '@/lib/buildProfile';
import { useGameActions, useGameState } from '@/state/GameStoreProvider';
import type { HazardCardVM, HazardDieRoll } from '@/state/presenters/hazard.engine';
import { HAZARD_PUZZLE_RESOLVE_HINT } from '@/state/presenters/hazard-puzzle.copy';
import {
    endHazardPuzzleAttempt,
    logHazardPuzzleMove,
    nameHazardPuzzleSolver,
    startHazardPuzzleAttempt,
    type HazardPuzzleLogAttempt,
    type HazardPuzzleLogMoveKind,
} from '@/state/presenters/hazard-puzzle-log.engine';
import {
    hazardPuzzleClockFor,
    nextHazardPuzzleDieRolls,
    selectHazardPuzzleCandidateGroupsVM,
    selectHazardPuzzleDiceChange,
    selectHazardPuzzleListVM,
    selectHazardPuzzleOutcomeVM,
    selectHazardPuzzleRouteSelectVM,
    selectHazardPuzzleStripVM,
    selectHazardPuzzleUnlockLine,
    selectHazardPuzzleViewModel,
    type HazardPuzzleOutcomeVM,
} from '@/state/presenters/hazard-puzzle.engine';
import { HUE } from '@/theme/axm';

import { HazardPuzzleList } from './HazardPuzzleList';
import { HazardPuzzleLogPanel } from './HazardPuzzleLogPanel';
import { HazardPuzzleOutcomePanel } from './HazardPuzzleOutcomePanel';
import { HazardPuzzleStrip, stripProps } from './HazardPuzzleStrip';
import { useHazardPuzzleClock } from './useHazardPuzzleClock';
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
    /** Changes on every start, so the clock refills. */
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
    const [picked, setPicked] = useState<HazardPuzzleLayout | null>(() => findLayout(initialId));
    const [play, setPlay] = useState<Play | null>(null);
    const [outcome, setOutcome] = useState<HazardPuzzleOutcomeVM | null>(null);
    const [detailCard, setDetailCard] = useState<HazardCardVM | null>(null);
    // The start key whose opening roll has settled; until it matches the
    // board's key, the roll overlay plays and the clock holds.
    const [rolledFor, setRolledFor] = useState<number | null>(null);
    // Dice a reroll turned this board, so the tray replays their tumble.
    const [dieRolls, setDieRolls] = useState<Readonly<Record<string, HazardDieRoll>>>({});
    const { drag, ghost } = useHazardDrag();
    // Never reused for the life of the screen: the clock remembers which key
    // it already expired for, so a key restarting at 1 after DONE would leave
    // the next board's clock stuck at 0:00 without confirming.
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

    const logMove = useCallback(
        (kind: HazardPuzzleLogMoveKind, uid: string, dieId?: string) => {
            if (!logging) return;
            const at = Date.now();
            setAttempts((list) =>
                list.length === 0
                    ? list
                    : [...list.slice(0, -1), logHazardPuzzleMove(list[list.length - 1], { kind, uid, dieId }, at)],
            );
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
            setDieRolls({});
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

    const seconds = play ? hazardPuzzleClockFor(play.layout, play.session.route) : 0;
    const rolling = play !== null && play.session.phase === 'playing' && rolledFor !== play.startKey;
    const running = play !== null && play.session.phase === 'playing' && !rolling && !clockPaused;
    const remaining = useHazardPuzzleClock(seconds, running, play?.startKey ?? 0, () => finish(true));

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

    const move = (
        fn: (s: HazardPuzzleSession) => HazardPuzzleSession,
        logged: { kind: HazardPuzzleLogMoveKind; uid: string; dieId?: string },
    ) => {
        if (!play) return;
        const next = fn(play.session);
        setPlay({ ...play, session: next });
        setDieRolls((rolls) => nextHazardPuzzleDieRolls(rolls, selectHazardPuzzleDiceChange(play.session, next).rerolled));
        logMove(logged.kind, logged.uid, logged.dieId);
    };

    const list = useMemo(() => selectHazardPuzzleListVM(), []);
    const candidateGroups = useMemo(() => selectHazardPuzzleCandidateGroupsVM(candidates), [candidates]);
    const pickCandidate = (id: string) => {
        const candidate = findCandidate(id, candidates);
        if (candidate) start(candidate, candidate.route);
    };

    const detail =
        detailCard !== null ? <CardDetailOverlay card={detailCard} onClose={() => setDetailCard(null)} /> : null;

    if (play) {
        const vm = selectHazardPuzzleViewModel(play.layout, play.session);
        return (
            <View style={styles.root} testID="hazard-puzzle-board">
                <HazardPuzzleStrip
                    {...stripProps(selectHazardPuzzleStripVM(play.session, remaining))}
                    unlockLine={selectHazardPuzzleUnlockLine(play.unlocks)}
                />
                <View style={styles.surface}>
                    <HazardBoard
                        vm={vm}
                        drag={drag}
                        onStage={(uid) => move((s) => stageHazardPuzzleCard(s, uid), { kind: 'stage', uid })}
                        onUnstage={(uid) => move((s) => unstageHazardPuzzleCard(s, uid), { kind: 'unstage', uid })}
                        onPower={(uid, dieId) => move((s) => powerHazardPuzzleCard(s, uid, dieId), { kind: 'power', uid, dieId })}
                        onApply={(uid) => move((s) => applyHazardPuzzleCard(s, uid), { kind: 'apply', uid })}
                        onResolve={() => finish(false)}
                        onInspect={setDetailCard}
                        resolveLabel={vm.resolveLabel}
                        resolveHint={HAZARD_PUZZLE_RESOLVE_HINT}
                        dieRolls={dieRolls}
                        solved={outcome?.cleared ?? null}
                    />
                    {outcome ? (
                        <HazardPuzzleOutcomePanel
                            vm={outcome}
                            onDone={() => {
                                setPlay(null);
                                setOutcome(null);
                                setPicked(null);
                            }}
                        />
                    ) : null}
                </View>
                {rolling && vm.routeKey !== null ? (
                    <DiceRollOverlay
                        key={play.startKey}
                        dice={vm.dice}
                        routeLabel={vm.routeLabel}
                        routeKey={vm.routeKey}
                        onDone={() => {
                            setRolledFor(play.startKey);
                            // The clock starts here, so the solve starts here.
                            if (logging) {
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
                            }
                        }}
                    />
                ) : null}
                {detail}
                {ghost}
            </View>
        );
    }

    if (picked) {
        const unlocks = activeHazardPuzzleUnlocks(picked, baseStats);
        return (
            <View style={styles.root} testID="hazard-puzzle-routes">
                <HazardPuzzleStrip
                    clockLabel={null}
                    clockUrgent={false}
                    reserveLabel={selectHazardPuzzleStripVM(createHazardPuzzleSession(picked, 'safe', unlocks), 0).reserveLabel}
                    unlockLine={selectHazardPuzzleUnlockLine(unlocks)}
                    onBack={() => setPicked(null)}
                />
                <View style={styles.surface}>
                    <RouteSelect
                        vm={selectHazardPuzzleRouteSelectVM(picked, unlocks)}
                        onPick={(route) => start(picked, route)}
                        onInspect={setDetailCard}
                    />
                </View>
                {detail}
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
    // The live board and route select fill this box (the route select is absolute-fill).
    surface: { flex: 1 },
});
