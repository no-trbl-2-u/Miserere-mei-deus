import { describe, expect, it } from 'vitest';

import { EnemyLibrary } from '../Enemy/enemy.library';
import { scaleRider } from './combat.enemy-riders';
import { enemyMoveText, getThreatSequence, scaleMoveNumber } from './combat.threat';

describe('threat telegraph copy', () => {
    it('prints the hit as "N damage", never "+N", which the game reads as a gain', () => {
        for (const enemy of EnemyLibrary) {
            // A `phases` foe prints T's own line ("Long Look: 6 damage, +2 for ..."),
            // where a "+N" is a bonus on top of the hit, not a gain; the test below pins it.
            if (enemy.phases) continue;
            for (const phase of getThreatSequence(enemy)) {
                const faces = phase.branch ? [phase.branch.then, phase.branch.else] : [phase];
                for (const face of faces) {
                    const { description, effects } = face.threatAction;
                    const damage = effects.find(e => e.damage !== undefined)?.damage;
                    expect(description, enemy.id).not.toMatch(/\+\d+ damage/);
                    if (damage) expect(description, enemy.id).toContain(`(${damage} damage`);
                }
            }
        }
    });

    it('prints each move of a phases foe as its own "Name: text" line, in the authored order', () => {
        const phased = EnemyLibrary.filter(e => e.phases);
        expect(phased.length).toBeGreaterThan(0);
        for (const enemy of phased) {
            // The sequence is the opening loop, then each later phase's DANGER and loop.
            const authored = enemy.phases!.flatMap((p, i) => [...(i > 0 && p.danger ? [p.danger] : []), ...p.moves]);
            const seq = getThreatSequence(enemy);
            expect(seq.length, enemy.id).toBe(authored.length);
            seq.forEach((phase, i) => {
                // Unconditional: every entry carries its move, so the line cannot go unchecked.
                expect(phase.enemyMove, `${enemy.id} #${i}`).toBeDefined();
                expect(phase.enemyMove!.name, `${enemy.id} #${i}`).toBe(authored[i].name);
                expect(phase.threatAction.description, `${enemy.id} #${i}`).toBe(`${authored[i].name}: ${enemyMoveText(enemy, authored[i])}`);
            });
        }
    });

    it('prints the hit it deals at the foe\'s level, not the number it is written at', () => {
        const gate = EnemyLibrary.find(e => e.id === 'enemy-tide-gate')!;
        const phase = getThreatSequence(gate).find(p => p.enemyMove?.name === 'The Gate Opens')!;
        const dealt = phase.threatAction.effects.find(e => e.damage !== undefined)!.damage!;
        const written = gate.phases!.map(p => p.danger).find(m => m?.name === 'The Gate Opens')!;
        expect(dealt).toBeGreaterThan(written.damage!);
        // The percentage and the turns are counts, so they stay.
        expect(phase.threatAction.description)
            .toBe(`The Gate Opens: TIDE to 0 and ${dealt} damage, then it is VULNERABLE 50% for 2 turns.`);
        expect(enemyMoveText({ ...gate, level: 3 }, written)).toBe(written.text);
    });

    it('scales every level-bound number a DANGER prints', () => {
        // Level 2 is where a boss and a normal are written, 3 an elite.
        const writtenAt = (d: string | undefined): number => (d === 'elite' ? 3 : 2);
        for (const enemy of EnemyLibrary) {
            for (const move of (enemy.phases ?? []).flatMap(p => (p.danger ? [p.danger] : []))) {
                const at = (n: number): number => scaleMoveNumber(n, 20, writtenAt(enemy.authoredDifficulty ?? enemy.difficulty));
                const scaled = move.rider ? scaleRider(move.rider, at) as unknown as Record<string, unknown> : {};
                const grown = [
                    ...[move.damage, move.enemyHeal, move.ward, move.brittle, move.leech].filter((n): n is number => (n ?? 0) > 0).map(at),
                    ...Object.entries(move.rider ?? {}).filter(([k, v]) => scaled[k] !== v).map(([k]) => scaled[k] as number),
                ];
                const printed = (enemyMoveText({ ...enemy, level: 20 }, move).match(/\d+/g) ?? []).map(Number);
                for (const n of grown) expect(printed, `${enemy.id} ${move.name}`).toContain(n);
            }
        }
    });
});
