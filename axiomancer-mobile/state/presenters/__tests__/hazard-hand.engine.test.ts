/**
 * The hazard hand's moves: a first touch shows a half, a second plays it, a
 * touch on a played card takes it back. Every play runs on the real puzzle
 * session, over every puzzle written so far.
 */

import { describe, expect, it } from '@jest/globals';

import {
    BREAKWATER_HAZARD_NODES,
    BREAKWATER_HAZARD_PUZZLES,
    confirmHazardPuzzle,
    createHazardPuzzleSession,
    getHazardCardDef,
    getHazardPuzzleCandidate,
    HAZARD_PUZZLE_CANDIDATES,
    hazardProjectedProgress,
    hazardPuzzleUnlockSubsets,
    playHazardPuzzleMoves,
    solveHazardPuzzle,
    type HazardDieKind,
    type HazardPuzzleCandidate,
    type HazardPuzzleSession,
} from '@mechanics';

import meadowLine from '@/scripts/lib/hazard-meadow-line.json';

import {
    dieForHalf,
    dropDieOnCard,
    handColumns,
    hazardFlatName,
    holdHazardPost,
    playHalf,
    previewHalf,
    selectHazardHandVM,
    selectHazardPost,
    takeBack,
    touchHalf,
    type HazardHalf,
    type HazardHalfPick,
    type HazardHandCardVM,
} from '../hazard-hand.engine';
import { hazardDieVM, type HazardDieVM } from '../hazard.engine';

const HALVES: readonly HazardHalf[] = ['free', 'die'];
const meadow = () => getHazardPuzzleCandidate(BREAKWATER_HAZARD_PUZZLES['bw-m2']!);
const open = (c: HazardPuzzleCandidate = meadow()) => createHazardPuzzleSession(c, c.route);
const uidOf = (s: HazardPuzzleSession, cardId: string) => s.board.hand.find((h) => h.cardId === cardId)!.uid;
const totals = (s: HazardPuzzleSession) => hazardProjectedProgress(s.board);

/** Every board `playHalf` can reach, one per distinct set of cards, dice and draws. */
function walk(start: HazardPuzzleSession, visit: (s: HazardPuzzleSession) => void): void {
    const seen = new Set<string>();
    const step = (s: HazardPuzzleSession): void => {
        const b = s.board;
        const kind = new Map(b.dice.map((d) => [d.id, d.kind]));
        const key = [
            b.hand.map((h) => h.cardId).sort().join(),
            b.play.map((p) => `${p.cardId}:${p.dieId ? kind.get(p.dieId) : ''}`).sort().join(),
            b.dice.map((d) => (d.state === 'available' ? d.kind : '-')).join(),
            b.drawPile.length,
            b.rerollFaces?.length,
        ].join('|');
        if (seen.has(key)) return;
        seen.add(key);
        visit(s);
        for (const h of b.hand) {
            for (const half of HALVES) {
                const next = playHalf(s, { uid: h.uid, half });
                if (next !== s) step(next);
            }
        }
    };
    step(start);
}

/** The cards of a won board that did something, as the solver lists them. */
function winningSet(s: HazardPuzzleSession): string | null {
    const done = confirmHazardPuzzle(s);
    if (!done.result!.cleared) return null;
    return done.board.play
        .filter((p) => {
            const def = getHazardCardDef(p.cardId);
            return p.dieId !== null || (def.effect && !def.dead) || def.f !== 0 || def.e !== 0;
        })
        .map((p) => p.cardId)
        .sort()
        .join();
}

/** The session with these dice in place of its own. */
const withDice = (s: HazardPuzzleSession, kinds: readonly HazardDieKind[]): HazardPuzzleSession => ({
    ...s,
    board: { ...s.board, dice: kinds.map((kind, i) => ({ id: `d${i}`, kind, state: 'available' as const })) },
});

