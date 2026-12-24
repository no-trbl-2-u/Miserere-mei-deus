/**
 * The mark a lane card's FREE line wears, decided in one place.
 *
 * The class is read from the printed lines (`programLinesFor`, so at the
 * card's own stat-scaled and upgraded numbers), never from a card's name:
 * the mark and the line cannot disagree. In order:
 *
 *   global       no FREE line of its own (a Global)
 *   glyph        one keyword and an amount
 *   tile         two keywords, each with an amount
 *   hex          the PAID line with other amounts (one, either or both)
 *   multiplier   the same, for one multiplier on a keyword with a glyph
 *   waiting      anything else: the face keeps the pill it has
 *
 * A duration, and an EXILE or DISCARD cost, do not make two lines differ. Pure.
 */

import type { Card } from '@mechanics';

import { programFreeCell, programLinesFor } from './card-program.engine';
import { glyphKeywordFor, type GlyphKeyword } from './keyword-glyph.engine';

/** A keyword a mark draws. CONVICTION has no glyph: its mark is the board's `◆`. */
export type FreeFaceKey = GlyphKeyword | 'CONVICTION';

/** One keyword of a FREE line and the amount it is drawn with. */
export interface FreeFacePart {
    keyword: FreeFaceKey;
    amount: string;
}

/** An amount on the PAID line to put a pill behind: `[start, end)` of the
 *  line `programLinesFor(card).paid`, and the text there. */
export interface PaidPill {
    start: number;
    end: number;
    text: string;
}

/** How a hexagon's amounts read: one, `n|m` ("one or the other"), or two small hexes. */
export type HexForm = 'one' | 'either' | 'both';

export type FreeFace =
    | { mark: 'global' | 'waiting'; freeLine: string }
    | { mark: 'glyph'; freeLine: string; part: FreeFacePart }
    | { mark: 'tile'; freeLine: string; parts: [FreeFacePart, FreeFacePart] }
    | { mark: 'hex'; freeLine: string; form: HexForm; amounts: string[]; pills: PaidPill[] }
    | { mark: 'multiplier'; freeLine: string; keyword: GlyphKeyword; amount: string; pills: PaidPill[] };

/** `KEYWORD n`, with the duration a status prints. */
const ITEM = /^([A-Z]+) \d+%?(?: for \d+ turns?)?$/;

function itemPart(item: string): FreeFacePart | null {
    const word = item.match(ITEM)?.[1];
    if (!word) return null;
    if (word === 'CONVICTION') return { keyword: word, amount: `+${item.match(/\d+/)![0]}` };
    const keyword = glyphKeywordFor(word);
    const cell = programFreeCell(item);
    return keyword && cell ? { keyword, amount: cell.value } : null;
}

/** The line's parts when it is nothing but keywords with amounts, else null. */
function keywordItems(line: string): FreeFacePart[] | null {
    const parts = line.split(', ').map(itemPart);
    return parts.every((p): p is FreeFacePart => p !== null) ? parts : null;
}

/** A word of a line as the two lines are compared. */
interface Token {
    /** What must match across the lines; `#` for an amount. */
    shape: string;
    /** Set on an amount: how a mark prints it. */
    amount?: string;
    /** Where the amount is printed; absent when the line only implies it. */
    at?: PaidPill;
}

