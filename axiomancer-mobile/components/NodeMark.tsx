import React from 'react';
import Svg, { Circle, Path, G } from 'react-native-svg';
import { usePalette } from '@/theme/runtime';

export type NodeMarkKind = 'completed' | 'locked' | 'current' | 'available';

interface NodeMarkProps {
  kind?: NodeMarkKind;
  size?: number;
}

/**
 * The OUTER RADIUS each kind draws to, on NodeMark's own 32x32 viewBox.
 *
 * Exported because it is the load-bearing half of the colour-blind argument
 * below: the three states are separated by how much of the disc they fill,
 * which survives greyscale, a colour-blind viewer, and a dimmed backdrop
 * plate alike. A test pins the ORDER rather than the numbers, so the glyphs
 * can be retuned without the invariant going quiet.
 *
 * `current` is deliberately mid-weight: it marks where you already are, not
 * somewhere to go.
 */
export const NODE_MARK_RADIUS: Record<NodeMarkKind, number> = {
  available: 15.5,
  current: 12,
  completed: 13,
  locked: 8.5,
};

/**
 * How strongly the SEALED mark prints: its backing disc and its dashed ring.
 *
 * These are the sealed mark's whole dimming. The node wrapper draws it at
 * full opacity (critique pass 84): an extra 0.45 on the wrapper left the
 * ring at about 0.38 and the disc at about 0.3, so on a light engraving the
 * twelve sealed nodes of a walked sheet vanished and roads ran to bare
 * vertices. The mark recedes by being small, hollow and ash, not by being
 * invisible; it must still show where a road ends.
 */
export const SEALED_MARK_OPACITY = { disc: 0.7, ring: 0.85 } as const;

/**
 * NodeMark — the map-node glyph. Each kind sits on a filled backing
 * disc so the node reads as a distinct *stop*
 * over the connecting paths drawn behind it, with bolder strokes and a
 * defining outer rim. Bigger default size; the parent scales it up
 * further on the exploration map.
 *
 * The accent belongs to `available`, not `current`: the brightest thing on
 * the chart must be a node you can walk to, not the one node that does
 * nothing when tapped. `available` wears the lit sulfur lamp (and the
 * parent's pulse), `current` wears a muted bone pin that reads "you are
 * here" rather than "go here".
 *
 * ── THREE STATES, NO COLOUR ALONE ──
 *
 * Sealed is usually the majority state, so it must be the quietest mark,
 * not the loudest. And the three states a player has to tell apart cannot
 * be carried by hue alone, which a colour-blind player or a greyscale
 * screenshot flattens into one.
 *
 * They are separated on THREE independent channels, any one of which
 * is enough on its own:
 *
 *   | state             | FILL          | SIZE            | SHAPE            |
 *   |-------------------|---------------|-----------------|------------------|
 *   | open / travelable | ring + core   | largest (15.5)  | lit lamp         |
 *   | spent / trodden   | SOLID mass    | mid (13)        | skull cut out    |
 *   | sealed            | EMPTY         | smallest (8.5)  | broken dot-ring  |
 *
 * So: the thing you can do is the biggest and brightest; the thing you
 * have already answered is a solid, closed mass; the thing that is shut to
 * you is a small empty outline that recedes into the sheet. A sealed node
 * does not shout; it simply stops offering itself.
 */
export function NodeMark({ kind = 'available', size = 28 }: NodeMarkProps) {
  const AXM = usePalette();
  if (kind === 'completed') {
    // TRODDEN — a SOLID mass. The skull is knocked out of the disc as
    // negative space rather than drawn on top of it, so the mark reads as
    // one closed shape at a glance and as a skull on inspection. Legend
    // glyph: ●.
    const r = NODE_MARK_RADIUS.completed;
    return (
      <Svg viewBox="0 0 32 32" width={size} height={size} accessibilityRole="image" accessibilityLabel="Trodden map node">
        <Circle cx={16} cy={16} r={15} fill={AXM.deepBg} />
        <Circle cx={16} cy={16} r={r} fill={AXM.bone} opacity={0.82} />
        <G fill={AXM.deepBg}>
          {/* The skull, cut OUT of the disc. */}
          <Path d="M10.5 14.5 C 10.5 10.5 13 9 16 9 C 19 9 21.5 10.5 21.5 14.5 V17 C 21.5 18.4 20.4 19.1 19.6 19.1 V22 H12.4 V19.1 C 11.6 19.1 10.5 18.4 10.5 17 Z" />
        </G>
        <Circle cx={13.8} cy={14.6} r={1.5} fill={AXM.bone} opacity={0.82} />
        <Circle cx={18.2} cy={14.6} r={1.5} fill={AXM.bone} opacity={0.82} />
      </Svg>
    );
  }
  if (kind === 'locked') {
    // SEALED — an EMPTY, broken outline at the smallest radius on the
    // chart. No fill, no cross, no accent hue: it is the only kind that
    // draws nothing inside itself, which is what makes it recede across a
    // map where it is the majority state. Legend glyph: ◌.
    const r = NODE_MARK_RADIUS.locked;
    return (
      <Svg viewBox="0 0 32 32" width={size} height={size} accessibilityRole="image" accessibilityLabel="Map node out of reach">
        <Circle cx={16} cy={16} r={r + 2} fill={AXM.deepBg} opacity={SEALED_MARK_OPACITY.disc} />
        <Circle
          cx={16}
          cy={16}
          r={r}
          fill="none"
          stroke={AXM.ash}
          strokeWidth={1.4}
          strokeDasharray="2 3"
          opacity={SEALED_MARK_OPACITY.ring}
        />
      </Svg>
    );
  }
  if (kind === 'current') {
    return (
      <Svg viewBox="0 0 32 32" width={size} height={size} accessibilityRole="image" accessibilityLabel="Current map node">
        <Circle cx={16} cy={16} r={15} fill={AXM.deepBg} stroke={AXM.ash} strokeWidth={1} />
        <Circle cx={16} cy={16} r={NODE_MARK_RADIUS.current} fill="none" stroke={AXM.bone} strokeWidth={1.5} strokeDasharray="2 3" />
        <Circle cx={16} cy={16} r={5} fill={AXM.bone} />
        <Circle cx={16} cy={16} r={2} fill={AXM.bg} />
      </Svg>
    );
  }
  // OPEN — the lit lamp: the largest mark, a bold closed ring around a
  // filled core, plus the parent's pulse. Legend glyph: ◉.
  return (
    <Svg viewBox="0 0 32 32" width={size} height={size} accessibilityRole="image" accessibilityLabel="Available map node">
      <Circle cx={16} cy={16} r={NODE_MARK_RADIUS.available} fill={AXM.deepBg} stroke={AXM.sulfur} strokeWidth={1} opacity={0.5} />
      <Circle cx={16} cy={16} r={13} fill={AXM.bg} stroke={AXM.sulfur} strokeWidth={2.5} />
      <Circle cx={16} cy={16} r={6} fill={AXM.sulfur} />
    </Svg>
  );
}