describe('the die picked for the player (341 A4)', () => {
    it('there are thirty puzzles to check', () => expect(HAZARD_PUZZLE_CANDIDATES).toHaveLength(30));

    it.each(HAZARD_PUZZLE_CANDIDATES.map((c) => [c.id, c] as const))('%s: loses no winning set of cards', (_id, candidate) => {
        const reached = new Set<string | null>();
        walk(open(candidate), (s) => reached.add(winningSet(s)));
        const free = solveHazardPuzzle(candidate, candidate.route);
        expect(free.overBudget).toBe(false);
        const wanted = new Set(free.winningStaged.map((ids) => [...ids].sort().join()));
        expect(wanted.size).toBeGreaterThan(0);
        expect([...wanted].filter((set) => !reached.has(set))).toEqual([]);
    });

    it('takes its own colour before yellow, and the leftmost of two', () => {
        const base = open();
        const uid = uidOf(base, 'haul');
        expect(dieForHalf(withDice(base, ['gold', 'blue', 'red', 'red']), uid)).toBe('d2');
        expect(dieForHalf(withDice(base, ['blue', 'gold', 'gold']), uid)).toBe('d1');
        expect(dieForHalf(withDice(base, ['blue', 'hex']), uid)).toBeNull();
        expect(dieForHalf(base, 'nobody')).toBeNull();
    });
});

describe('two touches play a card (341 A5)', () => {
    it('a first touch leaves the session as it was and gives the change in both totals', () => {
        const s = open();
        const haul = uidOf(s, 'haul');
        const def = getHazardCardDef('haul');
        const first = touchHalf(s, null, { uid: haul, half: 'die' });
        expect(first).toEqual({ session: s, gold: { uid: haul, half: 'die' }, result: 'shown', moves: [] });
        expect(first.session).toBe(s);
        expect(previewHalf(s, first.gold!)!.change).toEqual({ force: def.fp ?? def.f, escape: def.ep ?? def.e });
        expect(selectHazardHandVM(s, handColumns(meadow(), []), first.gold).gain).toEqual({ force: def.fp ?? def.f, escape: def.ep ?? def.e });
    });

    it('a second touch plays the half', () => {
        const s = open();
        const pick = { uid: uidOf(s, 'haul'), half: 'die' } as const;
        const change = previewHalf(s, pick)!.change;
        const second = touchHalf(s, pick, pick);
        expect(second.result).toBe('played');
        expect(second.gold).toBeNull();
        expect(totals(second.session)).toEqual(change);
        expect(second.session.board.play).toEqual([expect.objectContaining({ uid: pick.uid })]);
    });

    it('a touch on another half moves the gold and plays nothing', () => {
        const s = open();
        const [a, b] = [uidOf(s, 'haul'), uidOf(s, 'scram')];
        const moved = touchHalf(s, { uid: a, half: 'die' }, { uid: a, half: 'free' });
        expect(moved).toEqual({ session: s, gold: { uid: a, half: 'free' }, result: 'shown', moves: [] });
        const other = touchHalf(s, moved.gold, { uid: b, half: 'free' });
        expect(other).toEqual({ session: s, gold: { uid: b, half: 'free' }, result: 'shown', moves: [] });
    });

    it('a second touch too soon after the first plays nothing', () => {
        const s = open();
        const pick = { uid: uidOf(s, 'haul'), half: 'free' } as const;
        expect(touchHalf(s, pick, pick, 249)).toEqual({ session: s, gold: pick, result: 'held', moves: [] });
        expect(touchHalf(s, pick, pick, 250).result).toBe('played');
    });

    it('a half with no die for it refuses and leaves the gold where it was', () => {
        const s = withDice(open(), []);
        const gold = { uid: uidOf(s, 'scram'), half: 'free' } as const;
        expect(touchHalf(s, gold, { uid: uidOf(s, 'haul'), half: 'die' })).toEqual({ session: s, gold, result: 'refused', moves: [] });
        expect(playHalf(s, { uid: uidOf(s, 'haul'), half: 'die' })).toBe(s);
    });

    it('a dragged die turns the right half gold with that die, and a touch plays that one', () => {
        const s = withDice(open(), ['red', 'gold', 'blue']);
        const haul = uidOf(s, 'haul');
        expect(dieForHalf(s, haul)).toBe('d0');
        const dropped = dropDieOnCard(s, null, haul, 'd1');
        expect(dropped).toEqual({ session: s, gold: { uid: haul, half: 'die', dieId: 'd1' }, result: 'shown', moves: [] });
        const played = touchHalf(s, dropped.gold, { uid: haul, half: 'die' }).session;
        expect(played.board.play[0]!.dieId).toBe('d1');
        expect(dropDieOnCard(s, null, haul, 'd2')).toEqual({ session: s, gold: null, result: 'refused', moves: [] });
    });

    it('a gold half is not played: a confirm counts only what was', () => {
        const s = open();
        const shown = touchHalf(s, null, { uid: uidOf(s, 'haul'), half: 'die' });
        const result = confirmHazardPuzzle(shown.session).result!;
        expect([result.force, result.escape]).toEqual([0, 0]);
    });
});

