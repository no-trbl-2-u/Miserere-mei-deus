/**
 * Hazard minigame screen — full-screen tactical surface.
 *
 * Phase orchestration only: the engine (axiomancer-mechanics
 * World/Hazard) owns rules,
 * the presenter owns mapping, this screen renders the VM, hosts the
 * shared screen-level drag ghost (`useHazardDrag`), and dispatches store
 * actions.
 */

import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { leaveScreen } from '@/lib/leave-screen';
import { useRouter } from '@/lib/platform/router';

import { HazardBoard } from '@/components/hazard/HazardBoard';
import { useHazardSlate } from '@/components/hazard/slate';
import {
    CardDetailOverlay,
    DiceRollOverlay,
    OutcomeOverlay,
    ResolveFlashOverlay,
} from '@/components/hazard/HazardOverlays';
import { RewardsOverlay } from '@/components/hazard/RewardsOverlay';
import { RouteSelect } from '@/components/hazard/RouteSelect';
import { StakesCard } from '@/components/hazard/StakesCard';
import { useHazardDrag } from '@/components/hazard/useHazardDrag';
import { HazardPuzzleNodeBoard } from '@/components/hazard/puzzle/HazardPuzzleNodeBoard';
import { isDevToolsEnabled } from '@/lib/buildProfile';
import { isDeathReturnArmed } from '@/state/death-return';
import { armGameOver } from '@/state/game-over';
import { runEndRoute } from '@/state/run-end';
import { useActiveSlot } from '@/state/SaveSlotsProvider';
import { useGameActions, useGameState, useGameStore } from '@/state/GameStoreProvider';
import { selectHazardStakes } from '@/state/presenters/hazard-stakes.engine';
import { selectHazardViewModel, type HazardCardVM } from '@/state/presenters/hazard.engine';
import { BootsAskPanel } from '@/components/exploration/BootsAskPanel';
import { bootsAsk } from '@/state/presenters/boots.engine';
import { BOOTS_ASK_KEEP_COST } from '@/state/presenters/boots.copy';
import { HUE, TYPE_ROLES } from '@/theme/axm';

declare global {
    // eslint-disable-next-line no-var
    var __AXM_HAZARD_CLOCK_PAUSED__: boolean | undefined;
}

