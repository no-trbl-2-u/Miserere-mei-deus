import React from 'react';
import { StyleSheet } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { CURRENT_NODE_SIZE, ExplorationNode, NODE_LABEL_W, NODE_MIN_SCREEN, NODE_SIZE, nodeCounterScale } from '../ExplorationNode';
import { MapCameraContext } from '../mapSheetContext';
import { canvasSizeOf, minScaleFor } from '../MapCanvas';
import { ALL_MAP_LAYOUTS } from '@/state/exploration-maps';
import { Circle } from 'react-native-svg';
import { NODE_MARK_RADIUS, SEALED_MARK_OPACITY } from '@/components/NodeMark';
import { KIND_TOKEN_COLOR, KIND_TOKEN_RADIUS, kindTokenRadius } from '../KindToken';
import { DEFAULT_THEME_ID, paletteFor } from '@/theme/palette';
import type { ExplorationNode as ExplorationNodeType, NodeType } from '@/state/presenters/exploration.engine';
import { withAllProviders } from '@/test-utils/withAllProviders';

const mockNode = {
    id: 'node-1',
    label: 'Test Node',
    kind: 'available' as const,
    type: 'encounter' as const,
    x: 100,
    y: 200,
    triggersCombat: true,
};

const mockOnNodePress = jest.fn();

describe('ExplorationNode', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders correctly', () => {
        const { getByTestId } = render(
            <ExplorationNode
                node={mockNode}
                onNodePress={mockOnNodePress}
                isSelected={false}
            />
        );

        expect(getByTestId('node-node-1')).toBeDefined();
    });

    it('calls onNodePress when pressed', () => {
        const { getByTestId } = render(
            <ExplorationNode
                node={mockNode}
                onNodePress={mockOnNodePress}
                isSelected={false}
            />
        );

        fireEvent.press(getByTestId('node-node-1'));
        expect(mockOnNodePress).toHaveBeenCalledWith(mockNode);
    });

    it('shows the node label when selected', () => {
        const { getByText } = render(
            <ExplorationNode
                node={mockNode}
                onNodePress={mockOnNodePress}
                isSelected={true}
            />
        );

        expect(getByText('Test Node')).toBeDefined();
    });

    it('gives the label room wider than the node, taking no touches', () => {
        const { getByTestId } = render(<ExplorationNode node={mockNode} onNodePress={mockOnNodePress} isSelected={true} />);
        const room = getByTestId('node-node-1-label');
        expect(StyleSheet.flatten(room.props.style).width).toBe(NODE_LABEL_W);
        expect(NODE_LABEL_W).toBeGreaterThan(NODE_SIZE * 3);
        expect(room.props.pointerEvents).toBe('none');
        expect(StyleSheet.flatten(getByTestId('node-node-1').props.style).width).toBe(NODE_SIZE);
    });

    it('does not show the label when not selected', () => {
        const { queryByText } = render(
            <ExplorationNode
                node={mockNode}
                onNodePress={mockOnNodePress}
                isSelected={false}
            />
        );

        expect(queryByText('Test Node')).toBeNull();
    });
});

describe('a node behind a blocked road reads its reason (QL1d)', () => {
    it('a locked node with a blocked road says sealed and the road\'s reason; without one, too far or no road', () => {
        const locked = { ...mockNode, id: 'lock-1', label: 'The Marker', kind: 'locked' as const };
        const { getByTestId, rerender } = render(
            <ExplorationNode node={{ ...locked, blockedReason: 'Not yet.' }} onNodePress={mockOnNodePress} isSelected={false} />,
        );
        expect(getByTestId('node-lock-1').props.accessibilityLabel).toBe('The Marker, sealed: Not yet.');
        const labelOf = (node: ExplorationNodeType) => {
            rerender(<ExplorationNode node={node} onNodePress={mockOnNodePress} isSelected={false} />);
            return getByTestId('node-lock-1').props.accessibilityLabel;
        };
        expect(labelOf({ ...locked, blockedReason: null, outOfReach: 'far' })).toBe('The Marker, too far');
        expect(labelOf({ ...locked, blockedReason: null, outOfReach: 'no-road' })).toBe('The Marker, no road');
    });

    it('a walked node says whether the player can get back to it', () => {
        const walked = { ...mockNode, id: 'walked-1', label: 'The Quay', kind: 'completed' as const, type: 'village' as const };
        const labelOf = (node: ExplorationNodeType) => {
            const tree = render(<ExplorationNode node={node} onNodePress={mockOnNodePress} isSelected={false} />);
            const label = tree.getByTestId('node-walked-1').props.accessibilityLabel;
            tree.unmount();
            return label;
        };
        const next = labelOf({ ...walked, walkable: true });
        expect(next).toBe('The Quay, walked, a road back');
        expect(labelOf({ ...walked, farWalk: 'quiet' })).toBe(next);
        const again = labelOf({ ...walked, walkable: true, actsAgain: true });
        expect(again).toBe('The Quay, walked, a road back, village again');
        expect(labelOf({ ...walked, farWalk: 'acts' })).toBe(again);
        expect(labelOf({ ...walked, outOfReach: 'no-road' })).toBe('The Quay, walked, no road');
    });
});