describe('the moves behind a touch (341 A20)', () => {
    it('names the session\'s own moves, which replay to the same board', () => {
        const s = open();
        const pick = { uid: uidOf(s, 'windread'), half: 'die' } as const;
        const played = touchHalf(s, pick, pick);
        expect(played.moves.map((m) => m.type)).toEqual(['stage', 'power', 'apply']);
        expect(playHazardPuzzleMoves(s, [...played.moves])).toEqual(played.session);
        const haul = { uid: uidOf(s, 'haul'), half: 'free' } as const;
        const staged = touchHalf(s, haul, haul);
        expect(staged.moves).toEqual([{ type: 'stage', uid: haul.uid }]);
        expect(touchHalf(staged.session, null, haul).moves).toEqual([{ type: 'unstage', uid: haul.uid }]);
    });

    it('the browser walk\'s touches win River meadow with no stats unlocked', () => {
        const line = meadowLine as unknown as [string, HazardHalf][];
        const end = line.reduce((s, [name, half]) => {
            const next = playHalf(s, { uid: s.board.hand.find((h) => hazardFlatName(getHazardCardDef(h.cardId).name) === name)!.uid, half });
            expect(next).not.toBe(s);
            return next;
        }, open());
        expect(confirmHazardPuzzle(end).result!.cleared).toBe(true);
    });
});

describe('taking a card back (341 A6)', () => {
    it.each(BREAKWATER_HAZARD_NODES.map((n) => [n]))('%s: a half that only adds comes back whole, one that did something stays', (nodeId) => {
        const s = open(getHazardPuzzleCandidate(BREAKWATER_HAZARD_PUZZLES[nodeId]!));
        const drawn = (at: HazardPuzzleSession) => [at.board.drawPile.length, at.board.rerollFaces?.length ?? 0];
        for (const h of s.board.hand) {
            for (const half of HALVES) {
                const pick: HazardHalfPick = { uid: h.uid, half };
                const preview = previewHalf(s, pick);
                if (!preview) continue;
                const played = playHalf(s, pick);
                const back = touchHalf(played, null, pick);
                // Something was drawn or rolled, so it is locked, whatever the preview says.
                if (String(drawn(played)) !== String(drawn(s))) expect(preview.locks).toBe(true);
                expect(touchHalf(s, pick, pick).result).toBe(preview.locks ? 'locked-in' : 'played');
                if (preview.locks) {
                    expect(back).toEqual({ session: played, gold: null, result: 'held', moves: [] });
                    expect(takeBack(played, h.uid)).toBe(played);
                } else {
                    expect(back.result).toBe('taken-back');
                    expect(totals(back.session)).toEqual(totals(s));
                    expect(back.session.board.dice).toEqual(s.board.dice);
                }
            }
        }
    });

    it('River meadow has halves that lock and halves that come back, and these are which', () => {
        const s = open();
        const locks = (half: HazardHalf) => s.board.hand.filter((h) => previewHalf(s, { uid: h.uid, half })?.locks).map((h) => h.cardId).sort();
        expect(locks('free')).toEqual(['footing', 'oath', 'windread']);
        // Oath's die half needs the yellow die Read the Wind makes, so it cannot be played yet.
        expect(locks('die')).toEqual(['footing', 'windread']);
    });

    it('either half of a played card takes it back, and drops the gold', () => {
        const s = open();
        const haul = uidOf(s, 'haul');
        const played = playHalf(s, { uid: haul, half: 'die' });
        const back = touchHalf(played, { uid: uidOf(s, 'scram'), half: 'free' }, { uid: haul, half: 'free' });
        expect(back.result).toBe('taken-back');
        expect(back.gold).toBeNull();
        expect(back.session.board.play).toEqual([]);
    });

    it('nothing moves once the round is over', () => {
        const s = open();
        const pick = { uid: uidOf(s, 'haul'), half: 'free' } as const;
        const over = confirmHazardPuzzle(playHalf(s, pick));
        expect(touchHalf(over, null, pick)).toEqual({ session: over, gold: null, result: 'held', moves: [] });
        expect(previewHalf(over, { uid: uidOf(s, 'scram'), half: 'free' })).toBeNull();
    });
});

