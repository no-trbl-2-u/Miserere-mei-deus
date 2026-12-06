/**
 * BE2 A9: the two fixed reports in the Workers runtime against a local D1.
 * Fixture rows go in through the real POST routes under one build, a stray
 * row under another build shows `?build=` narrowing, and every count below is
 * worked out by hand from the fixture in the comments.
 */

import { SELF, env } from 'cloudflare:test';
import { beforeAll, describe, expect, it } from 'vitest';

import type { DeckEventPost, FightPost, PlayLogEvent } from '../src/contract';
import type { CardGapsReport, CardUsageReport, SignatureUsageReport } from '../src/reports';

const BASE = 'https://miserere-api.test';
const AUTH = { Authorization: 'Bearer test-token' };
const BUILD = 'rep1234';
const OTHER = 'other99';
const SIG = 'sig5678';
const SCRAP = 'scrap01';
const OLDHAND = 'oldhand1';
const MULTI = 'multi001';

const die = (id: string, color: string, state = 'available', face = 'mana') => ({ id, color, state, face, temporary: false });

// Turn 1: STRIKE paid (die-0 spent, one effect fizzles), GUARD free, die-1
// banked, die-2 a miss, die-3 left. Gnaw fires: turn end 1. SPARK and a
// second STRIKE drawn; turn 2: that STRIKE played free, die-0 and die-1 left;
// the phase is hindered: turn end 2. A Bleed tick, turn 3 rolls (never ends),
// Maul fires and the fight is lost.
const LONG_FIGHT: Omit<PlayLogEvent, 'ms' | 'vitae'>[] = [
    { kind: 'turn-dice-rolled', turn: 1, dice: [die('die-0', 'heart'), die('die-1', 'body'), die('die-2', 'mind', 'locked', 'miss'), die('die-3', 'wild', 'available', 'special')] },
    { kind: 'card-played', cardId: 'strike', useBottom: true, dieId: 'die-0' },
    { kind: 'die-spent', dieId: 'die-0', color: 'heart' },
    { kind: 'effect-fizzled', cardId: 'strike', effectId: 'e1', message: 'no target' },
    { kind: 'card-played', cardId: 'guard', useBottom: false, dieId: null },
    { kind: 'die-banked', dieId: 'die-1', color: 'body', pips: 0 },
    { kind: 'threat-fired', phaseIndex: 0, description: 'Gnaw', effects: [] },
    { kind: 'phase-resolved', phaseIndex: 0, mark: 'overwhelmed' },
    { kind: 'hand-drawn', cards: ['spark', 'strike'] },
    { kind: 'turn-dice-rolled', turn: 2, dice: [die('die-0', 'heart'), die('die-1', 'body')] },
    { kind: 'card-played', cardId: 'strike', useBottom: false, dieId: null },
    { kind: 'phase-resolved', phaseIndex: 1, mark: 'clear' },
    { kind: 'hand-drawn', cards: [] },
    { kind: 'dot-tick', effectId: 'bleed', label: 'Bleed', amount: 2, target: 'self' },
    { kind: 'turn-dice-rolled', turn: 3, dice: [die('die-0', 'heart')] },
    { kind: 'threat-fired', phaseIndex: 2, description: 'Maul', effects: [] },
    { kind: 'combat-ended', outcome: 'defeat' },
] as never;

function fight(over: Partial<FightPost>): FightPost {
    return {
        solver: 'T', sessionId: 's-1', buildCommit: BUILD, appBuild: '1.4.0 preview', enemyId: 'gutter-wretch',
        playerLevel: 1, enemyHpMultiplier: 2, outcome: 'defeat', turns: 3, vitaeStart: 30, vitaeEnd: 0, vitaeLow: 0,
        deck: [], events: [], ...over,
    };
}

