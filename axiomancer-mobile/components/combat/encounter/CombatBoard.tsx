/**
 * The Combat board (HP model + drag-to-power UX); layout per
 * axiomancer-mobile/design/combat-screen-polish-2026-07.md.
 *
 * The interaction model:
 *   1. tap a card and it STANDS, tap it again and it is STAGED (or drag it up into
 *      the play region; drag it onto the Conviction box to scrap it; hold it
 *      still to read it);
 *   2. drag a DIE onto the staged card to power it (the die is *selected*, not
 *      yet committed — you can re-drag a different die);
 *   3. read the card's live keyword line (the stance-read + projected hit);
 *   4. tap APPLY (the ribbon fused to the staged card) to commit.
 * Every die is chosen explicitly (no draft): a die powers only the card it
 * was dropped (or tapped) onto, and a card with no die commits FREE. Nothing
 * auto-attaches, so a die never appears to power the next card.
 *
 * The housing is a full-bleed battlefield with floating chrome:
 *   battlefield + top HUD      → CombatCombatantPane (absolute-fill overlay)
 *   play region                → invisible drop target; dashed affordance only
 *                                while a card drag is live; staged cards float
 *   Signature skill column     → left edge, under the foe's intent: Conviction
 *                                and the skills (tap reads, hold spends;
 *                                `SignatureColumn`)
 *   dice row                   → free-floating gem dice above the hand
 *   hand fan                   → full board width, no corner chrome
 *   footer dock                → avatar (tap = pilgrim modal) · VITAE column
 *                                (value, piles, fill bar) · END
 *                                (`CombatFooterDock`)
 *
 * The drag ghost renders at screen level in `CombatEncounterPanel`.
 */

import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { StyleProp, TextStyle, ViewStyle } from 'react-native';
import { Image } from '@/lib/platform/image';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { Haptics } from '@/lib/platform/haptics';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
    Easing, FadeIn, FadeInDown, LinearTransition, runOnJS,
    useAnimatedStyle, useSharedValue, withTiming,
    type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect as SvgRect, Stop } from 'react-native-svg';

import { HUE, TYPE_ROLES } from '@/theme/axm';
import { useSlateOn, useTheme } from '@/theme/slate';
import { SlateCardSlab } from '@/components/card/SlateCardSlab';
import type { Theme } from '@/theme/themes';
import { BARE, CutFill, MarkerArt, NO_SHADOW, Stone, onGroundInk, onStoneInk, useFightSlate } from './SlateFightParts';
import { artWindow, FACE_LINE, legibleInk } from '@/components/card/slate-face';
import { makeStyles, usePalette } from '@/theme/runtime';
import type {
    CombatViewModel, CombatCardVM, CombatDieVM,
    CombatSignatureVM, CombatEffectChipVM,
    CombatMomentumV2VM,
} from '@/state/presenters/combat-encounter.engine';
import { upgradeLevel, type SecondDieOffer } from '@mechanics';
import { cardTagText, dieCanPowerCardVM, isTelegraphKind, DEAD_TRAY_COPY, SECOND_DIE_COPY, selectDeadTray, discardPickVM, DISCARD_PICK_COPY, STANCE_COLORS, PROGRAM_COPY } from '@/state/presenters/combat-encounter.engine';
import type { ProgramPlayVM } from '@/state/presenters/card-program.engine';
import { compactFree } from './free-value';
export { compactFree };
import { drawnFreeFace, FreeFaceMark, MARK_OVERHANG_LARGE } from './FreeFaceMark';
import { HourglassMark } from './EffectMarks';
import { largePaidLineSize, paidLineCube, paidLineFit, paidLineGap, paidLineLead, paidLineRuns, paidLineWords, struckDiscard, GLYPH_EM, GLYPH_GAP, PAID_LINE_LEADING, PAID_LINE_ROWS, PAID_CAPS_SPACING, type PaidRun } from '@/state/presenters/paid-line.engine';
import type { PaidPill } from '@/state/presenters/free-face.engine';
import type { GlyphKeyword } from '@/state/presenters/keyword-glyph.engine';
import { glyphColor, KeywordGlyph } from '@/components/keyword-glyphs';
import { fitCardNameSize } from '@/components/combat/encounter/card-name-fit';
import { useSetting, type CardTextMode } from '@/state/settings';
// The ONE mobile source for the rarity band. The face never
// re-bands a rank and never re-types a rarity hue; see `card-rarity.engine.ts`.
import { rarityFor, RARITY_LABEL, RARITY_COLOR } from '@/state/presenters/card-rarity.engine';
import { glyphShapeFor } from '@/components/combat/glyphShapes';
import { CombatCombatantPane, EffectChips, PlayerMedallion, COMBAT_HUD_HEIGHT, type CombatFx } from './CombatCombatantPane';
import { CombatFooterDock } from './CombatFooterDock';
import { SignatureColumn, SignatureDetails, signatureColumnTop, signatureNamesFit } from './SignatureColumn';
import { useSkillHold } from './useSkillHold';
import { ScrapBox, SCRAP_BOX_REACH } from './ScrapBox';
import { SCRAP_BOX_COPY } from './scrap-box.copy';
import { DiscardPrompt, DISCARD_PROMPT_H, besideCard } from './DiscardPicker';
import { handSpread, type SpreadArea } from './hand-spread';
import { useDiscardPick, type DiscardOptions } from './useDiscardPick';
import { SeamFog } from './SeamFog';
import { IntentSlip } from './IntentSlip';
import { useSignSlip } from './useSignSlip';
import { intentSlip } from '@/state/presenters/intent-slip.engine';
import { SACRIFICE_CALLOUT_MS } from './VitaeSacrificeCallout';
import { HAND_CARD_COPY } from './play-hint.copy';
import { CARD_ENTER_MS, CARD_LAYOUT_MS } from './cardMotion';
import type { BoardGlossLive, BoardTermId } from '@/state/combat/keywords';
import { CombatDie, combatDieA11yLabel, combatDieFootprint } from './CombatDie';
import { RASTER_LAYER } from './rasterLayer';
import { RollingDie } from './RollingDie';
import { BANKED_DIE_GAP, BANKED_DIE_SIZE, DiceShelf, shelfRows, TRAY_DIE_SIZE } from './DiceShelf';
import { CombatGear, useGearFired } from './CombatGear';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import {
    planDiceRoll, rollSignatureMap, resolveRollMode, shouldInstantSettleDice,
    type DieRollPlan,
} from '@/state/combat/dice-roll-ritual';
import { playHintDue } from '@/state/combat/play-hint';
import { DICE_ROLL_TIMING } from '@/state/combat/dice-roll-ritual.timing';
import { juiceHaptics, useJuicePulse, useJuiceShake } from '@/lib/juice';

// Per-card art registry (temp art pass) — keyed by cardId, falls back to the
// circe placeholder for unmapped ids. Stance tint + glyph still ride on top.
import { cardArtFor } from '@/assets/images/cards';
import { artMirrored } from './card-art-facing';
import { FoilArt, FoilFrame, GoldCorners } from './UpgradeSign';
import { FOIL_LEVEL } from './upgrade-sign.engine';
import { spokenCardName, upgradePhrase } from '@/state/presenters/card-upgrade.copy';

// ── Layout-animation builders (hoisted, identity-stable) ─────────────────────
// Reanimated compares an Animated component's `layout` / `exiting` prop by
// IDENTITY on every update (`AnimatedComponent.componentDidUpdate` →
// `_configureLayoutAnimation`). `LinearTransition.duration(160)` written inline
// is a NEW builder each render, so every re-render of a fanned card re-built
// the layout worklet, serialised it to the UI runtime and pushed it through
// `configureLayoutAnimationBatch` — once on a drag pickup (the lifted card) and
// once per fanned card on every stage/unstage commit, all on the JS thread
// while the finger is moving. Built once here, the comparison short-circuits.
// (Drag-perf hypothesis 4, layout animations on the drag path; see
// docs/perf/combat-drag-baseline.md.) `entering` is only read at mount, but
// shares the convention so no builder on the board is allocated per render.
export const FAN_CARD_ENTERING = FadeIn.duration(CARD_ENTER_MS);
export const FAN_CARD_LAYOUT = LinearTransition.duration(CARD_LAYOUT_MS);

/** Worn-gear chips on the board: hidden for now at T's request (2026-11-01). */
export const SHOW_COMBAT_GEAR = false;

/**
 * The fan's slide-together transition, per platform.
 *
 * Why it exists (drag-perf hypothesis 4, measured on web): Reanimated's web
 * layout transitions snapshot every updating node with a forced
 * `getBoundingClientRect` in `getSnapshotBeforeUpdate` AND again in
 * `componentDidUpdate` (`tryActivateLayoutTransition`), then generate and
 * insert a CSS keyframe rule per node. A stage or unstage re-lays out every
 * fanned card, so that commit forced a synchronous layout per card,
 * interleaved with the drag ghost's style writes — the 200-370ms frame right
 * after a release. Web drops the transition (cards close the gap in one
 * frame); native keeps it until a device trace says otherwise (see
 * docs/perf/combat-drag-baseline.md, "remaining").
 *
 * @param os - the platform (`Platform.OS`); a parameter so the choice is testable.
 * @returns the layout builder for the fanned card, or undefined for none.
 */
export function fanCardLayoutFor(os: string): typeof FAN_CARD_LAYOUT | undefined {
    return os === 'web' ? undefined : FAN_CARD_LAYOUT;
}
const FAN_CARD_LAYOUT_HERE = fanCardLayoutFor(Platform.OS);
const STAGED_CARD_ENTERING = FadeInDown.duration(CARD_ENTER_MS);
const PLAY_HINT_ENTERING = FadeIn.duration(150);
const REJECT_LINE_ENTERING = FadeIn.duration(120);

// ── Drag plumbing (cards AND dice) ───────────────────────────────────────────

export type DragPayload =
    | { type: 'card'; from: 'hand' | 'play'; uid: string; card: CombatCardVM }
    | { type: 'die'; dieId: string; die: CombatDieVM };

export interface DragController {
    begin: (payload: DragPayload, x: number, y: number) => void;
    end: (x: number, y: number) => void;
    active: DragPayload | null;
    /** Ghost position shared values — written DIRECTLY from the gesture worklet
     *  every frame (no runOnJS hop; a per-frame UI→JS round-trip made card drags
     *  stutter whenever the JS thread was busy). begin/end still cross to JS once. */
    x: SharedValue<number>;
    y: SharedValue<number>;
    /** Screen rects of every drop-INELIGIBLE staged card for the die drag in
     *  flight (off-color or already armed). Measured once at die-drag begin by
     *  the board; the panel's drag ghost derives its ✕ "can't land here" cue
     *  from pointer-in-rect per frame on the UI thread. Optional — mock drag
     *  controllers in tests omit it. */
    badRects?: SharedValue<Rect[]>;
}

export interface Rect { x: number; y: number; width: number; height: number; }
function rectContains(r: Rect | null, x: number, y: number, pad = 0): boolean {
    if (!r) return false;
    return x >= r.x - pad && x <= r.x + r.width + pad && y >= r.y - pad && y <= r.y + r.height + pad;
}
function measureRect(ref: React.RefObject<View | null>): Promise<Rect | null> {
    return new Promise((resolve) => {
        const node = ref.current;
        if (!node) { resolve(null); return; }
        // Page coords, like the gesture's absoluteX/Y (see HazardBoard measureRect).
        node.measure((_x, _y, width, height, pageX, pageY) => resolve({ x: pageX, y: pageY, width, height }));
    });
}

/**
 * Pure die-drop targeting (unit-testable; `resolveDrop` feeds it the
 * measurements). `hitUid` is the staged card the pointer released over (null =
 * a loose drop); `inPlayArea` is whether the release landed inside the play
 * region. Enforces THE COLOR LAW (see `dieCanPowerCardVM` — the engine's
 * `playCombatCard` gate, combat.engine.ts ~:1339) AND the one-die-per-card
 * staging law at the drop itself:
 *   · a direct hit on an ineligible card — off-color, OR already carrying a
 *     dropped die — REJECTS (returns null: the die snaps home, nothing is
 *     selected, no fizzle can ever reach the engine);
 *   · the loose-drop forgiveness only ever lands on a color-legal card that
 *     is not already armed.
 * `blockOf` names why a card's PAID line cannot be played now (the engine's
 * `paidBlock`, null = it can); a die never lands on such a card, so it is
 * never held by a card whose APPLY would refuse it.
 * `takesSecond` says a card that already holds a die can take this one too
 * (the engine's `secondDieOffer`); a loose drop arms a dieless card first.
 */
export function resolveDieDropTarget(
    die: { color: string; isX?: boolean },
    hitUid: string | null,
    inPlayArea: boolean,
    stagedUids: string[],
    stanceOf: (uid: string) => string | undefined,
    pendingByUid: Record<string, string>,
    blockOf: (uid: string) => string | null = () => null,
    takesSecond: (uid: string) => boolean = () => false,
): string | null {
    const legal = (uid: string) => {
        const stance = stanceOf(uid);
        return !!stance && dieCanPowerCardVM(die, stance) && !pendingByUid[uid] && !blockOf(uid);
    };
    if (hitUid) return legal(hitUid) || takesSecond(hitUid) ? hitUid : null;
    if (!inPlayArea) return null;
    return stagedUids.find(legal) ?? stagedUids.find(takesSecond) ?? null;
}

/**
 * What a card dropped on the play area does. Pure, so a
 * test can ask it for every row of the spec's table.
 *   · 'stand'  — neither line can be played now (`cardStuck`): the card goes
 *     back to the hand and stands there with the reason on its tag.
 *   · 'stage'  — at least one unspent die in the tray could power the card, so
 *     it waits for APPLY or END TURN and the player may still drag that die on.
 *     A die another staged card holds still counts, hence no pending-die input.
 *   · 'play'   — nothing in the tray could power it and its free line is open,
 *     so staging buys nothing: it plays FREE on landing (the APPLY-with-no-die
 *     call). A die that matches in colour but cannot go on the card because
 *     its paid line is blocked does not count: such a card plays free, and
 *     when it is the line's discard that cannot be paid, `CardTag` says so.
 * A Barnacle always stages: its price must show before APPLY takes it.
 * "Could power it" is `dieCanPowerCardVM` over the UNSPENT dice, the same rule
 * `resolveDieDropTarget` applies; a grey card takes every die.
 */
export type CardDropVerdict = 'stand' | 'stage' | 'play';
type DropCard = { stance: string; play?: Partial<ProgramPlayVM> | null };
type DropDie = { color: string; isX?: boolean; face?: 'special' | 'mana' | 'miss'; spent: boolean };
const dieFits = (card: DropCard, dice: readonly DropDie[]): boolean =>
    dice.some((d) => !d.spent && dieCanPowerCardVM(d, card.stance));
export function resolveCardDrop(card: DropCard, dice: readonly DropDie[]): CardDropVerdict {
    if (card.play?.payOff !== undefined) return 'stage';
    if (cardStuck(card, dice) !== null) return 'stand';
    return !card.play?.paidBlock && dieFits(card, dice) ? 'stage' : 'play';
}

/**
 * Why a card can be played by neither line now, as its tag says it, or null
 * when one line is open: the FREE line is refused, and the die line is refused
 * too or no unspent die in the tray fits it. A tap, a drop and the grey face
 * all read this. A Barnacle is outside every refusal.
 */
export function cardStuck(card: DropCard, dice: readonly DropDie[]): string | null {
    const play = card.play;
    if (!play?.freeBlock || play.payOff !== undefined) return null;
    if (!play.paidBlock && dieFits(card, dice)) return null;
    if (play.shutBy === 'limit') return PROGRAM_COPY.stuckLimit;
    // The die line's own cost: no die would open it.
    if (play.paidDiscard) return PROGRAM_COPY.discardTag(play.paidDiscard.held);
    if (play.paidBlock) return PROGRAM_COPY.stuckCost(play.paidBlock);
    if (play.shutBy !== 'tangle') return PROGRAM_COPY.stuckCost(play.freeBlock);
    // A grey card takes any die, so with one left it is never here.
    const anyDie = dice.some((d) => !d.spent && dieCanPowerCardVM(d, 'any'));
    return anyDie ? PROGRAM_COPY.stuckTangled(card.stance) : PROGRAM_COPY.stuckNoDie;
}

/**
 * What a tap on a card in the hand does. The first tap stands the card; a tap
 * on the standing card stages it, by the same rule as a drop
 * ({@link resolveCardDrop}). Until the card has finished standing the second
 * tap counts for nothing, so a double tap never plays a card by accident.
 */
export function resolveCardTap(standingUid: string | null, uid: string, settled: boolean): 'stand' | 'stage' | 'ignore' {
    if (standingUid !== uid) return 'stand';
    return settled ? 'stage' : 'ignore';
}

/**
 * Keep only the pending die picks whose card is still staged — returning the
 * SAME object when nothing was dropped.
 *
 * Why it exists (drag-perf hypothesis 1, re-renders on the drag path): the
 * board prunes its picks in an effect on every staging change. Building a
 * fresh `{}` each time made React schedule a second board commit on every
 * stage and unstage (a drop's own commit, then this one), and the new object
 * re-keyed `assignedDieIds`, re-rendering the dice tray for nothing. Same
 * identity in, same identity out lets React bail out of the update.
 */
export function prunePending(prev: Record<string, string>, stagedUids: string[]): Record<string, string> {
    const staged = new Set(stagedUids);
    const keys = Object.keys(prev);
    if (keys.every((uid) => staged.has(uid))) return prev;
    const next: Record<string, string> = {};
    for (const uid of keys) if (staged.has(uid)) next[uid] = prev[uid];
    return next;
}

/**
 * The unpaid SACRIFICE to flag on the VITAE ring when a die is refused (null =
 * no callout). The refusing card is the one hit, or, for a loose drop in the
 * play area, the only staged card. Only a colour-legal die on a card that holds
 * no die is refused by the card's PAID line; the shortfall is the engine's.
 */
export function refusedDieShortfall(
    die: { color: string; isX?: boolean },
    hitUid: string | null,
    stagedUids: string[],
    hand: readonly CombatCardVM[],
    pendingByUid: Record<string, string>,
): { cost: number; vitae: number } | null {
    const uid = hitUid ?? (stagedUids.length === 1 ? stagedUids[0] : null);
    const card = uid ? hand.find((c) => c.uid === uid) : undefined;
    if (!card || pendingByUid[card.uid] || !dieCanPowerCardVM(die, card.stance)) return null;
    return card.play?.paidShortfall ?? null;
}

/** Clear every pending die pick — the same object when already empty, so the
 *  turn-change reset (and the mount pass) costs no extra board commit (same
 *  reason as {@link prunePending}). */
export function clearPending(prev: Record<string, string>): Record<string, string> {
    return Object.keys(prev).length === 0 ? prev : {};
}

/**
 * The first staged card that holds a die on a PAID line whose random discard
 * cannot be paid (the engine's `paidDiscard`), or null. End turn is held
 * while one is staged.
 */
export function unpayableDiscardStaged(
    stagedUids: readonly string[],
    hand: readonly CombatCardVM[],
    armed: (uid: string) => boolean,
): { uid: string; name: string; discard: number; held: number } | null {
    for (const uid of stagedUids) {
        const card = hand.find((c) => c.uid === uid);
        const sf = card?.play?.paidDiscard;
        if (card && sf && armed(uid)) return { uid, name: card.name, discard: sf.discard, held: sf.held };
    }
    return null;
}

/** The armed staged card's tint (keyword/value/border + the APPLY ribbon).
 *  Every play lands printed, so there is one armed tint. */
const ARMED_ACCENT = HUE.stoneGrey;

// Render a sentence with each keyword name BOLDED (Sanguine-Step style). Shared by
// the large inspect card FACE (here) and the inspect modal (CombatEncounterPanel).
export function OutcomeText({ text, names, base, bold, numberOfLines }: { text: string; names: string[]; base: StyleProp<TextStyle>; bold: StyleProp<TextStyle>; numberOfLines?: number }) {
    const escaped = names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).filter(Boolean);
    if (escaped.length === 0) return <Text style={base} numberOfLines={numberOfLines}>{text}</Text>;
    const upper = new Set(names.map((n) => n.toUpperCase()));
    const parts = text.split(new RegExp(`(${escaped.join('|')})`, 'gi'));
    return (
        <Text style={base} numberOfLines={numberOfLines}>
            {parts.map((p, i) => (upper.has(p.toUpperCase()) ? <Text key={i} style={bold}>{p}</Text> : <Text key={i}>{p}</Text>))}
        </Text>
    );
}

/** How long a die or a card in the hand is held still before it is read. */
const HOLD_TO_READ_MS = 450;

// ── Dice row (the shelf above the hand) ─────────────────────────────────

// ── The hand fan's band ──────────────────────────────────────────────────────
// No corner chrome sits beside the hand: the avatar and END live in the
// footer dock under it, so the fan lays out across the full board width less
// the board's own edge inset.
// Never tighter than a readable sliver, however large the hand.
export const HAND_FAN_MIN_STEP = 28;
// The board's own edge inset on either side of the fan. It must hold the
// outermost card's FREE pill (6pt past the face's left edge) plus the ~9pt its
// top-left corner swings out under a five-card fan's 6deg tilt, or the pill
// is cut at the screen edge.
export const HAND_FAN_BOARD_EDGE = 18;
// The widest a step may grow: a whole card plus this gap. A band with room
// lays the hand out side by side, so no card hides its right-hand (paid) column
// under a neighbour; a phone never has that room and keeps its overlap.
export const HAND_FAN_GAP = 8;
// The fan's bottom padding inside the hand dock, and the room the dock keeps
// above the cards' top edge for the FREE corner pill, which straddles it.
export const HAND_FAN_PAD_BOTTOM = 20;
export const HAND_PILL_OVERHANG = 16;

