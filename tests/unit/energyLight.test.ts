import { describe, expect, it } from 'vitest'
import { theme } from '../../src/view/theme'
import { placeEnergyLight } from '../../src/view/water/energyLight'

describe('the light of the energy source', () => {
  it.each([
    [1920, 1080],
    [1280, 800],
    [603, 598],
    [400, 900],
  ])('fades out before its edge at %ix%i', (width, height) => {
    const { x, radius } = placeEnergyLight({ width, height })
    expect(x + radius).toBeLessThanOrEqual(width * theme.energySource.maxWidth + 1e-9)
  })

  it('stands on the left edge in a wide window, as in the prototype', () => {
    expect(placeEnergyLight({ width: 1280, height: 800 })).toEqual({ x: 0, y: 400, radius: 400 })
  })
})
