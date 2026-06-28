/**
 * Deterministic, dependency-free randomness.
 *
 * FNV-1a hashes a string seed (+ a per-decision key) to a 32-bit integer;
 * Mulberry32 turns that into a uniform float stream. Every decision is keyed
 * independently by a string, so output is reproducible AND insensitive to the
 * order in which decisions are made.
 */

/** FNV-1a 32-bit hash of a string → unsigned 32-bit int. */
export function fnv1a(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Mulberry32 PRNG: seed → function yielding floats in [0, 1). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Prng {
  readonly seed: string;

  constructor(seed: string) {
    this.seed = seed;
  }

  /** A fresh float generator for a given decision key. */
  private gen(key: string): () => number {
    return mulberry32(fnv1a(this.seed + "#" + key));
  }

  /** Float in [0, 1) keyed by `key`. */
  next(key: string): number {
    return this.gen(key)();
  }

  /** Float in [min, max] keyed by `key`. */
  float(min: number, max: number, key: string): number {
    return min + this.next(key) * (max - min);
  }

  /** Integer in [min, max] inclusive. */
  integer(min: number, max: number, key: string): number {
    return min + Math.floor(this.next(key) * (max - min + 1));
  }

  /** True with the given percentage probability (0–100). */
  bool(probabilityPercent: number, key: string): boolean {
    if (probabilityPercent >= 100) return true;
    if (probabilityPercent <= 0) return false;
    return this.next(key) * 100 < probabilityPercent;
  }

  /** Uniform pick from a non-empty array. */
  pickOne<T>(arr: T[], key: string): T {
    return arr[Math.floor(this.next(key) * arr.length)] as T;
  }

  /** Weighted pick from [value, weight] entries. Non-positive weights ignored. */
  pick<T>(entries: Array<[T, number]>, key: string): T {
    const total = entries.reduce((s, [, w]) => s + (w > 0 ? w : 0), 0);
    if (total <= 0) return entries[0]![0];
    let r = this.next(key) * total;
    for (const [value, weight] of entries) {
      if (weight <= 0) continue;
      r -= weight;
      if (r < 0) return value;
    }
    return entries[entries.length - 1]![0];
  }
}