describe('the sealed mark shows where a road ends (critique pass 84)', () => {
    const sealedNode = { ...mockNode, id: 'sealed-1', kind: 'locked' as const };

    it('draws a sealed node at full wrapper opacity, so only NodeMark dims it', () => {
        const { getByTestId } = render(
            <ExplorationNode node={sealedNode} onNodePress={mockOnNodePress} isSelected={false} />,
        );
        const style = StyleSheet.flatten(getByTestId('node-sealed-1').props.style);
        expect(style.opacity ?? 1).toBe(1);
    });

    it('prints the sealed ring and disc at an effective opacity that still reads, but below a full mark', () => {
        const { UNSAFE_getAllByType } = render(
            <ExplorationNode node={sealedNode} onNodePress={mockOnNodePress} isSelected={false} />,
        );
        const circles = UNSAFE_getAllByType(Circle);
        const ring = circles.find((c) => c.props.strokeDasharray !== undefined)!;
        const disc = circles.find((c) => c.props.strokeDasharray === undefined)!;
        expect(ring.props.opacity).toBe(SEALED_MARK_OPACITY.ring);
        expect(disc.props.opacity).toBe(SEALED_MARK_OPACITY.disc);
        for (const o of [SEALED_MARK_OPACITY.ring, SEALED_MARK_OPACITY.disc]) {
            expect(o).toBeGreaterThanOrEqual(0.6);
            expect(o).toBeLessThan(1);
        }
    });
});

describe('node marks at any zoom (critique pass 75)', () => {
    it('keeps its own size wherever the zoom alone draws it at the floor or larger', () => {
        expect(nodeCounterScale(1)).toBe(1);
        expect(nodeCounterScale(0.7)).toBe(1);
    });

    it('scales up so the mark never draws under NODE_MIN_SCREEN px', () => {
        for (const camera of [0.6, 0.3, 0.148]) {
            expect(NODE_SIZE * camera * nodeCounterScale(camera)).toBeCloseTo(NODE_MIN_SCREEN);
        }
    });

    it.each(ALL_MAP_LAYOUTS.map((l) => [l.mapId, l] as const))(
        '%s: zoomed out until the plate just fills a phone, no two marks overlap',
        (_id, layout) => {
            // The scale where the plate COVERS the pane. Since MC1a the zoom
            // floor is lower (the whole plate in the pane, black around it);
            // between the two, close marks on a dense sheet may touch.
            const canvas = canvasSizeOf(layout.sheet);
            const camera = Math.max(375 / canvas.w, 600 / canvas.h);
            expect(camera).toBeGreaterThanOrEqual(minScaleFor({ w: 375, h: 600 }, layout.sheet));
            const drawn = NODE_SIZE * camera * nodeCounterScale(camera);
            let closest = Infinity;
            for (let i = 0; i < layout.nodes.length; i++) {
                for (let j = i + 1; j < layout.nodes.length; j++) {
                    const a = layout.nodes[i];
                    const b = layout.nodes[j];
                    closest = Math.min(closest, Math.hypot(a.x - b.x, a.y - b.y));
                }
            }
            expect(drawn).toBeCloseTo(NODE_MIN_SCREEN);
            expect(closest * layout.sheet.scale * camera).toBeGreaterThanOrEqual(drawn);
        },
    );

    it('carries the counter-scale on its press target inside a zoomed-out map', () => {
        const camera = { value: 0.148 } as React.ContextType<typeof MapCameraContext>;
        const { getByTestId } = render(
            <MapCameraContext.Provider value={camera}>
                <ExplorationNode node={mockNode} onNodePress={mockOnNodePress} isSelected={false} />
            </MapCameraContext.Provider>,
        );
        const style = StyleSheet.flatten(getByTestId('node-node-1').props.style);
        expect(style.transform).toEqual([{ scale: nodeCounterScale(0.148) }]);
    });
});