/**
 * The name band's own left chrome, in points — everything between a card face's
 * left edge and the first pixel of its NAME text.
 *
 * Derived, never guessed, from the styles it sums (all in `useStyles` below):
 *   1.5  `faceCard.borderWidth`
 * + 6    `plateBand.paddingHorizontal` (the left half)
 * + 5    `plateRaritySpacer.width` (the rarity spacer, read by a screen reader)
 * + 5    `plateBand.gap` (spacer → text)
 * = 17.5
 *
 * In the fan, card `i` is covered by card `i+1`, so only `step` points of a
 * covered card show, and this chrome eats the first 17.5 of them. The name
 * draws on one line (shrinking to fit) and runs on under its neighbour; a tap reads it whole.
 *
 * Gated for real: `CombatBoard.handfan.test.tsx` renders
 * {@link useCombatBoardStyles} and sums `faceCard.borderWidth +
 * plateBand.paddingHorizontal + plateRaritySpacer.width + plateBand.gap` off
 * the SHIPPED sheet, so moving any one of those four styles turns this
 * constant red.
 */
export const NAME_BAND_LEFT_CHROME = 17.5;

/**
 * Lay the hand fan out across the full board width.
 *
 * Inputs: `screenW` (viewport width) and `n` (number of fanned cards).
 * Outputs: `band` — the width the fan lays out in (the screen less
 * `HAND_FAN_BOARD_EDGE` each side, never narrower than one card); `step` — the
 * visible width of each non-last card; `overlap` — the negative margin that
 * produces it.
 *
 * Pure: the board calls it once per render. A hand with room sits side by
 * side `HAND_FAN_GAP` apart; a phone hand overlaps, never below the
 * `HAND_FAN_MIN_STEP` sliver.
 */
export function handFanLayout(screenW: number, n: number): { band: number; step: number; overlap: number } {
    const band = Math.max(HAND_CARD_W, screenW - HAND_FAN_BOARD_EDGE * 2);
    const step = n > 1
        ? Math.min(HAND_CARD_W + HAND_FAN_GAP, Math.max(HAND_FAN_MIN_STEP, (band - HAND_CARD_W) / (n - 1)))
        : HAND_CARD_W;
    return { band, step, overlap: HAND_CARD_W - step };
}

// ── The standing card ────────────────────────────────────────────────────────
/** How long a card takes to stand, and so how soon a second tap counts. */
export const STAND_MS = 200;
/** How much larger a standing card is. */
export const STAND_SCALE = 1.06;
/** How far a standing card is above its neighbours, which lie level beside it.
 *  Most of it is the neighbours sinking: the tray above leaves the FREE pill
 *  only a few points before it would cover a die. */
export const STAND_RISE = 10;
/** The height a card in the middle of the resting fan lies at, and a standing one keeps. */
export const FAN_REST_Y = 2;
/** The least of a covered card that shows while another stands, for as many
 *  cards as the screen has room to show that much of. */
export const STAND_MIN_SLIVER = 20;
/** The parted fan's edge inset: its cards lie level, so only the FREE pill's
 *  overhang needs the room. */
export const STAND_EDGE = 8;
/** How far a standing card's FREE pill reaches past its left edge. */
export const STAND_PILL_LEFT = 6 * STAND_SCALE;

/**
 * Part the fan round the standing card so the whole of it can be read.
 *
 * Inputs: `screenW`, `n` cards in the fan and the index of the `standing` one.
 * Output: how far each card moves sideways from where {@link handFanLayout}
 * lays it. Cards before the standing one show their left edge, cards after it
 * start at its right edge, and each shows the same width, never under
 * `STAND_MIN_SLIVER` unless a very full hand would then leave the screen. The
 * last card has none over it, so it lies whole and
 * the parted fan stays on the screen.
 */
export function standingFanLayout(screenW: number, n: number, standing: number): number[] {
    const { step } = handFanLayout(screenW, n);
    const restLeft = (screenW - HAND_CARD_W - (n - 1) * step) / 2;
    const standW = HAND_CARD_W * STAND_SCALE;
    // The cards drawn whole: the standing one, and the last one when that is another.
    const whole = standing === n - 1 ? standW : standW + HAND_CARD_W;
    const covered = standing === n - 1 ? n - 1 : n - 2;
    const room = screenW - STAND_EDGE * 2 - whole;
    // A full hand may use the edge inset too, down to the FREE pill's overhang.
    const least = Math.min(STAND_MIN_SLIVER, (screenW - STAND_PILL_LEFT * 2 - whole) / Math.max(1, covered));
    const shown = covered > 0
        ? Math.min(HAND_CARD_W + HAND_FAN_GAP, Math.max(least, room / covered))
        : 0;
    const left = (screenW - whole - covered * shown) / 2;
    return Array.from({ length: n }, (_, i) => {
        const x = i < standing ? left + i * shown
            // It grows about its own centre, so its unscaled left edge sits inside the grown one.
            : i === standing ? left + i * shown + (standW - HAND_CARD_W) / 2
                : left + standW + (i - 1) * shown;
        return x - (restLeft + i * step);
    });
}

/** What a touch on the board asks the glossary to open: the terms in order
 *  (the first is the heading) and the live numbers they print. */
export type BoardGlossOpen = (ids: readonly BoardTermId[], live?: BoardGlossLive) => void;

/**
 * The glossary terms a tray die opens: its face (BOON, MANA or MISS), then
 * BANKED when it sits in the Reserve and GHOST when it floats. A struck X die
 * opens X DIE and the card-side X beside it.
 */
export function dieGlossTerms(die: Pick<CombatDieVM, 'isX' | 'face' | 'cracked' | 'reserve' | 'floating'>): BoardTermId[] {
    if (die.isX) return ['xdie', 'xvaries'];
    const ids: BoardTermId[] = [];
    if (die.cracked || die.face === 'miss') ids.push('miss');
    else if (die.face === 'special') ids.push('boon');
    else if (die.face === 'mana') ids.push('mana');
    if (die.reserve) ids.push('banked');
    if (die.floating) ids.push('ghost');
    return ids.length > 0 ? ids : ['mana'];
}

// Memoized: a card drag's pickup and drop re-render the board, and the tray's
// GestureDetectors must not re-push their configs to the native module then.
const DiceRow = React.memo(function DiceRow({
    vm, dieGesture, draggingDieId, assignedDieIds, onGloss, onLanded,
}: {
    vm: CombatViewModel;
    dieGesture: (die: CombatDieVM) => ReturnType<typeof Gesture.Exclusive> | ReturnType<typeof Gesture.LongPress>;
    draggingDieId: string | null;
    assignedDieIds: Set<string>;
    /** Opens the X die's gloss on a tap (a live die opens its gloss on a long-press instead). */
    onGloss?: BoardGlossOpen;
    /** Says whether every die of this roll lies still. Stable. */
    onLanded?: (landed: boolean) => void;
}) {
    const AXM = usePalette();
    const styles = useStyles();

    // ── The Roll Ritual ──────────────────────────────────────────────────────
    // The tumble choreographs the four dice onto the faces the engine ALREADY
    // rolled — it never decides an outcome.
    const reducedMotion = useReducedMotion();
    const mode = resolveRollMode({ reducedMotion, instantSettle: shouldInstantSettleDice() });
    // Previous roll's face signatures — diffed so a round-start roll re-tumbles
    // everything while a reroll re-tumbles ONLY the rerolled dice.
    const prevSigRef = useRef<Record<string, string> | null>(null);
    const plansById = useMemo<Record<string, DieRollPlan>>(() => {
        const plans = planDiceRoll(vm.dice, prevSigRef.current, mode, DICE_ROLL_TIMING);
        const byId: Record<string, DieRollPlan> = {};
        for (const p of plans) byId[p.id] = p;
        return byId;
        // vm.dice is the roll identity; prevSigRef is read intentionally-stale.
    }, [vm.dice, mode]);
    useEffect(() => {
        prevSigRef.current = rollSignatureMap(vm.dice);
    }, [vm.dice]);
    // Tap-to-skip + the tray overlay gate (only while a die is mid-tumble).
    const [skipNonce, setSkipNonce] = useState(0);
    const tumblingIds = useRef<Set<string>>(new Set());
    const [anyTumbling, setAnyTumbling] = useState(false);
    const onTumbleChange = useCallback((id: string, on: boolean) => {
        const s = tumblingIds.current;
        if (on) s.add(id); else s.delete(id);
        setAnyTumbling(s.size > 0);
        onLanded?.(s.size === 0);
    }, [onLanded]);

    const { width: screenW } = useWindowDimensions();
    const drawDie = (die: CombatDieVM, size: number) => {
        // Every live die — tray face, Reserve, or GHOST — drags onto a
        // card until it is spent (one die per play).
        // Presenter-computed (CombatDieVM.draggable) so it can never flip
        // while the die's own drag is live. Every die keeps ONE mounted
        // GestureDetector for the same reason: unmounting it mid-gesture
        // killed the pan on web without onEnd/onFinalize (the drop never
        // resolved and the ghost stuck).
        const isAssigned = assignedDieIds.has(die.id);
        // An X die (the `reroll_spent` bag can still land one) is
        // dead — a static struck pip, never draggable.
        if (die.isX) {
            return (
                <View key={die.id} style={[styles.dieXSlot, { width: combatDieFootprint(size).width, height: combatDieFootprint(size).height }]} pointerEvents="box-none">
                <Pressable
                    style={styles.dieXPip}
                    onPress={() => onGloss?.(dieGlossTerms(die))}
                    testID={`combat-die-x-${die.id}`}
                    accessibilityRole="button"
                    accessibilityLabel="X die — blocked, powers nothing"
                    accessibilityHint="Tap to read what an X die is"
                >
                    <Text style={styles.dieXGlyph}>✕</Text>
                </Pressable>
                </View>
            );
        }
        const dieDimmed = draggingDieId === die.id;
        // What the worn weapon's special does, spoken in the die's a11y label.
        const special = vm.specialGloss;
        const node = (
            <View style={[{ width: combatDieFootprint(size).width }, isAssigned ? styles.dieAssigned : null]}>
                {plansById[die.id] ? (
                    <RollingDie
                        die={die}
                        size={size}
                        dimmed={dieDimmed}
                        mode={mode}
                        plan={plansById[die.id]}
                        skipNonce={skipNonce}
                        onTumbleChange={onTumbleChange}
                        assigned={isAssigned}
                        specialText={special}
                    />
                ) : (
                    <CombatDie die={die} size={size} dimmed={dieDimmed} assigned={isAssigned} specialText={special} />
                )}
                {die.reserve ? (
                    <Text style={[styles.dieConv, { color: AXM.sulfur }]} testID={`combat-reserve-${die.id}`}>
                        ⏳{die.pips ? ` +${die.pips}✦` : ''} BANKED
                    </Text>
                ) : null}
                {die.deadened ? (
                    <Text style={[styles.dieConv, { color: AXM.bone }]} testID={`combat-deadened-${die.id}`}>
                        ✕ DEAD
                    </Text>
                ) : null}
                {die.floating ? (
                    <Text style={[styles.dieConv, { color: AXM.sulfur }]} testID={`combat-floating-${die.id}`}>
                        ✦ GHOST
                    </Text>
                ) : null}
            </View>
        );
        // A die that cannot be dragged (a MISS face, a spent die) still
        // reads on a long-press, so it keeps a detector with the hold alone.
        return (
            <GestureDetector key={die.id} gesture={dieGesture(die)}>
                <Animated.View>
                    {node}
                </Animated.View>
            </GestureDetector>
        );
    };
    const shelf = (key: string, dice: CombatDieVM[], size: number, gap: number) => (
        <View key={key} style={[styles.diceRow, size === BANKED_DIE_SIZE ? styles.bankedRow : null, { gap }]} pointerEvents="box-none" testID={`combat-shelf-${key}`}>
            {dice.length > 0 ? <DiceShelf n={dice.length} size={size} gap={gap} /> : null}
            {dice.map((die) => drawDie(die, size))}
        </View>
    );
    const banked = vm.dice.filter((d) => d.reserve);
    const thrown = vm.dice.filter((d) => !d.reserve);

    return (
        <View testID="combat-dice-tray" pointerEvents="box-none">
            {/* A banked die waits on a small shelf of its own, above this turn's. */}
            {banked.length > 0 ? shelf('banked', banked, BANKED_DIE_SIZE, BANKED_DIE_GAP) : null}
            {thrown.length > 0
                ? shelfRows(thrown, screenW).map((row, i) => shelf(`tray-${i}`, row.dice, TRAY_DIE_SIZE, row.gap))
                : shelf('tray-0', [], TRAY_DIE_SIZE, 0)}
            {/* Tap-to-skip: while any die is mid-tumble a
                transparent overlay catches a tap and snaps every die to its
                settled (engine-rolled) face. Absent once settled, so it never
                sits in front of the dice drags. */}
            {anyTumbling ? (
                <Pressable
                    style={StyleSheet.absoluteFill}
                    onPress={() => setSkipNonce((n) => n + 1)}
                    testID="combat-dice-skip"
                    accessibilityRole="button"
                    accessibilityLabel="Skip the dice roll animation"
                />
            ) : null}
        </View>
    );
});

// ── Staged card (die socket · fused APPLY ribbon) ────────────────────────────

/** The amount stepper's − and +, in points: full-size targets, two abreast on
 *  the narrowest staged card (92). */
export const X_STEP_MIN_W = 44;
export const X_STEP_H = 36;
/** How far the APPLY ribbon's touch area reaches past the ribbon; under the
 *  stepper not upward, where the buttons are. */
const APPLY_SLOP = 8;
const APPLY_SLOP_UNDER_STEPPER = { top: 0, bottom: APPLY_SLOP, left: APPLY_SLOP, right: APPLY_SLOP };

