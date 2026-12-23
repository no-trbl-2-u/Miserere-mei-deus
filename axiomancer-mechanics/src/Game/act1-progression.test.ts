import { describe, expect, it } from 'vitest';
import { act1FightLedger, stageStats, walkAct1 } from './act1-progression';
import { scaleEnemyVitae, LIVE_ENCOUNTER_ENEMY_HP_MULTIPLIER } from '../Combat/combat.pacing.sim';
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
    // Chapter 2 to 4 foes fight at levels 10 to 14 and pay far more XP than the
    // old level-2 to 4 pins, so the later doors are met at 21, 27 and 31.
    it('a full clear meets the doors at levels 8, 21, 27 and 31 and ends at level 33', () => {
        const walk = walkAct1(ledger);
        expect(walk.doors.map(d => d.playerLevel)).toEqual([8, 21, 27, 31]);
        expect(walk.finalLevel).toBe(33);
    });

    it('pins each lord at the level a full clear brings to his door', () => {
        const lords = walkAct1(ledger).doors.filter(d => d.nodeId !== 'bw-k2');
        expect(lords.map(d => d.nodeId)).toEqual(['cw-17', 'bc-15', 'ld-16']);
        for (const door of lords) expect(door.doorLevel, door.nodeId).toBe(door.playerLevel);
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
        expect(walk.finalLevel).toBeLessThan(33);
    });

    // The Breakwater door is still near free for a full clear wearing the grey
    // pair a new run opens with, so it is held to "winnable" only until a retune
    // (plan/CRITIQUE.md). The Charcoal Wood and Beacon Crags doors are real
    // fights with their lords at the player's level, read at the app's VITAE:
    // their numbers are set there for the starting deck. The Act Boss is not fought
    // with the starting cards at all: his numbers are set against the Blood
    // Price decks, and the starting deck does not beat him.
    const FREE_UNTIL_RETUNED: ReadonlySet<string> = new Set(['bw-k2']);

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
            const staged = scaleEnemyToLevel(ENEMY_REGISTRY[slug], door.doorLevel!);
            const foe = FREE_UNTIL_RETUNED.has(door.nodeId)
                ? staged
                : scaleEnemyVitae(staged, LIVE_ENCOUNTER_ENEMY_HP_MULTIPLIER);
            const { winRate } = simulateHazardPatternCombat(player, foe, 100, 1);
            expect(winRate, door.nodeId).toBeGreaterThan(0.1);
            if (!FREE_UNTIL_RETUNED.has(door.nodeId)) expect(winRate, door.nodeId).toBeLessThan(0.9);
        }
    });

    it('the Act Boss is winnable and not free, at the app\'s VITAE, for the half-upgraded Blood Price deck he is set against', () => {
        const door = walkAct1(ledger).doors.find(d => d.nodeId === 'ld-16')!;
        const deck = halfUpgradedDeck(getCardLane('blood-price')!.testDeck);
        const player = wearGreyPair(createCharacter({
            name: 'Stage', level: door.playerLevel,
            baseStats: stageStats(door.playerLevel, 'even'), knownCards: [...new Set(deck)],
        }));
        const slug = ledger.find(f => f.nodeId === door.nodeId)!.enemySlug;
        const foe = scaleEnemyVitae(scaleEnemyToLevel(ENEMY_REGISTRY[slug], door.doorLevel!), LIVE_ENCOUNTER_ENEMY_HP_MULTIPLIER);
        const { winRate } = simulateHazardPatternCombatDetailed({ player, enemy: foe, runs: 100, deck }).stats;
        expect(winRate).toBeGreaterThan(0.1);
        expect(winRate).toBeLessThan(0.9);
    });
});
