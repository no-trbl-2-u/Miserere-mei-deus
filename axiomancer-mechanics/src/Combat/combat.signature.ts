/**
 * Signature Skills.
 *
 * A small, ALWAYS-available kit (independent of the shuffled deck) funded by
 * Conviction (◆) and granted only by worn signet relics. Each signature pays
 * its own Conviction price (`SignatureSkill.cost`); nothing assumes one price.
 *
 *   The Open Hand (the Suppliant's Ring, ◆4) — MERCY 6 on the foe, on the
 *     MERCY rules (`combat.mercy.ts`). It always casts when you can pay.
 *   Debt Forgiven (the Crimson Circlet, ◆5) — your next SACRIFICE HEALs
 *     you by the VITAE it would have cost instead of costing it; it still
 *     counts as a SACRIFICE.
 *   Owed in Blood (the Ruby Signet, ◆3) — your next SACRIFICE also adds LEECH
 *     to the foe equal to the VITAE paid, unscaled.
 *   Settle Up (the Bleeding Signet, ◆4) — HEAL 5, then trigger the foe's
 *     LEECH (it loses that much now and you HEAL what it lost; LEECH does
 *     not drop).
 *
 *   Lee Shore (the Thornback Signet, ◆5) — THORNS equal to your GUARD.
 *   Borrowed Light (the Mirror Brooch, ◆3) — REFLECT 50% for 2 turns.
 *   Stand the Tide (the Carapace Belt, ◆4) — your GUARD is kept through the
 *     foe's next turn.
 *
 *   Brim Over (the Brimming Locket, ◆3) — this turn, healing past your max
 *     VITAE becomes GUARD.
 *   Absolution (the Penitent's Brooch, ◆3) — remove all your debuffs, then
 *     HEAL 2 for each. Neither Merciful quest relic touches MERCY.
 *
 * Every name is in-world and every description states exactly what the
 * skill does; the costs are T's.
 *
 * `applySignatureSkill` is a pure transition; the engine wraps it in
 * `playSignatureSkill` to gate on `signatureCastBlock`, spend Conviction and
 * check for an immediate outcome. The module imports nothing from
 * `combat.engine` (no cycle).
 */

import {
    programArmSacrifice, programSacrificeArmed, programSignatureHeal, programSignatureMercy, programTriggerLeech,
    programSpikeSignature, programSpikeSignatureLive, programWeatherSignature, programWeatherSignatureLive,
    programArmBrim, programBrimming, programAbsolve, programAbsolveConditions, ABSOLUTION_HEAL_EACH,
} from './combat.card-program';
import { programText } from './stat-scaling';
import type { BaseStats } from '../Character/types';
import type {
    CombatEncounterState, CombatTransition, SignatureSkill,
    SignatureSkillId, PlayerArchetype,
} from './combat.encounter.types';

/** Settle Up's HEAL (mind-scaled, as a card's HEAL). */
export const OPEN_VEIN_HEAL = 5;

/** The Open Hand's MERCY on the foe (heart-scaled, as a card's MERCY). */
export const OPEN_HAND_MERCY = 6;

/** The signatures, keyed by id. */
export const SIGNATURE_SKILLS: Record<SignatureSkillId, SignatureSkill> = {
    'sig-disarming-plea': {
        id: 'sig-disarming-plea', name: 'The Open Hand', kind: 'mercy', cost: 4,
        description: `MERCY {mercy:${OPEN_HAND_MERCY}} on the foe: it heals {mercy:${OPEN_HAND_MERCY}}, and its MERCY grows by {mercy:${OPEN_HAND_MERCY}}. When the clock runs out, MERCY bursts for twice its total.`,
    },
    'sig-crimson-circlet': {
        id: 'sig-crimson-circlet', name: 'Debt Forgiven', kind: 'sacrifice-heals', cost: 5,
        description: 'Your next SACRIFICE costs no VITAE. It heals you by the VITAE it would have cost, and it still counts as a SACRIFICE.',
    },
    'sig-ruby-signet': {
        id: 'sig-ruby-signet', name: 'Owed in Blood', kind: 'sacrifice-leech', cost: 3,
        description: 'Your next SACRIFICE also gives the foe LEECH equal to the VITAE it pays.',
    },
    'sig-bleeding-signet': {
        id: 'sig-bleeding-signet', name: 'Settle Up', kind: 'heal-trigger-leech', cost: 4,
        description: `HEAL {heal:${OPEN_VEIN_HEAL}}, then trigger the foe's LEECH: it loses VITAE equal to its LEECH now, you HEAL what it lost, and its LEECH does not drop.`,
    },
    'sig-elementalist-signet': {
        id: 'sig-elementalist-signet', name: 'Eye of the Storm', kind: 'clear-yours-trigger-storm', cost: 6,
        description: "Clear your INFERNO, then trigger the foe's STORM: it loses its STORM now, and the STORM does not grow.",
    },
    'sig-elementalist-brooch': {
        id: 'sig-elementalist-brooch', name: 'Kindle the Gale', kind: 'foe-inferno-to-storm', cost: 4,
        description: "Turn the foe's own INFERNO into STORM. INFERNO that burns you too stays.",
    },
    'sig-elementalist-belt': {
        id: 'sig-elementalist-belt', name: 'Thaw into Thunder', kind: 'blizzard-to-storm', cost: 3,
        description: 'Turn all BLIZZARD into STORM.',
    },
    'sig-defender-signet': {
        id: 'sig-defender-signet', name: 'Lee Shore', kind: 'guard-to-thorns', cost: 5,
        description: 'Gain THORNS equal to your GUARD.',
    },
    'sig-defender-brooch': {
        id: 'sig-defender-brooch', name: 'Borrowed Light', kind: 'reflect-half', cost: 3,
        description: 'Gain REFLECT 50% for 2 turns. It adds to any REFLECT you have.',
    },
    'sig-defender-belt': {
        id: 'sig-defender-belt', name: 'Stand the Tide', kind: 'hold-guard', cost: 4,
        description: "Your GUARD isn't lost at the end of the foe's next turn.",
    },
    'sig-merciful-locket': {
        id: 'sig-merciful-locket', name: 'Brim Over', kind: 'overheal-guard', cost: 3,
        description: 'This turn, healing past your max VITAE becomes GUARD.',
    },
    'sig-merciful-brooch': {
        id: 'sig-merciful-brooch', name: 'Absolution', kind: 'absolve', cost: 3,
        description: `Remove all your debuffs, then HEAL {heal:${ABSOLUTION_HEAL_EACH}} for each.`,
    },
};