export const StagedCard = React.memo(function StagedCard({
    card, assignedDie, onApply, gesture, register, compact = false, popKey = 0, socketPulse = false,
    dropIneligible = false, rejectKey = 0, freeProminent = false, x = null, onX, onRefuse, onRefuseDiscard,
    secondDie = null, secondAdds = null, onReturnDie, paying = false,
}: {
    /** Its DISCARD is being chosen: APPLY is already pressed, so the ribbon is
     *  not drawn (it keeps its room, and the card does not move). */
    paying?: boolean;
    /** The second die staged on this card (a worn piece takes one). */
    secondDie?: CombatDieVM | null;
    /** The capped second DEAL: with `secondDie` what it adds, without it what
     *  one could add (the cue). Null = no second die can be had. */
    secondAdds?: number | null;
    /** Takes one of the two staged dice back (uid, which). */
    onReturnDie?: (uid: string, which: 'first' | 'second') => void;
    card: CombatCardVM;
    /** A refused APPLY on an armed PAID line whose random discard cannot be
     *  paid: the board shakes this card and names the shortfall (uid). */
    onRefuseDiscard?: (uid: string) => void;
    /** A refused APPLY hands up the line's unpaid SACRIFICE (null when the
     *  refusal is not the SACRIFICE floor) for the VITAE ring callout. */
    onRefuse?: (shortfall: { cost: number; vitae: number } | null) => void;
    assignedDie: CombatDieVM | null;
    /** The amount chosen for an armed "SACRIFICE any amount" line (null = none). */
    x?: number | null;
    /** Steps that amount (uid, delta). */
    onX?: (uid: string, delta: number) => void;
    /** Stable dispatcher — called with the card uid (memo-friendly). */
    onApply: (uid: string) => void;
    gesture: ReturnType<typeof Gesture.Exclusive>;
    /** Stable registrar — (uid, node) for the die drop-target measurement. */
    register: (uid: string, node: View | null) => void;
    compact?: boolean;
    /** Rising nonce: when it changes (>0) this card just received a dropped die →
     *  a brief 1.05 scale-pop confirms the drop landed HERE (and only here). */
    popKey?: number;
    /** True while a die drag is live — highlights the empty die socket. (A static
     *  highlight, deliberately not an animation: N staged cards each running an
     *  infinite pulse measurably chugged die drags.) */
    socketPulse?: boolean;
    /** THE COLOR LAW + staging law during a die drag: true while the dragged
     *  die CANNOT land on this card — off-color (non-wild) OR the card already
     *  carries a dropped die — the card dims like every other disabled
     *  control and reads disabled to a11y; the drop itself is rejected in
     *  `resolveDieDropTarget`. */
    dropIneligible?: boolean;
    /** Rising nonce: a drop on this card was just REJECTED → a brief shake
     *  (the loud-rejection cue; the reason line renders at board level). */
    rejectKey?: number;
    /** Dead-tray state (no die in the tray can power ANY hand card): the
     *  FREE action is the out — the APPLY · FREE ribbon reads prominent. */
    freeProminent?: boolean;
}) {
    const AXM = usePalette();
    const styles = useStyles();
    const f = card.face;
    // Drop-confirmation pop (a nudge, not the full status-proc "main event")
    // and rejection SHAKE (a quick left-right shudder on the exact card that
    // refused the drop) — lib/juice primitives, reduced-motion + escape-hatch
    // gated centrally.
    const popStyle = useJuicePulse(popKey, 0.4);
    const shakeStyle = useJuiceShake(rejectKey, 'low');
    const slate = useFightSlate();
    const armed = assignedDie !== null;
    const armedColor = armed ? ARMED_ACCENT : AXM.bone;
    // Staged faces track the hand-card proportion.
    const cardW = compact ? 92 : 112;
    const cardH = compact ? 135 : 164;
    // The APPLY suffix: a powered play names the die color; the dieless out
    // reads FREE.
    // A program line the engine says cannot be played now: the ribbon names
    // the reason and refuses the tap (a die does not change a FREE refusal).
    const blocked = card.play ? (armed ? card.play.paidBlock : card.play.freeBlock) : null;
    const applyGold = !blocked && (armed || !!freeProminent);
    const xRange = armed ? card.play?.xRange ?? null : null;
    const stepping = xRange !== null && x !== null;
    const payOff = card.play?.payOff;
    const applyLabel = blocked
        ? `✕ ${blocked}`
        : payOff !== undefined
        ? PROGRAM_COPY.payOff(payOff)
        : !armed
        ? 'APPLY · FREE'
        : secondDie
            ? 'APPLY · 2 DICE'
        : assignedDie?.color
            ? `APPLY · ${assignedDie.color.toUpperCase()} DIE`
            : 'APPLY · POWERED';
    const secondA11y = secondAdds === null ? ''
        : ` ${secondDie ? SECOND_DIE_COPY.a11y(secondAdds) : SECOND_DIE_COPY.cueA11y(secondAdds)}`;
    return (
        <View style={styles.stagedCol}>
            <GestureDetector gesture={gesture}>
                <Animated.View
                    ref={(node) => register(card.uid, node as unknown as View | null)}
                    entering={STAGED_CARD_ENTERING}
                    testID={`combat-staged-${card.uid}`}
                    accessible
                    accessibilityRole="button"
                    accessibilityState={{ disabled: dropIneligible }}
                    accessibilityLabel={dropIneligible
                        ? card.play?.paidBlock
                            ? `${spokenCardName(card.name, card.cardId)} staged — ${PROGRAM_COPY.blocked(card.name, card.play.paidBlock)}.`
                            : `${spokenCardName(card.name, card.cardId)} staged — only a ${card.stance.toUpperCase()} or WILD die can power this card.`
                        : assignedDie
                            ? `${spokenCardName(card.name, card.cardId)} staged — ${f.verbLine}. ${combatDieA11yLabel(assignedDie, { assigned: true })}.${secondA11y} Tap to unstage.`
                            : `${spokenCardName(card.name, card.cardId)} staged — ${f.verbLine}. Tap to unstage.`}
                >
                  {/* inner wrappers carry the drop-pop scale + reject shake so
                      neither fights the outer entering animation's transform —
                      nested so each juice primitive's own transform composes
                      independently (RN style-array merge does not combine two
                      `transform` arrays) — and the COLOR-LAW dim (an off-color
                      die in flight can't land here; matches the
                      sigRune/dieAssigned disabled-opacity language). */}
                  <Animated.View style={shakeStyle}>
                  <Animated.View style={[popStyle, dropIneligible ? { opacity: 0.4 } : null]}>
                    <CombatCardFace
                        card={card}
                        width={cardW}
                        height={cardH}
                        accent={armed ? armedColor : null}
                    />
                    {/* The stone face has no frame line of its own to tint, so an armed
                        card wears a gold ring round it: this one is ready to APPLY. */}
                    {slate && armed && !blocked ? (
                        <View style={styles.armedEdge} pointerEvents="none" testID="combat-armed-ring">
                            <View style={[styles.armedRing, { borderColor: slate.gold.fill }]} testID="combat-armed-ring-gold">
                                <View style={styles.armedInner} />
                            </View>
                        </View>
                    ) : null}
                    {/* die socket notched into the top-right corner: dashed target while
                        empty (highlighted during a die drag), the assigned die once armed. */}
                    {/* testID must NOT share the `combat-die-` prefix (e2e drags dice by prefix) */}
                    {payOff !== undefined ? null : <View style={[styles.dieSocket, socketPulse && !assignedDie ? { transform: [{ scale: 1.12 }] } : null]} testID={assignedDie ? undefined : `combat-socket-${card.uid}`}>
                        {assignedDie ? (
                            <View testID="combat-staged-die">
                                {/* The socket's copy answers to its OWN id — the prefix
                                    warning above applies to the die face too, not just
                                    this wrapper: an armed card otherwise put a second
                                    `combat-die-<id>` node on the board. */}
                                <CombatDie die={assignedDie} size={compact ? 26 : 32} testID="combat-staged-die-face" assigned nested />
                            </View>
                        ) : (
                            <View style={[styles.dieSocketEmpty, socketPulse ? { borderColor: AXM.sulfur, backgroundColor: 'rgba(212,192,38,0.18)' } : null, slate && BARE]}>
                                {slate ? <MarkerArt marker={socketPulse ? slate.markers.gold : slate.markers.plain} testID={`slate-socket-${socketPulse ? 'gold' : 'stone'}`} /> : null}
                                <Text style={[styles.dieSocketGlyph, socketPulse ? { color: AXM.sulfur } : null, slate && { color: socketPulse ? slate.markers.gold.ink : slate.markers.plain.ink }]}>⬡</Text>
                            </View>
                        )}
                    </View>}
                  </Animated.View>
                  </Animated.View>
                </Animated.View>
            </GestureDetector>
            {/* The second die, under the card and outside its gesture, so a
                touch here never unstages the card. */}
            {assignedDie && secondAdds !== null ? (
                <View style={[styles.secondRow, { minWidth: cardW }, socketPulse && !secondDie ? styles.secondRowPulse : null, slate && BARE]} testID={`combat-second-${card.uid}`}>
                    {slate ? <Stone scale={0.07} testID="slate-second" /> : null}
                    {secondDie ? (
                        <>
                            {([['first', assignedDie], ['second', secondDie]] as const).map(([which, die]) => (
                                <Pressable
                                    key={which}
                                    onPress={() => onReturnDie?.(card.uid, which)}
                                    hitSlop={4}
                                    accessibilityRole="button"
                                    accessibilityLabel={SECOND_DIE_COPY.returnA11y(die.stanceLabel)}
                                    testID={`combat-return-${which}-${card.uid}`}
                                >
                                    <CombatDie die={die} size={18} testID={`combat-strip-die-${which}`} assigned nested />
                                </Pressable>
                            ))}
                            <Text style={[styles.secondAdds, slate && { color: slate.inks.stone.words }]} numberOfLines={1} testID={`combat-second-adds-${card.uid}`}>
                                {SECOND_DIE_COPY.staged(secondAdds)}
                            </Text>
                        </>
                    ) : (
                        <>
                            <View style={[styles.secondSocket, slate && BARE]} testID={`combat-second-socket-${card.uid}`}>
                                {/* A die in flight that this socket takes stands it on the gold marker. */}
                                {slate ? <MarkerArt marker={socketPulse ? slate.markers.gold : slate.markers.plain} testID={socketPulse ? 'slate-second-socket-gold' : 'slate-second-socket'} /> : null}
                                <Text style={[styles.secondSocketGlyph, slate && { color: socketPulse ? slate.markers.gold.ink : slate.markers.plain.ink }]} testID={`combat-second-glyph-${card.uid}`}>＋</Text>
                            </View>
                            <View>
                                <Text style={[styles.secondLabel, slate && { color: slate.inks.stone.words }]} numberOfLines={1}>{SECOND_DIE_COPY.label}</Text>
                                <Text style={[styles.secondAdds, slate && { color: slate.inks.stone.words }]} numberOfLines={1} testID={`combat-second-adds-${card.uid}`}>
                                    {SECOND_DIE_COPY.staged(secondAdds)}
                                </Text>
                            </View>
                        </>
                    )}
                </View>
            ) : null}
            {stepping ? (
                <View style={[styles.xRow, { width: cardW }, slate && BARE]} testID={`combat-x-${card.uid}`}>
                    {slate ? <Stone scale={0.08} testID="slate-x" /> : null}
                    {/* The label gives way first; the amount never shrinks, so a
                        two-digit amount is never the part that is cut. */}
                    <View style={styles.xMiddle}>
                        <Text style={[styles.xLabel, slate && { color: slate.inks.stone.words }]} numberOfLines={1} testID={`combat-x-label-${card.uid}`}>{PROGRAM_COPY.xLabel}</Text>
                        <Text style={[styles.xAmount, slate && { color: slate.inks.stone.words }]} numberOfLines={1} testID={`combat-x-value-${card.uid}`}>{String(x)}</Text>
                    </View>
                    {/* Each button is its whole touch area: no hitSlop, so
                        neither reaches the other or the ribbon below. */}
                    <View style={styles.xSteps}>
                        <Pressable onPress={() => onX?.(card.uid, -1)} style={[styles.xStep, slate && BARE]} accessibilityRole="button" accessibilityLabel={PROGRAM_COPY.xLess} testID={`combat-x-less-${card.uid}`}>
                            {slate ? <MarkerArt marker={slate.markers.plain} testID="slate-x-less" /> : null}
                            <Text style={[styles.xStepGlyph, slate && { color: slate.markers.plain.ink }]}>−</Text>
                        </Pressable>
                        <Pressable onPress={() => onX?.(card.uid, 1)} style={[styles.xStep, slate && BARE]} accessibilityRole="button" accessibilityLabel={PROGRAM_COPY.xMore} testID={`combat-x-more-${card.uid}`}>
                            {slate ? <MarkerArt marker={slate.markers.plain} testID="slate-x-more" /> : null}
                            <Text style={[styles.xStepGlyph, slate && { color: slate.markers.plain.ink }]}>+</Text>
                        </Pressable>
                    </View>
                </View>
            ) : null}
            <Pressable
                onPress={() => {
                    if (blocked) {
                        juiceHaptics.notify(Haptics.NotificationFeedbackType.Error);
                        onRefuse?.((armed ? card.play?.paidShortfall : card.play?.freeShortfall) ?? null);
                        if (armed && card.play?.paidDiscard) onRefuseDiscard?.(card.uid);
                        return;
                    }
                    Haptics.impactAsync(armed ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
                    onApply(card.uid);
                }}
                testID={`combat-apply-${card.uid}`}
                accessibilityRole="button"
                accessibilityState={{ disabled: !!blocked }}
                accessibilityLabel={blocked ? `Cannot apply: ${blocked}` : payOff !== undefined ? PROGRAM_COPY.payOffA11y(card.name, payOff) : armed ? `Apply powered: ${card.bottomActionText}` : `Apply free: ${card.topActionText}`}
                // Under the amount stepper the ribbon's touch area stops at its
                // own top edge, so − and + share none of it.
                hitSlop={stepping ? APPLY_SLOP_UNDER_STEPPER : APPLY_SLOP}
                style={[
                    styles.applyRibbon,
                    stepping && { marginTop: 0 },
                    { borderColor: armed ? armedColor : AXM.bone, backgroundColor: armed ? 'rgba(91,191,106,0.16)' : 'rgba(0,0,0,0.55)', width: cardW },
                    // Dead-tray telegraph: the FREE line is the live out — the
                    // ribbon lights sulfur so it reads as THE button to press.
                    !armed && freeProminent && { borderColor: AXM.sulfur, backgroundColor: 'rgba(212,192,38,0.16)' },
                    blocked ? { borderColor: AXM.blood, backgroundColor: AXM.bloodSubtle } : null,
                    compact && { paddingVertical: 3 },
                    paying && { opacity: 0 },
                    slate && BARE,
                ]}
            >
                {/* Gold when it is the thing to tap: an armed card, or the dead tray's only out. */}
                {slate ? (applyGold
                    ? <CutFill fill={slate.gold.fill} cut={8} testID="slate-apply-gold" />
                    : <Stone scale={0.08} testID="slate-apply-stone" />) : null}
                <Text style={[styles.applyText, { color: blocked ? AXM.blood : armed ? armedColor : freeProminent ? AXM.sulfur : AXM.parchment }, slate && { color: blocked ? onStoneInk(slate, slate.bars.foe) : applyGold ? slate.gold.ink : slate.inks.stone.words }, (compact || blocked) && { fontSize: 10, letterSpacing: 0.4 }]} numberOfLines={blocked ? 2 : 1} adjustsFontSizeToFit={!blocked}>
                    {applyLabel}
                </Text>
            </Pressable>
        </View>
    );
});

// ── The momentum chain chip ──────────────────────────────────────────────────

const CHAIN_GLYPHS: Record<string, string> = { heart: '♥', body: '⚡', mind: '★' };

// The momentum chip's ⓘ tap mark is a plated box of this width, set apart by
// this gap; `chipInfoGutter` mirrors the pair on the row's leading edge so the
// readout stays on the centre line.
// The glyph measures ~15pt in the capture (U+24D8 rides wide), so the box is
// sized to seat it with a plate's worth of air, borders included.
export const CHIP_INFO_MARK_W = 24;
export const CHIP_INFO_MARK_GAP = 5;

/** The momentum chain: a single color + length (heart→body→mind). A BREAK
 *  collapses it to null and reads LOUD (strict rule — the chip teaches it); a
 *  SURGE flashes gold.
 *
 *  Inputs: the momentum-V2 VM and the "how momentum works" opener. Output: the
 *  chip row. The chip opens a popup, so it carries a visible ⓘ mark. The mark
 *  carries its own backing plate (it sits on the arena floor, not on the
 *  readout's plate) and a mirrored leading gutter, so marking the chip neither
 *  costs the mark its contrast nor costs the readout its centre line. */
const MomentumChainChip = React.memo(function MomentumChainChip({ vm, onPress }: { vm: CombatMomentumV2VM; onPress?: () => void }) {
    const AXM = usePalette();
    const styles = useStyles();
    const slate = useFightSlate();
    const { color, length, chain, surgeAt, next, anyOf, broke, surged, a11y } = vm;
    const advancing = next ? [next] : anyOf;
    return (
        <Pressable
            style={styles.wheelRow}
            onPress={onPress}
            testID="combat-momentum-v2"
            accessibilityRole="button"
            accessibilityLabel={a11y}
            accessibilityHint="Tap for how momentum works"
        >
            {/* The tap mark's mirror: an empty box of the mark's own
                footprint, so the readout stays on the centre line. */}
            <View style={styles.chipInfoGutter} testID="combat-momentum-info-gutter" />
            {broke ? (
                <Text style={[styles.chainBroke, { color: slate ? onGroundInk(slate, slate.bars.foe) : AXM.blood }]} allowFontScaling={false} testID="combat-momentum-broke">
                    ✕ MOMENTUM BROKEN
                </Text>
            ) : surged ? (
                <Text style={[styles.wheelCharged, { color: AXM.sulfur, textShadowColor: AXM.sulfur }, slate && [NO_SHADOW, { color: slate.inks.ground.words }]]} allowFontScaling={false} testID="combat-momentum-surged">
                    ✦ MOMENTUM SURGE
                </Text>
            ) : color === null || length === 0 ? (
                <View>
                    {slate ? <Stone scale={0.07} testID="slate-momentum" /> : null}
                    <Text style={[styles.chainEmpty, { color: AXM.ash }, slate && [BARE, { color: slate.inks.stone.words }]]} allowFontScaling={false} testID="combat-momentum-empty">○ no momentum</Text>
                </View>
            ) : (
                <>
                    {Array.from({ length: surgeAt }, (_u, i) => {
                        // Each lit node keeps the stance that was ACTUALLY played
                        // (vm.chain, play order) — a heart→body chain reads ♥ ⚡,
                        // never two copies of the chain's current color.
                        const link = chain[i];
                        const filled = link !== undefined;
                        const nodeHex = link ? STANCE_COLORS[link] : AXM.ash;
                        return (
                            <View
                                key={i}
                                style={[
                                    styles.chainNode,
                                    { borderColor: filled ? nodeHex : AXM.ash, backgroundColor: filled ? `${nodeHex}30` : 'rgba(0,0,0,0.5)' },
                                    slate && BARE,
                                ]}
                            >
                                {slate ? <MarkerArt marker={slate.markers.plain} testID={`slate-momentum-node-${i}`} /> : null}
                                <Text style={[styles.wheelGlyph, { color: filled ? nodeHex : AXM.ash, textShadowColor: filled ? nodeHex : 'transparent' }, slate && [NO_SHADOW, { color: filled ? onStoneInk(slate, nodeHex, 3) : slate.inks.stone.quiet }]]} allowFontScaling={false}>
                                    {link ? (CHAIN_GLYPHS[link] ?? '◆') : '·'}
                                </Text>
                            </View>
                        );
                    })}
                    {advancing.length > 0 ? (
                        <Text style={[styles.chainNext, { color: AXM.bone }, slate && { color: slate.inks.ground.words }]} allowFontScaling={false} testID="combat-momentum-next">
                            →
                            {advancing.map((c) => (
                                <Text key={c} style={{ color: STANCE_COLORS[c] ?? AXM.bone }} testID={`combat-momentum-next-${c}`}>
                                    {' '}{CHAIN_GLYPHS[c] ?? ''}
                                </Text>
                            ))}
                        </Text>
                    ) : null}
                </>
            )}
            {/* The tap mark. Always drawn, in every chain state. */}
            {/* The info sign is drawn, not typed: not every renderer has the glyph. */}
            <View style={[styles.chipInfoMark, slate && BARE]} testID="combat-momentum-info-mark">
                {slate ? <Stone scale={0.06} testID="slate-momentum-info" /> : null}
                <View>
                    <Svg width={13} height={13} viewBox="0 0 12 12">
                        <Circle cx={6} cy={6} r={5} fill="none" stroke={slate ? slate.inks.stone.words : AXM.bone} strokeWidth={1.2} />
                        <Path d="M6 5.4 V8.8" stroke={slate ? slate.inks.stone.words : AXM.bone} strokeWidth={1.6} strokeLinecap="round" />
                        <Circle cx={6} cy={3.4} r={0.95} fill={slate ? slate.inks.stone.words : AXM.bone} />
                    </Svg>
                </View>
            </View>
        </Pressable>
    );
});

// ── The board ────────────────────────────────────────────────────────────────

export interface CombatBoardProps {
    vm: CombatViewModel;
    /** Told when the dice stop or start tumbling, so the drag ghost greys on the same beat as the hand. */
    onDiceLanded?: (landed: boolean) => void;
    drag: DragController;
    stagedUids: string[];
    /** Commit the staged card. `power` true → power it with `dieId` (the die the
     *  player dropped on it); `power` false → the FREE base action, no die
     *  (hazard model — the die is optional). */
    /** `x` is the amount chosen for a "SACRIFICE any amount" line;
     *  `secondDieId` the second die on a PAID attack. */
    onApply: (uid: string, dieId: string | null, power: boolean, x?: number, secondDieId?: string, discardUids?: string[]) => void;
    /** The engine's `programDiscardOptions` on the live fight: a play that has
     *  a DISCARD to choose is held until the cards are touched. */
    discardOptions?: DiscardOptions;
    /** The fight takes no more plays (the mercy check, or it is over): an open
     *  choice closes. */
    halted?: boolean;
    /** The engine's `secondDieOffer` on the live fight. Given only while a
     *  worn piece takes a second die (`vm.takesSecondDie`). */
    secondDie?: (uid: string, secondDieId: string, firstDieId: string, x?: number) => SecondDieOffer;
    onStage: (uid: string) => void;
    onUnstage: (uid: string) => void;
    onDiscard: (uid: string) => void;
    onSignature: (id: string) => void;
    onEndPhase: () => void;
    /** True while a threat phase is resolving (and its fx timeline plays).
     *  The END button renders disabled + dimmed and the auto-apply/end-phase
     *  handler no-ops, so a touch double-tap can't machine-gun several phases. */
    resolving?: boolean;
    onInspect: (card: CombatCardVM) => void;
    onChip?: (e: CombatEffectChipVM) => void;
    /** A touch on a board word or mark (the Conviction chip, a die, the piles,
     *  `IN PLAY`) asks the glossary to open. The board drops
     *  the touch while a drag is live or a phase resolves. */
    onGloss?: BoardGlossOpen;
    /** A hold on a Signature skill that cannot be spent. */
    onSignatureRefused?: (s: CombatSignatureVM) => void;
    /** Tap the player avatar → the pilgrim modal (stats, effects, combat log). */
    onPlayerInspect?: () => void;
    /** Tap the momentum chip → how-momentum-works popup. */
    onMomentumInfo?: () => void;
    /** Latest resolved engine events (drives enemy/player resolution feedback). */
    fx?: CombatFx;
    /** Reports the enemy HUD's measured bottom edge (screen-top-relative) on
     *  every layout pass, so a panel-level sibling anchored under the same HUD
     *  can track its real height instead of the static `COMBAT_HUD_HEIGHT`
     *  estimate. */
    onHudLayout?: (height: number) => void;
    /** The live map region (`vm.region` from the exploration screen), keying
     *  the arena backdrop plate. Omitted by the dev-only sandbox
     *  route, which falls back to the plate every unmapped region gets. */
    region?: string;
    /** The map node the fight was walked to, passed on so the pane can show a
     *  plate the node names. Omitted when the fight has no node. */
    nodeId?: string;
    /** Pays the Toll-Keeper's toll (phase EN1l). */
    onPayToll?: () => void;
    /** The run's flags, which say what the player has already done: the play
     *  region rests on at most one how-to-play hint for the rest. Omitted, no
     *  hint shows. */
    hintFlags?: readonly string[];
    /** A line said in the play hint's place, instead of it. */
    restartNotice?: string;
}

/** The DISCARD choice's spacing: under and over the card being paid for (its
 *  die stands above its corner), off the screen's edges, and where the prompt
 *  goes before the board is measured. */
const CHOICE_UNDER_STAGED = 16;
const CHOICE_OVER_STAGED = 16;
const CHOICE_EDGE = 6;
const CHOICE_PROMPT_RISE = 200;

export const CombatBoard = React.memo(function CombatBoard({
    vm, drag, stagedUids, hintFlags, restartNotice, onApply, onStage, onUnstage, onDiscard, onSignature, onEndPhase, resolving = false, onInspect, onChip, onGloss, onSignatureRefused, onPlayerInspect, onMomentumInfo, fx,
    onHudLayout, region, nodeId, onPayToll, secondDie, onDiceLanded, discardOptions, halted = false,
}: CombatBoardProps) {
    const AXM = usePalette();
    const styles = useStyles();
    const slate = useFightSlate();
    const floorWords = slate && { color: slate.inks.ground.words };
    // Null-safe insets (the context is null with no SafeAreaProvider, e.g. in tests).
    const insets = useContext(SafeAreaInsetsContext);
    const topInset = insets?.top ?? 0;
    const bottomInset = insets?.bottom ?? 0;
    // Measured HUD bottom (see `onHudLayout` doc above) — falls back to the
    // static estimate until the first layout pass lands, same pattern as
    // `sigTop` below.
    const [hudMeasuredH, setHudMeasuredH] = useState(0);
    const hudBottom = hudMeasuredH > 0 ? hudMeasuredH : topInset + COMBAT_HUD_HEIGHT;
    const handleHudLayout = useCallback((h: number) => {
        setHudMeasuredH(h);
        onHudLayout?.(h);
    }, [onHudLayout]);
    const { width: screenW, height: screenH } = useWindowDimensions();
    const playAreaRef = useRef<View | null>(null);
    const scrapRef = useRef<View | null>(null);
    const setScrapRef = useCallback((node: View | null) => { scrapRef.current = node; }, []);
    // Per-staged-card measurable frames — used to drop a die onto a SPECIFIC card.
    const stagedRefs = useRef<Map<string, View>>(new Map());

    // Per-card die selection: the die the player has dragged onto each staged card
    // but not yet APPLYd. Local UI state — selecting/re-selecting is free; APPLY is
    // the commit. Each staged card shows exactly the die dragged onto it.
    const [pendingDieByUid, setPendingDieByUid] = useState<Record<string, string>>({});
    // The second die per staged card, under a worn piece that takes one.
    const [pendingSecondByUid, setPendingSecondByUid] = useState<Record<string, string>>({});
    // The amount chosen per staged card for a "SACRIFICE any amount" line.
    const [xByUid, setXByUid] = useState<Record<string, number>>({});
    // Rising drop-confirmation nonce for the card a die just landed on (scale-pop).
    const [dropPop, setDropPop] = useState<{ uid: string; n: number }>({ uid: '', n: 0 });
    // Loud rejection: a rejected die drop shakes
    // the refusing card (`uid` — '' for a loose rejection) and surfaces the
    // reason as a visible line, auto-cleared after a beat.
    const [dropReject, setDropReject] = useState<{ uid: string; reason: string; n: number }>({ uid: '', reason: '', n: 0 });
    useEffect(() => {
        if (dropReject.n === 0) return;
        const t = setTimeout(() => setDropReject((prev) => (prev.n === dropReject.n ? { uid: '', reason: '', n: prev.n } : prev)), 2200);
        return () => clearTimeout(t);
    }, [dropReject.n]);
    // The SACRIFICE floor callout: a line refused because its SACRIFICE would
    // leave the player below 1 VITAE flags the VITAE ring with the engine's
    // numbers (the card VM's shortfall); any other refusal passes null. The
    // ring's label change is only heard with focus already on it, so each
    // refusal also announces the floor line once to a screen reader.
    const [vitaeCallout, setVitaeCallout] = useState<{ cost: number; vitae: number; n: number } | null>(null);
    const calloutN = useRef(0);
    const maxVitae = vm.player.maxHp;
    const flagShortfall = useCallback((sf: { cost: number; vitae: number } | null | undefined) => {
        if (!sf) return;
        calloutN.current += 1;
        setVitaeCallout({ cost: sf.cost, vitae: sf.vitae, n: calloutN.current });
        AccessibilityInfo.announceForAccessibility(PROGRAM_COPY.floorA11y(sf.vitae, maxVitae, sf.cost));
    }, [maxVitae]);
    useEffect(() => {
        if (!vitaeCallout) return;
        const t = setTimeout(() => setVitaeCallout(null), SACRIFICE_CALLOUT_MS);
        return () => clearTimeout(t);
    }, [vitaeCallout]);
    const stagedKey = stagedUids.join(',');
    // The one card standing in the hand. It lies down when the turn changes or
    // a card is staged or taken back; the touches below move it.
    const [standingUid, setStandingUid] = useState<string | null>(null);
    const standSettled = useRef(false);
    const [diceLanded, setDiceLandedState] = useState(true);
    const setDiceLanded = useCallback((landed: boolean) => { setDiceLandedState(landed); onDiceLanded?.(landed); }, [onDiceLanded]);
    useEffect(() => { setStandingUid(null); }, [vm.turnLabel, stagedKey]);
    useEffect(() => {
        standSettled.current = false;
        if (!standingUid) return;
        const t = setTimeout(() => { standSettled.current = true; }, STAND_MS);
        return () => clearTimeout(t);
    }, [standingUid]);
    // A touch anywhere on the board but a card in the hand lays it down. The
    // capture phase sees every touch and claims none, so whatever was touched
    // still does its own work.
    const handTouched = useRef(false);
    const onBoardTouch = useCallback(() => {
        handTouched.current = false;
        queueMicrotask(() => { if (!handTouched.current) setStandingUid(null); });
        return false;
    }, []);
    const onHandTouch = useCallback(() => { handTouched.current = true; return false; }, []);
    // Clear pending selections when the turn's dice change…
    useEffect(() => { setPendingDieByUid(clearPending); setPendingSecondByUid(clearPending); }, [vm.turnLabel]);
    // …and drop entries for cards that are no longer staged.
    useEffect(() => {
        setPendingDieByUid((prev) => prunePending(prev, stagedUids));
        setPendingSecondByUid((prev) => prunePending(prev, stagedUids));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [stagedKey]);

    // Card stance by uid — the COLOR LAW checks key off this (uid → stance is
    // immutable for the life of the hand entry).
    const stanceOfUid = (uid: string): string | undefined => vm.hand.find((c) => c.uid === uid)?.stance;
    // Why a card's PAID line cannot be played now (null = it can): a die is
    // never dropped on such a card.
    const paidBlockOfUid = (uid: string): string | null => vm.hand.find((c) => c.uid === uid)?.play?.paidBlock ?? null;
    // DISPLAY (decoupled from commit): a staged card shows the die dropped on
    // it, but only while that die is still usable AND color-legal (drops are
    // already gated — this is the belt to the drop's braces), else null → the
    // card reads as FREE (no die). Nothing ever auto-attaches.
    const assignedDieFor = (uid: string): CombatDieVM | null => {
        const pid = pendingDieByUid[uid];
        if (!pid) return null;
        const d = vm.dice.find((x) => x.id === pid);
        const stance = stanceOfUid(uid);
        return d && !d.spent && !d.isX && stance && dieCanPowerCardVM(d, stance) ? d : null;
    };
    // An armed X line's amount: the player's pick, clamped to the engine's
    // range, starting at the minimum.
    const xFor = (uid: string): number | null => {
        const range = vm.hand.find((c) => c.uid === uid)?.play?.xRange;
        if (!range || range.max < range.min) return null;
        return Math.max(range.min, Math.min(range.max, xByUid[uid] ?? range.min));
    };

    // ── the second die ───────────────────────────────────────────────────────
    // What the engine says of `dieId` as the second die on a card that holds
    // one: null where the question does not arise.
    const offerFor = (uid: string, dieId: string): SecondDieOffer | null => {
        const first = assignedDieFor(uid);
        return secondDie && first ? secondDie(uid, dieId, first.id, xFor(uid) ?? undefined) : null;
    };
    // The die staged second, shown and committed only while the engine still
    // takes it and it would add something (the belt to the drop's braces).
    const assignedSecondFor = (uid: string): { die: CombatDieVM; adds: number } | null => {
        const die = vm.dice.find((d) => d.id === pendingSecondByUid[uid]);
        if (!die || die.spent) return null;
        const offer = offerFor(uid, die.id);
        return offer?.ok && offer.adds > 0 ? { die, adds: offer.adds } : null;
    };
    // One second die is staged at a time across the board.
    const secondHolder = (): CombatCardVM | undefined =>
        vm.hand.find((c) => stagedUids.includes(c.uid) && assignedSecondFor(c.uid) !== null);
    const takesSecond = (uid: string, dieId: string): boolean => {
        const offer = offerFor(uid, dieId);
        return !!offer?.ok && offer.adds > 0 && !assignedDieIds.has(dieId) && secondHolder() === undefined;
    };
    // The cue: what a die still free in the tray would add, or null.
    const secondCueFor = (uid: string): number | null => {
        if (!secondDie || secondHolder() !== undefined) return null;
        for (const d of vm.dice) {
            if (d.spent || !d.draggable || assignedDieIds.has(d.id)) continue;
            const offer = offerFor(uid, d.id);
            if (offer?.ok && offer.adds > 0) return offer.adds;
        }
        return null;
    };
    // Why a die dropped on an armed card is not taken as its second.
    const secondRefusal = (uid: string, dieId: string): string | null => {
        const offer = offerFor(uid, dieId);
        if (!offer) return null;
        if (!offer.ok) return offer.reason;
        if (offer.adds === 0) return SECOND_DIE_COPY.kills;
        const holder = secondHolder();
        return holder ? SECOND_DIE_COPY.held(holder.name) : null;
    };
    // Dim every die that sits on a card. A second die counts only while shown.
    const shownSecondKey = stagedUids.map((uid) => assignedSecondFor(uid)?.die.id ?? '').join(',');
    const assignedDieIds = useMemo(
        () => new Set<string>([...Object.values(pendingDieByUid), ...shownSecondKey.split(',').filter(Boolean)]),
        [pendingDieByUid, shownSecondKey],
    );
    // Puts a die the resolver accepted on `uid`: its first, else its second.
    const assignDie = (uid: string, dieId: string) => {
        const set = pendingDieByUid[uid] ? setPendingSecondByUid : setPendingDieByUid;
        set((prev) => ({ ...prev, [uid]: dieId }));
        setDropPop((prev) => ({ uid, n: prev.n + 1 }));   // confirm the drop landed HERE
    };

    // A DISCARD the player chooses: the play waits here until the cards are
    // touched, and nothing else on the board acts meanwhile.
    const handleApplyRef = useRef<(uid: string) => boolean>(() => true);
    const discard = useDiscardPick({
        hand: vm.hand, turnKey: vm.turnLabel, halted, options: discardOptions,
        applyStaged: (uid) => handleApplyRef.current(uid),
        onEndPhase,
        // Taking the play back: a staged card goes to the hand, its dice to the tray.
        onTakeBack: (uid) => { if (stagedUids.includes(uid)) onUnstage(uid); },
    });

    // A card played out of the hand, by a drop on the play area or by the second
    // tap: `resolveCardDrop` decides for both. Latest-closure ref, because the
    // cached gestures and the drop read the tray at release.
    const stageFromHand = useRef<(uid: string, by: 'tap' | 'drop') => void>(() => undefined);
    stageFromHand.current = (uid, by) => {
        if (discard.asking.current) return;
        const card = vm.hand.find((c) => c.uid === uid);
        const verdict = card ? resolveCardDrop(card, vm.dice) : 'stage';
        // Neither line can be played now: a tap on the standing card does
        // nothing, and a card dropped into play stands with the reason.
        if (card && verdict === 'stand') {
            // The grey face and its tag wait for the dice to land (`stuckOf`),
            // so before then there is no reason to show: do nothing.
            if (by === 'tap' || !(vm.diceRolled && diceLanded)) return;
            juiceHaptics.notify(Haptics.NotificationFeedbackType.Error);
            setStandingUid(uid);
            AccessibilityInfo.announceForAccessibility(cardStuck(card, vm.dice) ?? '');
            flagShortfall(card.play!.freeShortfall);
            return;
        }
        setStandingUid(null);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
        // No die in the tray could power it: staging would only park the
        // card on the enemy until END TURN. Play it now, the way APPLY
        // plays a card with no die (FREE, so no X amount, as APPLY).
        if (verdict === 'play') discard.request(uid, false, (picks) => { if (picks) onApply(uid, null, false, undefined, undefined, picks); else onApply(uid, null, false); });
        else onStage(uid);
    };
    // A card scrapped out of the hand, by a drop on the Conviction box or by a
    // screen reader. "+1" rises only when the pool has really grown.
    const scrapDue = useRef<number | null>(null);
    const [scrapPaid, setScrapPaid] = useState(0);
    const scrapFromHand = useRef<(uid: string) => void>(() => undefined);
    scrapFromHand.current = (uid: string) => {
        if (discard.asking.current) return;
        // A Curse cannot be scrapped: refuse it loudly, the way an off-colour
        // die is refused.
        if (vm.hand.find((c) => c.uid === uid)?.play?.unscrappable) {
            juiceHaptics.notify(Haptics.NotificationFeedbackType.Error);
            setDropReject((prev) => ({ uid: '', reason: PROGRAM_COPY.noScrap, n: prev.n + 1 }));
            AccessibilityInfo.announceForAccessibility(PROGRAM_COPY.noScrap);
            return;
        }
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => undefined);
        setStandingUid(null);
        scrapDue.current = vm.scrap.paying > 0 && !vm.scrap.trades ? vm.conviction : null;
        onDiscard(uid);
    };
    useEffect(() => {
        const from = scrapDue.current;
        scrapDue.current = null;
        if (from === null || vm.conviction <= from) return;
        setScrapPaid((n) => n + 1);
        AccessibilityInfo.announceForAccessibility(SCRAP_BOX_COPY.paidA11y);
    }, [vm]);

    const resolveDrop = useCallback(async (payload: DragPayload, x: number, y: number) => {
        if ((x < 0 && y < 0) || discard.asking.current) return;
        if (payload.type === 'die') {
            // Per-card targeting: drop a die onto a SPECIFIC staged card to power it.
            // All staged rects are measured in ONE parallel round-trip — awaiting
            // them sequentially cost O(N) async hops per drop with N staged cards.
            let hitUid: string | null = null;
            const measured = await Promise.all(stagedUids.map(async (uid) => {
                const node = stagedRefs.current.get(uid);
                if (!node) return null;
                const rect = await measureRect({ current: node });
                return { uid, rect };
            }));
            for (const m of measured) {
                if (m && rectContains(m.rect, x, y, 16)) { hitUid = m.uid; break; }
            }
            const playRect = hitUid ? null : await measureRect(playAreaRef);
            const inPlayArea = hitUid ? true : rectContains(playRect, x, y, 24);
            // THE COLOR LAW gate + loose-drop forgiveness live in the pure
            // resolver: an off-color drop rejects (die snaps home, nothing is
            // selected, no fizzle ever reaches the engine); a loose drop lands
            // on a color-legal card only.
            const target = resolveDieDropTarget(
                payload.die, hitUid, inPlayArea, stagedUids, stanceOfUid, pendingDieByUid, paidBlockOfUid,
                (uid) => takesSecond(uid, payload.dieId),
            );
            if (target) {
                juiceHaptics.impact(Haptics.ImpactFeedbackStyle.Rigid);
                assignDie(target, payload.dieId);
            } else if (hitUid || inPlayArea) {
                // LOUD rejection: the refusing card
                // shakes and the reason renders as a visible line — never just
                // an a11y whisper. A drop outside the play area stays silent
                // (that's an aborted drag, not a refusal).
                const card = hitUid ? vm.hand.find((c) => c.uid === hitUid) : undefined;
                const reason = card
                    ? (pendingDieByUid[hitUid!]
                        ? secondRefusal(card.uid, payload.dieId) ?? `${card.name} already holds a die — tap it to unstage first`
                        : !dieCanPowerCardVM(payload.die, card.stance)
                            ? `only a ${card.stance.toUpperCase()} or WILD die can power ${card.name}`
                            : PROGRAM_COPY.blocked(card.name, paidBlockOfUid(card.uid) ?? ''))
                    // With one card staged the engine's reason is the one to give.
                    : (stagedUids.length === 1 ? secondRefusal(stagedUids[0], payload.dieId) : null)
                        ?? 'no staged card can take this die';
                juiceHaptics.notify(Haptics.NotificationFeedbackType.Error);
                setDropReject((prev) => ({ uid: hitUid ?? '', reason, n: prev.n + 1 }));
                flagShortfall(refusedDieShortfall(payload.die, hitUid, stagedUids, vm.hand, pendingDieByUid));
            }
            return;
        }
        if (payload.from === 'hand') {
            // The box lies inside the play region, so it answers first: a drop
            // on it is never read as a play.
            const scrapRect = await measureRect(scrapRef);
            if (rectContains(scrapRect, x, y, SCRAP_BOX_REACH)) {
                scrapFromHand.current(payload.uid);
                return;
            }
            const playRect = await measureRect(playAreaRef);
            if (rectContains(playRect, x, y)) stageFromHand.current(payload.uid, 'drop');
            else setStandingUid(null);
            // Drag that misses the play area is a no-op — the pan gesture already
            // fired, so the Exclusive hold and tap handlers are suppressed.
            return;
        }
        if (payload.from === 'play') {
            const playRect = await measureRect(playAreaRef);
            if (!rectContains(playRect, x, y)) onUnstage(payload.uid);
        }
        // `vm.hand` / `vm.dice`: the drop reads the tray and each card's play read at
        // release, so a closure from before a die was spent would stage a dieless card.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [onStage, onApply, onUnstage, onInspect, stagedKey, pendingDieByUid, pendingSecondByUid, secondDie, xByUid, vm.hand, vm.dice]);

    (drag as DragController & { resolveDrop?: typeof resolveDrop }).resolveDrop = resolveDrop;

    // ── stable gesture layer (multi-card staging perf) ───────────────────────
    // Rebuilding gestures every render re-attaches every pan/tap handler on
    // the board and degrades drags while several cards sit staged. So:
    //   · latest handlers live in refs, bridged through IDENTITY-STABLE JS
    //     callbacks (runOnJS mappings never change);
    //   · each card/die gets its gesture built ONCE, cached by uid;
    //   · per-frame position updates write the shared values DIRECTLY on the
    //     UI thread — only begin (stage the ghost) and end (resolve) hop to JS.
    const handMapRef = useRef(new Map<string, CombatCardVM>());
    handMapRef.current = new Map(vm.hand.map((c) => [c.uid, c]));
    const diceMapRef = useRef(new Map<string, CombatDieVM>());
    diceMapRef.current = new Map(vm.dice.map((d) => [d.id, d]));
    const dragBeginRef = useRef(drag.begin); dragBeginRef.current = drag.begin;
    const dragEndRef = useRef(drag.end); dragEndRef.current = drag.end;
    const onInspectRef = useRef(onInspect); onInspectRef.current = onInspect;
    const onUnstageRef = useRef(onUnstage); onUnstageRef.current = onUnstage;

    const askingRef = discard.asking;
    const beginCardJS = useCallback((from: 'hand' | 'play', uid: string, x: number, y: number) => {
        const card = handMapRef.current.get(uid);
        if (card && !askingRef.current) dragBeginRef.current({ type: 'card', from, uid, card }, x, y);
    }, [askingRef]);
    const beginDieJS = useCallback((dieId: string, x: number, y: number) => {
        const die = diceMapRef.current.get(dieId);
        if (die) dragBeginRef.current({ type: 'die', dieId, die }, x, y);
    }, []);
    const endJS = useCallback((x: number, y: number) => { dragEndRef.current(x, y); }, []);
    const inspectJS = useCallback((uid: string) => {
        const card = handMapRef.current.get(uid);
        if (card && !askingRef.current) onInspectRef.current(card);
    }, [askingRef]);
    const unstageJS = useCallback((uid: string) => { if (!askingRef.current) onUnstageRef.current(uid); }, [askingRef]);
    const standJS = useCallback((uid: string) => {
        standSettled.current = false;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
        setStandingUid(uid);
    }, []);
    const standingRef = useRef(standingUid); standingRef.current = standingUid;
    const tapHandJS = useCallback((uid: string) => {
        // A card the choice took is no longer there to stand.
        if (askingRef.current || !handMapRef.current.has(uid)) return;
        const does = resolveCardTap(standingRef.current, uid, standSettled.current);
        if (does === 'stand') standJS(uid);
        else if (does === 'stage') stageFromHand.current(uid, 'tap');
    }, [standJS, askingRef]);
    // A screen reader reaches each of the four without a gesture.
    const handActionJS = useCallback((uid: string, action: string) => {
        if (action === 'stand') standJS(uid);
        else if (action === 'stage') stageFromHand.current(uid, 'drop');
        else if (action === 'read') inspectJS(uid);
        else if (action === 'scrap') scrapFromHand.current(uid);
    }, [standJS, inspectJS]);
    // Tap-to-power. With
    // exactly ONE card staged, a tap routes the die to it exactly as a drop
    // would — through the same `resolveDieDropTarget` gate (THE COLOR LAW +
    // one-die-per-card), so an illegal pairing is refused silently, the way a
    // tap has no card to shake. Any other staging count keeps drag-only: the
    // player must say WHICH card. Latest-closure ref, stable JS bridge.
    const dieTapRef = useRef<(dieId: string) => void>(() => undefined);
    dieTapRef.current = (dieId: string) => {
        if (stagedUids.length !== 1 || discard.asking.current) return;
        const die = diceMapRef.current.get(dieId);
        if (!die || !die.draggable) return;
        const target = resolveDieDropTarget(
            die, stagedUids[0], true, stagedUids, stanceOfUid, pendingDieByUid, paidBlockOfUid,
            (uid) => takesSecond(uid, dieId),
        );
        if (!target) {
            // A second die the engine will not take says why.
            const why = secondDie && !assignedDieIds.has(dieId) ? secondRefusal(stagedUids[0], dieId) : null;
            if (why) setDropReject((prev) => ({ uid: stagedUids[0], reason: why, n: prev.n + 1 }));
            // A colour-legal die refused by the card's PAID line: point at the
            // VITAE ring when that refusal is the SACRIFICE floor.
            flagShortfall(refusedDieShortfall(die, stagedUids[0], stagedUids, vm.hand, pendingDieByUid));
            return;
        }
        juiceHaptics.impact(Haptics.ImpactFeedbackStyle.Rigid);
        assignDie(target, dieId);
    };
    const tapDieJS = useCallback((dieId: string) => { dieTapRef.current(dieId); }, []);

    // The glossary. A gloss never opens over a live drag or a resolving phase;
    // the gate reads latest values through a ref so the callback stays stable
    // (the tray's memoized gestures and rows capture it once).
    const glossRef = useRef<{ blocked: boolean; open?: BoardGlossOpen }>({ blocked: false });
    glossRef.current = { blocked: resolving || drag.active !== null, open: onGloss };
    const openGloss = useCallback<BoardGlossOpen>((ids, live) => {
        const g = glossRef.current;
        if (!g.blocked) g.open?.(ids, live);
    }, []);
    const convictionRef = useRef(vm.conviction); convictionRef.current = vm.conviction;
    const openConvictionGloss = useCallback(() => {
        openGloss(['conviction'], { conviction: convictionRef.current });
    }, [openGloss]);
    const gearFired = useGearFired(fx);
    const specialGlossRef = useRef(vm.specialGloss); specialGlossRef.current = vm.specialGloss;
    const glossDieJS = useCallback((dieId: string) => {
        const die = diceMapRef.current.get(dieId);
        if (!die) return;
        openGloss(dieGlossTerms(die), { special: specialGlossRef.current, pips: die.pips ?? 0 });
    }, [openGloss]);

    const gestureCacheRef = useRef(new Map<string, ReturnType<typeof Gesture.Exclusive>>());
    // drag.x/drag.y are the SAME SharedValue objects across renders (created once
    // in the panel), so gestures capturing them can be cached indefinitely.
    const gx = drag.x;
    const gy = drag.y;
    // The fanned card in flight, written by the pan worklet itself on the UI
    // thread, so the slot dims the frame the drag activates instead of after
    // the pickup's JS commit, and no fanned card re-renders for it (see
    // `FanCard`). Cleared on finalize, and again below when the controller
    // reports no drag (an interrupted web pointer stream finalizes in JS).
    const liftedUid = useSharedValue<string | null>(null);
    useEffect(() => {
        if (!drag.active) liftedUid.value = null;
    }, [drag.active, liftedUid]);
    // Read on the UI thread: no card is picked up while a choice is open.
    const choosing = useSharedValue(false);
    const cardGestureFor = (from: 'hand' | 'play', uid: string) => {
        const key = `${from}-${uid}`;
        let g = gestureCacheRef.current.get(key);
        if (!g) {
            const pan = Gesture.Pan().minDistance(10)
                .withTestId(`combat-card-drag-${from}-${uid}`)
                .onStart((e) => {
                    gx.value = e.absoluteX; gy.value = e.absoluteY;
                    if (from === 'hand' && !choosing.value) liftedUid.value = uid;
                    runOnJS(beginCardJS)(from, uid, e.absoluteX, e.absoluteY);
                })
                .onUpdate((e) => { gx.value = e.absoluteX; gy.value = e.absoluteY; })
                .onEnd((e) => { runOnJS(endJS)(e.absoluteX, e.absoluteY); })
                .onFinalize((e, ok) => { liftedUid.value = null; if (!ok) runOnJS(endJS)(-1, -1); });
            // `withTestId` is RNGH's own test affordance and is inert in
            // production — the registry only stores the id under Jest. It is
            // what lets a suite drive this real `Exclusive` group; `from` pins
            // which branch fired.
            const tap = Gesture.Tap().maxDistance(9)
                .withTestId(`combat-card-tap-${from}-${uid}`)
                .onEnd(() => {
                    if (from === 'hand') runOnJS(tapHandJS)(uid); else runOnJS(unstageJS)(uid);
                });
            if (from === 'hand') {
                // Held still, a card in the hand is read, as a held die is.
                const hold = Gesture.LongPress().minDuration(HOLD_TO_READ_MS).maxDistance(9)
                    .withTestId(`combat-card-hold-${uid}`)
                    .onStart(() => { runOnJS(inspectJS)(uid); });
                g = Gesture.Exclusive(pan, hold, tap);
            } else {
                g = Gesture.Exclusive(pan, tap);
            }
            gestureCacheRef.current.set(key, g);
        }
        return g;
    };
    const handCardGesture = (card: CombatCardVM) => cardGestureFor('hand', card.uid);
    const stagedGesture = (card: CombatCardVM) => cardGestureFor('play', card.uid);
    // Identity-stable (everything it closes over is) so the memoized DiceRow
    // never re-renders just because the board did.
    const dieGesture = useCallback((die: CombatDieVM) => {
        if (!die.draggable) {
            const holdKey = `die-hold-${die.id}`;
            let h = gestureCacheRef.current.get(holdKey) as ReturnType<typeof Gesture.LongPress> | undefined;
            if (!h) {
                h = Gesture.LongPress().minDuration(HOLD_TO_READ_MS).maxDistance(9)
                    .withTestId(`combat-die-hold-${die.id}`)
                    .onStart(() => { runOnJS(glossDieJS)(die.id); });
                gestureCacheRef.current.set(holdKey, h as never);
            }
            return h;
        }
        const key = `die-${die.id}`;
        let g = gestureCacheRef.current.get(key);
        if (!g) {
            const pan = Gesture.Pan().minDistance(8)
                .onStart((e) => { gx.value = e.absoluteX; gy.value = e.absoluteY; runOnJS(beginDieJS)(die.id, e.absoluteX, e.absoluteY); })
                .onUpdate((e) => { gx.value = e.absoluteX; gy.value = e.absoluteY; })
                .onEnd((e) => { runOnJS(endJS)(e.absoluteX, e.absoluteY); })
                .onFinalize((e, ok) => { if (!ok) runOnJS(endJS)(-1, -1); });
            // `withTestId` — RNGH's own test affordance (inert in production,
            // same as the card tap above): lets a suite drive the real
            // tap-to-power path, the one way a jest harness can CHOOSE a die.
            const tap = Gesture.Tap().maxDistance(9)
                .withTestId(`combat-die-tap-${die.id}`)
                .onEnd(() => { runOnJS(tapDieJS)(die.id); });
            // A held press reads the die. The tap above already powers the
            // staged card, so the gloss rides the long-press (the way a card
            // is read); a drag moves past the hold's slop first.
            const hold = Gesture.LongPress().minDuration(HOLD_TO_READ_MS).maxDistance(9)
                .withTestId(`combat-die-hold-${die.id}`)
                .onStart(() => { runOnJS(glossDieJS)(die.id); });
            g = Gesture.Exclusive(pan, hold, tap);
            gestureCacheRef.current.set(key, g);
        }
        return g;
    }, [gx, gy, beginDieJS, endJS, tapDieJS, glossDieJS]);

    const stagedSet = new Set(stagedUids);
    // Staged cards, in stage order (filtered to those still in hand).
    const stagedCards = stagedUids
        .map((uid) => vm.hand.find((c) => c.uid === uid))
        .filter((c): c is CombatCardVM => Boolean(c));
    // Choosing a DISCARD, only the card being paid for stays staged: every other
    // card, staged or not, is in the hand to be chosen.
    const ask = discard.ask;
    const staged = ask ? stagedCards.filter((c) => c.uid === ask.uid) : stagedCards;
    const fan = vm.hand.filter((c) => (ask ? c.uid !== ask.uid : !stagedSet.has(c.uid)));
    const n = fan.length;
    const mid = (n - 1) / 2;
    // Width is the binding constraint. The fan prefers the
    // chrome-free band BETWEEN the corner medallions (see `handFanLayout`),
    // and falls back to the full board band for a hand too large to seat
    // there — readable cards the corners float over, never a row of slivers.
    const { step, overlap } = handFanLayout(screenW, n);
    const standing = fan.findIndex((c) => c.uid === standingUid);
    const parted = standing < 0 ? null : standingFanLayout(screenW, n, standing);
    const reducedMotion = useReducedMotion();
    // No card goes grey before the dice it is judged by have landed.
    const stuckOf = (card: CombatCardVM): string | null => (vm.diceRolled && diceLanded ? cardStuck(card, vm.dice) : null);
    const draggingDieId = drag.active?.type === 'die' ? drag.active.dieId : null;
    const secondCue = stagedCards.reduce<number | null>((adds, c) => adds ?? secondCueFor(c.uid), null);
    // The full VM of the die in flight — the COLOR LAW dimming keys off its color.
    const draggingDie = drag.active?.type === 'die' ? drag.active.die : null;
    const draggingCardUid = drag.active?.type === 'card' ? drag.active.uid : null;
    const cardDragLive = draggingCardUid !== null;
    // The Conviction box opens for a card out of the hand that may be scrapped.
    const scrapOpen = drag.active?.type === 'card' && drag.active.from === 'hand' && !drag.active.card.play?.unscrappable;
    const dieDragLive = draggingDieId !== null;

    // A staged card is drop-INELIGIBLE for the die in flight when it is
    // off-color (THE COLOR LAW), already carries a dropped die (the staging
    // law) or cannot play its PAID line now — mirrors `resolveDieDropTarget`
    // exactly, so the dim always predicts the rejection.
    const dropIneligibleFor = (card: CombatCardVM): boolean =>
        !!draggingDie && !takesSecond(card.uid, draggingDie.id)
        && (!dieCanPowerCardVM(draggingDie, card.stance) || !!pendingDieByUid[card.uid] || !!card.play?.paidBlock);

    // Ghost ✕ cue: on die-drag begin, measure
    // every INELIGIBLE staged card once and hand the rects to the panel's
    // ghost via the drag controller — the ✕ shows per-frame on the UI thread
    // while the pointer is over any of them. Cleared when the drag ends.
    const badRectsSV = drag.badRects;
    useEffect(() => {
        if (!badRectsSV) return;
        if (!draggingDie) { badRectsSV.value = []; return; }
        let live = true;
        void (async () => {
            const bad = stagedCards.filter(dropIneligibleFor);
            const rects = await Promise.all(bad.map(async (c) => {
                const node = stagedRefs.current.get(c.uid);
                return node ? measureRect({ current: node }) : null;
            }));
            if (live) badRectsSV.value = rects.filter((r): r is Rect => r !== null);
        })();
        return () => { live = false; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [draggingDieId, badRectsSV]);

    // ── the lifted hand ─────────────────────────────────────────────────────
    // The hand's own cards rise into the room under the card being played.
    // Where that room is gets measured once the choice has opened.
    const contentRef = useRef<View | null>(null);
    const dockRef = useRef<View | null>(null);
    const [room, setRoom] = useState<(SpreadArea & {
        dockTop: number; dockBottom: number; promptTop: number; side: { top: number; left: number; width: number } | null;
    }) | null>(null);
    const askUid = ask?.uid ?? null;
    useEffect(() => {
        choosing.value = askUid !== null;
        if (askUid === null) { setRoom(null); return; }
        setStandingUid(null);
        let live = true;
        const card = stagedRefs.current.get(askUid) ?? null;
        void Promise.all([
            measureRect(contentRef), measureRect(dockRef),
            card ? measureRect({ current: card }) : Promise.resolve(null),
        ]).then(([content, dock, paying]) => {
            if (!live || !content || !dock) return;
            // With nothing staged the prompt sits under the foe's HUD.
            const under = paying ? paying.y - content.y + paying.height + CHOICE_UNDER_STAGED : hudBottom + DISCARD_PROMPT_H;
            const over = paying ? paying.y - content.y - DISCARD_PROMPT_H - CHOICE_OVER_STAGED : hudBottom;
            const tight = paying !== null && over < topInset + CHOICE_EDGE;
            setRoom({
                width: content.width,
                top: under,
                bottom: content.height - bottomInset - CHOICE_EDGE,
                dockTop: dock.y - content.y,
                dockBottom: dock.y - content.y + dock.height,
                promptTop: tight ? topInset + CHOICE_EDGE : Math.max(topInset + CHOICE_EDGE, over),
                side: tight ? {
                    top: paying.y - content.y + paying.height / 2,
                    ...besideCard(paying, content),
                } : null,
            });
        });
        return () => { live = false; };
    // `screenW` and `screenH`: a turned or resized screen moves the room, so it is measured again.
    }, [askUid, hudBottom, topInset, bottomInset, screenW, screenH, choosing]);
    const pick = ask ? discardPickVM(vm.hand, ask.uid, ask, ask.picked) : null;
    const spread = room ? handSpread(room, { width: HAND_CARD_W, height: HAND_CARD_H }, n) : null;
    const promptTop = room ? room.promptTop - room.dockTop : -CHOICE_PROMPT_RISE;
    const choiceFor = (uid: string, i: number): FanChoice | null => {
        if (!pick) return null;
        const offered = pick.cards.find((c) => c.card.uid === uid);
        // The card's centre where the fan lays it, to lift it from there.
        const atX = (screenW - HAND_CARD_W - (n - 1) * step) / 2 + i * step + HAND_CARD_W / 2;
        const atY = room ? room.dockBottom - HAND_FAN_PAD_BOTTOM - HAND_CARD_H / 2 : 0;
        const to = spread?.centres[i];
        return {
            pose: spread && to ? { x: to.x - atX, y: to.y - atY, scale: spread.scale } : null,
            pickable: offered?.pickable ?? false,
            picked: offered?.picked ?? false,
            onPick: discard.pick,
        };
    };

    // ── the rune column must never sit on the tray ──────────────────────────
    // `sigColumn` is absolutely positioned under the foe's intent block (the
    // HUD's measured bottom) and grows DOWNWARD with the signature count; with
    // a long loadout it can reach into the dice row, where a skill would
    // swallow a die's drag and take a tap aimed at the die. The MEASURED tray top clamps it, so its last rune always clears
    // the tray however many signatures the loadout grants and however many rows
    // the tray wraps to (`signatureColumnTop`). Falls back to the stylesheet's
    // proportional `top` until the first layout pass lands.
    const [trayTop, setTrayTop] = useState(0);
    const [sigH, setSigH] = useState(0);
    const sigTop = signatureColumnTop(hudMeasuredH, trayTop, sigH);
    // The names under the skills go first when the screen has no room for them.
    const skillNames = signatureNamesFit(hudMeasuredH, trayTop, vm.signatures.length);

    // NO-SOFTLOCK telegraph — the DEAD TRAY: at
    // least one die is still playable but NONE of them can power ANY card in
    // hand (no matching color, no wild). The outs get lit instead of leaving
    // the player staring: FREE ribbons read prominent, and END carries its
    // honest consequence line.
    // The rule and its words are the presenter's (`selectDeadTray`): a MISS
    // face and an X die count as unable to power.
    const deadTray = selectDeadTray(vm);
    const endConsequence = deadTray ? DEAD_TRAY_COPY.endConsequence : null;

    // The staged cards' own line, when no die on any of them says more.
    const stagedUnarmed = stagedCards.length > 0 && !stagedCards.some((c) => assignedDieFor(c.uid));
    const dieCanPay = (card: CombatCardVM): boolean =>
        !card.play?.paidBlock && vm.dice.some((d) => !d.spent && dieCanPowerCardVM(d, card.stance));
    // The restart notice belongs to the bare board: once a card is staged the
    // die lines need the room.
    const restartLine = stagedCards.length === 0 ? restartNotice : undefined;
    // At most one how-to-play hint, and none beside another line that says
    // what to do next.
    const hint = hintFlags && !restartNotice && secondCue === null
        ? playHintDue(hintFlags, {
            canStage: stagedCards.length === 0 && fan.some((c) => resolveCardDrop(c, vm.dice) !== 'stand'),
            priceUnpaid: stagedUnarmed && stagedCards.some(dieCanPay),
            intentShown: vm.enemy.intent.type !== 'unknown',
            signReads: isTelegraphKind(vm.enemy.intent.type),
            cannotAfford: vm.diceRolled && fan.some((c) => !c.play?.unscrappable && !dieCanPay(c)),
        })
        : null;

    // Commit ONE staged card: powered by the die the player dropped on it
    // (when still usable and colour-legal), else FREE (no die). Commit
    // mirrors display.
    // Latest-closure ref + a stable dispatcher so memoized StagedCards never
    // re-render just because the board did.
    handleApplyRef.current = (uid: string) => {
        if (discard.asking.current) return false;
        // THE COLOR LAW at commit (engine: playCombatCard's gate): an
        // off-color die must never be routed at a card — the engine would
        // fizzle the play. `assignedDieFor` applies the same gate the display
        // uses, so a card that reads FREE commits FREE.
        const armedDie = assignedDieFor(uid);
        const dieId: string | null = armedDie ? armedDie.id : null;
        const power = armedDie !== null;
        const x = power ? xFor(uid) : null;
        const second = power ? assignedSecondFor(uid) : null;
        // The dice stay on the card while a DISCARD is being chosen.
        return discard.request(uid, power, (picks) => {
            if (picks) onApply(uid, dieId, power, x ?? undefined, second?.die.id, picks);
            else if (second) onApply(uid, dieId, power, x ?? undefined, second.die.id);
            else if (x !== null) onApply(uid, dieId, power, x);
            else onApply(uid, dieId, power);
            setPendingDieByUid((prev) => { const next = { ...prev }; delete next[uid]; return next; });
            setPendingSecondByUid((prev) => { const next = { ...prev }; delete next[uid]; return next; });
        });
    };
    const handleApply = useCallback((uid: string) => { handleApplyRef.current(uid); }, []);
    // Taking the first die back leaves the other as the die that powers the card.
    const handleReturnRef = useRef<(uid: string, which: 'first' | 'second') => void>(() => undefined);
    handleReturnRef.current = (uid: string, which: 'first' | 'second') => {
        if (discard.asking.current) return;
        const other = pendingSecondByUid[uid];
        if (which === 'first' && other) setPendingDieByUid((prev) => ({ ...prev, [uid]: other }));
        setPendingSecondByUid((prev) => { const next = { ...prev }; delete next[uid]; return next; });
    };
    const handleReturnDie = useCallback((uid: string, which: 'first' | 'second') => handleReturnRef.current(uid, which), []);
    const handleXRef = useRef<(uid: string, delta: number) => void>(() => undefined);
    handleXRef.current = (uid: string, delta: number) => {
        const cur = xFor(uid);
        if (cur === null || discard.asking.current) return;
        setXByUid((prev) => ({ ...prev, [uid]: cur + delta }));
    };
    const handleX = useCallback((uid: string, delta: number) => handleXRef.current(uid, delta), []);
    // Stable staged-frame registrar (drop-target measurement).
    const registerStaged = useCallback((uid: string, node: View | null) => {
        if (node) stagedRefs.current.set(uid, node); else stagedRefs.current.delete(uid);
    }, []);

    // A staged card is a committed intent — END PHASE must never silently drop it.
    // Auto-APPLY every still-staged card first (each exactly as its own APPLY button
    // would: honoring a dropped die, else FREE, and asking for any DISCARD), THEN
    // resolve the phase. The
    // applies and the resolve all compose through the panel's functional setState, so
    // cards land before the enemy acts.
    // One exception: a staged card holding a die on a PAID line whose random
    // discard cannot be paid holds the turn (it shakes, the phone buzzes, the
    // reason shows) until the player unstages it or takes the die off.
    const handleEndPhaseRef = useRef<() => void>(() => undefined);
    handleEndPhaseRef.current = () => {
        if (resolving || discard.asking.current) return; // a phase is already resolving; ignore the tap
        const held = unpayableDiscardStaged(stagedUids, vm.hand, (uid) => assignedDieFor(uid) !== null);
        if (held) {
            juiceHaptics.notify(Haptics.NotificationFeedbackType.Error);
            setDropReject((prev) => ({ uid: held.uid, reason: PROGRAM_COPY.endHeld(held.name, held.discard, held.held), n: prev.n + 1 }));
            return;
        }
        discard.endTurn(stagedUids);
    };
    // A refused APPLY on an unpayable PAID discard: shake the card, name why.
    const handleRefuseDiscard = useCallback((uid: string) => {
        const card = vm.hand.find((c) => c.uid === uid);
        const sf = card?.play?.paidDiscard;
        if (!card || !sf) return;
        setDropReject((prev) => ({ uid, reason: PROGRAM_COPY.discardShort(card.name, sf.discard, sf.held), n: prev.n + 1 }));
    }, [vm.hand]);
    // Stable, so the memoized medallion sits out the drag re-renders.
    const handleEndPhase = useCallback(() => handleEndPhaseRef.current(), []);
    // The foe's sign: a tap opens its slip, and the next touch anywhere, a lift
    // or the turn's end closes it.
    const closeKey = `${vm.turnLabel}:${resolving}:${drag.active !== null}`;
    const sign = useSignSlip(closeKey);
    const slip = sign.foot === null ? null : intentSlip(vm.enemy.intent, vm.enemy.holding ?? null);
    // A Signature skill: a tap opens its details, a hold spends it.
    const skill = useSkillHold({
        signatures: vm.signatures, conviction: vm.conviction, closeKey, onSpend: (id) => { if (!discard.asking.current) onSignature(id); }, onRefused: onSignatureRefused,
    });

    return (
        <View
            style={[styles.root, slate && { backgroundColor: slate.ground.fight }]}
            testID="combat-board"
            // Watched, never taken: the touch still does its own work.
            onStartShouldSetResponderCapture={() => { sign.watchTouch(); skill.watchTouch(); return onBoardTouch(); }}
        >
            {/* layers 0–2: battlefield scene, scrims, top HUD, player medallion */}
            <CombatCombatantPane
                enemy={vm.enemy}
                player={vm.player}
                onChip={onChip}
                fx={fx}
                topInset={topInset}
                onHudLayout={handleHudLayout}
                region={region}
                nodeId={nodeId}
                onPayToll={onPayToll && (() => { if (!discard.asking.current) onPayToll(); })}
                onSign={sign.toggle}
                signOpen={slip !== null}
            />

            {/* the fog over the plate's foot: under the hand and the dice,
                over the plate, and clear of the foe (SeamFog) */}
            <SeamFog />

            {/* interactive column */}
            <View ref={contentRef} style={styles.content} pointerEvents="box-none">
                {/* clearance under the floating top HUD — the measured height
                    once it lands, so a tall HUD (telegraphs, alt-win meters)
                    never overlaps the play region below it */}
                <View style={{ height: hudBottom }} pointerEvents="none" />

                {/* play region — an invisible drop target over the battlefield. The
                    dashed affordance appears ONLY while a card drag is live; staged
                    cards float as a centered row anchored to the region's bottom. */}
                <View style={[{ flex: 1 }, ask && styles.choiceStaged]} pointerEvents={ask ? 'none' : 'box-none'}>
                    {/* plain View (no layout transition): a reanimated layout container
                        wrapping animated staged children was measurable drag overhead */}
                    <View
                        ref={(node) => { playAreaRef.current = node; }}
                        // On stone the drop area is a wash of gold and no dashed box.
                        style={[styles.playRegion, cardDragLive && { borderColor: `${AXM.sulfur}99`, backgroundColor: 'rgba(212,192,38,0.05)' }, slate && cardDragLive && [BARE, { backgroundColor: `${slate.gold.fill}1f` }]]}
                        testID="combat-play-area"
                        pointerEvents="box-none"
                    >
                        {cardDragLive && (
                            <Animated.Text entering={PLAY_HINT_ENTERING} style={[styles.playHint, floorWords]}>
                                release to stage
                            </Animated.Text>
                        )}
                        <View style={styles.stagedRow} pointerEvents="box-none">
                            {staged.map((card) => {
                                const adie = assignedDieFor(card.uid);
                                const second = assignedSecondFor(card.uid);
                                // THE COLOR LAW + staging law during the drag: a
                                // card the die in flight cannot LAND on (off-color
                                // or already armed) dims + reads disabled; only
                                // eligible sockets invite the drop.
                                const dropEligible = !draggingDie || !dropIneligibleFor(card);
                                return (
                                    <StagedCard
                                        key={card.uid}
                                        card={card}
                                        assignedDie={adie}
                                        onApply={handleApply}
                                        gesture={stagedGesture(card)}
                                        register={registerStaged}
                                        compact={stagedCards.length > 2}
                                        popKey={dropPop.uid === card.uid ? dropPop.n : 0}
                                        rejectKey={dropReject.uid === card.uid ? dropReject.n : 0}
                                        socketPulse={dieDragLive && dropEligible}
                                        dropIneligible={dieDragLive && !dropEligible}
                                        freeProminent={deadTray}
                                        x={adie ? xFor(card.uid) : null}
                                        onX={handleX}
                                        onRefuse={flagShortfall}
                                        onRefuseDiscard={handleRefuseDiscard}
                                        secondDie={second?.die ?? null}
                                        secondAdds={second ? second.adds : secondCueFor(card.uid)}
                                        onReturnDie={handleReturnDie}
                                        paying={ask !== null}
                                    />
                                );
                            })}
                        </View>
                        {/* LOUD rejection reason — the a11y label made visible. */}
                        {dropReject.reason && !ask ? (
                            <Animated.Text entering={REJECT_LINE_ENTERING} style={[styles.rejectLine, slate && { color: onGroundInk(slate, slate.bars.foe) }]} numberOfLines={2} testID="combat-drop-reject">
                                ✕ {dropReject.reason}
                            </Animated.Text>
                        ) : null}
                        {!ask && restartLine && !cardDragLive && !dropReject.reason ? (
                            <Text style={[styles.stageHint, floorWords]} numberOfLines={2} testID="combat-restart-notice">
                                {restartLine}
                            </Text>
                        ) : null}
                        {!ask && secondCue !== null && !cardDragLive && !dropReject.reason ? (
                            <Text style={[styles.stageHint, floorWords]} numberOfLines={1} testID="combat-second-hint">
                                {SECOND_DIE_COPY.hint(secondCue)}
                            </Text>
                        ) : null}
                        {!ask && hint && !cardDragLive && !dropReject.reason ? (
                            <Text style={[styles.stageHint, floorWords]} numberOfLines={hint.id === 'endTurn' ? 2 : 1} testID="combat-stage-hint">
                                {hint.line}
                            </Text>
                        ) : null}
                    </View>
                </View>

                {/* momentum — the chain chip. */}
                <MomentumChainChip vm={vm.momentumV2} onPress={onMomentumInfo} />

                {/* Globals in play — each with its turns left; tap reads the card. */}
                {vm.globals.length > 0 ? (
                    <View style={styles.globalsRow} pointerEvents="box-none" testID="combat-globals">
                        <Pressable
                            onPress={() => openGloss(['global'])}
                            testID="combat-globals-label"
                            accessibilityRole="button"
                            accessibilityLabel={PROGRAM_COPY.inPlay}
                            accessibilityHint="Tap to read what a Global is"
                            hitSlop={6}
                        >
                            <Text style={[styles.globalsLabel, floorWords]} allowFontScaling={false}>{PROGRAM_COPY.inPlay}</Text>
                        </Pressable>
                        {vm.globals.map((g) => (
                            <Pressable
                                key={g.uid}
                                onPress={() => { if (g.card) onInspect(g.card); }}
                                style={[styles.globalChip, { borderColor: g.stanceColor }, slate && BARE]}
                                accessibilityRole="button"
                                accessibilityLabel={g.a11y}
                                testID={`combat-global-${g.uid}`}
                            >
                                {slate ? <Stone scale={0.07} testID={`slate-global-${g.uid}`} /> : null}
                                {/* The card's own colour, as a line under its name. */}
                                {slate ? <View style={[styles.globalStripe, { backgroundColor: g.stanceColor }]} pointerEvents="none" /> : null}
                                <Text style={[styles.globalChipText, slate && { color: slate.inks.stone.words }]} numberOfLines={1} allowFontScaling={false}>
                                    {g.name} <Text style={[styles.globalChipTurns, slate && { color: slate.inks.stone.words }]}>{g.turnsLabel}</Text>
                                </Text>
                            </Pressable>
                        ))}
                    </View>
                ) : null}

                {/* player status strip — IN FLOW (not floated over the fan, where the
                    hand's gesture area swallowed the taps) so every tile stays tappable.
                    RIGHT-aligned: the left edge belongs to the signature-rune
                    column, which would hide these tiles. */}
                {(vm.player.effects.length > 0 || vm.player.guard > 0) && (
                    <View style={styles.statusStrip} pointerEvents="box-none">
                        {vm.player.guard > 0 ? (
                            <View>
                                {slate ? <Stone scale={0.06} testID="slate-guard" /> : null}
                                <Text style={[styles.guardChip, slate && [BARE, { color: onStoneInk(slate, HUE.guardBlue) }]]} testID="combat-guard">🛡 {vm.player.guard}</Text>
                            </View>
                        ) : null}
                        <EffectChips effects={vm.player.effects} onChip={onChip} align="flex-end" />
                    </View>
                )}

                {/* The tray outranks the rune column in z-order. `sigTop` keeps the column clear of the
                    tray whenever there is room, but it is derived from THREE
                    measured values (`hudMeasuredH`, `trayTop`, `sigH`) held in
                    state: for the frame between a re-layout and the re-render
                    that follows it, the column is still at its previous anchor
                    and can sit over the tray. In that frame `elementFromPoint`
                    at a die's centre returns a rune button, so the die cannot
                    be dragged and a tap aimed at it opens a skill's
                    details instead. Ranking the tray's zIndex (31)
                    above the column's (30) is only real if they are SIBLINGS —
                    react-native-web gives every plain View `position: relative;
                    z-index: 0` by default, so a tray nested in another
                    stacking context would lose to the column regardless of
                    its own 31. The column is rendered as this layer's own
                    sibling below so the 31-vs-30 comparison is a real one: a die wins the hit test no matter what the
                    measurements are doing; the clearance clamp still does the
                    visual work. */}
                <View
                    onLayout={(e) => setTrayTop(e.nativeEvent.layout.y)}
                    pointerEvents="box-none"
                    style={styles.trayLayer}
                    testID="combat-tray-layer"
                >
                    <DiceRow vm={vm} dieGesture={dieGesture} draggingDieId={draggingDieId} assignedDieIds={assignedDieIds} onGloss={openGloss} onLanded={setDiceLanded} />
                </View>

                {/* Signature skills — left edge. A sibling of the tray
                    layer above (both direct children of `content`) so their
                    explicit zIndex values actually compete in one stacking
                    context — see the comment on the tray layer. */}
                <SignatureColumn
                    conviction={vm.conviction} signatures={vm.signatures} touch={skill} names={skillNames}
                    onConviction={openConvictionGloss}
                    top={sigTop} onMeasureHeight={setSigH}
                >
                    <ScrapBox target={setScrapRef} open={scrapOpen} conviction={vm.conviction} offer={vm.scrap} paidKey={scrapPaid} />
                </SignatureColumn>
                <SignatureDetails
                    signatures={vm.signatures} conviction={vm.conviction} touch={skill}
                    names={skillNames} columnTop={sigTop} floor={trayTop}
                />
                {/* The worn weapon and armor icons are hidden at T's request (2026-11-01).
                    To restore, set SHOW_COMBAT_GEAR to true (and flip the absence test in
                    CombatBoard.gear-pulse.test.tsx). The component, vm.gear and the
                    equipment-fired log line are all kept. */}
                {SHOW_COMBAT_GEAR ? <CombatGear gear={vm.gear} fired={gearFired} top={sigTop} /> : null}

                {/* the hand dock — the fan across the full board width, with room
                    above the cards for the FREE corner pill. No tap hint: the
                    fan's one-line names show their start on every covered
                    card, and a tap stands the card so it reads whole. */}
                {ask ? <View style={styles.choiceScrim} testID="combat-discard-scrim" /> : null}
                <View ref={dockRef} style={[styles.dock, ask && styles.choiceHand]} pointerEvents={ask ? 'box-none' : undefined}
                    // The lifted hand and its prompt are all a screen reader reaches.
                    accessibilityViewIsModal={ask !== null} role={ask ? 'dialog' : undefined} aria-modal={ask !== null}
                >
                    {/* sulfur shelf glow behind the fan; none on slate, where gold means "tap this" */}
                    {slate ? null : <View style={styles.fanGlow} pointerEvents="none" {...RASTER_LAYER}>
                        <Svg width="100%" height={90} viewBox="0 0 100 30" preserveAspectRatio="none" pointerEvents="none">
                            <Defs>
                                <RadialGradient id="axmFanGlow" cx="50%" cy="100%" r="80%">
                                    <Stop offset="0%" stopColor={AXM.sulfur} stopOpacity={0.16} />
                                    <Stop offset="100%" stopColor={AXM.sulfur} stopOpacity={0} />
                                </RadialGradient>
                            </Defs>
                            <Circle cx={50} cy={30} r={55} fill="url(#axmFanGlow)" />
                        </Svg>
                    </View>}
                    <View style={styles.fan} testID="combat-hand" pointerEvents="box-none" onStartShouldSetResponderCapture={onHandTouch}>
                        {fan.map((card, i) => (
                            <FanCard
                                choice={choiceFor(card.uid, i)}
                                key={card.uid}
                                card={card}
                                gesture={handCardGesture(card)}
                                marginLeft={i === 0 ? 0 : -overlap}
                                tilt={i - mid}
                                zIndex={i}
                                liftedUid={liftedUid}
                                partedX={parted ? parted[i] : null}
                                standing={i === standing}
                                stuck={stuckOf(card)}
                                instant={reducedMotion}
                                onAction={handActionJS}
                            />
                        ))}
                    </View>
                    {pick ? <DiscardPrompt title={pick.title} playedName={pick.playedName} top={promptTop} side={room?.side ? { ...room.side, top: room.side.top - room.dockTop } : null} onBack={discard.takeBack} /> : null}
                </View>

                {/* footer dock — avatar · VITAE column · END. Dice are the
                    turn's hand: you play what you rolled. */}
                <CombatFooterDock
                    vm={vm}
                    avatar={(
                        <PlayerMedallion
                            player={vm.player}
                            onPress={onPlayerInspect}
                            fx={fx}
                            sacrificeCallout={vitaeCallout}
                        />
                    )}
                    bottomInset={bottomInset}
                    onEndPhase={handleEndPhase}
                    endConsequence={endConsequence}
                    resolving={resolving}
                    onGloss={openGloss}
                />
            </View>

            {slip && sign.foot !== null ? (
                <IntentSlip slip={slip} color={vm.enemy.intent.color} boss={vm.enemy.isBoss} top={sign.foot} />
            ) : null}
        </View>
    );
});

// ── A small fanned hand card ─────────────────────────────────────────────────

// Darken a #rrggbb by a factor (0..1) — the stance cube's shaded faces.
function darkenHex(hex: string, f: number): string {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex);
    if (!m) return hex;
    const n = parseInt(m[1], 16);
    const r = Math.round(((n >> 16) & 255) * f);
    const g = Math.round(((n >> 8) & 255) * f);
    const b = Math.round((n & 255) * f);
    return `rgb(${r},${g},${b})`;
}

// The stance cube — a small isometric die that flags "this line costs a die",
// tinted the card's stance colour. `edge` rings it where the ground under it is
// too close to its colour.
export function StanceCube({ color, size, edge }: { color: string; size: number; edge?: string }) {
    return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
            {edge ? <Path d="M12 3 L21 8 V16 L12 21 L3 16 V8Z" fill={edge} stroke={edge} strokeWidth={3} strokeLinejoin="round" testID="stance-cube-edge" /> : null}
            <Path d="M12 3 L21 8 L12 13 L3 8Z" fill={color} />
            <Path d="M3 8 L12 13 L12 21 L3 16Z" fill={darkenHex(color, 0.68)} />
            <Path d="M21 8 L12 13 L12 21 L21 16Z" fill={darkenHex(color, 0.42)} />
        </Svg>
    );
}

/**
 * The shared card FACE — ONE FACE, EVERYWHERE. Cards read as pages of the
 * codex, in line with the Woodcut Codex direction:
 *   · the FREE CORNER PILL — the FREE line's glyph in the card's colour (the
 *     stance colour; the armed accent when set) with its value in white, on a
 *     pill straddling the card's top-left corner. A card with no FREE line has
 *     no pill. It is drawn as a sibling of the frame, so the frame's
 *     `overflow: hidden` cannot clip it;
 *   · ① NAME BAND, top, HORIZONTAL, blackletter on solid ink, at most TWO lines in a fixed-height band. A
 *     fanned card's name runs on under its right-hand neighbour; a tap reads
 *     it whole. The band takes top padding only when the pill sits over it.
 *     The large face adds the rarity WORD at the band's tail;
 *   · ② ART PLATE — seamless: no mat, no frame, no rules above or below it,
 *     so name, art and PAID line read as one surface;
 *   · ③ PAID LINE, bottom. Every face prints the card's whole PAID line (the
 *     card voice), led by the stance die cube and a colon. Settings picks all
 *     words or all glyphs for its keywords, never both. The SMALL face holds it
 *     to at most three rows at 10pt; the LARGE face prints it bigger and lets it
 *     wrap as far as it needs;
 *   · a Global has no FREE line: the word GLOBAL sits where the pill does;
 *   · an UPGRADED card wears one gold corner per upgrade, and foil over its
 *     painting and frame at three (`UpgradeSign.tsx`).
 *
 * Rarity is not drawn on the face. The large face prints the WORD, and every
 * face says it to a screen reader through a 5pt spacer at the band's head
 * (which also keeps {@link NAME_BAND_LEFT_CHROME} true).
 *
 * Stance colours the frame, the pill and the die cube; the PAID line is
 * parchment. Instanced small in the hand and LARGE in the inspect modal so the
 * two can never drift.
 *
 * The face carries no prose beyond the PAID line itself. The type strip and
 * the projected action text live in the inspect overlay. The face is the
 * glance read (name · free pill · PAID line); the overlay is the explanation.
 */
/** Below this face width the face is NARROW: the reward offer (100) and the
 *  compact staged card (92) sit under it, the hand card (120) above. A narrow
 *  face draws a smaller die cube. Exported for the face test. */
export const NARROW_FACE_W = 112;


/**
 * The free corner pill: the FREE line's glyph in the card's colour and its
 * value in white, straddling the face's top-left corner. Rendered by
 * `CombatCardFace` as a sibling of the frame, never inside it.
 */
function FreeCornerPill({ shape, glyph, value, turns, ink: cardInk, large, valueInk, line, tag }: {
    shape: ReturnType<typeof glyphShapeFor>;
    glyph: string;
    value: string;
    /** A lone timed effect's turns, printed after an hourglass. */
    turns?: number;
    ink: string;
    large: boolean;
    /** The value's ink when an upgrade changed it. */
    valueInk?: string;
    /** The FREE line, word for word, for a screen reader. */
    line: string;
    /** The theme while the face is cut from stone: the pill is a small stone tag. */
    tag: Theme | null;
}) {
    const styles = useStyles();
    const ink = tag ? onStoneInk(tag, cardInk, 3) : cardInk;
    const words = tag ? { color: tag.inks.stone.words } : null;
    const changed = valueInk ? { color: tag ? onStoneInk(tag, valueInk) : valueInk } : null;
    const size = large ? FREE_PILL_GLYPH_LARGE : FREE_PILL_GLYPH;
    return (
        <View
            pointerEvents="none"
            testID="combat-card-face-free-corner"
            accessible
            accessibilityRole="text"
            accessibilityLabel={`Free: ${line}`}
            style={[
                styles.freePill,
                large && styles.freePillLarge,
                value ? (large ? styles.freePillValuedLarge : styles.freePillValued) : null,
                { borderColor: ink },
                tag && BARE,
            ]}
        >
            {tag ? <Stone scale={large ? 0.12 : 0.1} testID="slate-free-tag" /> : null}
            {shape ? (
                // In a View, so the glyph stands over the stone behind it.
                <View>
                    <Svg width={size} height={size} viewBox="0 0 24 24" testID="combat-card-face-free-glyph">
                        <Path d={shape.d} fill={ink} fillRule={shape.evenodd ? 'evenodd' : 'nonzero'} />
                    </Svg>
                </View>
            ) : (
                <Text
                    style={[styles.freePillGlyph, { fontSize: size * 0.8, lineHeight: size, color: ink }]}
                    allowFontScaling={false}
                    testID="combat-card-face-free-glyph"
                >
                    {glyph}
                </Text>
            )}
            {value ? (
                <Text
                    style={[styles.freePillValue, large && styles.freePillValueLarge, words, changed]}
                    allowFontScaling={false}
                    testID="combat-card-face-free-value"
                >
                    {value}
                </Text>
            ) : null}
            {turns ? (
                <View style={styles.freePillTurns} testID="combat-card-face-free-turns">
                    <View><HourglassMark size={large ? 12 : 9} color={ink} /></View>
                    <Text style={[styles.freePillValue, large && styles.freePillValueLarge, words]} allowFontScaling={false}>{turns}</Text>
                </View>
            ) : null}
        </View>
    );
}

/**
 * The GLOBAL plate: a Global has no FREE line, so the word GLOBAL sits where
 * the FREE pill does, in the card's colour. It says nothing about how long the
 * Global lasts; no face does. The opened card's NO DIE / +DIE rows carry it.
 */
function GlobalPlate({ ink: cardInk, large, tag }: { ink: string; large: boolean; tag: Theme | null }) {
    const styles = useStyles();
    const ink = tag ? onStoneInk(tag, cardInk) : cardInk;
    return (
        <View
            pointerEvents="none"
            testID="combat-card-face-global-plate"
            accessibilityLabel="Global"
            style={[styles.freePill, large && styles.freePillLarge, styles.globalPlate, large && styles.globalPlateLarge, { borderColor: ink }, tag && BARE]}
        >
            {tag ? <Stone scale={large ? 0.12 : 0.1} testID="slate-free-tag" /> : null}
            <Text
                style={[styles.globalPlateText, large && styles.globalPlateTextLarge, { color: ink }]}
                allowFontScaling={false}
                testID="combat-card-face-global-text"
            >
                GLOBAL
            </Text>
        </View>
    );
}

/**
 * The numbers an upgrade changed on a face, printed in `ink` (the upgrade
 * screen's gold): the PAID line's by their order among its numbers, and the
 * FREE pill's value.
 */
export interface CardFaceChanged {
    paid: readonly number[];
    free: boolean;
    /** The changed amounts of a split tile or hexagon, by their order on it. */
    freeAmounts?: readonly number[];
    ink: string;
}

/**
 * The PAID line as the card's text mode prints it: all words, or a glyph for
 * every keyword that has one. `rows` caps it (the small face); left out, it
 * wraps as far as it needs (the large face).
 */
function PaidLineText({ line, mode, size, ink, glyphInk, rows, style, testID, changed, pills, struck, struckInk, changedPlate }: {
    line: string;
    mode: CardTextMode;
    size: number;
    ink: string;
    /** Overrides each glyph's own colour, for all of them or keyword by keyword. */
    glyphInk?: string | ((keyword: GlyphKeyword) => string);
    /** A struck cost's ink, where the tag's red cannot be read. */
    struckInk?: string;
    /** The ground a changed number takes, where its ink cannot be read on the face. */
    changedPlate?: string;
    rows?: number;
    style: StyleProp<ViewStyle>;
    testID: string;
    /** Numbers to print in `ink` instead, by their order in the line (the upgrade's changed numbers). */
    changed?: CardFaceChanged | null;
    /** The amounts to box: the ones the FREE mark's hexagon replaces. */
    pills?: readonly PaidPill[];
    /** The part of the line drawn struck through: a cost that cannot be paid. */
    struck?: Pick<PaidPill, 'start' | 'end'> | null;
}) {
    const styles = useStyles();
    const rowH = Math.round(size * PAID_LINE_LEADING);
    // Every run of digits is its own capital run, so counting the runs that
    // hold a digit counts the line's numbers in order.
    let numberAt = -1;
    // Where each run starts in the line, so a pill's span can be found in it.
    let cursor = 0;
    const printRun = ({ text, caps }: PaidRun, key: number) => {
        const start = line.indexOf(text, cursor);
        cursor = start + text.length;
        const isNumber = /\d/.test(text);
        if (isNumber) numberAt += 1;
        const lit = isNumber && changed != null && changed.paid.includes(numberAt);
        const out = !!struck && struck.start < cursor && struck.end > start;
        const runStyle = [
            caps ? styles.paidRunCaps : styles.paidRunSerif,
            { fontSize: size, lineHeight: rowH, color: lit ? changed.ink : ink },
            lit && changedPlate ? { backgroundColor: changedPlate } : null,
            out ? styles.paidStruck : null,
            out && struckInk ? { color: struckInk, textDecorationColor: struckInk } : null,
        ];
        const litId = lit ? 'combat-card-face-changed-number' : out ? 'combat-card-face-struck' : undefined;
        const boxes = (pills ?? []).filter((p) => p.start < cursor && p.end > start);
        if (boxes.length === 0) return <Text key={key} style={runStyle} testID={litId} allowFontScaling={false}>{text}</Text>;
        const piece = (from: number, to: number, boxed: boolean) => (
            <Text
                key={`${key}:${from}`}
                style={[...runStyle, boxed ? styles.paidPill : null, boxed && lit ? { color: changed.ink } : null]}
                testID={boxed ? 'combat-card-face-paid-pill' : litId}
                allowFontScaling={false}
            >
                {line.slice(from, to)}
            </Text>
        );
        const parts: React.ReactNode[] = [];
        let at = start;
        for (const box of boxes) {
            const from = Math.max(box.start, start);
            const to = Math.min(box.end, cursor);
            if (from > at) parts.push(piece(at, from, false));
            parts.push(piece(from, to, true));
            at = to;
        }
        if (cursor > at) parts.push(piece(at, cursor, false));
        return parts;
    };
    // A struck keyword wears the line across its glyph.
    const glyphRun = ({ text }: PaidRun, keyword: GlyphKeyword, key: number) => {
        const start = line.indexOf(text, cursor);
        cursor = start + text.length;
        const out = !!struck && struck.start < cursor && struck.end > start;
        return (
            <View key={key} style={{ marginHorizontal: GLYPH_GAP }} testID="combat-card-face-glyph">
                <KeywordGlyph keyword={keyword} size={Math.round(GLYPH_EM * size)} color={typeof glyphInk === 'function' ? glyphInk(keyword) : glyphInk} />
                {out ? <View style={[styles.paidStruckBar, struckInk ? { backgroundColor: struckInk } : null]} testID="combat-card-face-struck" /> : null}
            </View>
        );
    };
    if (mode === 'glyphs') {
        // A glyph is a view, which a Text cannot hold: each word is a token in a wrapping row.
        return (
            <View
                style={[style, styles.paidLineTokens, { columnGap: paidLineGap(size), maxHeight: rows ? rowH * rows : undefined }]}
                accessible
                accessibilityLabel={line}
                testID={testID}
            >
                {paidLineWords(line, mode).map((word, wi) => (
                    <View key={wi} style={styles.paidToken}>
                        {word.flatMap((run, i) => run.glyph ? glyphRun(run, run.glyph, i) : printRun(run, i))}
                    </View>
                ))}
            </View>
        );
    }
    return (
        <Text
            style={[style as StyleProp<TextStyle>, { fontSize: size, lineHeight: rowH }]}
            numberOfLines={rows}
            allowFontScaling={false}
            accessibilityLabel={line}
            testID={testID}
        >
            {paidLineRuns(line).flatMap(printRun)}
        </Text>
    );
}

/** The small face's ledger height: three rows of the PAID line and its padding.
 *  Fixed, so every card's art is the same size however long its line. */
const SMALL_LEDGER_H = 42;

/** The die cube's edge on the large face. */
const LARGE_CUBE = 20;
/** The free pill's glyph size, small and large face. */
const FREE_PILL_GLYPH = 15;
const FREE_PILL_GLYPH_LARGE = 20;
/** Extra top padding the name band takes when the pill sits over it. */
const FREE_PILL_BAND_PAD = 12;
const FREE_PILL_BAND_PAD_LARGE = 16;
/** The name's sizes per face size: the ONE source for the `plateName*` styles and the band's height. */
export const PLATE_NAME = {
    normal: { fontSize: TYPE_ROLES.cardName.fontSize, lineHeight: 16 },
    large: { fontSize: 22, lineHeight: 26 },
    narrow: { fontSize: 11.5, lineHeight: 13 },
} as const;
/** The name's vertical padding, each side (`plateName.paddingVertical`). */
export const PLATE_NAME_PAD_V = 2;
/** The smallest size a name steps down to, per face size. The narrow face (the Spoils
 *  tile) cannot hold the longest Act 1 name on one line at 10, so its floor is lower:
 *  one line wins over size there. */
export const PLATE_NAME_FLOOR = { normal: 11, large: 11, narrow: 7.5 } as const;
/** The name band's fixed height: ONE name line, the name's padding, and the pill room only
 *  when the face wears a pill (a card without one gives that room to its art). */
export function nameBandHeight(large: boolean, narrow: boolean, hasPill = false): number {
    const lineH = (large ? PLATE_NAME.large : narrow ? PLATE_NAME.narrow : PLATE_NAME.normal).lineHeight;
    const pillRoom = hasPill ? (large ? FREE_PILL_BAND_PAD_LARGE : FREE_PILL_BAND_PAD) : 0;
    return pillRoom + lineH + 2 * PLATE_NAME_PAD_V;
}
/** The width the name has inside the band: the face less its border, the band's side
 *  padding, the rarity spacer and gap, and (large only) the rarity word at the tail. */
export function nameColumnWidth(width: number, large: boolean, narrow: boolean, rarityWord = ''): number {
    if (narrow) return width - 2 * 1.5 - 2 * 3;
    const chrome = 2 * 1.5 + 2 * 6 + 5 + 5;
    // The rarity word: 12pt capitals, about 8 pt a letter ("COMMON" is 46 pt wide), plus, a 6pt margin and the band's gap.
    const tail = large && rarityWord ? rarityWord.length * 8 + 6 + 5 : 0;
    return width - chrome - tail;
}
/** The name's font size on a face: the nominal size, stepped down until the whole name
 *  fits its column on one line. */
export function plateNameSize(name: string, width: number, large: boolean, narrow: boolean, rarityWord = ''): number {
    const key = large ? 'large' : narrow ? 'narrow' : 'normal';
    return fitCardNameSize(name, nameColumnWidth(width, large, narrow, rarityWord), PLATE_NAME[key].fontSize, PLATE_NAME_FLOOR[key]);
}

/** The one black of a card face: its name band, art ground and text panel. */
export const CARD_FACE_BLACK = HUE.black;
/** How tall the fade is where the art meets the name band and the text panel. */
export const ART_FADE_H = 12;

/**
 * An edgeless fade from the art into the face's black, at the art's top or bottom edge,
 * so a painting whose edge is not pure black blends into the band or panel instead of
 * cutting. Takes no touches. Input: which edge. Output: a 12 pt gradient strip.
 */
function ArtEdgeFade({ edge }: { edge: 'top' | 'bottom' }) {
    const id = `axmArtFade-${edge}`;
    const fromBlack = edge === 'top';
    return (
        <View
            pointerEvents="none"
            style={[edge === 'top' ? styles0.fadeTop : styles0.fadeBottom, { height: ART_FADE_H }]}
            testID={`combat-card-face-art-fade-${edge}`}
        >
            <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" pointerEvents="none">
                <Defs>
                    <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                        <Stop offset="0" stopColor={CARD_FACE_BLACK} stopOpacity={fromBlack ? 1 : 0} />
                        <Stop offset="1" stopColor={CARD_FACE_BLACK} stopOpacity={fromBlack ? 0 : 1} />
                    </LinearGradient>
                </Defs>
                <SvgRect x={0} y={0} width={100} height={100} fill={`url(#${id})`} />
            </Svg>
        </View>
    );
}
const styles0 = StyleSheet.create({
    fadeTop: { position: 'absolute', top: 0, left: 0, right: 0 },
    fadeBottom: { position: 'absolute', bottom: 0, left: 0, right: 0 },
});

export const CombatCardFace = React.memo(function CombatCardFace({
    card, width, height, large = false, accent = null, changed = null, struck = null, children,
}: {
    card: CombatCardVM;
    width: number;
    height: number;
    large?: boolean;
    /** Override the border and PAID line colour (the armed staged-card read tint). */
    accent?: string | null;
    /** The upgrade screen: the numbers this upgrade changed, drawn in its ink. */
    changed?: CardFaceChanged | null;
    /** The part of the PAID line drawn struck through (`struckDiscard`). */
    struck?: Pick<PaidPill, 'start' | 'end'> | null;
    children?: React.ReactNode;
}) {
    const AXM = usePalette();
    const styles = useStyles();
    const cardText = useSetting('cardText');
    const f = card.face;
    // STANCE colours the frame, the free pill and the die cube.
    const band = f.stanceColor;
    const freeInner = compactFree(f.freeValue ?? (f.freeHeroText || null));
    const hasFree = !!f.freeGlyph;
    // Effect-shaped silhouette for the FREE glyph;
    // keywords without a shape keep the text rune.
    const freeShape = glyphShapeFor(f.freeGlyphKey);
    // A two-keyword or "PAID with other numbers" FREE line wears its own mark in the pill's place.
    const mark = drawnFreeFace(f.freeFace);
    const paidPills = f.freeFace && 'pills' in f.freeFace ? f.freeFace.pills : undefined;
    // A Curse wears the Bone look: ink on bone, the painting in a dark window.
    const bone = card.cardType === 'curse';
    // In the slate look every face but a Curse's is cut from the theme's stone.
    const slate = useSlateOn();
    const theme = useTheme();
    const stone = slate && !bone;
    const onStone = theme.inks.stone.words;
    // The card's own colour: the pill's ring and glyph match the frame.
    const cardInk = f.inert ? AXM.ash : (accent ?? band);
    // The ledger ink: the armed read tint, else parchment. The one armed
    // tint (`ARMED_ACCENT`/`HUE.stoneGrey`) and the unarmed frame's
    // `AXM.bone` are both greys that read near-illegible as the PAID line's
    // body text (plain "DEAL 5" at 10px); neither may reach the words.
    const legibleAccent = accent && accent !== AXM.bone && accent !== HUE.stoneGrey ? accent : undefined;
    const ledgerInk = bone ? HUE.curseInk : stone ? onStone : legibleAccent ?? AXM.parchment;
    const glyphInk = bone ? HUE.curseInk
        : stone ? (keyword: GlyphKeyword) => legibleInk(glyphColor(keyword), onStone, theme.stone.face, 3)
            : legibleAccent;
    const struckInk = stone ? legibleInk(HUE.damageRed, onStone, theme.stone.face, 4.5) : undefined;
    const changedPlate = stone ? CARD_FACE_BLACK : undefined;
    const cubeEdge = stone ? HUE.badgeInk : undefined;
    const art = artWindow(width);
    // Every face prints the whole PAID line. The small face wraps it to three rows
    // at 10pt (`paidLineFit` shrinks a line too long for that); the large face
    // prints it bigger and lets it wrap.
    const ledgerCube = large ? LARGE_CUBE : paidLineCube(width < NARROW_FACE_W);
    const smallFit = large ? null : paidLineFit({ width, line: f.paidLine, mode: cardText, lead: paidLineLead(ledgerCube), measured: width < HAND_CARD_W });
    const paidSize = smallFit?.size ?? largePaidLineSize(width);
    const paidRowH = Math.round(paidSize * PAID_LINE_LEADING);
    // A face too narrow for the hand card's name column (the Spoils tiles) trims the band's
    // side chrome and the name's size so the longest Act 1 name still fits one line.
    const narrow = !large && width < NARROW_FACE_W;
    // The band is a FIXED height that holds one name line, plus the free pill's corner
    // room when the face wears a pill, so the art plate under it is the same height on
    // every card of a size and pill state.
    const hasPill = hasFree || !!f.isGlobal;
    const bandH = nameBandHeight(large, narrow, hasPill);
    const ledgerH = large ? 60 : SMALL_LEDGER_H;
    // A Global wears a GLOBAL plate where the FREE pill sits.
    // The drop shadow is STANCE-coloured. It is
    // applied inline on `faceOuter` rather than in the static style, because
    // the colour is per-card data; `accent` (the armed staged-card read tint)
    // wins where set, so the shadow always matches the frame above it.

    // The rarity band, derived ONCE by `card-rarity.engine` from the card's
    // own rank. No face draws it; the large face prints the word and every
    // face says it to a screen reader.
    const rarBand = rarityFor(card);
    const rarColor = RARITY_COLOR[rarBand];
    const rarLabel = RARITY_LABEL[rarBand];
    const level = upgradeLevel(card.cardId);
    const foil = level >= FOIL_LEVEL;
    // On stone the foil line runs round the painting's window. Its height is the
    // window's as laid out, since the large face's ledger grows with its line.
    const [windowH, setWindowH] = useState(0);
    const foilAtWindow = { left: art.side + FACE_LINE, top: bandH + art.top + FACE_LINE };
    const foilW = width - 2 * foilAtWindow.left;
    const foilH = windowH || height - bandH - ledgerH - art.top - art.bottom - 2 * FACE_LINE;
    // The name draws on one line; a name too long for its column steps its font down to fit.
    const nameSize = plateNameSize(card.name, width, large, narrow, large ? rarLabel : '');
    return (
        <View style={[styles.faceOuter, bone && styles.boneGround, { width, height, shadowColor: accent ?? band }]}>
            <View style={[styles.faceCard, bone && styles.boneGround, { borderColor: accent ?? (bone ? HUE.curseInk : band) }, stone && styles.stoneCard]} testID={bone ? 'combat-card-face-bone' : stone ? 'combat-card-face-slate' : undefined}>
                {/* ① NAME BAND — horizontal blackletter on solid ink, one line, shrunk to fit.
                    A fanned card's name runs on under its right-hand neighbour;
                    the tap reads it whole. When the free pill sits over the
                    band's corner, the band takes top padding so the pill never
                    covers the name. */}
                <View
                    style={[
                        styles.plateBand,
                        bone && styles.boneGround,
                        narrow && styles.plateBandNarrow,
                        stone && styles.stoneRow,
                        { height: bandH },
                        hasPill ? { paddingTop: large ? FREE_PILL_BAND_PAD_LARGE : FREE_PILL_BAND_PAD } : null,
                    ]}
                    pointerEvents="none"
                    testID="combat-card-face-band"
                >
                    {stone ? <SlateCardSlab part="head" width={width} /> : null}
                    {/* The spacer carries the rarity WORD for a screen reader, so
                        a face that is NOT wrapped in a labelled pressable (the
                        staged card, the drag ghost) still announces it. Where
                        the face IS inside one — the hand card and the reward
                        tile — that parent label wins, and both of those name the
                        rarity themselves. */}
                    <View
                        style={[styles.plateRaritySpacer, narrow && styles.plateRaritySpacerNarrow]}
                        accessible
                        accessibilityRole="text"
                        accessibilityLabel={[rarLabel, upgradePhrase(card.cardId)].filter(Boolean).join(', ')}
                        testID="combat-card-face-rarity-a11y"
                    />
                    <Text
                        style={[styles.plateName, large && styles.plateNameLarge, narrow && styles.plateNameNarrow, bone && styles.boneText, stone && { color: onStone }, { fontSize: nameSize }]}
                        numberOfLines={1}
                        allowFontScaling={false}
                        testID="combat-card-face-name"
                    >
                        {card.name}
                    </Text>
                    {/* The NAMED LABEL leg — `large` only. The inspect overlay
                        and the reward preview have the band width for a word;
                        the 120pt hand card does not, and spending its name
                        column on "UNCOMMON" would clip the name. */}
                    {large ? (
                        <Text
                            style={[styles.plateRarityLabel, { color: bone ? HUE.curseInk : rarColor }, stone && styles.stoneRarity]}
                            numberOfLines={1}
                            allowFontScaling={false}
                            testID="combat-card-face-rarity"
                        >
                            {rarLabel.toUpperCase()}
                        </Text>
                    ) : null}
                </View>
                {/* ② ART PLATE — seamless: no mat, no frame, no rules; no wash,
                    no scrim. Inert cards grey the plate. */}
                <View style={[styles.plateArtWrap, bone && styles.boneWindow, stone && { paddingHorizontal: art.side, paddingTop: art.top, paddingBottom: art.bottom }]} pointerEvents="none" testID="combat-card-face-art">
                    {stone ? <SlateCardSlab part="art" width={width} /> : null}
                    <View
                        style={[styles.plateArtFrame, stone && styles.stoneArt]}
                        onLayout={stone && foil ? (e) => setWindowH(e.nativeEvent.layout.height) : undefined}
                        testID="combat-card-face-art-frame"
                    >
                        <Image
                            accessible={false}
                            importantForAccessibility="no"
                            source={cardArtFor(card.cardId)}
                            style={[StyleSheet.absoluteFill, artMirrored(card.cardId) && { transform: [{ scaleX: -1 }] }]}
                            contentFit="cover"
                            transition={0}
                        />
                        {foil ? <FoilArt width={width} height={height} top={stone ? foilAtWindow.top : bandH} left={stone ? foilAtWindow.left : 0} /> : null}
                        {f.inert ? <View style={styles.plateInertWash} /> : null}
                        <ArtEdgeFade edge="top" />
                        <ArtEdgeFade edge="bottom" />
                        {f.typeTag && !f.isGlobal ? (
                            <View style={styles.typeTag} testID="combat-card-face-type-tag">
                                <Text style={[styles.typeTagText, large && styles.typeTagTextLarge, stone && { color: theme.inks.ground.words }]} numberOfLines={1} allowFontScaling={false}>{f.typeTag}</Text>
                            </View>
                        ) : null}
                        {/* On stone the foil line runs round the painting, where the window's black lets it read. */}
                        {foil && stone ? (
                            <FoilFrame width={foilW} height={foilH} at={{ ...foilAtWindow, cardWidth: width, cardHeight: height }} />
                        ) : null}
                    </View>
                </View>
                {/* ③ PAID LINE: `<die>: <line>`, the die this line wants, level with
                    the line's first row. The LARGE face's line wraps as far as it
                    needs. A Global's duration is not on the face. */}
                {large ? (
                    <View
                        style={[styles.plateLedger, styles.plateLedgerLarge, bone && styles.boneGround, stone && styles.stoneRow, { minHeight: ledgerH }]}
                        pointerEvents="none"
                        testID="combat-card-face-ledger"
                    >
                        {stone ? <SlateCardSlab part="foot" width={width} /> : null}
                        <View style={styles.paidGroupLarge}>
                            {f.dieless ? null : (
                                <View style={[styles.paidLead, { height: paidRowH }]} testID="combat-card-face-cube">
                                    <StanceCube color={band} size={ledgerCube} edge={cubeEdge} />
                                    <Text style={[styles.paidLeadColon, { fontSize: paidSize, lineHeight: paidRowH, color: ledgerInk }]} allowFontScaling={false}>:</Text>
                                </View>
                            )}
                            <View style={styles.paidColumn}>
                                <PaidLineText line={f.paidLine} mode={cardText} size={paidSize} ink={ledgerInk} glyphInk={glyphInk} style={styles.paidLineLarge} testID="combat-card-face-paid-line" changed={changed} pills={paidPills} struck={struck} struckInk={struckInk} changedPlate={changedPlate} />
                            </View>
                        </View>
                    </View>
                ) : (
                    <View
                        style={[styles.plateLedger, styles.plateLedgerSmall, bone && styles.boneGround, stone && styles.stoneRow, { height: ledgerH }]}
                        pointerEvents="none"
                        testID="combat-card-face-ledger"
                    >
                        {stone ? <SlateCardSlab part="foot" width={width} /> : null}
                        {/* The die leads the line: `<die>: <PAID line>`, the text beside it. */}
                        {f.dieless ? null : (
                            <View style={[styles.paidLead, styles.paidLeadSmall, { height: paidRowH }]} testID="combat-card-face-cube">
                                <StanceCube color={band} size={ledgerCube} edge={cubeEdge} />
                                <Text style={[styles.paidLeadColon, { fontSize: paidSize, lineHeight: paidRowH, color: ledgerInk }]} allowFontScaling={false}>
                                    :
                                </Text>
                            </View>
                        )}
                        <PaidLineText line={f.paidLine} mode={cardText} size={paidSize} ink={ledgerInk} glyphInk={glyphInk} rows={smallFit?.cap ?? PAID_LINE_ROWS} style={styles.paidLineSmall} testID="combat-card-face-paid-line" changed={changed} pills={paidPills} struck={struck} struckInk={struckInk} changedPlate={changedPlate} />
                    </View>
                )}
                {children}
            </View>
            {foil && !stone ? <FoilFrame width={width} height={height} /> : null}
            {level > 0 ? <GoldCorners level={level} width={width} large={large} edge={stone ? HUE.black : undefined} /> : null}
            {/* The free corner pill — a sibling of the frame, so the frame's
                `overflow: hidden` cannot clip the half that straddles it. A
                Global wears the GLOBAL plate in its place. */}
            {f.isGlobal ? (
                <GlobalPlate ink={cardInk} large={large} tag={stone ? theme : null} />
            ) : mark ? (
                <FreeFaceMark face={mark} ink={cardInk} large={large} changed={changed?.freeAmounts} changedInk={changed?.ink} tag={stone ? theme : null} />
            ) : hasFree ? (
                <FreeCornerPill shape={freeShape} glyph={f.freeGlyph} value={freeInner} turns={f.freeTurns} ink={cardInk} large={large} valueInk={changed?.free ? changed.ink : undefined} line={f.freeHeroText} tag={stone ? theme : null} />
            ) : null}
        </View>
    );
});

// The fanned hand card — a small instance of the shared face, art-forward at the
// reference's ~1:1.5 proportion. The fan-overlap math (band fit) keys off these
// same constants — keep them in sync. Exported for the drag ghost.
export const HAND_CARD_W = 120;
export const HAND_CARD_H = 176;
/** Opacity of the fanned card whose drag is in flight (its ghost is the
 *  readable copy; the slot it left reads as a faded placeholder). */
export const LIFTED_CARD_OPACITY = 0.3;
/** z-order of the lifted card, above every fanned neighbour, and of the
 *  standing one, above all but the lifted. */
const LIFTED_CARD_Z = 30;
const STANDING_CARD_Z = 29;
const STAND_TIMING = { duration: STAND_MS, easing: Easing.out(Easing.quad) };
/** What a screen reader can do to a card in the hand, with no gesture. */
const HAND_CARD_ACTIONS = [
    { name: 'stand', label: HAND_CARD_COPY.stand },
    { name: 'stage', label: HAND_CARD_COPY.stage },
    { name: 'read', label: HAND_CARD_COPY.read },
    { name: 'scrap', label: HAND_CARD_COPY.scrap },
];

/** A fanned card's part in an open DISCARD choice. */
export interface FanChoice {
    /** Where it lifts to, from its place in the fan (null = not measured yet). */
    pose: { x: number; y: number; scale: number } | null;
    pickable: boolean;
    picked: boolean;
    onPick: (uid: string) => void;
}

/**
 * One fanned hand card with its drag/tap gesture. Memoized on primitive
 * props, and the in-flight dim is NOT a prop: it is derived on the UI thread
 * from the board's `liftedUid` shared value, which the pan worklet writes the
 * moment the drag activates. So a pickup or drop re-renders NO fanned card:
 * a re-rendered GestureDetector pushes every one of its handlers' configs
 * back to the native gesture module, and on web the `layout` transition
 * snapshots the node with a forced `getBoundingClientRect` on every update —
 * both on the commit the drag ghost waits on. (Drag-perf hypothesis 1/4.)
 */
export const FanCard = React.memo(function FanCard({
    card, gesture, marginLeft, tilt, zIndex, liftedUid, partedX, standing, stuck, instant, onAction, choice = null,
}: {
    card: CombatCardVM;
    /** Cached per uid by the board — identity-stable for the card's life. */
    gesture: ReturnType<typeof Gesture.Exclusive>;
    marginLeft: number;
    /** Signed distance from the fan's middle, in cards. */
    tilt: number;
    zIndex: number;
    /** Uid of the hand card in flight (null = none). Identity-stable; the
     *  card dims and rises when it equals its own uid. */
    liftedUid: SharedValue<string | null>;
    /** How far the parted fan moves this card sideways (null = no card stands). */
    partedX: number | null;
    /** This is the card that stands. */
    standing: boolean;
    /** Why neither line can be played now (null = one can): the card is grey. */
    stuck: string | null;
    /** Reduced motion: every move lands at once. */
    instant: boolean;
    /** Stable: runs one of `HAND_CARD_ACTIONS` on this card. */
    onAction: (uid: string, action: string) => void;
    /** A DISCARD is being chosen: the card lifts out of the fan and a touch
     *  chooses it (null = the fan). */
    choice?: FanChoice | null;
}) {
    const styles = useStyles();
    const slate = useSlateOn();
    const theme = useTheme();
    const uid = card.uid;
    const tag = choice ? null : stuck ?? cardTagText(card);
    // Raise above the neighbours while in flight — on the outer node, the one
    // the fan's stacking compares.
    const restZ = standing ? STANDING_CARD_Z : zIndex;
    const liftZStyle = useAnimatedStyle(() => ({ zIndex: liftedUid.value === uid ? LIFTED_CARD_Z : restZ }));
    // Fanned, a card tilts and sinks away from the middle; parted, all lie
    // level and the standing one is `STAND_RISE` above the rest.
    const lifted = choice?.pose ?? null;
    const x = lifted ? lifted.x : partedX ?? 0;
    const y = lifted ? lifted.y : partedX === null ? FAN_REST_Y + Math.abs(tilt) * 3 : FAN_REST_Y + (standing ? 0 : STAND_RISE);
    const turn = !lifted && partedX === null ? tilt * 3 : 0;
    const scale = lifted ? lifted.scale : standing ? STAND_SCALE : 1;
    const angle = `${turn}deg`;
    const poseStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: instant ? x : withTiming(x, STAND_TIMING) },
            { translateY: instant ? y : withTiming(y, STAND_TIMING) },
            { rotate: instant ? angle : withTiming(angle, STAND_TIMING) },
            { scale: instant ? scale : withTiming(scale, STAND_TIMING) },
        ],
    }));
    // The dim rides an inner node: FadeIn drives `opacity` on the outer
    // wrapper, and an `opacity` style on that same node is what Reanimated
    // warns "may be overwritten by a layout animation".
    const liftDimStyle = useAnimatedStyle(() => ({ opacity: liftedUid.value === uid ? LIFTED_CARD_OPACITY : 1 }));
    return (
        <GestureDetector gesture={gesture}>
            <Animated.View
                entering={FAN_CARD_ENTERING} layout={FAN_CARD_LAYOUT_HERE}
                style={[{ marginLeft, zIndex }, poseStyle, liftZStyle]}
                testID={`combat-hand-${card.uid}`}
                // Choosing, the Pressable inside is the control.
                accessible={!choice} accessibilityRole={choice ? undefined : 'button'}
                aria-selected={choice ? undefined : standing}
                accessibilityActions={choice ? undefined : HAND_CARD_ACTIONS}
                onAccessibilityAction={(e) => onAction(uid, e.nativeEvent.actionName)}
                // The fanned face has no room to PRINT the
                // rarity word (see the face doc block above
                // `CombatCardFace`), so the label is where a
                // screen-reader player gets it. This pressable is
                // `accessible`, which collapses the face's own
                // track label, so the word has to be said here.
                accessibilityLabel={`${[card.name, RARITY_LABEL[rarityFor(card)], upgradePhrase(card.cardId), `${card.stance} card`].filter(Boolean).join(', ')}. ${card.face.verbLine}.${card.face.freeFace && !card.face.isGlobal ? ` Free: ${card.face.freeHeroText}.` : ''}${tag ? ` ${tag.replace(/\.$/, '')}.` : ''}`}
                accessibilityHint={choice ? undefined : HAND_CARD_COPY.hint}
            >
                <Animated.View style={liftDimStyle}>
                    {choice ? (
                        <Pressable
                            onPress={() => choice.onPick(uid)}
                            disabled={!choice.pickable}
                            testID={`combat-discard-${uid}`}
                            accessibilityRole="button"
                            accessibilityState={{ disabled: !choice.pickable, selected: choice.picked }}
                            accessibilityLabel={choice.pickable ? DISCARD_PICK_COPY.pickA11y(card.name) : DISCARD_PICK_COPY.cannotA11y(card.name)}
                        >
                            <HandCard card={card} standing={false} grey={!choice.pickable} tag={null} />
                            {choice.picked ? <View style={[styles.cardPicked, slate && { borderColor: theme.gold.fill }]} pointerEvents="none" testID="combat-card-picked" /> : null}
                        </Pressable>
                    ) : <HandCard card={card} standing={standing} grey={stuck !== null} tag={tag} />}
                </Animated.View>
            </Animated.View>
        </GestureDetector>
    );
});

