import { equipItem, unequipItem } from '../Character/equipment.reducer';
import type { Character } from '../Character/types';
import { carriedPieceIds } from './equipment-drop';
import { cloneEquipmentPiece, getEquipmentPieceById } from './equipment.library';
import { addItem } from './item.reducer';
import { isEquipment } from './types';
import type { Item } from './types';

export const IRON_PRICE = 40;

export const IRON_WEAPON_NODES: Readonly<Record<string, string>> = Object.freeze({
    'bw-t4': 'weapon-boat-breakers-hook',
    'cw-18': 'weapon-colliers-rake',
    'bc-12': 'weapon-climbers-irons',
    'ld-14': 'weapon-cradle-hammer',
});

export const IRON_ARMOR_NODES: Readonly<Record<string, string>> = Object.freeze({
    'bw-t4': 'armor-wreck-salvors-harness',
    'bc-12': 'armor-dark-rule-habit',
});

export interface IronWeaponChoice {
    weaponId: string;
    name: string;
    worn: boolean;
}

export interface IronOffer {
    pieceId: string;
    price: number;
    carried: boolean;
    weapons: readonly IronWeaponChoice[];
}

export interface IronTrade {
    pieceId: string;
    price: number;
    given: { weaponId: string; worn: boolean };
}

export type IronTradeResult =
    | { ok: true; player: Character }
    | { ok: false; refusal: string };

type IronCarrier = Pick<Character, 'inventory' | 'equipment'>;

function soldAt(table: Readonly<Record<string, string>>, nodeId: string): string | null {
    return Object.prototype.hasOwnProperty.call(table, nodeId) ? table[nodeId]! : null;
}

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
