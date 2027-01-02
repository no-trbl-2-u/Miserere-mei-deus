/**
 * Next-launch "previous session crashed" prompt.
 *
 * `state/logging.ts` installs global JS-error / unhandled-rejection
 * handlers alongside `ErrorBoundary`'s render-error capture; all three
 * force-flush the crash tail with a marker. This component checks that
 * marker on boot and — only when the PREVIOUS session actually crashed —
 * offers a dismissible banner that opens the same report chrome
 * `ErrorBoundary` renders live (`CrashReportPanel`), not the dev-only
 * `DebugLogViewer`.
 *
 * Mounted unconditionally in every build (this is a player-facing crash
 * report, not a dev tool); a clean previous session renders nothing.
 */

import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';

import { CrashReportPanel } from '@/components/CrashReportPanel';
import { SlateNo, SlatePanel, SlateText } from '@/components/slate';
import { getPrevSessionCrash, getPrevSessionLogTail, type CrashInfo } from '@/state/logging';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';
import { useGround, useSlateOn } from '@/theme/slate';

/** Crash-tail read is async AsyncStorage I/O — poll a few ticks after
 *  mount rather than wiring a bespoke subscription for a one-shot check. */
const POLL_MS = 200;
const POLL_ATTEMPTS = 10;

export function PrevSessionCrashPrompt() {
    const styles = useStyles();
    const slate = useSlateOn();
    const ground = useGround('other');
    const [crash, setCrash] = useState<CrashInfo | null>(null);
    const [dismissed, setDismissed] = useState(false);
    const [expanded, setExpanded] = useState(false);

    useEffect(() => {
        let cancelled = false;
        let attempts = 0;
        const tick = () => {
            if (cancelled) return;
            const found = getPrevSessionCrash();
            if (found) {
                setCrash(found);
                return;
            }
            attempts += 1;
            if (attempts < POLL_ATTEMPTS) setTimeout(tick, POLL_MS);
        };
        tick();
        return () => {
            cancelled = true;
        };
    }, []);

    if (!crash || dismissed) return null;

    const logTail = getPrevSessionLogTail() ?? [];

    const Banner = slate ? SlatePanel : View;
    return (
        <>
            <Banner {...(slate ? { piece: 'k2-tag' as const } : {})} style={slate ? styles.slateBanner : styles.banner} testID="prev-crash-banner">
                <Pressable
                    style={styles.bannerBody}
                    accessibilityRole="button"
                    accessibilityLabel="View previous session crash report"
                    testID="prev-crash-view"
                    onPress={() => setExpanded(true)}
                >
                    {slate ? (
                        <SlateText role="rules" size={14}>⚠ previous session crashed — view / copy report</SlateText>
                    ) : (
                        <Text style={styles.bannerText}>
                            ⚠ previous session crashed — view / copy report
                        </Text>
                    )}
                </Pressable>
                <Pressable
                    style={styles.bannerDismiss}
                    accessibilityRole="button"
                    accessibilityLabel="Dismiss"
                    testID="prev-crash-dismiss"
                    onPress={() => setDismissed(true)}
                >
                    {slate ? <SlateText role="button" size={16}>✕</SlateText> : <Text style={styles.bannerDismissLabel}>✕</Text>}
                </Pressable>
            </Banner>
            <Modal
                visible={expanded}
                animationType="slide"
                transparent={false}
                onRequestClose={() => setExpanded(false)}
                testID="prev-crash-modal"
            >
                <View style={[styles.modalRoot, slate && { backgroundColor: ground }]}>
                    {/* Above the scroll, so a long report never hides the way out of it. */}
                    {slate ? (
                        <SlatePanel style={styles.slateModalHeader}>
                            <SlateText role="title" size={27} style={styles.slateModalTitle}>the previous chronicle&apos;s tear</SlateText>
                            <SlateNo
                                label="close"
                                accessibilityLabel="Close"
                                testID="prev-crash-close"
                                onPress={() => {
                                    setExpanded(false);
                                    setDismissed(true);
                                }}
                            />
                        </SlatePanel>
                    ) : (
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>the previous chronicle&apos;s tear</Text>
                        <Pressable
                            style={styles.closeButton}
                            accessibilityRole="button"
                            accessibilityLabel="Close"
                            testID="prev-crash-close"
                            onPress={() => {
                                setExpanded(false);
                                setDismissed(true);
                            }}
                        >
                            <Text style={styles.closeButtonLabel}>close</Text>
                        </Pressable>
                    </View>
                    )}
                    <ScrollView contentContainerStyle={styles.modalContent} testID="prev-crash-report">
                        <Text style={styles.modalKind} testID="prev-crash-kind">{crash.kind}</Text>
                        <CrashReportPanel
                            technical={crash.message}
                            logTail={logTail}
                            testIDPrefix="prev-crash"
                        />
                    </ScrollView>
                </View>
            </Modal>
        </>
    );
}

const useStyles = makeStyles((AXM) => ({
    banner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: AXM.sulfurSubtle,
        borderBottomWidth: 1,
        borderBottomColor: AXM.sulfur,
        paddingVertical: 6,
        paddingHorizontal: 10,
    },
    slateBanner: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 10 },
    slateModalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingTop: 40 },
    slateModalTitle: { flexShrink: 1 },
    bannerBody: { flex: 1 },
    bannerText: {
        fontFamily: TYPE_ROLES.rules.fontFamily,
        fontSize: 13,
        color: AXM.sulfur,
    },
    bannerDismiss: { paddingHorizontal: 8, paddingVertical: 2 },
    bannerDismissLabel: {
        fontFamily: TYPE_ROLES.button.fontFamily,
        fontSize: 14,
        color: AXM.bone,
    },
    modalRoot: { flex: 1, backgroundColor: AXM.panelBg },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        paddingTop: 40,
        paddingHorizontal: 20,
        paddingBottom: 8,
        borderBottomWidth: 1,
        borderBottomColor: AXM.ash,
    },
    modalContent: { padding: 20, paddingTop: 12, paddingBottom: 48 },
    modalTitle: {
        flexShrink: 1,
        fontFamily: TYPE_ROLES.title.fontFamily,
        fontSize: 27,
        color: AXM.parchment,
    },
    modalKind: {
        fontFamily: TYPE_ROLES.eyebrow.fontFamily,
        fontSize: 13,
        letterSpacing: TYPE_ROLES.eyebrow.letterSpacing,
        color: AXM.rust,
        marginBottom: 12,
    },
    closeButton: {
        minWidth: 72,
        minHeight: 44,
        paddingHorizontal: 14,
        borderWidth: 1,
        borderColor: AXM.ash,
        alignItems: 'center',
        justifyContent: 'center',
    },
    closeButtonLabel: {
        fontFamily: TYPE_ROLES.button.fontFamily,
        fontSize: 16,
        color: AXM.bone,
    },
}));
