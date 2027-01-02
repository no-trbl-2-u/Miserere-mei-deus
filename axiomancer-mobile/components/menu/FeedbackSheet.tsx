/**
 * FeedbackSheet — the modal behind SETTINGS > SEND FEEDBACK: pick BUG or
 * PROPOSAL, type up to 1000 characters, SUBMIT or CANCEL.
 *
 * Inputs: `visible`, `onSubmit(draft)`, `onClose`. The form's state is local
 * and is forgotten whenever the sheet closes (CANCEL, the back gesture, a tap
 * outside, or a submit). Nothing is sent or stored here: the caller decides
 * what a `FeedbackDraft` becomes. `onSubmit` may return a promise of whether
 * it was sent: the sheet shows a sending line, and on false stays open with
 * the draft and says it was not sent. Copy and rules: `settings.engine.ts`.
 */

import React, { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { OptionRow } from '@/components/menu/OptionRow';
import { SlatePopup } from '@/components/menu/SlateMenuParts';
import { SlateNo, SlateText, SlateYes } from '@/components/slate';
import {
    EMPTY_FEEDBACK_FORM,
    FEEDBACK_COPY,
    FEEDBACK_KIND_OPTIONS,
    FEEDBACK_MAX_CHARS,
    selectFeedbackViewModel,
    type FeedbackDraft,
    type FeedbackFormState,
    type FeedbackKind,
} from '@/state/presenters/settings.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles, usePalette } from '@/theme/runtime';
import { useSlateOn, useTheme } from '@/theme/slate';

export interface FeedbackSheetProps {
    visible: boolean;
    onSubmit: (draft: FeedbackDraft) => void | Promise<boolean>;
    onClose: () => void;
    testID?: string;
}

export function FeedbackSheet({ visible, onSubmit, onClose, testID = 'feedback-sheet' }: FeedbackSheetProps) {
    const AXM = usePalette();
    const styles = useStyles();
    const slate = useSlateOn();
    const theme = useTheme();
    const [form, setForm] = useState<FeedbackFormState>(EMPTY_FEEDBACK_FORM);
    const [status, setStatus] = useState<'idle' | 'sending' | 'failed'>('idle');
    const vm = selectFeedbackViewModel(form);
    const closes = useRef(0);

    // A closed sheet forgets what was typed.
    useEffect(() => {
        if (!visible) {
            closes.current += 1;
            setForm(EMPTY_FEEDBACK_FORM);
            setStatus('idle');
        }
    }, [visible]);

    const submit = () => {
        if (!vm.draft || status === 'sending') return;
        const result = onSubmit(vm.draft);
        if (result === undefined) return;
        setStatus('sending');
        const sentFrom = closes.current;
        const settle = (next: 'idle' | 'failed') => { if (closes.current === sentFrom) setStatus(next); };
        void result.then((sent) => settle(sent ? 'idle' : 'failed'), () => settle('failed'));
    };

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} testID={testID}>
            <Pressable
                style={[styles.backdrop, slate && { backgroundColor: theme.ground.other }]}
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel={FEEDBACK_COPY.cancel}
                testID={`${testID}-backdrop`}
            />
            <View style={styles.panelWrap} pointerEvents="box-none">
                {slate ? (
                    <SlatePopup>
                        <SlateText role="title" size={27}>{FEEDBACK_COPY.title}</SlateText>
                        <OptionRow<FeedbackKind | 'none'>
                            label={FEEDBACK_COPY.kindLabel}
                            options={FEEDBACK_KIND_OPTIONS}
                            value={form.kind ?? 'none'}
                            onChange={(kind) => setForm((f) => ({ ...f, kind: kind === 'none' ? null : kind }))}
                            testID={`${testID}-kind`}
                            plain
                        />
                        <TextInput
                            style={[styles.slateInput, { backgroundColor: theme.ground.other, color: theme.inks.ground.words }]}
                            value={vm.text}
                            onChangeText={(text) => setForm((f) => ({ ...f, text }))}
                            placeholder={FEEDBACK_COPY.placeholder}
                            placeholderTextColor={theme.inks.ground.quiet}
                            multiline
                            maxLength={FEEDBACK_MAX_CHARS}
                            textAlignVertical="top"
                            accessibilityLabel={FEEDBACK_COPY.title}
                            testID={`${testID}-text`}
                        />
                        <SlateText role="count" style={styles.right} testID={`${testID}-count`}>{vm.countLabel}</SlateText>
                        {status !== 'idle' ? (
                            <SlateText role="count" style={styles.right} testID={`${testID}-status`}>
                                {status === 'sending' ? FEEDBACK_COPY.sending : FEEDBACK_COPY.failed}
                            </SlateText>
                        ) : null}
                        <SlateYes label={FEEDBACK_COPY.submit} onPress={submit} disabled={!vm.canSubmit || status === 'sending'} testID={`${testID}-submit`} />
                        <SlateNo label={FEEDBACK_COPY.cancel} onPress={onClose} testID={`${testID}-cancel`} />
                    </SlatePopup>
                ) : (
                <View style={styles.panel}>
                    <Text style={styles.title}>{FEEDBACK_COPY.title}</Text>
                    <OptionRow<FeedbackKind | 'none'>
                        label={FEEDBACK_COPY.kindLabel}
                        options={FEEDBACK_KIND_OPTIONS}
                        value={form.kind ?? 'none'}
                        onChange={(kind) => setForm((f) => ({ ...f, kind: kind === 'none' ? null : kind }))}
                        testID={`${testID}-kind`}
                        plain
                    />
                    <TextInput
                        style={styles.input}
                        value={vm.text}
                        onChangeText={(text) => setForm((f) => ({ ...f, text }))}
                        placeholder={FEEDBACK_COPY.placeholder}
                        placeholderTextColor={AXM.bone}
                        multiline
                        maxLength={FEEDBACK_MAX_CHARS}
                        textAlignVertical="top"
                        accessibilityLabel={FEEDBACK_COPY.title}
                        testID={`${testID}-text`}
                    />
                    <Text style={styles.count} testID={`${testID}-count`}>{vm.countLabel}</Text>
                    {status !== 'idle' ? (
                        <Text style={styles.count} testID={`${testID}-status`}>
                            {status === 'sending' ? FEEDBACK_COPY.sending : FEEDBACK_COPY.failed}
                        </Text>
                    ) : null}
                    <View style={styles.actions}>
                        <TouchableOpacity
                            accessibilityRole="button"
                            accessibilityLabel={FEEDBACK_COPY.submit}
                            accessibilityState={{ disabled: !vm.canSubmit || status === 'sending' }}
                            disabled={!vm.canSubmit || status === 'sending'}
                            onPress={submit}
                            style={[styles.button, styles.submitButton, !vm.canSubmit && styles.disabled]}
                            testID={`${testID}-submit`}
                        >
                            <Text style={[styles.buttonLabel, styles.submitLabel]}>{FEEDBACK_COPY.submit}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            accessibilityRole="button"
                            accessibilityLabel={FEEDBACK_COPY.cancel}
                            onPress={onClose}
                            style={[styles.button, styles.cancelButton]}
                            testID={`${testID}-cancel`}
                        >
                            <Text style={[styles.buttonLabel, styles.cancelLabel]}>{FEEDBACK_COPY.cancel}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
                )}
            </View>
        </Modal>
    );
}

