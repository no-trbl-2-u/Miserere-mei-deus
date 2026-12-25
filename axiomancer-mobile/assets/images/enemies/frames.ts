/**
 * Enemy FRAME SETS — the animated sibling of `ENEMY_ART_BY_KEY`.
 *
 * A frame set is an ordered list of per-cell images plus a manifest that says
 * how to read them: the grid the cells came from, the anchor kind, the named
 * clips (idle / struck / attacking), and whether the cells have already been
 * graded. The registry is keyed on the same `portraitAsset` key the static
 * registry uses, so one enemy either has frames or does not.
 *
 * `ENEMY_FRAME_SETS` SHIPPED EMPTY, and that was deliberate (phase AN1a, A2):
 * the engine and the art install are separate phases so that the engine's
 * review is not hostage to an art review. Phase AN1e installed the first set,
 * the float-eye's; phase AN4b the second, the Act 1 boss's; phase AN3b the
 * third, the Act 1 elite's and the first that stands. Phase AN5a installed
 * the fourth, the Gallows Crow's, the first cut from an image-model sheet
 * (cleaned by the art department's `clean-ai-sheet.py` before the split);
 * AN5b installed the Net-Mender, Crane-Hook, Brine-Widow, Lamprey-Knot and Curfew-Ringer (three of them cut at 168px, the ceiling's answer); AN5c the Wreck-Picker (176px) and the Tithe-Collector (168px, its 2043x770 master resampled first); AN5d the four elites, the Lamplighter, the Wrecker and the Toll-Keeper at 176px and the Cave-Choir at 152px (the busiest sheet yet: over the ceiling at 176, 168 and 160); AN5e the last two, the Smokehouse Gutter and the Tide-Gate, both at 176px (the worst
 * drifters, held still by the same tool). Every enemy with a portrait now has
 * a set, including the six Breakwater portraits. The static path is still real (a key absent
 * from here renders exactly its single image), but it is no longer a quiet
 * default: a portrait without a set fails `portraitsWithoutAValidSet` unless
 * `FRAME_SET_EXEMPTIONS` names it with a reason.
 *
 * WHAT A SET IS MADE OF
 * ---------------------
 * Per-cell WebP, one file per frame, emitted into this directory under
 * `anim/<key>/`. NOT the sheet file: the masters live in `art-department/`, and
 * nothing in the repository may resolve a path into that tree. The split
 * runs there and writes here.
 *
 * ANCHOR KIND (A6) — there is no single universal anchor.
 *   · `foot-line` — a creature that STANDS. The default. Measured on the
 *     reference sheet: the foot line held to 23px of a 443px cell (5.2%) while
 *     the bounding-box centre wandered 49.5px (11.2%) as the weapon swung.
 *     Anchoring on the bbox would make that creature bob; the feet do not.
 *   · `centre` — a creature that FLOATS, where no foot line exists and the
 *     hover IS the idle clip. An anchor tracking the body would cancel the very
 *     motion the clip is for.
 * A manifest naming neither fails validation, exactly as a cell-count mismatch
 * does. A single universal rule would have shipped an engine that breaks on the
 * first enemy it was pointed at.
 *
 * GRADE ONCE (A6b). The ingest `RECIPE` (`scripts/ingest-art.mjs`) carries
 * `grayscale: true` alongside the size and quality terms. Run on a colour enemy
 * it flattens the read of the frame. A set DERIVED from an already-ingested
 * painting therefore arrives with its source's grade baked in and ingests with
 * `--no-grade`; only newly generated cells take the full recipe. `graded` on
 * the manifest records which happened, so nobody has to guess later.
 *
 * BUNDLE COST (A11, measured on the cells that actually shipped). The
 * float-eye's 8x3 sheet split and ingested at the recipe's q44: 24 cells,
 * 156452 B (152.8 KB) in total, mean 6519 B, max 9352 B (`float-eye-20.webp`,
 * the attack flare), min 3786 B — against 23624 B for the static
 * `float-eye.webp`. 6.6x, +132.8 KB, for one enemy. (The brief's estimate was
 * 149.5 KB / mean 6378 / max 9020, measured with a different encoder build;
 * the numbers here are the files in the tree, which is what a ceiling has to
 * be set against.) The death-beholder (AN4b) is a far busier painting and
 * held the same ceiling by cutting at 176px rather than 256: 24 cells,
 * 197658 B, max 11068 B, against 56286 B static. The green jelly (AN3b) is
 * back at 256px: 24 cells, 179610 B, max 7920 B, against 12572 B static.
 * The gallows crow (AN5a) overshot at 256px (max 16760 B: an image-model
 * drawing is busier than a rig's pose) and was cut at 176px like the
 * beholder: 24 cells, 177768 B, max 9548 B, against 45124 B static.
 * THE WHOLE ROSTER: 32 sets, 768 cells,
 * 5532590 B (5402.9 KB) in total, against 1468144 B for the static
 * portraits. The heaviest cell is 11822 B (`root-wife-19.webp`).
 * Each set's own numbers are in its `anim/<key>/provenance.json`, and
 * `scripts/frame-cells.test.mjs` checks the roster total here against disk.
 * `FRAME_CELL_MAX_BYTES` below is that ceiling, and
 * `scripts/frame-cells.test.mjs` is what enforces it against the bytes on
 * disk — a constant nothing weighs is a wish.
 */

import type { ImageSourcePropType } from 'react-native';

