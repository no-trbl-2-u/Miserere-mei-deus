import { Character } from './types';
import { createCharacter } from './index';
import { cloneRelic, getRelicById } from '../Items/relic.library';

const ring = cloneRelic(getRelicById('relic-disarming-plea')!);

export const Player: Character = createCharacter({
    name: 'Player',
    level: 1,
    baseStats: { heart: 5, body: 5, mind: 5 },
    inventory: [ring],
    equipment: [ring],
});
