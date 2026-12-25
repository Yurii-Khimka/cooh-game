import { describe, expect, it } from 'vitest'
import { MAX_STEP, toStep } from '../../src/rules/time'

describe('toStep', () => {
  it('turns milliseconds into seconds', () => {
    expect(toStep(16)).toBeCloseTo(0.016)
  })

  it('gives the same time at 60 and 120 frames per second', () => {
    const run = (fps: number) => Array.from({ length: fps }, () => toStep(1000 / fps)).reduce((a, b) => a + b)
    expect(run(60)).toBeCloseTo(run(120))
  })

  it('does not jump after a hidden tab', () => {
    expect(toStep(60_000)).toBe(MAX_STEP)
  })

  it('ignores broken values', () => {
    for (const bad of [Number.NaN, -5, 0, Number.POSITIVE_INFINITY]) expect(toStep(bad)).toBe(0)
  })
})
