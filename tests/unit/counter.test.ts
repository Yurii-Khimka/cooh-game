import { describe, expect, it } from 'vitest'
import { visitOf } from '../../src/app/counter'

describe('the counter of visits', () => {
  it('knows a new player, a second look and another day', () => {
    const noon = new Date(2026, 11, 27, 12).getTime()
    expect(visitOf(undefined, noon)).toBe('new')
    expect(visitOf(noon - 3600_000, noon)).toBe('again')
    expect(visitOf(noon - 20 * 3600_000, noon)).toBe('back')
  })
})
