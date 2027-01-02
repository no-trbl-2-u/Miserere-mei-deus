import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, useWindowDimensions } from 'react-native';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';
import { useSlateOn, useTheme } from '@/theme/slate';
import { ScreenBg } from '@/components/ScreenBg';
import { SlateHead } from '@/components/deck/SlateHead';
import { SlateScene } from '@/components/people/SlateScene';
import { SlateText } from '@/components/slate';
import { InventoryTabs } from '@/components/inventory/InventoryTabs';
import { ItemGrid } from '@/components/inventory/ItemGrid';
import { SatchelPanel, SHORT_WINDOW } from '@/components/inventory/SatchelPanel';
import { SatchelWindow } from '@/components/inventory/SatchelWindow';
import { SetRow } from '@/components/inventory/SetRow';
import { useDiscardAsk } from '@/components/inventory/useDiscardAsk';
import { useDockDrag } from '@/components/inventory/useDockDrag';
import { usePanelBack } from '@/components/inventory/usePanelBack';
import {
    applyDockDrop,
    dockDragPayloadForItem,
    dockDragPayloadForRow,
    type DockLoadoutDrop,
} from '@/state/presenters/inventory.drag';
import { useGameActions, useGameState, useGameStore } from '@/state/GameStoreProvider';
import {
    selectInventoryViewModel,
    type DockRowId,
    type InventoryItemRow,
    type InventoryTab,
    type SetFilter,
} from '@/state/presenters/inventory.engine';
import { selectSatchelPanel, selectSatchelPreview } from '@/state/presenters/satchel-panel.engine';
import { selectSatchelWindow } from '@/state/presenters/satchel-window.engine';

