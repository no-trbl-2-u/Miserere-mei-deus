// guard-test: pins today's per-file counts of unnamed controls, so it passes on the parent by design
/**
 * Every tappable thing and every image on a player screen is named or hidden
 * for the screen reader, and the count of the ones that are not only falls.
 *
 * This is a source scan, not a render: it counts, per file, the pressables
 * that do not carry a role together with a label, and the images that carry
 * neither a label nor a hide mark. A rise fails with the file and the line; a
 * fall without the record following fails too, so the record is always the
 * real count (the same two directions as the content-placeholder ratchet).
 */
import * as fs from 'fs';
import * as path from 'path';

import record from './a11y-unlabelled.counts.json';

type Gap = { kind: 'pressables' | 'images'; line: number };
type Counts = Record<string, { pressables?: number; images?: number }>;

const PRESSABLE_TAGS = ['Pressable', 'TouchableOpacity', 'TouchableWithoutFeedback', 'TouchableHighlight', 'Button'];
const IMAGE_TAGS = ['ImageBackground', 'Image'];
const TAG_OPEN = new RegExp(`<(${[...PRESSABLE_TAGS, ...IMAGE_TAGS].join('|')})(?=[\\s/>])`, 'g');

const ROLE_ATTRS = ['accessibilityRole', 'role'];
const LABEL_ATTRS = ['accessibilityLabel', 'aria-label'];
const HIDE_ATTRS = ['importantForAccessibility', 'accessibilityElementsHidden', 'aria-hidden'];
const NAMED_SPREAD = /\.\.\.\s*[\w.$]*?(?:a11y|A11y|Props)\b/;

/** One opening tag's top-level attributes: names, raw values, and spread bodies. */
export function readTag(source: string, from: number): { attrs: Map<string, string>; spreads: string[] } {
    const attrs = new Map<string, string>();
    const spreads: string[] = [];
    let i = from;
    let name = '';
    const skipString = (quote: string): number => {
        let j = i + 1;
        while (j < source.length && source[j] !== quote) j += source[j] === '\\' ? 2 : 1;
        return j + 1;
    };
    const skipBraces = (): number => {
        let depth = 0;
        let j = i;
        while (j < source.length) {
            const c = source[j];
            if (c === '/' && source[j + 1] === '/') {
                while (j < source.length && source[j] !== '\n') j += 1;
                continue;
            }
            if (c === '/' && source[j + 1] === '*') {
                j = source.indexOf('*/', j + 2) + 2;
                continue;
            }
            if (c === "'" || c === '"') {
                const save = i;
                i = j;
                j = skipString(c);
                i = save;
                continue;
            }
            if (c === '`') {
                j += 1;
                let tdepth = 0;
                while (j < source.length && !(source[j] === '`' && tdepth === 0)) {
                    if (source[j] === '$' && source[j + 1] === '{') {
                        tdepth += 1;
                        j += 2;
                    } else if (source[j] === '}' && tdepth > 0) {
                        tdepth -= 1;
                        j += 1;
                    } else j += source[j] === '\\' ? 2 : 1;
                }
                j += 1;
                continue;
            }
            if (c === '{') depth += 1;
            if (c === '}') {
                depth -= 1;
                if (depth === 0) return j + 1;
            }
            j += 1;
        }
        return j;
    };
    // Skip the tag name, then read attributes until the tag's own `>`.
    while (i < source.length && /[\w.]/.test(source[i])) i += 1;
    while (i < source.length) {
        const c = source[i];
        if (c === '>') break;
        if (c === '/' && source[i + 1] === '>') break;
        if (c === '{') {
            const end = skipBraces();
            const body = source.slice(i + 1, end - 1).trim();
            if (body.startsWith('...')) spreads.push(body);
            i = end;
            continue;
        }
        if (/[\w-]/.test(c)) {
            name = '';
            while (i < source.length && /[\w-]/.test(source[i])) name += source[i++];
            while (/\s/.test(source[i] ?? '')) i += 1;
            if (source[i] === '=') {
                i += 1;
                while (/\s/.test(source[i] ?? '')) i += 1;
                const start = i;
                if (source[i] === '{') i = skipBraces();
                else if (source[i] === '"' || source[i] === "'") i = skipString(source[i]);
                attrs.set(name, source.slice(start, i).replace(/\s+/g, ''));
            } else attrs.set(name, 'true');
            continue;
        }
        i += 1;
    }
    return { attrs, spreads };
}

