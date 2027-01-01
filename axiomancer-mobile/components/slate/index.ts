/**
 * THE SLATE KIT: every part a screen needs to wear broken slate. Use these; do
 * not draw a second panel, button or bar. See them all at `/devart/slate`.
 *
 * Dressing a screen behind the switch:
 *
 *     const slate = useSlateOn();                  // or useLook('W-01') === 'slate'
 *     if (!slate) return <TheOldOne />;            // unchanged, to the pixel
 *     return (
 *       <SlateGround screen="reward">              // the theme's ground for that kind of screen
 *         <SlatePanel bleed={{ top: 16, left: 4, right: 4 }}>
 *           <SlateText role="title">Victory</SlateText>
 *         </SlatePanel>
 *         <SlateBar kind="xp" value={40} max={70} accessibilityLabel="XP 40 of 70" />
 *         <SlateNo label="Take nothing" onPress={skip} />
 *         <SlateYes label="Take Ward" onPress={take} disabled={!picked} why="Pick a card first" />
 *       </SlateGround>
 *     );
 *
 * - Colours: `useInks()` for words, `useTheme()` for the rest (`theme/slate.tsx`).
 *   Never name a theme, a stone or a hex. Words inside a stone part take the
 *   stone's inks by themselves; Pale stone has dark words on stone and light
 *   words on its ground, so look at it too.
 * - Gold is "tap this" or "you are here": `SlateYes`, a current `SlateTab`, a
 *   picked row or marker, the goal, the hero's ring. Never an ink.
 * - Sizes: a part grows with its words. `cornersIn(piece, box)` says how far a
 *   piece's bevels and cracks reach, when the padding has to clear them.
 * - The card's frame is `<SlatePiece piece="k3-card" />`, the bottom bar
 *   `<SlatePanel piece="k4-bar" />`.
 * - Jest: `forceSlate('slate-on-paper')` before, `forceSlate(null)` after.
 *   Browser: `?slate=pale-stone`, or `SMOKE_SLATE=pale-stone npm run verify:visual`
 *   for the real screens (into `screenshots/slate/`, with nothing compared).
 */

export { SlateBar } from './SlateBar';
export { SlateNo, SlateRow, SlateYes } from './SlateButtons';
export { SlateGround, SlateLight, SlateMapLight } from './SlateLight';
export { SlateMarker, SlateRing, SlateTab, type DrawIcon } from './SlateMarker';
export { SlatePanel, SlateTag } from './SlatePanel';
export { SlatePiece } from './SlatePiece';
export { SlateText } from './SlateText';
export { cornersIn } from './pieces';
