/**
 * Chapters 2 to 4 tuning table: every Charcoal Wood, Beacon Crags and Lantern
 * Deep fight at its node's level, against the measured decks, and the search
 * over the Act Boss's VITAE and digits that sets his numbers.
 *
 * Usage:
 *   npm run chapter2-4-enemies -w axiomancer-mechanics
 *   npm run chapter2-4-enemies -w axiomancer-mechanics -- [--runs=300] [--search-runs=600] [--seed=1] [--commit=<sha>] [--write=<path>]
 *
 * `--write` puts the report at `<path>`. At the default search runs and seed it
 * also rewrites `chapter2-4-enemies.search.json` beside this file, the full
 * search's rates per setting and seed, which the unit suite holds `BOSS_PICK`
 * to. Rerun it whenever a change moves the Act Boss fight.
 *
 * The foes come from the three maps' encounter tables and elite draws, so both
 * foes of an elite node get a row. The player is the measured-truth fighter:
 * the level a full clear brings to the node (`walkAct1`), the even stat spread,
 * the grey pair worn, the greedy witness. Win rate and lowest-VITAE p10 come
 * from the measured harness; turns to kill and the phase shares come from
 * `simulatePacing` over the same seeds. Every table is read twice: at the
 * measured report's foe VITAE and at the live app's. A measurement, not a gate.
 */

import fs from 'node:fs';
import path from 'node:path';

import { createCharacter } from '../Character';
import type { Character } from '../Character/types';
import { ENEMY_REGISTRY, type EnemySlug } from '../Enemy/enemy.library';
import type { Enemy, EnemyMove } from '../Enemy/types';
import { wearGreyPair } from '../Items/equipment.library';
import { act1FightLedger, stageStats, walkAct1, type StatSpread } from '../Game/act1-progression';
import { scaleEnemyToLevel } from '../World/encounter';
import { sourceAtTier } from '../World/encounter-tier';
import {
    BC_ELITE_DRAWS, BC_ENCOUNTER_FOES, CW_ELITE_DRAWS, CW_ENCOUNTER_FOES, LD_ELITE_DRAWS, LD_ENCOUNTER_FOES,
    type ActOneFoe,
} from '../World/MapEvents/content';
import { simulateHazardPatternCombatDetailed } from '../Combat/combat.encounter.sim';
import {
    measuredDecks, MEASURED_SPREADS, HALF_UPGRADED_DECK_SUFFIX, type MeasuredDeckList,
} from '../Combat/combat.measured-truth';
import {
    simulatePacing, scaleEnemyVitae, LIVE_ENCOUNTER_ENEMY_HP_MULTIPLIER,
} from '../Combat/combat.pacing.sim';

/** The three maps after the Breakwater, in crossing order. */
export const CHAPTERS = [
    { name: 'Chapter 2, the Charcoal Wood', foes: CW_ENCOUNTER_FOES, draws: CW_ELITE_DRAWS },
    { name: 'Chapter 3, the Beacon Crags', foes: BC_ENCOUNTER_FOES, draws: BC_ELITE_DRAWS },
    { name: 'Chapter 4, the Lantern Deep', foes: LD_ENCOUNTER_FOES, draws: LD_ELITE_DRAWS },
] as const;

/** The Act Boss's node. */
export const ACT_BOSS_NODE = 'ld-16';

/** The band the Act Boss's numbers are set by, at live VITAE: half-upgraded above the first, plain at or below the second. */
export const BOSS_BAND = { halfAbove: 0.5, plainAtMost: 0.25 } as const;

/** The Act Boss's numbers as first authored, which every searched setting multiplies. */
export const BOSS_BASE = {
    vitae: 420,
    moves: {
        'Audit': { damage: 8, riderDamage: 2 },
        'The Books': { ward: 6, riderWard: 3 },
        'Distrain': { damage: 6, riderDamage: 3 },
        'Call the Note': { riderDamage: 4 },
        'Foreclose': { riderWard: 4 },
        'Every Lamp\'s Debt': { damage: 16, riderDamage: 6 },
    },
} as const;

/** One searched setting: factors on the base VITAE and on every base damage and WARD digit. */
export interface BossSetting {
    vitae: number;
    digits: number;
}

/** The settings searched: VITAE 0.45 to 0.8 of the base by 0.05, digits 3 to 5 times it by a quarter. */
export const BOSS_GRID: readonly BossSetting[] = Array.from({ length: 8 }, (_, i) => (45 + 5 * i) / 100)
    .flatMap(vitae => Array.from({ length: 9 }, (_, j) => ({ vitae, digits: 3 + j / 4 })));

