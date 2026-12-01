import { RESOURCE_MULTIPLIERS, PLAYER_VITAE_BASE } from "../Game/game-mechanics.constants";
import { BaseStats } from "../Character/types";
import { getRng, Rng } from './rng';

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function randomInt(min: number, max: number): number {
  return Math.floor(getRng().random() * (max - min + 1)) + min;
}

export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

export function average(...numbers: number[]): number {
  if (numbers.length === 0) return 0;
  return numbers.reduce((sum, n) => sum + n, 0) / numbers.length;
}

export const sum = (arr: number[]): number => arr.reduce((a, b) => a + b, 0);

export const max = (arr: number[]): number => Math.max(...arr);

export const min = (arr: number[]): number => Math.min(...arr);

export function inRange(value: number, min: number, max: number): boolean {
  return value >= min && value <= max;
}

export function capitalize(str: string): string {
  if (str.length === 0) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function formatPercent(value: number, decimals: number = 0): string {
  return `${value.toFixed(decimals)}%`;
}

export function createDie(sides: number, timesRolled: number, func?: (arr: number[]) => number, rng?: Rng): () => number {
  const rngInstance = rng ?? getRng();
  return () => {
    const rolls = Array.from({ length: timesRolled }, () => 
      Math.floor(rngInstance.random() * sides) + 1
    );
    return (func ?? sum)(rolls);
  };
}

export function calculateMaxHealth(level: number, healthStats: BaseStats): number {
  void level;
  return (
    PLAYER_VITAE_BASE +
    healthStats.body * RESOURCE_MULTIPLIERS.VITAE_PER_BODY +
    healthStats.mind * RESOURCE_MULTIPLIERS.VITAE_PER_MIND +
    healthStats.heart * RESOURCE_MULTIPLIERS.VITAE_PER_HEART
  );
}