import { DEATH_BEHOLDER_CELLS } from './anim/death-beholder';
import { FLOAT_EYE_CELLS } from './anim/float-eye';
import { GALLOWS_CROW_CELLS } from './anim/gallows-crow';
import { NET_MENDER_CELLS } from './anim/net-mender';
import { CRANE_HOOK_CELLS } from './anim/crane-hook';
import { BRINE_WIDOW_CELLS } from './anim/brine-widow';
import { LAMPREY_KNOT_CELLS } from './anim/lamprey-knot';
import { CURFEW_RINGER_CELLS } from './anim/curfew-ringer';
import { WRECK_PICKER_CELLS } from './anim/wreck-picker';
import { TITHE_COLLECTOR_CELLS } from './anim/tithe-collector';
import { CAVE_CHOIR_CELLS } from './anim/cave-choir';
import { LAMPLIGHTER_CELLS } from './anim/lamplighter';
import { WRECKER_CELLS } from './anim/wrecker';
import { TOLL_KEEPER_CELLS } from './anim/toll-keeper';
import { SMOKEHOUSE_GUTTER_CELLS } from './anim/smokehouse-gutter';
import { TIDE_GATE_CELLS } from './anim/tide-gate';
import { GREEN_JELLY_CELLS } from './anim/green-jelly';
import { BILGE_STALKER_CELLS } from './anim/bilge-stalker';
import { CORALBACK_CELLS } from './anim/coralback';
import { QUAY_CRAB_CELLS } from './anim/quay-crab';
import { SAINT_BENEATH_CELLS } from './anim/saint-beneath';
import { SALTWICK_SWARM_CELLS } from './anim/saltwick-swarm';
import { WRECKMASTER_CELLS } from './anim/wreckmaster';
import { NIGHT_SELLER_CELLS } from './anim/night-seller';
import { ROOT_WIFE_CELLS } from './anim/root-wife';
import { COLLIER_CELLS } from './anim/collier';
import { RIMED_CLIMBER_CELLS } from './anim/rimed-climber';
import { LIGHTLESS_BROTHER_CELLS } from './anim/lightless-brother';
import { BEACONWARD_CELLS } from './anim/beaconward';
import { TALLYMAN_CELLS } from './anim/tallyman';
import { LAMPWRIGHT_CELLS } from './anim/lampwright';
import { CREDITOR_CELLS } from './anim/creditor';

/** How a cell is registered against the frame beneath it. */
export type FrameAnchorKind = 'foot-line' | 'centre';

export interface FrameAnchor {
    kind: FrameAnchorKind;
    /** Anchor point in cell pixels, where the splitter recorded one. */
    x?: number;
    y?: number;
    /** Why this kind, for the next reader. */
    why?: string;
}

/** One named run of cells within the sheet — `idle`, `struck`, `attacking`. */
export interface FrameClip {
    /** Row of the source grid this clip occupies. */
    row: number;
    /** How many cells of that row belong to the clip. */
    frames: number;
    /** Intended playback rate. */
    fps: number;
    /** A looping clip repeats forever; a one-shot stops on its last frame. */
    loop: boolean;
    /** Index WITHIN THE CLIP of the frame to hold when nothing is playing. */
    rest: number;
}

export interface FrameSetManifest {
    /** Edge of one square cell, in source pixels. */
    frame: number;
    columns: number;
    rows: number;
    anchor: FrameAnchor;
    clips: Readonly<Record<string, FrameClip>>;
    /** A6b: true when these cells have already been through the ingest grade. */
    graded: boolean;
    /** Where the cells came from, for provenance. */
    source?: string;
    generator?: string;
}

export interface EnemyFrameSet {
    manifest: FrameSetManifest;
    /** Row-major, left to right, top to bottom — `columns * rows` of them. */
    frames: readonly ImageSourcePropType[];
}

/**
 * A6b/A11 ceiling: no single shipped cell may exceed this. The measured max on
 * the reference set was 9020 B; the headroom is deliberate but finite.
 */
export const FRAME_CELL_MAX_BYTES = 12000;

/** The clip every set must name, and the one a resting enemy holds. */
export const RESTING_CLIP = 'idle';

/**
 * THE THREE STATES (phase AN1c). A set names all three or it is not a set:
 * `idle` is the resting loop, `struck` plays when the enemy takes damage, and
 * `attacking` plays on the enemy's own beat. Naming only two was the AN1a/AN1b
 * shape, when nothing selected a third; now that the engine selects between
 * them, a set missing one has a state it cannot show, and an enemy that cannot
 * show being hit is worse than an enemy that never animates at all.
 *
 * The vocabulary is not ours to choose: the float-eye master's sidecar already
 * names its rows `idle` / `struck` / `attacking`, and AN1e installs it.
 */
export const REQUIRED_CLIPS = [RESTING_CLIP, 'struck', 'attacking'] as const;

/**
 * Which of the three loop, as a contract rather than a convention: the resting
 * clip repeats forever, and the two reactions are one-shots that hand the enemy
 * back to rest. A `struck` clip declaring `loop: true` would leave an enemy
 * flinching for the remainder of the fight, and it would do it silently.
 */
export const CLIP_LOOPS: Readonly<Record<string, boolean>> = {
    [RESTING_CLIP]: true,
    struck: false,
    attacking: false,
};

