/**
 * The satchel window as the screen draws it: one pane for each worn position,
 * the glass each takes, and a line for each set that counts. Which sets count
 * and their glass come from `lane-set.engine`; the worn pieces from the loadout
 * rows. Pure: a player in, view data out, so a preview is this same function
 * over a copy of the player with the piece worn.
 */

import { getCardLane, type Character, type EquipmentSlot } from '@mechanics';

import { setSign } from '@/components/icons/set-signs';
import type { AxmIconName } from '@/components/icons/icon-registry';
import { HUE } from '@/theme/axm';

import { slotSubLabel } from './inventory.engine';
import { pieceSet, wornSets } from './lane-set.engine';
import { LOADOUT_ROWS, wornAtRow, type DockRowId } from './loadout';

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
    /** The sets that count, most pieces first. */
    sets: readonly SatchelSetLine[];
    emptyLabel: string;
    /** The pane outlined as the one a preview changes; null outside a preview. */
    previewRow: DockRowId | null;
}

/** The panes left to right; `LOADOUT_ROWS` keeps its own order for the SELF sheet. */
const PANE_ORDER: readonly DockRowId[] = ['weapon', 'relic-0', 'relic-1', 'relic-2', 'armor'];

const EMPTY_LABEL = 'Empty';

export function selectSatchelWindow(player: Character, previewRow: DockRowId | null = null): SatchelWindowViewModel {
    const counted = wornSets(player);
    const panes = PANE_ORDER.map((id): SatchelPane => {
        const row = LOADOUT_ROWS.find((r) => r.id === id)!;
        const piece = wornAtRow(player.equipment, row);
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
            sign: laneId === null ? null : setSign(laneId),
            light,
            glass,
        };
    });
    return {
        panes,
        sets: counted.map(({ laneId, name, worn, total }) => ({
            laneId,
            name,
            sign: setSign(laneId),
            count: `${worn} of ${total}`,
            a11yLabel: `${name} set, ${worn} of ${total} worn`,
        })),
        emptyLabel: EMPTY_LABEL,
        previewRow,
    };
}
