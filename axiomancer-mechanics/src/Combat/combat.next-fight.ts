/**
 * Effects that wait for the next fight. They sit on `Character.nextFight`; the
 * fight's start lays them on the encounter, each then running by its own rules,
 * and `END_COMBAT` empties the field once a fight is won or lost, so the fight
 * after has none.
 *
 * VULNERABLE lasts its `turns` foe attacks, BRITTLE drops by 1 a foe turn and
 * THORNS by 1 a strike it answers.
 */

import { lookupEffect } from '../Effects/effects.library';
import { applyEffect } from '../Effects';
import { initProgramLedger } from './combat.card-program';
import { wordsOf } from './combat.enemy-words';
import { addThorns, initSpikeState } from './combat.spikes';
import type { Character } from '../Character/types';
import type { VisitNextFightEffect } from '../World/RestVisit/restvisit.types';
import type { CombatEncounterState } from './combat.encounter.types';

/** `amount` is stacks, or the percent for `vulnerable`; `turns` where it lasts. */
export interface NextFightEffect {
    effect: VisitNextFightEffect;
    amount: number;
    turns?: number;
}

/** The character with nothing left waiting: the same one when nothing was. */
export function emptyNextFight(character: Character): Character {
    if (character.nextFight === undefined) return character;
    const { nextFight: _taken, ...rest } = character;
    return rest;
}

function lay(state: CombatEncounterState, { effect, amount, turns }: NextFightEffect): CombatEncounterState {
    switch (effect) {
        case 'vulnerable': {
            const def = lookupEffect('debuff_vulnerable');
            if (!def) return state;
            const applied = applyEffect(state.player.effects, def, state.round, {
                intensityDelta: amount, durationMode: 'additive', durationDelta: turns ?? 1,
            });
            return { ...state, player: { ...state.player, effects: applied.activeEffects } };
        }
        case 'brittle': {
            const words = wordsOf(state);
            return { ...state, enemyWords: { ...words, brittle: words.brittle + amount } };
        }
        case 'thorns': {
            const program = state.program ?? initProgramLedger();
            return { ...state, program: { ...program, spikes: addThorns(program.spikes ?? initSpikeState(), amount) } };
        }
    }
}

/** A just-built encounter with what waited for it laid on, and taken off its player. */
export function openNextFightEffects(state: CombatEncounterState): CombatEncounterState {
    const waiting = state.player.nextFight;
    if (waiting === undefined) return state;
    return waiting.reduce(lay, { ...state, player: emptyNextFight(state.player) });
}