/**
 * THE FLOAT-EYE (phase AN1e) — the first installed set, and the one that makes
 * the four phases before it visible.
 *
 * The numbers are not chosen here. They are transcribed from
 * `float-eye.sheet.json`, the sidecar the rig wrote beside the master it drew,
 * so the manifest the app plays and the manifest the sheet was cut to are the
 * same table. `anchor.kind` is `centre` rather than the standing default
 * because the eye floats: it has no foot line, and its hover IS the idle clip,
 * so an anchor tracking the body would cancel the motion the clip exists for.
 *
 * `graded: true` says the pixels carry the ingest grade — applied ONCE, to the
 * painting these cells descend from, back in 2026-07. The split ingested with
 * `--no-grade` for exactly that reason; see this directory's
 * `anim/float-eye/provenance.json`.
 */
const FLOAT_EYE_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 256,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'centre',
            x: 128,
            y: 128,
            why: 'floating enemy; no foot line exists, and the hover is the idle clip',
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 12, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 14, loop: false, rest: 0 },
        },
        graded: true,
        // This points at the provenance record rather than naming the masters
        // tree, and `generator` is left unset for the same reason: app code
        // may not name that tree even in a string literal, because a string
        // literal is how a path gets resolved, and the sealed-tree guard in
        // the root suite fails the build for it. The full lineage lives in
        // `anim/float-eye/provenance.json` — the master, the rig that drew
        // it, the splitter that cut it, the ungraded ingest, the cost.
        source: 'see anim/float-eye/provenance.json',
    },
    frames: FLOAT_EYE_CELLS,
};

/**
 * THE DEATH BEHOLDER (phase AN4b) — the Act 1 boss.
 *
 * Transcribed from `death-beholder.sheet.json`, as the float-eye's is from its
 * own sidecar. `centre`, because it floats like the float-eye does. 176px
 * cells, because at 256 this painting's cells overshoot the per-cell ceiling.
 *
 * Its `attacking` row is a SCALE change, not a deformation: it draws in and
 * darkens to 0.80, then swells to 1.14 on the very next frame. The rig's own
 * suite pins that jump against the master's pixels, so it cannot be eased.
 *
 * `graded: false`, unlike the float-eye: the portrait these cells come from
 * was ingested ungraded in AN4a (it is a colour boss), so neither the
 * painting nor its frames carry the grade, and the two match on screen.
 */
const DEATH_BEHOLDER_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 176,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'centre',
            x: 88,
            y: 88,
            why: 'floating enemy; no foot line exists, and the hover is the idle clip',
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 10, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 0 },
        },
        graded: false,
        source: 'see anim/death-beholder/provenance.json',
    },
    frames: DEATH_BEHOLDER_CELLS,
};

/**
 * THE GREEN JELLY (phase AN3b) — the Act 1 elite, and the first set on a
 * `foot-line` anchor.
 *
 * Transcribed from `green-jelly.sheet.json`. Unlike the two floaters, a jelly
 * SITS on a surface, and its squash and stretch happen about its base: the rig
 * poses every frame about a pivot on the foot line, so a squash spreads it
 * along the floor and a stretch grows it upward. The anchor is that pivot in
 * cell pixels. Anchored on the centre it would lift off the floor whenever it
 * squashed.
 *
 * `graded: false`, as the beholder's: the portrait was ingested ungraded in
 * AN3a (a colour elite), so the frames match it on screen.
 */
const GREEN_JELLY_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 256,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 132,
            y: 219.2,
            why: 'rests on a surface; squash and stretch are about its base',
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 10, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 0 },
        },
        graded: false,
        source: 'see anim/green-jelly/provenance.json',
    },
    frames: GREEN_JELLY_CELLS,
};

/**
 * THE GALLOWS CROW (phase AN5a) — Chapter 1's first normal, and the first set
 * cut from an image-model sheet rather than posed by a rig.
 *
 * Transcribed from `gallows-crow.sheet.json`, the sidecar the cleanup tool
 * wrote. Every number in it was MEASURED by that tool, not chosen: the anchor
 * kind came from the idle row (its foot line moves 6px, 2.3% of the cell, so
 * the crow stands on its perch), the point is the median foot line and body
 * centre after one sheet-wide fit. 176px cells, because at 256 the busiest
 * cells overshoot the per-cell ceiling. The clip table is the jelly's and the
 * beholder's (the AN5 brief: not re-tuned per enemy).
 *
 * `graded: false`: the stand-in portrait it was drawn from was ingested in
 * colour, and the sheet carries the portrait's own saturation.
 *
 * A7: the set is bound to the portrait it was drawn from. Its provenance
 * records that portrait's SHA-256, and the root suite fails when the
 * portrait changes, so a swapped stand-in retires this set rather than
 * animating a drawing of the old one.
 */
const GALLOWS_CROW_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 176,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 77.1,
            y: 167.8,
            why: 'stands on its perch: the idle foot line moves 6px (2.3% of the cell, within 6%), measured by the cleanup tool',
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 10, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 0 },
        },
        graded: false,
        source: 'see anim/gallows-crow/provenance.json',
    },
    frames: GALLOWS_CROW_CELLS,
};

/**
 * NET-MENDER (phase AN5b) - cut from an image-model sheet, cleaned by
 * `clean-ai-sheet.py` first. Transcribed from `net-mender.sheet.json`: every
 * number was MEASURED by the tool (anchor kind from the idle row, the point
 * after one sheet-wide fit, cells cut at 168px so none passes the
 * per-cell ceiling). The clip table is the jelly's (the AN5 brief). Bound to
 * its stand-in portrait by hash (A7) in `anim/net-mender/provenance.json`.
 */
