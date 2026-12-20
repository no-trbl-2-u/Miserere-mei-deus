/**
 * /story - the Story page and the journal's STORY row: an empty page, a
 * part-told chapter, an unread beat (its mark, then read), no untold beat, and
 * the row that opens the page.
 */

import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { VELLUM_INK, VELLUM_OXBLOOD } from '@/components/experience/KitBackdrop';

import MemoirScreen from '@/app/(tabs)/memoir/index';
import StoryScreen from '@/app/story/index';
import { buildStoryRow, selectStoryPage, storyChapterHeading } from '@/state/presenters/story.engine';
import { createAppStore } from '@/state/store';
import { createMemoryAdapter } from '@/test-utils/memoryAdapter';
import { withAllProviders } from '@/test-utils/withAllProviders';

const mockPush = jest.fn();
const mockBack = jest.fn();
jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ push: mockPush, replace: jest.fn(), back: mockBack, canGoBack: () => true }),
}));

jest.mock('../../../axiomancer-mechanics/src/Story/story-beats', () => ({
    STORY_BEATS: [
        { id: 'a', act: 1, chapter: 1, order: 1, title: 'The boat on the rocks', body: 'First beat body.', trigger: { kind: 'map', map: 'breakwater' } },
        { id: 'b', act: 1, chapter: 1, order: 2, title: 'What the town does', body: 'Second beat body.', trigger: { kind: 'map', map: 'breakwater' } },
        { id: 'c', act: 1, chapter: 1, order: 3, title: 'The bought lamp', body: 'Third beat body.', trigger: { kind: 'map', map: 'breakwater' } },
        { id: 'd', act: 1, chapter: 2, order: 1, title: 'A later chapter', body: 'Fourth beat body.', trigger: { kind: 'map', map: 'breakwater' } },
    ],
}));

function storeWith(codexPatch: { storyBeats?: string[]; storyRead?: string[] }) {
    const base = createAppStore({ adapter: createMemoryAdapter() });
    const state = base.getState() as unknown as { codex: object };
    base.setState({ codex: { ...state.codex, ...codexPatch } } as never);
    return base;
}

function mountStory(store: ReturnType<typeof storeWith>) {
    const { tree } = withAllProviders(<StoryScreen />, { store });
    render(tree);
}

describe('/story: the page', () => {
    it('shows the empty line and no chapter while nothing is told', () => {
        mountStory(storeWith({}));
        expect(screen.getByTestId('story-empty').props.children).toBe('Nothing is told yet. The telling starts at the sea, and it keeps the count of every step you take from there.');
        expect(screen.queryByTestId('story-chapter-1-1')).toBeNull();
    });

    it('shows a part-told chapter under its heading, in order, and no untold beat', () => {
        mountStory(storeWith({ storyBeats: ['a', 'b'], storyRead: ['a', 'b'] }));
        expect(screen.getByText('ACT 1 · CHAPTER 1 · THE BREAKWATER')).toBeTruthy();
        expect(screen.getByTestId('story-beat-a-title').props.children).toBe('The boat on the rocks');
        expect(screen.getByTestId('story-beat-b-body').props.children).toBe('Second beat body.');
        expect(screen.queryByTestId('story-beat-c')).toBeNull();
        expect(screen.queryByTestId('story-chapter-1-2')).toBeNull();
        expect(screen.queryByText('The bought lamp')).toBeNull();
        expect(screen.getAllByTestId('story-end-rule')).toHaveLength(1);
        expect(screen.getByTestId('story-beat-b').findByProps({ testID: 'story-end-rule' })).toBeTruthy();
    });

    it('marks an unread beat for the visit and clears it from the save once seen', () => {
        const store = storeWith({ storyBeats: ['a', 'b'], storyRead: ['a'] });
        mountStory(store);
        expect(screen.queryByTestId('story-beat-a-unread')).toBeNull();
        expect(screen.getByTestId('story-beat-b-unread')).toBeTruthy();
        const codex = (store.getState() as unknown as { codex: { storyRead?: string[] } }).codex;
        expect(codex.storyRead).toEqual(expect.arrayContaining(['a', 'b']));
    });

    it('draws the beat title, unread mark and end rule in dark-screen colours, not vellum ink or oxblood', () => {
        mountStory(storeWith({ storyBeats: ['a', 'b'], storyRead: ['a'] }));
        const flat = (id: string) => StyleSheet.flatten(screen.getByTestId(id).props.style);
        const bad = [VELLUM_INK, VELLUM_OXBLOOD];
        expect(bad).not.toContain(flat('story-beat-b-title').color);
        expect(bad).not.toContain(flat('story-beat-b-unread').color);
        expect(bad).not.toContain(flat('story-end-rule').backgroundColor);
    });

    it('opens scrolled toward the newest beat once laid out', () => {
        mountStory(storeWith({ storyBeats: ['a', 'b', 'c'], storyRead: ['a', 'b', 'c'] }));
        const scrollTo = jest.fn();
        const sv = screen.getByTestId('story-scroll');
        fireEvent(screen.getByTestId('story-chapter-1-1'), 'layout', { nativeEvent: { layout: { x: 0, y: 100, width: 300, height: 400 } } });
        fireEvent(screen.getByTestId('story-beat-c'), 'layout', { nativeEvent: { layout: { x: 0, y: 200, width: 300, height: 80 } } });
        const spy = jest.spyOn(ScrollView.prototype, 'scrollTo').mockImplementation(scrollTo);
        fireEvent(sv, 'contentSizeChange', 300, 900);
        expect(scrollTo).toHaveBeenCalledWith({ y: 288, animated: false });
        spy.mockRestore();
    });

    it('goes back on the back control', () => {
        mountStory(storeWith({}));
        fireEvent.press(screen.getByTestId('story-back'));
        expect(mockBack).toHaveBeenCalled();
    });
});

