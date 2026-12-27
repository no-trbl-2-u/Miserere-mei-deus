/**
 * Hermetic component tests — LevelUpModal.
 *
 * The modal is presentation-only with local allocation state. The
 * tests exercise the user flow:
 *   - mount + chrome (eyebrow, level transition, title, flavor)
 *   - points-remaining strip arithmetic + the "lit" wake at 0
 *   - ± controls per stance (canInc / canDec gates)
 *   - reset link gating
 *   - COMMIT button ghost ↔ live transition
 *   - "keep deliberating" cancel path
 *   - discard-confirm inset when canceling with sumSpent > 0
 *   - no scrolling: COMMIT in a fixed foot; a short sheet drops the quote,
 *     then the summary
 */

import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, within } from '@testing-library/react-native';
import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { LevelUpModal } from '@/components/levelup/LevelUpModal';

/** A node of the rendered tree. */
type TestNode = ReturnType<ReturnType<typeof render>['getByTestId']>;

const BASE_PROPS = {
    characterName: 'Grief-for-No-One',
    fromLevel: 6,
    toLevel: 7,
    totalPoints: 3,
    current: { heart: 11, body: 13, mind: 9 },
    onCommit: () => undefined,
    onCancel: () => undefined,
};

describe('LevelUpModal: chrome render', () => {
    it('mounts the modal', () => {
        const tree = render(<LevelUpModal {...BASE_PROPS} />);
        expect(tree.queryByTestId('levelup-modal')).not.toBeNull();
    });

    it('renders the eyebrow + level transition in arabic, as SELF prints it', () => {
        const tree = render(<LevelUpModal {...BASE_PROPS} />);
        expect(tree.queryByText('✠ THE LEDGER OPENS')).not.toBeNull();
        expect(tree.queryByText('level 6')).not.toBeNull();
        expect(tree.queryByText('level 7')).not.toBeNull();
    });

    it('names a three-level grant once: the span and the points banked (LV1 A7)', () => {
        const tree = render(
            <LevelUpModal
                {...BASE_PROPS}
                fromLevel={1}
                toLevel={4}
                summary="3 levels gained · 3 points banked"
            />,
        );
        expect(tree.queryByText('level 1')).not.toBeNull();
        expect(tree.queryByText('level 4')).not.toBeNull();
        expect(tree.getByTestId('levelup-modal-summary').props.children).toBe('3 levels gained · 3 points banked');
        expect(tree.queryByText(/heal|restor|refill|mend/i)).toBeNull();
    });

    it('renders the character name uppercased', () => {
        const tree = render(<LevelUpModal {...BASE_PROPS} />);
        expect(tree.queryByText('GRIEF-FOR-NO-ONE')).not.toBeNull();
    });

    it('renders the consolation line at the bottom', () => {
        const tree = render(<LevelUpModal {...BASE_PROPS} />);
        expect(tree.queryByText('the chronicle records each change.')).not.toBeNull();
    });
});

describe('LevelUpModal: points-remaining strip', () => {
    it('starts at totalPoints / totalPoints', () => {
        const tree = render(<LevelUpModal {...BASE_PROPS} />);
        expect(tree.queryByText('3 / 3')).not.toBeNull();
    });

    it('decrements as the player increments stances', () => {
        const tree = render(<LevelUpModal {...BASE_PROPS} />);
        fireEvent.press(tree.getByTestId('levelup-modal-inc-heart'));
        expect(tree.queryByText('2 / 3')).not.toBeNull();
        fireEvent.press(tree.getByTestId('levelup-modal-inc-body'));
        expect(tree.queryByText('1 / 3')).not.toBeNull();
    });
});