const NET_MENDER_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 168,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 96.8,
            y: 154.9,
            why: 'stands: the idle foot line moves 1px (0.4% of the 256px cell, within 6%), measured by the cleanup tool',
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 10, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 0 },
        },
        graded: false,
        source: 'see anim/net-mender/provenance.json',
    },
    frames: NET_MENDER_CELLS,
};

/**
 * CRANE-HOOK (phase AN5b) - cut from an image-model sheet, cleaned by
 * `clean-ai-sheet.py` first. Transcribed from `crane-hook.sheet.json`: every
 * number was MEASURED by the tool (anchor kind from the idle row, the point
 * after one sheet-wide fit, cells cut at 176px so none passes the
 * per-cell ceiling). The clip table is the jelly's (the AN5 brief). Bound to
 * its stand-in portrait by hash (A7) in `anim/crane-hook/provenance.json`.
 */
const CRANE_HOOK_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 176,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 82,
            y: 167.8,
            why: 'stands: the idle foot line moves 0px (0.0% of the 256px cell, within 6%), measured by the cleanup tool',
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 10, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 0 },
        },
        graded: false,
        source: 'see anim/crane-hook/provenance.json',
    },
    frames: CRANE_HOOK_CELLS,
};

/**
 * BRINE-WIDOW (phase AN5b) - cut from an image-model sheet, cleaned by
 * `clean-ai-sheet.py` first. Transcribed from `brine-widow.sheet.json`: every
 * number was MEASURED by the tool (anchor kind from the idle row, the point
 * after one sheet-wide fit, cells cut at 168px so none passes the
 * per-cell ceiling). The clip table is the jelly's (the AN5 brief). Bound to
 * its stand-in portrait by hash (A7) in `anim/brine-widow/provenance.json`.
 */
const BRINE_WIDOW_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 168,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 83.5,
            y: 156.2,
            why: 'stands: the idle foot line moves 1px (0.4% of the 256px cell, within 6%), measured by the cleanup tool',
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 10, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 0 },
        },
        graded: false,
        source: 'see anim/brine-widow/provenance.json',
    },
    frames: BRINE_WIDOW_CELLS,
};

/**
 * LAMPREY-KNOT (phase AN5b) - cut from an image-model sheet, cleaned by
 * `clean-ai-sheet.py` first. Transcribed from `lamprey-knot.sheet.json`: every
 * number was MEASURED by the tool (anchor kind from the idle row, the point
 * after one sheet-wide fit, cells cut at 168px so none passes the
 * per-cell ceiling). The clip table is the jelly's (the AN5 brief). Bound to
 * its stand-in portrait by hash (A7) in `anim/lamprey-knot/provenance.json`.
 */
const LAMPREY_KNOT_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 168,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 95.6,
            y: 155.5,
            why: 'stands: the idle foot line moves 4px (1.6% of the 256px cell, within 6%), measured by the cleanup tool',
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 10, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 0 },
        },
        graded: false,
        source: 'see anim/lamprey-knot/provenance.json',
    },
    frames: LAMPREY_KNOT_CELLS,
};

/**
 * CURFEW-RINGER (phase AN5b) - cut from an image-model sheet, cleaned by
 * `clean-ai-sheet.py` first. Transcribed from `curfew-ringer.sheet.json`: every
 * number was MEASURED by the tool (anchor kind from the idle row, the point
 * after one sheet-wide fit, cells cut at 176px so none passes the
 * per-cell ceiling). The clip table is the jelly's (the AN5 brief). Bound to
 * its stand-in portrait by hash (A7) in `anim/curfew-ringer/provenance.json`.
 */
const CURFEW_RINGER_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 176,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 76.3,
            y: 172.6,
            why: 'stands: the idle foot line moves 4px (1.6% of the 256px cell, within 6%), measured by the cleanup tool',
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 10, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 0 },
        },
        graded: false,
        source: 'see anim/curfew-ringer/provenance.json',
    },
    frames: CURFEW_RINGER_CELLS,
};

/**
 * WRECK-PICKER (phase AN5c) - cut from an image-model sheet, cleaned by
 * `clean-ai-sheet.py` first. Transcribed from `wreck-picker.sheet.json`: every
 * number was MEASURED by the tool (anchor kind from the idle row, the point
 * after one sheet-wide fit, cells cut at 176px so none passes the
 * per-cell ceiling). The clip table is the jelly's (the AN5 brief). Bound to
 * its stand-in portrait by hash (A7) in `anim/wreck-picker/provenance.json`.
 */
const WRECK_PICKER_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 176,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 98.4,
            y: 171.9,
            why: 'stands: the idle foot line moves 1px (0.4% of the 256px cell, within 6%), measured by the cleanup tool',
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 10, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 0 },
        },
        graded: false,
        source: 'see anim/wreck-picker/provenance.json',
    },
    frames: WRECK_PICKER_CELLS,
};

/**
 * TITHE-COLLECTOR (phase AN5c) - cut from an image-model sheet, cleaned by
 * `clean-ai-sheet.py` first. Transcribed from `tithe-collector.sheet.json`: every
 * number was MEASURED by the tool (anchor kind from the idle row, the point
 * after one sheet-wide fit, cells cut at 168px so none passes the
 * per-cell ceiling). The clip table is the jelly's (the AN5 brief). Bound to
 * its stand-in portrait by hash (A7) in `anim/tithe-collector/provenance.json`.
 */