describe('two columns that never shuffle (341 A7)', () => {
    const cards = (column: readonly HazardHandCardVM[]) => column.map((c) => (c.state === 'undrawn' ? null : c.cardId));

    it.each(BREAKWATER_HAZARD_NODES.map((n) => [n]))('%s: every order of play keeps every card in its place, four to a side at most', (nodeId) => {
        const candidate = getHazardPuzzleCandidate(BREAKWATER_HAZARD_PUZZLES[nodeId]!);
        const columns = handColumns(candidate, []);
        expect(Math.max(columns.left.length, columns.right.length)).toBeLessThanOrEqual(4);
        let boards = 0;
        const where = (session: HazardPuzzleSession) => {
            const vm = selectHazardHandVM(session, columns);
            return [vm.left, vm.right].map((side) => side.map((c) => (c.state === 'undrawn' ? null : c.uid)));
        };
        walk(open(candidate), (s) => {
            boards += 1;
            const vm = selectHazardHandVM(s, columns);
            for (const side of ['left', 'right'] as const) {
                cards(vm[side]).forEach((id, row) => {
                    if (id !== null) expect(id).toBe(columns[side][row]!.cardId);
                    else expect(columns[side][row]!.dealt).toBe(false);
                });
            }
            const named = [...vm.left, ...vm.right].filter((c) => c.state !== 'undrawn').length;
            expect(named).toBe(s.board.hand.length + s.board.play.length);
            expect(vm.toDraw).toBe(columns.left.length + columns.right.length - named);
            for (const p of s.board.play) expect(where(takeBack(s, p.uid))).toEqual(where(s));
        });
        expect(boards).toBeGreaterThan(10);
    });

    it('four to a side at most on all thirty, whatever the stats unlock', () => {
        for (const c of HAZARD_PUZZLE_CANDIDATES) {
            for (const unlocks of hazardPuzzleUnlockSubsets(c)) {
                const { left, right } = handColumns(c, unlocks);
                expect(Math.max(left.length, right.length)).toBeLessThanOrEqual(4);
            }
        }
    });

    it('red left, blue right, the rest under them, undrawn at the foot', () => {
        const kinds = (c: HazardPuzzleCandidate) => {
            const { left, right } = handColumns(c, []);
            return [left, right].map((side) => side.map((p) => `${p.kind}${p.dealt ? '' : '*'}`).join(' '));
        };
        expect(kinds(meadow())).toEqual(['red purple gold red*', 'blue purple blue*']);
    });

    it('a side that is already full sends a card across', () => {
        const crowd = { ...meadow(), hand: ['haul', 'haul', 'grip', 'grip', 'grip', 'scram'], reserve: [] };
        const { left, right } = handColumns(crowd, []);
        expect([left.length, right.length]).toEqual([4, 2]);
    });

    it('past eight cards a side is full at half of them', () => {
        const sides = (n: number) => {
            const { left, right } = handColumns({ ...meadow(), hand: Array.from({ length: n }, () => 'haul'), reserve: [] }, []);
            return [left.length, right.length];
        };
        expect([8, 9, 12, 13].map(sides)).toEqual([[4, 4], [5, 4], [6, 6], [7, 6]]);
    });

    it('past eight cards a red one stays on its own side until half of them are there', () => {
        const kinds = (hand: string[]) => {
            const { left, right } = handColumns({ ...meadow(), hand, reserve: [] }, []);
            return [left, right].map((side) => side.map((p) => p.kind).join(' '));
        };
        // Ten cards, so a side takes five: with four the fifth red one would cross over.
        expect(kinds(['haul', 'haul', 'haul', 'haul', 'haul', 'haul', 'scram', 'scram', 'scram', 'scram'])).toEqual([
            'red red red red red',
            'red blue blue blue blue',
        ]);
    });

    it('there are seven Breakwater hazards to walk', () => expect(BREAKWATER_HAZARD_NODES).toHaveLength(7));

    it('an undrawn card gives nothing away', () => {
        const s = open();
        const vm = selectHazardHandVM(s, handColumns(meadow(), []));
        const undrawn = [...vm.left, ...vm.right].filter((c) => c.state === 'undrawn');
        expect(undrawn).toHaveLength(vm.toDraw);
        for (const c of undrawn) expect(Object.keys(c).sort()).toEqual(['index', 'state']);
    });
});

