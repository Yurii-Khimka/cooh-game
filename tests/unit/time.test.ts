import { describe, expect, it } from 'vitest'
import { MAX_FRAME, StepClock, toSeconds } from '../../src/rules/time'

describe('toSeconds', () => {
  it('turns milliseconds into seconds', () => {
    expect(toSeconds(16)).toBeCloseTo(0.016)
  })

  it('does not jump after a hidden tab', () => {
    expect(toSeconds(60_000)).toBe(MAX_FRAME)
  })

  it('ignores broken values', () => {
    for (const bad of [Number.NaN, -5, 0, Number.POSITIVE_INFINITY]) expect(toSeconds(bad)).toBe(0)
  })
})

describe('StepClock', () => {
  it.each([30, 60, 75, 120, 144, 240])('makes 600 steps in 10 seconds at %i frames per second', (fps) => {
    const clock = new StepClock()
    let steps = 0
    for (let i = 0; i < fps * 10; i++) {
      const between = clock.advance(1 / fps, () => steps++)
      expect(between).toBeGreaterThanOrEqual(0)
      expect(between).toBeLessThan(1)
    }
    expect(Math.abs(steps - 600)).toBeLessThanOrEqual(1)
  })
})