const WORDS = /\d+×|\d+%?|[A-Za-z']+|[^\sA-Za-z\d]/g;

function amountToken(amount: string, at?: PaidPill): Token {
    return { shape: '#', amount, at };
}

/** The line as tokens, without its EXILE and DISCARD costs and its durations,
 *  and with the amounts it only implies written in. */
function tokens(line: string): Token[] {
    const words = [...line.matchAll(WORDS)].map((m) => ({ text: m[0], start: m.index, end: m.index + m[0].length }));
    const out: Token[] = [];
    let sentenceStart = true;
    for (let i = 0; i < words.length; i += 1) {
        const at = words[i];
        const word = at.text;
        const next = words[i + 1]?.text;
        if (sentenceStart && (word === 'EXILE' || word === 'DISCARD')) {
            while (i < words.length && words[i].text !== '.') i += 1;
            continue;
        }
        sentenceStart = word === '.';
        if (word === '.') continue;
        if (word === 'for' && /^\d+$/.test(next ?? '') && /^turns?$/.test(words[i + 2]?.text ?? '')) {
            i += 2;
            continue;
        }
        // "= 2× damage" and "= half your X" print the multiplier; a bare "= the damage" is once it.
        if (word === '=' && (next === 'half' || next?.endsWith('×'))) continue;
        if (/^\d/.test(word)) out.push(amountToken(word, at));
        else if (word === '=') out.push(amountToken('1×', at));
        else if (word === 'half') out.push(amountToken('½', at));
        else if (word === 'all' && (next === 'your' || next === 'of')) {
            // "1 of your debuffs" against "all your debuffs".
            out.push(amountToken(word, at));
            if (next === 'your') out.push({ shape: 'of' });
        } else if (word === 'the' && out[out.length - 1]?.amount?.match(/×|½/)) {
            // "half the damage" against "2× damage".
        } else if (word === '+' && /^(?:your|foe's)$/.test((next === 'the' ? words[i + 2]?.text : next) ?? '')) {
            // "+ the foe's STORM" is once the STORM.
            out.push({ shape: word }, amountToken('1×'));
            if (next === 'the') i += 1;
        } else if (word === 'last' && !/^\d/.test(next ?? '')) {
            // "the last MERCY card" is the last 1.
            out.push({ shape: word }, amountToken('1'));
        } else {
            out.push({ shape: word.toLowerCase().replace(/^cards$/, 'card') });
        }
    }
    return out;
}

/** The hexagon a FREE line wears when the PAID line is the same line with
 *  other amounts, or null when the lines differ or no amount does. */
function hexFace(freeLine: string, paidLine: string): FreeFace | null {
    const free = tokens(freeLine);
    const paid = tokens(paidLine);
    // PAID ends "with 2× DEAL" and FREE says nothing of it: FREE has it once.
    const tail = paid.slice(-3);
    if (free.length === paid.length - 3 && tail[0].shape === 'with' && tail[1].amount?.endsWith('×')) {
        free.push(tail[0], amountToken('1×'), tail[2]);
    }
    if (free.length !== paid.length || free.some((t, i) => t.shape !== paid[i].shape)) return null;
    const changed = free.flatMap((t, i) => (t.amount !== undefined && t.amount !== paid[i].amount ? [i] : []));
    if (changed.length === 0) return null;
    const branches = /\bor\b|\bif not\b/.test(freeLine);
    // The same amount in every place reads as one, "INFERNO 1, BLIZZARD 1, STORM 1" a 1; an "or" keeps both.
    const each = changed.map((i) => free[i].amount!);
    const amounts = !branches && new Set(each).size === 1 ? each.slice(0, 1) : each;
    if (amounts.length > 2) return null;
    const pills = changed.flatMap((i) => {
        const at = paid[i].at;
        return at ? [{ start: at.start, end: at.end, text: at.text }] : [];
    });
    if (amounts.length === 2) {
        const form: HexForm = branches ? 'either' : 'both';
        return { mark: 'hex', freeLine, form, amounts, pills };
    }
    const keyword = changed.length === 1 && /×|½/.test(amounts[0]) ? glyphKeywordFor(free[changed[0] - 1]?.shape) : null;
    return keyword
        ? { mark: 'multiplier', freeLine, keyword, amount: amounts[0], pills }
        : { mark: 'hex', freeLine, form: 'one', amounts, pills };
}

/**
 * The mark a card's FREE line wears, and the PAID amounts to pill. A card
 * with no `program` (a grey starter) reads `waiting`: its face is unchanged.
 *
 * @example freeFace(salve) // { mark: 'tile', parts: [HEAL 2, DRAW 1], ... }
 */
export function freeFace(card: Card): FreeFace {
    const { free: freeLine, paid: paidLine } = programLinesFor(card);
    if (card.program?.global) return { mark: 'global', freeLine };
    if (!card.program?.free) return { mark: 'waiting', freeLine };
    const parts = keywordItems(freeLine);
    if (parts?.length === 1) return { mark: 'glyph', freeLine, part: parts[0] };
    if (parts?.length === 2) return { mark: 'tile', freeLine, parts: [parts[0], parts[1]] };
    return hexFace(freeLine, paidLine) ?? { mark: 'waiting', freeLine };
}