describe('what the screen reads', () => {
    it('marks the half in use, dims the other, and names the die it took', () => {
        const s = open();
        const haul = uidOf(s, 'haul');
        const columns = handColumns(meadow(), []);
        const find = (session: HazardPuzzleSession, gold: HazardHalfPick | null = null) => {
            const vm = selectHazardHandVM(session, columns, gold);
            const card = [...vm.left, ...vm.right].find((c) => c.state !== 'undrawn' && c.uid === haul)!;
            if (card.state === 'undrawn') throw new Error('haul is dealt');
            return card;
        };
        expect([find(s).state, find(s).free.state, find(s).die.state, find(s).die.dieKind]).toEqual(['open', 'ready', 'ready', null]);
        const gold = find(s, { uid: haul, half: 'die' });
        expect([gold.free.state, gold.die.state, gold.die.dieKind]).toEqual(['ready', 'gold', 'red']);
        const played = find(playHalf(s, { uid: haul, half: 'die' }));
        expect([played.state, played.free.state, played.die.state, played.die.dieKind]).toEqual(['played', 'dim', 'used', 'red']);
        const free = find(playHalf(s, { uid: haul, half: 'free' }));
        expect([free.state, free.free.state, free.die.state]).toEqual(['played', 'used', 'dim']);
    });

    it('knows the goal is reached from what is played, not from the gold half', () => {
        const base = open();
        const uid = uidOf(base, 'haul');
        const met = (goal: HazardPuzzleSession['goal'], played: boolean) => {
            const s = { ...base, goal };
            const pick = { uid, half: 'free' } as const;
            return selectHazardHandVM(played ? playHalf(s, pick) : s, handColumns(meadow(), []), played ? null : pick).met;
        };
        const force = getHazardCardDef('haul').f;
        expect([met(force, false), met(force, true), met(force + 1, true)]).toEqual([false, true, false]);
        expect([met([force, 0], true), met([force, 1], true)]).toEqual([true, false]);
    });

    it('blames the dice only where a die could play the half', () => {
        const half = (s: HazardPuzzleSession, which: HazardHalf) => {
            const vm = selectHazardHandVM(s, handColumns(meadow(), []));
            const card = [...vm.left, ...vm.right].find((c) => c.state !== 'undrawn' && c.uid === s.board.hand[0]!.uid)!;
            if (card.state === 'undrawn') throw new Error('the first card is dealt');
            return card[which];
        };
        const blames = 'No die you have fits it.';
        const s = open();
        expect(half(withDice(s, ['hex']), 'die').spoken).toContain(blames);
        const cracked: HazardPuzzleSession = { ...s, board: { ...s.board, hand: s.board.hand.map((h, i) => (i === 0 ? { ...h, cardId: 'crack' } : h)) } };
        expect(half(cracked, 'die').state).toBe('dim');
        expect(half(cracked, 'die').spoken).not.toContain(blames);
        const over = confirmHazardPuzzle(withDice(s, ['hex']));
        for (const which of HALVES) {
            expect(half(over, which).state).toBe('dim');
            expect(half(over, which).spoken).not.toContain(blames);
        }
    });

    it('prints a name in upper and lower case', () => {
        expect(['READ THE WIND', 'DEAD-MAN HAUL', "WAYFARER'S TITHE"].map(hazardFlatName)).toEqual(['Read the Wind', 'Dead-Man Haul', "Wayfarer's Tithe"]);
    });

    it('a half that did something is locked', () => {
        const s = open();
        const wind = uidOf(s, 'windread');
        const vm = selectHazardHandVM(playHalf(s, { uid: wind, half: 'free' }), handColumns(meadow(), []));
        expect([...vm.left, ...vm.right].map((c) => c.state)).toContain('locked');
    });

    it('CONFIRM locks no card that did nothing', () => {
        const s = open();
        const [wind, haul] = [uidOf(s, 'windread'), uidOf(s, 'haul')];
        const played = playHalf(playHalf(s, { uid: wind, half: 'free' }), { uid: haul, half: 'free' });
        const states = (session: HazardPuzzleSession) => {
            const vm = selectHazardHandVM(session, handColumns(meadow(), []));
            return [...vm.left, ...vm.right].map((c) => c.state);
        };
        const closed = confirmHazardPuzzle(played);
        expect(closed.board.play.every((e) => e.applied)).toBe(true);
        expect(states(closed)).toEqual(states(played));
    });
});

