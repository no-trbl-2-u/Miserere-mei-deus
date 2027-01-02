/**
 * The satchel window: five panes of stained glass, one for each worn position,
 * with a line under them for each set that counts.
 *
 * A tap picks a pane (a second tap clears it), a long press opens its piece,
 * and each pane is a drag and a drop target of the screen's drag controller.
 * The glass, arches and lead lines are drawn here; what stands in each pane
 * comes from `selectSatchelWindow`, so a previewed loadout is drawn by handing
 * in the view model of a copied player.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { FitText } from '@/components/FitText';
import { AxmIcon } from '@/components/icons/AxmIcon';
import { ItemGlyph } from '@/components/inventory/ItemCard';
import { SHORT_WINDOW } from '@/components/inventory/SatchelPanel';
import { useSlateInk } from '@/components/people/SlateScene';
import { SlatePanel } from '@/components/slate';
import type { DockDragController } from '@/components/inventory/useDockDrag';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTooltip } from '@/hooks/useTooltip';
import { resolveJuiceMode } from '@/lib/juice/instant';
import type { DockDragPayload } from '@/state/presenters/inventory.drag';
import type { DockRowId } from '@/state/presenters/loadout';
import type { SatchelPane, SatchelWindowViewModel } from '@/state/presenters/satchel-window.engine';
import { HUE, TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';
import { useSlateOn, useTheme } from '@/theme/slate';

/** The window's side margin and the lead between two panes (pt). */
const WINDOW_MARGIN = 8;
const PANE_GAP = 3;
/** The window stops growing here; a wider screen centres it. */
const WINDOW_MAX_WIDTH = 460;
/** Pane heights left to right: the middle stands tallest, the outer two shortest. */
const PANE_HEIGHTS = [224, 240, 256, 240, 224] as const;
/** The foot of a pane, where the name and the kind stand. */
const FOOT_HEIGHT = 62;
const ART_SIZE = 60;
const SIGN_SIZE = 15;
const NAME_SIZE = 13;
const NAME_FLOOR = 10;
const NAME_INSET = 2;
/** How long a pane takes to change from one piece to the next (ms). */
const FADE_MS = 180;

/** In slate the panes are set in a stone panel: its own margin and the room inside it. */
const SLATE_MARGIN = 2;
const SLATE_INSET = 14;

/** One pane's width (pt) for a viewport width; `side` is what is kept clear on each side. */
export function satchelPaneWidth(viewportWidth: number, side = WINDOW_MARGIN): number {
    const inner = Math.min(viewportWidth - side * 2, WINDOW_MAX_WIDTH);
    return Math.max(0, Math.floor((inner - PANE_GAP * 4) / 5));
}

/** The longest unbreakable run of a name: a line may break at a space or after a hyphen. */
export function longestNamePart(name: string): string {
    return name.split(/\s+|(?<=-)/).reduce((a, b) => (b.length > a.length ? b : a), '');
}

interface SatchelWindowProps {
    vm: SatchelWindowViewModel;
    /** The picked pane, or null. */
    selectedRow: DockRowId | null;
    onSelectRow: (id: DockRowId | null) => void;
    /** A long press on a filled pane asks the screen to open the piece. */
    onShowItemDetail?: (itemId: string) => void;
    /**
     * The screen's drag controller. With it, a filled pane can be dragged, every
     * pane is a drop target, panes that would take the piece in flight are
     * outlined, and a refused drop shows its pane and reason.
     */
    drag?: DockDragController;
    /** The drag a filled pane starts (read when the drag begins). */
    getRowPayload?: (id: DockRowId) => DockDragPayload | null;
}

interface PaneProps extends Omit<SatchelWindowProps, 'vm' | 'selectedRow'> {
    pane: SatchelPane;
    emptyLabel: string;
    width: number;
    height: number;
    selected: boolean;
    previewed: boolean;
}

/** The pointed arch over straight sides, as a path. */
function archPath(w: number, h: number, inset: number): string {
    const spring = w * 0.72;
    const [l, r, t, b] = [inset, w - inset, inset, h - inset];
    return `M${l} ${spring} Q${l} ${spring * 0.34} ${w / 2} ${t} Q${r} ${spring * 0.34} ${r} ${spring} V${b} H${l} Z`;
}

