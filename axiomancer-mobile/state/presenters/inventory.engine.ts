/**
 * Screen-level presenter for `app/(tabs)/inventory/index.tsx`.
 *
 * Drives the inventory view-model from `state.player.inventory`.
 * Items are grouped by engine category (Q1=A), stacks render as a single
 * row with a `quantity` (Q3=A), and the screen renders an empty-state
 * placeholder when the player carries nothing (Q4=A).
 *
 * Worn state is `player.equipment`, the loadout combat reads (through
 * `./loadout`); inventory order means nothing, so a carried relic may be
 * unworn. What is worn is the window's to show (`satchel-window.engine`).
 */

import {
    isConsumable,
    isEquipment,
    isMaterial,
    isQuestItem,
    armorLibrary,
    getCardLane,
    relicLibrary,
    weaponLibrary,
    type Character,
    type Equipment,
    type GameStore,
    type Item,
} from '@mechanics';
import { ownedSets, pieceSet } from './lane-set.engine';
import { NOTHING_FITS_MESSAGE, SET_ALL_WORN_MESSAGE } from './satchel-panel.copy';
import { laneSign } from '@/components/icons/lane-signs';
import type { AxmIconName } from '@/components/icons/icon-registry';

import { freezeViewModel } from './freeze';
import { getSignatureSkill } from '@mechanics';
import { equipmentEffectLine } from './equipment-effect-line';
import {
    isWornId,
    rowSlotKind,
    type DockRowId,
} from './loadout';

export type { DockRowId } from './loadout';

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export type InventoryCategory = 'equipment' | 'consumable' | 'material' | 'quest';
export type InventoryTab = InventoryCategory;
/** What the set row has picked: every piece, the pieces in no set, or a set's lane id. */
export type SetFilter = 'all' | 'none' | (string & {});

export interface SetRowOption {
    key: SetFilter;
    /** The word on a button with no sign. */
    label: string;
    a11yLabel: string;
    sign: AxmIconName | null;
}

export interface SetRowViewModel {
    /** All, No set, then each set the player holds a piece of, in registry order. */
    options: readonly SetRowOption[];
    /** Always one of `options` (defaults to `'all'`). */
    selected: SetFilter;
    /** True while the list is not gear: the row filters gear only. */
    dimmed: boolean;
}

export interface InventoryLocalUi {
    activeTab?: InventoryTab;
    /**
     * When set, the window pane (weapon, armor or one relic position) the user has
     * tapped to filter the sack to pieces that fit it. Only that row is picked,
     * and wearing from the sack goes into it. A picked row always lists gear
     * (it wins over a stale `activeTab`). `null` / omitted → no row picked.
     */
    selectedRow?: DockRowId | null;
    /** The set row's pick; it holds together with a picked row. */
    setFilter?: SetFilter;
}

export interface InventoryItemRow {
    /** Stable engine ID. */
    id: string;
    name: string;
    category: InventoryCategory;
    /** Slot label for equipment (`'Weapon'`, `'Armor'`, `'Relic'`), else `null`. */
    sub: string | null;
    /** Stack size — always 1 for non-stackable items. */
    quantity: number;
    /** The set a piece belongs to, or `null`. Optional (sparse): fixtures may omit it. */
    set?: { laneId: string; name: string } | null;
    /**
     * Always `null`: equipment (the signet relics) carries no rarity, so the
     * rarity-shine affordance renders "no shine".
     */
    rarity?: 'common' | 'uncommon' | 'rare' | 'unique' | null;
    /** The row's quick-action label: `WEAR` for a relic, `EQUIP`, or `USE`. */
    actionLabel: string;
    description: string;
    /** Whether the item can currently be used / equipped. */
    canUse: boolean;
    /** Whether the item can be discarded (`false` for quest items). */
    canDiscard: boolean;
    /**
     * The signature this signet relic grants (display name), or
     * `null` when the item is not a relic. Surfaced as a "grants <name>"
     * sub-label on equipment rows and in the worn dock. Optional (sparse):
     * the presenter always sets it, but fixtures may omit it.
     */
    grantsSignature?: string | null;
    /**
     * What a worn weapon or armor does, in one terse line (the shared
     * `equipmentEffectLine`), or `null` when the item has no effect.
     * Optional (sparse): fixtures may omit it.
     */
    effectLine?: string | null;
}