/**
 * The red tag on a card that stands or is being dragged, over its picture: why
 * its die line cannot be played. Nothing when there is nothing to say.
 */
export function CardTag({ text }: { text: string | null }) {
    const styles = useStyles();
    const slate = useSlateOn();
    const theme = useTheme();
    if (!text) return null;
    return (
        <View style={[styles.cardTag, slate && { backgroundColor: theme.bars.foe }]} pointerEvents="none" testID="combat-card-tag">
            <Text style={[styles.cardTagText, slate && { color: theme.gold.ink }]} allowFontScaling={false}>{text}</Text>
        </View>
    );
}

/** What a face may draw past its own edge, in points. */
const GREY_REACH = 18;
/** iOS filters no view to grey: there a wash stands in for it. */
const FILTERS_GREY = Platform.OS !== 'ios';

/**
 * A card face drawn grey, corner badge and gold corners too, when `on`: it
 * cannot be played now. The wrapper reaches past the face on every side, since
 * a filter clips to its own box; it takes no touch there, so the cards beside
 * it keep theirs.
 */
export function GreyCard({ on, children }: { on: boolean; children: React.ReactNode }) {
    const styles = useStyles();
    // One tree either way, so a card turning grey never remounts its face.
    // Not `auto` when off: on the web that takes touch even inside a parent
    // that refuses it, and the hidden drag ghost holds one of these.
    return (
        <View pointerEvents={on ? 'none' : undefined} style={on ? [styles.greyCard, FILTERS_GREY ? styles.greyFiltered : styles.greyDimmed] : null} testID={on ? 'combat-card-grey' : undefined}>
            {children}
            {on && !FILTERS_GREY ? <View style={styles.greyWash} pointerEvents="none" /> : null}
        </View>
    );
}