describe('the post (341 A14, A15)', () => {
    const dice = (kinds: readonly HazardDieVM['kind'][], spent: readonly number[] = []): HazardDieVM[] =>
        kinds.map((kind, i) => hazardDieVM({ id: `d${i}`, kind, temporary: false, state: spent.includes(i) ? 'spent' : 'available' }));
    const places = (vms: HazardDieVM[]) => selectHazardPost(vms).map((p) => [p.key, p.die.id, p.count]);

    it('gives a used die no place, and up to six dice one each', () => {
        expect(places(dice(['red', 'blue', 'gold'], [1]))).toEqual([['d0', 'd0', 1], ['d2', 'd2', 1]]);
        expect(selectHazardPost(dice(['red', 'red', 'red', 'red', 'red', 'red']))).toHaveLength(6);
    });

    it('stacks seven or more by colour, the leftmost on top, and spreads them again at six', () => {
        const seven = ['red', 'blue', 'red', 'gold', 'blue', 'red', 'red'] as const;
        expect(places(dice(seven))).toEqual([['red', 'd0', 4], ['blue', 'd1', 2], ['gold', 'd3', 1]]);
        expect(places(dice([...seven, 'red'], [0]))).toEqual([['blue', 'd1', 2], ['red', 'd2', 4], ['gold', 'd3', 1]]);
        expect(selectHazardPost(dice(seven, [0]))).toHaveLength(6);
    });

    it('held still, keeps its places and says what is left on each', () => {
        const seven = ['red', 'blue', 'red', 'gold', 'blue', 'red', 'red'] as const;
        const held = (drawn: HazardDieVM[], now: HazardDieVM[]) => holdHazardPost(selectHazardPost(drawn), now).map((p) => p && [p.key, p.die.id, p.count]);
        // Seven stacks, then one is spent: six would spread, but not under a finger.
        expect(held(dice(seven), dice(seven, [0]))).toEqual([['red', 'd2', 3], ['blue', 'd1', 2], ['gold', 'd3', 1]]);
        expect(held(dice(seven), dice(seven, [3]))).toEqual([['red', 'd0', 4], ['blue', 'd1', 2], null]);
        // Six apart, then one comes back: seven would stack.
        expect(held(dice(seven, [6]), dice(seven))).toEqual(['d0', 'd1', 'd2', 'd3', 'd4', 'd5'].map((id) => [id, id, 1]));
        expect(held(dice(seven, [6]), dice(seven, [2, 6]))[2]).toBeNull();
    });
});
