/** A feedback send that resolves after its sheet was cancelled must not act on a later sheet. */

import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { describe, expect, it, jest } from '@jest/globals';

import SettingsScreen from '@/app/settings/index';
import { createMemorySlotStore } from '@/state/persistence/memorySlotStore';
import { createSettingsStore } from '@/state/settings';
import { createAppStore } from '@/state/store';
import { withAllProviders } from '@/test-utils/withAllProviders';

const mockSendFeedback = jest.fn<() => Promise<boolean>>();
jest.mock('@/lib/feedback', () => ({ canSendFeedback: () => true, sendFeedback: () => mockSendFeedback() }));
jest.mock('@/lib/platform/router', () => ({
    useRouter: () => ({ replace: jest.fn(), push: jest.fn(), back: jest.fn(), canGoBack: () => true }),
    useLocalSearchParams: () => ({}),
}));

const NO_STORAGE = { getItem: async () => null, setItem: async () => undefined, removeItem: async () => undefined };

const submitDraft = () => {
    fireEvent.press(screen.getByTestId('settings-feedback'));
    fireEvent.press(screen.getByTestId('feedback-sheet-kind-bug'));
    fireEvent.changeText(screen.getByTestId('feedback-sheet-text'), 'the map froze');
    fireEvent.press(screen.getByTestId('feedback-sheet-submit'));
};

describe('SEND FEEDBACK', () => {
    it('a cancelled send that lands late neither closes nor thanks the reopened sheet', async () => {
        let settle: (sent: boolean) => void = () => undefined;
        mockSendFeedback.mockImplementation(() => new Promise<boolean>((resolve) => { settle = resolve; }));
        const slots = createMemorySlotStore({ activeSlot: null });
        const { tree } = withAllProviders(<SettingsScreen />, {
            store: createAppStore({ adapter: slots }),
            slots,
            settings: createSettingsStore({ storage: NO_STORAGE }),
        });
        render(tree);

        submitDraft();
        fireEvent.press(screen.getByTestId('feedback-sheet-cancel'));
        fireEvent.press(screen.getByTestId('settings-feedback'));
        await act(async () => { settle(true); });

        expect(screen.getByTestId('feedback-sheet-text')).toBeTruthy();
        expect(screen.queryByTestId('settings-feedback-thanks')).toBeNull();
    });
});