export interface InventoryTabRow {
    key: InventoryTab;
    label: string;
    count: number;
}

export interface InventoryViewModel {
    /** Tabs shown, in display order. Stuff is absent while none is held. */
    tabs: readonly InventoryTabRow[];
    /** Currently active tab, always one of `tabs` (defaults to `'equipment'`, the gear). */
    activeTab: InventoryTab;
    /** The row of sets above the tabs. */
    setRow: SetRowViewModel;
    /** Items filtered by the active tab (gear: by the picked row and set too), in display order. */
    items: readonly InventoryItemRow[];
    /** Currency the player carries (engine "shilling"). */
    shilling: number;
    /** The purse as the village prints it: "75 SHILLINGS" (no second currency mark). */
    purseLine: string;
    /** Label above the purse line. */
    purseLabel: string;
    /** True when the grid has nothing to list; the screen shows `emptyMessage`. */
    isEmpty: boolean;
    /** Why: the satchel is empty, a set is worn whole, or nothing fits the filter. */
    emptyMessage: string;
    /**
     * Display header above the category list (rendered uppercased by
     * the view). Lives on the presenter so the screen has no inline
     * ritual literal (Hard Rule #8).
     */
    sectionHeader: string;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const TAB_ORDER: readonly InventoryTab[] = [
    'equipment',
    'consumable',
    'material',
    'quest',
] as const;

/** Display strings for the inventory screen's chrome. */
// PURSE is the canonical money-container word (blacksmith/rest/village).
const SECTION_HEADER = 'SATCHEL · PURSE';
const PURSE_LABEL = 'PURSE';

const TAB_LABELS: Record<InventoryTab, string> = {
    // GEAR names the filter (equipment), not a state (equipped) the filter
    // does not apply.
    equipment: 'Gear',
    consumable: 'Phials',
    material: 'Stuff',
    quest: 'Sealed',
};

const ALL_SETS_LABEL = 'All';
const NO_SET_LABEL = 'No set';

const SLOT_LABELS: Record<Equipment['slot'], string> = {
    weapon: 'Weapon',
    armor: 'Armor',
    // One name on every surface: Weapon, Armor, Relic.
    relic: 'Relic',
};

const EMPTY_MESSAGE = 'nothing in the satchel.';


// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function presentationCategory(item: Item): InventoryCategory {
    if (isEquipment(item)) return 'equipment';
    if (isConsumable(item)) return 'consumable';
    if (isQuestItem(item)) return 'quest';
    return 'material';
}

/** The satchel's slot label for an equipment kind (`Weapon`, `Armor`, `Relic`). */
export function slotSubLabel(slot: Equipment['slot']): string {
    return SLOT_LABELS[slot];
}

function subFor(item: Item): string | null {
    if (isEquipment(item)) return SLOT_LABELS[item.slot] ?? null;
    return null;
}

function rarityFor(_item: Item): InventoryItemRow['rarity'] {
    // Equipment (the signet relics) carries no rarity, so no row has a shine.
    return null;
}

/** The display name of the signature a signet relic grants, or `null` for
 *  non-relic items. */
/** The verb that puts a relic on (T's word); other equipment keeps EQUIP. */
export const WEAR_LABEL = 'WEAR';

function actionLabelFor(item: Item): string {
    if (!isEquipment(item)) return 'USE';
    return item.grantsSignature ? WEAR_LABEL : 'EQUIP';
}

function grantsSignatureName(item: Item): string | null {
    if (!isEquipment(item) || !item.grantsSignature) return null;
    return getSignatureSkill(item.grantsSignature)?.name ?? null;
}

/** The terse effect line of a weapon or armor, or `null` for anything else. */
function effectLineFor(item: Item): string | null {
    return isEquipment(item) ? equipmentEffectLine(item.effect) : null;
}