export default function InventoryScreen() {
    const styles = useStyles();
    const slate = useSlateOn();
    const { gold } = useTheme();
    const short = useWindowDimensions().height < SHORT_WINDOW;
    const [activeTab, setActiveTab] = useState<InventoryTab>('equipment');
    // The set row's pick. It holds together with a picked row below.
    const [setFilter, setSetFilter] = useState<SetFilter>('all');
    // The piece open in the panel, and the worn relic the player chose to give
    // up for it. While one is open the window shows the body as it would be.
    const [openItemId, setOpenItemId] = useState<string | null>(null);
    const [givenUpRow, setGivenUpRow] = useState<DockRowId | null>(null);
    // One tap on Discard asks; the next one on it destroys.
    const discard = useDiscardAsk(openItemId);
    const { disarm } = discard;
    const openItem = useCallback((itemId: string) => {
        disarm();
        // Held again on its own previewed pane, the open piece keeps its choice.
        if (itemId === openItemId) return;
        setOpenItemId(itemId);
        setGivenUpRow(null);
    }, [openItemId, disarm]);
    const closePanel = useCallback(() => setOpenItemId(null), []);
    usePanelBack(openItemId !== null, closePanel);
    // Tap a window pane (weapon, armor or one relic position) to filter the sack
    // to pieces that fit it. selectedRow === null when no row is picked;
    // picking a row goes back to the gear. Re-tapping the same row
    // clears the pick. A relic goes into the picked row when that is empty, or
    // takes its place when all three are worn; while another is free, it fills that.
    const [selectedRow, setSelectedRow] = useState<DockRowId | null>(null);
    // Anything but gear clears both filters; picking a set goes back to the gear.
    const onTabPress = useCallback((tab: InventoryTab) => {
        setActiveTab(tab);
        setOpenItemId(null);
        if (tab !== 'equipment') {
            setSelectedRow(null);
            setSetFilter('all');
        }
    }, []);
    const onSelectSet = useCallback((key: SetFilter) => {
        setSetFilter(key);
        setActiveTab('equipment');
        setOpenItemId(null);
    }, []);

    // Subscribe to `player` so the screen re-renders on inventory changes.
    // The selector pattern (`useGameState(s => selectVM(s, localUi))`) breaks
    // referential equality because `freezeViewModel` returns a fresh object
    // each call; rebuilding the VM in `useMemo` keyed by `player` avoids the
    // resulting re-render loop.
    const player = useGameState((s) => s.player);
    const store = useGameStore();
    const actions = useGameActions();

    const vm = useMemo(
        () => selectInventoryViewModel(store.getState(), { activeTab, selectedRow, setFilter }),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [store, activeTab, selectedRow, setFilter, player],
    );
    // The presenter moves off a tab that has gone; keep that choice, so the
    // tab coming back does not take the selection with it.
    if (vm.activeTab !== activeTab) setActiveTab(vm.activeTab);
    if (vm.setRow.selected !== setFilter) setSetFilter(vm.setRow.selected);

    const picks = useMemo(() => ({ pickedRow: selectedRow, givenUpRow }), [selectedRow, givenUpRow]);
    const panel = useMemo(
        () => (openItemId === null ? null : selectSatchelPanel(store.getState(), openItemId, picks)),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [store, openItemId, picks, player],
    );
    // A piece the player no longer has closes its panel.
    if (openItemId !== null && panel === null) setOpenItemId(null);
    const preview = useMemo(
        () => (openItemId === null ? null : selectSatchelPreview(player, openItemId, picks)),
        [openItemId, picks, player],
    );
    const windowVm = useMemo(() => selectSatchelWindow(player, preview), [player, preview]);
    const previewedRow = preview !== null && preview.player !== player ? preview.row : null;

    // The open piece's own pane closes the panel and keeps the pick; any other
    // pane is a filter, and closes it too. A picked pane reports null.
    const onSelectRow = useCallback((id: DockRowId | null) => {
        setOpenItemId(null);
        if (preview !== null && (id ?? selectedRow) === preview.row) return;
        setSelectedRow(id);
        if (id !== null) setActiveTab('equipment');
    }, [preview, selectedRow]);

    const onPanelAction = useCallback(() => {
        if (panel === null || panel.action === null) return;
        if (panel.action.kind === 'drink') {
            actions.useItem(panel.itemId);
        } else if (panel.action.kind === 'wear') {
            actions.equipItem(panel.itemId, panel.position);
            setSelectedRow(null);
        } else {
            actions.unequipItem(panel.itemId);
        }
        setOpenItemId(null);
    }, [actions, panel]);

    const onDiscard = useCallback(() => {
        if (panel === null) return;
        // Gear is asked about; a phial goes at once.
        if (panel.category === 'equipment' && !discard.asking) {
            discard.ask();
            return;
        }
        actions.dropItem(panel.itemId);
        setOpenItemId(null);
    }, [actions, panel, discard]);

    const onGiveUp = useCallback((row: DockRowId) => {
        disarm();
        setGivenUpRow(row);
    }, [disarm]);

    // Drag and drop: a drop that changes the loadout goes through the same
    // actions as the tap paths (a drop on a row wears into that row; a drag
    // between relic rows moves, swapping when full; a drop on the satchel list
    // takes the piece off). A refusal stays inside the controller, which
    // outlines the pane and shows the reason under the window.
    const onDrop = useCallback((outcome: DockLoadoutDrop) => {
        applyDockDrop(actions, outcome);
        setOpenItemId(null);
    }, [actions]);
    const { drag, ghost } = useDockDrag({ onDrop });
    const { register, gestureFor } = drag;
    const getRowPayload = useCallback(
        (id: DockRowId) => {
            disarm();
            // The previewed pane shows a piece that is not worn: nothing to drag.
            return id === previewedRow ? null : dockDragPayloadForRow(store.getState().player, id);
        },
        [store, previewedRow, disarm],
    );
    const itemGesture = useCallback(
        (item: InventoryItemRow) => item.category === 'equipment'
            ? gestureFor(`item-${item.id}`, () => dockDragPayloadForItem(store.getState().player, item.id), 'tile')
            : undefined,
        [gestureFor, store],
    );
    const registerOrigin = useCallback((node: View | null) => register('origin', node), [register]);
    const registerSatchel = useCallback((node: View | null) => register('satchel', node), [register]);

    // "75 SHILLINGS": the count large, the unit in the face's small capitals.
    const [purseCount, purseUnit = ''] = vm.purseLine.split(' ');

    const page = (
        <>
            {/* While Discard is asking, a tap that no control takes lands here and puts it away. */}
            <View
                style={styles.frame}
                ref={registerOrigin}
                collapsable={false}
                onStartShouldSetResponder={() => discard.asking}
                onResponderRelease={disarm}
                testID="satchel-frame"
            >
            {slate ? (
                <SlateHead style={[styles.slateHeader, short && styles.slateHeaderShort]} testID="satchel-slate-head">
                    <SlateText role="title" size={28}>Satchel</SlateText>
                    <SlateText role="eyebrow" style={styles.slatePurse} numberOfLines={1} adjustsFontSizeToFit testID="satchel-purse">
                        <SlateText role="bigNumber" size={22}>{purseCount}</SlateText>
                        {` ${purseUnit.toLowerCase()}`}
                    </SlateText>
                </SlateHead>
            ) : (
                <View style={styles.header}>
                    <Text style={styles.title}>Satchel</Text>
                    <Text style={styles.purse} numberOfLines={1} adjustsFontSizeToFit testID="satchel-purse">
                        <Text style={styles.purseCount}>{purseCount}</Text>
                        {` ${purseUnit.toLowerCase()}`}
                    </Text>
                </View>
            )}

            <SatchelWindow
                vm={windowVm}
                selectedRow={selectedRow}
                onSelectRow={onSelectRow}
                onShowItemDetail={openItem}
                drag={drag}
                getRowPayload={getRowPayload}
            />

            <SetRow
                options={vm.setRow.options}
                selected={vm.setRow.selected}
                onSelect={onSelectSet}
                dimmed={vm.setRow.dimmed}
            />
            {/* An open piece of gear takes the words' line too: its panel needs the room. */}
            {panel?.category !== 'equipment' && (
                <InventoryTabs tabs={vm.tabs} activeTab={vm.activeTab} onTabPress={onTabPress} />
            )}

            {/* The satchel list is a drop target: a worn piece let go here comes off. */}
            <View style={styles.satchel} ref={registerSatchel} collapsable={false} testID="satchel-drop-zone">
                {/* The grid stays mounted under an open panel, so it keeps its scroll. */}
                <View
                    style={[styles.satchel, panel !== null && styles.covered]}
                    pointerEvents={panel === null ? 'auto' : 'none'}
                    aria-hidden={panel !== null}
                    accessibilityElementsHidden={panel !== null}
                    importantForAccessibility={panel === null ? 'auto' : 'no-hide-descendants'}
                >
                    <ItemGrid
                        items={vm.items}
                        emptyMessage={vm.emptyMessage}
                        isEmpty={vm.isEmpty}
                        onItemTap={(itemId) => { if (!drag.suppressTap()) openItem(itemId); }}
                        itemGesture={itemGesture}
                    />
                </View>
                {panel !== null && (
                    <View style={styles.panel}>
                        <SatchelPanel
                            key={panel.itemId}
                            vm={panel}
                            onAction={onPanelAction}
                            onDiscard={onDiscard}
                            discardAsking={discard.asking}
                            onGiveUp={onGiveUp}
                            onClose={closePanel}
                        />
                    </View>
                )}
                {drag.satchelLit ? (
                    <View pointerEvents="none" style={[styles.satchelLit, slate && { borderColor: gold.fill }]} testID="satchel-drop-lit" />
                ) : null}
            </View>
            {ghost}
            </View>
        </>
    );

    // Non-scrolling page: the header, window and tabs stay fixed and only the
    // item list scrolls, inside its own panel.
    return slate
        ? <SlateScene screen="other">{page}</SlateScene>
        : <ScreenBg scrollable={false}>{page}</ScreenBg>;
}

const useStyles = makeStyles((AXM) => ({
    // The screen's own frame: the drag ghost is placed inside it.
    frame: { flex: 1 },
    satchel: { flex: 1 },
    slateHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', columnGap: 12, paddingTop: 8, paddingBottom: 14 },
    slatePurse: { flexShrink: 1 },
    slateHeaderShort: { marginTop: 0, paddingTop: 3, paddingBottom: 8 },
    covered: { opacity: 0 },
    panel: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 },
    // Lit while a worn piece is dragged: letting it go here takes it off.
    satchelLit: {
        position: 'absolute',
        top: 8,
        bottom: 8,
        left: 10,
        right: 10,
        borderWidth: 2,
        borderColor: AXM.sulfur,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'baseline',
        justifyContent: 'space-between',
        columnGap: 12,
        paddingHorizontal: 14,
        paddingTop: 8,
    },
    title: { fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 34, lineHeight: 41, color: AXM.parchment },
    purse: { flexShrink: 1, fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 15, color: AXM.bone },
    purseCount: { fontFamily: TYPE_ROLES.bigNumber.fontFamily, fontSize: 22, color: AXM.parchment },
}));
