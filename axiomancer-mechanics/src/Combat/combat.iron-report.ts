/**
 * The smiths' iron, measured: each of the six rule pieces against the grey pair
 * on the same deck and stat spread, over the Act 1 ledger.
 *
 * A loadout is the grey pair with at most one piece swapped in. The fighter,
 * the foes, the runs and the seeds are those of measured truth, so the control
 * cells read the same as `docs/reports/measured/latest.md` at the same commit.
 * The limits say when a piece is too strong. The report records and flags;
 * nothing gates on it and nothing is tuned from it.
 */

import { createCharacter } from '../Character';
import type { Character } from '../Character/types';
import { getCardLane } from '../Cards/card.lanes';
import { ENEMY_REGISTRY } from '../Enemy/enemy.library';
import { cloneEquipmentPiece, getEquipmentPieceById, wearGreyPair } from '../Items/equipment.library';
import { scaleEnemyToLevel } from '../World/encounter';
import { sourceAtTier } from '../World/encounter-tier';
import {
    act1FightLedger, stageStats, walkAct1, type Act1Fight, type StatSpread,
} from '../Game/act1-progression';
import { percentile, runOneEncounter } from './combat.encounter.sim';
import { MEASURED_DECK_LANES } from './combat.measured-truth';

/** The control loadout's id: the grey weapon and armor. */
export const IRON_CONTROL = 'grey-pair';

/** The six pieces, weapons first. */
export const IRON_PIECES: readonly string[] = [
    'weapon-boat-breakers-hook', 'weapon-colliers-rake', 'weapon-climbers-irons',
    'weapon-cradle-hammer', 'armor-wreck-salvors-harness', 'armor-dark-rule-habit',
];

/** The piece that also has the single-play limit. */
export const IRON_BIG_PLAY_PIECE = 'weapon-cradle-hammer';

/** The stat spreads measured. */
export const IRON_SPREADS: readonly StatSpread[] = ['even', 'body'];

/** A piece is too strong when a figure moves past one of these against the control. */
export const IRON_LIMITS = {
    /** Rise in the mean win rate over the door fights and the Act Boss. */
    winRise: 0.10,
    /** Fall in the mean rounds over all fights, as a share of the control's. */
    roundsFall: 0.25,
    /** Rise in the mean lowest-VITAE p10 over all fights, of max VITAE. */
    p10Rise: 0.15,
    /** Rise in the share of boss runs where one play takes over half the boss's VITAE. */
    bigPlayRise: 0.05,
} as const;

/** One loadout on one deck at one spread in one fight. */
export interface IronCell {
    loadout: string;
    deck: string;
    spread: StatSpread;
    fight: string;
    /** A door fight or the Act Boss. */
    isBoss: boolean;
    runs: number;
    wins: number;
    roundsSum: number;
    roundsSquares: number;
    p10: number;
    /** The sampling error of `p10`, from the order statistics around it. */
    p10Error: number;
    /** Runs where one card play took over half the foe's VITAE. */
    bigPlayRuns: number;
    /** `iron-fired` events across the runs. */
    firings: number;
    /** Runs with at least one. */
    runsFired: number;
    /** The events counted by their `amount`. */
    amounts: Record<string, number>;
}

export interface IronReportOptions {
    /** Seeded runs per cell (default 300). */
    runs?: number;
    /** First seed of every cell (default 1). */
    seed?: number;
    /** Loadout ids (default the control and the six). */
    loadouts?: readonly string[];
    /** Lane ids whose test decks are played (default the measured five). */
    decks?: readonly string[];
    spreads?: readonly StatSpread[];
    /** The fights (default the full Act 1 ledger). */
    fights?: readonly Act1Fight[];
    /** `[k, n]`: measure only the k-th of n shares of the loadout × deck pairs. */
    shard?: readonly [number, number];
}

/** The grey pair, with `loadout`'s piece in its slot unless it is the control. */
export function wearLoadout(character: Character, loadout: string): Character {
    const grey = wearGreyPair(character);
    if (loadout === IRON_CONTROL) return grey;
    const piece = getEquipmentPieceById(loadout);
    if (!piece) throw new Error(`ironCells: no equipment '${loadout}'`);
    const slot = loadout.startsWith('weapon-') ? 'weapon' : 'armor';
    return { ...grey, equipment: { ...grey.equipment, [slot]: cloneEquipmentPiece(piece) } };
}

/**
 * Measures the grid, one cell per loadout × deck × spread × fight. A cell
 * depends only on its own runs and seeds, so the shards of one grid hold the
 * same cells the whole grid does.
 */
