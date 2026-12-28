import { describe, expect, it } from 'vitest'
import type { AcidName } from '../../src/rules/acids'
import { liveAway } from '../../src/rules/away'
import { CELL, LUCK, STRANGER } from '../../src/rules/balance'
import { createAtom } from '../../src/rules/atoms'
import { bodyOf } from '../../src/rules/cellShape'
import { COPY_NEEDS, forecastFood, strengthOf, type Food } from '../../src/rules/cell'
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
  if (isCell) player.cell = { look: 0, layout: 'brick', copy: 0, others: [] }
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
  /** An amino acid touches the membrane. */
  function touch(seed: number, copy = 0) {
    const all = setUp(true, seed)
    if (all.player.cell) all.player.cell.copy = copy
    const acid = createAcid('alanine', 640 + all.player.radius + 40, 400)
    all.world.acids = [acid]
    return { ...all, acid }
  }

  it('lets in only a part of what touches it, and the rest swims away', () => {
    let taken = 0
    for (let seed = 0; seed < 300; seed++) {
      const { world, player, random, acid } = touch(seed)
      const news = play(world, 4, { x: 640, y: 400 }, random)
      if (news.some(({ type }) => type === 'ate')) {
        taken += 1
        expect(player.cell?.copy).toBe(10)
        expect(world.acids).not.toContain(acid)
      } else {
        expect(news.some(({ type }) => type === 'refused')).toBe(true)
        expect(Math.hypot(acid.x - player.x, acid.y - player.y)).toBeGreaterThan(player.radius)
        expect(player.cell?.copy).toBe(0)
      }
      expect(player.energy).toBeLessThan(10000 - CELL.tries.acid.price * LUCK.from + 50)
    }
    expect(taken / 300).toBeGreaterThan(0.04)
    expect(taken / 300).toBeLessThan(0.18)
  })

  it('holds a thing at the membrane before the answer', () => {
    const { world, player, random, acid } = touch(1)
    play(world, 0.8, { x: 640, y: 400 }, random)
    expect(player.clinging.map(({ food }) => food)).toEqual([acid])
    expect(Math.hypot(acid.x - player.x, acid.y - player.y)).toBeGreaterThan(
      player.radius * 0.9 + acid.radius,
    )
  })

  it('lets in the bigger things more rarely, and what it knows more often', () => {
    const { player } = setUp(true)
    const chance = (food: Food) => forecastFood(player, food)?.chance ?? 0
    const organelle = (name: AcidName) =>
      createVisitor({ type: 'organelle', organelle: organelleOf(name) }, 0, 0)
    const protein = createVisitor({ type: 'protein', chain: ['alanine', 'alanine'] }, 0, 0)
    const all = [
      createAtom('H', 0, 0),
      createWaterMolecule('H₂O', 100, 0, 0),
      createAcid('alanine', 0, 0),
      protein,
      organelle('alanine'),
    ].map(chance)
    // The organelles of this cell are made of glycine, serine and valine: they love O, N and C.
    // One of three atoms of water is loved.
    expect(all.map((one) => Number(one.toFixed(4)))).toEqual([0.2, 0.175, 0.1, 0.05, 0.03])
    expect(chance(createAtom('O', 0, 0))).toBeCloseTo(0.3)
    expect(chance(createAcid('serine', 0, 0))).toBeCloseTo(0.15)
    expect(chance(createVisitor({ type: 'protein', chain: ['alanine', 'serine'] }, 0, 0))).toBeCloseTo(0.0625)
    expect(chance(organelle('serine'))).toBeCloseTo(0.045)
  })

  it('can try hundreds of atoms with a full store', () => {
    expect(CELL.store / CELL.tries.atom.price).toBeGreaterThan(200)
    const { player } = setUp(true)
    player.energy = 100
    expect(forecastFood(player, createAcid('glycine', 0, 0))?.isEnough).toBe(false)
  })

  it('stops when everything for a copy is there', () => {
    const { world, player, random } = touch(1, COPY_NEEDS - 3)
    play(world, 0.8, { x: 640, y: 400 }, random)
    for (const cling of player.clinging) cling.chance = 1
    const news = play(world, 4, { x: 640, y: 400 }, random)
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
    if (world.player.cell)
      world.player.cell = {
        look: 7,
        layout: 'thread',
        copy: 123,
        others: [{ look: 3, organelles: three(), isGuest: true }],
      }
    world.strangers = [createStranger(4, three(), createRandom(1))]
    const save = readSave(JSON.parse(JSON.stringify(saveOf(world, 9))))
    if (!save) throw new Error('The save cannot be read')
    const next = createWorld(water, createRandom(2))
    restore(next, save, createRandom(3))
    expect(saveOf(next, 9)).toEqual(save)
    expect(next.player.cell).toMatchObject({
      look: 7,
      layout: 'thread',
      copy: 123,
      others: [{ look: 3, isGuest: true }],
    })
    expect(next.player.radius).toBe(bodyOf(7, 'thread', 2).reach)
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
      const news = play(world, 14, null, random)
      const released = news.find((item) => item.type === 'released')
      if (!news.some(({ type }) => type === 'caught')) continue
      caught += 1
      expect(released).toBeDefined()
      expect(player.caught).toBeNull()
      expect(player.organelles).toHaveLength(3)
      expect(player.cell?.copy).toBeGreaterThanOrEqual(50 - STRANGER.takes.material)
      expect(player.energy).toBeGreaterThan(7000)
    }
    expect(caught / 60).toBeGreaterThan(0.15)
    expect(caught / 60).toBeLessThan(0.5)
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
