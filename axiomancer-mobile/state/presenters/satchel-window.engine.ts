/**
 * The satchel window as the screen draws it: one pane for each worn position,
 * the glass each takes, and a line for each set that counts. Which sets count
 * and their glass come from `lane-set.engine`; the worn pieces from the loadout
 * rows. Pure: a player in, view data out, so a preview is this same function
 * over a copy of the player with the piece worn.
 */

import { getCardLane, type Character, type EquipmentSlot } from '@mechanics';

import { laneSign } from '@/components/icons/lane-signs';
import type { AxmIconName } from '@/components/icons/icon-registry';
import { HUE } from '@/theme/axm';

import { slotSubLabel } from './inventory.engine';
import { pieceSet, wornSets } from './lane-set.engine';
import { LOADOUT_ROWS, wornAtRow, type DockRowId } from './loadout';
import type { SatchelPreview } from './satchel-panel.engine';

/** Why a pane has its glass: nothing worn, no set, a set that does not count yet, or one that does. */
export type PaneLight = 'empty' | 'clear' | 'dark' | 'set';

export interface SatchelPane {
    id: DockRowId;
    key: EquipmentSlot;
    /** The position's name as a screen reader says it ("RELIC II"). */
    label: string;
    /** The kind printed at the foot of the pane ("Relic"). */
    kindLabel: string;
    item: { id: string; name: string; sub: string } | null;
    /** The piece's set, counted or not; null for a piece in none, and for an empty pane. */
    setName: string | null;
    sign: AxmIconName | null;
    light: PaneLight;
    glass: string;
}

export interface SatchelSetLine {
    laneId: string;
    name: string;
    sign: AxmIconName | null;
    /** "2 of 5" */
    count: string;
    a11yLabel: string;
}

export interface SatchelWindowViewModel {
    /** Weapon, the three relics, armor: the order they stand in. */
    panes: readonly SatchelPane[];
    /** The sets that count, most pieces first; in a preview, then any it would stop counting. */
    sets: readonly SatchelSetLine[];
    emptyLabel: string;
    /** The open piece's pane, outlined; null while no piece is open. */
    previewRow: DockRowId | null;
}

/** The panes left to right; `LOADOUT_ROWS` keeps its own order for the SELF sheet. */
const PANE_ORDER: readonly DockRowId[] = ['weapon', 'relic-0', 'relic-1', 'relic-2', 'armor'];

const EMPTY_LABEL = 'Empty';

/**
 * The window for a player, or for the body a preview would leave. In a preview
 * the open piece's pane is marked, and a set the swap would stop counting keeps
 * its line at none, so the drop is seen.
 */
export function selectSatchelWindow(player: Character, preview: SatchelPreview | null = null): SatchelWindowViewModel {
    const shown = preview?.player ?? player;
    const counted = wornSets(shown);
    const dropped = wornSets(player)
        .filter((before) => !counted.some((set) => set.laneId === before.laneId))
        .map((set) => ({ ...set, worn: 0 }));
    const panes = PANE_ORDER.map((id): SatchelPane => {
        const row = LOADOUT_ROWS.find((r) => r.id === id)!;
        const piece = wornAtRow(shown.equipment, row);
        const laneId = piece === null ? null : pieceSet(piece);
        const set = counted.find((s) => s.laneId === laneId);
        const light: PaneLight = piece === null ? 'empty' : laneId === null ? 'clear' : set ? 'set' : 'dark';
        const glass = set ? set.glass : { empty: HUE.glassEmpty, clear: HUE.glassClear, dark: HUE.glassDark, set: HUE.glassClear }[light];
        return {
            id,
            key: row.key,
            label: row.dockLabel,
            kindLabel: slotSubLabel(row.key),
            item: piece === null ? null : { id: piece.id, name: piece.name, sub: slotSubLabel(piece.slot) },
            setName: laneId === null ? null : getCardLane(laneId)?.name ?? null,
            sign: laneId === null ? null : laneSign(laneId),
            light,
            glass,
        };
    });
    return {
        panes,
        sets: [...counted, ...dropped].map(({ laneId, name, worn, total }) => ({
            laneId,
            name,
            sign: laneSign(laneId),
            count: `${worn} of ${total}`,
            a11yLabel: `${name} set, ${worn} of ${total} worn`,
        })),
        emptyLabel: EMPTY_LABEL,
        previewRow: preview?.row ?? null,
    };
}