function deckEvent(over: Partial<DeckEventPost>): DeckEventPost {
    return {
        solver: 'T', sessionId: 's-1', buildCommit: BUILD, appBuild: '1.4.0 preview', kind: 'reward',
        cardId: null, offered: null, deck: [], where: { nodeId: 'n-1', screen: 'combat-reward' }, ...over,
    };
}

const stamp = (events: Omit<PlayLogEvent, 'ms' | 'vitae'>[]): PlayLogEvent[] =>
    events.map((e, i) => ({ ...e, ms: i * 1000, vitae: 30 }) as PlayLogEvent);

async function post(path: string, body: unknown): Promise<void> {
    const res = await SELF.fetch(`${BASE}${path}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', ...AUTH }, body: JSON.stringify(body),
    });
    expect(res.status).toBe(201);
}

function get(path: string, headers: Record<string, string> = AUTH): Promise<Response> {
    return SELF.fetch(`${BASE}${path}`, { headers });
}

async function report<T>(path: string): Promise<T> {
    const res = await get(path);
    expect(res.status).toBe(200);
    return res.json<T>();
}

beforeAll(async () => {
    // STRIKE twice in the deck: a fight counts once per card.
    await post('/v1/fights', fight({ deck: ['strike', 'guard', 'strike', 'spark'], events: stamp(LONG_FIGHT) }));
    await post('/v1/fights', fight({
        deck: ['strike'], turns: 1,
        events: stamp([
            { kind: 'dot-tick', effectId: 'poison', label: 'Poison', amount: 3, target: 'self' },
            { kind: 'combat-ended', outcome: 'defeat' },
        ] as never),
    }));
    await post('/v1/fights', fight({ buildCommit: OTHER, deck: ['other-card'], outcome: 'victory' }));

    // Scrap fixtures under their own build: one draw, one scrap, no play. The scrap lands before turn end 1, so
    // the copy is held for 0 turn ends. A second fight has an old-shape scrap with no card id.
    await post('/v1/fights', fight({
        buildCommit: SCRAP, deck: ['scrapped'],
        events: stamp([
            { kind: 'hand-drawn', cards: ['scrapped'] },
            { kind: 'conviction-gained', amount: 1, total: 1, reason: 'scrap', cardId: 'scrapped' },
            { kind: 'phase-resolved', phaseIndex: 0, mark: 'clear' },
            { kind: 'phase-resolved', phaseIndex: 1, mark: 'clear' },
            { kind: 'combat-ended', outcome: 'defeat' },
        ] as never),
    }));
    await post('/v1/fights', fight({
        buildCommit: SCRAP, deck: ['old'],
        events: stamp([
            { kind: 'hand-drawn', cards: ['old'] },
            { kind: 'conviction-gained', amount: 1, total: 1, reason: 'scrap' },
            { kind: 'phase-resolved', phaseIndex: 0, mark: 'clear' },
            { kind: 'combat-ended', outcome: 'defeat' },
        ] as never),
    }));

    // Opening hand never stamped: no draw at all. Both plays are unmatched, and the second lands after turn end 2.
    await post('/v1/fights', fight({
        buildCommit: OLDHAND, deck: ['alpha', 'beta'],
        events: stamp([
            { kind: 'card-played', cardId: 'alpha', useBottom: false, dieId: null },
            { kind: 'phase-resolved', phaseIndex: 0, mark: 'clear' },
            { kind: 'phase-resolved', phaseIndex: 1, mark: 'clear' },
            { kind: 'card-played', cardId: 'beta', useBottom: false, dieId: null },
            { kind: 'combat-ended', outcome: 'defeat' },
        ] as never),
    }));
    // Partly stamped: gamma drawn then played (matched); delta played with no draw (unmatched).
    await post('/v1/fights', fight({
        buildCommit: OLDHAND, deck: ['gamma', 'delta'],
        events: stamp([
            { kind: 'hand-drawn', cards: ['gamma'] },
            { kind: 'card-played', cardId: 'gamma', useBottom: false, dieId: null },
            { kind: 'phase-resolved', phaseIndex: 0, mark: 'clear' },
            { kind: 'card-played', cardId: 'delta', useBottom: false, dieId: null },
            { kind: 'combat-ended', outcome: 'defeat' },
        ] as never),
    }));
    // A fully stamped fight: nothing unknown.
    await post('/v1/fights', fight({
        buildCommit: OLDHAND, deck: ['eps'],
        events: stamp([
            { kind: 'hand-drawn', cards: ['eps'] },
            { kind: 'phase-resolved', phaseIndex: 0, mark: 'clear' },
            { kind: 'card-played', cardId: 'eps', useBottom: false, dieId: null },
            { kind: 'combat-ended', outcome: 'defeat' },
        ] as never),
    }));

    // Several exits of one card in one fight, under their own build. zeta: played at turn end 1 with no draw
    // before it, then drawn, then played again after two more turn ends. Two exits, one draw: the first exit has
    // no draw behind it, so it is the unmatched one. theta: scrapped with no draw before it, then drawn and left
    // in hand through the last turn end.
    await post('/v1/fights', fight({
        buildCommit: MULTI, deck: ['zeta'],
        events: stamp([
            { kind: 'phase-resolved', phaseIndex: 0, mark: 'clear' },
            { kind: 'card-played', cardId: 'zeta', useBottom: false, dieId: null },
            { kind: 'hand-drawn', cards: ['zeta'] },
            { kind: 'phase-resolved', phaseIndex: 1, mark: 'clear' },
            { kind: 'phase-resolved', phaseIndex: 2, mark: 'clear' },
            { kind: 'card-played', cardId: 'zeta', useBottom: false, dieId: null },
            { kind: 'combat-ended', outcome: 'defeat' },
        ] as never),
    }));
    await post('/v1/fights', fight({
        buildCommit: MULTI, deck: ['theta'],
        events: stamp([
            { kind: 'conviction-gained', amount: 1, total: 1, reason: 'scrap', cardId: 'theta' },
            { kind: 'phase-resolved', phaseIndex: 0, mark: 'clear' },
            { kind: 'hand-drawn', cards: ['theta'] },
            { kind: 'phase-resolved', phaseIndex: 1, mark: 'clear' },
            { kind: 'combat-ended', outcome: 'defeat' },
        ] as never),
    }));

    // Signature tracking (LR1g), under its own build. Fight 1 wears the Covenant and the Plea, casts the
    // Covenant twice and has the Plea refused once; fight 2 wears the Covenant and never casts it, with
    // two refused taps; fight 3 is an old post with nothing worn.
    const cast = (id: string) => ({ kind: 'signature-cast', signatureId: id, name: id, cost: 4 });
    const refused = (id: string) => ({ kind: 'ui-signature-refused', signatureId: id, reason: 'Need 4 Conviction' });
    await post('/v1/fights', fight({
        buildCommit: SIG, relics: ['relic-bleeding-signet', 'relic-disarming-plea'],
        signatures: ['sig-crimson-covenant', 'sig-disarming-plea'],
        events: stamp([cast('sig-crimson-covenant'), refused('sig-disarming-plea'), cast('sig-crimson-covenant')] as never),
    }));
    await post('/v1/fights', fight({
        buildCommit: SIG, relics: ['relic-bleeding-signet'], signatures: ['sig-crimson-covenant'],
        events: stamp([refused('sig-crimson-covenant'), refused('sig-crimson-covenant')] as never),
    }));
    await post('/v1/fights', fight({ buildCommit: SIG, events: stamp([{ kind: 'combat-ended', outcome: 'defeat' }] as never) }));

    await post('/v1/deck-events', deckEvent({ cardId: 'ember', offered: ['spark', 'ember', 'guard'] }));
    await post('/v1/deck-events', deckEvent({ cardId: null, offered: ['spark', 'ember'] }));
    await post('/v1/deck-events', deckEvent({ kind: 'remove', cardId: 'guard' }));
    await post('/v1/deck-events', deckEvent({ kind: 'cache-reward', cardId: 'ash', offered: ['ash'] }));
    // A Spare table result replaces strike with cinder (a card seen nowhere else); a spark is upgraded.
    await post('/v1/deck-events', deckEvent({ kind: 'transform', cardId: 'strike', offered: ['cinder'] }));
    await post('/v1/deck-events', deckEvent({ kind: 'upgrade', cardId: 'spark', offered: ['spark+'] }));
    await post('/v1/deck-events', deckEvent({ buildCommit: OTHER, kind: 'remove', cardId: 'strike' }));
});

describe('the reports route', () => {
    it('needs the token', async () => {
        expect((await get('/v1/reports/card-usage', {})).status).toBe(401);
        expect((await get('/v1/reports/card-gaps', { Authorization: 'Bearer nope' })).status).toBe(401);
    });

    it('serves only the named reports, and only to GET', async () => {
        const unknown = await get('/v1/reports/everything');
        expect(unknown.status).toBe(404);
        const posted = await SELF.fetch(`${BASE}/v1/reports/card-usage`, { method: 'POST', headers: AUTH, body: '{}' });
        expect(posted.status).toBe(405);
    });
});

describe('card-usage', () => {
    it('counts each card across the build\'s fights and deck events', async () => {
        const body = await report<CardUsageReport>(`/v1/reports/card-usage?build=${BUILD}`);
        expect(body).toMatchObject({ report: 'card-usage', build: BUILD, card: null, fights: 2, drawnUnknownFights: 1 });
        const zero = { drawn: 0, played: 0, free: 0, paid: 0, held: 0, fizzled: 0, offered: 0, picked: 0, skipped: 0, removed: 0, transformed: 0, transformedInto: 0, upgraded: 0 };
        expect(body.cards).toEqual([
            // Played from the opening hand, then drawn and played the turn it came: never held.
            { ...zero, cardId: 'strike', fightsInDeck: 2, drawn: 1, played: 2, free: 1, paid: 1, fizzled: 1, transformed: 1 },
            { ...zero, cardId: 'guard', fightsInDeck: 1, played: 1, free: 1, offered: 1, skipped: 1, removed: 1 },
            // Drawn after turn end 1, never played: sat through turn end 2.
            { ...zero, cardId: 'spark', fightsInDeck: 1, drawn: 1, held: 1, offered: 2, skipped: 2, upgraded: 1 },
            { ...zero, cardId: 'ash', fightsInDeck: 0, offered: 1, picked: 1 },
            // Only ever a transform result: it still gets a row.
            { ...zero, cardId: 'cinder', fightsInDeck: 0, transformedInto: 1 },
            { ...zero, cardId: 'ember', fightsInDeck: 0, offered: 2, picked: 1, skipped: 1 },
        ]);
    });

    it('A1: ends a scrapped copy at its scrap and counts an old-shape scrap as unknown', async () => {
        const body = await report<CardUsageReport>(`/v1/reports/card-usage?build=${SCRAP}`);
        expect(body.scrapsWithoutCard).toBe(1);
        expect(body.cards.find(c => c.cardId === 'scrapped')).toMatchObject({ drawn: 1, played: 0, held: 0 });
        expect(body.cards.find(c => c.cardId === 'old')).toMatchObject({ drawn: 1, played: 0, held: 1 });
        expect((await report<CardUsageReport>(`/v1/reports/card-usage?build=${BUILD}`)).scrapsWithoutCard).toBe(0);
    });

    it('A2: counts fights with a play that has no draw before it, and leaves those plays out of held', async () => {
        const body = await report<CardUsageReport>(`/v1/reports/card-usage?build=${OLDHAND}`);
        expect(body.drawnUnknownFights).toBe(2);
        const row = (id: string) => body.cards.find(c => c.cardId === id);
        expect(row('alpha')).toMatchObject({ drawn: 0, played: 1, held: 0 });
        expect(row('beta')).toMatchObject({ drawn: 0, played: 1, held: 0 });
        expect(row('gamma')).toMatchObject({ drawn: 1, played: 1, held: 0 });
        expect(row('delta')).toMatchObject({ drawn: 0, played: 1, held: 0 });
        expect(row('eps')).toMatchObject({ drawn: 1, played: 1, held: 1 });
        expect((await report<CardUsageReport>(`/v1/reports/card-usage?build=${SCRAP}`)).drawnUnknownFights).toBe(0);
    });

    it('A3: pairs each exit with a draw: the earliest surplus exit is the unmatched one, scrap or play', async () => {
        const body = await report<CardUsageReport>(`/v1/reports/card-usage?build=${MULTI}`);
        const row = (id: string) => body.cards.find(c => c.cardId === id);
        // Two plays, one draw: the first play (turn end 1) is unmatched and its turn ends are left out, so the
        // copy drawn at turn end 1 is held through turn ends 2 and 3 (4 - 1 - 1).
        expect(row('zeta')).toMatchObject({ drawn: 1, played: 2, held: 2 });
        // A scrap with no draw before it is unmatched too: the drawn copy is held through turn end 2 only.
        expect(row('theta')).toMatchObject({ drawn: 1, played: 0, held: 1 });
        // Only an unmatched play marks a fight as drawn-unknown; an unmatched scrap does not.
        expect(body.drawnUnknownFights).toBe(1);
        expect(body.scrapsWithoutCard).toBe(0);
    });

    it('narrows to one card with ?card=', async () => {
        const body = await report<CardUsageReport>(`/v1/reports/card-usage?build=${BUILD}&card=spark`);
        expect(body.card).toBe('spark');
        expect(body.cards.map(c => c.cardId)).toEqual(['spark']);
    });

    it('reads every build without ?build=', async () => {
        const body = await report<CardUsageReport>('/v1/reports/card-usage');
        expect(body.build).toBeNull();
        expect(body.fights).toBeGreaterThanOrEqual(3);
        const strike = body.cards.find(c => c.cardId === 'strike');
        expect(strike?.removed).toBeGreaterThanOrEqual(1);
        expect(body.cards.some(c => c.cardId === 'other-card')).toBe(true);
    });
});

describe('signature-usage', () => {
    it('A20: counts worn, cast, casts, casts per fight worn and refused taps per signature', async () => {
        const body = await report<SignatureUsageReport>(`/v1/reports/signature-usage?build=${SIG}`);
        expect(body).toMatchObject({ report: 'signature-usage', build: SIG, fights: 3 });
        expect(body.fightsWornUnknown).toBe(0);
        expect(body.signatures).toEqual([
            // Worn in two fights, cast twice in one: 2 casts over 2 fights worn; two taps refused in the other.
            { signatureId: 'sig-crimson-covenant', fightsWorn: 2, fightsCast: 1, casts: 2, castsPerFight: 1, refused: 2 },
            // Worn once and never cast: still a row.
            { signatureId: 'sig-disarming-plea', fightsWorn: 1, fightsCast: 0, casts: 0, castsPerFight: 0, refused: 1 },
        ]);
    });

    it('fightsWornUnknown is 0 by schema: migration 0005 made signatures_json NOT NULL, so no row can be unknown', async () => {
        // The report's NULL probe can never match on live D1 (ADR-0004); this pins why, so a
        // migration that allows NULL again fails here and the ADR caveat gets revisited.
        const insertNull = env.DB.prepare(
            `INSERT INTO fights (received_at, solver, session_id, build_commit, app_build, enemy_id, player_level,
                enemy_hp_multiplier, outcome, turns, vitae_start, vitae_end, vitae_low, deck_json, relics_json, signatures_json, events_json)
             VALUES (0, 'T', 's-null', ?, 'x', 'gutter-wretch', 1, 1, 'defeat', 1, 1, 0, 0, '[]', '[]', NULL, '[]')`,
        ).bind('null0001');
        await expect(insertNull.run()).rejects.toThrow(/NOT NULL/i);
        const body = await report<SignatureUsageReport>('/v1/reports/signature-usage?build=null0001');
        expect(body.fightsWornUnknown).toBe(0);
    });

    it('counts a fight whose worn signatures were never recorded', async () => {
        // Live D1 cannot hold a NULL (the test above), so swap in a copy of the table without the NOT NULL,
        // seed a NULL row, an empty-array row and a worn row, read the report, and put the real table back.
        await env.DB.prepare('ALTER TABLE fights RENAME TO fights_real').run();
        try {
            await env.DB.prepare('CREATE TABLE fights AS SELECT * FROM fights_real WHERE 0').run();
            const insert = (id: number, sigs: string | null) => env.DB.prepare(
                `INSERT INTO fights (id, source, received_at, solver, session_id, build_commit, app_build, enemy_id, player_level,
                    enemy_hp_multiplier, outcome, turns, vitae_start, vitae_end, vitae_low, deck_json, relics_json, signatures_json, events_json)
                 VALUES (?, 'human', 0, 'T', 's-null', 'null0002', 'x', 'gutter-wretch', 1, 1, 'defeat', 1, 1, 0, 0, '[]', '[]', ?, '[]')`,
            ).bind(id, sigs).run();
            await insert(1, null);
            await insert(2, '[]');
            await insert(3, '["sig-crimson-covenant"]');
            const body = await report<SignatureUsageReport>('/v1/reports/signature-usage?build=null0002');
            expect(body.fights).toBe(3);
            expect(body.fightsWornUnknown).toBe(1);
            expect(body.signatures.map(x => x.signatureId)).toEqual(['sig-crimson-covenant']);
        } finally {
            await env.DB.prepare('DROP TABLE IF EXISTS fights').run();
            await env.DB.prepare('ALTER TABLE fights_real RENAME TO fights').run();
        }
    });

    it('is empty for a build that wore none, and reads every build without ?build=', async () => {
        const none = await report<SignatureUsageReport>(`/v1/reports/signature-usage?build=${OTHER}`);
        expect(none).toMatchObject({ fights: 1, signatures: [] });
        const all = await report<SignatureUsageReport>('/v1/reports/signature-usage');
        expect(all.build).toBeNull();
        expect(all.signatures.map(s => s.signatureId)).toContain('sig-crimson-covenant');
    });
});

describe('card-gaps', () => {
    it('names overwhelming threats, unspent live dice by colour and what ended each lost fight', async () => {
        const body = await report<CardGapsReport>(`/v1/reports/card-gaps?build=${BUILD}`);
        expect(body).toMatchObject({ report: 'card-gaps', build: BUILD, fights: 2 });
        expect(body.threats).toEqual([{ enemyId: 'gutter-wretch', threat: 'Gnaw', overwhelmed: 1, fights: 1 }]);
        // Turns 1 and 2 ended; turn 3 did not and the miss is not a live die.
        expect(body.unspentDice).toEqual([
            { enemyId: 'gutter-wretch', color: 'body', rolled: 2, unspent: 1 },
            { enemyId: 'gutter-wretch', color: 'heart', rolled: 2, unspent: 1 },
            { enemyId: 'gutter-wretch', color: 'wild', rolled: 1, unspent: 1 },
        ]);
        expect(body.defeats).toEqual([
            { enemyId: 'gutter-wretch', cause: 'DoT: Poison', fights: 1 },
            { enemyId: 'gutter-wretch', cause: 'Maul', fights: 1 },
        ]);
    });

    it('is empty for a build with no lost fight', async () => {
        const body = await report<CardGapsReport>(`/v1/reports/card-gaps?build=${OTHER}`);
        expect(body).toMatchObject({ fights: 1, threats: [], unspentDice: [], defeats: [] });
    });
});
