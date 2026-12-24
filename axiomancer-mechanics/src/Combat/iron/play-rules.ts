/**
 * Rule seams of the plays. Each function is called whatever is worn and holds
 * the plain rule; a worn rule piece (`wornIron`) changes what it returns.
 *
 * `second-die` (the Cradle Hammer): once a turn a second die makes a PAID
 * attack's DEAL land again, up to `HAMMER_SECOND_DEAL_CAP`; the line itself
 * runs once. `free-twice` (the Dark-Rule Habit): the first FREE line of an
 * Attack or Skill each turn lands twice, and a rolled gold die showing a mana
 * face is dead (`CombatManaDie.deadened`).
 */

import type { BaseStats } from '../../Character/types';
import { getCardById } from '../../Cards/cards.library';
import { isProgramCard, landExtraDeal, type OwnDeals } from '../combat.card-program';
import { scaleFor } from '../stat-scaling';
import { spendDice } from '../combat.dice';
import type { CombatEncounterState, CombatEvent, CombatManaDie, IronTurn, IronWorn } from '../combat.encounter.types';
import { ironFired, wornIron } from './worn';

/** The most the second landing adds, before body scales it. */
export const HAMMER_SECOND_DEAL_CAP = 16;

/** Whether a card may take a second die, and the DEAL it would add (before the foe's WARD). */
export type SecondDieOffer =
    | { ok: true; adds: number; cap: number }
    | { ok: false; reason: string };

/** The cap as printed at these stats, like any DEAL. */
export function hammerCap(stats: BaseStats | undefined): number {
    return scaleFor(HAMMER_SECOND_DEAL_CAP, stats, 'body', 'one-shot');
}

/** The die `id` names, if it can power a card right now: banked, floating or live on the tray. */
function liveDie(state: CombatEncounterState, id: string): CombatManaDie | undefined {
    return (state.reserve ?? []).find(d => d.id === id)
        ?? state.dice.find(d => d.id === id && d.state === 'available' && (d.floating || d.face !== 'miss'));
}

/** Why the card cannot take `secondDieId` whatever its line does (null = it can, if it DEALs). */
export function secondDieBlock(
    state: CombatEncounterState, cardId: string, firstDieId: string | undefined, secondDieId: string,
): string | null {
    if (!wornIron(state.iron, 'second-die')) return 'nothing you wear takes a second die';
    if (state.iron?.turn.hammerUsed) return 'you have used the second die this turn';
    const card = getCardById(cardId);
    if (card?.cardType !== 'attack') return 'only an Attack takes a second die';
    if (secondDieId === firstDieId) return 'the second die must be another die';
    const die = liveDie(state, secondDieId);
    if (!die) return 'that die cannot power this card';
    if (!(card.color === 'any' || die.color === 'wild' || die.color === card.color)) {
        return `a ${die.color} die cannot power a ${card.color} card — colors must match`;
    }
    return null;
}

/** The second landing's size: the card's own DEALs, held to the cap. */
export function secondLandingSize(state: CombatEncounterState, own: OwnDeals): number {
    return Math.min(own.sent, hammerCap(state.player.baseStats));
}

function markTurn(state: CombatEncounterState, flag: Partial<IronTurn>): CombatEncounterState {
    return state.iron ? { ...state, iron: { ...state.iron, turn: { ...state.iron.turn, ...flag } } } : state;
}

/** Takes the second die off the table as any spent die leaves it. */
function spendSecondDie(state: CombatEncounterState, die: CombatManaDie, events: CombatEvent[]): CombatEncounterState {
    let next: CombatEncounterState;
    if ((state.reserve ?? []).some(d => d.id === die.id)) {
        next = { ...state, reserve: (state.reserve ?? []).filter(d => d.id !== die.id) };
    } else if (die.floating) {
        const floatingDice = (state.floatingDice ?? []).filter(d => d.id !== die.id);
        next = { ...state, dice: state.dice.filter(d => d.id !== die.id), floatingDice };
        events.push({ kind: 'floating-die-spent', dieId: die.id, color: die.color, poolSize: floatingDice.length });
    } else {
        next = { ...state, dice: spendDice(state.dice, [die.id]) };
    }
    events.push({ kind: 'die-spent', dieId: die.id, color: die.color });
    return next;
}

/**
 * Called after a PAID attack that was offered a second die has resolved. Spends
 * the die and lands the DEAL again. A first landing that ended the fight (or
 * sent nothing) leaves the die unspent and the turn's use unused.
 */
export function ironSecondLanding(
    state: CombatEncounterState, cardId: string, secondDieId: string, own: OwnDeals,
): { state: CombatEncounterState; events: CombatEvent[] } {
    const hammer = wornIron(state.iron, 'second-die');
    const die = liveDie(state, secondDieId);
    const sent = secondLandingSize(state, own);
    if (!hammer || !die || sent <= 0 || state.enemy.health <= 0 || state.player.health <= 0) {
        return { state, events: [] };
    }
    // The cap cuts the whole hit, so WARD's share shrinks with it and VULNERABLE's part still passes.
    const preVuln = Math.floor((own.preVuln * sent) / own.sent);
    const hit = landExtraDeal(state, cardId, sent, preVuln, isProgramCard(cardId));
    const events: CombatEvent[] = [ironFired(hammer, hit.dealt), ...hit.events];
    const next = spendSecondDie(hit.state, die, events);
    return { state: markTurn(next, { hammerUsed: true }), events };
}

/**
 * The piece that lands this FREE play twice, or undefined: the turn's first
 * FREE line of an Attack or Skill card. Spells, Globals and Curses neither land
 * twice nor use it up.
 */
export function ironFreeTwice(state: CombatEncounterState, cardId: string): IronWorn | undefined {
    const habit = wornIron(state.iron, 'free-twice');
    if (!habit || state.iron?.turn.habitUsed) return undefined;
    const type = getCardById(cardId)?.cardType;
    return type === 'attack' || type === 'skill' ? habit : undefined;
}

/** The turn's doubling is used (the FREE play was not refused). */
export function ironFreeTwiceUsed(state: CombatEncounterState): CombatEncounterState {
    return markTurn(state, { habitUsed: true });
}

/**
 * Called by `startTurn` with the dice just rolled (the four, any reward dice and
 * the gold and lead pair; never floating, surge or Reserve dice), before they
 * reach the table. Returns the dice as they land and the rule's events. A die
 * turned to a `miss` face powers nothing, is not banked and cannot be
 * overheated. `state` is the state before the roll.
 */
export function ironTurnStartDice(
    state: CombatEncounterState, dice: CombatManaDie[],
): { dice: CombatManaDie[]; events: CombatEvent[] } {
    const habit = wornIron(state.iron, 'free-twice');
    if (!habit) return { dice, events: [] };
    const events: CombatEvent[] = [];
    const landed = dice.map((d): CombatManaDie => {
        if (d.color !== 'wild' || d.face !== 'mana') return d;
        events.push(ironFired(habit, 0));
        return { ...d, face: 'miss', state: 'locked', deadened: true };
    });
    return { dice: landed, events };
}