function setFor(item: Item): InventoryItemRow['set'] {
    const laneId = isEquipment(item) ? pieceSet(item) : null;
    const lane = laneId === null ? undefined : getCardLane(laneId);
    return lane === undefined ? null : { laneId: lane.id, name: lane.name };
}

/** Each piece's place in its library, weapons first, then armor, then relics. */
const LIBRARY_PLACE: ReadonlyMap<string, number> = new Map(
    [...weaponLibrary, ...armorLibrary, ...relicLibrary].map((piece, i) => [piece.id, i]),
);
/** The grid's order of kinds; anything that is not gear comes after. */
const GRID_KINDS: readonly string[] = [SLOT_LABELS.weapon, SLOT_LABELS.armor, SLOT_LABELS.relic];

/**
 * The rows the satchel lists: what is carried, not worn (a worn piece is in
 * the window above). Weapons, then armor, then relics, each in library order;
 * everything else keeps the order it is held in.
 */
function carriedRows(rows: readonly InventoryItemRow[], worn: Character['equipment']): InventoryItemRow[] {
    const kind = (row: InventoryItemRow): number => {
        const i = row.sub === null ? -1 : GRID_KINDS.indexOf(row.sub);
        return i === -1 ? GRID_KINDS.length : i;
    };
    const place = (row: InventoryItemRow): number =>
        row.category === 'equipment' ? LIBRARY_PLACE.get(row.id) ?? LIBRARY_PLACE.size : 0;
    return rows
        .filter((row) => !isWornId(worn, row.id))
        .sort((a, b) => kind(a) - kind(b) || place(a) - place(b));
}

function quantityFor(item: Item): number {
    if (isConsumable(item) || isMaterial(item)) {
        // `?? 1` defends against fixtures that omit the engine-required
        // `quantity` field.
        return Math.max(1, Number(item.quantity ?? 1));
    }
    return 1;
}

function canUseFor(item: Item): boolean {
    return isConsumable(item) || isEquipment(item);
}

function canDiscardFor(item: Item): boolean {
    return !isQuestItem(item);
}

/**
 * Convert the raw engine inventory into display rows. Per Q3=A, items
 * with the same `id` collapse into a single row whose `quantity`
 * reflects the stack size.
 */
function buildRows(state: GameStore): InventoryItemRow[] {
    const inventory = state.player?.inventory ?? [];
    const rowsById = new Map<string, InventoryItemRow>();
    const order: string[] = [];
    for (const item of inventory) {
        const cat = presentationCategory(item);
        const existing = rowsById.get(item.id);
        if (existing !== undefined) {
            rowsById.set(item.id, {
                ...existing,
                quantity: existing.quantity + quantityFor(item),
            });
            continue;
        }

        const row: InventoryItemRow = {
            id: item.id,
            name: item.name,
            category: cat,
            sub: subFor(item),
            quantity: quantityFor(item),
            set: setFor(item),
            rarity: rarityFor(item),
            actionLabel: actionLabelFor(item),
            description: item.description,
            canUse: canUseFor(item),
            canDiscard: canDiscardFor(item),
            grantsSignature: grantsSignatureName(item),
            effectLine: effectLineFor(item),
        };
        rowsById.set(item.id, row);
        order.push(item.id);
    }

    return order.map((id) => rowsById.get(id)!);
}

function countByCategory(rows: readonly InventoryItemRow[]): Record<InventoryCategory, number> {
    const counts: Record<InventoryCategory, number> = {
        equipment: 0,
        consumable: 0,
        material: 0,
        quest: 0,
    };
    for (const row of rows) counts[row.category] += row.quantity;
    return counts;
}

function buildTabs(rows: readonly InventoryItemRow[]): InventoryTabRow[] {
    const counts = countByCategory(rows);
    return TAB_ORDER
        // The Stuff tab is left out while nothing of its kind is held.
        .filter((key) => key !== 'material' || counts.material > 0)
        .map((key) => ({
            key,
            label: TAB_LABELS[key],
            count: counts[key],
        }));
}

