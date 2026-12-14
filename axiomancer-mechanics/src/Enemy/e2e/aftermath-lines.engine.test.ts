/**
 * Per-foe aftermath narrative lines.
 *
 * Pins the registration shape (`finalBlowLines` + `causeLines` on the
 * authored set; `mercyLines` on every normal foe);
 * voice signatures spot-checked on the Float-Eye;
 * the Sandbag_01 regression pins that the fields stay strictly undefined
 * for the un-authored test sandbox so the consumer-side fallback path
 * stays intact.
 *
 * The 'every roster entry carries finalBlowLines + causeLines' test below
 * sweeps the full `EnemyLibrary` (not a hand-picked subset) so a future
 * enemy landing without aftermath prose fails CI immediately.
 */
import { describe, it, expect } from 'vitest';
import { EnemyLibrary } from '../enemy.library';
import { initializeCombatEncounter, processBetweenPhases } from '../../Combat/combat.engine';
import { deepClone } from '../../Utils';
import { Player } from '../../Character/characters.mock';
import { createGameStore } from '../../Game/store';
import { nullAdapter } from '../../Game/persistence/null.adapter';
import {
    // A spare story: its flag; its older journal and final lines were removed (177.31).
    GreenJelly,
    // Sweep — finalBlowLines + causeLines.
    FloatEye,
    DeathBeholder,
    // Un-authored regression — test sandbox.
    Sandbag_01,
} from '../enemy.library';

