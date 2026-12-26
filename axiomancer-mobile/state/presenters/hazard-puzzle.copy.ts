/**
 * Hazard puzzle demo board copy (dev menu only). Neutral register: this is a
 * dev surface for timing the demo puzzles, not story text. Titles and route
 * names come from the live hazard each demo reuses.
 */

import type { HazardDieKind, HazardPuzzleBand, HazardPuzzleStat } from '@mechanics';

/** Die names as the live hazard board prints them (gold reads YELLOW). */
export const HAZARD_PUZZLE_DIE_WORD: Record<HazardDieKind, string> = Object.freeze({
    red: 'RED',
    blue: 'BLUE',
    purple: 'PURPLE',
    gold: 'YELLOW',
    hex: 'BLANK',
});

export const HAZARD_PUZZLE_LIST_TITLE = 'HAZARD PUZZLES';
export const HAZARD_PUZZLE_LIST_INTRO = 'Fixed one-round demos. Pick a puzzle, then a route; the clock starts on the route.';
export const HAZARD_PUZZLE_DEMOS_HEADING = 'DEMOS';
export const HAZARD_PUZZLE_CANDIDATES_HEADING = 'CANDIDATES';
export const HAZARD_PUZZLE_CANDIDATES_INTRO =
    'Labelled candidates, grouped by the band each is authored to feel like. Each plays on its one route: pick it and the clock starts.';
export const HAZARD_PUZZLE_CANDIDATE_GROUP_EMPTY = 'None authored yet.';
export const HAZARD_PUZZLE_BACK_LABEL = 'BACK';
export const HAZARD_PUZZLE_DISABLED = 'Dev tools are off in this build.';

export const HAZARD_PUZZLE_BAND_LABEL: Record<HazardPuzzleBand, string> = Object.freeze({
    easy: 'EASY',
    medium: 'MEDIUM',
    hard: 'HARD',
});

export const HAZARD_PUZZLE_STAT_LABEL: Record<HazardPuzzleStat, string> = Object.freeze({
    heart: 'HEART',
    body: 'BODY',
    mind: 'MIND',
});

export const HAZARD_PUZZLE_CONFIRM_LABEL = 'CONFIRM';
export const HAZARD_PUZZLE_CONFIRM_SUB = 'RESOLVE';
/** The play area's foot line on the puzzle board (the live board names its PLAY). */
export const HAZARD_PUZZLE_RESOLVE_HINT = 'drop dice to power cards — CONFIRM resolves the round';
export const HAZARD_PUZZLE_CLAIM_LABEL = 'CLAIM AND LEAVE ›';
/** The board's one round, as the live header prints its round count. */
export const HAZARD_PUZZLE_ROUND_LABEL = 'ROUND I / I';
export const HAZARD_PUZZLE_NO_UNLOCKS = 'Your stats unlock nothing here.';

export function hazardPuzzleBandChip(band: HazardPuzzleBand): string {
    return `${HAZARD_PUZZLE_BAND_LABEL[band]} ON THE RISK ROUTE`;
}

/** A candidate group's heading: its intended band and how many it holds, e.g. "EASY · 10". */
export function hazardPuzzleCandidateGroupHeading(band: HazardPuzzleBand, count: number): string {
    return `${HAZARD_PUZZLE_BAND_LABEL[band]} · ${count}`;
}

/** A candidate row's second line: the live hazard it reuses and its nominated route. */
export function hazardPuzzleCandidateDetail(title: string, route: 'safe' | 'risk'): string {
    return `${title} · ${route === 'risk' ? 'RISK' : 'SAFE'} ROUTE`;
}

export function hazardPuzzleReserve(count: number): string {
    return count === 1 ? '1 CARD IN RESERVE' : `${count} CARDS IN RESERVE`;
}

/** The route panel's badge: the route's band and its clock, e.g. "HARD · 60 S". */
export function hazardPuzzleRouteBadge(band: string, seconds: number): string {
    return `${band} · ${seconds} S`;
}

