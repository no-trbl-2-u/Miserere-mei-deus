/**
 * The satchel's panel: one piece open under the window.
 *
 * It says what wearing, taking off or drinking the piece would do. Nothing is
 * worked out here: a wear or a take-off is the engine's own `equipItem` or
 * `unequipItem` run on a copy, and the lines are the difference it made. The
 * store is not touched until the screen dispatches the button's action.
 */

import {
    computeEquipDelta,
    displacedBy,
    equipItem,
    equipmentLibrary,
    getCardLane,
    isConsumable,
    isEquipment,
    isQuestItem,
    relicLibrary,
    unequipItem,
    type Character,
    type Equipment,
    type GameStore,
    type Item,
} from '@mechanics';

import { selectEquipmentDetailViewModel, type EquipmentSignatureInfo } from './equipment-detail.engine';
import { freezeViewModel } from './freeze';
import { slotSubLabel, type InventoryCategory } from './inventory.engine';
import { phialLines } from './inventory.modal.engine';
import { itemSetLines, pieceSet, wornSets } from './lane-set.engine';
import {
    LOADOUT_ROWS,
    findOwnedEquipment,
    isWornId,
    rowRelicPosition,
    wornAtRow,
    type DockRowId,
} from './loadout';
import { losesLine, setDropLine, setHeading, statLine } from './satchel-panel.copy';

/** What the player has picked on the screen around the open piece. */
export interface SatchelPanelPicks {
    /** The pane picked in the window, if any. */
    pickedRow?: DockRowId | null;
    /** The relic pane the player tapped in the panel to give up, if any. */
    givenUpRow?: DockRowId | null;
}

export type SetPlaceState = 'now' | 'worn' | 'carried' | 'missing';

/** One of the five places of the open piece's set. */
export interface SetPlace {
    itemId: string;
    name: string;
    sub: string;
    state: SetPlaceState;
    /** True on the open piece's own place. */
    open: boolean;
}

/** A worn piece the open one could take the place of. */
export interface DisplacedChoice {
    row: DockRowId;
    itemId: string;
    name: string;
    sub: string;
    /** True on the one that comes off. */
    picked: boolean;
}

export interface SatchelPanelViewModel {
    itemId: string;
    name: string;
    category: InventoryCategory;
    sub: string | null;
    /** The piece's set as weapon, three relics and armor; null for a piece in none. */
    set: { heading: string; places: readonly SetPlace[] } | null;
    /** What the piece adds: "+5 Body". */
    statLines: readonly string[];
    signature: EquipmentSignatureInfo | null;
    /** Effect lines, heal lines or the description: whichever the piece has. */
    lines: readonly string[];
    /** The worn pieces a full slot could give up; null when a place is free. */
    inPlaceOf: readonly DisplacedChoice[] | null;
    /** True when there is more than one to choose from. */
    canChoose: boolean;
    /** Stats, a signature and set counts that go down. */
    losses: readonly string[];
    /** One line per set whose worn or open pieces would not count. */
    noKeyLines: readonly string[];
    action: { kind: 'wear' | 'unequip' | 'drink'; label: string } | null;
    /** The relic position to wear into; undefined leaves it to the engine. */
    position: number | undefined;
    canDiscard: boolean;
}

/** The window while a piece is open. */
export interface SatchelPreview {
    /** The body as it would be: a copy wearing a carried piece, or the player as is for a worn one. */
    player: Character;
    /** The open piece's pane. */
    row: DockRowId;
}

interface Wear {
    after: Character;
    displaced: Equipment | null;
    position: number | undefined;
    row: DockRowId;
}

const RELIC_ROWS = LOADOUT_ROWS.filter((row) => row.key === 'relic');

function relicsFull(player: Character): boolean {
    return RELIC_ROWS.every((row) => wornAtRow(player.equipment, row) !== null);
}

/**
 * The relic position to ask for. With three worn it is the one the player gives
 * up, else the picked pane; with a place free only an empty picked pane is
 * asked for, so nothing comes off while there is room.
 */