/** The glass, its lead lines and the lit roundel behind the art. */
function PaneGlass({ pane, width, height }: { pane: SatchelPane; width: number; height: number }) {
    const spring = width * 0.72;
    const foot = height - FOOT_HEIGHT;
    const middle = (spring + foot) / 2;
    const radius = Math.min(width / 2 - 1, ART_SIZE / 2 + 2);
    const lead = `M0 ${spring} H${width} M0 ${foot} H${width} M0 ${spring} L${width} ${foot} M${width} ${spring} L0 ${foot}`;
    return (
        <Svg width={width} height={height} style={fixedStyle}>
            <Path d={archPath(width, height, 0)} fill={pane.glass} />
            <Path d={lead} stroke={HUE.black} strokeOpacity={0.45} strokeWidth={1.5} fill="none" />
            <Path d={archPath(width, height, 0.75)} stroke={HUE.black} strokeOpacity={0.6} strokeWidth={1.5} fill="none" />
            {pane.item === null ? (
                <Circle cx={width / 2} cy={middle} r={radius - 3} stroke={HUE.white} strokeOpacity={0.3} strokeWidth={1} strokeDasharray="3 4" fill="none" />
            ) : (
                <Circle
                    cx={width / 2}
                    cy={middle}
                    r={radius}
                    fill={HUE.white}
                    fillOpacity={pane.light === 'dark' ? 0.04 : 0.2}
                    stroke={HUE.black}
                    strokeOpacity={0.6}
                    strokeWidth={2}
                />
            )}
        </Svg>
    );
}

const fixedStyle = { position: 'absolute', left: 0, top: 0 } as const;

interface FaceProps {
    pane: SatchelPane;
    emptyLabel: string;
    width: number;
    height: number;
}

/** What stands in a pane: its glass, sign, piece, name and kind. A `leaving` face is the old one on its way out. */
function PaneFace({ pane, emptyLabel, width, height, leaving = false }: FaceProps & { leaving?: boolean }) {
    const styles = useStyles();
    const AXM = usePalette();
    // The glass keeps its colours; its words and sign take the theme's light ink.
    const ink = useSlateInk()?.ground;
    const { item } = pane;
    const dim = pane.light === 'dark';
    const spring = width * 0.72;
    const middle = (spring + height - FOOT_HEIGHT) / 2;
    return (
        <>
            <PaneGlass pane={pane} width={width} height={height} />
            {pane.sign !== null && (
                <View style={[styles.sign, { left: width / 2 - 11, top: spring * 0.66 - 11 }]} testID={leaving ? undefined : `pane-sign-${pane.id}`}>
                    <AxmIcon name={pane.sign} size={SIGN_SIZE} color={ink?.words.color ?? AXM.parchment} />
                </View>
            )}
            {item !== null && (
                <View
                    style={[styles.art, { top: middle - ART_SIZE / 2, left: (width - ART_SIZE) / 2 }, dim && styles.dim]}
                    pointerEvents="none"
                >
                    <ItemGlyph category="equipment" sub={item.sub} itemId={item.id} size={ART_SIZE} ink={ink?.words.color} />
                </View>
            )}
            <View style={styles.foot}>
                <View style={styles.nameBox}>
                    {item !== null ? (
                        <FitText
                            text={item.name}
                            fitText={longestNamePart(item.name)}
                            style={[styles.name, ink?.words]}
                            nominal={NAME_SIZE}
                            floor={NAME_FLOOR}
                            numberOfLines={3}
                            testID={leaving ? undefined : `pane-name-${pane.id}`}
                        />
                    ) : (
                        <Text style={[styles.name, styles.emptyName, ink?.words]} testID={leaving ? undefined : `pane-name-${pane.id}`}>{emptyLabel}</Text>
                    )}
                </View>
                <Text style={[styles.kind, ink?.words]} numberOfLines={1}>{pane.kindLabel}</Text>
            </View>
        </>
    );
}

/** Two faces that look the same share a key, so only a change of piece or glass fades. */
function faceKey(pane: SatchelPane): string {
    return `${pane.item?.id ?? ''}|${pane.glass}`;
}

