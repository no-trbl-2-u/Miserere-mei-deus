import buffsLibrary from './buffs.library.json';
import debuffsLibrary from './debuffs.library.json';
import { Effect } from './types';

const buffs = buffsLibrary.buffs as Effect[];
const debuffs = debuffsLibrary.debuffs as Effect[];

const effectRegistry = new Map<string, Effect>();
[...buffs, ...debuffs].forEach(effect => effectRegistry.set(effect.id, effect));

export const effectsLibrary = { buffs, debuffs, registry: effectRegistry };

export const lookupEffect = (effectId: string): Effect | undefined =>
    effectRegistry.get(effectId);