const TITHE_COLLECTOR_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 168,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 82.6,
            y: 154.9,
            why: 'stands: the idle foot line moves 0px (0.0% of the 256px cell, within 6%), measured by the cleanup tool',
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 10, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 0 },
        },
        graded: false,
        source: 'see anim/tithe-collector/provenance.json',
    },
    frames: TITHE_COLLECTOR_CELLS,
};

/**
 * CAVE-CHOIR (phase AN5d) - cut from an image-model sheet, cleaned by
 * `clean-ai-sheet.py` first. Transcribed from `cave-choir.sheet.json`: every
 * number was MEASURED by the tool (anchor kind from the idle row, the point
 * after one sheet-wide fit, cells cut at 152px so none passes the per-cell ceiling (at 176, 168 and 160px a cell of the attack's ribbon still did)). The clip table is the jelly's (the AN5 brief). Bound to
 * its stand-in portrait by hash (A7) in `anim/cave-choir/provenance.json`.
 */
const CAVE_CHOIR_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 152,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 65.5,
            y: 145.5,
            why: 'stands: the idle foot line moves 0px (0.0% of the 256px cell, within 6%), measured by the cleanup tool',
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 10, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 0 },
        },
        graded: false,
        source: 'see anim/cave-choir/provenance.json',
    },
    frames: CAVE_CHOIR_CELLS,
};

/**
 * LAMPLIGHTER (phase AN5d) - cut from an image-model sheet, cleaned by
 * `clean-ai-sheet.py` first. Transcribed from `lamplighter.sheet.json`: every
 * number was MEASURED by the tool (anchor kind from the idle row, the point
 * after one sheet-wide fit, cells cut at 176px so none passes the per-cell ceiling). The clip table is the jelly's (the AN5 brief). Bound to
 * its stand-in portrait by hash (A7) in `anim/lamplighter/provenance.json`.
 */
const LAMPLIGHTER_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 176,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 110.2,
            y: 169.1,
            why: 'stands: the idle foot line moves 5px (2.0% of the 256px cell, within 6%), measured by the cleanup tool',
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 10, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 0 },
        },
        graded: false,
        source: 'see anim/lamplighter/provenance.json',
    },
    frames: LAMPLIGHTER_CELLS,
};

/**
 * WRECKER (phase AN5d) - cut from an image-model sheet, cleaned by
 * `clean-ai-sheet.py` first. Transcribed from `wrecker.sheet.json`: every
 * number was MEASURED by the tool (anchor kind from the idle row, the point
 * after one sheet-wide fit, cells cut at 176px so none passes the per-cell ceiling). The clip table is the jelly's (the AN5 brief). Bound to
 * its stand-in portrait by hash (A7) in `anim/wrecker/provenance.json`.
 */
const WRECKER_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 176,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 75.1,
            y: 169.8,
            why: 'stands: the idle foot line moves 0px (0.0% of the 256px cell, within 6%), measured by the cleanup tool',
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 10, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 0 },
        },
        graded: false,
        source: 'see anim/wrecker/provenance.json',
    },
    frames: WRECKER_CELLS,
};

/**
 * TOLL-KEEPER (phase AN5d) - cut from an image-model sheet, cleaned by
 * `clean-ai-sheet.py` first. Transcribed from `toll-keeper.sheet.json`: every
 * number was MEASURED by the tool (anchor kind from the idle row, the point
 * after one sheet-wide fit, cells cut at 176px so none passes the per-cell ceiling; its shield bash welds two lunge poses into one core, separated at the neck so each keeps its whole shield). The clip table is the jelly's (the AN5 brief). Bound to
 * its stand-in portrait by hash (A7) in `anim/toll-keeper/provenance.json`.
 */
const TOLL_KEEPER_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 176,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 71.5,
            y: 171.2,
            why: 'stands: the idle foot line moves 1px (0.4% of the 256px cell, within 6%), measured by the cleanup tool',
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 10, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 0 },
        },
        graded: false,
        source: 'see anim/toll-keeper/provenance.json',
    },
    frames: TOLL_KEEPER_CELLS,
};

/**
 * SMOKEHOUSE GUTTER (phase AN5e) - cut from an image-model sheet, cleaned by
 * `clean-ai-sheet.py` first. Transcribed from `smokehouse-gutter.sheet.json`:
 * every number was MEASURED by the tool (anchor kind from the idle row, the
 * point after one sheet-wide fit, cells cut at 176px so none passes the
 * per-cell ceiling). The worst drifter of the fourteen: its idle slid 42px
 * left across the row before cleanup; the tool's per-cell registration holds
 * it to 0.72px. The clip table is the jelly's (the AN5 brief). Bound to its
 * stand-in portrait by hash (A7) in `anim/smokehouse-gutter/provenance.json`.
 */
const SMOKEHOUSE_GUTTER_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 176,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 90.4,
            y: 173.2,
            why: 'stands: the idle foot line moves 0px (0.0% of the 256px cell, within 6%), measured by the cleanup tool',
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 10, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 0 },
        },
        graded: false,
        source: 'see anim/smokehouse-gutter/provenance.json',
    },
    frames: SMOKEHOUSE_GUTTER_CELLS,
};

/**
 * TIDE-GATE (phase AN5e) - cut from an image-model sheet, cleaned by
 * `clean-ai-sheet.py` first. Transcribed from `tide-gate.sheet.json`: every
 * number was MEASURED by the tool (anchor kind from the idle row, the point
 * after one sheet-wide fit, cells cut at 176px so none passes the per-cell
 * ceiling). Its idle slid 27px before cleanup; registered, it holds to
 * 0.77px. The clip table is the jelly's (the AN5 brief). Bound to its
 * stand-in portrait by hash (A7) in `anim/tide-gate/provenance.json`.
 */
