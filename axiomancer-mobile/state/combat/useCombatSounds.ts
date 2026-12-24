/**
 * Which sound effects a fight step asks for. A step is the change between two
 * engine states the screen has rendered; the events the step appended to the
 * fight's log say what happened. Presentation only.
 *
 * Each effect is asked for at most once per step, so a multi-hit card sounds
 * one hit. The state the screen mounts with is the starting point, so a fight
 * that is restored or re-rendered replays nothing.
 */

import { useEffect, useRef } from 'react';
import type { CombatEncounterState, CombatEvent } from '@mechanics';

import { playEffect } from '@/lib/platform/audio';
import type { EffectId } from '@/state/presenters/sound.engine';

/** An event that took VITAE off either side. */
function takesVitae(e: CombatEvent): boolean {
    switch (e.kind) {
        case 'damage-dealt':
        case 'dot-tick':
        case 'spike-struck':
        case 'radiance-struck':
        case 'mercy-burst':
        case 'vitae-sacrificed':
            return e.amount > 0;
        default:
            return false;
    }
}

/** The effects the step from `prev` to `next` asks for, each listed once. */
export function combatStepSounds(prev: CombatEncounterState, next: CombatEncounterState): EffectId[] {
    const events = next.log.slice(prev.log.length);
    const sounds: EffectId[] = [];
    if (events.some((e) => e.kind === 'card-played')) sounds.push('card');
    if (events.some((e) => e.kind === 'die-spent')) sounds.push('die');
    // The VITAE totals catch a loss that wrote no event of its own.
    if (events.some(takesVitae) || next.player.health < prev.player.health || next.enemy.health < prev.enemy.health) {
        sounds.push('hit');
    }
    // A full block writes no event: the foe's move leaves a verdict behind. A
    // held clause's hits have only the BARRIER's event to go by.
    const moveBlocked = events.some((e) => e.kind === 'phase-resolved') && next.lastThreatFullyBlocked === true;
    const barrierHeld = events.some((e) => e.kind === 'barrier-absorbed')
        && !events.some((e) => e.kind === 'damage-dealt' && e.target === 'self');
    if (moveBlocked || barrierHeld) sounds.push('block');
    if (next.finalOutcome !== prev.finalOutcome) {
        if (next.finalOutcome === 'defeat') sounds.push('fall');
        if (next.finalOutcome === 'victory') sounds.push('win');
    }
    return sounds;
}

/** Plays a fight's effects as its state moves, and `reward` when the reward screen opens. */
export function useCombatSounds(state: CombatEncounterState, rewardOpen: boolean): void {
    const seen = useRef(state);
    const rewardSeen = useRef(rewardOpen);

    useEffect(() => {
        const prev = seen.current;
        if (prev === state) return;
        seen.current = state;
        for (const id of combatStepSounds(prev, state)) playEffect(id);
    }, [state]);

    useEffect(() => {
        const was = rewardSeen.current;
        rewardSeen.current = rewardOpen;
        if (rewardOpen && !was) playEffect('reward');
    }, [rewardOpen]);
}
