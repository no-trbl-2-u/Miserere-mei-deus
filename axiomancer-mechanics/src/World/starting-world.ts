/**
 * The starting world: which map a new game begins on and the world built
 * for it. Its own module so the death rule can build a fresh run without
 * importing the whole `World` barrel (which imports `resolveMapEvent`, which
 * imports the death rule).
 */

import { WorldState, Continent } from './types';
import { createMapState, getMapDefinition, MAP_REGISTRY } from './map.registry';
import type { MapName, ContinentName } from './map.library';
import type { CoastalContinentMapNames } from './map.library';

/**
 * The map a new game starts on: the Breakwater, Act 1's coast.
 */
export const STARTING_MAP: CoastalContinentMapNames = 'breakwater';

/** The coast, in the Keeper's voice: the harbour and the wood, and what each burns. */
export const COASTAL_CONTINENT_BLURB =
    'The coast runs from the sea wall to the burners\' wood, and every light on it was sold. The harbour burns its lamp where only the keep can see, and the wood is cut from a burying ground.';

/** The north, in the Keeper's voice: the beacon that faces down, and the deep under it. */
export const NORTHERN_CONTINENT_BLURB =
    'The north is a mountain whose beacon faces down, and a deep beneath it where the largest light hangs over a sleeper. The cold on the stair keeps whoever it stops.';

/** The two campaign continents, in catalogue order. The labyrinth is not one of them. */
const CAMPAIGN_CONTINENTS: readonly ContinentName[] = ['coastal-continent', 'northern-continent'];

/**
 * Every map a new game can be started on: every map of the two campaign
 * continents, in registry order. The Aporia's acts are not here — they are
 * entered through the Labyrinth door, never started on.
 */
export const STARTABLE_MAPS: readonly MapName[] = CAMPAIGN_CONTINENTS.flatMap(
    c => Object.keys(MAP_REGISTRY[c]) as MapName[],
);

/** The campaign continent that owns `map`. Throws for a map no campaign continent registers. */
function continentOf(map: MapName): ContinentName {
    const owner = CAMPAIGN_CONTINENTS.find(c => MAP_REGISTRY[c][map] !== undefined);
    if (!owner) throw new Error(`createStartingWorld: '${map}' is not a startable campaign map`);
    return owner;
}

/**
 * Builds the initial WorldState for a new save.
 *
 * `startMap` defaults to `STARTING_MAP`. Any other campaign map builds the
 * same two-continent world placed on that map instead:
 * - tests that exercise one map's content (the Breakwater, most of them)
 *   say so here rather than silently following wherever a new game starts;
 * - the dev "start on any map" tools (CLI `--start-map`, mobile dev menu)
 *   build a fresh game on the map T wants to test.
 * The start map is AVAILABLE in its continent's catalogue and the continent
 * is current; every other campaign map starts locked.
 *
 * The `world` catalogue is REAL (inter-map travel): it carries the two campaign continents, and `changeContinent` / `unlockMap`
 * keep it in sync with `currentContinent`. The labyrinth-continent (THE
 * APORIA, W-01) stays deliberately uncatalogued.
 *
 * Note for old saves: a v21 save seeded before W3/W4/W5 lists fewer locked
 * northern maps, and that is FINE — `unlockMap` (the travel handler's step 3)
 * moves any registered destination into `availableMaps` whether or not the
 * catalogue ever listed it as locked, so no migration hop is needed for a
 * door to work (pinned in travel-kind e2e).
 */
export function createStartingWorld(startMap: MapName = STARTING_MAP): WorldState {
    const startContinent = continentOf(startMap);
    const catalogueOf = (name: ContinentName, description: string): Continent => {
        const maps = Object.keys(MAP_REGISTRY[name]) as MapName[];
        return {
            name,
            description,
            availableMaps: maps.filter(m => m === startMap),
            lockedMaps: maps.filter(m => m !== startMap),
            completedMaps: [],
        };
    };
    const coastal = catalogueOf(
        'coastal-continent',
        COASTAL_CONTINENT_BLURB,
    );
    const northern = catalogueOf(
        'northern-continent',
        NORTHERN_CONTINENT_BLURB,
    );
    return {
        world: [coastal, northern],
        currentContinent: startContinent === 'coastal-continent' ? coastal : northern,
        currentMap: createMapState(getMapDefinition(startContinent, startMap)),
        mapStates: {},
    };
}