function wearPosition(player: Character, item: Equipment, picks: SatchelPanelPicks): number | undefined {
    if (item.slot !== 'relic') return undefined;
    const picked = rowRelicPosition(picks.pickedRow);
    if (relicsFull(player)) return rowRelicPosition(picks.givenUpRow) ?? picked;
    if (picked === undefined) return undefined;
    return wornAtRow(player.equipment, RELIC_ROWS[picked]) === null ? picked : undefined;
}

function rowWearing(player: Character, itemId: string): DockRowId {
    return LOADOUT_ROWS.find((row) => wornAtRow(player.equipment, row)?.id === itemId)?.id ?? 'weapon';
}

/** The wear the button would do, run on a copy of the player. */
function wear(player: Character, item: Equipment, picks: SatchelPanelPicks): Wear {
    const position = wearPosition(player, item, picks);
    const { item: displaced, index } = displacedBy(player, item, position === undefined ? undefined : { position });
    const after = equipItem(player, item, index === null ? undefined : { position: index });
    return { after, displaced, position, row: rowWearing(after, item.id) };
}

function takeOff(player: Character, item: Equipment): Character {
    const index = item.slot === 'relic'
        ? player.equipment.relics.findIndex((relic) => relic?.id === item.id)
        : undefined;
    return unequipItem(player, item.slot, index);
}

/** The five pieces of a set in the window's order: weapon, three relics, armor. */
function setPieces(laneId: string): Equipment[] {
    const inSet = (piece: Equipment) => pieceSet(piece) === laneId;
    const gear = (slot: Equipment['slot']) => equipmentLibrary.filter((piece) => piece.slot === slot && inSet(piece));
    return [...gear('weapon'), ...relicLibrary.filter(inSet), ...gear('armor')];
}

function placesOf(shown: Character, item: Equipment, laneId: string, wearing: boolean): SetPlace[] {
    return setPieces(laneId).map((piece) => {
        const open = piece.id === item.id;
        const state: SetPlaceState = open && wearing ? 'now'
            : isWornId(shown.equipment, piece.id) ? 'worn'
            : findOwnedEquipment(shown, piece.id) !== null ? 'carried'
            : 'missing';
        return { itemId: piece.id, name: piece.name, sub: slotSubLabel(piece.slot), state, open };
    });
}

/** The stats and the signature a change costs, then every set count it drops. */
function lossesOf(player: Character, after: Character, item: Equipment, against: Equipment | null): string[] {
    const delta = computeEquipDelta(item, against, player);
    const counted = new Map(wornSets(after).map((set) => [set.laneId, set.worn]));
    return [
        ...delta.stats.filter((s) => s.delta < 0).map((s) => statLine(s.stat, s.delta)),
        ...delta.signatures.lost.map((s) => losesLine(s.name ?? s.id)),
        ...wornSets(player)
            .filter((set) => (counted.get(set.laneId) ?? 0) < set.worn)
            .map((set) => setDropLine(set.name, set.worn, counted.get(set.laneId) ?? 0)),
    ];
}

/** Weapons and armor that stop counting, and the open piece when it does not count, worn or about to be. */
function noKeyLinesOf(player: Character, after: Character, item: Equipment): string[] {
    const counts = (body: Character, laneId: string | null) => wornSets(body).some((set) => set.laneId === laneId);
    const uncounted = [after.equipment.weapon, after.equipment.armor].filter((piece): piece is Equipment => {
        if (!piece) return false;
        const laneId = pieceSet(piece);
        if (laneId === null || counts(after, laneId)) return false;
        return piece.id === item.id || counts(player, laneId);
    });
    // A worn open piece is off in `after`, so what it does now is asked of the player.
    const idle = isWornId(player.equipment, item.id) && item.slot !== 'relic' && !counts(player, pieceSet(item))
        ? itemSetLines(player, item)?.line ?? []
        : [];
    return [...new Set([idle, uncounted.flatMap((piece) => itemSetLines(after, piece)?.line ?? [])].flat())];
}

