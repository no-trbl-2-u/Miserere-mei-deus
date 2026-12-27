/**
 * Dev-only hazard road gallery: the road on each of the seven Breakwater
 * goals, partway up and each over its own painting, then the odd cases on a
 * plain dark ground (points owed, a half that takes, past the goal, the
 * shortest road). `?case=<id>` draws one at the screen's full width, and
 * `?hand=<id>` plays a hazard's opening on the whole two-column screen, with no
 * clock and nothing at stake. Gated to dev builds; production renders nothing.
 *
 * Route: /devart/roads
 */

import React, { useMemo, useState } from 'react';
import { ScrollView, Text, View, useWindowDimensions } from 'react-native';

import { confirmHazardPuzzle, createHazardPuzzleSession } from '@mechanics';

import { HazardHand } from '@/components/hazard/hand/HazardHand';
import { HAND_CASES, type HandCase } from '@/components/hazard/hand/hand.cases';
import { useHandTouches } from '@/components/hazard/hand/useHandTouches';
import { HazardRoad } from '@/components/hazard/road/HazardRoad';
import { ROAD_CASES, type RoadCase } from '@/components/hazard/road/road.cases';
import { ROAD_WIDTH } from '@/components/hazard/road/road.geometry';
import { useRoadWalk } from '@/components/hazard/road/useRoadWalk';
import { hazardRoadPlace } from '@/components/hazard/road/road.places';
import { useHazardDrag } from '@/components/hazard/useHazardDrag';
import { isDevToolsEnabled } from '@/lib/buildProfile';
import { useLocalSearchParams } from '@/lib/platform/router';
import { HAZARD_PUZZLE_CONFIRM_LABEL } from '@/state/presenters/hazard-puzzle.copy';
import { handColumns, selectHazardHandVM } from '@/state/presenters/hazard-hand.engine';
import { TYPE_ROLES } from '@/theme/axm';
import { makeStyles } from '@/theme/runtime';

const COLUMNS = 3;
const GAP = 4;

function Road({ road, width }: { road: RoadCase; width: number }) {
    return (
        <HazardRoad
            goal={road.goal}
            force={road.now.force}
            escape={road.now.escape}
            gain={road.gain}
            place={hazardRoadPlace(road.nodeId)}
            width={width}
            height={(road.height * width) / ROAD_WIDTH}
            walked={road.walked}
        />
    );
}

const STILL_CLOCK = { label: '0:00', urgent: false };

function Hand({ hand }: { hand: HandCase }) {
    const { layout } = hand;
    const [session, setSession] = useState(() => createHazardPuzzleSession(layout, layout.route));
    const { gold, opened, refused, touch, dropDie } = useHandTouches(session, setSession);
    const { drag, ghost } = useHazardDrag();
    const { walk } = useRoadWalk(session.result);
    const columns = useMemo(() => handColumns(layout, []), [layout]);
    return (
        <>
            <HazardHand
                vm={selectHazardHandVM(session, columns, gold)}
                goal={session.goal}
                title={hand.title}
                place={hazardRoadPlace(hand.nodeId)}
                clock={STILL_CLOCK}
                confirmLabel={HAZARD_PUZZLE_CONFIRM_LABEL}
                open={session.phase === 'playing'}
                walk={walk}
                drag={drag}
                opened={opened}
                refused={refused}
                onTouch={touch}
                onHold={() => undefined}
                onDropDie={dropDie}
                onConfirm={() => setSession(confirmHazardPuzzle(session))}
            />
            {ghost}
        </>
    );
}

export default function DevRoadGallery() {
    const styles = useStyles();
    const params = useLocalSearchParams<{ case?: string; hand?: string }>();
    const { width } = useWindowDimensions();
    if (!isDevToolsEnabled()) return <View style={styles.root} testID="devart-roads-disabled" />;
    const hand = HAND_CASES.find((c) => c.id === params.hand);
    if (hand) {
        return (
            <View style={styles.root} testID="devart-roads-hand">
                <Hand key={hand.id} hand={hand} />
            </View>
        );
    }
    const one = ROAD_CASES.find((c) => c.id === params.case);
    if (one) {
        return (
            <View style={styles.root} testID="devart-roads-one">
                <Text style={styles.heading}>{one.label}</Text>
                <Road road={one} width={width} />
            </View>
        );
    }
    const cell = Math.floor((width - GAP * (COLUMNS + 1)) / COLUMNS);
    return (
        <ScrollView style={styles.root} contentContainerStyle={styles.grid} testID="devart-roads-gallery">
            {ROAD_CASES.map((c) => (
                <View key={c.id} style={{ width: cell }} testID={`devart-road-${c.id}`}>
                    <Text style={styles.label} numberOfLines={1}>{c.label}</Text>
                    <Road road={c} width={cell} />
                </View>
            ))}
        </ScrollView>
    );
}

const useStyles = makeStyles((AXM) => ({
    root: { flex: 1, backgroundColor: AXM.bg },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP, padding: GAP },
    heading: { fontFamily: TYPE_ROLES.title.fontFamily, fontSize: 22, color: AXM.parchment, paddingHorizontal: 16, paddingVertical: 10 },
    label: { fontFamily: TYPE_ROLES.count.fontFamily, fontSize: 13, color: AXM.bone },
}));