export function ironCells(options: IronReportOptions = {}): IronCell[] {
    const runs = options.runs ?? 300;
    const seed = options.seed ?? 1;
    const fights = options.fights ?? act1FightLedger();
    const spreads = options.spreads ?? IRON_SPREADS;
    const [shard, shards] = options.shard ?? [0, 1];
    const pairs = (options.loadouts ?? [IRON_CONTROL, ...IRON_PIECES])
        .flatMap(loadout => (options.decks ?? MEASURED_DECK_LANES).map(deck => ({ loadout, deck })))
        .filter((_, i) => i % shards === shard);
    const { fightLevels } = walkAct1(fights);
    const cells: IronCell[] = [];
    for (const { loadout, deck } of pairs) {
        const lane = getCardLane(deck);
        if (!lane) throw new Error(`ironCells: no card lane '${deck}'`);
        const cards = [...lane.testDeck];
        const seen = new Map<string, number>();
        fights.forEach((fight, i) => {
            const base = `${fight.nodeId}/${fight.enemySlug}`;
            const n = (seen.get(base) ?? 0) + 1;
            seen.set(base, n);
            const level = fightLevels[i]!;
            const source = ENEMY_REGISTRY[fight.enemySlug];
            const enemy = scaleEnemyToLevel(
                sourceAtTier(source, fight.difficulty), fight.level ?? Math.max(source.level, level),
            );
            for (const spread of spreads) {
                const player = wearLoadout(createCharacter({
                    name: 'Measured', level,
                    baseStats: stageStats(level, spread), knownCards: [...new Set(cards)],
                }), loadout);
                const cell: IronCell = {
                    loadout, deck, spread, fight: n === 1 ? base : `${base}#${n}`, isBoss: fight.isBoss,
                    runs, wins: 0, roundsSum: 0, roundsSquares: 0, p10: 0, p10Error: 0,
                    bigPlayRuns: 0, firings: 0, runsFired: 0, amounts: {},
                };
                const lows: number[] = [];
                for (let run = 0; run < runs; run++) {
                    const r = runOneEncounter(player, enemy, seed + run, 'greedy', { deck: cards });
                    if (r.outcome === 'victory') cell.wins++;
                    cell.roundsSum += r.rounds;
                    cell.roundsSquares += r.rounds * r.rounds;
                    lows.push(r.lowestVitaeFraction);
                    if (r.biggestPlay > enemy.health / 2) cell.bigPlayRuns++;
                    cell.firings += r.ironFirings.length;
                    if (r.ironFirings.length > 0) cell.runsFired++;
                    for (const amount of r.ironFirings) cell.amounts[amount] = (cell.amounts[amount] ?? 0) + 1;
                }
                // Two standard deviations of the 10th percentile's rank either side give its error.
                const rankError = Math.sqrt(0.1 * 0.9 / runs);
                cell.p10 = percentile(lows, 0.1);
                cell.p10Error = (percentile(lows, 0.1 + rankError) - percentile(lows, 0.1 - rankError)) / 2;
                cells.push(cell);
            }
        });
    }
    return cells;
}

/** One figure's move against the control, with the sampling error of that move. */
export interface IronMove {
    control: number;
    piece: number;
    /** The move toward "too strong": a rise, or for rounds the share they fell. */
    move: number;
    error: number;
    limit: number;
    over: boolean;
}

/** One piece against the control on one deck at one spread. */
export interface IronComparison {
    loadout: string;
    deck: string;
    spread: StatSpread;
    win: IronMove;
    rounds: IronMove;
    p10: IronMove;
    /** Only for {@link IRON_BIG_PLAY_PIECE}. */
    bigPlay?: IronMove;
    firingsPerFight: number;
    /** Share of fights the rule fired in at least once. */
    fightsFired: number;
}

const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
const mean = (xs: readonly number[]): number => sum(xs) / Math.max(1, xs.length);
/** The error of a mean of independent figures, from each one's variance. */
const errorOfMean = (variances: readonly number[]): number => Math.sqrt(sum(variances)) / Math.max(1, variances.length);

/** A figure read off a set of cells, with its sampling error. */
interface Reading { value: number; error: number }

function share(cells: readonly IronCell[], count: (c: IronCell) => number): Reading {
    const rates = cells.map(c => count(c) / c.runs);
    return { value: mean(rates), error: errorOfMean(rates.map((p, i) => p * (1 - p) / cells[i]!.runs)) };
}

