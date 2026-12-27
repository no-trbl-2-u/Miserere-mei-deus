/**
 * One reward of each kind the Spare table pays, from the libraries, for the
 * spared end's dev preview and its tests.
 */

import {
    equipmentLibrary, getCard, getConsumableById, getRelicById, nextUpgradeId, transformResultPool,
    type SpareResultKind, type SpareReward,
} from '@mechanics';

/** Card ids a change can deal, the longest names first: the widest words the panel can hold. */
export const LONG_NAMED: readonly string[] = [...transformResultPool()].sort((a, b) => getCard(b)!.name.length - getCard(a)!.name.length || a.localeCompare(b));

export const SPARED_GIFTS: Record<SpareResultKind, SpareReward> = {
    shillings: { kind: 'shillings', amount: 15 },
    consumable: { kind: 'consumable', item: getConsumableById('minor-healing-potion')! },
    gear: { kind: 'gear', item: equipmentLibrary.find((piece) => piece.id === 'armor-bloodward-mail')! },
    relic: { kind: 'relic', item: getRelicById('relic-ruby-signet')! },
    upgrade: { kind: 'upgrade', fromCardId: 'grey-strike', toCardId: nextUpgradeId('grey-strike')! },
    transform: { kind: 'transform', fromCardId: LONG_NAMED[0]!, toCardId: LONG_NAMED[1]! },
};