/** The setting the Act Boss is shipped at: the search's pick. */
export const BOSS_PICK: BossSetting = { vitae: 0.65, digits: 3.75 };

/** The seeds the search reads, as offsets from the first: far enough apart that no fight repeats. */
export const SEARCH_SEED_OFFSETS: readonly number[] = [0, 1000];

/** Runs per cell of the search. */
export const SEARCH_RUNS = 600;

/** The first seed of the search that `BOSS_PICK` is read from. */
export const SEARCH_SEED = 1;

/** Where the full search's result is committed. */
export const SEARCH_RECORD_PATH = path.join(__dirname, 'chapter2-4-enemies.search.json');

const PLAIN_DECK = 'blood-price';
const HALF_DECK = `${PLAIN_DECK}${HALF_UPGRADED_DECK_SUFFIX}`;

/** One fight: a foe at a node, with the level the player brings to it. */
export interface ChapterFight {
    chapter: string;
    nodeId: string;
    foe: ActOneFoe;
    playerLevel: number;
}

/**
 * Every Chapter 2 to 4 fight: each node's foe, or each foe of its elite draw,
 * with the player level the full-clear walk meets the node at.
 */
export function chapterFights(): ChapterFight[] {
    const ledger = act1FightLedger();
    const { fightLevels } = walkAct1(ledger);
    const levelAt = new Map(ledger.map((f, i) => [f.nodeId, fightLevels[i]!]));
    return CHAPTERS.flatMap(({ name, foes, draws }) => {
        const nodes = [...new Set([...Object.keys(foes), ...Object.keys(draws)])]
            .sort((a, b) => Number(a.split('-')[1]) - Number(b.split('-')[1]));
        return nodes.flatMap(nodeId => (draws[nodeId] ?? [foes[nodeId]!]).map(foe => ({
            chapter: name, nodeId, foe, playerLevel: levelAt.get(nodeId)!,
        })));
    });
}

export function stage(foe: ActOneFoe, level: number = foe.level): Enemy {
    return scaleEnemyToLevel(sourceAtTier(ENEMY_REGISTRY[foe.slug as EnemySlug], foe.difficulty), level);
}

export function fighter(level: number, spread: StatSpread, deck: MeasuredDeckList): Character {
    const fresh = createCharacter({
        name: 'Measured', level, baseStats: stageStats(level, spread), knownCards: [...new Set(deck.cards)],
    });
    return deck.worn === 'grey-pair' ? wearGreyPair(fresh) : fresh;
}

export function harness(player: Character, enemy: Enemy, deck: MeasuredDeckList, runs: number, seed: number) {
    return simulateHazardPatternCombatDetailed({
        player, enemy, runs, startSeed: seed, policy: 'greedy', deck: [...deck.cards],
    }).stats;
}

/** One deck against one fight. */
export interface ChapterCell {
    deck: string;
    winRate: number;
    lowestVitaeP10: number;
    /** Mean player turns over the won fights; NaN when none was won. */
    turnsToKill: number;
    /** Share of fights that entered each of the foe's phases, in order. */
    phaseShares: number[];
}

export interface ChapterRow extends ChapterFight {
    cells: ChapterCell[];
}

/** Measures every fight for every measured deck, the foe's VITAE times `multiplier`. */
export function chapterRows(runs: number, seed: number, multiplier: number, fights: readonly ChapterFight[] = chapterFights()): ChapterRow[] {
    return fights.map(fight => {
        const staged = stage(fight.foe);
        const enemy = scaleEnemyVitae(staged, multiplier);
        const cells = measuredDecks().map(deck => {
            const player = fighter(fight.playerLevel, 'even', deck);
            const stats = harness(player, enemy, deck, runs, seed);
            const pacing = simulatePacing({
                player, enemy: staged, deck: deck.cards, policy: 'witness', runs, startSeed: seed,
                enemyHpMultiplier: multiplier,
            });
            return {
                deck: deck.id,
                winRate: stats.winRate,
                lowestVitaeP10: stats.lowestVitaeFractionP10,
                turnsToKill: pacing.meanTurnsWon,
                phaseShares: Array.from({ length: staged.phases?.length ?? 1 }, (_, k) => pacing.phaseShares[k] ?? 0),
            };
        });
        return { ...fight, cells };
    });
}