function filterRowsByTab(
    rows: readonly InventoryItemRow[],
    tab: InventoryTab,
): readonly InventoryItemRow[] {
    return rows.filter((r) => r.category === tab);
}

function readShilling(state: GameStore): number {
    // The engine canonical currency field is `Character.currency`
    // (engine type def `Character/types.d.ts:41`). "Shilling" is the
    // mobile chrome label for the same value — the VM field name +
    // the SHILLING screen literal carry the voice-register choice.
    const raw = Number(state.player.currency ?? 0);
    return Number.isFinite(raw) && raw >= 0 ? raw : 0;
}

function filterRowsBySlot(
    rows: readonly InventoryItemRow[],
    slot: Equipment['slot'],
): readonly InventoryItemRow[] {
    const targetSub = SLOT_LABELS[slot];
    return rows.filter((r) => r.category === 'equipment' && r.sub === targetSub);
}

function buildSetRow(player: Character, picked: SetFilter, dimmed: boolean): SetRowViewModel {
    const options: SetRowOption[] = [
        { key: 'all', label: ALL_SETS_LABEL, a11yLabel: ALL_SETS_LABEL, sign: null },
        { key: 'none', label: NO_SET_LABEL, a11yLabel: NO_SET_LABEL, sign: null },
        ...ownedSets(player).map(({ laneId, name }) => ({ key: laneId, label: name, a11yLabel: name, sign: laneSign(laneId) })),
    ];
    // A set whose last piece has gone falls back to All.
    const selected = options.some((o) => o.key === picked) ? picked : 'all';
    return { options, selected, dimmed };
}

/** The gear rows of the picked set; `'none'` keeps the pieces that belong to no set. */
function filterRowsBySet(
    rows: readonly InventoryItemRow[],
    inventory: readonly Item[],
    filter: SetFilter,
): readonly InventoryItemRow[] {
    if (filter === 'all') return rows;
    const setById = new Map(inventory.filter(isEquipment).map((item) => [item.id, pieceSet(item)]));
    const wanted = filter === 'none' ? null : filter;
    return rows.filter((r) => setById.get(r.id) === wanted);
}

// ---------------------------------------------------------------------------
// Public selector
// ---------------------------------------------------------------------------

export function selectInventoryViewModel(
    state: GameStore,
    localUi: InventoryLocalUi = {},
): InventoryViewModel {
    const inventory = state.player?.inventory ?? [];
    const selectedRow = localUi.selectedRow ?? null;
    const rows = carriedRows(buildRows(state), state.player.equipment);
    const tabs = buildTabs(rows);
    // A picked row lists gear, whatever tab was up; a picked tab that is no
    // longer shown falls back to the gear.
    const activeTab = selectedRow !== null
        ? 'equipment'
        : tabs.find((t) => t.key === localUi.activeTab)?.key ?? tabs[0].key;
    const onGear = activeTab === 'equipment';
    const setRow = buildSetRow(state.player, localUi.setFilter ?? 'all', !onGear);
    const slotRows = selectedRow === null
        ? filterRowsByTab(rows, activeTab)
        : filterRowsBySlot(rows, rowSlotKind(selectedRow));
    const items = onGear ? filterRowsBySet(slotRows, inventory, setRow.selected) : slotRows;
    // A set is worn whole when nothing of it is carried at all, whatever pane is picked.
    const setWornWhole = onGear && setRow.selected !== 'all' && setRow.selected !== 'none'
        && filterRowsBySet(rows, inventory, setRow.selected).length === 0;

    return freezeViewModel({
        tabs,
        activeTab,
        setRow,
        items,
        shilling: readShilling(state),
        purseLine: `${readShilling(state)} SHILLINGS`,
        purseLabel: PURSE_LABEL,
        isEmpty: items.length === 0,
        emptyMessage: rows.length === 0 ? EMPTY_MESSAGE
            : setWornWhole ? SET_ALL_WORN_MESSAGE
            : NOTHING_FITS_MESSAGE,
        sectionHeader: SECTION_HEADER,
    });
}
