/**
 * The smiths' own iron: which node sells which piece, what a smith's weapon
 * costs, and the swap itself.
 *
 * A smith's weapon is bought at the Anvil for `IRON_PRICE` shillings and one
 * carried weapon, which he keeps. `applyIronTrade` charges, takes and gives in
 * one step or does nothing at all. The two armors are a plain sale on a
 * village's equipment counter (`World/Village`). Worn pieces also sit in the
 * satchel, so a worn weapon is one `equipment.weapon` and one inventory copy;
 * any further copy is a satchel weapon of its own.
 */

import { equipItem, unequipItem } from '../Character/equipment.reducer';
import type { Character } from '../Character/types';
import { carriedPieceIds } from './equipment-drop';
import { cloneEquipmentPiece, getEquipmentPieceById } from './equipment.library';
import { addItem } from './item.reducer';
import { isEquipment } from './types';
import type { Item } from './types';

/** Shillings a smith's weapon costs, on top of the weapon handed over. */
export const IRON_PRICE = 40;

/** The smith's weapon sold at each node's Anvil. */
export const IRON_WEAPON_NODES: Readonly<Record<string, string>> = Object.freeze({
    'bw-t4': 'weapon-boat-breakers-hook',
    'cw-18': 'weapon-colliers-rake',
    'bc-12': 'weapon-climbers-irons',
    'ld-14': 'weapon-cradle-hammer',
});

/** The armor sold on each node's equipment counter; a removed line takes that armor off sale. */
export const IRON_ARMOR_NODES: Readonly<Record<string, string>> = Object.freeze({
    'bw-t4': 'armor-wreck-salvors-harness',
    'bc-12': 'armor-dark-rule-habit',
});

/** One weapon the player could hand over: the worn one, or a satchel one. */
export interface IronWeaponChoice {
    weaponId: string;
    name: string;
    /** True for the weapon in hand, false for a satchel copy. */
    worn: boolean;
}

/** What a node's smith offers this player, read once when the Anvil opens. */
export interface IronOffer {
    pieceId: string;
    price: number;
    /** The player already carries the smith's piece. */
    carried: boolean;
    /** The weapons that can be handed over: the worn one first, then each satchel id once. */
    weapons: readonly IronWeaponChoice[];
}

/** An agreed trade, held until the Anvil's claim applies it. */
export interface IronTrade {
    pieceId: string;
    price: number;
    given: { weaponId: string; worn: boolean };
}

export type IronTradeResult =
    | { ok: true; player: Character }
    | { ok: false; refusal: string };

/** The slice of the character a trade reads. */
type IronCarrier = Pick<Character, 'inventory' | 'equipment'>;

/** The id a node table holds for `nodeId`, never one inherited from `Object`. */
function soldAt(table: Readonly<Record<string, string>>, nodeId: string): string | null {
    return Object.prototype.hasOwnProperty.call(table, nodeId) ? table[nodeId]! : null;
}

/** The armor this node's counter adds for this player, or null: none here, or already carried. */
export function ironArmorFor(carrier: Partial<IronCarrier>, nodeId: string): string | null {
    const id = soldAt(IRON_ARMOR_NODES, nodeId);
    return id !== null && !carriedPieceIds(carrier).has(id) ? id : null;
}

function weaponChoices(carrier: IronCarrier): IronWeaponChoice[] {
    const worn = carrier.equipment.weapon;
    const out: IronWeaponChoice[] = worn ? [{ weaponId: worn.id, name: worn.name, worn: true }] : [];
    const seen = new Set<string>();
    let wornCopyPending = worn !== null;
    for (const item of carrier.inventory) {
        if (!isEquipment(item) || item.slot !== 'weapon') continue;
        if (wornCopyPending && item.id === worn!.id) {
            wornCopyPending = false;
            continue;
        }
        if (seen.has(item.id)) continue;
        seen.add(item.id);
        out.push({ weaponId: item.id, name: item.name, worn: false });
    }
    return out;
}

/** The trade the smith at `nodeId` offers this player, or null where no smith sells iron. */
export function ironOfferFor(carrier: IronCarrier, nodeId: string): IronOffer | null {
    const pieceId = soldAt(IRON_WEAPON_NODES, nodeId);
    if (pieceId === null) return null;
    return {
        pieceId,
        price: IRON_PRICE,
        carried: carriedPieceIds(carrier).has(pieceId),
        weapons: weaponChoices(carrier),
    };
}

function withoutOne(inventory: Item[], id: string): Item[] {
    const at = inventory.findIndex(item => item.id === id);
    return at === -1 ? inventory : [...inventory.slice(0, at), ...inventory.slice(at + 1)];
}

/**
 * Settles a trade against the live player: takes the price and the weapon and
 * gives the iron, or refuses and changes nothing. The iron is worn when the
 * worn weapon is handed over or none is worn; otherwise it goes to the satchel.
 *
 * @param player - the player at claim time, before the Anvil's other spend is taken.
 * @param trade - the trade the Anvil session agreed.
 */
export function applyIronTrade(player: Character, trade: IronTrade): IronTradeResult {
    const piece = getEquipmentPieceById(trade.pieceId);
    if (!piece || piece.slot !== 'weapon') return { ok: false, refusal: 'no such iron' };
    if (carriedPieceIds(player).has(piece.id)) return { ok: false, refusal: 'you already carry this piece' };
    const { weaponId, worn } = trade.given;
    const held = weaponChoices(player).some(w => w.weaponId === weaponId && w.worn === worn);
    if (!held) return { ok: false, refusal: 'no weapon to hand over' };
    if (player.currency < trade.price) return { ok: false, refusal: `you can't cover the ${trade.price} it costs` };

    const emptied = worn ? unequipItem(player, 'weapon') : player;
    const iron = cloneEquipmentPiece(piece);
    const paid: Character = {
        ...emptied,
        currency: emptied.currency - trade.price,
        inventory: addItem(withoutOne(emptied.inventory, weaponId), iron),
    };
    return { ok: true, player: paid.equipment.weapon === null ? equipItem(paid, iron) : paid };
}
