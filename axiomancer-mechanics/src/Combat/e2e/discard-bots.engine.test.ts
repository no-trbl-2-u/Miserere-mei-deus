/**
 * Hermetic E2E: every bot chooses its DISCARD.
 *
 * Each driver that plays PAID lines (the pacing sim, the autoplay, the CLI's
 * `--auto`) hands the engine the card it throws. One that forgot to would have
 * the engine pick for it, and the `cards-discarded` event would say `random`.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { setOutputMode } from '../../CLI/io';
import { runHazardCombatCliEncounter } from '../../CLI/combat.cli';
import { cardLibrary } from '../../Cards/cards.library';
import { Player } from '../../Character/characters.mock';
import { FloatEye } from '../../Enemy/enemy.library';
import { runHazardCombatAutoEncounter } from '../../test-utils/combat-autoplay';
import { deepClone } from '../../Utils';
import type { CombatEvent } from '../combat.encounter.types';
import { runPacingEncounter } from '../combat.pacing.sim';

/** Every play a driver made: the cards it named, and what came of it. */
const played = vi.hoisted(() => ({ plays: [] as { named: string[] | undefined; hand: string[]; events: unknown[] }[] }));

vi.mock('../combat.engine', async importOriginal => {
    const real = await importOriginal<typeof import('../combat.engine')>();
    return {
        ...real,
        playCombatCard: (...args: Parameters<typeof real.playCombatCard>) => {
            const r = real.playCombatCard(...args);
            const [before, , , , , , , picks] = args;
            const cardOf = (uid: string): string => before.hand.find(h => h.uid === uid)?.cardId ?? uid;
            played.plays.push({ named: picks?.map(cardOf), hand: before.hand.map(h => h.cardId), events: r.events });
            return r;
        },
    };
});

const BASH = cardLibrary.find(c => c.name === 'Shield Bash')!.id;
const HUNKER = cardLibrary.find(c => c.name === 'Hunker Down')!.id;
const DECK: string[] = Array.from({ length: 14 }, (_, i) => (i % 2 ? HUNKER : BASH));
const foe = () => ({ ...deepClone(FloatEye), health: 400, maxHealth: 400 });
const player = () => ({ ...deepClone(Player), knownCards: [BASH, HUNKER], deck: { cards: DECK } });

beforeEach(() => { played.plays = []; });
afterEach(() => { setOutputMode('human'); vi.restoreAllMocks(); });

describe('a bot names the card it DISCARDs', () => {
    it.each<[string, () => unknown]>([
        ['the human-like pacing sim', () => runPacingEncounter(player(), foe(), DECK, 5, 'human-like')],
        ['the witness pacing sim', () => runPacingEncounter(player(), foe(), DECK, 5, 'witness')],
        ['the autoplay', () => runHazardCombatAutoEncounter(player(), foe(), { seed: 5, maxTurns: 4 })],
        ['the CLI on --auto', () => {
            vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
            setOutputMode('json');
            return runHazardCombatCliEncounter({
                enemy: foe(), presetId: 'apprentice', seed: 5, maxTurns: 4, deck: DECK, auto: true,
            });
        }],
    ])('%s', async (_name, run) => {
        await run();
        const discards = played.plays.flatMap(({ named, hand, events }) => (events as CombatEvent[])
            .flatMap(e => (e.kind === 'cards-discarded' ? [{ named, went: e.cardIds, random: e.random, hand }] : [])));
        expect(discards.filter(d => new Set(d.hand).size > 1).length, 'a hand with a real choice').toBeGreaterThan(0);
        for (const d of discards) {
            expect(d.named).toHaveLength(1);
            expect(d.went).toEqual(d.named);
            expect(d.random).toBeUndefined();
        }
    });
});