/** The old face laid over the new one, fading out, then gone. */
function LeavingFace({ onGone, ...face }: FaceProps & { onGone: () => void }) {
    const opacity = useSharedValue(1);
    useEffect(() => {
        // The caller has already asked about reduced motion, the player's own setting included.
        opacity.value = withTiming(0, { duration: FADE_MS, reduceMotion: ReduceMotion.Never });
        const timer = setTimeout(onGone, FADE_MS);
        return () => clearTimeout(timer);
    }, [opacity, onGone]);
    const fade = useAnimatedStyle(() => ({ opacity: opacity.value }));
    return (
        <Animated.View
            style={[fixedStyle, { width: face.width, height: face.height }, fade]}
            pointerEvents="none"
            aria-hidden
            importantForAccessibility="no-hide-descendants"
            testID={`pane-leaving-${face.pane.id}`}
        >
            <PaneFace {...face} leaving />
        </Animated.View>
    );
}

/** The face the pane showed before this one while it fades, or null. */
function useLeavingFace(pane: SatchelPane): [SatchelPane | null, () => void] {
    const instant = resolveJuiceMode({ reducedMotion: useReducedMotion() }) === 'instant';
    const [shown, setShown] = useState(pane);
    const [leaving, setLeaving] = useState<SatchelPane | null>(null);
    if (faceKey(shown) !== faceKey(pane)) {
        setShown(pane);
        setLeaving(instant ? null : shown);
    }
    return [leaving, useCallback(() => setLeaving(null), [])];
}

function Pane({
    pane, emptyLabel, width, height, selected, previewed, onSelectRow, onShowItemDetail, drag, getRowPayload,
}: PaneProps) {
    const AXM = usePalette();
    const tooltip = useTooltip();
    const paneRef = useRef<View | null>(null);
    const lit = drag?.litRows.has(pane.id) ?? false;
    const refused = drag?.refusal?.row === pane.id;
    const slate = useSlateOn();
    const theme = useTheme();
    // In slate gold marks the pane picked and the panes that would take a piece.
    const colors = slate
        ? { refused: theme.bars.foe, lit: theme.gold.fill, picked: selected ? theme.gold.fill : theme.inks.ground.words }
        : { refused: AXM.blood, lit: AXM.sulfur, picked: AXM.parchment };
    const outline = refused ? colors.refused : lit ? colors.lit : selected || previewed ? colors.picked : null;
    const { item } = pane;
    const [leaving, clearLeaving] = useLeavingFace(pane);

    // A press that is a drag's own release is not a tap.
    const released = () => drag?.suppressTap() ?? false;
    const touchable = (
        <TouchableOpacity
            ref={paneRef}
            accessibilityRole="button"
            accessibilityLabel={`${pane.label} slot, ${item ? item.name : 'empty'}${pane.setName ? `, ${pane.setName} set` : ''}`}
            accessibilityHint={item ? 'hold to inspect this item' : 'hold to read slot description'}
            accessibilityState={{ selected }}
            onPress={() => { if (!released()) onSelectRow(selected ? null : pane.id); }}
            onLongPress={() => {
                if (released()) return;
                if (item !== null && onShowItemDetail !== undefined) onShowItemDetail(item.id);
                else tooltip.show({ kind: 'slot', id: pane.key, anchorRef: paneRef });
            }}
            style={{ width, height }}
            testID={`dock-slot-${pane.id}`}
        >
            <PaneFace pane={pane} emptyLabel={emptyLabel} width={width} height={height} />
            {leaving !== null && (
                <LeavingFace
                    key={faceKey(leaving)}
                    pane={leaving}
                    emptyLabel={emptyLabel}
                    width={width}
                    height={height}
                    onGone={clearLeaving}
                />
            )}
            {outline !== null && (
                <Svg width={width} height={height} style={fixedStyle}>
                    <Path d={archPath(width, height, 1.25)} stroke={outline} strokeWidth={2.5} fill="none" testID={`pane-outline-${pane.id}`} />
                </Svg>
            )}
        </TouchableOpacity>
    );

    if (drag === undefined) return touchable;
    const view = (
        <View ref={(node) => drag.register(pane.id, node)} collapsable={false}>{touchable}</View>
    );
    if (item === null || getRowPayload === undefined) return view;
    return (
        <GestureDetector gesture={drag.gestureFor(pane.id, () => getRowPayload(pane.id), 'row')}>
            {view}
        </GestureDetector>
    );
}

/**
 * The window, its set lines and a refused drop's reason.
 *
 * Inputs: `vm` (`selectSatchelWindow`), the picked pane and its press handlers,
 * and optionally the drag controller. Outputs: the view.
 */