/** Every unnamed pressable and unnamed, unhidden image in one source text. */
export function findGaps(source: string): Gap[] {
    const gaps: Gap[] = [];
    TAG_OPEN.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = TAG_OPEN.exec(source))) {
        const tag = match[1];
        const { attrs, spreads } = readTag(source, match.index + 1);
        const has = (names: string[]) => names.some((n) => attrs.has(n));
        const line = source.slice(0, match.index).split('\n').length;
        if (PRESSABLE_TAGS.includes(tag)) {
            const named = has(LABEL_ATTRS) || spreads.some((s) => NAMED_SPREAD.test(s));
            if (!(has(ROLE_ATTRS) && named)) gaps.push({ kind: 'pressables', line });
        } else {
            const hidden = attrs.get('accessible') === '{false}' || has(HIDE_ATTRS);
            if (!(has(LABEL_ATTRS) || hidden)) gaps.push({ kind: 'images', line });
        }
    }
    return gaps;
}

const REPO = path.resolve(__dirname, '../../..');
const ROOTS = ['axiomancer-mobile/app', 'axiomancer-mobile/components'];
const SKIP_DIRS = new Set(['node_modules', '__tests__', 'fixtures', 'e2e', 'test-utils', '.expo', 'dist', 'coverage', 'dev']);
const TEST_FILE = /\.(test|spec)\.[a-z]+$|\.fixture\.[a-z]+$/;

function walk(dir: string, out: string[]): void {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.isDirectory()) {
            if (!SKIP_DIRS.has(entry.name) && !entry.name.startsWith('.') && !entry.name.startsWith('dev')) {
                walk(path.join(dir, entry.name), out);
            }
        } else if (/\.tsx$/.test(entry.name) && !TEST_FILE.test(entry.name) && !entry.name.startsWith('Debug')) {
            out.push(path.join(dir, entry.name));
        }
    }
}

function scan(): { counts: Counts; lines: Record<string, Gap[]> } {
    const files: string[] = [];
    for (const root of ROOTS) walk(path.join(REPO, root), files);
    const counts: Counts = {};
    const lines: Record<string, Gap[]> = {};
    for (const file of files.sort()) {
        const gaps = findGaps(fs.readFileSync(file, 'utf8'));
        if (gaps.length === 0) continue;
        const rel = path.relative(REPO, file).split(path.sep).join('/');
        lines[rel] = gaps;
        const entry: { pressables?: number; images?: number } = {};
        for (const kind of ['pressables', 'images'] as const) {
            const n = gaps.filter((g) => g.kind === kind).length;
            if (n > 0) entry[kind] = n;
        }
        counts[rel] = entry;
    }
    return { counts, lines };
}

function expectNone(items: string[], howToFix: string): void {
    if (items.length > 0) throw new Error(`${howToFix}\n  ${items.join('\n  ')}`);
}

