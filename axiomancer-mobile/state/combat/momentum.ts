/**
 * Combat momentum — UI-only helpers.
 *
 * Momentum is a single chain `{ color, length } | null`, advanced
 * and broken engine-native (`axiomancer-mechanics` combat.engine.ts). A BREAK
 * resets it to null and must be taught LOUDLY; a SURGE (length reached the
 * ceiling) forges a temporary gold die and also resets to null. These states
 * all read as null momentum, so the a11y sentence is driven by the transient
 * break/surge flags the presenter derives from the event log — not by the
 * null value alone.
 */

export type WheelStance = 'heart' | 'body' | 'mind';

/** The a11y sentence for the Momentum-V2 chain chip. */
export function momentumV2A11y(m: {
    color: WheelStance | null;
    length: number;
    next: WheelStance | null;
    /** The chain takes any order (a worn piece's rule). */
    anyOrder?: boolean;
    /** Under `anyOrder`, the colours that advance the live chain. */
    anyOf?: readonly WheelStance[];
    surgeAt: number;
    broke: boolean;
    surged: boolean;
}): string {
    if (m.surged) {
        return 'Momentum SURGED — a wild momentum die waits in your tray; the chain resets.';
    }
    if (m.broke) {
        if (m.anyOrder) {
            return 'Momentum BROKEN — a repeated colour collapsed the chain. Play any coloured card to start again.';
        }
        return 'Momentum BROKEN — the chain collapsed to nothing. Play the right next colour to rebuild it.';
    }
    if (m.color === null || m.length === 0) {
        return 'No momentum — play any coloured card to start the chain.';
    }
    if (m.anyOrder) {
        return `Momentum ${m.length} of ${m.surgeAt} — any order;`
            + ` ${(m.anyOf ?? []).map((c) => c.toUpperCase()).join(' or ')} to advance.`;
    }
    return `Momentum ${m.length} of ${m.surgeAt} — chain on ${m.color.toUpperCase()};`
        + ` next colour ${m.next?.toUpperCase() ?? ''} to advance.`;
}

/** The momentum popup while the chain takes any order, in place of the
 *  wheel's `def` and `meta`. */
export const MOMENTUM_ANY_ORDER_GLOSS = {
    def: 'Play three different colours, in any order. Each new colour lights the next node. '
        + 'A colour already lit breaks the chain and costs 1 Conviction, if you have any.',
    meta: 'a repeated colour resets · the GHOST die lasts until spent or the fight ends',
} as const;