const TIDE_GATE_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 176,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 86.5,
            y: 160.9,
            why: 'stands: the idle foot line moves 0px (0.0% of the 256px cell, within 6%), measured by the cleanup tool',
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 10, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 0 },
        },
        graded: false,
        source: 'see anim/tide-gate/provenance.json',
    },
    frames: TIDE_GATE_CELLS,
};

const BILGE_STALKER_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 160,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 80,
            y: 136.2,
            why: 'Grounded silhouette aligned to the foot line.',
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 12, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 7 },
        },
        graded: false,
        source: 'see anim/bilge-stalker/provenance.json',
    },
    frames: BILGE_STALKER_CELLS,
};

const CORALBACK_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 256,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 128,
            y: 218,
            why: 'Grounded silhouette aligned to the foot line.',
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 12, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 7 },
        },
        graded: false,
        source: 'see anim/coralback/provenance.json',
    },
    frames: CORALBACK_CELLS,
};

const QUAY_CRAB_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 256,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 128,
            y: 218,
            why: 'Grounded silhouette aligned to the foot line.',
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 12, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 7 },
        },
        graded: false,
        source: 'see anim/quay-crab/provenance.json',
    },
    frames: QUAY_CRAB_CELLS,
};

const SAINT_BENEATH_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 256,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'centre',
            x: 128,
            y: 128,
            why: 'Floating body centred with a small vertical bob.',
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 12, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 7 },
        },
        graded: false,
        source: 'see anim/saint-beneath/provenance.json',
    },
    frames: SAINT_BENEATH_CELLS,
};

const SALTWICK_SWARM_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 160,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'centre',
            x: 80,
            y: 80,
            why: 'Floating body centred with a small vertical bob.',
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 12, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 7 },
        },
        graded: false,
        source: 'see anim/saltwick-swarm/provenance.json',
    },
    frames: SALTWICK_SWARM_CELLS,
};

const WRECKMASTER_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 256,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 128,
            y: 218,
            why: 'Grounded silhouette aligned to the foot line.',
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 12, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 7 },
        },
        graded: false,
        source: 'see anim/wreckmaster/provenance.json',
    },
    frames: WRECKMASTER_CELLS,
};

const NIGHT_SELLER_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 176,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 91.7,
            y: 164.3,
            why: "stands: the idle foot line moves 0px (0.0% of the 256px cell, within 6%); anchored at the median foot line y 239.0 and the body's median centre x 139.4; after the fit (scale 0.988, shift -6,0) and the cut at 176px it sits at (91.7, 164.3)",
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 10, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 7 },
        },
        graded: false,
        source: 'see anim/night-seller/provenance.json',
    },
    frames: NIGHT_SELLER_CELLS,
};

const ROOT_WIFE_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 160,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 85.6,
            y: 145.3,
            why: "stands: the idle foot line moves 2px (0.8% of the 256px cell, within 6%); anchored at the median foot line y 232.5 and the body's median centre x 136.9; after the fit (scale 1.0, shift 0,0) and the cut at 160px it sits at (85.6, 145.3)",
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 10, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 7 },
        },
        graded: false,
        source: 'see anim/root-wife/provenance.json',
    },
    frames: ROOT_WIFE_CELLS,
};

const COLLIER_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 176,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 92.8,
            y: 164.3,
            why: "stands: the idle foot line moves 0px (0.0% of the 256px cell, within 6%); anchored at the median foot line y 239.0 and the body's median centre x 135.0; after the fit (scale 1.0, shift 0,0) and the cut at 176px it sits at (92.8, 164.3)",
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 10, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 7 },
        },
        graded: false,
        source: 'see anim/collier/provenance.json',
    },
    frames: COLLIER_CELLS,
};

const RIMED_CLIMBER_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 176,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 98.4,
            y: 162.2,
            why: "stands: the idle foot line moves 2px (0.8% of the 256px cell, within 6%); anchored at the median foot line y 236.0 and the body's median centre x 143.2; after the fit (scale 1.0, shift 0,0) and the cut at 176px it sits at (98.4, 162.2)",
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 10, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 7 },
        },
        graded: false,
        source: 'see anim/rimed-climber/provenance.json',
    },
    frames: RIMED_CLIMBER_CELLS,
};

const LIGHTLESS_BROTHER_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 176,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 102.2,
            y: 162.2,
            why: "stands: the idle foot line moves 1px (0.4% of the 256px cell, within 6%); anchored at the median foot line y 236.0 and the body's median centre x 148.7; after the fit (scale 1.0, shift 0,0) and the cut at 176px it sits at (102.2, 162.2)",
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 10, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 7 },
        },
        graded: false,
        source: 'see anim/lightless-brother/provenance.json',
    },
    frames: LIGHTLESS_BROTHER_CELLS,
};

const BEACONWARD_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 176,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 92.8,
            y: 158.8,
            why: "stands: the idle foot line moves 0px (0.0% of the 256px cell, within 6%); anchored at the median foot line y 231.0 and the body's median centre x 135.0; after the fit (scale 1.0, shift 0,0) and the cut at 176px it sits at (92.8, 158.8)",
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 10, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 7 },
        },
        graded: false,
        source: 'see anim/beaconward/provenance.json',
    },
    frames: BEACONWARD_CELLS,
};