describe('the scanner', () => {
    const kinds = (src: string) => findGaps(src).map((g) => g.kind);

    it('counts a bare pressable and a bare image, one gap each', () => {
        expect(kinds('<Pressable onPress={go}><Text>Go</Text></Pressable>')).toEqual(['pressables']);
        expect(kinds('<Image source={art} />')).toEqual(['images']);
        expect(kinds('<ImageBackground source={art} style={s} />')).toEqual(['images']);
    });

    it('wants a role and a label together on a pressable', () => {
        expect(kinds('<Pressable accessibilityRole="button" onPress={go} />')).toEqual(['pressables']);
        expect(kinds('<Pressable accessibilityLabel="Go" onPress={go} />')).toEqual(['pressables']);
        expect(kinds('<Pressable accessibilityRole="button" accessibilityLabel="Go" />')).toEqual([]);
        expect(kinds('<Pressable role="button" aria-label="Go" />')).toEqual([]);
        expect(kinds('<TouchableOpacity accessibilityRole="button" accessibilityLabel={label(`a${b}`)} />')).toEqual([]);
    });

    it('takes a named spread as the label', () => {
        expect(kinds('<Pressable accessibilityRole="button" {...a11y} />')).toEqual([]);
        expect(kinds('<Pressable accessibilityRole="button" {...row.a11y} />')).toEqual([]);
        expect(kinds('<Pressable accessibilityRole="button" {...rowProps} />')).toEqual([]);
        expect(kinds('<Pressable accessibilityRole="button" {...props} />')).toEqual(['pressables']);
    });

    it('lets an image carry a label or any hide mark', () => {
        expect(kinds('<Image accessibilityLabel="Portrait" />')).toEqual([]);
        expect(kinds('<Image accessible={false} />')).toEqual([]);
        expect(kinds('<Image accessible={true} />')).toEqual(['images']);
        expect(kinds('<Image importantForAccessibility="no" />')).toEqual([]);
        expect(kinds('<Image accessibilityElementsHidden />')).toEqual([]);
        expect(kinds('<Image aria-hidden />')).toEqual([]);
    });

    it('reads a tag to its own closing bracket, past braces, strings and arrows', () => {
        const src = [
            '<Pressable',
            "  onPress={() => { const s = '>'; go(s > 1 ? \"a\" : `b${c}`); }}",
            '  style={({ pressed }) => [a, pressed && b]}',
            '  accessibilityRole="button"',
            '>',
            '  <Text accessibilityLabel="not on the pressable">x</Text>',
            '</Pressable>',
        ].join('\n');
        expect(findGaps(src)).toEqual([{ kind: 'pressables', line: 1 }]);
    });

    it('does not mistake a longer component name for a control', () => {
        expect(kinds('<PressableRow onPress={go} /><ImageFrame /><Buttons />')).toEqual([]);
    });
});

describe('unlabelled controls on player screens', () => {
    const { counts: actual, lines } = scan();
    const recorded = record as Counts;
    const kinds = ['pressables', 'images'] as const;

    it('no file gains an unnamed pressable or image, or goes over its recorded count', () => {
        const rose: string[] = [];
        for (const file of Object.keys(actual)) {
            for (const kind of kinds) {
                const now = actual[file][kind] ?? 0;
                const was = recorded[file]?.[kind] ?? 0;
                if (now > was) {
                    const at = lines[file].filter((g) => g.kind === kind).map((g) => g.line).join(', ');
                    rose.push(`${file}: ${kind} ${was} -> ${now} (lines ${at})`);
                }
            }
        }
        expectNone(rose, 'A pressable lost its role or label, or an image has neither a label nor a hide mark. Give a pressable accessibilityRole and accessibilityLabel (the screen\'s own words); give a decorative image accessible={false} and importantForAccessibility="no".');
    });

    it('the record is exact: a falling count lowers it too', () => {
        const fell: string[] = [];
        for (const file of Object.keys(recorded)) {
            for (const kind of kinds) {
                const was = recorded[file][kind] ?? 0;
                const now = actual[file]?.[kind] ?? 0;
                if (now < was) fell.push(`${file}: ${kind} ${was} -> ${now}`);
            }
        }
        expectNone(fell, 'A count fell. Lower a11y-unlabelled.counts.json to match (set the number, or delete the key at 0 and the file at no keys), so it only ratchets down.');
    });

    it('the record lists no file with a zero or empty entry', () => {
        const dead = Object.entries(recorded)
            .filter(([, e]) => !((e.pressables ?? 0) > 0 || (e.images ?? 0) > 0) || Object.values(e).some((n) => n === 0))
            .map(([f]) => f);
        expectNone(dead, 'Drop zero counts and empty entries from a11y-unlabelled.counts.json.');
    });
});
