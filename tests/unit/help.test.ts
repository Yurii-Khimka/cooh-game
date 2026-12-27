import { describe, expect, it } from 'vitest'
import { createAtom } from '../../src/rules/atoms'
import { liveAway } from '../../src/rules/away'
import { CELL, HELP } from '../../src/rules/balance'
import { forecastFood } from '../../src/rules/cell'
import { forecast } from '../../src/rules/joining'
import { become, helped, storeFor } from '../../src/rules/player'
import { createRandom } from '../../src/rules/random'
import { createWorld, stepWorld } from '../../src/rules/world'

function play() {
  const random = createRandom(1)
  const world = createWorld({ width: 1280, height: 800 }, random)
  world.player.hasTried = true
  return { world, player: world.player, random }
}

describe('the help of a secret code', () => {
  it('makes chances three times bigger, but never more than sure', () => {
    const { player } = play()
    expect(helped(player, 0.2)).toBe(0.2)
    player.helpLeft = 1
    expect(helped(player, 0.2)).toBeCloseTo(0.6)
    expect(helped(player, 0.8)).toBe(1)
  })

  it('works for joining and for food', () => {
    const { player } = play()
    become(player, 'OH')
    player.energy = 150
    const usual = forecast(player, 'H')?.chance ?? 0
    player.helpLeft = 1
    expect(forecast(player, 'H')?.chance).toBeCloseTo(Math.min(1, usual * HELP.times))
    player.cell = { look: 0, layout: 'brick', copy: 0, others: [] }
    expect(forecastFood(player, createAtom('H', 0, 0))?.chance).toBeCloseTo(CELL.tries.atom.chance * 3)
  })

  it('keeps the store full while the other code works', () => {
    const { world, player, random } = play()
    player.fullLeft = 1
    for (let i = 0; i < 30; i++) {
      player.energy = 0
      stepWorld(world, null, random)
      expect(player.energy).toBeGreaterThanOrEqual(storeFor(player))
    }
    for (let i = 0; i < 60; i++) stepWorld(world, null, random)
    expect(player.fullLeft).toBe(0)
    player.energy = 0
    stepWorld(world, null, random)
    expect(player.energy).toBeLessThan(storeFor(player))
  })

  it('ends after its time, and does not go on without the player', () => {
    const { world, player, random } = play()
    player.helpLeft = 2
    for (let i = 0; i < 60; i++) stepWorld(world, null, random)
    expect(player.helpLeft).toBeCloseTo(1)
    for (let i = 0; i < 70; i++) stepWorld(world, null, random)
    expect(player.helpLeft).toBe(0)
    player.helpLeft = HELP.seconds
    liveAway(player, 3_600_000, random)
    expect(player.helpLeft).toBe(0)
  })
})