/** The route panel's REWARD chip: what a full clear pays on top of XP. */
export function hazardPuzzleRouteReward(shillings: number): string {
    return `XP and a find; clear it for +${shillings} shillings`;
}

/** The route panel's FAIL chip: the most VITAE a short resolve costs. */
export function hazardPuzzleRoutePenalty(vitae: number): string {
    return `up to −${vitae}♥`;
}

// The stakes card at a puzzle hazard node (HP6c): the one goal, the clock,
// what falling short costs and what clearing pays. Plain register, numbers
// straight from the engine.

export const HAZARD_PUZZLE_STAKES_GOAL_LABEL = 'THE GOAL';
export const HAZARD_PUZZLE_STAKES_FAIL_LABEL = 'FALLING SHORT COSTS';
export const HAZARD_PUZZLE_STAKES_CLEAR_LABEL = 'CLEARING PAYS';

/** The one goal as the meters read it: combined on safe, both on risk. */
export function hazardPuzzleStakesGoal(goal: number | readonly [number, number]): string {
    if (typeof goal === 'number') return `FORCE + ESCAPE ${goal} in one round`;
    return `FORCE ${goal[0]} and ESCAPE ${goal[1]} in one round`;
}

/** A stretch of the stakes card's goal line, with the road's picture for it: a step for Force, a lamp for Escape. */
export interface HazardPuzzleGoalPart {
    text: string;
    picture?: 'step' | 'lamp';
}

/** The stakes card's goal line, "Goal: Force 18 | Escape 10", in the stretches its pictures stand before (the safe route adds the two in one meter). */
export function hazardPuzzleStakesGoalParts(goal: number | readonly [number, number]): HazardPuzzleGoalPart[] {
    if (typeof goal === 'number') {
        return [{ text: 'Goal:' }, { picture: 'step', text: 'Force' }, { text: '+' }, { picture: 'lamp', text: `Escape ${goal}` }];
    }
    return [{ text: 'Goal:' }, { picture: 'step', text: `Force ${goal[0]}` }, { text: '|' }, { picture: 'lamp', text: `Escape ${goal[1]}` }];
}

/** The stakes card's time line: "Time: 60 secs". */
export function hazardPuzzleStakesTimeLine(seconds: number): string {
    return `Time: ${seconds} secs`;
}

export function hazardPuzzleStakesClock(seconds: number): string {
    return `${seconds} seconds on the clock`;
}

export function hazardPuzzleStakesFail(vitae: number, scar: number): string[] {
    return [`Up to −${vitae} VITAE, by how far short`, `Under half the goal: −${scar} max VITAE`];
}

export function hazardPuzzleStakesClear(shillings: number): string {
    return `XP and a find; a full clear adds +${shillings} shillings`;
}

export function hazardPuzzleRouteCta(routeName: string): string {
    return `TAKE ${routeName} ›`;
}

export function hazardPuzzleUnlockLine(parts: readonly string[]): string {
    return parts.length === 0 ? HAZARD_PUZZLE_NO_UNLOCKS : `Your stats unlock: ${parts.join('; ')}.`;
}

export function hazardPuzzleUnlockDie(stat: HazardPuzzleStat, min: number, dieWord: string): string {
    return `+1 ${dieWord} die (${HAZARD_PUZZLE_STAT_LABEL[stat]} ${min})`;
}

export function hazardPuzzleUnlockCard(stat: HazardPuzzleStat, min: number, cardName: string): string {
    return `${cardName} joins the hand (${HAZARD_PUZZLE_STAT_LABEL[stat]} ${min})`;
}

export function hazardPuzzleUnlockBlank(stat: HazardPuzzleStat, min: number, dieWord: string): string {
    return `blank dice turn ${dieWord} (${HAZARD_PUZZLE_STAT_LABEL[stat]} ${min})`;
}