describe('per-foe aftermath narrative lines (art-driven roster)', () => {
    const withStory = [GreenJelly];
    const sweepOnly = [FloatEye, DeathBeholder];
    const authored = [...withStory, ...sweepOnly];

    // The older lore of two foes was removed (177.31, T 2026-12-09, call #11): their
    // final lines, and their journals, are written with the enemy sessions (134.5).
    const NO_FINAL_BLOW_YET = new Set([GreenJelly.id, DeathBeholder.id]);

    it('the Green Jelly and the Death Beholder carry no older lore (177.31)', () => {
        for (const enemy of [GreenJelly, DeathBeholder]) {
            expect(enemy.finalBlowLines, `${enemy.id} finalBlowLines`).toBeUndefined();
            expect(enemy.journalEntry, `${enemy.id} journalEntry`).toBeUndefined();
        }
        for (const stage of DeathBeholder.stages ?? []) {
            expect(stage.text, `stage ${stage.name} text`).toBeUndefined();
        }
        expect(GreenJelly.description).toMatch(/jelly/i);
        expect(DeathBeholder.description).toMatch(/^An eye that outlived its seeing/);
    });

    it('a stage with no text enters as a stage-entered event with empty text (the `text ?? \'\'` fallback)', () => {
        const enemy = deepClone(DeathBeholder);
        expect(enemy.stages?.length).toBeGreaterThan(0);
        // Every stage fires at round 1, so the first boundary enters one.
        enemy.stages = enemy.stages!.map(stage => ({ ...stage, at: { round: 1 } }));
        const base = initializeCombatEncounter(deepClone(Player), enemy, undefined, 7);
        const { events } = processBetweenPhases(base);
        const entered = events.filter(e => e.kind === 'stage-entered');
        expect(entered).toHaveLength(1);
        expect(entered[0]).toMatchObject({ kind: 'stage-entered', enemyId: enemy.id, name: enemy.stages![0].name, text: '' });
    });

    it('all authored enemies carry finalBlowLines + causeLines shape', () => {
        for (const enemy of authored) {
            if (!NO_FINAL_BLOW_YET.has(enemy.id)) {
                expect(enemy.finalBlowLines, `${enemy.id} finalBlowLines`).toBeDefined();
                expect(enemy.finalBlowLines!.brutal).toMatch(/\S/);
                expect(enemy.finalBlowLines!.quiet).toMatch(/\S/);
                expect(enemy.finalBlowLines!.ironic).toMatch(/\S/);
            }

            expect(enemy.causeLines, `${enemy.id} causeLines`).toBeDefined();
            expect(enemy.causeLines!.brutal).toMatch(/\S/);
            expect(enemy.causeLines!.broken).toMatch(/\S/);
            expect(enemy.causeLines!.quiet).toMatch(/\S/);
        }
    });

    // Chapter 1's new normals ship with their one-line description only (the EN1
    // brief, "Prose"); the board falls back to its own lines until T writes theirs.
    const DESCRIPTION_ONLY = new Set([
        'enemy-gallows-crow', 'enemy-net-mender', 'enemy-crane-hook',
        'enemy-brine-widow', 'enemy-lamprey-knot', 'enemy-curfew-ringer',
        'enemy-wreck-picker', 'enemy-smokehouse-gutter', 'enemy-tithe-collector',
        'enemy-cave-choir',
        'enemy-lamplighter', 'enemy-wrecker',
        'enemy-toll-keeper', 'enemy-tide-gate',
        // Chapter 1's recast faces (EN3a, T 2026-11-06, question 4): each
        // ships with its one drafted description and no aftermath prose, the
        // same way the stand-ins above do. The normals still carry a Spare
        // and a Finish line — the mercy check is gameplay, not voice.
        'enemy-quay-crab', 'enemy-coralback', 'enemy-saltwick-swarm',
        'enemy-bilge-stalker', 'enemy-wreckmaster', 'enemy-saint-beneath',
    ]);

    it('Chapter 1\'s description-only foes carry no aftermath prose yet', () => {
        for (const id of DESCRIPTION_ONLY) {
            const enemy = EnemyLibrary.find(e => e.id === id);
            expect(enemy, id).toBeDefined();
            expect(enemy!.finalBlowLines, id).toBeUndefined();
            expect(enemy!.causeLines, id).toBeUndefined();
        }
    });

    it('every other EnemyLibrary entry carries finalBlowLines + causeLines (full-roster regression guard)', () => {
        for (const enemy of EnemyLibrary.filter(e => !DESCRIPTION_ONLY.has(e.id))) {
            if (!NO_FINAL_BLOW_YET.has(enemy.id)) {
                expect(enemy.finalBlowLines, `${enemy.id} finalBlowLines`).toBeDefined();
                expect(enemy.finalBlowLines!.brutal).toMatch(/\S/);
                expect(enemy.finalBlowLines!.quiet).toMatch(/\S/);
                expect(enemy.finalBlowLines!.ironic).toMatch(/\S/);
            }

            expect(enemy.causeLines, `${enemy.id} causeLines`).toBeDefined();
            expect(enemy.causeLines!.brutal).toMatch(/\S/);
            expect(enemy.causeLines!.broken).toMatch(/\S/);
            expect(enemy.causeLines!.quiet).toMatch(/\S/);
        }
    });

    it('no roster aftermath line uses the archaic thee/thou/thy/thine/ye register (DELIVERY_REGISTER.md)', () => {
        const archaic = /\b(thee|thou|thy|thine|ye)\b/i;
        for (const enemy of EnemyLibrary) {
            const lines = [
                ...(enemy.finalBlowLines ? Object.values(enemy.finalBlowLines) : []),
                ...(enemy.causeLines ? Object.values(enemy.causeLines) : []),
                ...(enemy.mercyLines ? Object.values(enemy.mercyLines) : []),
            ];
            for (const line of lines) {
                expect(line, `${enemy.id}: "${line}"`).not.toMatch(archaic);
            }
        }
    });

    it('every difficulty normal foe has a Spare and a Finish line, and no other foe has either', () => {
        // The library has no normal foe outside the approved table, so none is exempt.
        // A new normal foe without both lines fails here.
        const NO_APPROVED_LINE = new Set<string>();
        const normals = EnemyLibrary.filter(e => e.difficulty === 'normal' && !NO_APPROVED_LINE.has(e.id));
        expect(normals.length).toBeGreaterThan(0);
        for (const enemy of normals) {
            expect(enemy.mercyLines?.spare, `${enemy.id} Spare line`).toMatch(/\S/);
            expect(enemy.mercyLines?.finish, `${enemy.id} Finish line`).toMatch(/\S/);
        }
        for (const enemy of EnemyLibrary.filter(e => e.difficulty !== 'normal')) {
            expect(enemy.mercyLines, `${enemy.id} mercyLines should be absent`).toBeUndefined();
        }
    });

    it('sparing a foe with a spare story sets its flag (and unlocks its journal entry, when it has one), and finishing it does neither', () => {
        const withSpareStory = EnemyLibrary.filter(e => e.spareStory);
        expect(withSpareStory.map(e => e.id)).toContain(GreenJelly.id);
        for (const enemy of withSpareStory) {
            const fight = (spared: boolean) => {
                const store = createGameStore(nullAdapter);
                store.getState().startCombat({ ...enemy, difficulty: 'normal' });
                const report = store.getState().endCombat('victory', undefined, { spared });
                return { state: store.getState(), report };
            };
            const spared = fight(true);
            expect(spared.state.flags, `${enemy.id} flag`).toContain(enemy.spareStory!.flagSet);
            if (enemy.journalEntry) {
                expect(spared.state.codex.unlockedEntries, `${enemy.id} entry`).toContain(enemy.journalEntry.id);
                expect(spared.report.journalEntryUnlocked?.title, `${enemy.id} title`).toBe(enemy.journalEntry.title);
            }

            const finished = fight(false);
            expect(finished.state.flags, `${enemy.id} flag on finish`).not.toContain(enemy.spareStory!.flagSet);
            if (enemy.journalEntry) expect(finished.state.codex.unlockedEntries).not.toContain(enemy.journalEntry.id);
        }
    });

    it('un-authored enemies (Sandbag_01 — test sandbox per Phase 74 D1) have all three fields undefined', () => {
        expect(Sandbag_01.finalBlowLines).toBeUndefined();
        expect(Sandbag_01.mercyLines).toBeUndefined();
        expect(Sandbag_01.causeLines).toBeUndefined();
    });

    // Engine does NO variant selection between the three slots. The variant
    // pick lives entirely on the consumer (mobile presenter, CLI, etc.) based
    // on the outcome shape. This case documents the intended consumption
    // pattern with an inline mock-consumer helper.
    it('consumer-side variant selection — mock pickFinalBlowVariant pattern', () => {
        const pickFinalBlowVariant = (report: {
            overkillRatio?: number;
            sourceIsSelf?: boolean;
        }): 'brutal' | 'quiet' | 'ironic' => {
            if (report.sourceIsSelf) return 'ironic';
            if (report.overkillRatio !== undefined && report.overkillRatio >= 2) return 'brutal';
            return 'quiet';
        };

        // Drive each variant against Float-Eye's authored lines.
        expect(FloatEye.finalBlowLines![pickFinalBlowVariant({ overkillRatio: 3 })])
            .toMatch(/does not reopen/); // brutal
        expect(FloatEye.finalBlowLines![pickFinalBlowVariant({ overkillRatio: 1 })])
            .toMatch(/blinks once/);     // quiet
        expect(FloatEye.finalBlowLines![pickFinalBlowVariant({ sourceIsSelf: true })])
            .toMatch(/disagreed/);       // ironic
    });
});
