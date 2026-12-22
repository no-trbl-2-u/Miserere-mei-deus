import { describe, expect, it } from 'vitest';
import { act1FightLedger, stageStats, walkAct1 } from './act1-progression';
import { createCharacter } from '../Character';
import { ENEMY_REGISTRY } from '../Enemy/enemy.library';
import { scaleEnemyToLevel } from '../World/encounter';
import { simulateHazardPatternCombat, simulateHazardPatternCombatDetailed } from '../Combat/combat.encounter.sim';
import { halfUpgradedDeck } from '../Combat/combat.measured-truth';
import { getCardLane } from '../Cards/card.lanes';
import { STARTING_CARD_IDS } from '../Combat/combat.rewards';
import { wearGreyPair } from '../Items/equipment.library';

describe('the Act 1 XP ledger (LV1)', () => {
    const ledger = act1FightLedger();

    it('stages 38 fights, one door per map, every one pinned', () => {
        expect(ledger).toHaveLength(38);
        expect(ledger.filter(f => f.isBoss).map(f => f.nodeId)).toEqual(['bw-k2', 'cw-17', 'bc-15', 'ld-16']);
        expect(ledger.every(f => f.level !== undefined)).toBe(true);
    });

    // Chapter 1's normals fight at levels 3 to 6 (EN1f, EN1g, EN1h), the sea
    // cave's elites at level 5 (EN1j), the lighthouse path's at level 7 (EN1k)
    // and the keep causeway's at level 8 (EN1l), so the Breakwater pays more
    // XP than its old level-2 Float-Eyes and level-3 elites did. Cutting the
    // mountain path's fight (2026-11-01) took the third door from 18 to 17.
    // The Saint Beneath's door fights at level 8 (MV1f), so its win pays level-8 XP. The
    // Chapter 2 to 4 foes fight at levels 10 to 14 and their lords at 19, 20 and
    // 67, so they pay far more XP than the old level-2 to 4 pins and the later
    // doors are met at 21, 27 and 30.
    it('a full clear meets the doors at levels 8, 21, 27 and 30 and ends at level 35', () => {
        const walk = walkAct1(ledger);
        expect(walk.doors.map(d => d.playerLevel)).toEqual([8, 21, 27, 30]);
        expect(walk.doors.map(d => d.doorLevel)).toEqual([8, 19, 20, 67]);
        expect(walk.finalLevel).toBe(35);
    });

    it('counts an elite node\'s pair as one fight, at the pair\'s shared level (EN1k)', () => {
        const lighthouse = ledger.filter(f => f.nodeId === 'bw-l4');
        expect(lighthouse).toHaveLength(1);
        expect(lighthouse[0]).toMatchObject({ enemySlug: 'lamplighter', level: 7, isBoss: false });
    });

    it('records the level stepping up to every fight, doors included', () => {
        const walk = walkAct1(ledger);
        expect(walk.fightLevels).toHaveLength(ledger.length);
        expect(walk.fightLevels[0]).toBe(1);
        const doorLevels = ledger.flatMap((f, i) => (f.isBoss ? [walk.fightLevels[i]] : []));
        expect(doorLevels).toEqual(walk.doors.map(d => d.playerLevel));
    });

    it('a door-only route meets the Breakwater door at level 1', () => {
        const walk = walkAct1(ledger.filter(f => f.isBoss));
        expect(walk.doors[0]!.playerLevel).toBe(1);
        expect(walk.finalLevel).toBeLessThan(35);
    });

    // The Breakwater door and the Beacon Crags door are still near free for a
    // full clear wearing the grey pair a new run opens with, so they are held
    // to "winnable" only until a retune (plan/CRITIQUE.md). The Charcoal Wood
    // door is a real fight since the Collier went to level 19. The Act Boss is
    // not fought with the starting cards at all: his level is set against the
    // Blood Price decks, and the starting deck does not beat him.
    const FREE_UNTIL_RETUNED: ReadonlySet<string> = new Set(['bw-k2', 'bc-15']);

    it('still finds each excused door free (drop it from the set once the retune lands)', () => {
        for (const door of walkAct1(ledger).doors.filter(d => FREE_UNTIL_RETUNED.has(d.nodeId))) {
            const player = wearGreyPair(createCharacter({
                name: 'Stage', level: door.playerLevel,
                baseStats: stageStats(door.playerLevel, 'even'), knownCards: [...STARTING_CARD_IDS],
            }));
            const slug = ledger.find(f => f.nodeId === door.nodeId)!.enemySlug;
            const foe = scaleEnemyToLevel(ENEMY_REGISTRY[slug], door.doorLevel!);
            expect(simulateHazardPatternCombat(player, foe, 100, 1).winRate, door.nodeId).toBeGreaterThanOrEqual(0.9);
        }
    });

    it('each lord\'s door is winnable, not free, at its expected stage (even spread, greedy witness)', () => {
        for (const door of walkAct1(ledger).doors.filter(d => d.nodeId !== 'ld-16')) {
            const player = wearGreyPair(createCharacter({
                name: 'Stage', level: door.playerLevel,
                baseStats: stageStats(door.playerLevel, 'even'), knownCards: [...STARTING_CARD_IDS],
            }));
            const slug = ledger.find(f => f.nodeId === door.nodeId)!.enemySlug;
            const foe = scaleEnemyToLevel(ENEMY_REGISTRY[slug], door.doorLevel!);
            const { winRate } = simulateHazardPatternCombat(player, foe, 100, 1);
            expect(winRate, door.nodeId).toBeGreaterThan(0.1);
            if (!FREE_UNTIL_RETUNED.has(door.nodeId)) expect(winRate, door.nodeId).toBeLessThan(0.9);
        }
    });

    it('the Act Boss is winnable and not free for the half-upgraded Blood Price deck he is set against', () => {
        const door = walkAct1(ledger).doors.find(d => d.nodeId === 'ld-16')!;
        const deck = halfUpgradedDeck(getCardLane('blood-price')!.testDeck);
        const player = wearGreyPair(createCharacter({
            name: 'Stage', level: door.playerLevel,
            baseStats: stageStats(door.playerLevel, 'even'), knownCards: [...new Set(deck)],
        }));
        const slug = ledger.find(f => f.nodeId === door.nodeId)!.enemySlug;
        const foe = scaleEnemyToLevel(ENEMY_REGISTRY[slug], door.doorLevel!);
        const { winRate } = simulateHazardPatternCombatDetailed({ player, enemy: foe, runs: 100, deck }).stats;
        expect(winRate).toBeGreaterThan(0.1);
        expect(winRate).toBeLessThan(0.9);
    });
});
