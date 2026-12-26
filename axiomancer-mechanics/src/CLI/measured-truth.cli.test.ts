import { describe, expect, it } from 'vitest';

import { parseShard } from './measured-truth.cli';

describe('--shard=i/n', () => {
    it('counts from 1 on the command line and from 0 in the measurement', () => {
        expect(parseShard('1/4')).toEqual({ index: 0, count: 4 });
        expect(parseShard('4/4')).toEqual({ index: 3, count: 4 });
    });

    it('is the whole measurement when absent', () => {
        expect(parseShard(undefined)).toEqual({ index: 0, count: 1 });
    });
});
