/**
 * Per-foe aftermath narrative lines.
 *
 * Pins the registration shape: every foe carries a description, a journal,
 * `finalBlowLines` and `causeLines`, and every foe the mercy check can ask
 * about (a normal or an elite) a mercy entry and `mercyLines`;
 * voice signatures spot-checked on the Float-Eye;
 * the Sandbag_01 regression pins that the fields stay strictly undefined
 * for the un-authored test sandbox so the consumer-side fallback path
 * stays intact.
 *
 * The full-roster guard below sweeps the whole `EnemyLibrary` (not a
 * hand-picked subset) so a future foe landing without its text fails CI.
 */
import { describe, it, expect } from 'vitest';
import { EnemyLibrary } from '../enemy.library';
import { createGameStore } from '../../Game/store';
import { initializeCombatEncounter, processBetweenPhases } from '../../Combat/combat.engine';
import { Player } from '../../Character/characters.mock';
import { deepClone } from '../../Utils';
import { canAskMercy } from '../../Combat/combat.mercy-check';
import { nullAdapter } from '../../Game/persistence/null.adapter';
import { GreenJelly, FloatEye, DeathBeholder, Sandbag_01 } from '../enemy.library';

describe('per-foe aftermath narrative lines (art-driven roster)', () => {
    it('the Death Beholder keeps its description and its stages carry no text', () => {
        for (const stage of DeathBeholder.stages ?? []) {
            expect(stage.text, `stage ${stage.name} text`).toBeUndefined();
        }
        expect(GreenJelly.description).toMatch(/jelly/i);
        expect(DeathBeholder.description).toMatch(/^An eye that outlived its seeing/);
    });

    it('a stage with no text still enters: processBetweenPhases emits stage-entered with an empty line, not undefined', () => {
        const foe = {
            ...deepClone(FloatEye),
            phases: undefined,
            stages: [{ at: { round: 1 }, name: 'THE QUIET TURN' }],
        };
        const start = initializeCombatEncounter(deepClone(Player), foe, [], 5);
        const entered = processBetweenPhases(start).events.filter(e => e.kind === 'stage-entered');
        expect(entered).toEqual([
            { kind: 'stage-entered', enemyId: foe.id, name: 'THE QUIET TURN', text: '' },
        ]);
    });

    // Every foe the spec's A7 names: a description, a journal, the regular
    // final-blow lines and the cause lines on every foe; a mercy entry and a
    // Spare/Finish pair on every foe the mercy check can ask about (a normal or
    // an elite, `canAskMercy`). A boss is never spared and carries neither.
    it('every EnemyLibrary foe carries every A7 field (full-roster guard)', () => {
        const missing: string[] = [];
        const has = (v: unknown) => typeof v === 'string' && /\S/.test(v);
        for (const enemy of EnemyLibrary) {
            const need: Array<[string, unknown]> = [
                ['description', enemy.description],
                ['journalEntry.title', enemy.journalEntry?.title],
                ['journalEntry.body', enemy.journalEntry?.body],
                ['finalBlowLines.brutal', enemy.finalBlowLines?.brutal],
                ['finalBlowLines.quiet', enemy.finalBlowLines?.quiet],
                ['finalBlowLines.ironic', enemy.finalBlowLines?.ironic],
                ['causeLines.brutal', enemy.causeLines?.brutal],
                ['causeLines.broken', enemy.causeLines?.broken],
                ['causeLines.quiet', enemy.causeLines?.quiet],
            ];
            if (canAskMercy(enemy)) {
                need.push(
                    ['mercyEntry.title', enemy.mercyEntry?.title],
                    ['mercyEntry.body', enemy.mercyEntry?.body],
                    ['mercyLines.spare', enemy.mercyLines?.spare],
                    ['mercyLines.finish', enemy.mercyLines?.finish],
                );
            }
            for (const [field, value] of need) if (!has(value)) missing.push(`${enemy.id} ${field}`);
        }
        expect(missing).toEqual([]);
    });

    // Foes whose lore speaks of a region lord. Any other cross-mention fails.
    const LORD_MENTIONS = [
        'enemy-curfew-ringer names The Creditor',
        'enemy-wreck-picker names The Creditor',
        'enemy-rimed-climber names The Beaconward',
        'enemy-tallyman names The Creditor',
        'enemy-lampwright names The Creditor',
    ];

    it('no foe\'s lore names another creature, the listed lord mentions aside', () => {
        const short = (name: string) => name.replace(/^The /, '');
        const crossed: string[] = [];
        for (const enemy of EnemyLibrary) {
            const lore = [
                enemy.description,
                ...Object.values(enemy.journalEntry ?? {}),
                ...Object.values(enemy.mercyEntry ?? {}),
                ...Object.values(enemy.finalBlowLines ?? {}),
                ...Object.values(enemy.causeLines ?? {}),
                ...Object.values(enemy.mercyLines ?? {}),
            ].join('\n');
            for (const other of EnemyLibrary) {
                const name = short(other.name);
                if (name === short(enemy.name)) continue;
                if (new RegExp(`\\b${name}\\b`, 'i').test(lore)) crossed.push(`${enemy.id} names ${other.name}`);
            }
        }
        expect(crossed).toEqual(LORD_MENTIONS);
    });

    it('a boss carries no mercy fields: it is never spared', () => {
        const bosses = EnemyLibrary.filter(e => e.difficulty === 'boss');
        expect(bosses.length).toBeGreaterThan(0);
        for (const enemy of bosses) {
            expect(enemy.mercyLines, `${enemy.id} mercyLines`).toBeUndefined();
            expect(enemy.mercyEntry, `${enemy.id} mercyEntry`).toBeUndefined();
        }
    });

    it('no foe repeats a journal or mercy id', () => {
        const ids = EnemyLibrary.flatMap(e => [e.journalEntry?.id, e.mercyEntry?.id]).filter(Boolean);
        expect(new Set(ids).size).toBe(ids.length);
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
            .toMatch(/struck lamp glass/); // brutal
        expect(FloatEye.finalBlowLines![pickFinalBlowVariant({ overkillRatio: 1 })])
            .toMatch(/lid comes down/);   // quiet
        expect(FloatEye.finalBlowLines![pickFinalBlowVariant({ sourceIsSelf: true })])
            .toMatch(/saw it coming/);   // ironic
    });
});