/**
 * THE NODE UNDERFOOT IS A PORTRAIT, AND ITS GEOMETRY IS LOAD-BEARING.
 *
 * The mark is centred on its point by a percentage position plus a half-mark
 * negative margin, so the margins, the width and the transform origin all
 * have to follow the mark's OWN size — otherwise the bigger portrait sits
 * off the node it is supposed to name, which is the very confusion it was
 * added to end (T, 2026-11-02). The round clip and the ring are what make it
 * read as a medallion rather than a pasted square.
 */
describe('the portrait mark on the node underfoot', () => {
    const renderHere = () => {
        const { tree } = withAllProviders(
            <ExplorationNode
                node={{ ...mockNode, id: 'here', kind: 'current' as const }}
                onNodePress={mockOnNodePress}
                isSelected={false}
            />,
        );
        return render(tree);
    };

    it('159.3 A8: is a quarter larger than the 66 it was (82), on the same centre', () => {
        expect(CURRENT_NODE_SIZE).toBe(82);
        expect(CURRENT_NODE_SIZE / 66).toBeGreaterThanOrEqual(1.2);
        expect(CURRENT_NODE_SIZE / 66).toBeLessThanOrEqual(1.3);
    });

    it('draws larger than every other mark', () => {
        expect(CURRENT_NODE_SIZE).toBeGreaterThan(NODE_SIZE);
        const wrap = StyleSheet.flatten(renderHere().getByTestId('node-here').props.style);
        expect(wrap.width).toBe(CURRENT_NODE_SIZE);
    });

    it('stays centred on its own point: half its size back, on both axes', () => {
        const wrap = StyleSheet.flatten(renderHere().getByTestId('node-here').props.style);
        expect(wrap.marginLeft).toBe(-CURRENT_NODE_SIZE / 2);
        expect(wrap.marginTop).toBe(-CURRENT_NODE_SIZE / 2);
        // And it scales about that same centre, not the wrap's corner.
        expect(wrap.transformOrigin).toBe(`${CURRENT_NODE_SIZE / 2}px ${CURRENT_NODE_SIZE / 2}px`);
    });

    it('draws over its neighbours, so a crowded node cannot cut the face', () => {
        const here = StyleSheet.flatten(renderHere().getByTestId('node-here').props.style);
        const other = StyleSheet.flatten(
            render(<ExplorationNode node={mockNode} onNodePress={mockOnNodePress} isSelected={false} />)
                .getByTestId('node-node-1').props.style,
        );
        expect(here.zIndex).toBeGreaterThan(other.zIndex);
    });

    it('clips the portrait to a ringed disc', () => {
        const clip = StyleSheet.flatten(renderHere().getByTestId('node-here-portrait').props.style);
        expect(clip.width).toBe(CURRENT_NODE_SIZE);
        expect(clip.height).toBe(CURRENT_NODE_SIZE);
        expect(clip.borderRadius).toBe(CURRENT_NODE_SIZE / 2);
        expect(clip.overflow).toBe('hidden');
        expect(clip.borderWidth).toBeGreaterThan(0);
        expect(clip.borderColor).toBe(paletteFor(DEFAULT_THEME_ID).sulfur);
    });

    it('leaves every other node at the ordinary mark size', () => {
        const { getByTestId } = render(
            <ExplorationNode node={mockNode} onNodePress={mockOnNodePress} isSelected={false} />,
        );
        const wrap = StyleSheet.flatten(getByTestId('node-node-1').props.style);
        expect(wrap.width).toBe(NODE_SIZE);
        expect(wrap.marginLeft).toBe(-NODE_SIZE / 2);
        expect(getByTestId('node-node-1').findAllByProps({ testID: 'node-node-1-portrait' })).toHaveLength(0);
    });
});

