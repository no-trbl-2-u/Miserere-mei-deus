import { getLogger, isLoggingEnabled } from '../Log';

export interface Rng {
    random(): number;
    getState(): number;
    setState(state: number): void;
}

class SimpleRng implements Rng {
    private seed: number;
    
    constructor(seed: number = Date.now()) {
        this.seed = this.normalizeSeed(scrambleSeed(seed));
    }
    
    private normalizeSeed(seed: number): number {
        return Math.abs(seed % 2147483647) || 1;
    }
    
    random(): number {
        this.seed = (this.seed * 48271) % 2147483647;
        return this.seed / 2147483647;
    }
    
    getState(): number {
        return this.seed;
    }
    
    setState(state: number): void {
        this.seed = this.normalizeSeed(state);
    }
}

export function scrambleSeed(seed: number): number {
    let h = seed >>> 0;
    h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
    return (h ^ (h >>> 16)) >>> 0;
}

let globalRng: Rng = new SimpleRng();

export function setRng(rng: Rng): void {
    globalRng = rng;
    if (isLoggingEnabled()) getLogger().debug('rng', 'rng-replaced');
}

export function getRng(): Rng {
    return globalRng;
}

export function setSeed(seed: string | number): void {
    const numericSeed = typeof seed === 'string' ? hashString(seed) : seed;
    globalRng = new SimpleRng(numericSeed);
    if (isLoggingEnabled()) getLogger().info('rng', 'seed-set', { seed, numericSeed });
}

function hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash) || 1;
}