export default function HazardScreen() {
    const hazard = useGameState((s) => s.hazard);
    const world = useGameState((s) => s.world);
    const boots = useGameState((s) => s.boots);
    const vm = useMemo(() => selectHazardViewModel({ hazard, world, boots }), [hazard, world, boots]);
    const stakes = useMemo(() => selectHazardStakes({ hazard, world }), [hazard, world]);
    // The stakes card shows once per hazard, before the route select.
    const [faced, setFaced] = useState(false);
    const actions = useGameActions();
    const store = useGameStore();
    const answerBoots = (spare: boolean) => {
        const open = store.getState().hazard;
        store.setState({ hazard: { ...open, bootsSpare: spare } } as never);
    };
    const slot = useActiveSlot();
    const router = useRouter();

    const [detailCard, setDetailCard] = useState<HazardCardVM | null>(null);
    const sl = useHazardSlate();
    const ground = sl.on ? { backgroundColor: sl.floor } : null;

    // Screen-level drag controller and ghost (shared with the puzzle board).
    const { drag, ghost } = useHazardDrag();

    // A puzzle hazard node (HP6c) plays its one-round board instead. A dev
    // build may hold its clock (`__AXM_HAZARD_CLOCK_PAUSED__`) for stable shots.
    const puzzle = hazard?.puzzle ?? null;
    const clockPaused = isDevToolsEnabled() && globalThis.__AXM_HAZARD_CLOCK_PAUSED__ === true;
    const open = vm.active || puzzle !== null;

    // Leave the screen when the session clears (rewards claimed /
    // abandoned elsewhere, or the puzzle's outcome closed).
    useEffect(() => {
        if (open) return;
        setFaced(false);
        // A revive (armed in the claim, by the rewards ledger or the dev SKIP
        // EVENT alike) hands off to the return moment, which owns the way
        // back to the map: do not pop it as well.
        if (isDeathReturnArmed()) router.replace('/death-return');
        else if (store.getState().runOver === true) {
            armGameOver();
            router.replace(runEndRoute(slot) as never);
        }
        else leaveScreen(router);
    }, [open, router, store, slot]);

    // The line gives up its room once a card is staged: the stakes card has
    // already shown it, and a long one pushed PLAY off a short screen.
    const line = vm.play.length === 0 ? (hazard?.line ?? null) : null;
    const lineView = line ? (
        <Text style={[styles.line, sl.on && { color: sl.ground.words }]} testID="hazard-node-line">{line}</Text>
    ) : null;

    if (puzzle !== null) {
        return (
            <View style={[styles.root, ground]}>
                <HazardPuzzleNodeBoard play={puzzle} clockPaused={clockPaused} />
            </View>
        );
    }

    if (!vm.active) return <View style={[styles.root, ground]} testID="hazard-empty" />;

    return (
        <View style={[styles.root, ground]}>
            {vm.phase !== 'route-select' && lineView}
            {vm.phase !== 'route-select' && (
                <HazardBoard
                    vm={vm}
                    drag={drag}
                    onStage={(uid) => actions.stageHazardCard(uid)}
                    onUnstage={(uid) => actions.unstageHazardCard(uid)}
                    onPower={(uid, dieId) => actions.powerHazardCard(uid, dieId)}
                    onApply={(uid) => actions.applyHazardCard(uid)}
                    onDiscard={(uid) => actions.discardHazardCard(uid)}
                    onResolve={() => actions.resolveHazardRound()}
                    onInspect={setDetailCard}
                />
            )}

            {vm.phase === 'route-select' && stakes !== null && !faced && (
                <StakesCard stakes={stakes} onFace={() => setFaced(true)} />
            )}

            {vm.phase === 'route-select' && (faced || stakes === null) && (
                <RouteSelect
                    vm={vm}
                    onPick={(route) => actions.selectHazardRoute(route)}
                    onInspect={setDetailCard}
                />
            )}

            {vm.phase === 'rolling' && vm.routeKey !== null && (
                <DiceRollOverlay
                    dice={vm.dice}
                    routeLabel={vm.routeLabel}
                    routeKey={vm.routeKey}
                    onDone={() => actions.finishHazardRolling()}
                />
            )}

            {vm.resolveFlash !== null && (
                <ResolveFlashOverlay
                    flash={vm.resolveFlash}
                    onDone={() => actions.continueHazardAfterResolve()}
                />
            )}

            {vm.phase === 'outcome' && vm.outcome !== null && (
                <OutcomeOverlay outcome={vm.outcome} onContinue={() => actions.acknowledgeHazardOutcome()} />
            )}

            {vm.phase === 'rewards' && vm.rewards !== null && (
                <RewardsOverlay
                    rewards={vm.rewards}
                    onConfirm={(cardId) => {
                        actions.claimHazardRewards(cardId);
                    }}
                />
            )}

            {vm.phase === 'rewards' && vm.rewards?.asksBoots === true && (
                <View style={styles.bootsAsk}>
                    <BootsAskPanel
                        ask={bootsAsk('pass')}
                        backLabel={BOOTS_ASK_KEEP_COST}
                        onUse={() => answerBoots(true)}
                        onBack={() => answerBoots(false)}
                    />
                </View>
            )}

            {detailCard !== null && (
                <CardDetailOverlay card={detailCard} onClose={() => setDetailCard(null)} />
            )}

            {ghost}
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: HUE.inkBg },
    // Over the rewards ledger until the boots are answered.
    bootsAsk: { ...StyleSheet.absoluteFillObject, zIndex: 80, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.85)' },
    line: {
        color: HUE.white,
        fontFamily: TYPE_ROLES.narration.fontFamily,
        fontSize: 17,
        lineHeight: 22,
        fontStyle: 'italic',
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 4,
    },
});
