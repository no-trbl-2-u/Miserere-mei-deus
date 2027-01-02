import React, { useRef, useEffect, useContext } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';
import { NodeMark } from '@/components/NodeMark';
import { PlayerPortraitImage } from '@/components/art/PlayerPortraitImage';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTooltip } from '@/hooks/useTooltip';
import { SlateNodeMark } from './SlateMapParts';
import { useInks, useSlateOn, useTheme } from '@/theme/slate';
import { MapCameraContext, MapSheetContext } from './mapSheetContext';
import { KindToken } from './KindToken';
import { BootsMark } from './BootsMark';
import { BOOTS_ACTS_LABEL, bootsLeftLabel, bootsWornLabel } from '@/state/presenters/boots.copy';
import { bootsName } from '@/state/presenters/boots.engine';
import {
    NODE_KIND_LABEL,
    type ExplorationNode as ExplorationNodeType,
} from '@/state/presenters/exploration.engine';

interface ExplorationNodeProps {
    node: ExplorationNodeType;
    onNodePress: (n: ExplorationNodeType) => void;
    /** True for the node the player has tapped but not yet confirmed. */
    isSelected: boolean;
    /** The errand's goal: the slate look draws it in gold. */
    isGoal?: boolean;
}

/**
 * ExplorationNode — per-node touch target on the exploration map.
 *
 * Single-tap commits movement (onNodePress); long-press fires the
 * kind:'map-node' tooltip. Same pattern as the card rows: tap is
 * reserved for the action, long-press for the explanation. Each node
 * owns its own measure ref.
 */
// The wrap is centred
// exactly on (n.x, n.y) via a percentage position + a half-node negative
// margin (px), so centring is correct regardless of the canvas size the
// map is spread across (see MapCanvas's per-sheet scale).
export const NODE_SIZE = 44;

/**
 * The node the player is STANDING on, in device px before the camera's
 * counter-scale.
 *
 * It is not a glyph: it wears the same pilgrim portrait the combat dock
 * shows, inside a sulfur ring, and it draws larger than every other mark
 * (T, 2026-11-02 — "it's too hard to know which node you're on"). One face
 * in both places is the one-card-face rule applied to the chart: the thing
 * that is YOU looks the same wherever you meet it.
 *
 * 82 is the old 66 grown by a quarter (T, 2026-11-08, "a little bigger"):
 * it stays centred on the same
 * node, and every other node's mark and press target are unchanged.
 */
export const CURRENT_NODE_SIZE = 82;

/**
 * The smallest a node mark draws on screen, in device px. A phone fits a whole
 * 2400px plate at about 0.15x, which would shrink a 44px mark and its press
 * target to about 6px. The closest two nodes on any Act 1 map sit about 32px
 * apart at that zoom, so a 28px floor keeps neighbours from touching.
 */
export const NODE_MIN_SCREEN = 28;

/**
 * How much a node mark is scaled up inside the canvas so it draws at least
 * `NODE_MIN_SCREEN` px at camera zoom `camera`. At 1 when the zoom alone keeps
 * it that large; the plate and roads keep scaling with the camera.
 */
