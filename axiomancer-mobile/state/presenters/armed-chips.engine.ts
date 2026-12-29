/**
 * The armed one-time effects as board chips: everything waiting on your or the
 * foe's "next ..." that no other chip shows. Each is read straight off the
 * fight's state, so it stands from the moment it is armed until the engine
 * spends or clears it. The icon is the glyph of what it changes, and the badge
 * is its amount. Pure.
 */

import type { CombatEncounterState } from '@mechanics';
import { GLYPH_COLORS } from '@/components/combat/statusGlyphs';
import type { GlyphKeyword } from '@/state/presenters/keyword-glyph.engine';
import { HUE } from '@/theme/axm';
import type { CombatEffectChipVM } from './combat-encounter.engine';

type Side = 'enemy' | 'player';

interface Armed {
    id: string;
    label: string;
    icon: GlyphKeyword | 'hourglass' | null;
    /** A text mark, for the one effect that shares its foe counter's. */
    mark?: string;
    color: string;
    /** It works for you (else against you). */
    boon: boolean;
    amount: number;
    /** What the badge prints; null = the effect has no amount. */
    badge: string | null;
    /** A keyword glyph in the badge's place, for an effect with no amount. */
    badgeIcon?: GlyphKeyword;
    gloss: string;
    span: string;
}

const BLOOD = HUE.glyphBlood;
const DAMAGE = HUE.glyphDamage;

function chip(a: Armed): CombatEffectChipVM {
    const kind = a.boon ? 'statup' : 'statdown';
    return {
        effectId: `armed-${a.id}`, intensity: a.amount, duration: 0,
        glyph: { glyph: a.mark ?? '', color: a.color, kind, label: a.label },
        ...(a.icon ? { icon: a.icon } : {}),
        ...(a.badge === null ? { noBadge: true } : { badge: a.badge }),
        ...(a.badgeIcon ? { badgeIcon: a.badgeIcon } : {}),
        gloss: a.gloss,
        span: a.span,
    };
}

function yourArms(state: CombatEncounterState): Armed[] {
    const l = state.program;
    const out: Armed[] = [];
    const sacSpan = 'until your next SACRIFICE, or your turn ends';
    if (l && l.waives > 0) {
        out.push({
            id: 'waive', label: 'Waive', icon: 'SACRIFICE', color: BLOOD, boon: true,
            amount: l.waives, badge: `${l.waives}`, span: sacSpan,
            gloss: l.waives === 1
                ? 'Your next SACRIFICE this turn costs no VITAE but still counts.'
                : `Your next ${l.waives} SACRIFICES this turn cost no VITAE but still count.`,
        });
    }
    if (l?.nextDouble) {
        out.push({
            id: 'sacrifice-double', label: 'Sacrifice doubled', icon: 'SACRIFICE', color: BLOOD, boon: true,
            amount: 2, badge: '2×', span: sacSpan,
            gloss: 'Your next SACRIFICE this turn is doubled: what it costs and what it counts as.',
        });
    }
    if (l?.nextTwice) {
        out.push({
            id: 'sacrifice-twice', label: 'Sacrifice twice', icon: 'SACRIFICE', color: BLOOD, boon: true,
            amount: 2, badge: '×2', span: sacSpan,
            gloss: 'Your next SACRIFICE this turn counts twice. You pay it once.',
        });
    }
    if (l?.nextSacHeals) {
        out.push({
            id: 'sacrifice-heals', label: 'Sacrifice heals', icon: 'SACRIFICE', color: HUE.boonGreen, boon: true,
            amount: 0, badge: null, badgeIcon: 'HEAL', span: 'until your next SACRIFICE',
            gloss: 'Your next SACRIFICE costs no VITAE. It heals you by the VITAE it would have cost.',
        });
    }
    if (l?.nextSacLeech) {
        out.push({
            id: 'sacrifice-leech', label: 'Sacrifice leeches', icon: 'SACRIFICE', color: HUE.glyphHex, boon: true,
            amount: 0, badge: null, badgeIcon: 'LEECH', span: 'until your next SACRIFICE',
            gloss: 'Your next SACRIFICE also gives the foe LEECH equal to the VITAE it pays.',
        });
    }
    // A card's bonus and a worn piece's wait on the same DEAL, so they read as one number.
    const deal = (l?.nextDealBonus ?? 0) + (state.equipmentEffects?.nextDealBonus ?? 0);
    if (deal > 0) {
        out.push({
            id: 'next-deal', label: 'Next DEAL', icon: 'DEAL', color: DAMAGE, boon: true,
            amount: deal, badge: `+${deal}`, span: 'until your next DEAL, or your turn ends',
            gloss: `Your next DEAL this turn deals ${deal} more.`,
        });
    }
    if (l && l.pendingHeal > 0) {
        out.push({
            id: 'pending-heal', label: 'Heal to come', icon: 'HEAL', color: HUE.boonGreen, boon: true,
            amount: l.pendingHeal, badge: `+${l.pendingHeal}`, span: 'until your next turn starts',
            gloss: `HEAL ${l.pendingHeal} at the start of your next turn.`,
        });
    }
    const radiance = l?.heals?.nextRadiance ?? 0;
    if (radiance > 0) {
        out.push({
            id: 'next-radiance', label: 'Next HEAL', icon: 'HEAL', color: HUE.glyphGold, boon: true,
            amount: radiance, badge: `${radiance}`, span: 'until your next HEAL, or your turn ends',
            gloss: radiance === 1
                ? 'Your next HEAL this turn is RADIANCE instead.'
                : `Your next ${radiance} HEALs this turn are RADIANCE instead.`,
        });
    }
    const sp = l?.spikes;
    const thisRound = (r: number | undefined) => r !== undefined && r > 0 && r === state.round;
    if (sp?.reflectOnAttack && thisRound(sp.reflectOnAttackRound)) {
        out.push({
            id: 'reflect-on-attack', label: 'Reflect on attack', icon: 'REFLECT', color: HUE.glyphDefence, boon: true,
            amount: sp.reflectOnAttack, badge: `+${sp.reflectOnAttack}%`,
            span: "until the foe attacks, or its turn ends",
            gloss: `If the foe attacks this turn, you gain REFLECT ${sp.reflectOnAttack}% for 2 turns.`,
        });
    }
    if (thisRound(sp?.thornsDoubleRound)) {
        out.push({
            id: 'thorns-double', label: 'Thorns doubled', icon: 'THORNS', color: HUE.glyphDefence, boon: true,
            amount: 2, badge: '2×', span: "until the foe's turn ends",
            gloss: "On the foe's next turn your THORNS hit 2× while your GUARD holds.",
        });
    }
    if (thisRound(sp?.guardHoldRound)) {
        out.push({
            id: 'guard-hold', label: 'Guard holds', icon: 'GUARD', color: HUE.glyphDefence, boon: true,
            amount: 0, badge: null, span: "until the foe's turn ends",
            gloss: "Your GUARD isn't lost at the end of the foe's next turn.",
        });
    }
    const held = state.enemyRiders?.holdArmed ?? 0;
    if (held > 0) {
        out.push({
            id: 'hold', label: 'Swallows cards', icon: null, mark: '◍', color: GLYPH_COLORS.control, boon: false,
            amount: held, badge: `${held}`, span: 'until that many cards are played',
            gloss: held === 1
                ? 'The foe holds the next card you play, out of your discard.'
                : `The foe holds the next ${held} cards you play, out of your discard.`,
        });
    }
    return out;
}