function readings(cells: readonly IronCell[]) {
    const bosses = cells.filter(c => c.isBoss);
    const rounds = cells.map(c => c.roundsSum / c.runs);
    return {
        win: share(bosses, c => c.wins),
        bigPlay: share(bosses, c => c.bigPlayRuns),
        rounds: {
            value: mean(rounds),
            error: errorOfMean(cells.map((c, i) => Math.max(0, c.roundsSquares / c.runs - rounds[i]! ** 2) / c.runs)),
        },
        p10: { value: mean(cells.map(c => c.p10)), error: errorOfMean(cells.map(c => c.p10Error ** 2)) },
    };
}

/** Past the limit by more than floating-point noise: a move exactly on it is inside. */
const past = (move: number, limit: number): boolean => move > limit + 1e-9;

function rise(control: Reading, piece: Reading, limit: number): IronMove {
    const move = piece.value - control.value;
    return {
        control: control.value, piece: piece.value, move,
        error: Math.hypot(control.error, piece.error), limit, over: past(move, limit),
    };
}

function fall(control: Reading, piece: Reading, limit: number): IronMove {
    const move = control.value > 0 ? 1 - piece.value / control.value : 0;
    const error = control.value > 0 ? Math.hypot(piece.error, control.error) / control.value : 0;
    return { control: control.value, piece: piece.value, move, error, limit, over: past(move, limit) };
}

/**
 * Each piece against the control, per deck and spread, ordered by
 * {@link IRON_PIECES}, then the measured decks, then {@link IRON_SPREADS}.
 *
 * @throws When a piece has cells with no control cell on the same deck and spread.
 */
export function ironComparisons(cells: readonly IronCell[]): IronComparison[] {
    const out: IronComparison[] = [];
    // A fixed order, so merged shards read the same however they were cut.
    const inOrder = <T>(known: readonly T[], seen: readonly T[]): T[] =>
        [...new Set(seen)].sort((x, y) => known.indexOf(x) - known.indexOf(y));
    const decks = inOrder(MEASURED_DECK_LANES, cells.map(c => c.deck));
    const spreads = inOrder(IRON_SPREADS, cells.map(c => c.spread));
    for (const loadout of IRON_PIECES) {
        for (const deck of decks) {
            for (const spread of spreads) {
                const at = (id: string) => cells.filter(c => c.loadout === id && c.deck === deck && c.spread === spread);
                const worn = at(loadout);
                if (worn.length === 0) continue;
                const bare = at(IRON_CONTROL);
                if (bare.length !== worn.length) {
                    throw new Error(`ironComparisons: no control for ${loadout} on ${deck}/${spread}`);
                }
                const a = readings(bare);
                const b = readings(worn);
                const fights = sum(worn.map(c => c.runs));
                out.push({
                    loadout, deck, spread,
                    win: rise(a.win, b.win, IRON_LIMITS.winRise),
                    rounds: fall(a.rounds, b.rounds, IRON_LIMITS.roundsFall),
                    p10: rise(a.p10, b.p10, IRON_LIMITS.p10Rise),
                    ...(loadout === IRON_BIG_PLAY_PIECE
                        ? { bigPlay: rise(a.bigPlay, b.bigPlay, IRON_LIMITS.bigPlayRise) } : {}),
                    firingsPerFight: sum(worn.map(c => c.firings)) / fights,
                    fightsFired: sum(worn.map(c => c.runsFired)) / fights,
                });
            }
        }
    }
    return out;
}

/** `over`, `inside`, or `not measured` for a piece whose rule never fired. */
export function ironVerdict(comparisons: readonly IronComparison[]): 'inside' | 'over' | 'not measured' {
    if (comparisons.every(c => c.firingsPerFight === 0)) return 'not measured';
    return comparisons.some(c => movesOf(c).some(([, m]) => m.over)) ? 'over' : 'inside';
}

function movesOf(c: IronComparison): [string, IronMove][] {
    const moves: [string, IronMove][] = [['win rate', c.win], ['rounds', c.rounds], ['lowest VITAE', c.p10]];
    return c.bigPlay ? [...moves, ['half-VITAE plays', c.bigPlay]] : moves;
}

const points = (x: number): string => `${x >= 0 ? '+' : ''}${(x * 100).toFixed(1)}`;
const fixed = (x: number): string => `${x >= 0 ? '+' : ''}${x.toFixed(3)}`;
const pct = (x: number): string => `${(x * 100).toFixed(1)}%`;

function cell(m: IronMove, text: string): string {
    return m.over ? `**${text} over**` : text;
}

