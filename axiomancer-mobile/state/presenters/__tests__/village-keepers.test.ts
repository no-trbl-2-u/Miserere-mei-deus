/**
 * The village keepers' words: each Act 1 village speaks
 * with its own keepers, read off the node the player stands on, and every
 * line obeys the Narrator's lint (no placeholder, no quotation mark, no
 * exclamation mark, semicolon or dash, no sentence over 40 words, the cap).
 */

import { describe, expect, it } from '@jest/globals';

import { selectVillageVM } from '../village.engine';
import {
    VILLAGE_DEFAULT_KEEPER_LINES,
    VILLAGE_KEEPER_LINES,
    villageKeeperLines,
} from '../village.copy';
import { BLACKSMITH_SMITH_LINE, BLACKSMITH_SMITH_LINES } from '../blacksmith.copy';
import {
    CHAPTER_COMPLETE_CHAPTER_NAME,
    chapterCompleteChapterName,
} from '../chapter-complete.copy';

const ACT1_VILLAGES = ['bw-t4', 'bw-m5', 'cw-18', 'bc-12', 'ld-14'];

/** Each village's speakers, from the story overview's casts; the manor's keepers have no names. */
const CAST: Record<string, { innkeeper?: string; shopkeeper?: string; smith?: string }> = {
    'bw-t4': { innkeeper: 'Hob Lathe', shopkeeper: 'Verity Scole', smith: 'Osric Kell' },
    'bw-m5': {},
    'cw-18': { innkeeper: 'Japheth Rook', shopkeeper: 'Dorcas Fell', smith: 'Amos Wray' },
    'bc-12': { innkeeper: 'Gil Thorne', shopkeeper: 'Mags Prowse', smith: 'Jory Hale' },
    'ld-14': { innkeeper: 'Ned Carrow', shopkeeper: 'Sabine Orme', smith: 'Ivo Bask' },
};

function villageState(world?: { currentMap?: { currentNode?: string } }, pendingNode?: string) {
    return {
        player: { currency: 20, health: 20, maxHealth: 100 },
        event: {
            pending: {
                state: pendingNode ? { world: { currentMap: { currentNode: pendingNode } } } : undefined,
                event: { kind: 'village', villageName: 'The Well', merchants: [], description: 'A well.' },
            },
        },
        world,
    } as never;
}

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const sentences = (s: string) => s.split(/(?<=[.?])\s+/).filter((x) => x.length > 3);
/** The cap counts spoken words: a leading "<Name> says," is left out. */
const spoken = (s: string) => words(s.replace(/^[A-Z][a-z]+ [A-Z][a-z]+ says,\s+/, ''));

function lint(line: string, cap: number): string[] {
    const out: string[] = [];
    if (line.includes('[content]')) out.push('placeholder');
    if (/["“”!;—–]| - /.test(line)) out.push('forbidden mark');
    if (sentences(line).some((s) => words(s) > 40)) out.push('sentence over 40 words');
    if (spoken(line) > cap) out.push(`over the ${cap}-word cap`);
    return out;
}

describe('the village keepers by village', () => {
    it('gives each Act 1 village its own innkeeper, bed and shopkeeper', () => {
        for (const nodeId of ACT1_VILLAGES) {
            const vm = selectVillageVM(villageState({ currentMap: { currentNode: nodeId } }));
            expect(vm.keepers).toEqual(VILLAGE_KEEPER_LINES[nodeId]);
            const cast = CAST[nodeId]!;
            if (cast.innkeeper) expect(vm.keepers.innkeeper.startsWith(`${cast.innkeeper} says, `)).toBe(true);
            if (cast.shopkeeper) expect(vm.keepers.shopkeeper.startsWith(`${cast.shopkeeper} says, `)).toBe(true);
            if (cast.smith) expect(BLACKSMITH_SMITH_LINES[nodeId]!.startsWith(`${cast.smith} says, `)).toBe(true);
        }
    });

    it('reads the node off the state the village resolved on when no world is given', () => {
        expect(selectVillageVM(villageState(undefined, 'cw-18')).keepers).toEqual(VILLAGE_KEEPER_LINES['cw-18']);
    });

    it('gives a village off the table, or no node, the lines true in any village', () => {
        expect(selectVillageVM(villageState({ currentMap: { currentNode: 'mw-3' } })).keepers).toEqual(VILLAGE_DEFAULT_KEEPER_LINES);
        expect(selectVillageVM(villageState()).keepers).toEqual(VILLAGE_DEFAULT_KEEPER_LINES);
        expect(villageKeeperLines(undefined)).toBe(VILLAGE_DEFAULT_KEEPER_LINES);
    });

    it('every keeper line passes the lint at its cap', () => {
        const problems: string[] = [];
        const all = { ...VILLAGE_KEEPER_LINES, default: VILLAGE_DEFAULT_KEEPER_LINES };
        for (const [id, lines] of Object.entries(all)) {
            for (const p of lint(lines.innkeeper, 45)) problems.push(`${id} innkeeper: ${p}`);
            for (const p of lint(lines.shopkeeper, 45)) problems.push(`${id} shopkeeper: ${p}`);
            for (const p of lint(lines.rest, 40)) problems.push(`${id} rest: ${p}`);
        }
        for (const [id, line] of Object.entries({ ...BLACKSMITH_SMITH_LINES, default: BLACKSMITH_SMITH_LINE })) {
            for (const p of lint(line, 45)) problems.push(`${id} smith: ${p}`);
        }
        expect(problems).toEqual([]);
    });
});

describe('the chapter complete screen names the chapter by map', () => {
    it('names each Act 1 map, and the Breakwater off the table', () => {
        expect(chapterCompleteChapterName('breakwater')).toBe('THE BREAKWATER');
        expect(chapterCompleteChapterName('charcoal-wood')).toBe('THE CHARCOAL WOOD');
        expect(chapterCompleteChapterName('beacon-crags')).toBe('THE BEACON CRAGS');
        expect(chapterCompleteChapterName('lantern-deep')).toBe('THE LANTERN DEEP');
        expect(chapterCompleteChapterName(undefined)).toBe(CHAPTER_COMPLETE_CHAPTER_NAME);
    });
});