export function nodeCounterScale(camera: number): number {
    'worklet';
    return Math.max(1, NODE_MIN_SCREEN / (NODE_SIZE * camera));
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export function ExplorationNode({ node: n, onNodePress, isSelected, isGoal = false }: ExplorationNodeProps) {
    const styles = useStyles();
    const AXM = usePalette();
    const slate = useSlateOn();
    const theme = useTheme();
    const stoneInks = useInks('stone');
    const groundInks = useInks('ground');
    const tooltip = useTooltip();
    const sheet = useContext(MapSheetContext);
    const camera = useContext(MapCameraContext);
    const ref = useRef<View | null>(null);

    // Pulse glow for available (tappable) nodes so new players see they're interactive.
    // It holds at full with reduced motion.
    const still = useReducedMotion();
    const pulseOpacity = useSharedValue(1);
    useEffect(() => {
        if (n.kind === 'available' && !still) {
            pulseOpacity.value = withRepeat(
                withSequence(
                    withTiming(0.45, { duration: 900 }),
                    withTiming(1, { duration: 900 }),
                ),
                -1,
                false,
            );
        } else {
            pulseOpacity.value = 1;
        }
    }, [n.kind, still, pulseOpacity]);
    const pulseStyle = useAnimatedStyle(() => ({ opacity: pulseOpacity.value }));
    const counterScale = useAnimatedStyle(() => ({
        transform: [{ scale: camera ? nodeCounterScale(camera.value) : 1 }], // worklet-safe: nodeCounterScale is a worklet
    }));
    const left = (n.x / sheet.width) * 100;
    const top = (n.y / sheet.height) * 100;
    // The kind token (the presenter's `showKind`: the node underfoot, the
    // offered moves, the nodes a road from them, and every quest node) sits
    // inside the state mark, so the player reads what a node is before
    // choosing it and the state still shows round it.
    // THE ROAD BACK: a walked node a road away keeps its trodden
    // mark inside a dark halo with a dashed ring, so it reads as walkable
    // without reading as new (no pulse, no lamp). The ring is parchment for a
    // quiet walk back and sulfur for one whose event acts again (a village, a door, a quest node
    // with business).
    const roadBack = n.kind === 'completed' && n.walkable === true;
    const actsAgain = roadBack && n.actsAgain === true;
    // What the label says of a node whose tap only answers why it does nothing.
    const outOfReach = n.outOfReach === 'far' ? 'too far' : 'no road';
    // The node underfoot wears the player's own face, drawn bigger than any
    // other mark; every other node keeps its `<NodeMark>` glyph.
    const here = n.kind === 'current';
    const size = here ? CURRENT_NODE_SIZE : NODE_SIZE;
    const bootsSaid = [
        n.wornBoots && bootsWornLabel(bootsName(n.wornBoots)),
        n.leftBoots && bootsLeftLabel(bootsName(n.leftBoots)),
        n.bootsActs && BOOTS_ACTS_LABEL,
    ].filter(Boolean).map((line) => `, ${line}`).join('');

    return (
        <AnimatedTouchable
            ref={ref}
            accessibilityRole="button"
            accessibilityLabel={`${n.label}, ${
                n.kind === 'locked' ? (n.blockedReason ? `sealed: ${n.blockedReason}` : outOfReach)
                    : n.kind === 'completed'
                        ? (roadBack || n.farWalk !== undefined
                            ? (actsAgain || n.farWalk === 'acts' ? `walked, a road back, ${NODE_KIND_LABEL[n.type].toLowerCase()} again` : 'walked, a road back')
                            : `walked, ${outOfReach}`)
                        : n.kind === 'current' ? 'here'
                            : `open, ${NODE_KIND_LABEL[n.type].toLowerCase()}`
            }${bootsSaid}`}
            accessibilityHint="hold to read node type description"
            // A node behind a blocked road (a questline's lock) also reads its
            // reason, as the tap toast does.
            // Every kind answers a tap: a node out of reach says whether it is
            // far or has no road, the node you stand on says so.
            // The label carries the state, so the control is not marked
            // `disabled` (which would have a screen reader skip the mark).
            accessibilityState={{ selected: isSelected }}
            onPress={() => onNodePress(n)}
            onLongPress={() => tooltip.show({ kind: 'map-node', id: n.type, anchorRef: ref })}
            activeOpacity={n.kind === 'available' || n.walkable ? 0.7 : 1}
            testID={`node-${n.id}`}
            style={[
                styles.nodeWrap,
                {
                    width: size,
                    marginLeft: -size / 2,
                    marginTop: -size / 2,
                    transformOrigin: `${size / 2}px ${size / 2}px`,
                },
                { left: `${left}%` as unknown as number, top: `${top}%` as unknown as number },
                here && styles.hereWrap,
                counterScale,
            ]}
        >
            <Animated.View
                testID={roadBack ? `node-${n.id}-road-back` : undefined}
                style={[
                    styles.glyphWrap,
                    { width: size, height: size, borderRadius: size / 2 },
                    roadBack && [styles.roadBack, { borderColor: slate ? groundInks.words : actsAgain ? AXM.sulfur : AXM.parchment, backgroundColor: slate ? theme.stone.face : AXM.nodeBg }, slate && actsAgain && styles.roadBackActs],
                    isSelected && { borderColor: slate ? groundInks.words : AXM.sulfur, borderWidth: 2, borderStyle: 'solid' as const },
                    n.kind === 'available' && pulseStyle,
                ]}
            >
                {n.bootsActs === true && (
                    <View testID={`node-${n.id}-boots-glow`} pointerEvents="none" style={[styles.bootsGlow, slate && { borderColor: groundInks.words, backgroundColor: 'transparent' }]} />
                )}
                {slate ? (
                    <SlateNodeMark node={n} size={size} goal={isGoal} />
                ) : here ? (
                    <View
                        testID={`node-${n.id}-portrait`}
                        style={[
                            styles.hereClip,
                            { width: size, height: size, borderRadius: size / 2, borderColor: AXM.sulfur, backgroundColor: AXM.nodeBg },
                        ]}
                    >
                        <PlayerPortraitImage width={size} height={size} fit="cover" />
                    </View>
                ) : (
                    <NodeMark kind={n.kind} size={NODE_SIZE} />
                )}
                {n.showKind === true && !here && !slate && (
                    <KindToken type={n.type} state={n.kind} size={NODE_SIZE} testID={`node-${n.id}-kind`} />
                )}
                {n.wornBoots !== undefined && <BootsMark boots={n.wornBoots} worn here={here} testID={`node-${n.id}-boots-worn`} />}
                {n.leftBoots !== undefined && <BootsMark boots={n.leftBoots} worn={false} here={here} testID={`node-${n.id}-boots-left`} />}
            </Animated.View>
            {isSelected && (
                // Wider than the node, so a long word stays whole; it takes no
                // touches, so the node's target is the mark alone.
                <View style={styles.nodeLabelRoom} pointerEvents="none" testID={`node-${n.id}-label`}>
                    <View style={[styles.nodeLabel, { backgroundColor: slate ? theme.stone.face : AXM.nodeBg }]}>
                        <Text style={[styles.nodeLabelText, { color: slate ? stoneInks.words : AXM.parchment }]}>
                            {n.label}
                        </Text>
                    </View>
                </View>
            )}
        </AnimatedTouchable>
    );
}

/** The selected node's label may be this wide: room for its longest word at the largest text size. */
export const NODE_LABEL_W = 150;

const useStyles = makeStyles((AXM) => ({
    nodeWrap: {
        position: 'absolute',
        width: NODE_SIZE,
        // Pull back half a node so the glyph sits centred on (n.x, n.y).
        marginLeft: -NODE_SIZE / 2,
        marginTop: -NODE_SIZE / 2,
        alignItems: 'center',
        // Scale about the glyph's centre, which is the node's point, so the
        // selected label hanging below cannot pull the mark off it.
        transformOrigin: `${NODE_SIZE / 2}px ${NODE_SIZE / 2}px`,
        zIndex: 3,
    },
    // The portrait mark draws OVER its neighbours, so a node crowded in
    // beside it can never cut the player's own face.
    hereWrap: {
        zIndex: 5,
    },
    // A stop where the worn pair can act: a lit halo just outside the mark.
    bootsGlow: {
        position: 'absolute',
        top: -5,
        right: -5,
        bottom: -5,
        left: -5,
        borderRadius: CURRENT_NODE_SIZE,
        borderWidth: 3,
        borderColor: AXM.sulfur,
        backgroundColor: AXM.sulfurSubtle,
    },
    hereClip: {
        overflow: 'hidden',
        borderWidth: 3,
        alignItems: 'center',
        justifyContent: 'center',
    },
    glyphWrap: {
        width: NODE_SIZE,
        height: NODE_SIZE,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: NODE_SIZE / 2,
        borderColor: 'transparent',
    },
    roadBack: {
        borderWidth: 3,
        borderStyle: 'dashed',
    },
    // Slate: a road back whose place acts again has a heavier ring, where Old colors gave it gold.
    roadBackActs: { borderWidth: 5 },
    // Centred on the node by the wrap's `alignItems`, overhanging both sides.
    nodeLabelRoom: { width: NODE_LABEL_W, alignItems: 'center', marginTop: 2 },
    nodeLabel: {
        paddingHorizontal: 4,
        paddingVertical: 1,
        backgroundColor: AXM.nodeBg,
    },
    nodeLabelText: {
        fontFamily: TYPE_ROLES.mapName.fontFamily,
        fontSize: 13,
        textTransform: 'uppercase',
        textAlign: 'center',
    },
}));