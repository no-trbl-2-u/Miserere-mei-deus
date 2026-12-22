/**
 * Chapters 2 to 4 tuning table: every Charcoal Wood, Beacon Crags and Lantern
 * Deep fight at its node's level, against the measured decks, and the level
 * sweep that sets the Act Boss's.
 *
 * Usage:
 *   npm run chapter2-4-enemies -w axiomancer-mechanics
 *   npm run chapter2-4-enemies -w axiomancer-mechanics -- [--runs=300] [--seed=1] [--commit=<sha>] [--write=<path>]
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
import type { Enemy } from '../Enemy/types';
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

/** The win rates the Act Boss's level is set by: half-upgraded above the first, plain at or below the second. */
export const BOSS_BAND = { halfAbove: 0.5, plainAtMost: 0.25 } as const;

/** The levels searched for the Act Boss. */
export const SWEEP_LEVELS: readonly number[] = Array.from({ length: 69 }, (_, i) => 22 + i);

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

function stage(foe: ActOneFoe, level: number = foe.level): Enemy {
    return scaleEnemyToLevel(sourceAtTier(ENEMY_REGISTRY[foe.slug as EnemySlug], foe.difficulty), level);
}

function fighter(level: number, spread: StatSpread, deck: MeasuredDeckList): Character {
    const fresh = createCharacter({
        name: 'Measured', level, baseStats: stageStats(level, spread), knownCards: [...new Set(deck.cards)],
    });
    return deck.worn === 'grey-pair' ? wearGreyPair(fresh) : fresh;
}

