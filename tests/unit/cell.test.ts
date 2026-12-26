import { describe, expect, it } from 'vitest'
import type { AcidName } from '../../src/rules/acids'
import { liveAway } from '../../src/rules/away'
import { CELL, STRANGER } from '../../src/rules/balance'
import { COPY_NEEDS, forecastFood, strengthOf } from '../../src/rules/cell'
import { createOrganelle } from '../../src/rules/organelles'
import { become, fit, playerStage, type News } from '../../src/rules/player'
import { createRandom } from '../../src/rules/random'
import { readSave, restore, saveOf } from '../../src/rules/save'
import { createStranger, lossOf } from '../../src/rules/strangers'
import { STEP } from '../../src/rules/time'
import { createVisitor } from '../../src/rules/visitors'
import { createAcid } from '../../src/rules/waterAcids'
import { createWaterMolecule } from '../../src/rules/waterMolecules'
import { createWorld, stepWorld, type World } from '../../src/rules/world'

const water = { width: 1280, height: 800 }
const organelleOf = (acid: AcidName) => createOrganelle(new Array<AcidName>(10).fill(acid), createRandom(1))
const three = () => [organelleOf('glycine'), organelleOf('serine'), organelleOf('valine')]

/** A player with three organelles in quiet water. */
function setUp(isCell: boolean, seed = 1) {
  const random = createRandom(seed)
  const world = createWorld(water, random)
  const { player } = world
  become(player, 'NH₂CH₂COOH')
  Object.assign(player, { x: 640, y: 400, vx: 0, vy: 0, hasTried: true, energy: 10000, chain: [] })
  player.organelles = three()
  if (isCell) player.cell = { look: 0, copy: 0 }
  fit(player)
  world.atoms = { list: [], nextArrival: Number.POSITIVE_INFINITY }
  world.sparks.nextBig = Number.POSITIVE_INFINITY
  return { world, player, random }
}

function play(world: World, seconds: number, lead: { x: number; y: number } | null, random: () => number) {
  const news: News[] = []
  for (let i = 0; i < seconds / STEP; i++) {
    stepWorld(world, lead, random)
    news.push(...world.news.splice(0))
  }
  return news
}

describe('the birth of a cell', () => {
  it('comes by itself from three organelles, and an unfinished chain becomes material', () => {
    const { world, player, random } = setUp(false)
    player.chain = ['glycine', 'alanine']
    const news = play(world, CELL.birthSeconds + 0.1, null, random)
    expect(news.filter(({ type }) => type === 'cellBorn')).toHaveLength(1)
    expect(playerStage(player)).toBe('cell')
    expect(player.cell?.copy).toBe(20)
    expect(player.chain).toEqual([])
    expect(player.organelles).toHaveLength(3)
  })

  it('makes a stronger cell from different organelles', () => {
    expect(strengthOf(three())).toBe(30)
    expect(strengthOf([organelleOf('serine'), organelleOf('serine'), organelleOf('serine')])).toBe(10)
  })
})