const useStyles = makeStyles((AXM) => ({
    backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: AXM.bg, opacity: 0.85 },
    panelWrap: { flex: 1, justifyContent: 'center', paddingHorizontal: 20 },
    panel: {
        backgroundColor: AXM.panelBg,
        borderWidth: 1,
        borderColor: AXM.ash,
        borderLeftWidth: 3,
        paddingVertical: 16,
        paddingHorizontal: 16,
        gap: 10,
    },
    title: { fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 27, color: AXM.parchment },
    input: {
        minHeight: 120,
        borderWidth: 1,
        borderColor: AXM.ash,
        backgroundColor: AXM.bg,
        color: AXM.parchment,
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 15,
        padding: 10,
    },
    slateInput: { minHeight: 120, fontFamily: TYPE_ROLES.rules.fontFamily, fontSize: 16, padding: 10 },
    right: { textAlign: 'right' },
    count: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, color: AXM.bone, textAlign: 'right' },
    actions: { gap: 8, marginTop: 4 },
    button: { borderWidth: 1, paddingVertical: 10, paddingHorizontal: 12, alignItems: 'center' },
    submitButton: { borderColor: AXM.sulfur, backgroundColor: AXM.selectFill },
    cancelButton: { borderColor: AXM.ash, borderStyle: 'dashed', backgroundColor: 'transparent' },
    disabled: { opacity: 0.4 },
    buttonLabel: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 16, letterSpacing: TYPE_ROLES.button.letterSpacing},
    submitLabel: { color: AXM.sulfur },
    cancelLabel: { color: AXM.bone },
}));