function harness(player: Character, enemy: Enemy, deck: MeasuredDeckList, runs: number, seed: number) {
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
    /** Share of fights that entered each of the foe's phases, phase 1 first. */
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

/** The two Blood Price win rates against the Act Boss at one level. */
export interface SweepRow {
    level: number;
    plain: number;
    half: number;
}

/** Sweeps the Act Boss's level at the even spread. */
export function bossSweep(runs: number, seed: number, multiplier: number, levels: readonly number[] = SWEEP_LEVELS): SweepRow[] {
    const boss = chapterFights().find(f => f.nodeId === ACT_BOSS_NODE)!;
    const [plain, half] = [PLAIN_DECK, HALF_DECK].map(id => measuredDecks().find(d => d.id === id)!);
    return levels.map(level => {
        const enemy = scaleEnemyVitae(stage(boss.foe, level), multiplier);
        const rate = (deck: MeasuredDeckList) => harness(fighter(boss.playerLevel, 'even', deck), enemy, deck, runs, seed).winRate;
        return { level, plain: rate(plain!), half: rate(half!) };
    });
}

/** How far a level is from the band, in win rate: 0 when it gives the band. */
export function bandShortfall(row: SweepRow): number {
    const halfShort = row.half > BOSS_BAND.halfAbove ? 0 : BOSS_BAND.halfAbove - row.half + 1e-9;
    return halfShort + Math.max(0, row.plain - BOSS_BAND.plainAtMost);
}

/** The lowest level with the smallest shortfall: the band's level, or the nearest to it. */
export function nearestBandLevel(rows: readonly SweepRow[]): SweepRow {
    return rows.reduce((best, row) => (bandShortfall(row) < bandShortfall(best) - 1e-6 ? row : best));
}

const pct = (x: number): string => `${Math.round(x * 100)}%`;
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

/** The levels the table prints: the ends, every tenth and the six either side of the pick. */
function shownLevels(measured: readonly SweepRow[]): SweepRow[] {
    const best = nearestBandLevel(measured).level;
    return measured.filter(r => r.level % 10 === 0 || r.level === 22 || Math.abs(r.level - best) <= 6);
}

function sweepTable(measured: readonly SweepRow[], live: readonly SweepRow[]): string[] {
    const best = nearestBandLevel(measured).level;
    const shown = shownLevels(measured);
    return [
        '| level | plain, measured VITAE | half-upgraded, measured VITAE | shortfall | plain, live VITAE | half-upgraded, live VITAE |',
        '|---|---|---|---|---|---|',
        ...shown.map(r => {
            const l = live.find(x => x.level === r.level)!;
            return `| ${r.level}${r.level === best ? ' (nearest)' : ''} | ${pct(r.plain)} | ${pct(r.half)} | ${Math.round(bandShortfall(r) * 100)} | ${pct(l.plain)} | ${pct(l.half)} |`;
        }),
    ];
}

/** The Act Boss at its pinned level for the three stat spreads. */
function bossSpreadTable(runs: number, seed: number): string[] {
    const boss = chapterFights().find(f => f.nodeId === ACT_BOSS_NODE)!;
    const enemy = stage(boss.foe);
    const decks = measuredDecks();
    return [
        `| spread | ${decks.map(d => d.id).join(' | ')} |`,
        `|---|${decks.map(() => '---').join('|')}|`,
        ...MEASURED_SPREADS.map(spread => `| ${spread} | ${decks.map(d => pct(harness(fighter(boss.playerLevel, spread, d), enemy, d, runs, seed).winRate)).join(' | ')} |`),
    ];
}

/** The report's markdown. */
export function renderReport(o: { runs: number; seed: number; commit: string; date: string }): string {
    const fights = chapterFights();
    const boss = fights.find(f => f.nodeId === ACT_BOSS_NODE)!;
    const live = LIVE_ENCOUNTER_ENEMY_HP_MULTIPLIER;
    const sweep = bossSweep(o.runs, o.seed, 1);
    const sweepLive = bossSweep(o.runs, o.seed, live, shownLevels(sweep).map(r => r.level));
    const best = nearestBandLevel(sweep);
    const inBand = bandShortfall(best) === 0;
    const lords = fights.filter(f => f.foe.isBoss).map(f => `${f.foe.slug} L${f.playerLevel} v L${f.foe.level}`);
    return [
        '# Chapters 2 to 4 enemies: the tuning table',
        '',
        '<!-- Generated by axiomancer-mechanics/src/CLI/chapter2-4-enemies.cli.ts; do not edit. -->',
        '',
        `> measured at ${o.commit}, ${o.date}, ${o.runs} runs per cell, seed ${o.seed}`,
        '',
        'Every Charcoal Wood, Beacon Crags and Lantern Deep fight at its node\'s level, both foes of each elite node',
        'included, against the measured decks. A measurement, not a gate, and not a licence to tune cards. Cite it',
        'with its commit.',
        '',
        '## How to read it',
        '',
        '- The player is the level a full clear brings to the node, an even stat spread, the grey pair worn (`grey+bare` wears nothing), playing the greedy witness.',
        '- Turns to kill is the mean player turns over the fights the deck won (`n/a`: it won none). Lowest-VITAE p10 is the low one fight in ten reaches, as a share of max VITAE.',
        `- "Measured VITAE" is the foe's VITAE as the measured report plays it (and as the band below is read). "Live VITAE" is that times ${live}, what the app stages.`,
        '- Sampled deck families are left out. Mercy checks are answered as the witness answers them.',
        '',
        '## The Act Boss\'s level',
        '',
        `The band: \`${HALF_DECK}\` wins more than ${pct(BOSS_BAND.halfAbove)} and \`${PLAIN_DECK}\` wins ${pct(BOSS_BAND.plainAtMost)} or less, at the even spread and measured VITAE.`,
        `Searched levels ${SWEEP_LEVELS[0]} to ${SWEEP_LEVELS[SWEEP_LEVELS.length - 1]}, the player at L${boss.playerLevel}. ${inBand
            ? `The lowest level that gives the band is **L${best.level}**.`
            : `**No level gives the band.** The nearest (smallest total shortfall, lowest level on a tie) is **L${best.level}**: plain ${pct(best.plain)}, half-upgraded ${pct(best.half)}.`}`,
        `The node is pinned at L${boss.foe.level}.`,
        '',
        ...sweepTable(sweep, sweepLive),
        '',
        `### Win rate at L${boss.foe.level} by stat spread (measured VITAE)`,
        '',
        ...bossSpreadTable(o.runs, o.seed),
        '',
        '## The lords against the player\'s level',
        '',
        `The level bands were set for a player arriving at about 18, 20 and 21. Raising the foes' levels raised the XP they pay, so a full clear now arrives higher: ${lords.join('; ')}.`,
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
    const md = renderReport({
        runs: Number(arg('runs', '300')),
        seed: Number(arg('seed', '1')),
        commit: arg('commit', 'working tree'),
        date: new Date().toISOString().slice(0, 10),
    });
    const out = arg('write', '');
    if (out) fs.writeFileSync(path.resolve(out), md);
    else process.stdout.write(md);
}

if (require.main === module) main();