const TALLYMAN_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 176,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 99.5,
            y: 166.4,
            why: "stands: the idle foot line moves 1px (0.4% of the 256px cell, within 6%); anchored at the median foot line y 242.0 and the body's median centre x 144.7; after the fit (scale 1.0, shift 0,0) and the cut at 176px it sits at (99.5, 166.4)",
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 10, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 7 },
        },
        graded: false,
        source: 'see anim/tallyman/provenance.json',
    },
    frames: TALLYMAN_CELLS,
};

const LAMPWRIGHT_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 176,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 98.6,
            y: 162.9,
            why: "stands: the idle foot line moves 0px (0.0% of the 256px cell, within 6%); anchored at the median foot line y 237.0 and the body's median centre x 143.4; after the fit (scale 1.0, shift 0,0) and the cut at 176px it sits at (98.6, 162.9)",
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 10, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 7 },
        },
        graded: false,
        source: 'see anim/lampwright/provenance.json',
    },
    frames: LAMPWRIGHT_CELLS,
};

const CREDITOR_FRAME_SET: EnemyFrameSet = {
    manifest: {
        frame: 176,
        columns: 8,
        rows: 3,
        anchor: {
            kind: 'foot-line',
            x: 106.1,
            y: 160.2,
            why: "stands: the idle foot line moves 1px (0.4% of the 256px cell, within 6%); anchored at the median foot line y 233.0 and the body's median centre x 153.3; after the fit (scale 0.966, shift 1,0) and the cut at 176px it sits at (106.1, 160.2)",
        },
        clips: {
            idle: { row: 0, frames: 8, fps: 10, loop: true, rest: 0 },
            struck: { row: 1, frames: 8, fps: 16, loop: false, rest: 7 },
            attacking: { row: 2, frames: 8, fps: 12, loop: false, rest: 7 },
        },
        graded: false,
        source: 'see anim/creditor/provenance.json',
    },
    frames: CREDITOR_CELLS,
};

/**
 * THE REGISTRY. An enemy absent from here resolves through
 * `getEncounterEnemyArt` exactly as it always has. AN1a shipped this empty on
 * purpose so the engine's review was not hostage to an art review; AN1e put
 * the float-eye in it, and that is the row where the chain stops being
 * invisible. AN4b added the boss, AN3b the elite, AN5a the Gallows Crow, AN5b five more normals, AN5c the Wreck-Picker and the Tithe-Collector, AN5d the four elites, and
 * AN5e the Smokehouse Gutter and the Tide-Gate: every key in
 * `ENEMY_ART_BY_KEY` now has a set here, and `__tests__/every-portrait-has-a-set.test.ts`
 * fails when a new portrait arrives without one.
 */
export const ENEMY_FRAME_SETS: Readonly<Record<string, EnemyFrameSet>> = {
    'death-beholder': DEATH_BEHOLDER_FRAME_SET,
    'float-eye': FLOAT_EYE_FRAME_SET,
    'gallows-crow': GALLOWS_CROW_FRAME_SET,
    'net-mender': NET_MENDER_FRAME_SET,
    'crane-hook': CRANE_HOOK_FRAME_SET,
    'brine-widow': BRINE_WIDOW_FRAME_SET,
    'lamprey-knot': LAMPREY_KNOT_FRAME_SET,
    'curfew-ringer': CURFEW_RINGER_FRAME_SET,
    'wreck-picker': WRECK_PICKER_FRAME_SET,
    'tithe-collector': TITHE_COLLECTOR_FRAME_SET,
    'cave-choir': CAVE_CHOIR_FRAME_SET,
    'lamplighter': LAMPLIGHTER_FRAME_SET,
    'wrecker': WRECKER_FRAME_SET,
    'toll-keeper': TOLL_KEEPER_FRAME_SET,
    'smokehouse-gutter': SMOKEHOUSE_GUTTER_FRAME_SET,
    'tide-gate': TIDE_GATE_FRAME_SET,
    'green-jelly': GREEN_JELLY_FRAME_SET,
    'bilge-stalker': BILGE_STALKER_FRAME_SET,
    'coralback': CORALBACK_FRAME_SET,
    'quay-crab': QUAY_CRAB_FRAME_SET,
    'saint-beneath': SAINT_BENEATH_FRAME_SET,
    'saltwick-swarm': SALTWICK_SWARM_FRAME_SET,
    'wreckmaster': WRECKMASTER_FRAME_SET,
    'night-seller': NIGHT_SELLER_FRAME_SET,
    'root-wife': ROOT_WIFE_FRAME_SET,
    'collier': COLLIER_FRAME_SET,
    'rimed-climber': RIMED_CLIMBER_FRAME_SET,
    'lightless-brother': LIGHTLESS_BROTHER_FRAME_SET,
    'beaconward': BEACONWARD_FRAME_SET,
    'tallyman': TALLYMAN_FRAME_SET,
    'lampwright': LAMPWRIGHT_FRAME_SET,
    'creditor': CREDITOR_FRAME_SET,
};

/**
 * Keys that may keep a portrait with no frame set, each with the reason. Empty:
 * since AN5e every portrait animates, so a static enemy is now a decision that
 * has to be written down here, not a set somebody forgot to install. An entry
 * is how a portrait swap (A7 retires the old set) waits for its new sheet.
 */
export const FRAME_SET_EXEMPTIONS: Readonly<Record<string, string>> = {
};