function retunedMove(move: EnemyMove, digits: number): EnemyMove {
    const base: { damage?: number; ward?: number; riderDamage?: number; riderWard?: number } | undefined =
        BOSS_BASE.moves[move.name as keyof typeof BOSS_BASE.moves];
    if (!base) return move;
    const at = (n: number) => Math.round(n * digits);
    const rider = move.rider && {
        ...move.rider,
        ...(base.riderDamage === undefined ? {} : { damage: at(base.riderDamage) }),
        ...(base.riderWard === undefined ? {} : { ward: at(base.riderWard) }),
    } as EnemyMove['rider'];
    return {
        ...move,
        ...(base.damage === undefined ? {} : { damage: at(base.damage) }),
        ...(base.ward === undefined ? {} : { ward: at(base.ward) }),
        ...(rider ? { rider } : {}),
    };
}

/** The Act Boss's library entry with a setting's VITAE and digits (its move text is left as it is). */
export function retunedBoss(setting: BossSetting): Enemy {
    const source = ENEMY_REGISTRY.creditor;
    const vitae = Math.round(BOSS_BASE.vitae * setting.vitae);
    return {
        ...source,
        health: vitae,
        maxHealth: vitae,
        phases: source.phases!.map(phase => ({
            ...phase,
            ...(phase.danger ? { danger: retunedMove(phase.danger, setting.digits) } : {}),
            moves: phase.moves.map(m => retunedMove(m, setting.digits)),
        })),
    };
}

/** The two Blood Price win rates against the Act Boss on one seed. */
export interface BossRates {
    plain: number;
    half: number;
}

/** One searched setting and what it measures, one entry per seed. */
export interface SearchRow extends BossSetting {
    seeds: BossRates[];
}

function bossFight(): ChapterFight {
    return chapterFights().find(f => f.nodeId === ACT_BOSS_NODE)!;
}

/** The two Blood Price decks against one staged Act Boss, at the even spread. */
function bloodPriceRates(enemy: Enemy, playerLevel: number, runs: number, seed: number): BossRates {
    const [plain, half] = [PLAIN_DECK, HALF_DECK].map(id => measuredDecks().find(d => d.id === id)!);
    const rate = (deck: MeasuredDeckList) => harness(fighter(playerLevel, 'even', deck), enemy, deck, runs, seed).winRate;
    return { plain: rate(plain!), half: rate(half!) };
}

/** Measures settings at the node's level, the foe's VITAE times `multiplier`. */
export function bossSearch(
    runs: number, seeds: readonly number[], multiplier: number, settings: readonly BossSetting[] = BOSS_GRID,
): SearchRow[] {
    const boss = bossFight();
    return settings.map(setting => {
        const enemy = scaleEnemyVitae(scaleEnemyToLevel(retunedBoss(setting), boss.foe.level), multiplier);
        return { ...setting, seeds: seeds.map(seed => bloodPriceRates(enemy, boss.playerLevel, runs, seed)) };
    });
}

/** How far one seed's rates are from the band, in win rate: 0 when they give it. */
export function bandShortfall(rates: BossRates): number {
    const halfShort = rates.half > BOSS_BAND.halfAbove ? 0 : BOSS_BAND.halfAbove - rates.half + 1e-9;
    return halfShort + Math.max(0, rates.plain - BOSS_BAND.plainAtMost);
}

/** A setting's shortfall on its worst seed. */
export function worstShortfall(row: SearchRow): number {
    return Math.max(...row.seeds.map(bandShortfall));
}

/** The first setting with the smallest worst-seed shortfall: in the band, or the nearest to it. */
export function nearestBandSetting(rows: readonly SearchRow[]): SearchRow {
    return rows.reduce((best, row) => (worstShortfall(row) < worstShortfall(best) - 1e-6 ? row : best));
}

/** The full search as it is committed: what was run, and every setting's rates in grid order. */
export interface SearchRecord {
    runs: number;
    seeds: number[];
    multiplier: number;
    rows: SearchRow[];
}

/** The record's JSON, one setting per line. */
export function serializeSearchRecord({ rows, ...head }: SearchRecord): string {
    const lines = rows.map(row => `    ${JSON.stringify(row)}`).join(',\n');
    return `${JSON.stringify(head).slice(0, -1)},"rows":[\n${lines}\n]}\n`;
}

/** The search over the whole grid, at the app's VITAE. */
function fullSearch(runs: number, seed: number): SearchRecord {
    const seeds = SEARCH_SEED_OFFSETS.map(k => seed + k);
    const multiplier = LIVE_ENCOUNTER_ENEMY_HP_MULTIPLIER;
    return { runs, seeds, multiplier, rows: bossSearch(runs, seeds, multiplier) };
}

