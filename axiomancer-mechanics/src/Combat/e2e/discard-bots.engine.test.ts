/**
 * Hermetic E2E: every bot chooses its DISCARD.
 *
 * Each driver that plays PAID lines (the pacing sim, the autoplay, the CLI's
 * `--auto`) names the card it throws. One that forgot to would have the engine
 * pick for it, and the `cards-discarded` event would say `random`.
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

const played = vi.hoisted(() => ({ events: [] as unknown[] }));

vi.mock('../combat.engine', async importOriginal => {
    const real = await importOriginal<typeof import('../combat.engine')>();
    return {
        ...real,
        playCombatCard: (...args: Parameters<typeof real.playCombatCard>) => {
            const r = real.playCombatCard(...args);
            played.events.push(...r.events);
            return r;
        },
    };
});

const BASH = cardLibrary.find(c => c.name === 'Shield Bash')!.id;
const DECK: string[] = Array(12).fill(BASH);
const foe = () => ({ ...deepClone(FloatEye), health: 400, maxHealth: 400 });
const player = () => ({ ...deepClone(Player), knownCards: [BASH], deck: { cards: DECK } });

beforeEach(() => { played.events = []; });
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
        const thrown = (played.events as CombatEvent[]).filter(e => e.kind === 'cards-discarded');
        expect(thrown.length).toBeGreaterThan(0);
        expect(thrown.filter(e => e.random)).toEqual([]);
    });
});