function foeArms(state: CombatEncounterState): Armed[] {
    const r = state.enemyRiders;
    const out: Armed[] = [];
    const less = state.program?.attackLess ?? 0;
    if (less > 0) {
        out.push({
            id: 'attack-less', label: 'Next attack weakened', icon: 'DEAL', color: HUE.glyphDefence, boon: true,
            amount: less, badge: `−${less}`, span: 'until the foe next attacks',
            gloss: `The foe's next attack deals ${less} less.`,
        });
    }
    const longer = r?.lengthenStatus ?? 0;
    if (longer > 0) {
        out.push({
            id: 'longer-status', label: 'Longer status', icon: 'hourglass', color: HUE.glyphGold, boon: true,
            amount: longer, badge: `+${longer}`, span: "until you put a status on it, or its next turn",
            gloss: `The next status you put on the foe lasts ${longer} turn${longer === 1 ? '' : 's'} longer.`,
        });
    }
    const unhit = r?.unhitBonus ?? 0;
    if (unhit > 0) {
        out.push({
            id: 'unhit-bonus', label: 'Hit it or else', icon: 'DEAL', color: HUE.glyphEmber, boon: false,
            amount: unhit, badge: `+${unhit}`, span: 'until its next turn',
            gloss: `If you do not hit the foe this turn, its next attack gains ${unhit}.`,
        });
    }
    const bonus = r?.nextAttackBonus ?? 0;
    if (bonus > 0) {
        out.push({
            id: 'attack-bonus', label: 'Next attack stronger', icon: 'DEAL', color: DAMAGE, boon: false,
            amount: bonus, badge: `+${bonus}`, span: 'until the foe next attacks',
            gloss: `The foe's next attack deals ${bonus} more.`,
        });
    }
    const due = r?.delayedHit;
    if (due) {
        out.push({
            id: 'delayed-hit', label: 'Hit to come', icon: 'DEAL', color: DAMAGE, boon: false,
            amount: due.damage, badge: `${due.damage}`, span: 'until its next turn',
            gloss: `${due.damage} damage on the foe's next turn, unless you deal it ${due.unless} or more first.`,
        });
    }
    return out;
}

/** The armed one-time effects for one side of the board. */
export function armedChips(state: CombatEncounterState, side: Side): CombatEffectChipVM[] {
    return (side === 'player' ? yourArms(state) : foeArms(state)).map(chip);
}
