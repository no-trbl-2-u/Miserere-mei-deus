/**
 * The cards a foe's move puts in your hand (the Barnacle Curse, the Pledge). They are not in the player
 * library (no reward, shop or deck ever holds one): `getCardById` resolves
 * them so the hand can show them, and the engine owns what they do.
 */

import type { Card } from '../types';

/** The BARNACLE word's card: a foe's move puts it in your hand. */
export const BARNACLE_ID = 'barnacle';

/** The most Barnacles a hand holds; a move adds only up to this. */
export const BARNACLE_HAND_CAP = 3;

/**
 * BARNACLE: a Curse that holds a hand slot. It cannot be played or scrapped;
 * it falls off when you spend a body die on a card (`combat.engine.ts`).
 */
export const BARNACLE_CARD: Card = {
    id: BARNACLE_ID,
    name: 'Barnacle',
    color: 'any',
    description: 'A dead card that holds a hand slot. It cannot be played or scrapped. It falls off when you spend a body die on a card.',
    tier: 1, rank: 1, cardType: 'curse', targetType: 'self',
    tags: ['enemy-word', 'curse'],
};

/** The Act Boss's Pledge: a foe's move puts it in your hand. */
export const PLEDGE_ID = 'pledge';

/**
 * PLEDGE: a foe-placed card, not a Curse. Its FREE line is GUARD 6 and DEAL 6
 * and raises the foe's DEBT by 1; its PAID line takes any die and lowers DEBT
 * by 1, never below 0 (`pledgeDebtAfterPlay`, `Combat/combat.enemy-riders.ts`).
 * Unplayed it holds a hand slot; it can be scrapped; it never leaves the fight.
 */
export const PLEDGE_CARD: Card = {
    id: PLEDGE_ID,
    name: 'Pledge',
    color: 'any',
    description: 'Paper on what you do not have yet. Play it free and it lends: GUARD 6 and DEAL 6, and his debt rises 1. Spend any die on it and you repay: his debt falls 1.',
    tier: 1, rank: 1, cardType: 'skill', targetType: 'enemy',
    free: { guard: 6, damage: 6 },
    paidSummary: 'Repay: his debt falls 1',
    tags: ['enemy-word', 'pledge'],
};

/** Cards the engine can resolve by id that are not in the player library. */
export const ENEMY_CURSE_CARDS: readonly Card[] = Object.freeze([BARNACLE_CARD, PLEDGE_CARD]);
