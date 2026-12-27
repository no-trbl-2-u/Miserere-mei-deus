/**
 * What a Signature skill's details say at their foot, and its spoken label.
 *
 * Functions:
 *   signatureBlocked(s, conviction)     why it cannot be spent now, or null
 *   signatureFoot(s, conviction, hold)  the one line at the foot, and its tone
 *   signatureA11y(s, conviction)        the skill's spoken label
 */

import type { CombatSignatureVM } from './combat-encounter.engine';
import { SIGNATURE_SKILL_COPY as COPY } from './signature-skill.copy';

/** Where a hold stands: none, filling, or let go before it was full. */
export type SkillHold = 'rest' | 'holding' | 'early';

export interface SignatureFoot {
    line: string;
    tone: 'ready' | 'holding' | 'early' | 'blocked';
}

/**
 * Why this skill cannot be spent now, or null when it can. A refusal of its own
 * is the engine's reason; being short of Conviction names both numbers.
 */
export function signatureBlocked(s: CombatSignatureVM, conviction: number): string | null {
    if (s.affordable) return null;
    if (s.refused && s.reason) return s.reason;
    return COPY.short(s.cost, conviction);
}

export function signatureFoot(s: CombatSignatureVM, conviction: number, hold: SkillHold): SignatureFoot {
    const blocked = signatureBlocked(s, conviction);
    if (blocked !== null) return { line: blocked, tone: 'blocked' };
    if (hold === 'holding') return { line: COPY.holding, tone: 'holding' };
    if (hold === 'early') return { line: COPY.early, tone: 'early' };
    return { line: COPY.ready(s.cost), tone: 'ready' };
}

export function signatureA11y(s: CombatSignatureVM, conviction: number): string {
    const blocked = signatureBlocked(s, conviction);
    const why = blocked === null ? '' : ` — ${s.refused ? 'refused: ' : ''}${blocked}`;
    return `${s.name}, costs ${s.cost} conviction. ${s.description}${why}`;
}