/**
 * AN5e: every portrait has a set. Given the static registry's keys, names each
 * key that has no valid frame set and no exemption, and each exemption that
 * no longer names a portrait (a stale exemption hides nothing, but it lies).
 * An empty array means the entire portrait roster passes.
 */
export function portraitsWithoutAValidSet(
    portraitKeys: readonly string[],
    sets: Readonly<Record<string, EnemyFrameSet>> = ENEMY_FRAME_SETS,
    exemptions: Readonly<Record<string, string>> = FRAME_SET_EXEMPTIONS,
): string[] {
    const problems: string[] = [];
    for (const key of portraitKeys) {
        if (Object.prototype.hasOwnProperty.call(exemptions, key)) continue;
        const set = Object.prototype.hasOwnProperty.call(sets, key) ? sets[key] : undefined;
        if (!set) {
            problems.push(
                `${key}: has a portrait but no frame set; a portrait needs a set in ENEMY_FRAME_SETS or an explicit exemption in FRAME_SET_EXEMPTIONS`,
            );
            continue;
        }
        const invalid = validateFrameSet(key, set);
        if (invalid.length > 0) {
            problems.push(`${key}: its frame set is invalid (${invalid.join('; ')})`);
        }
    }
    for (const key of Object.keys(exemptions)) {
        if (!portraitKeys.includes(key)) {
            problems.push(`${key}: is exempted from a frame set but has no portrait; drop the exemption`);
        }
    }
    return problems;
}

/** The frame set for a `portraitAsset` key, or null when the enemy is static. */
export function getEnemyFrameSet(artKey: string | null | undefined): EnemyFrameSet | null {
    if (!artKey) return null;
    return ENEMY_FRAME_SETS[artKey] ?? null;
}

/** True when this key animates. False for every key while the registry is empty. */
export function hasEnemyFrames(artKey: string | null | undefined): boolean {
    return getEnemyFrameSet(artKey) !== null;
}

const ANCHOR_KINDS: readonly string[] = ['foot-line', 'centre'];

/**
 * A5/A6: every way a frame set can be wrong, named. Returns the problems found;
 * an empty array is a valid set. A truncated animation is a FAILURE, not a
 * shrug — a set that fails here must never be rendered at all.
 */
export function validateFrameSet(key: string, set: EnemyFrameSet): string[] {
    const problems: string[] = [];
    const m = set.manifest;

    // A6 — the anchor kind is declared, and is one of the two measured kinds.
    if (!m.anchor || !ANCHOR_KINDS.includes(m.anchor.kind)) {
        problems.push(
            `${key}: manifest declares no anchor kind (expected one of ${ANCHOR_KINDS.join(', ')})`,
        );
    }

    // A6b — grading is recorded, not inferred.
    if (typeof m.graded !== 'boolean') {
        problems.push(`${key}: manifest does not record whether the cells have been graded`);
    }

    // A5 — the cell count agrees with the grid.
    if (!Number.isInteger(m.columns) || m.columns <= 0 || !Number.isInteger(m.rows) || m.rows <= 0) {
        problems.push(`${key}: manifest grid is not a positive integer columns x rows`);
    } else {
        const expected = m.columns * m.rows;
        if (set.frames.length !== expected) {
            problems.push(
                `${key}: ${set.frames.length} frame file(s) for a ${m.columns}x${m.rows} manifest (${expected} cells)`,
            );
        }
    }

    const clipNames = Object.keys(m.clips ?? {});
    if (clipNames.length === 0) {
        problems.push(`${key}: manifest names no clips`);
    } else {
        // AN1c — all three states, every time. Reported one name at a time so
        // a half-built manifest says which state is missing rather than that
        // something is.
        for (const required of REQUIRED_CLIPS) {
            if (!clipNames.includes(required)) {
                problems.push(
                    `${key}: manifest has no '${required}' clip (a set names ${REQUIRED_CLIPS.join(', ')})`,
                );
            }
        }
    }

    for (const name of clipNames) {
        const clip = m.clips[name];
        if (!Number.isInteger(clip.frames) || clip.frames <= 0) {
            problems.push(`${key}.${name}: clip declares ${clip.frames} frames`);
            continue;
        }
        if (!Number.isInteger(clip.row) || clip.row < 0 || clip.row >= m.rows) {
            problems.push(`${key}.${name}: row ${clip.row} is outside a ${m.rows}-row sheet`);
        }
        if (clip.frames > m.columns) {
            problems.push(`${key}.${name}: ${clip.frames} frames in a ${m.columns}-column row`);
        }
        // A5 — the resting index must name a frame that exists.
        if (!Number.isInteger(clip.rest) || clip.rest < 0 || clip.rest >= clip.frames) {
            problems.push(
                `${key}.${name}: resting index ${clip.rest} is out of range for ${clip.frames} frames`,
            );
        }
        if (!(clip.fps > 0)) {
            problems.push(`${key}.${name}: fps must be positive, got ${clip.fps}`);
        }
        // AN1c — looping is a property of the state, not of the sheet that
        // happened to be drawn. Rest loops; the two reactions do not.
        const expectedLoop = CLIP_LOOPS[name];
        if (expectedLoop !== undefined && clip.loop !== expectedLoop) {
            problems.push(
                `${key}.${name}: must ${expectedLoop ? 'loop' : 'be a one-shot'}, got loop ${clip.loop}`,
            );
        }
    }

    return problems;
}