describe('LevelUpModal: ± controls per stance', () => {
    it('blocks inc when remaining is 0', () => {
        const onCommit = jest.fn();
        const tree = render(<LevelUpModal {...BASE_PROPS} onCommit={onCommit} />);
        fireEvent.press(tree.getByTestId('levelup-modal-inc-heart'));
        fireEvent.press(tree.getByTestId('levelup-modal-inc-heart'));
        fireEvent.press(tree.getByTestId('levelup-modal-inc-heart'));
        // Now spent.heart === 3; remaining === 0. Try one more inc — should no-op.
        fireEvent.press(tree.getByTestId('levelup-modal-inc-heart'));
        // The number row reads `current.heart + spent.heart` = 11 + 3 = 14.
        expect(tree.queryByText('14')).not.toBeNull();
        expect(tree.queryByText('15')).toBeNull();
    });

    it('blocks dec when spent is 0', () => {
        const tree = render(<LevelUpModal {...BASE_PROPS} />);
        fireEvent.press(tree.getByTestId('levelup-modal-dec-mind'));
        // No-op — counter still shows current.mind === 9.
        expect(tree.queryByText('9')).not.toBeNull();
    });

    it('dec reverses an inc', () => {
        const tree = render(<LevelUpModal {...BASE_PROPS} />);
        fireEvent.press(tree.getByTestId('levelup-modal-inc-body'));
        fireEvent.press(tree.getByTestId('levelup-modal-dec-body'));
        // body is back to current === 13.
        expect(tree.queryByText('13')).not.toBeNull();
        // Points-remaining strip is back to 3 / 3.
        expect(tree.queryByText('3 / 3')).not.toBeNull();
    });
});

describe('LevelUpModal: reset', () => {
    it('reset is disabled when sumSpent === 0', () => {
        const tree = render(<LevelUpModal {...BASE_PROPS} />);
        const reset = tree.getByTestId('levelup-modal-reset');
        expect(reset.props.accessibilityState?.disabled).toBe(true);
    });

    it('reset is enabled and clears spent counts when sumSpent > 0', () => {
        const tree = render(<LevelUpModal {...BASE_PROPS} />);
        fireEvent.press(tree.getByTestId('levelup-modal-inc-heart'));
        fireEvent.press(tree.getByTestId('levelup-modal-inc-mind'));
        expect(tree.queryByText('1 / 3')).not.toBeNull();
        fireEvent.press(tree.getByTestId('levelup-modal-reset'));
        expect(tree.queryByText('3 / 3')).not.toBeNull();
    });
});

describe('LevelUpModal: COMMIT button', () => {
    it('renders the COMMIT button label', () => {
        const tree = render(<LevelUpModal {...BASE_PROPS} />);
        expect(tree.queryByText('✠ COMMIT')).not.toBeNull();
    });

    it('is disabled until all points are spent (accessibility state)', () => {
        const tree = render(<LevelUpModal {...BASE_PROPS} />);
        const commit = tree.getByTestId('levelup-modal-commit');
        expect(commit.props.accessibilityState?.disabled).toBe(true);
    });

    it('wakes when sumSpent === totalPoints', () => {
        const tree = render(<LevelUpModal {...BASE_PROPS} />);
        fireEvent.press(tree.getByTestId('levelup-modal-inc-heart'));
        fireEvent.press(tree.getByTestId('levelup-modal-inc-body'));
        fireEvent.press(tree.getByTestId('levelup-modal-inc-mind'));
        const commit = tree.getByTestId('levelup-modal-commit');
        expect(commit.props.accessibilityState?.disabled).toBe(false);
    });

    it('fires onCommit with the spent payload when pressed live', () => {
        const onCommit = jest.fn();
        const tree = render(<LevelUpModal {...BASE_PROPS} onCommit={onCommit} />);
        fireEvent.press(tree.getByTestId('levelup-modal-inc-heart'));
        fireEvent.press(tree.getByTestId('levelup-modal-inc-body'));
        fireEvent.press(tree.getByTestId('levelup-modal-inc-mind'));
        fireEvent.press(tree.getByTestId('levelup-modal-commit'));
        expect(onCommit).toHaveBeenCalledWith({ heart: 1, body: 1, mind: 1 });
    });
});

