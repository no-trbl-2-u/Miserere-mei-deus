import { describe, it, expect, afterEach, vi } from 'vitest';
import { mockFixedRng } from '../../test-utils/rng';
import {
  clamp,
  randomInt,
  deepClone,
  average,
  sum,
  max,
  min,
  inRange,
  
  capitalize,
  formatPercent,
  
  createDie,
  
  calculateMaxHealth
} from '../index';

describe('Utils engine', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Math utilities', () => {
    it('clamps values within range', () => {
      expect(clamp(5, 0, 10)).toBe(5);
      expect(clamp(-5, 0, 10)).toBe(0);
      expect(clamp(15, 0, 10)).toBe(10);
      expect(clamp(0, 0, 10)).toBe(0);
      expect(clamp(10, 0, 10)).toBe(10);
    });

    it('generates random integers in range with stubbed RNG', () => {
      mockFixedRng([0.0, 0.5, 0.999]);
      
      expect(randomInt(1, 6)).toBe(1);
      expect(randomInt(1, 6)).toBe(4);
      expect(randomInt(1, 6)).toBe(6);
    });

    it('deep clones objects', () => {
      const original = { a: 1, b: { c: 2 } };
      const cloned = deepClone(original);
      
      expect(cloned).toEqual(original);
      expect(cloned).not.toBe(original);
      expect(cloned.b).not.toBe(original.b);
      
      cloned.b.c = 3;
      expect(original.b.c).toBe(2);
    });

    it('deep clone keeps undefined fields and survives a cycle', () => {
      const withUndefined = { a: 1, b: undefined as number | undefined };
      const kept = deepClone(withUndefined);
      expect('b' in kept).toBe(true);
      expect(kept.b).toBeUndefined();

      const loop: { name: string; self?: unknown } = { name: 'loop' };
      loop.self = loop;
      const copy = deepClone(loop);
      expect(copy).not.toBe(loop);
      expect(copy.name).toBe('loop');
      expect(copy.self).toBe(copy);
    });

    it('calculates averages', () => {
      expect(average(1, 2, 3)).toBe(2);
      expect(average(10)).toBe(10);
      expect(average()).toBe(0);
      expect(average(1, 2, 3, 4, 5)).toBe(3);
    });

    it('sums arrays', () => {
      expect(sum([1, 2, 3])).toBe(6);
      expect(sum([])).toBe(0);
      expect(sum([10])).toBe(10);
    });

    it('finds max values', () => {
      expect(max([1, 5, 3])).toBe(5);
      expect(max([10])).toBe(10);
      expect(max([-1, -5, -2])).toBe(-1);
    });

    it('finds min values', () => {
      expect(min([1, 5, 3])).toBe(1);
      expect(min([10])).toBe(10);
      expect(min([-1, -5, -2])).toBe(-5);
    });

    it('checks if values are in range', () => {
      expect(inRange(5, 0, 10)).toBe(true);
      expect(inRange(0, 0, 10)).toBe(true);
      expect(inRange(10, 0, 10)).toBe(true);
      expect(inRange(-1, 0, 10)).toBe(false);
      expect(inRange(11, 0, 10)).toBe(false);
    });
  });

  describe('String utilities', () => {
    it('capitalizes first letter', () => {
      expect(capitalize('hello')).toBe('Hello');
      expect(capitalize('HELLO')).toBe('HELLO');
      expect(capitalize('')).toBe('');
      expect(capitalize('a')).toBe('A');
    });

    it('formats percentages', () => {
      expect(formatPercent(50)).toBe('50%');
      expect(formatPercent(33.333)).toBe('33%');
      expect(formatPercent(33.333, 2)).toBe('33.33%');
      expect(formatPercent(100, 1)).toBe('100.0%');
    });
  });

  describe('Die rolling', () => {
    it('creates die roll functions with stubbed RNG', () => {
      mockFixedRng([0.0, 0.5, 0.999]);
      const d6 = createDie(6, 1);
      
      expect(d6()).toBe(1);
      expect(d6()).toBe(4);
      expect(d6()).toBe(6);
    });

    it('creates multi-die rolls with aggregation functions', () => {
      mockFixedRng([0.0, 0.5]);
      const d20Best = createDie(20, 2, max);
      
      expect(d20Best()).toBe(11);
    });
  });

  describe('Stat derivation', () => {
    it('calculates max health from base stats', () => {
      const baseStats = { body: 10, heart: 8, mind: 12 };
      const level = 5;
      
      expect(calculateMaxHealth(level, baseStats)).toBe(290);
    });

    it('calculates max health ignoring level parameter', () => {
      const baseStats = { body: 5, heart: 5, mind: 5 };
      
      const health1 = calculateMaxHealth(1, baseStats);
      const health10 = calculateMaxHealth(10, baseStats);
      
      expect(health1).toBe(health10);
      expect(health1).toBe(170);
    });
  });
});