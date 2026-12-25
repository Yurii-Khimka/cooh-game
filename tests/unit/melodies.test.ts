import { describe, expect, it } from 'vitest'
import { moleculeOf } from '../../src/rules/molecules'
import type { News } from '../../src/rules/player'
import { MELODIES, melodyFor } from '../../src/sound/melodies'

const joined = (from: string, to: string): News => ({
  type: 'joined',
  kind: 'H',
  out: null,
  from: moleculeOf(from),
  to: moleculeOf(to),
  isDiscovery: false,
})

describe('the sound of the news', () => {
  it('plays only the most important one', () => {
    const spark: News = { type: 'spark', energy: 40 }
    expect(melodyFor([spark])).toBe('spark')
    expect(melodyFor([spark, joined('OH', 'H₂O')])).toBe('joined')
    expect(melodyFor([joined('H', 'H₂'), spark])).toBe('newStage')
  })

  it('is silent for small things', () => {
    expect(melodyFor([])).toBeNull()
    expect(melodyFor([{ type: 'income', energy: 1 }])).toBeNull()
    expect(melodyFor([{ type: 'pushed', x: 0, y: 0, name: 'valine', out: null }])).toBeNull()
  })

  it('is always soft', () => {
    for (const { volume } of Object.values(MELODIES)) expect(volume).toBeLessThanOrEqual(0.1)
  })
})