export const HAZARD_PUZZLE_CLEARED = 'CLEARED';
export const HAZARD_PUZZLE_SHORT = 'FELL SHORT';
export const HAZARD_PUZZLE_TIME_UP = 'TIME RAN OUT';

export function hazardPuzzleReached(percent: number): string {
    return `${percent}% OF THE GOAL`;
}

/** The sign over him where the road stops short, and the result panel's line; the picture beside it says of what. */
export function hazardRoadShort(points: number): string {
    return `${points} short`;
}

/** The same as a screen reader says it: which of the two ran out. */
export const HAZARD_ROAD_SHORT_OF: Record<'force' | 'escape' | 'passage', string> = Object.freeze({
    force: 'Steps',
    escape: 'Lamps',
    passage: 'Steps or lamps',
});

/** What a touch does while he walks. */
export const HAZARD_ROAD_WALK_LABEL = 'He walks the road. Touch to see the result.';

export function hazardPuzzleXpChip(xp: number): string {
    return `+${xp} XP`;
}

export function hazardPuzzleItemChip(name: string): string {
    return `+ ${name.toUpperCase()}`;
}

export function hazardPuzzleShillingsChip(shillings: number): string {
    return `+${shillings} SHILLINGS`;
}

export function hazardPuzzleVitaeChip(vitae: number): string {
    return `-${vitae} VITAE`;
}

export function hazardPuzzleScarChip(scar: number): string {
    return `SCARRED: -${scar} MAX VITAE UNTIL YOU REST`;
}

export const HAZARD_PUZZLE_REWARDS_LABEL = 'GAINED';
export const HAZARD_PUZZLE_PENALTY_LABEL = 'LOST';
export const HAZARD_PUZZLE_NO_PENALTY = 'Nothing lost.';

// --- The dev-only move log (HP2c, A4). Dev-surface register; never player-facing. ---

export const HAZARD_PUZZLE_LOG_LABEL = 'MOVE LOG';
export const HAZARD_PUZZLE_LOG_SOLVER_LABEL = 'SOLVER';
export const HAZARD_PUZZLE_LOG_SOLVER_PLACEHOLDER = 'who is solving';
export const HAZARD_PUZZLE_LOG_COPY_LABEL = 'COPY LOG';
export const HAZARD_PUZZLE_LOG_COPY_A11Y = 'Copy the move log as JSON';
export const HAZARD_PUZZLE_LOG_CLEAR_LABEL = 'CLEAR';
export const HAZARD_PUZZLE_LOG_CLEAR_A11Y = 'Discard every logged attempt';
export const HAZARD_PUZZLE_LOG_EMPTY = 'No attempts yet. Solve a puzzle and the log fills.';
export const HAZARD_PUZZLE_LOG_COPIED = 'copied as JSON';
export const HAZARD_PUZZLE_LOG_COPY_FAILED = 'no clipboard here — the JSON is below, select and copy it';
export const HAZARD_PUZZLE_LOG_CLEARED_FEEDBACK = 'log cleared';

/** The log's own summary line: how much is logged and whether it is named. */
export function hazardPuzzleLogSummary(attempts: number, moves: number, solver: string): string {
    const who = solver.length === 0 ? 'unnamed solver' : solver;
    const attemptWord = attempts === 1 ? '1 attempt' : `${attempts} attempts`;
    const moveWord = moves === 1 ? '1 move' : `${moves} moves`;
    return `${who} · ${attemptWord} · ${moveWord}`;
}

/** One logged attempt, as the panel lists it. */
export function hazardPuzzleLogAttemptLine(
    layoutId: string,
    route: string,
    moves: number,
    seconds: number | null,
    cleared: boolean | null,
): string {
    const time = seconds === null ? 'unfinished' : `${seconds} s`;
    const verdict = cleared === null ? 'open' : cleared ? 'cleared' : 'short';
    return `${layoutId} · ${route} · ${moves} moves · ${time} · ${verdict}`;
}