describe('LevelUpModal: keep-deliberating + discard-confirm', () => {
    it('keep-deliberating with sumSpent === 0 calls onCancel directly', () => {
        const onCancel = jest.fn();
        const tree = render(<LevelUpModal {...BASE_PROPS} onCancel={onCancel} />);
        fireEvent.press(tree.getByTestId('levelup-modal-deliberate'));
        expect(onCancel).toHaveBeenCalledTimes(1);
        // Discard inset should NOT mount when no points are spent.
        expect(tree.queryByTestId('levelup-modal-discard')).toBeNull();
    });

    it('keep-deliberating with sumSpent > 0 surfaces the discard-confirm inset', () => {
        const onCancel = jest.fn();
        const tree = render(<LevelUpModal {...BASE_PROPS} onCancel={onCancel} />);
        fireEvent.press(tree.getByTestId('levelup-modal-inc-heart'));
        fireEvent.press(tree.getByTestId('levelup-modal-deliberate'));
        expect(tree.queryByTestId('levelup-modal-discard')).not.toBeNull();
        expect(onCancel).not.toHaveBeenCalled();
    });

    it('discard STEP BACK clears local state and fires onCancel', () => {
        const onCancel = jest.fn();
        const tree = render(<LevelUpModal {...BASE_PROPS} onCancel={onCancel} />);
        fireEvent.press(tree.getByTestId('levelup-modal-inc-heart'));
        fireEvent.press(tree.getByTestId('levelup-modal-deliberate'));
        fireEvent.press(tree.getByTestId('levelup-modal-discard-confirm'));
        expect(onCancel).toHaveBeenCalledTimes(1);
    });

    it('discard STAY ON THE PAGE dismisses the inset without canceling', () => {
        const onCancel = jest.fn();
        const tree = render(<LevelUpModal {...BASE_PROPS} onCancel={onCancel} />);
        fireEvent.press(tree.getByTestId('levelup-modal-inc-heart'));
        fireEvent.press(tree.getByTestId('levelup-modal-deliberate'));
        fireEvent.press(tree.getByTestId('levelup-modal-discard-cancel'));
        expect(tree.queryByTestId('levelup-modal-discard')).toBeNull();
        expect(onCancel).not.toHaveBeenCalled();
    });
});


/** Every node under `node` in the rendered tree, `node` included. */
function descendants(node: TestNode): TestNode[] {
    return [node, ...node.children.flatMap((c: TestNode | string) => (typeof c === 'string' ? [] : descendants(c)))];
}

describe('LevelUpModal: COMMIT allocates exactly what is shown (A8)', () => {
    it('a press on dark COMMIT does nothing while a point is left', () => {
        const onCommit = jest.fn();
        const tree = render(<LevelUpModal {...BASE_PROPS} onCommit={onCommit} />);
        fireEvent.press(tree.getByTestId('levelup-modal-commit'));
        fireEvent.press(tree.getByTestId('levelup-modal-inc-heart'));
        fireEvent.press(tree.getByTestId('levelup-modal-inc-heart'));
        fireEvent.press(tree.getByTestId('levelup-modal-commit'));
        expect(tree.getByTestId('levelup-modal-commit').props.accessibilityState?.disabled).toBe(true);
        expect(onCommit).not.toHaveBeenCalled();
    });

    it('commits the numbers the panels show, after a change of mind', () => {
        const onCommit = jest.fn();
        const tree = render(<LevelUpModal {...BASE_PROPS} onCommit={onCommit} />);
        fireEvent.press(tree.getByTestId('levelup-modal-inc-heart'));
        fireEvent.press(tree.getByTestId('levelup-modal-inc-heart'));
        fireEvent.press(tree.getByTestId('levelup-modal-dec-heart'));
        fireEvent.press(tree.getByTestId('levelup-modal-inc-mind'));
        fireEvent.press(tree.getByTestId('levelup-modal-inc-mind'));
        const shown = (stance: 'heart' | 'body' | 'mind') =>
            Number(within(tree.getByTestId(`levelup-modal-row-${stance}`)).getByText(/^\d+$/).props.children);
        expect([shown('heart'), shown('body'), shown('mind')]).toEqual([12, 13, 11]);
        expect(within(tree.getByTestId('levelup-modal-row-heart')).queryByText('from 11')).not.toBeNull();
        expect(within(tree.getByTestId('levelup-modal-row-body')).queryByText(/from/)).toBeNull();
        fireEvent.press(tree.getByTestId('levelup-modal-commit'));
        expect(onCommit).toHaveBeenCalledTimes(1);
        const spent = onCommit.mock.calls[0][0] as { heart: number; body: number; mind: number };
        expect(spent).toEqual({ heart: 1, body: 0, mind: 2 });
        expect([11 + spent.heart, 13 + spent.body, 9 + spent.mind]).toEqual([shown('heart'), shown('body'), shown('mind')]);
    });
});

