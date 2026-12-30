/**
 * Night visit copy: the three answers and the chips. The arriving line and
 * what happened are the visitor's own data (`World/RestVisit`); this file only
 * words the frame around them.
 */

import type { VisitAnswerId } from '@mechanics';

export const VISIT_ANSWER_LABEL: Record<VisitAnswerId, string> = Object.freeze({
    rest: 'CONTINUE RESTING',
    attack: 'SURPRISE ATTACK',
    greet: 'WAKE AND GREET',
});

/** The three answers, in the order they are offered. */
export const VISIT_ANSWER_ORDER: readonly VisitAnswerId[] = Object.freeze(['rest', 'attack', 'greet']);

export const VISIT_EYEBROW = 'SOMEONE COMES';
export const VISIT_HEAL_NOTE = 'Only resting can heal.';
export const VISIT_CONTINUE_LABEL = 'GO ON';
export const VISIT_REMOVE_LABEL = 'REMOVE A CARD';
export const VISIT_REMOVE_STOP_LABEL = 'KEEP THE REST';
export const VISIT_DIE_LABEL = 'PICK A DIE';
export const VISIT_BUY_LABEL = 'BUY';
export const VISIT_DECLINE_LABEL = 'NOT TODAY';

export const visitDieA11y = (die: string): string => `Pick the ${die} die`;
export const visitBuyA11y = (name: string, price: number): string => `Buy ${name} for ${price} shillings`;
export const visitSaleLine = (name: string, price: number): string => `${name}, ${price} shillings`;
export const visitFlaskName = (count: number): string => (count === 1 ? 'A small flask' : `${count} small flasks`);

export const visitHealChip = (amount: number): string => `+${amount} VITAE`;
export const visitGainedChip = (name: string): string => `Gained ${name}`;
export const visitLostChip = (name: string): string => `Lost ${name}`;
export const visitRemovedChip = (name: string): string => `Removed ${name}`;
export const visitUpgradedChip = (name: string): string => `${name} upgraded`;
export const visitDowngradedChip = (name: string): string => `${name} lost its upgrade`;
export const visitCursedChip = (die: string): string => `Cursed ${die} die`;
export const visitHonedChip = (die: string): string => `Honed ${die} die`;
export const visitNextFightChip = (effect: string, amount: number): string =>
    `Next fight: ${effect.toUpperCase()} ${amount}${effect === 'vulnerable' ? '%' : ''}`;
export const visitShillingsChip = (amount: number, gained: boolean): string =>
    `${gained ? '+' : '-'}${Math.abs(amount)} shillings`;
export const visitFlaskChip = (count: number): string => (count === 1 ? '+1 flask' : `+${count} flasks`);
export const VISIT_FIGHT_CHIP = 'A fight';
