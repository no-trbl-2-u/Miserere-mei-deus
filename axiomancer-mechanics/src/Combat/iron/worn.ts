/**
 * The rule pieces: weapons and armor whose effect names a rule of the turn
 * (`EquipmentRule`) in place of a trigger. The worn rules are read once, at
 * fight setup, into `CombatEncounterState.iron`; with none worn there is no
 * such state and every seam in this folder behaves as if it were not there.
 *
 * The rules live in three files, by the seam the engine calls:
 *   turn-rules.ts  scrap, turn-end banking, Reserve ripening, the Surge chain
 *   hand-rules.ts  the hand target and the turn-end levy
 *   play-rules.ts  the turn-start die gate and the plays
 *
 * This file and the rule files never import the engine.
 */

import type { EquipmentLoadout } from '../../Character/types';
import type { EquipmentRule } from '../../Items/types';
import type { CombatEncounterState, CombatEvent, IronState, IronWorn } from '../combat.encounter.types';

/** The worn weapon's and armor's rules, or undefined when neither has one. */
export function initIronState(loadout: EquipmentLoadout | undefined | null): IronState | undefined {
    const worn: IronWorn[] = [];
    for (const piece of [loadout?.weapon, loadout?.armor]) {
        const rule = piece?.effect?.rule;
        if (piece && rule) worn.push({ rule, itemId: piece.id, itemName: piece.name });
    }
    return worn.length > 0 ? { worn, turn: {} } : undefined;
}

/** The worn piece that carries `rule`, or undefined. */
export function wornIron(iron: IronState | undefined, rule: EquipmentRule): IronWorn | undefined {
    return iron?.worn.find(w => w.rule === rule);
}

/** The event a rule pushes when it acts; `amount` as the event type says. */
export function ironFired(worn: IronWorn, amount: number): CombatEvent {
    return { kind: 'iron-fired', rule: worn.rule, itemId: worn.itemId, itemName: worn.itemName, amount };
}

/** The start of your turn: the once-a-turn flags clear. The Surge chain stays. */
export function ironTurnReset(state: CombatEncounterState): CombatEncounterState {
    return state.iron ? { ...state, iron: { ...state.iron, turn: {} } } : state;
}