describe('LevelUpModal: COMMIT always in view', () => {
    it('does not scroll: no scroll view anywhere in the sheet', () => {
        const tree = render(<LevelUpModal {...BASE_PROPS} />);
        expect(tree.UNSAFE_queryAllByType(ScrollView)).toHaveLength(0);
    });

    it('COMMIT and keep deliberating sit in the foot, outside the body, from the start', () => {
        const tree = render(<LevelUpModal {...BASE_PROPS} />);
        const foot = tree.getByTestId('levelup-modal-foot');
        const body = tree.getByTestId('levelup-modal-body');
        const inFoot = descendants(foot).map((n) => n.props.testID);
        expect(inFoot).toContain('levelup-modal-commit');
        expect(inFoot).toContain('levelup-modal-deliberate');
        expect(descendants(body).map((n) => n.props.testID)).not.toContain('levelup-modal-commit');
        // The foot is the sheet's last row; the body takes the rest and clips.
        expect(StyleSheet.flatten(body.props.style)).toMatchObject({ flex: 1, overflow: 'hidden' });
    });

    it('the foot is the same before and after every point is spent', () => {
        const tree = render(<LevelUpModal {...BASE_PROPS} />);
        const footStyle = () => StyleSheet.flatten(tree.getByTestId('levelup-modal-foot').props.style);
        const before = footStyle();
        const commitHeight = () => StyleSheet.flatten(tree.getByTestId('levelup-modal-commit').props.style).height;
        const h = commitHeight();
        fireEvent.press(tree.getByTestId('levelup-modal-inc-heart'));
        fireEvent.press(tree.getByTestId('levelup-modal-inc-body'));
        fireEvent.press(tree.getByTestId('levelup-modal-inc-mind'));
        expect(footStyle()).toEqual(before);
        expect(commitHeight()).toBe(h);
    });

    it('on a short sheet the quote goes first, then the summary', () => {
        const tree = render(<LevelUpModal {...BASE_PROPS} summary="1 level gained · 3 points banked" />);
        expect(tree.queryByTestId('levelup-modal-quote')).not.toBeNull();
        expect(tree.queryByTestId('levelup-modal-summary')).not.toBeNull();
        const at = (height: number) =>
            fireEvent(tree.getByTestId('levelup-modal'), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 390, height } } });
        act(() => at(580));
        expect(tree.queryByTestId('levelup-modal-quote')).toBeNull();
        expect(tree.queryByTestId('levelup-modal-summary')).not.toBeNull();
        act(() => at(540));
        expect(tree.queryByTestId('levelup-modal-quote')).toBeNull();
        expect(tree.queryByTestId('levelup-modal-summary')).toBeNull();
        // The controls are all still there.
        for (const stance of ['heart', 'body', 'mind']) {
            expect(tree.queryByTestId(`levelup-modal-inc-${stance}`)).not.toBeNull();
            expect(tree.queryByTestId(`levelup-modal-dec-${stance}`)).not.toBeNull();
        }
    });
});

describe('LevelUpModal: the insets', () => {
    it('pads by the one at the top and leaves no gap for the one at the bottom, which the dock holds', () => {
        const tree = render(
            <SafeAreaInsetsContext.Provider value={{ top: 47, bottom: 34, left: 0, right: 0 }}>
                <LevelUpModal {...BASE_PROPS} />
            </SafeAreaInsetsContext.Provider>,
        );
        const root = StyleSheet.flatten(tree.getByTestId('levelup-modal').props.style);
        expect(root.paddingTop).toBe(47);
        expect(root.paddingBottom ?? 0).toBe(0);
    });
});
