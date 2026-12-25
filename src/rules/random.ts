/** Gives a number from 0 (included) to 1 (not included). */
export type Random = () => number

/** A random number in a range. */
export const between = (range: { from: number; to: number }, random: Random): number =>
  range.from + random() * (range.to - range.from)

/** Luck that can be repeated: the same seed always gives the same numbers (mulberry32). */
export function createRandom(seed: number): Random {
  let state = seed | 0
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state)
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
  }
}