describe('the journal STORY row', () => {
    function mountMemoir(store: ReturnType<typeof storeWith>) {
        const { tree } = withAllProviders(<MemoirScreen />, { store });
        render(tree);
    }

    it('shows the empty line and no mark while nothing is told', () => {
        mountMemoir(storeWith({}));
        expect(screen.getByTestId('memoir-story-title').props.children).toBe('Nothing told yet.');
        expect(screen.queryByTestId('memoir-story-unread')).toBeNull();
    });

    it('shows the newest title and an unread mark, and opens the page', () => {
        mountMemoir(storeWith({ storyBeats: ['a', 'b'], storyRead: ['a'] }));
        expect(screen.getByTestId('memoir-story-title').props.children).toBe('What the town does');
        expect(screen.getByTestId('memoir-story-unread')).toBeTruthy();
        fireEvent.press(screen.getByTestId('memoir-story-open'));
        expect(mockPush).toHaveBeenCalledWith('/story');
    });

    it('drops the mark once every told beat is read', () => {
        mountMemoir(storeWith({ storyBeats: ['a'], storyRead: ['a'] }));
        expect(screen.queryByTestId('memoir-story-unread')).toBeNull();
    });
});

describe('story.engine', () => {
    it('heads a chapter with its name where it has one, else its number alone', () => {
        expect(storyChapterHeading(1, 1)).toBe('ACT 1 · CHAPTER 1 · THE BREAKWATER');
        expect(storyChapterHeading(1, 2)).toBe('ACT 1 · CHAPTER 2 · THE CHARCOAL WOOD');
        expect(storyChapterHeading(1, 3)).toBe('ACT 1 · CHAPTER 3 · THE BEACON CRAGS');
        expect(storyChapterHeading(1, 4)).toBe('ACT 1 · CHAPTER 4 · THE LANTERN DEEP');
        expect(storyChapterHeading(2, 1)).toBe('ACT 2 · CHAPTER 1');
    });

    it('builds the page and row from the codex alone', () => {
        const codex = { storyBeats: ['a', 'c'], storyRead: ['a'] } as never;
        const page = selectStoryPage({ codex });
        expect(page.newestId).toBe('c');
        expect(page.unreadIds).toEqual(['c']);
        expect(page.chapters.map((c) => c.key)).toEqual(['1-1']);
        const row = buildStoryRow({ codex });
        expect(row.title).toBe('The bought lamp');
        expect(row.unread).toBe(true);
        expect(row.accessibilityLabel).toContain('unread');
        expect(buildStoryRow({ codex: { storyBeats: ['a'], storyRead: ['a'] } as never }).accessibilityLabel).toBe('Open the story so far');
    });

    it('lists a later chapter under its own heading', () => {
        const page = selectStoryPage({ codex: { storyBeats: ['a', 'd'] } as never });
        expect(page.chapters.map((c) => c.heading)).toEqual(['ACT 1 · CHAPTER 1 · THE BREAKWATER', 'ACT 1 · CHAPTER 2 · THE CHARCOAL WOOD']);
    });
});