/** The player's archetype from their dominant base stat (body > mind > heart
 *  tiebreak). It only flavours the mobile portrait. */
export function playerArchetype(player: { baseStats: { heart: number; body: number; mind: number } }): PlayerArchetype {
    const { heart, body, mind } = player.baseStats;
    if (body >= heart && body >= mind) return 'body';
    if (mind >= heart && mind >= body) return 'mind';
    return 'heart';
}

export const SIGNATURE_SKILL_LIST: readonly SignatureSkill[] = Object.freeze(Object.values(SIGNATURE_SKILLS));

export function getSignatureSkill(id: string): SignatureSkill | undefined {
    return SIGNATURE_SKILLS[id as SignatureSkillId];
}

/**
 * A signature's words at these stats, its `{mercy:n}` tokens read as a card's are.
 * Worn stats join a fight's, so pass `statsWithWorn` out of a fight.
 */
export function signatureText(skill: SignatureSkill, stats: BaseStats | undefined): string {
    return programText(skill.description, stats);
}

/**
 * Why this signature can't be cast right now, or null when it can. The engine
 * refuses on it and the signature bar prints it, so the two never disagree.
 * A refused cast spends nothing. A signature that would do nothing is refused
 * here with a reason; Settle Up never is (its HEAL always lands).
 */
export function signatureCastBlock(state: CombatEncounterState, skill: SignatureSkill): string | null {
    if (state.conviction < skill.cost) return `Need ${skill.cost} ◆ Conviction`;
    switch (skill.kind) {
        case 'mercy':
            return null;
        case 'sacrifice-heals':
            return programSacrificeArmed(state, 'heals') ? 'Your next SACRIFICE already heals you' : null;
        case 'sacrifice-leech':
            return programSacrificeArmed(state, 'leech') ? 'Your next SACRIFICE already adds LEECH' : null;
        case 'heal-trigger-leech':
            return null;
        case 'clear-yours-trigger-storm':
            return programWeatherSignatureLive(state, skill.kind) ? null : 'No INFERNO on you and no STORM to trigger';
        case 'foe-inferno-to-storm':
            return programWeatherSignatureLive(state, skill.kind) ? null : 'The foe has no INFERNO of its own to turn';
        case 'blizzard-to-storm':
            return programWeatherSignatureLive(state, skill.kind) ? null : 'No BLIZZARD to turn';
        case 'guard-to-thorns':
            return programSpikeSignatureLive(state, skill.kind) ? null : 'No GUARD to turn into THORNS';
        case 'reflect-half':
            return null;
        case 'hold-guard':
            return programSpikeSignatureLive(state, skill.kind) ? null : 'Your GUARD is already held';
        case 'overheal-guard':
            return programBrimming(state) ? 'You are already brimming' : null;
        case 'absolve':
            return programAbsolveConditions(state).length > 0 ? null : 'Nothing on you to absolve';
    }
}

/**
 * Applies a signature skill to the encounter. Pure: returns the new state +
 * events; the engine handles the gate, the Conviction spend and outcomes.
 */
export function applySignatureSkill(
    state: CombatEncounterState,
    skill: SignatureSkill,
): CombatTransition {
    switch (skill.kind) {
        case 'mercy':
            return programSignatureMercy(state, OPEN_HAND_MERCY, skill.id);
        case 'sacrifice-heals':
            return { state: programArmSacrifice(state, 'heals'), events: [] };
        case 'sacrifice-leech':
            return { state: programArmSacrifice(state, 'leech'), events: [] };
        case 'heal-trigger-leech': {
            const healed = programSignatureHeal(state, OPEN_VEIN_HEAL, skill.id);
            const triggered = programTriggerLeech(healed.state);
            return { state: triggered.state, events: [...healed.events, ...triggered.events] };
        }
        case 'clear-yours-trigger-storm':
        case 'foe-inferno-to-storm':
        case 'blizzard-to-storm':
            return programWeatherSignature(state, skill.kind);
        case 'guard-to-thorns':
        case 'reflect-half':
        case 'hold-guard':
            return programSpikeSignature(state, skill.kind);
        case 'overheal-guard':
            return programArmBrim(state);
        case 'absolve':
            return programAbsolve(state, skill.id);
    }
}