function HandCard({ card, standing, grey, tag }: { card: CombatCardVM; standing: boolean; grey: boolean; tag: string | null }) {
    return (
        <View>
            <GreyCard on={grey}>
                <CombatCardFace card={card} width={HAND_CARD_W} height={HAND_CARD_H} struck={standing ? struckDiscard(card) : null} />
            </GreyCard>
            {standing ? <CardTag text={tag} /> : null}
        </View>
    );
}

/**
 * The board's stylesheet, exported so a test can gate the numbers that
 * {@link NAME_BAND_LEFT_CHROME} sums against the sheet the board actually
 * renders with. Every call site inside this file still reads `useStyles`.
 */
export const useCombatBoardStyles = makeStyles((AXM) => ({
    // The fight fits the phone. The board is the viewport: any
    // floating chrome that bleeds past its edge (the END disc's backing glow,
    // an over-wide consequence line) is clipped here instead of widening the
    // page into a sideways scroll with unpainted ground beyond the board.
    root: { flex: 1, backgroundColor: AXM.bg, overflow: 'hidden' },
    content: { flex: 1 },

    // ── play region (invisible drop target; dashed only while dragging) ──
    playRegion: {
        flex: 1, marginHorizontal: 10, marginBottom: 2, borderWidth: 1.5, borderStyle: 'dashed',
        borderColor: 'transparent', borderRadius: 10, justifyContent: 'flex-end',
    },
    playHint: {
        position: 'absolute', top: 8, alignSelf: 'center', fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 13,
        color: AXM.sulfur, textShadowColor: 'rgba(0,0,0,0.9)', textShadowRadius: 3,
    },
    stagedRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center', alignItems: 'flex-end' },
    stageHint: {
        alignSelf: 'center', marginTop: 4, fontFamily: TYPE_ROLES.narration.fontFamily, fontStyle: 'italic', fontSize: 14,
        color: AXM.bone, textAlign: 'center', textShadowColor: 'rgba(0,0,0,0.9)', textShadowRadius: 3,
    },
    // Loud-rejection reason line — the refusal,
    // said out loud where the drop just failed.
    rejectLine: {
        alignSelf: 'center', marginTop: 4, paddingHorizontal: 10, fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 13,
        color: AXM.blood, textAlign: 'center',
        textShadowColor: 'rgba(0,0,0,0.95)', textShadowRadius: 3,
    },
    stagedCol: { alignItems: 'center' },
    // A black line either side of the gold, so it reads on a pale stone and on a lit painting alike.
    armedEdge: { position: 'absolute', top: -5, left: -5, right: -5, bottom: -5, borderWidth: 1, borderColor: HUE.black, borderRadius: 7 },
    armedRing: { flex: 1, borderWidth: 3, borderRadius: 6 },
    armedInner: { flex: 1, borderWidth: 1, borderColor: HUE.black, borderRadius: 4 },
    dieSocket: { position: 'absolute', top: -10, right: -10, zIndex: 4 },
    // The second die's row, between a staged card and its ribbon.
    secondRow: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, marginTop: 2,
        paddingHorizontal: 4, paddingVertical: 2, borderRadius: 4, borderWidth: 1, borderColor: 'transparent',
        backgroundColor: 'rgba(0,0,0,0.65)',
    },
    secondRowPulse: { borderColor: AXM.sulfur },
    secondSocket: {
        width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, borderStyle: 'dashed', borderColor: AXM.sulfur,
        alignItems: 'center', justifyContent: 'center',
    },
    secondSocketGlyph: { fontSize: 13, color: AXM.sulfur },
    secondLabel: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 13, color: AXM.bone },
    secondAdds: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 13, color: AXM.sulfur },
    dieSocketEmpty: {
        width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, borderStyle: 'dashed', borderColor: AXM.bone,
        backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center',
    },
    dieSocketGlyph: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 15.5, color: AXM.bone },
    applyRibbon: {
        marginTop: -2, borderWidth: 1.5, borderTopWidth: 0, borderBottomLeftRadius: 6, borderBottomRightRadius: 6,
        paddingVertical: 5, alignItems: 'center',
    },
    applyText: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 14, letterSpacing: TYPE_ROLES.button.letterSpacing},

    // One rung above `sigColumn`'s 30, so a die is never swallowed by a rune
    // (see the comment at the tray's call site). Still below the SCRAP bin at
    // 40, the topmost board chrome while a card drag is live.
    trayLayer: { zIndex: 31 },
    // ── dice row ──
    // One shelf: as wide as its dice, so the board behind them is placed from
    // the first die. `shelfRows` sets the gap and starts a new shelf in time.
    diceRow: { alignSelf: 'center', flexDirection: 'row', alignItems: 'flex-start', minHeight: 74, paddingBottom: 2 },
    bankedRow: { minHeight: 0 },
    dieAssigned: { opacity: 0.4 },
    // Drawn X/dud die — a small greyed pip, in the middle of a die's place.
    dieXSlot: { alignItems: 'center', justifyContent: 'center' },
    dieXPip: { width: 24, height: 24, borderRadius: 6, borderWidth: 1, borderColor: HUE.deadGrey, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center', opacity: 0.6, alignSelf: 'center' },
    dieXGlyph: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 14, color: HUE.stoneGrey },
    // A die's mark is wider than a small die: it reaches past the die's place
    // on both sides, so the dice stay where the shelf expects them.
    dieConv: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, color: AXM.bone, textAlign: 'center', marginTop: 2, marginHorizontal: -20, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, textShadowColor: 'rgba(0,0,0,0.9)', textShadowRadius: 3 },

    // ── the hand dock ── (fits the 176pt hand card above the fan's 20pt bottom
    // padding and the FREE corner pill's overhang above the card tops). It does
    // not clip: a standing card's pill reaches past it, into the clear strip
    // under the dice.
    dock: { height: HAND_CARD_H + HAND_FAN_PAD_BOTTOM + HAND_PILL_OVERHANG },

    // ── momentum chip row (shared by the chain chip's nodes + SURGED tag) ──
    wheelRow: { alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 3, paddingHorizontal: 10, marginBottom: 2 },
    wheelGlyph: { fontSize: 12, lineHeight: 15, textShadowRadius: 6, textShadowOffset: { width: 0, height: 0 } },
    wheelCharged: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 13, letterSpacing: TYPE_ROLES.button.letterSpacing, marginLeft: 7, textShadowRadius: 7, textShadowOffset: { width: 0, height: 0 } },
    // ── momentum chain chip ──
    chainNode: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
    chainNext: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 15, marginLeft: 4 },
    // Bare "○ no momentum" text vanishes against the arena floor art. Give the
    // empty state the same
    // contrast-guaranteeing container the filled chain nodes get: dark alpha
    // fill + ash border. `overflow: 'hidden'` keeps the radius on Android
    // (the guardChip treatment).
    chainEmpty: {
        fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 13, 
        backgroundColor: 'rgba(0,0,0,0.55)', borderWidth: 1, borderColor: AXM.ash,
        borderRadius: 5, paddingHorizontal: 7, paddingVertical: 2, overflow: 'hidden',
    },
    chainBroke: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 13, textShadowRadius: 6, textShadowOffset: { width: 0, height: 0 } },
    // The tap mark on the momentum chip. Quiet chrome; the chip's own colours
    // stay the loud part. It floats on the arena floor art beside the
    // readout's plate, not on it, so it carries the same contrast-guaranteeing
    // backing as the empty readout (bare, it reads ~1.5:1 against the bright
    // floor). Fixed width: `chipInfoGutter` mirrors it.
    chipInfoMark: {
        marginLeft: CHIP_INFO_MARK_GAP, width: CHIP_INFO_MARK_W, height: 23, alignItems: 'center', justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.55)', borderWidth: 1, borderColor: AXM.ash,
        borderRadius: 5, overflow: 'hidden',
    },
    // The mark's mirror on the leading edge of the chip row.
    chipInfoGutter: { width: CHIP_INFO_MARK_W + CHIP_INFO_MARK_GAP },
    fanGlow: { position: 'absolute', bottom: 0, left: 0, width: '100%', height: 90 },
    // The fan is centred in the full board band (see `handFanLayout`): no
    // corner chrome sits beside it.
    fan: {
        ...StyleSheet.absoluteFillObject, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center',
        paddingHorizontal: HAND_FAN_BOARD_EDGE, paddingBottom: HAND_FAN_PAD_BOTTOM,
    },
    // A card that cannot be played now. The padding holds what the face draws
    // past its edges (the FREE pill, the gold corners) and the margin takes it back.
    greyCard: { margin: -GREY_REACH, padding: GREY_REACH },
    // The DISCARD choice: the board dims, the card being paid for and the hand stay over the dim.
    choiceScrim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(4,3,6,0.88)', zIndex: 40 },
    choiceStaged: { zIndex: 41 },
    choiceHand: { zIndex: 42 },
    cardPicked: { ...StyleSheet.absoluteFillObject, borderWidth: 3, borderColor: AXM.sulfur, borderRadius: 8 },
    greyFiltered: { filter: 'grayscale(1) brightness(0.6)' },
    greyDimmed: { opacity: 0.6 },
    greyWash: { position: 'absolute', top: GREY_REACH, left: GREY_REACH, right: GREY_REACH, bottom: GREY_REACH, backgroundColor: AXM.ash, opacity: 0.35, borderRadius: 6 },
    // The tag sits on the picture, just over the die line it is about, the card's own width.
    cardTag: { position: 'absolute', left: 0, right: 0, bottom: SMALL_LEDGER_H + 2, backgroundColor: AXM.blood, paddingVertical: 3, paddingHorizontal: 4 },
    cardTagText: { fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 13.5, lineHeight: 17, color: HUE.black, textAlign: 'center' },
    typeTag: {
        position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.72)', paddingVertical: 1,
    },
    typeTagText: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 9.5, color: AXM.sulfur },
    typeTagTextLarge: { fontSize: 14 },
    // The amount over its two buttons. The padding under the buttons is the gap
    // that keeps them clear of the APPLY ribbon.
    xRow: { marginTop: 2, paddingTop: 2, paddingBottom: 6, backgroundColor: 'rgba(0,0,0,0.65)', borderRadius: 4 },
    xSteps: { flexDirection: 'row', justifyContent: 'space-between', gap: 4, marginTop: 2 },
    xStep: {
        flex: 1, minWidth: X_STEP_MIN_W, height: X_STEP_H, alignItems: 'center', justifyContent: 'center',
        borderWidth: 1, borderColor: AXM.ash, borderRadius: 4,
    },
    xStepGlyph: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 23, lineHeight: 28, color: AXM.sulfur },
    // The middle: label then amount, centred over the buttons. `minWidth: 0`
    // lets the label shrink inside the row; the amount keeps its own width.
    xMiddle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minWidth: 0, paddingHorizontal: 8 },
    xLabel: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 13, color: AXM.parchment, flexShrink: 1, minWidth: 0, marginRight: 4 },
    xAmount: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, color: AXM.parchment, flexShrink: 0 },
    globalsRow: {
        flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end',
        gap: 6, paddingHorizontal: 12, paddingBottom: 4,
    },
    globalsLabel: { fontFamily: TYPE_ROLES.eyebrow.fontFamily, fontSize: 10.5, letterSpacing: TYPE_ROLES.eyebrow.letterSpacing, color: AXM.bone },
    globalChip: {
        borderWidth: 1, borderRadius: 4, backgroundColor: 'rgba(0,0,0,0.7)', paddingHorizontal: 6, paddingVertical: 2,
        maxWidth: 170,
    },
    globalChipText: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 12, letterSpacing: 0.4, color: AXM.parchment },
    globalChipTurns: { color: AXM.sulfur },
    globalStripe: { position: 'absolute', left: 8, right: 8, bottom: 0, height: 2 },

    // ── player status strip (in-flow, above the dice; RIGHT-aligned so the
    //    left signature-rune column never covers it) ──
    // Wraps: a long row of chips would otherwise run past the viewport, where
    // the board clips at its edge.
    statusStrip: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', gap: 8, paddingHorizontal: 12, paddingBottom: 6 },
    guardChip: {
        fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 13, color: HUE.guardBlue, 
        backgroundColor: 'rgba(0,0,0,0.7)', borderWidth: 1, borderColor: HUE.guardBlueEdge, borderRadius: 4,
        paddingHorizontal: 5, paddingVertical: 2, overflow: 'hidden',
    },

    // ── Shared card FACE — ONE FACE, EVERYWHERE ──────────────────────────────
    // A page of the codex: name band on ink, seamless art, one PAID line, and
    // the free pill on the corner. Stance colours the frame and the pill;
    // family or category colours the keyword. AXM tokens throughout — no
    // scrim, no washes.
    // A card carries exactly ONE border, the stance colour on `faceCard`. The
    // drop shadow is a depth cue in the card's own stance colour, supplied
    // inline by `CombatCardFace` (`shadowColor` is per-card data, so it cannot
    // live in this static style).
    faceOuter: {
        borderRadius: 6, backgroundColor: CARD_FACE_BLACK,
        shadowOpacity: 0.5, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 6,
    },
    faceCard: { flex: 1, borderWidth: 1.5, borderRadius: 4, backgroundColor: CARD_FACE_BLACK, overflow: 'hidden' },
    // On stone the frame line is the stone's own, so its width is kept as padding;
    // the rows are clear so the stone shows, and the painting keeps its black.
    stoneCard: { borderWidth: 0, padding: FACE_LINE, backgroundColor: 'transparent' },
    stoneRow: { backgroundColor: 'transparent' },
    stoneArt: { backgroundColor: CARD_FACE_BLACK },
    // The rarity word keeps its colour on a black chip of its own width.
    stoneRarity: { marginLeft: 0, paddingHorizontal: 3, borderRadius: 3, backgroundColor: CARD_FACE_BLACK },
    // ① The name band — horizontal blackletter, fixed height for one line, no rule under it.
    plateBand: {
        flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, gap: 5,
        backgroundColor: CARD_FACE_BLACK,
    },
    // The rarity spacer: draws nothing, says the rarity to a screen reader.
    // Its width is summed into NAME_BAND_LEFT_CHROME off the shipped sheet by
    // `CombatBoard.handfan.test.tsx`.
    plateRaritySpacer: { width: 5, alignSelf: 'stretch' },
    // The free corner pill — straddles the face's top-left corner. Positioned
    // on `faceOuter` (which does not clip), never inside `faceCard` (which does).
    freePill: {
        position: 'absolute', top: -15, left: -6, zIndex: 5,
        height: 26, minWidth: 26, borderRadius: 13, borderWidth: 1.5,
        backgroundColor: HUE.medallionBg,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3,
    },
    freePillLarge: { top: -MARK_OVERHANG_LARGE, left: -8, height: 34, minWidth: 34, borderRadius: 17, gap: 4 },
    freePillValued: { paddingHorizontal: 6 },
    freePillValuedLarge: { paddingHorizontal: 9 },
    freePillGlyph: { textAlign: 'center' },
    freePillTurns: { flexDirection: 'row', alignItems: 'center', gap: 1 },
    freePillValue: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 11, lineHeight: 13, fontWeight: '700', color: HUE.white },
    freePillValueLarge: { fontSize: 15, lineHeight: 18 },
    // The named rarity tag — `large` faces only. Sits at the band's tail, after the
    // name's `flex: 1`, so it can never squeeze the name on a small face
    // (it is not rendered there at all).
    plateRarityLabel: {
        fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 12, 
        marginLeft: 6, flexShrink: 0,
    },
    // The name draws on ONE line on every face and steps its font down to fit (`plateNameSize`
    // overrides `fontSize` inline); its explicit lineHeight makes the band's height a known quantity.
    plateName: { flex: 1, fontFamily: TYPE_ROLES.cardName.fontFamily, fontSize: TYPE_ROLES.cardName.fontSize, lineHeight: PLATE_NAME.normal.lineHeight, letterSpacing: 0, color: AXM.parchment, paddingVertical: PLATE_NAME_PAD_V },
    plateNameLarge: { ...PLATE_NAME.large },
    // Narrow faces (< NARROW_FACE_W: the Spoils tiles): 11.5 pt nominal in a 71 pt column; a long
    // name steps down to hold one line (`card-name-fit.ts`).
    plateNameNarrow: { ...PLATE_NAME.narrow },
    plateBandNarrow: { paddingHorizontal: 3, gap: 0 },
    plateRaritySpacerNarrow: { width: 0 },
    // ② The art plate — seamless: no mat, no frame.
    plateArtWrap: { flex: 1 },
    // Isolated, so the foil blends with the painting and nothing behind the card.
    plateArtFrame: { flex: 1, overflow: 'hidden', isolation: 'isolate' },
    plateInertWash: { ...StyleSheet.absoluteFillObject, backgroundColor: AXM.backdrop },
    // The Bone look: the bone ground, its ink, and the dark window's margin.
    boneGround: { backgroundColor: HUE.curseBone },
    boneText: { color: HUE.curseInk },
    boneWindow: { paddingHorizontal: 5, backgroundColor: HUE.curseBone },
    // ③ The PAID line — die cube then one line of text, solid ground, no rule.
    plateLedger: {
        flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, gap: 5,
        backgroundColor: CARD_FACE_BLACK,
    },
    paidColumn: { flex: 1, justifyContent: 'center' },
    // The small face's ledger: the whole PAID line over up to three rows, at
    // `paidLineFit`'s size, led by the stance die and a colon (`<die>: <line>`)
    // level with its first row; the text wraps in the column beside the die.
    plateLedgerSmall: { paddingHorizontal: 5, alignItems: 'stretch' },
    // The die and its colon lead the line, level with its first row.
    paidLead: { flexDirection: 'row', alignItems: 'center', flexShrink: 0 },
    paidLeadSmall: { alignSelf: 'flex-start' },
    paidLeadColon: { fontFamily: TYPE_ROLES.cardRules.fontFamily, marginLeft: 1, color: AXM.parchment },
    paidLineSmall: { flex: 1, alignSelf: 'stretch' },
    // The large face's ledger: the die and colon level with the line's first row, the group centred in the ledger.
    plateLedgerLarge: { paddingVertical: 6 },
    paidGroupLarge: { flex: 1, flexDirection: 'row', alignItems: 'flex-start', gap: 5 },
    paidLineLarge: { alignSelf: 'stretch' },
    paidLineTokens: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', flexShrink: 1, overflow: 'hidden' },
    paidToken: { flexDirection: 'row', alignItems: 'center' },
    paidRunCaps: { fontFamily: TYPE_ROLES.chip.fontFamily, letterSpacing: PAID_CAPS_SPACING },
    paidRunSerif: { fontFamily: TYPE_ROLES.cardRules.fontFamily },
    // The boxed amount: a filled plate, so it reads by shape and not by ink alone.
    // It adds no width, so the line wraps exactly as it does unboxed.
    paidPill: { backgroundColor: HUE.paidPill, color: HUE.markIvory, borderRadius: 3 },
    // A cost that cannot be paid, in the tag's red with a line through it.
    paidStruck: { color: AXM.blood, textDecorationLine: 'line-through', textDecorationColor: AXM.blood },
    paidStruckBar: { position: 'absolute', left: -1, right: -1, top: '50%', height: 1.5, marginTop: -0.75, backgroundColor: AXM.blood },
    // The GLOBAL plate sits in the FREE pill's place and shape, text only.
    globalPlate: { paddingHorizontal: 7 },
    globalPlateLarge: { paddingHorizontal: 11 },
    globalPlateText: { fontFamily: TYPE_ROLES.chip.fontFamily, fontSize: 14, lineHeight: 16},
    globalPlateTextLarge: { fontSize: 20, lineHeight: 23, letterSpacing: 1.4 },
}));

/** In-file alias read by every `const styles = useStyles()` call site. */
const useStyles = useCombatBoardStyles;
