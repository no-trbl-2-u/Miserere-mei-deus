import {
    ABOVE_PLAY,
    DOCK_HEIGHT,
    PLAY_MARGIN_Y,
    STORY_HEIGHT,
    applyRects,
    boardFit,
    discRect,
    rectsIntersect,
} from '../hazardBoardFit';

const PHONES = [
    { width: 360, height: 740 },
    { width: 390, height: 844 },
];

describe('the board fit: CONFIRM never covers a staged APPLY', () => {
    for (const size of PHONES) {
        for (const staged of [1, 2, 3, 4]) {
            it(`${staged} staged at ${size.width} by ${size.height}`, () => {
                const disc = discRect(size);
                const applies = applyRects(size, staged);
                expect(applies).toHaveLength(staged);
                for (const apply of applies) expect(rectsIntersect(apply, disc)).toBe(false);
            });
        }

        it(`the staged cards end above the dock at ${size.width} by ${size.height}`, () => {
            const fit = boardFit(size, 4);
            const playBottom = ABOVE_PLAY + fit.storyHeight + PLAY_MARGIN_Y + fit.playNeed;
            expect(playBottom).toBeLessThanOrEqual(size.height - DOCK_HEIGHT - PLAY_MARGIN_Y);
        });

        it(`the four APPLY buttons stand side by side at ${size.width}`, () => {
            const applies = applyRects(size, 4);
            expect(new Set(applies.map((a) => a.y)).size).toBe(1);
            for (let i = 1; i < applies.length; i++) {
                expect(applies[i].x).toBeGreaterThanOrEqual(applies[i - 1].x + applies[i - 1].width);
            }
        });
    }

    it('the story strip gives way on the small phone and stays whole on the tall one', () => {
        expect(boardFit(PHONES[0], 4).storyHeight).toBeLessThan(STORY_HEIGHT);
        expect(boardFit(PHONES[1], 4).storyHeight).toBe(STORY_HEIGHT);
    });

    it('with nothing staged the strip is whole', () => {
        expect(boardFit(PHONES[0], 0).storyHeight).toBe(STORY_HEIGHT);
    });
});