const pct = (x: number): string => `${Math.round(x * 100)}%`;
const pct1 = (x: number): string => `${(x * 100).toFixed(1)}%`;
const num = (x: number): string => (Number.isNaN(x) ? 'n/a' : x.toFixed(1));

function label(r: ChapterRow): string {
    const actBoss = ENEMY_REGISTRY[r.foe.slug as EnemySlug].actBoss ? ' (Act Boss)' : r.foe.isBoss ? ' (lord)' : '';
    return `${r.nodeId}/${r.foe.slug}${actBoss} | L${r.playerLevel} v L${r.foe.level}`;
}

function tables(rows: readonly ChapterRow[]): string[] {
    const decks = measuredDecks().map(d => d.id);
    const head = [`| fight | level | ${decks.join(' | ')} |`, `|---|---|${decks.map(() => '---').join('|')}|`];
    return CHAPTERS.flatMap(({ name }) => {
        const mine = rows.filter(r => r.chapter === name);
        return [
            `### ${name}`,
            '',
            'Turns to kill / lowest-VITAE p10 / win rate.',
            '',
            ...head,
            ...mine.map(r => `| ${label(r)} | ${r.cells.map(c => `${num(c.turnsToKill)} t / ${c.lowestVitaeP10.toFixed(2)} / ${pct(c.winRate)}`).join(' | ')} |`),
            '',
            'Share of fights entering each HP phase, phase 1 first.',
            '',
            ...head,
            ...mine.map(r => `| ${label(r)} | ${r.cells.map(c => c.phaseShares.map(pct).join(' · ')).join(' | ')} |`),
            '',
        ];
    });
}

/** The settings the table prints: the nearest, and the shipped one if it is not among them. */
function shownSettings(rows: readonly SearchRow[]): SearchRow[] {
    const sorted = [...rows].sort((a, b) => worstShortfall(a) - worstShortfall(b));
    const shown = sorted.slice(0, 10);
    const pick = sorted.find(r => isPick(r));
    return pick && !shown.includes(pick) ? [...shown, pick] : shown;
}

function isPick(s: BossSetting): boolean {
    return s.vitae === BOSS_PICK.vitae && s.digits === BOSS_PICK.digits;
}

function searchTable(live: readonly SearchRow[], measured: readonly SearchRow[], seeds: readonly number[]): string[] {
    const head = seeds.flatMap(s => [`plain, live VITAE, seed ${s}`, `half-upgraded, live VITAE, seed ${s}`]);
    const tail = ['plain, measured VITAE', 'half-upgraded, measured VITAE'];
    return [
        `| VITAE x | digits x | ${head.join(' | ')} | worst shortfall | ${tail.join(' | ')} |`,
        `|---|---|${head.map(() => '---').join('|')}|---|---|---|`,
        ...shownSettings(live).map(r => {
            const m = measured.find(x => x.vitae === r.vitae && x.digits === r.digits)!.seeds[0]!;
            const cells = r.seeds.flatMap(x => [pct1(x.plain), pct1(x.half)]).join(' | ');
            return `| ${r.vitae}${isPick(r) ? ' (shipped)' : ''} | ${r.digits} | ${cells} | ${(worstShortfall(r) * 100).toFixed(1)} | ${pct(m.plain)} | ${pct(m.half)} |`;
        }),
    ];
}

/** The Act Boss at its pinned level for the three stat spreads. */
function bossSpreadTable(runs: number, seed: number, multiplier: number): string[] {
    const boss = bossFight();
    const enemy = scaleEnemyVitae(stage(boss.foe), multiplier);
    const decks = measuredDecks();
    return [
        `| spread | ${decks.map(d => d.id).join(' | ')} |`,
        `|---|${decks.map(() => '---').join('|')}|`,
        ...MEASURED_SPREADS.map(spread => `| ${spread} | ${decks.map(d => pct(harness(fighter(boss.playerLevel, spread, d), enemy, d, runs, seed).winRate)).join(' | ')} |`),
    ];
}

