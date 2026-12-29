/**
 * Hermetic — the settings presenter (`settings.engine.ts`).
 */

import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { describe, expect, it, jest } from '@jest/globals';

import { allRegistryKeywords, keywordGloss, SYSTEM_GLOSSARY } from '@/state/combat/keywords';
import { DEFAULT_SETTINGS, TEXT_SCALES } from '@/state/settings';
import {
    CARD_TEXT_OPTIONS,
    REDUCED_MOTION_OPTIONS,
    SETTINGS_COPY,
    TEXT_SCALE_OPTIONS,
    TOGGLE_OPTIONS,
    FEEDBACK_MAX_CHARS,
    selectFeedbackViewModel,
    selectRulesGlossary,
    selectSettingsViewModel,
    volumeStep,
} from '../settings.engine';

// A registry the test can hand back in any order: the glossary must sort what it reads, not trust the registry's order.
let mockRegistryOrder: 'registry' | 'reversed' = 'registry';
jest.mock('@/state/combat/keywords', () => {
    const actual = jest.requireActual('@/state/combat/keywords') as typeof import('@/state/combat/keywords');
    return {
        ...actual,
        allRegistryKeywords: () => (mockRegistryOrder === 'reversed' ? [...actual.allRegistryKeywords()].reverse() : actual.allRegistryKeywords()),
    };
});

describe('the sound lines', () => {
    it('say what plays, and that the music switch leaves the effects alone', () => {
        expect(SETTINGS_COPY.musicSwitchHint).toBe('the music on the road and in fights; the volume below is kept');
        expect(SETTINGS_COPY.soundNote).toBe('cards, dice, blows and rewards; the music switch does not mute them');
    });

    it('neither retired sentence is left in the app or its docs', () => {
        const root = resolve(__dirname, '../../..');
        const files = ['app', 'components', 'state', 'docs'].flatMap((dir) =>
            (readdirSync(join(root, dir), { recursive: true }) as string[])
                .filter((f) => /\.(tsx?|md)$/.test(f) && !/__tests__|\.test\./.test(f))
                .map((f) => join(root, dir, f)),
        );
        expect(files).toContain(join(root, 'state/presenters/settings.engine.ts'));
        const stale = files.filter((f) => /the theme under the road|sound effects are still to come/i.test(readFileSync(f, 'utf8')));
        expect(stale).toEqual([]);
    });

    it('turning the music off leaves the effects volume where it was', () => {
        const vm = selectSettingsViewModel({ ...DEFAULT_SETTINGS, musicOn: false }, false);
        expect(vm.musicOn).toBe(false);
        expect(vm.sfxVolume).toBe(DEFAULT_SETTINGS.sfxVolume);
    });
});

describe('option lists', () => {
    it('offer exactly the store\'s legal values', () => {
        expect(TEXT_SCALE_OPTIONS.map((o) => o.value)).toEqual([...TEXT_SCALES]);
        expect(TEXT_SCALE_OPTIONS.map((o) => o.label)).toEqual(['SMALL', 'DEFAULT', 'LARGE', 'LARGER']);
        expect(CARD_TEXT_OPTIONS.map((o) => [o.value, o.label])).toEqual([['words', 'WORDS'], ['glyphs', 'GLYPHS']]);
        expect(selectSettingsViewModel(DEFAULT_SETTINGS, false).cardText).toBe('words');
        expect(REDUCED_MOTION_OPTIONS.map((o) => o.value)).toEqual(['system', 'on', 'off']);
        expect(TOGGLE_OPTIONS.map((o) => o.value)).toEqual([true, false]);
    });
});

describe('selectRulesGlossary', () => {
    it('lists the systems glossary in order, then every registered keyword alphabetically', () => {
        const entries = selectRulesGlossary();
        const systems = SYSTEM_GLOSSARY.map(({ term, def }) => ({ term, def }));
        expect(entries.slice(0, systems.length)).toEqual(systems);
        const keywordEntries = entries.slice(systems.length);
        const names = allRegistryKeywords().map((k) => k.toUpperCase());
        expect(keywordEntries.map((e) => e.term)).toEqual([...names].sort());
        expect(keywordEntries.length).toBe(allRegistryKeywords().length);
        for (const keyword of allRegistryKeywords()) {
            expect(keywordEntries.find((e) => e.term === keyword.toUpperCase())?.def).toBe(keywordGloss(keyword));
        }
    });
});

describe('selectRulesGlossary on an unsorted registry', () => {
    it('sorts the keywords alphabetically whatever order the registry lists them in', () => {
        mockRegistryOrder = 'reversed';
        try {
            const names = allRegistryKeywords().map((k) => k.toUpperCase());
            expect(names).not.toEqual([...names].sort());
            const terms = selectRulesGlossary().slice(SYSTEM_GLOSSARY.length).map((e) => e.term);
            expect(terms).toEqual([...names].sort());
        } finally {
            mockRegistryOrder = 'registry';
        }
    });
});

describe('volumeStep', () => {
    it('clamps to 0–100', () => {
        expect(volumeStep(0, -10)).toBe(0);
        expect(volumeStep(95, 10)).toBe(100);
        expect(volumeStep(50, 10)).toBe(60);
    });
});

describe('selectSettingsViewModel', () => {
    it('mirrors the settings and formats the volumes', () => {
        const vm = selectSettingsViewModel({ ...DEFAULT_SETTINGS, musicVolume: 40 }, true);
        expect(vm.musicLabel).toBe('40%');
        expect(vm.sfxLabel).toBe(`${DEFAULT_SETTINGS.sfxVolume}%`);
        expect(vm.inRun).toBe(true);
        expect(vm.textScale).toBe(1);
        expect(selectSettingsViewModel(DEFAULT_SETTINGS, false).inRun).toBe(false);
    });
});

describe('the music switch', () => {
    it('defaults on and reaches the view model', () => {
        expect(DEFAULT_SETTINGS.musicOn).toBe(true);
        expect(selectSettingsViewModel(DEFAULT_SETTINGS, false).musicOn).toBe(true);
        expect(selectSettingsViewModel({ ...DEFAULT_SETTINGS, musicOn: false }, false).musicOn).toBe(false);
    });
});

describe('selectFeedbackViewModel', () => {
    it('is disabled until a kind is picked and the text is not blank', () => {
        expect(selectFeedbackViewModel({ kind: null, text: 'it broke' }).canSubmit).toBe(false);
        expect(selectFeedbackViewModel({ kind: 'bug', text: '' }).canSubmit).toBe(false);
        expect(selectFeedbackViewModel({ kind: 'bug', text: '  \n ' }).canSubmit).toBe(false);
        expect(selectFeedbackViewModel({ kind: 'bug', text: 'it broke' }).canSubmit).toBe(true);
    });

    it('builds the draft only when submittable', () => {
        expect(selectFeedbackViewModel({ kind: null, text: 'x' }).draft).toBeNull();
        expect(selectFeedbackViewModel({ kind: 'proposal', text: 'add a map' }).draft).toEqual({
            kind: 'proposal',
            text: 'add a map',
        });
    });

    it('caps the text at 1000 characters and counts it', () => {
        const vm = selectFeedbackViewModel({ kind: 'bug', text: 'a'.repeat(FEEDBACK_MAX_CHARS + 50) });
        expect(vm.text).toHaveLength(FEEDBACK_MAX_CHARS);
        expect(vm.countLabel).toBe('1000 / 1000');
        expect(selectFeedbackViewModel({ kind: 'bug', text: 'abc' }).countLabel).toBe('3 / 1000');
    });
});