describe('a cell', () => {
  it('takes in what the cursor points at', () => {
    const { world, player, random } = setUp(true)
    world.acids = [createAcid('alanine', 640 + player.radius + 40, 400)]
    const before = player.energy
    const news = play(world, 3, { x: 640 + player.radius + 40, y: 400 }, random)
    expect(news).toContainEqual(expect.objectContaining({ type: 'ate', material: 10 }))
    expect(world.acids).toHaveLength(0)
    expect(player.cell?.copy).toBe(10)
    expect(before - player.energy).toBeGreaterThan(5000)
  })

  it('does not take in what is only on the way', () => {
    const { world, player, random } = setUp(true)
    world.molecules = [createWaterMolecule('H₂O', 100, 640 + player.radius + 10, 400)]
    play(world, 2, { x: 1100, y: 700 }, random)
    expect(world.molecules).toHaveLength(1)
    expect(player.cell?.copy).toBe(0)
  })

  it('needs energy, and big food is cheaper for its size', () => {
    const { player } = setUp(true)
    const protein = createVisitor({ type: 'protein', chain: ['glycine', 'serine'] }, 0, 0)
    const acid = createAcid('glycine', 0, 0)
    expect(forecastFood(player, protein)?.material).toBe(20)
    expect(forecastFood(player, protein)?.price).toBeLessThan(2 * (forecastFood(player, acid)?.price ?? 0))
    player.energy = 100
    expect(forecastFood(player, acid)?.isEnough).toBe(false)
  })

  it('stops when everything for a copy is there', () => {
    const { world, player, random } = setUp(true)
    if (player.cell) player.cell.copy = COPY_NEEDS - 3
    world.acids = [createAcid('alanine', 640 + player.radius + 40, 400)]
    const news = play(world, 3, { x: 640 + player.radius + 40, y: 400 }, random)
    expect(player.cell?.copy).toBe(COPY_NEEDS)
    expect(news.filter(({ type }) => type === 'copyReady')).toHaveLength(1)
    expect(forecastFood(player, createAcid('serine', 0, 0))).toBeNull()
  })

  it('grows without the player and while the game is closed, but not without end', () => {
    const { player } = setUp(true)
    const week = liveAway(player, 7 * 24 * 3600_000, createRandom(1))
    expect(week.material).toBeGreaterThan(20)
    expect(week.material).toBeLessThanOrEqual(CELL.awayMost * CELL.atomsPerAcid)
    expect(player.cell?.copy).toBe(week.material)
  })

  it('stays in the save', () => {
    const { world } = setUp(true)
    if (world.player.cell) world.player.cell = { look: 7, copy: 123 }
    world.strangers = [createStranger(4, three(), createRandom(1))]
    const save = readSave(JSON.parse(JSON.stringify(saveOf(world, 9))))
    if (!save) throw new Error('The save cannot be read')
    const next = createWorld(water, createRandom(2))
    restore(next, save, createRandom(3))
    expect(saveOf(next, 9)).toEqual(save)
    expect(next.player.cell).toEqual({ look: 7, copy: 123 })
    expect(next.player.radius).toBe(CELL.radius)
    const broken = readSave({ ...save, cell: { look: 99, copy: 1 }, strangers: [null, { look: 1 }] })
    expect(broken).toMatchObject({ cell: null, strangers: [] })
  })
})

describe('another cell', () => {
  /** It touches the player. */
  function meet(seed: number, isCell = true) {
    const all = setUp(isCell, seed)
    const one = createStranger(2, three(), all.random)
    Object.assign(one, { away: 0, x: 640 + one.radius + 60, y: 400, fromX: 0, fromY: 0 })
    all.world.strangers = [one]
    return all
  }

  it('sometimes takes the player in for a few seconds, and always lets go', () => {
    let caught = 0
    for (let seed = 0; seed < 60; seed++) {
      const { world, player, random } = meet(seed)
      if (player.cell) player.cell.copy = 50
      const news = play(world, 10, null, random)
      const released = news.find((item) => item.type === 'released')
      if (!news.some(({ type }) => type === 'caught')) continue
      caught += 1
      expect(released).toBeDefined()
      expect(player.caught).toBeNull()
      expect(player.organelles).toHaveLength(3)
      expect(player.cell?.copy).toBeGreaterThanOrEqual(50 - STRANGER.takes.material)
      expect(player.energy).toBeGreaterThan(7000)
    }
    expect(caught / 60).toBeGreaterThan(0.3)
    expect(caught / 60).toBeLessThan(0.7)
  })

  it('takes less from a player with more defence, and never much', () => {
    const { player } = setUp(true)
    player.energy = 1e6
    const loss = lossOf(player)
    expect(loss).toBeLessThan(1500)
    player.defence = 40
    expect(lossOf(player)).toBeCloseTo(loss / 2)
    player.energy = 0
    expect(lossOf(player)).toBe(0)
  })

  it('is slower than a player who swims away', () => {
    for (let seed = 0; seed < 20; seed++) {
      const { world, random } = meet(seed)
      const [one] = world.strangers
      if (one) one.x = 640 + one.radius + 200
      expect(play(world, 6, { x: 100, y: 400 }, random).some(({ type }) => type === 'caught')).toBe(false)
    }
  })
})