/** The report's markdown. */
export function renderReport(o: { runs: number; seed: number; commit: string; date: string }, record: SearchRecord): string {
    const fights = chapterFights();
    const boss = fights.find(f => f.nodeId === ACT_BOSS_NODE)!;
    const live = LIVE_ENCOUNTER_ENEMY_HP_MULTIPLIER;
    const { seeds, rows: search } = record;
    const measured = bossSearch(record.runs, [o.seed], 1, shownSettings(search));
    const best = nearestBandSetting(search);
    const pick = search.find(isPick)!;
    const rates = (r: SearchRow) => r.seeds.map((x, i) => `seed ${seeds[i]}: plain ${pct1(x.plain)}, half-upgraded ${pct1(x.half)}`).join('; ');
    const staged = stage(boss.foe);
    const lords = fights.filter(f => f.foe.isBoss).map(f => `${f.foe.slug} L${f.playerLevel} v L${f.foe.level}`);
    return [
        '# Chapters 2 to 4 enemies: the tuning table',
        '',
        '<!-- Generated by axiomancer-mechanics/src/CLI/chapter2-4-enemies.cli.ts; do not edit. -->',
        '',
        `> measured at ${o.commit}, ${o.date}, ${o.runs} runs per cell (the Act Boss search: ${record.runs}), seed ${o.seed}`,
        '',
        'Every Charcoal Wood, Beacon Crags and Lantern Deep fight at its node\'s level, both foes of each elite node',
        'included, against the measured decks. A measurement, not a gate, and not a licence to tune cards. Cite it',
        'with its commit.',
        '',
        '## How to read it',
        '',
        '- The player is the level a full clear brings to the node, an even stat spread, the grey pair worn (`grey+bare` wears nothing), playing the greedy witness.',
        '- Turns to kill is the mean player turns over the fights the deck won (`n/a`: it won none). Lowest-VITAE p10 is the low one fight in ten reaches, as a share of max VITAE.',
        `- "Measured VITAE" is the foe's VITAE as the measured report plays it. "Live VITAE" is that times ${live}, what the app stages; the Act Boss's band is read there.`,
        '- Sampled deck families are left out. Mercy checks are answered as the witness answers them.',
        '',
        '## The Act Boss\'s numbers',
        '',
        `The band: \`${HALF_DECK}\` wins more than ${pct(BOSS_BAND.halfAbove)} and \`${PLAIN_DECK}\` wins ${pct(BOSS_BAND.plainAtMost)} or less, at the even spread and live VITAE.`,
        `The node is pinned at L${boss.foe.level}, the player's level there. Searched ${BOSS_GRID.length} settings, factors on his first VITAE (${BOSS_BASE.vitae} at library level) and on every damage and WARD digit, each on seeds ${seeds.join(' and ')}. A setting's shortfall is read on its worst seed.`,
        '',
        worstShortfall(best) === 0
            ? `**A setting gives the band on every searched seed:** VITAE x${best.vitae}, digits x${best.digits} (${rates(best)}).`
            : `**No searched setting gives the band on both seeds.** The nearest is VITAE x${best.vitae}, digits x${best.digits} (${rates(best)}).`,
        `He is shipped at VITAE x${pick.vitae}, digits x${pick.digits}: ${Math.round(BOSS_BASE.vitae * pick.vitae)} VITAE at library level, ${staged.maxHealth} as staged, ${staged.maxHealth * live} in the app.`,
        '',
        ...searchTable(search, measured, seeds),
        '',
        `### Win rate at L${boss.foe.level} by stat spread (live VITAE)`,
        '',
        ...bossSpreadTable(o.runs, o.seed, live),
        '',
        `### Win rate at L${boss.foe.level} by stat spread (measured VITAE)`,
        '',
        ...bossSpreadTable(o.runs, o.seed, 1),
        '',
        '## The lords against the player\'s level',
        '',
        `Each lord sits at the level a full clear brings to his door: ${lords.join('; ')}.`,
        '',
        '## At measured VITAE',
        '',
        ...tables(chapterRows(o.runs, o.seed, 1, fights)),
        '## At live VITAE',
        '',
        ...tables(chapterRows(o.runs, o.seed, live, fights)),
    ].join('\n');
}

function arg(name: string, fallback: string): string {
    const hit = process.argv.find(a => a.startsWith(`--${name}=`));
    return hit ? hit.slice(name.length + 3) : fallback;
}

function main(): void {
    const seed = Number(arg('seed', String(SEARCH_SEED)));
    const record = fullSearch(Number(arg('search-runs', String(SEARCH_RUNS))), seed);
    const md = renderReport({
        runs: Number(arg('runs', '300')),
        seed,
        commit: arg('commit', 'working tree'),
        date: new Date().toISOString().slice(0, 10),
    }, record);
    const out = arg('write', '');
    if (!out) {
        process.stdout.write(md);
        return;
    }
    fs.writeFileSync(path.resolve(out), md);
    // Only the search `BOSS_PICK` is read from may replace the committed record.
    if (record.runs === SEARCH_RUNS && seed === SEARCH_SEED) fs.writeFileSync(SEARCH_RECORD_PATH, serializeSearchRecord(record));
}

if (require.main === module) main();