export function SatchelWindow({ vm, selectedRow, onSelectRow, ...rest }: SatchelWindowProps) {
    const styles = useStyles();
    const AXM = usePalette();
    const { width: viewportWidth, height: viewportHeight } = useWindowDimensions();
    // The stone takes height a short screen needs for the list under it.
    const short = viewportHeight < SHORT_WINDOW;
    const slate = useSlateOn();
    const ink = useSlateInk()?.ground;
    const paneWidth = satchelPaneWidth(viewportWidth, slate ? SLATE_MARGIN + SLATE_INSET : WINDOW_MARGIN);
    const refusal = rest.drag?.refusal;

    const panes = (
            <View style={styles.panes}>
                {vm.panes.map((pane, i) => (
                    <Pane
                        key={pane.id}
                        {...rest}
                        pane={pane}
                        emptyLabel={vm.emptyLabel}
                        width={paneWidth}
                        height={PANE_HEIGHTS[i]}
                        selected={selectedRow === pane.id}
                        previewed={vm.previewRow === pane.id}
                        onSelectRow={onSelectRow}
                    />
                ))}
            </View>
    );

    return (
        <View style={[styles.window, slate && styles.slateWindow, slate && short && styles.slateWindowShort]} testID="satchel-window">
            {slate ? <SlatePanel style={[styles.slatePanel, short && styles.slatePanelShort]} testID="satchel-window-stone">{panes}</SlatePanel> : panes}
            {vm.sets.length > 0 && (
                <View style={styles.sets}>
                    {vm.sets.map((set) => (
                        <View key={set.laneId} style={styles.set} accessible accessibilityLabel={set.a11yLabel} testID={`satchel-set-${set.laneId}`}>
                            {set.sign !== null && <AxmIcon name={set.sign} size={14} color={ink?.words.color ?? AXM.parchment} />}
                            <Text style={[styles.setText, ink?.words]}>
                                {`${set.name} `}
                                <Text style={styles.setCount}>{set.count}</Text>
                            </Text>
                        </View>
                    ))}
                </View>
            )}
            {refusal ? (
                <Text key={refusal.n} style={[styles.refusal, ink?.words]} accessibilityLiveRegion="assertive" testID="dock-drop-refusal">
                    {refusal.line}
                </Text>
            ) : null}
        </View>
    );
}

const useStyles = makeStyles((AXM) => ({
    window: { marginHorizontal: WINDOW_MARGIN, marginTop: 6, marginBottom: 4 },
    slateWindow: { marginHorizontal: SLATE_MARGIN },
    slatePanel: { paddingHorizontal: SLATE_INSET, paddingTop: 10, paddingBottom: 13 },
    slatePanelShort: { paddingTop: 5, paddingBottom: 8 },
    slateWindowShort: { marginTop: 1, marginBottom: 0 },
    panes: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: PANE_GAP },
    sign: {
        position: 'absolute',
        width: 22,
        height: 22,
        borderRadius: 11,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: HUE.badgeInk,
    },
    art: { position: 'absolute', width: ART_SIZE, height: ART_SIZE, alignItems: 'center', justifyContent: 'center' },
    dim: { opacity: 0.4 },
    foot: { position: 'absolute', left: NAME_INSET, right: NAME_INSET, bottom: 3, height: FOOT_HEIGHT - 6, alignItems: 'center' },
    nameBox: { flex: 1, alignSelf: 'stretch', justifyContent: 'center' },
    name: {
        fontFamily: TYPE_ROLES.cardName.fontFamily,
        fontSize: NAME_SIZE,
        lineHeight: 14,
        color: AXM.parchment,
        textAlign: 'center',
    },
    emptyName: { color: AXM.bone },
    kind: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, lineHeight: 14, color: AXM.parchment, opacity: 0.8 },
    sets: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 16, rowGap: 2, marginTop: 6 },
    set: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    setText: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: TYPE_ROLES.eyebrow.fontSize, color: AXM.parchment },
    // The eyebrow face draws a zero as the letter O, so the count has its own.
    setCount: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: TYPE_ROLES.count.fontSize },
    refusal: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 15,
        color: AXM.blood,
        textAlign: 'center',
        marginTop: 4,
    },
}));