function equipmentPanel(state: GameStore, item: Equipment, picks: SatchelPanelPicks): SatchelPanelViewModel {
    const { player } = state;
    const worn = isWornId(player.equipment, item.id);
    const change: Wear = worn
        ? { after: takeOff(player, item), displaced: null, position: undefined, row: rowWearing(player, item.id) }
        : wear(player, item, picks);
    const { after, displaced } = change;
    // The body that wears the piece: its signature reads the stats it would fight with.
    const shown = worn ? player : after;
    const detail = selectEquipmentDetailViewModel({ ...state, player: shown }, item.id);
    const laneId = pieceSet(item);
    const rows = item.slot === 'relic' ? RELIC_ROWS : LOADOUT_ROWS.filter((row) => row.key === item.slot);
    const inPlaceOf = displaced === null ? null : rows.flatMap((row): DisplacedChoice[] => {
        const piece = wornAtRow(player.equipment, row);
        if (piece === null) return [];
        return [{ row: row.id, itemId: piece.id, name: piece.name, sub: slotSubLabel(piece.slot), picked: row.id === change.row }];
    });
    const signature = detail?.signature ?? null;
    const effect = detail?.effect ?? null;

    return freezeViewModel({
        itemId: item.id,
        name: item.name,
        category: 'equipment' as const,
        sub: slotSubLabel(item.slot),
        set: laneId === null ? null : {
            heading: setHeading(getCardLane(laneId)?.name ?? laneId),
            places: placesOf(shown, item, laneId, !worn),
        },
        statLines: (item.statModifiers ?? []).map((mod) => statLine(mod.stat, mod.value)),
        signature,
        lines: effect ?? (signature === null ? [item.description] : []),
        inPlaceOf,
        canChoose: (inPlaceOf?.length ?? 0) > 1,
        losses: lossesOf(player, after, item, worn ? item : displaced),
        noKeyLines: noKeyLinesOf(player, after, item),
        action: worn
            ? { kind: 'unequip' as const, label: 'Unequip' }
            : { kind: 'wear' as const, label: item.grantsSignature ? 'Wear' : 'Equip' },
        position: change.position,
        // A worn piece comes off first: dropping it here would leave it worn and not held.
        canDiscard: !worn,
    });
}

function otherPanel(player: Character, item: Item): SatchelPanelViewModel {
    const phial = isConsumable(item);
    return freezeViewModel({
        itemId: item.id,
        name: item.name,
        category: phial ? 'consumable' as const : isQuestItem(item) ? 'quest' as const : 'material' as const,
        sub: null,
        set: null,
        statLines: [],
        signature: null,
        lines: phial ? [item.description, ...phialLines(player, item)] : [item.description],
        inPlaceOf: null,
        canChoose: false,
        losses: [],
        noKeyLines: [],
        action: phial ? { kind: 'drink' as const, label: 'Drink' } : null,
        position: undefined,
        canDiscard: !isQuestItem(item),
    });
}

function ownedItem(player: Character, itemId: string): Item | null {
    return player.inventory.find((item) => item.id === itemId) ?? findOwnedEquipment(player, itemId);
}

/** The panel for one item, or null when the player no longer has it. */
export function selectSatchelPanel(
    state: GameStore,
    itemId: string,
    picks: SatchelPanelPicks = {},
): SatchelPanelViewModel | null {
    const item = ownedItem(state.player, itemId);
    if (item === null) return null;
    return isEquipment(item) ? equipmentPanel(state, item, picks) : otherPanel(state.player, item);
}

/** What the window shows while a weapon, armor or relic is open; null for anything else. */
export function selectSatchelPreview(
    player: Character,
    itemId: string,
    picks: SatchelPanelPicks = {},
): SatchelPreview | null {
    const item = ownedItem(player, itemId);
    if (item === null || !isEquipment(item)) return null;
    if (isWornId(player.equipment, item.id)) return { player, row: rowWearing(player, item.id) };
    const { after, row } = wear(player, item, picks);
    return { player: after, row };
}
