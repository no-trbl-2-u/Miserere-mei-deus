/**
 * The SETTINGS body: one component, two hosts. The `/settings` route
 * (`app/settings/index.tsx`, from the main menu) shows a close control; the
 * SETTINGS tab (`app/(tabs)/settings/index.tsx`) does not. Every row is a player
 * preference kept on the device (`state/settings.ts`), except COLOUR THEME,
 * which lives in the theme runtime and is rendered through the same
 * `<ThemeSwitcher>` component.
 *
 * Under slate the screen stands on the theme's ground with a stone header, and
 * each row is a stone piece; the theme list keeps its own look.
 *
 * RULES GLOSSARY opens a sheet of the rules a card's short lines lean on.
 * CREDITS opens a sheet of whose icons, art, music and fonts are in the game.
 *
 * One row exists only inside a run (the store has an active slot):
 * SAVE & RETURN TO TITLE (writes the chronicle, then lands on the menu).
 *
 * Copy and option sets: `state/presenters/settings.engine.ts`.
 */

import React, { useCallback, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { DevToolsLink } from '@/components/dev/DevToolsLink';
import { ConfirmSheet } from '@/components/menu/ConfirmSheet';
import { FeedbackSheet } from '@/components/menu/FeedbackSheet';
import { canSendFeedback, sendFeedback } from '@/lib/feedback';
import { MenuButton } from '@/components/menu/MenuButton';
import { OptionRow } from '@/components/menu/OptionRow';
import { StepperRow } from '@/components/menu/StepperRow';
import { KitDivider, KitHeader } from '@/components/experience/KitBackdrop';
import { useLook } from '@/components/experience/looks';
import { SlateHeader, SlateScreen, SlateSection } from '@/components/menu/SlateMenuParts';
import { SlateText } from '@/components/slate';
import { CreditsSheet } from '@/components/settings/CreditsSheet';
import { RulesGlossarySheet } from '@/components/settings/RulesGlossarySheet';
import { ScreenBg } from '@/components/ScreenBg';
import { SectionLabel } from '@/components/SectionLabel';
import { ThemeSwitcher } from '@/components/ThemeSwitcher';
import { TITLE_ROUTE, leaveScreen } from '@/lib/leave-screen';
import { useRouter } from '@/lib/platform/router';
import { useSaveSlots, useSaveSlotSummaries } from '@/state/SaveSlotsProvider';
import {
    CARD_TEXT_OPTIONS,
    FEEDBACK_COPY,
    REDUCED_MOTION_OPTIONS,
    SETTINGS_COPY,
    TEXT_SCALE_OPTIONS,
    TOGGLE_OPTIONS,
    VOLUME_STEP,
    selectSettingsViewModel,
    volumeStep,
} from '@/state/presenters/settings.engine';
import { useSettings, useSettingsStore } from '@/state/settings';
import { TYPE_ROLES } from '@/theme/axm';
import { DEFAULT_THEME_ID } from '@/theme/palette';
import { makeStyles, usePalette } from '@/theme/runtime';
import { setActiveTheme } from '@/theme/theme-switch';

export interface SettingsBodyProps {
    /** The close control: on for the `/settings` route, off in the SETTINGS tab. */
    showClose: boolean;
}

export function SettingsBody({ showClose }: SettingsBodyProps) {
    const AXM = usePalette();
    const styles = useStyles();
    const router = useRouter();
    const settings = useSettings();
    const settingsStore = useSettingsStore();
    const { slots, returnToTitle } = useSaveSlots();
    // Subscribe so `inRun` follows slot selection.
    useSaveSlotSummaries();
    const inRun = slots.getActiveSlot() !== null;
    const vm = selectSettingsViewModel(settings, inRun);
    const look = useLook('O-01');
    const slate = look === 'slate';
    const kit = look === 'brass';
    // A section heading: the kit's plate under brass, else today's label. The
    // theme list below the first heading is not the kit's (O-02).
    const heading = (text: string, variant?: 'star' | 'quatrefoil', divider?: 'divider-ornate-brass' | 'divider-plain-brass' | 'divider-short-brass') =>
        slate ? (
            <SlateSection label={text} />
        ) : kit ? (
            <>
                {divider ? <KitDivider piece={divider} /> : null}
                <KitHeader variant={variant}>{text}</KitHeader>
            </>
        ) : (
            <SectionLabel color={AXM.sulfur} style={divider !== undefined || variant !== undefined ? styles.sectionGap : undefined}>{text}</SectionLabel>
        );

    const [confirmReset, setConfirmReset] = useState(false);
    const [rulesOpen, setRulesOpen] = useState(false);
    const [creditsOpen, setCreditsOpen] = useState(false);
    const [feedbackOpen, setFeedbackOpen] = useState(false);
    const [thanks, setThanks] = useState(false);
    const feedbackCloses = useRef(0);

    const onReturnToTitle = useCallback(() => {
        void returnToTitle().then(() => router.replace('/?menu=1'));
    }, [returnToTitle, router]);

    const Screen = slate ? SlateScreen : ScreenBg;
    const note = (text: string, testID?: string) => (slate
        ? <SlateText role="narration" size={14} style={styles.slateNote} testID={testID}>{text}</SlateText>
        : <Text style={styles.note} testID={testID}>{text}</Text>);

    return (
        <Screen>
            {slate ? (
                <SlateHeader
                    eyebrow={SETTINGS_COPY.eyebrow}
                    title={SETTINGS_COPY.title}
                    subtitle={SETTINGS_COPY.subtitle}
                    closeLabel={SETTINGS_COPY.back}
                    onClose={showClose ? () => leaveScreen(router, TITLE_ROUTE) : undefined}
                    closeTestID="settings-back"
                />
            ) : (
            <View style={styles.headerRow}>
                <View style={styles.headerText}>
                    <SectionLabel color={AXM.bone}>{SETTINGS_COPY.eyebrow}</SectionLabel>
                    <Text style={styles.title}>{SETTINGS_COPY.title}</Text>
                    <Text style={styles.subtitle}>{SETTINGS_COPY.subtitle}</Text>
                </View>
                {showClose ? (
                    <Pressable
                        style={styles.backBtn}
                        onPress={() => leaveScreen(router, TITLE_ROUTE)}
                        accessibilityRole="button"
                        accessibilityLabel={SETTINGS_COPY.back}
                        testID="settings-back"
                    >
                        <Text style={styles.backLabel}>✕</Text>
                    </Pressable>
                ) : null}
            </View>
            )}

            <View style={styles.body} testID="settings-screen">
                {heading(SETTINGS_COPY.sections.appearance)}
                <ThemeSwitcher initialExpanded />
                <OptionRow
                    label={SETTINGS_COPY.textSize}
                    hint={SETTINGS_COPY.textSizeHint}
                    options={TEXT_SCALE_OPTIONS}
                    value={vm.textScale}
                    onChange={(textScale) => settingsStore.set({ textScale })}
                    testID="settings-text-scale"
                />
                <OptionRow
                    label={SETTINGS_COPY.cardText}
                    hint={SETTINGS_COPY.cardTextHint}
                    options={CARD_TEXT_OPTIONS}
                    value={vm.cardText}
                    onChange={(cardText) => settingsStore.set({ cardText })}
                    testID="settings-card-text"
                />

                {heading(SETTINGS_COPY.sections.motion, 'quatrefoil', 'divider-ornate-brass')}
                <OptionRow
                    label={SETTINGS_COPY.reducedMotion}
                    hint={SETTINGS_COPY.reducedMotionHint}
                    options={REDUCED_MOTION_OPTIONS}
                    value={vm.reducedMotion}
                    onChange={(reducedMotion) => settingsStore.set({ reducedMotion })}
                    testID="settings-reduced-motion"
                    radio
                />
                <OptionRow
                    label={SETTINGS_COPY.haptics}
                    hint={SETTINGS_COPY.hapticsHint}
                    options={TOGGLE_OPTIONS}
                    value={vm.haptics}
                    onChange={(haptics) => settingsStore.set({ haptics })}
                    testID="settings-haptics"
                />

                {heading(SETTINGS_COPY.sections.sound, 'star', 'divider-plain-brass')}
                <OptionRow
                    label={SETTINGS_COPY.musicSwitch}
                    hint={SETTINGS_COPY.musicSwitchHint}
                    options={TOGGLE_OPTIONS}
                    value={vm.musicOn}
                    onChange={(musicOn) => settingsStore.set({ musicOn })}
                    testID="settings-music-on"
                />
                <StepperRow
                    label={SETTINGS_COPY.music}
                    valueLabel={vm.musicLabel}
                    onDecrement={() => settingsStore.set({ musicVolume: volumeStep(vm.musicVolume, -VOLUME_STEP) })}
                    onIncrement={() => settingsStore.set({ musicVolume: volumeStep(vm.musicVolume, VOLUME_STEP) })}
                    atMin={vm.musicVolume <= 0}
                    atMax={vm.musicVolume >= 100}
                    testID="settings-music"
                    level={vm.musicVolume / 100}
                    track="diamond"
                />
                <StepperRow
                    label={SETTINGS_COPY.sfx}
                    valueLabel={vm.sfxLabel}
                    onDecrement={() => settingsStore.set({ sfxVolume: volumeStep(vm.sfxVolume, -VOLUME_STEP) })}
                    onIncrement={() => settingsStore.set({ sfxVolume: volumeStep(vm.sfxVolume, VOLUME_STEP) })}
                    atMin={vm.sfxVolume <= 0}
                    atMax={vm.sfxVolume >= 100}
                    testID="settings-sfx"
                    level={vm.sfxVolume / 100}
                    track="quatrefoil"
                />
                {note(SETTINGS_COPY.soundNote)}

                {vm.inRun ? (
                    <>
                        {heading(SETTINGS_COPY.sections.run, 'star', 'divider-short-brass')}
                        <MenuButton
                            label={SETTINGS_COPY.returnToTitle}
                            hint={SETTINGS_COPY.returnToTitleHint}
                            onPress={onReturnToTitle}
                            testID="settings-return-to-title"
                            place="O-07"
                        />
                    </>
                ) : null}

                {heading(SETTINGS_COPY.sections.rules, 'star', 'divider-short-brass')}
                <MenuButton
                    label={SETTINGS_COPY.rulesGlossary}
                    hint={SETTINGS_COPY.rulesGlossaryHint}
                    onPress={() => setRulesOpen(true)}
                    testID="settings-rules-glossary"
                    place="O-07"
                />

                {heading(SETTINGS_COPY.sections.about, 'quatrefoil', 'divider-plain-brass')}
                <MenuButton
                    label={SETTINGS_COPY.credits}
                    hint={SETTINGS_COPY.creditsHint}
                    onPress={() => setCreditsOpen(true)}
                    testID="settings-credits"
                    place="O-07"
                />

                {canSendFeedback() ? (
                    <>
                        {heading(SETTINGS_COPY.sections.feedback, 'quatrefoil', 'divider-plain-brass')}
                        <MenuButton
                            label={FEEDBACK_COPY.open}
                            hint={SETTINGS_COPY.feedbackHint}
                            onPress={() => { setThanks(false); setFeedbackOpen(true); }}
                            testID="settings-feedback"
                            place="O-07"
                        />
                        {thanks ? note(FEEDBACK_COPY.thanks, 'settings-feedback-thanks') : null}
                    </>
                ) : null}

                {heading(SETTINGS_COPY.sections.device, 'star', 'divider-ornate-brass')}
                <MenuButton
                    label={SETTINGS_COPY.resetSettings}
                    hint={SETTINGS_COPY.resetSettingsHint}
                    onPress={() => setConfirmReset(true)}
                    danger
                    place="O-07"
                    testID="settings-reset"
                />
            </View>

            {/* The last row; renders nothing outside dev builds. */}
            <DevToolsLink />

            <RulesGlossarySheet visible={rulesOpen} onClose={() => setRulesOpen(false)} />

            <CreditsSheet visible={creditsOpen} onClose={() => setCreditsOpen(false)} />

            <FeedbackSheet
                visible={feedbackOpen}
                onSubmit={async (draft) => {
                    const sentFrom = feedbackCloses.current;
                    const sent = await sendFeedback(draft);
                    // A send the player closed the sheet on must not close or thank a later one.
                    if (sent && feedbackCloses.current === sentFrom) { setFeedbackOpen(false); setThanks(true); }
                    return sent;
                }}
                onClose={() => { feedbackCloses.current += 1; setFeedbackOpen(false); }}
            />

            <ConfirmSheet
                visible={confirmReset}
                title={SETTINGS_COPY.resetSettingsTitle}
                body={SETTINGS_COPY.resetSettingsBody}
                confirmLabel={SETTINGS_COPY.resetSettingsConfirm}
                cancelLabel={SETTINGS_COPY.cancel}
                onConfirm={() => { settingsStore.reset(); setActiveTheme(DEFAULT_THEME_ID); setConfirmReset(false); }}
                onCancel={() => setConfirmReset(false)}
                testID="settings-reset-confirm"
            />
        </Screen>
    );
}

const useStyles = makeStyles((AXM) => ({
    headerRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        paddingHorizontal: 12,
        paddingTop: 12,
        paddingBottom: 6,
    },
    headerText: { flex: 1 },
    title: { fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 27, color: AXM.sulfur, letterSpacing: TYPE_ROLES.title.letterSpacing, marginTop: 1 },
    subtitle: { fontFamily: TYPE_ROLES.narration.fontFamily, fontSize: 14, color: AXM.bone, marginTop: 2 },
    backBtn: {
        width: 40,
        height: 40,
        borderWidth: 1,
        borderColor: AXM.ash,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: AXM.panelBg,
    },
    backLabel: { fontFamily: TYPE_ROLES.button.fontFamily, fontSize: 19, color: AXM.bone },
    body: { paddingHorizontal: 12, paddingTop: 6, gap: 8 },
    slateNote: { paddingHorizontal: 4 },
    sectionGap: { marginTop: 14 },
    note: { fontFamily: TYPE_ROLES.narration.fontFamily, fontSize: 13, color: AXM.bone, paddingHorizontal: 2 },
}));