describe('the kind token (BW1c A8)', () => {
    const STATES = ['available', 'current', 'completed', 'locked'] as const;
    const TYPES = Object.keys(KIND_TOKEN_COLOR) as NodeType[];

    // The node underfoot is not a glyph any more (T, 2026-11-02): it wears
    // the pilgrim's portrait, and a kind token over the player's own face
    // would be noise, so `current` is excluded from the token's states.
    it.each(STATES.filter((k) => k !== 'current'))('a %s node draws its token only when the presenter says so', (kind) => {
        const node = { ...mockNode, id: 'k', kind };
        const { queryByTestId, rerender } = render(
            <ExplorationNode node={{ ...node, showKind: true }} onNodePress={mockOnNodePress} isSelected={false} />,
        );
        expect(queryByTestId('node-k-kind')).not.toBeNull();
        rerender(<ExplorationNode node={{ ...node, showKind: false }} onNodePress={mockOnNodePress} isSelected={false} />);
        expect(queryByTestId('node-k-kind')).toBeNull();
        rerender(<ExplorationNode node={node} onNodePress={mockOnNodePress} isSelected={false} />);
        expect(queryByTestId('node-k-kind')).toBeNull();
    });

    it.each(TYPES)('a %s token is an opaque disc in its kind colour, no translucent wash', (type) => {
        const { getByTestId } = render(
            <ExplorationNode node={{ ...mockNode, id: 'k', type, showKind: true }} onNodePress={mockOnNodePress} isSelected={false} />,
        );
        const disc = getByTestId('node-k-kind').findAllByType(Circle)[0];
        expect(disc.props.fill).toBe(paletteFor(DEFAULT_THEME_ID)[KIND_TOKEN_COLOR[type]]);
        expect(disc.props.fill).toMatch(/^#[0-9a-f]{6}$/);
        expect(disc.props.opacity ?? 1).toBe(1);
    });

    it('each kind but the stand-in wears its own colour', () => {
        const real = TYPES.filter((t) => t !== 'current');
        expect(new Set(real.map((t) => KIND_TOKEN_COLOR[t])).size).toBe(real.length);
    });

    it('the token sits inside each state\'s ring, so the four states still read without colour', () => {
        // The inner edge of the part of each mark that tells its state.
        const ringInner = { available: 13 - 1.25, current: 12 - 0.75, completed: 13, locked: 8.5 - 0.7 };
        for (const state of STATES) {
            for (const type of TYPES) {
                const r = kindTokenRadius(state, type) + (type === 'quest' ? 0.6 : 0);
                expect(r).toBeLessThan(ringInner[state]);
            }
        }
    });

    it('the token keeps the state marks\' size order', () => {
        const bySize = (radii: Record<string, number>) => [...STATES].sort((a, b) => radii[b] - radii[a]);
        expect(bySize(KIND_TOKEN_RADIUS)).toEqual(bySize(NODE_MARK_RADIUS));
    });

    it('a quest token is larger than any other kind\'s in the same state', () => {
        for (const state of STATES) {
            for (const type of TYPES.filter((t) => t !== 'quest')) {
                expect(kindTokenRadius(state, 'quest')).toBeGreaterThan(kindTokenRadius(state, type));
            }
        }
    });

    it('the node underfoot wears the portrait and no kind token (T, 2026-11-02)', () => {
        const node = { ...mockNode, id: 'k', kind: 'current' as const, showKind: true };
        const { tree } = withAllProviders(
            <ExplorationNode node={node} onNodePress={mockOnNodePress} isSelected={false} />,
        );
        const { queryByTestId } = render(tree);
        expect(queryByTestId('node-k-portrait')).not.toBeNull();
        expect(queryByTestId('node-k-kind')).toBeNull();
    });

    it('a walked node a road back keeps its look and label with its token (WR1b)', () => {
        const node = { ...mockNode, id: 'w', kind: 'completed' as const, type: 'village' as const, walkable: true, actsAgain: true, showKind: true };
        const { getByTestId } = render(<ExplorationNode node={node} onNodePress={mockOnNodePress} isSelected={false} />);
        expect(getByTestId('node-w-road-back')).toBeDefined();
        expect(getByTestId('node-w-kind')).toBeDefined();
        expect(getByTestId('node-w').props.accessibilityLabel).toBe('Test Node, walked, a road back, village again');
    });
});
