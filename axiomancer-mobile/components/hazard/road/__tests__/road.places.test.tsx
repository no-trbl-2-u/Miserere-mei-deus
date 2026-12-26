/**
 * Every Breakwater hazard has a painting behind its road, and the painting
 * fills the road's top at every height the road can take.
 */

import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import React from 'react';
import { StyleSheet } from 'react-native';

import { BREAKWATER_HAZARD_NODES } from '@mechanics';

import { withAllProviders } from '@/test-utils/withAllProviders';

import { HazardRoad } from '../HazardRoad';
import { ROAD_HEIGHT, ROAD_MIN_HEIGHT, ROAD_WIDTH, roadLight, roadLine } from '../road.geometry';
import { hazardRoadPlace } from '../road.places';

describe('a painting for each hazard (341 A9)', () => {
    it.each([...BREAKWATER_HAZARD_NODES])('%s has a painting', (nodeId) => {
        expect(hazardRoadPlace(nodeId)).not.toBeNull();
    });

    it('no two places share a painting', () => {
        expect(new Set(BREAKWATER_HAZARD_NODES.map((n) => hazardRoadPlace(n)!.source)).size).toBe(BREAKWATER_HAZARD_NODES.length);
    });

    it.each([...BREAKWATER_HAZARD_NODES])('%s: no bare edge beside, above or just under the light', (nodeId) => {
        const { end, width, ratio } = hazardRoadPlace(nodeId)!;
        for (const tall of [ROAD_HEIGHT, ROAD_MIN_HEIGHT]) {
            const light = roadLight(roadLine(tall));
            const left = light.x - end[0] * width;
            const top = light.y - end[1] * width * ratio;
            expect(left).toBeLessThanOrEqual(0);
            expect(left + width).toBeGreaterThanOrEqual(ROAD_WIDTH);
            expect(top).toBeLessThanOrEqual(0);
            expect(top + width * ratio).toBeGreaterThan(light.y + 40);
        }
    });

    it('a puzzle at no node gets a plain dark ground', () => {
        for (const nodeId of [null, undefined, 'lab']) expect(hazardRoadPlace(nodeId)).toBeNull();
        render(withAllProviders(<HazardRoad goal={18} force={0} escape={0} width={390} height={430} place={hazardRoadPlace(null)} />).tree);
        expect(screen.queryByTestId('hazard-road-painting')).toBeNull();
    });

    it('the wreck is drawn over the sea with its fog, scaled with the screen', () => {
        render(withAllProviders(<HazardRoad goal={27} force={0} escape={0} width={430} height={474} place={hazardRoadPlace('bw-h4')} />).tree);
        const painting = StyleSheet.flatten(screen.getByTestId('hazard-road-painting', { includeHiddenElements: true }).props.style);
        expect(painting.width).toBeCloseTo((690 * 430) / 390, 3);
        expect(screen.getByTestId('hazard-road-fog', { includeHiddenElements: true })).toBeTruthy();
    });
});
