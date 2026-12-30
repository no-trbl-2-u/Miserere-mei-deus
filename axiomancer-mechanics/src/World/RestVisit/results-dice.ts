/**
 * The results that touch a die or wait for the next fight: `curse-die`,
 * `hone-die` and `next-fight`. A die changes through the die-gear reducer, so a
 * cursed face is an ordinary miss face and the Anvil's HONE mends it.
 */

import {
    curseDieGear, DIE_GEAR_COLORS, honeDieGear, type DieGearColor,
} from '../../Character/dieGear.reducer';
import type { Character } from '../../Character/types';
import type { VisitResultHandler, VisitResultStep } from './restvisit.results';
import type { VisitHost } from './restvisit.types';

function dieStep<S extends VisitHost>(
    state: S,
    player: Character,
    kind: 'curse-die' | 'hone-die',
    die: DieGearColor,
): VisitResultStep<S> {
    return {
        status: 'done',
        state: { ...state, player },
        chips: [{ kind, gained: kind === 'hone-die', die, amount: 1 }],
    };
}

/** One mana face of the named die becomes a miss; a die with none cannot. */
export const curseDieResult: VisitResultHandler<'curse-die'> = (state, result) => {
    const cursed = curseDieGear(state.player, result.die);
    return cursed.ok ? dieStep(state, cursed.character, 'curse-die', result.die) : { status: 'cannot' };
};

/** One miss face becomes a mana face, on the named die or one the player picks. */
export const honeDieResult: VisitResultHandler<'hone-die'> = (state, result, { pick }) => {
    const dice = (result.die ? [result.die] : DIE_GEAR_COLORS)
        .filter(color => honeDieGear(state.player, color).ok);
    if (dice.length === 0) return { status: 'cannot' };
    if (!result.die && pick?.skip) return { status: 'done', state, chips: [] };
    const die = result.die ?? dice.find(color => color === pick?.die);
    if (die === undefined) return { status: 'ask', ask: { kind: 'hone-die', dice } };
    return dieStep(state, honeDieGear(state.player, die).character, 'hone-die', die);
};

/** Waits on the character until the next fight opens. */
export const nextFightResult: VisitResultHandler<'next-fight'> = (state, result) => {
    const { effect, amount, turns } = result;
    const waiting = { effect, amount, ...(turns !== undefined ? { turns } : {}) };
    return {
        status: 'done',
        state: { ...state, player: { ...state.player, nextFight: [...(state.player.nextFight ?? []), waiting] } },
        chips: [{ kind: 'next-fight', gained: effect === 'thorns', effect, amount }],
    };
};
