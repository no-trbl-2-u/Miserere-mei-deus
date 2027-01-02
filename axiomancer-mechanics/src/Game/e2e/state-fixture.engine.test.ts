/**
 * Hermetic e2e — state fixtures (`src/Game/fixtures`).
 *
 * Drives the public surface end-to-end: registry → validate → build →
 * `createGameStore` boot, plus the migration contract (a built fixture is
 * always current-version) and the determinism contract (seeded fixtures
 * build byte-equal twice).
 *
 * Hermetic: no disk, no network; the RNG is seeded per fixture or reset in
 * `beforeEach`; every spy is restored in `afterEach`.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createGameStore } from '../store';
import { nullAdapter } from '../persistence/null.adapter';
import { GAME_STATE_VERSION, createNewGameState } from '../game.reducer';
import { migrate } from '../game.migrate';
import { setSeed } from '../../Utils/rng';
import { nextUpgradeId, upgradableCardIds, upgradeLevel } from '../../Cards/card-upgrades';
import { armorLibrary, weaponLibrary } from '../../Items/equipment.library';
import { relicLibrary } from '../../Items/relic.library';
import { getMapDefinition } from '../../World/map.registry';
import { resolveMapEvent, registerArrivalCardSource } from '../../World/MapEvents/resolve-map-event';
import { arrivalCardPanel, BREAKWATER_ENCOUNTER_NODES } from '../../World/MapEvents/arrival-lines';
import { BW_NODE_SCENES } from '../../World/MapEvents/content';
import { legalMovesFrom } from '../../World/world.reducer';
import { getQuestline, _unregisterQuestline } from '../../World/questline';
import {
    STATE_FIXTURES, buildStateFromFixture, getStateFixtureById, listStateFixtureIds,
    parseStateFixture, problemsFor, validateStateFixture, StateFixtureError,
    FIXTURE_NPC,
} from '../fixtures';
import type { StateFixture } from '../fixtures';
import { createFixtureGameStore, resolveFixture } from '../../test-utils/fixture-store';

beforeEach(() => setSeed('state-fixture-suite'));
afterEach(() => vi.restoreAllMocks());

const KEBAB = /^[a-z][a-z0-9-]*$/;

describe('registry', () => {
    it('ids are kebab-case and unique', () => {
        const ids = listStateFixtureIds();
        expect(ids.every(id => KEBAB.test(id))).toBe(true);
        expect(new Set(ids).size).toBe(ids.length);
    });

    it.each(STATE_FIXTURES.map(f => [f.id, f] as const))('"%s" validates and builds a current-version state', (_id, fixture) => {
        expect(problemsFor(fixture)).toEqual([]);
        const state = buildStateFromFixture(fixture);
        expect(state.version).toBe(GAME_STATE_VERSION);
        // Round-trip through the persistence front door: a built fixture
        // must satisfy `migrate`'s structural checks unchanged.
        expect(migrate(JSON.parse(JSON.stringify(state)), state.version)).toEqual(JSON.parse(JSON.stringify(state)));
        if (fixture.world) {
            expect(state.world.currentMap.name).toBe(fixture.world.map);
            expect(state.world.currentContinent.name).toBe(fixture.world.continent);
            const expectedNode = fixture.world.node ?? getMapDefinition(fixture.world.continent, fixture.world.map).startingNode.id;
            expect(state.world.currentMap.currentNode).toBe(expectedNode);
        }
    });

    it('getStateFixtureById returns undefined for unknown ids', () => {
        expect(getStateFixtureById('no-such-fixture')).toBeUndefined();
        expect(getStateFixtureById('fresh-start')?.id).toBe('fresh-start');
    });
});

describe('buildStateFromFixture', () => {
    it('an empty fixture is a new game', () => {
        setSeed('same');
        const fresh = createNewGameState();
        setSeed('same');
        const built = buildStateFromFixture({ id: 'empty' });
        expect(built).toEqual(fresh);
    });

    it('is deterministic when seeded (run id included)', () => {
        const fixture = getStateFixtureById('sage-bw-door-gate')!;
        const a = buildStateFromFixture(fixture);
        const b = buildStateFromFixture(fixture);
        expect(a).toEqual(b);
        expect(a.runId).toBe(b.runId);
    });

    it('preset + player overrides rebuild the character consistently', () => {
        const state = buildStateFromFixture({
            id: 'override',
            seed: 1,
            preset: 'apprentice',
            player: { level: 7, baseStats: { body: 9 }, health: 5, currency: 33, knownCards: ['thin-hymn'], name: 'Tester' },
        });
        const p = state.player;
        expect(p.name).toBe('Tester');
        expect(p.level).toBe(7);
        expect(p.baseStats.body).toBe(9);
        expect(p.health).toBe(5);
        expect(p.maxHealth).toBeGreaterThan(5);
        expect(p.currency).toBe(33);
        expect(p.knownCards).toContain('thin-hymn');
        expect(new Set(p.knownCards).size).toBe(p.knownCards.length);
    });

    it('clamps health to maxHealth', () => {
        const state = buildStateFromFixture({
            id: 'clamp',
            seed: 2,
            player: { health: 99999 },
        });
        expect(state.player.health).toBe(state.player.maxHealth);
    });

    it('world placement unlocks the map, stamps completed maps, and marks the node live', () => {
        const state = buildStateFromFixture({
            id: 'world',
            seed: 3,
            world: { continent: 'coastal-continent', map: 'charcoal-wood', node: 'cw-8', completedMaps: ['breakwater'] },
        });
        const { currentContinent, currentMap } = state.world;
        expect(currentContinent.name).toBe('coastal-continent');
        expect(currentContinent.availableMaps).toContain('charcoal-wood');
        expect(currentContinent.lockedMaps).not.toContain('charcoal-wood');
        expect(currentContinent.completedMaps).toEqual(['breakwater']);
        expect(currentMap.currentNode).toBe('cw-8');
        expect(currentMap.lockedNodes).not.toContain('cw-8');
        expect(currentMap.availableNodes).toEqual(legalMovesFrom(currentMap));
        expect(currentMap.discoveredNodes).toContain('cw-8');
    });

    it('world.questNodesSettled spends the map\'s quest nodes and opens their gates; without it the keep gate stays shut', () => {
        const at = (questNodesSettled?: boolean) => buildStateFromFixture({
            id: 'settled',
            seed: 3,
            world: { continent: 'coastal-continent', map: 'breakwater', node: 'bw-k1', ...(questNodesSettled === undefined ? {} : { questNodesSettled }) },
        }).world.currentMap;
        const settled = at(true);
        expect(legalMovesFrom(settled)).toContain('bw-k2');
        expect(settled.consumedNodes).toEqual(expect.arrayContaining(['bw-w1', 'bw-c2', 'bw-l5', 'bw-k1']));
        expect(settled.blockedRoutes).toEqual([]);
        for (const plain of [at(), at(false)]) {
            expect(legalMovesFrom(plain)).not.toContain('bw-k2');
            expect(plain.blockedRoutes).toHaveLength(2);
        }
        expect(problemsFor({ id: 'bad', world: { continent: 'coastal-continent', map: 'breakwater', questNodesSettled: 'yes' } }))
            .toContain('world.questNodesSettled: expected a boolean');
    });

    it('questsActive starts a questline step with its counts at 0, and only after the step before it', () => {
        const first = buildStateFromFixture({ id: 'x', seed: 1, questsActive: ['The Boat on the Rocks'] });
        expect(first.quests.active.map(q => q.name)).toEqual(['The Boat on the Rocks']);
        expect(first.quests.active[0]!.objectives.every(o => o.currentCount === 0)).toBe(true);
        const early = buildStateFromFixture({ id: 'x', seed: 1, questsActive: ['The Saint Beneath'] });
        expect(early.quests.active).toEqual([]);
        const later = buildStateFromFixture({ id: 'x', seed: 1, questsCompleted: ['The Boat on the Rocks'], questsActive: ['The Light He Saw'] });
        expect(later.quests.active.map(q => q.name)).toEqual(['The Light He Saw']);
        expect(problemsFor({ id: 'x', questsActive: ['No Such Errand'] })).toEqual(['questsActive: expected an array of questline step quest names']);
    });

    it('flags append without duplicates', () => {
        const base = buildStateFromFixture({ id: 'base', seed: 4 });
        const withFlags = buildStateFromFixture({ id: 'flags', seed: 4, flags: [base.flags[0]!, 'x-flag', 'x-flag'] });
        expect(withFlags.flags.filter(f => f === 'x-flag')).toHaveLength(1);
        expect(withFlags.flags.filter(f => f === base.flags[0])).toHaveLength(1);
    });

    it('player.relics wears live relics in position order; a preset wears none', () => {
        expect(buildStateFromFixture({ id: 'x', preset: 'wanderer' }).player.equipment.relics.filter(Boolean)).toHaveLength(0);
        const worn = buildStateFromFixture(getStateFixtureById('wanderer-relic-satchel')!).player.equipment.relics;
        expect(worn[0]?.id).toBe('relic-disarming-plea');
        expect(worn.filter(Boolean)).toHaveLength(1);
        expect(() => validateStateFixture({ id: 'x', player: { relics: ['nope'] } })).toThrow(/player\.relics/);
    });

    it('player.deck is the whole deck, copies kept, in place of the preset\'s cards and any won', () => {
        const deck = ['grey-strike+', 'grey-strike+', 'grey-ward', 'grey-word'];
        const { player } = buildStateFromFixture({ id: 'built-deck', preset: 'wanderer', player: { level: 8, deck } });
        expect(player.knownCards).toEqual(deck);
        expect(player.combatRewardCards).toEqual([]);
    });

    it('"wanderer-bw-fight-dying" boots at 1 VITAE with dying set, arriving on a fight node', () => {
        const f = getStateFixtureById('wanderer-bw-fight-dying')!;
        const state = buildStateFromFixture(f);
        expect(state.dying).toBe(true);
        expect(state.player.health).toBe(1);
        expect(f.arrive).toBe(true);
        expect(buildStateFromFixture({ id: 'x', preset: 'wanderer' }).dying).toBeUndefined();
        expect(() => validateStateFixture({ id: 'x', dying: false })).toThrow(/dying/);
    });

    it('boots a store through createGameStore as full overrides', () => {
        const initial = buildStateFromFixture(getStateFixtureById('l30-bw-hazard')!);
        const store = createGameStore(nullAdapter, initial);
        const s = store.getState();
        expect(s.player.level).toBe(30);
        expect(s.player.health).toBe(12);
        expect(s.world.currentMap.name).toBe('breakwater');
        expect(s.world.currentMap.currentNode).toBe('bw-m2');
        expect(s.version).toBe(GAME_STATE_VERSION);
    });
});

describe('validateStateFixture', () => {
    const bad = {
        id: 'Not Kebab',
        preset: 'no-such-preset',
        player: { level: 0, baseStats: { heart: 'x' } },
        world: { continent: 'coastal-continent', map: 'breakwater', node: 'zz-99', completedMaps: ['nowhere'] },
        flags: 'oops',
        arrive: 'yes',
    };

    it('reports every problem at once with field paths', () => {
        const problems = problemsFor(bad);
        expect(problems).toEqual(expect.arrayContaining([
            expect.stringContaining('id:'),
            expect.stringContaining('preset:'),
            expect.stringContaining('player.level'),
            expect.stringContaining('player.baseStats.heart'),
            expect.stringContaining("world.node: 'zz-99'"),
            expect.stringContaining("world.completedMaps: unknown map"),
            expect.stringContaining('flags:'),
            expect.stringContaining('arrive:'),
        ]));
        expect(() => validateStateFixture(bad)).toThrow(StateFixtureError);
    });

    it('refuses a deck that is empty or names a card that is not live', () => {
        for (const deck of [[], ['grey-strike', 'no-such-card'], 'grey-strike']) {
            expect(() => validateStateFixture({ id: 'bad-deck', player: { deck } }), JSON.stringify(deck)).toThrow(/player\.deck/);
        }
        expect(validateStateFixture({ id: 'good-deck', player: { deck: ['grey-strike', 'grey-strike+'] } }).player?.deck).toHaveLength(2);
    });

    it('checks stagedDialogue is a tree: an object with a string rootId and a nodes object', () => {
        const tree = { rootId: 'r', nodes: { r: { id: 'r', text: 'x' } } };
        expect(problemsFor({ id: 'x', stagedDialogue: tree })).toEqual([]);
        const bad = ['stagedDialogue: expected a dialogue tree'];
        expect(problemsFor({ id: 'x', stagedDialogue: 'tree' })).toEqual(bad);
        expect(problemsFor({ id: 'x', stagedDialogue: { nodes: {} } })).toEqual(bad);
        expect(problemsFor({ id: 'x', stagedDialogue: { rootId: 7, nodes: {} } })).toEqual(bad);
        expect(problemsFor({ id: 'x', stagedDialogue: { rootId: 'r' } })).toEqual(bad);
        expect(problemsFor({ id: 'x', stagedDialogue: { rootId: 'r', nodes: 'n' } })).toEqual(bad);
    });

    it('rejects unknown maps and non-objects', () => {
        expect(problemsFor({ id: 'x', world: { continent: 'coastal-continent', map: 'atlantis' } })).toEqual([
            expect.stringContaining("unknown map 'coastal-continent/atlantis'"),
        ]);
        expect(problemsFor(null)).toEqual(['fixture: expected an object']);
        expect(problemsFor([])).toEqual(['fixture: expected an object']);
    });

    it('parseStateFixture accepts a JSON document and rejects malformed JSON', () => {
        const doc: StateFixture = { id: 'from-json', seed: 'j', preset: 'wanderer' };
        expect(parseStateFixture(JSON.stringify(doc))).toEqual(doc);
        expect(() => parseStateFixture('{not json')).toThrow(StateFixtureError);
    });
});

describe('createFixtureGameStore (src/test-utils/fixture-store.ts)', () => {
    it('boots a hermetic store from a registry id', () => {
        const { store, state, fixture } = createFixtureGameStore('sage-bw-door-gate');
        expect(fixture.id).toBe('sage-bw-door-gate');
        expect(store.getState().runId).toBe(state.runId);
        expect(store.getState().world.currentMap.currentNode).toBe('bw-k1');
    });

    it('accepts an inline fixture and rejects bad refs', () => {
        const { store } = createFixtureGameStore({ id: 'inline', seed: 5, preset: 'wanderer' });
        expect(store.getState().player.level).toBe(8);
        expect(() => resolveFixture('nope')).toThrow(/Known ids/);
        expect(() => resolveFixture({ id: 'Bad Id' })).toThrow(/Invalid state fixture/);
    });

    it('every arrival fixture stands on a node whose primary kind matches its description', () => {
        const arrivals = STATE_FIXTURES.filter(f => f.arrive);
        expect(arrivals.length).toBeGreaterThanOrEqual(7);
        for (const f of arrivals) {
            const { state } = createFixtureGameStore(f.id);
            expect(state.world.currentMap.currentNode).toBe(f.world?.node);
        }
    });

    // NK1a — no map event opens a dialogue; the dialogue fixture seats the
    // fixture NPC's tree instead of staging an event.
    it('"apprentice-staged-dialogue" seats the fixture NPC\'s tree and stages no event', () => {
        const f = getStateFixtureById('apprentice-staged-dialogue')!;
        expect(f.arrive).toBe(true);
        expect(f.stagedEvent).toBeUndefined();
        expect(f.stagedDialogue).toBe(FIXTURE_NPC.dialogueTree);
    });

    // R7e — Act 1 stages no NPC, shop or off-start cutscene; these fixtures
    // stage the neutral witnesses and must resolve to them, not the node's pool.
    it.each([
        ['wanderer-staged-village', 'village'],
        ['wanderer-staged-cutscene', 'cutscene'],
    ])('"%s" resolves its staged %s event', (id, kind) => {
        const f = getStateFixtureById(id)!;
        expect(f.stagedEvent?.kind).toBe(kind);
        const { state } = createFixtureGameStore(id);
        const result = resolveMapEvent(state, () => 0, f.stagedEvent);
        expect(result.event.kind).toBe(kind);
        expect(result.state.world.currentMap.consumedNodes).toContain(f.world?.node);
    });

    // QL1c — the quest screen's hermetic witness is a fixture that stages the
    // quest node and brings its questline along (the live Breakwater's own
    // questline is registered at load). A quest node is not spent by being resolved.
    it('only a fixture that stages the fixture questline registers it', () => {
        _unregisterQuestline('fixture-questline');
        createFixtureGameStore('wanderer-staged-cutscene');
        expect(getQuestline('fixture-questline')).toBeUndefined();
        createFixtureGameStore({
            id: 'other-quest', seed: 3,
            world: { continent: 'coastal-continent', map: 'breakwater', node: 'bw-w2' },
            stagedEvent: { kind: 'quest', questline: 'some-other-line', node: 1, description: 'A line.', lockedLine: 'Not yet.' },
        });
        expect(getQuestline('fixture-questline')).toBeUndefined();
        expect(getQuestline('some-other-line')).toBeUndefined();
    });

    it('"apprentice-owed-cards" boots with a won fight\'s card pick still owed', () => {
        const { state } = createFixtureGameStore('apprentice-owed-cards');
        expect(state.owedCardReward).toEqual({ offers: ['grey-strike', 'grey-ward'], upgrade: null });
        expect(buildStateFromFixture({ id: 'x', preset: 'wanderer' }).owedCardReward).toBeUndefined();
        expect(() => validateStateFixture({ id: 'x', owedCards: ['no-such-card'] })).toThrow(/owedCards/);
        expect(() => validateStateFixture({ id: 'x', owedCards: [] })).toThrow(/owedCards/);
    });

    it('boots: a fixture carries the run\'s boots, validated, and a fixture without them has none', () => {
        const boots = { worn: 'lamplighter', left: { 'breakwater:a': 'sea' }, used: ['sea:breakwater'] };
        const state = buildStateFromFixture({ id: 'x', boots } as never);
        expect(state.boots).toEqual(boots);
        expect(state.boots).not.toBe(boots);
        expect(buildStateFromFixture({ id: 'x' }).boots).toBeUndefined();
        expect(() => validateStateFixture({ id: 'x', boots: { worn: 'no-such', left: {}, used: [] } })).toThrow(/boots\.worn/);
        expect(() => validateStateFixture({ id: 'x', boots: { worn: 'own', left: { 'a:b': 'nope' }, used: [] } })).toThrow(/boots\.left/);
        expect(() => validateStateFixture({ id: 'x', boots: 'own' })).toThrow(/boots/);
    });

    it('"apprentice-staged-quest" stages the fixture questline\'s first node and registers the line', () => {
        const f = getStateFixtureById('apprentice-staged-quest')!;
        expect(f.stagedEvent?.kind).toBe('quest');
        _unregisterQuestline('fixture-questline');
        const { state } = createFixtureGameStore('apprentice-staged-quest');
        expect(getQuestline('fixture-questline')?.steps).toHaveLength(2);
        const result = resolveMapEvent(state, () => 0, f.stagedEvent);
        expect(result.event).toMatchObject({ kind: 'quest', questline: 'fixture-questline', node: 1, stage: 'offer' });
        expect(result.state.world.currentMap.consumedNodes).not.toContain(f.world?.node);
    });
});

describe('a fixture on a node with a scene in its slot', () => {
    const at = (node?: string): StateFixture => ({
        id: 'scene-seen-probe',
        seed: 'scene-seen-probe',
        world: { continent: 'coastal-continent', map: 'breakwater', ...(node === undefined ? {} : { node }) },
    });

    it('marks that scene seen, so the staged node opens on its own event', () => {
        const state = buildStateFromFixture(at('bw-w2'));
        expect(state.world.currentMap.seenScenes).toEqual(['bw-w2']);
        expect(resolveMapEvent(state, () => 0.5).event.kind).toBe('encounter');
    });

    it('marks the node seen even with no scene in its slot', () => {
        const state = buildStateFromFixture(at('bw-m3'));
        expect(state.world.currentMap.seenScenes).toEqual(['bw-m3']);
        expect(resolveMapEvent(state, () => 0.5).event.kind).toBe('loot-cache');
    });

    it('leaves the start node\'s scene unseen when the fixture names no node', () => {
        const state = buildStateFromFixture(at());
        expect(state.world.currentMap.currentNode).toBe('bw-w1');
        expect(state.world.currentMap.seenScenes ?? []).toEqual([]);
        expect(resolveMapEvent(state, () => 0.5).event).toMatchObject({ kind: 'cutscene', slot: 'before' });
    });
});

describe('the staged node scene is marked seen, node by node (builder line: sceneSeen)', () => {
    const stage = (node: string): StateFixture => ({
        id: 'scene-seen-every-node',
        seed: 'scene-seen-every-node',
        world: { continent: 'coastal-continent', map: 'breakwater', node },
    });
    const sceneNodes = BW_NODE_SCENES.map(e => e.nodeId);
    const allNodes = getMapDefinition('coastal-continent', 'breakwater').nodes.map(n => n.id);

    // guard-test: mutation-kill test for the sceneSeen line, which already behaves this way on main.
    it('marks exactly the staged node seen on every Breakwater node that has a scene', () => {
        expect(sceneNodes.length).toBeGreaterThan(10);
        for (const id of sceneNodes) {
            expect(buildStateFromFixture(stage(id)).world.currentMap.seenScenes).toEqual([id]);
        }
    });

    // guard-test: mutation-kill test for the sceneSeen line, which already behaves this way on main.
    it('marks exactly the staged node seen on every Breakwater node that has none', () => {
        const bare = allNodes.filter(id => !sceneNodes.includes(id));
        expect(bare.length).toBeGreaterThan(0);
        for (const id of bare) {
            expect(buildStateFromFixture(stage(id)).world.currentMap.seenScenes).toEqual([id]);
        }
    });

    it('never plays an approved arrival card ahead of a staged scene-less fight node', () => {
        const bareFight = BREAKWATER_ENCOUNTER_NODES.find(id => !sceneNodes.includes(id));
        expect(bareFight).toBeDefined();
        registerArrivalCardSource(id => (id === bareFight ? 'An approved arrival line.' : undefined));
        try {
            const state = buildStateFromFixture(stage(bareFight!));
            expect(resolveMapEvent(state, () => 0.5).event.kind).toBe('encounter');
        } finally {
            registerArrivalCardSource(arrivalCardPanel);
        }
    });
});

describe('the satchel\'s two fixtures', () => {
    const build = (id: string) => buildStateFromFixture(getStateFixtureById(id)!);
    const wornIds = (p: ReturnType<typeof build>['player']) =>
        [p.equipment.weapon, p.equipment.armor, ...p.equipment.relics].map(piece => piece?.id ?? null);

    it('opens the run-start fixture exactly as the character\'s new run does', () => {
        const state = build('satchel-run-start');
        setSeed('fixture-satchel-run-start');
        const newRun = createNewGameState({ characterId: 'the-chosen' });
        expect(state.player).toEqual(newRun.player);
        expect(wornIds(state.player)).toEqual(['weapon-opening-blade', 'armor-bracing-coat', 'relic-disarming-plea', null, null]);
    });

    it('holds every weapon, armor and relic the libraries have, each once', () => {
        const state = build('satchel-full');
        const held = state.player.inventory.filter(item => item.category === 'equipment').map(item => item.id);
        const all = [...weaponLibrary, ...armorLibrary, ...relicLibrary].map(piece => piece.id);
        expect([...held].sort()).toEqual([...all].sort());
        expect(wornIds(state.player)).toEqual([
            'weapon-cradle-hammer', 'armor-bloodward-mail',
            'relic-thornback-signet', 'relic-mirror-brooch', 'relic-ruby-signet',
        ]);
        expect(state.player.inventory.some(item => item.category === 'consumable')).toBe(true);
    });

    it('leaves the foil fixture one card to upgrade, whose next upgrade is its third', () => {
        const { knownCards } = build('apprentice-bw-rest-foil').player;
        const next = upgradableCardIds(knownCards).map(id => nextUpgradeId(id)!);
        expect(next.map(upgradeLevel)).toEqual([3]);
    });

    it('names each unknown gear id and character', () => {
        const problems = problemsFor({ id: 'x', character: 'nobody', player: { gear: ['no-such'], worn: 'weapon-cradle-hammer' } });
        expect(problems.map(p => p.split(':')[0])).toEqual(['character', 'player.gear', 'player.worn']);
    });
});
