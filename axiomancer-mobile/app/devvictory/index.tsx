/**
 * Dev-only VICTORY SCREEN preview (phase FE1b, A7): the victory screen a
 * fallen foe ends on, from a fixed fight, so `verify:visual` can shoot it.
 * A real victory needs a won fight; this route mounts the same
 * `VictoryScreen` with the Quay-Crab fallen on the Breakwater's plate, a
 * purse of 41 and the three grey cards on offer, drawn at the level panel's
 * settled end (the shot is the settled shot's). Gated to dev-tools builds;
 * production renders nothing.
 *
 * Route: /devvictory (no level: XP +40, "30 XP to level 2").
 * `?levelled=1`: the level-up (XP +70, "LEVEL 2").
 * `?line=1`: the foe's aftermath line, a test-only one shown fully (`?line=long` a long one),
 * with CONTINUE in place of the cards.
 * `?elite=1`: the cards with the elite's upgrade and a lane line, beside any `line`.
 * `?elite=1&line=long&levelled=1` is the longest page a won fight makes.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ENEMY_REGISTRY, STARTING_CARD_IDS } from '@mechanics';

import { ARENA_PLATES_SHOWN, arenaBackdropFor } from '@/assets/images/combat';
import { getEncounterEnemyArt } from '@/assets/images/enemies';
import { VictoryScreen } from '@/components/combat/encounter/VictoryScreen';
import { isDevToolsEnabled } from '@/lib/buildProfile';
import { useLocalSearchParams, useRouter } from '@/lib/platform/router';
import { cardUpgradeRowsVM } from '@/state/presenters/card-upgrade.engine';
import { cardVMsFor } from '@/state/presenters/combat-encounter.engine';
import { fightPaidFrom, victoryChapterName } from '@/state/presenters/fight-end.engine';
import { HUE } from '@/theme/axm';

const FOE = ENEMY_REGISTRY['quay-crab'];
const REGION = 'The Breakwater';
const PURSE = 41;
const WAGE = 15;
const OFFER_IDS = ['grey-strike', 'grey-ward', 'grey-word'];
/** The owned card an elite's upgrade names in the `elite` preview. */
const UPGRADE_ID = OFFER_IDS[0]!;
/** The engine's own headline for a foe that falls (`buildCombatSummary`). */
const HEADLINE = 'Victory — the enemy falls';

/** Test-only aftermath lines: no foe authors one for the Quay-Crab, and none ships from here. */
const TEST_LINE = 'TEST LINE. The claw comes apart in the mud, and the mud takes the rest. Under the quay the water goes on as before.';
const LONG_TEST_LINE = Array.from({ length: 6 }, () => TEST_LINE).join(' ');

const LEVELLED = fightPaidFrom({ experience: 0, level: 1 }, { experience: 70, level: 2 }, WAGE);
const PLAIN = fightPaidFrom({ experience: 0, level: 1 }, { experience: 40, level: 1 }, WAGE);

export default function DevVictoryPreview() {
    const params = useLocalSearchParams<{ levelled?: string; line?: string; elite?: string }>();
    const router = useRouter();
    if (!isDevToolsEnabled()) return <View style={styles.root} testID="devvictory-disabled" />;
    const leave = () => router.back();
    const elite = params.elite === '1';
    const lined = params.line === 'long' || params.line === '1';
    return (
        <View style={styles.root} testID="devvictory-screen">
            <VictoryScreen
                headline={HEADLINE}
                paid={params.levelled === '1' ? LEVELLED : PLAIN}
                chapter={victoryChapterName(REGION)}
                purse={PURSE}
                arena={ARENA_PLATES_SHOWN ? arenaBackdropFor(REGION) : null}
                foeArt={getEncounterEnemyArt(FOE.portraitAsset ?? FOE.id)}
                foeName={FOE.name}
                line={params.line === 'long' ? LONG_TEST_LINE : params.line === '1' ? TEST_LINE : undefined}
                offers={lined && !elite ? [] : cardVMsFor(null, OFFER_IDS)}
                deck={STARTING_CARD_IDS}
                upgradeRows={elite ? cardUpgradeRowsVM(null, [UPGRADE_ID], [UPGRADE_ID]) : null}
                onUpgrade={leave}
                laneLine={elite ? TEST_LINE : null}
                onPick={leave}
                onContinue={leave}
                settled
            />
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: HUE.inkBg },
});