/** What each piece's `iron-fired` amounts mean, as the report prints them. */
const FIRED_MEANS: Record<string, string> = {
    'weapon-boat-breakers-hook': 'a scrap that traded places with the top of the discard',
    'weapon-colliers-rake': 'a turn end that banked dice; the amount is how many, so 1 is what the plain rule would also bank',
    'weapon-climbers-irons': 'a broken chain that took Conviction (amount 1), or a step the wheel would have refused (amount 0); a surge the wheel would allow fires nothing',
    'weapon-cradle-hammer': 'a second landing; the amount is its DEAL after GUARD',
    'armor-wreck-salvors-harness': 'a levy; the amount is the VITAE paid',
    'armor-dark-rule-habit': 'a FREE line that landed twice (amount 1), or a dead gold die (amount 0)',
};

/**
 * The report's markdown. `commit` is the tree measured.
 *
 * @param cells - the whole grid's cells, in any order.
 */
export function ironReportMarkdown(cells: readonly IronCell[], meta: { commit: string; date: string; seed: number }): string {
    const comparisons = ironComparisons(cells);
    const name = (id: string): string => getEquipmentPieceById(id)?.name ?? id;
    const of = (id: string) => comparisons.filter(c => c.loadout === id);
    const pieces = IRON_PIECES.filter(id => of(id).length > 0);
    const runs = cells[0]?.runs ?? 0;
    const fights = new Set(cells.map(c => c.fight)).size;
    const bosses = new Set(cells.filter(c => c.isBoss).map(c => c.fight)).size;

    const controls = comparisons.filter(c => c.loadout === pieces[0]);
    const capped = controls.filter(c => c.win.control > 1 - IRON_LIMITS.winRise).length;

    const summary = pieces.map(id => {
        const rows = of(id);
        const worst = (pick: (c: IronComparison) => IronMove) => rows.map(pick).reduce((a, b) => (b.move > a.move ? b : a));
        const win = worst(c => c.win);
        const rounds = worst(c => c.rounds);
        const p10 = worst(c => c.p10);
        const big = id === IRON_BIG_PLAY_PIECE ? worst(c => c.bigPlay!) : undefined;
        return `| ${name(id)} | ${ironVerdict(rows)} | ${cell(win, points(win.move))} | ${cell(rounds, pct(rounds.move))} `
            + `| ${cell(p10, fixed(p10.move))} | ${big ? cell(big, points(big.move)) : '-'} `
            + `| ${mean(rows.map(c => c.firingsPerFight)).toFixed(2)} | ${pct(mean(rows.map(c => c.fightsFired)))} |`;
    });

    const sections = pieces.map(id => {
        const rows = of(id);
        const big = id === IRON_BIG_PLAY_PIECE;
        const amounts: Record<string, number> = {};
        for (const c of cells.filter(x => x.loadout === id)) {
            for (const [k, v] of Object.entries(c.amounts)) amounts[k] = (amounts[k] ?? 0) + v;
        }
        const total = sum(Object.values(amounts));
        const byAmount = Object.entries(amounts).sort(([a], [b]) => Number(a) - Number(b))
            .map(([k, v]) => `${k}: ${pct(v / total)}`);
        const spreadOut = byAmount.length > 8 ? '' : ` Amounts: ${byAmount.join(', ') || 'none'}.`;
        const table = rows.map(c => `| ${c.deck} | ${c.spread} `
            + `| ${pct(c.win.control)} -> ${pct(c.win.piece)} | ${cell(c.win, `${points(c.win.move)} (${(c.win.error * 100).toFixed(1)})`)} `
            + `| ${c.rounds.control.toFixed(2)} -> ${c.rounds.piece.toFixed(2)} | ${cell(c.rounds, `${pct(c.rounds.move)} (${(c.rounds.error * 100).toFixed(1)})`)} `
            + `| ${c.p10.control.toFixed(3)} -> ${c.p10.piece.toFixed(3)} | ${cell(c.p10, `${fixed(c.p10.move)} (${c.p10.error.toFixed(3)})`)} `
            + (big ? `| ${pct(c.bigPlay!.control)} -> ${pct(c.bigPlay!.piece)} | ${cell(c.bigPlay!, `${points(c.bigPlay!.move)} (${(c.bigPlay!.error * 100).toFixed(1)})`)} ` : '')
            + `| ${c.firingsPerFight.toFixed(2)} |`);
        const near = rows.flatMap(c => movesOf(c)
            .filter(([, m]) => m.error > 0 && Math.abs(m.move - m.limit) <= 2 * m.error)
            .map(([what]) => `${c.deck}/${c.spread} ${what}`));
        const silent = rows.filter(c => c.firingsPerFight === 0).map(c => `${c.deck}/${c.spread}`);
        return [
            `## ${name(id)}: ${ironVerdict(rows)}`,
            '',
            `A firing is ${FIRED_MEANS[id]}.${spreadOut}`,
            '',
            `| deck | spread | door win rate | points (error) | mean rounds | fall (error) | mean p10 | rise (error) |${big ? ' half-VITAE plays | points (error) |' : ''} firings per fight |`,
            `|---|---|---|---|---|---|---|---|${big ? '---|---|' : ''}---|`,
            ...table,
            '',
            ...(silent.length > 0
                ? [`The rule never fired on ${silent.join(', ')}: what it does there is not measured, and those rows show only what else the swap changed.`, '']
                : []),
            near.length > 0
                ? `Within two sampling errors of a limit: ${near.join('; ')}.`
                : 'No figure is within two sampling errors of a limit.',
            '',
        ].join('\n');
    });

    return [
        '# The smiths\' iron, measured',
        '',
        '<!-- Generated by `npm run iron-report -w axiomancer-mechanics`; do not edit. -->',
        '',
        `> measured at ${meta.commit}, ${meta.date}, ${runs} runs, seed ${meta.seed}`,
        '',
        `Each of the six rule pieces against the grey pair (the control), on the same deck and stat spread, over the ${fights} fights of the Act 1 ledger at their levels, ${bosses} of them door fights and the Act Boss. A weapon is worn with the grey armor, an armor with the grey weapon, so a weapon row also gives up the Opening Blade's +2 on the first DEAL each turn, and an armor row the Bracing Coat's +2 on the first GUARD and its better gold die. The greedy witness plays. A measurement, not a gate, and not a licence to tune: what is over a limit is a finding, and tuning is T's.`,
        '',
        '## Limits',
        '',
        `A piece is over when, on any one deck and spread: the mean win rate over the door fights and the Act Boss rises by more than ${IRON_LIMITS.winRise * 100} points; or the mean rounds over all fights fall by more than ${IRON_LIMITS.roundsFall * 100}%; or the mean lowest-VITAE p10 over all fights rises by more than ${IRON_LIMITS.p10Rise} of max VITAE. For the Cradle Hammer, also when the share of door and Act Boss runs in which one card play takes more than half the foe's VITAE rises by more than ${IRON_LIMITS.bigPlayRise * 100} points.`,
        '',
        '## Summary',
        '',
        'The largest move on any deck and spread, toward "too strong" (a negative figure means the piece was weaker than the grey pair everywhere).',
        '',
        '| piece | verdict | door win rate, points | rounds fall | p10 rise | half-VITAE plays, points | firings per fight | fights it fired in |',
        '|---|---|---|---|---|---|---|---|',
        ...summary,
        '',
        '## What this cannot tell',
        '',
        '- The witness is a script. It plays each rule by one fixed step: it trades with the Hook only when the top of the discard ranks higher than its worst card; it gives the Hammer a second die whenever that adds a DEAL, whatever else the die could have done; under the Irons it only orders its dice, and does not choose a wild die\'s card to keep the chain; under the Habit it plays the best FREE line first and does not hold a turn for a better one. The Rake and the Harness ask nothing of it: it does not scrap to shrink the levy, or hold a die for the bank.',
        '- A person would likely do better with each piece: plan the Hook\'s trades and scrap riders, build for two banked dice, shape the Irons chain across turns, pick the turn for the Hammer, empty the hand before the levy and save a large FREE line for the Habit. So "inside" is not proof a piece is safe in a player\'s hands, and a weak row is not proof it is weak.',
        '- The five decks are the measured lane test decks, none built for any of these pieces. The stats stop at the two spreads, and no relic is worn.',
        `- A control that already wins more than ${100 - IRON_LIMITS.winRise * 100}% of its door fights cannot rise past the win-rate limit. That is so on ${capped} of the ${controls.length} deck and spread pairs, where rounds and lowest VITAE are the only signal.`,
        '- The error in brackets is one standard error of the move, from these runs, treating the piece and the control as independent. It covers seed noise only, not the witness or the choice of decks. A move within two errors of a limit could land the other side of it on another seed. The verdict is read on ten deck and spread pairs, so the chance that noise alone puts one over is higher than for any one row.',
        '',
        ...sections,
    ].join('\n');
}
