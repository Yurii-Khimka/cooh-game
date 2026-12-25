import { describe, expect, it } from 'vitest'
import { nearestGoal } from '../../src/rules/goals'
import { moleculeOf, reactionOf, SMALL_MOLECULES, stageOf } from '../../src/rules/molecules'
import { become, storeFor, type News } from '../../src/rules/player'
import { createRandom } from '../../src/rules/random'
import { readSave, restore, saveOf } from '../../src/rules/save'
import { createWaterMolecule } from '../../src/rules/waterMolecules'
import { createWorld, stepWorld, type World } from '../../src/rules/world'

const water = { width: 1280, height: 800 }

/** The player and one molecule that touches it, with nothing else in the water. */
function meet(formula: string, seed: number, its = 'H₂O', energy = 100000) {
  const random = createRandom(seed)
  const world = createWorld(water, random)
  const { player } = world
  become(player, formula)
  Object.assign(player, { x: 640, y: 400, vx: 0, vy: 0, energy: 300, hasTried: true })
  world.molecules = [createWaterMolecule(its, energy, 640 + player.radius + 10, 400)]
  world.atoms = { list: [], nextArrival: Number.POSITIVE_INFINITY }
  world.sparks.nextBig = Number.POSITIVE_INFINITY
  return { world, player, random }
}

/** Plays until the two part. */
function playMeeting(world: World, random: () => number): { news: News[]; seconds: number } {
  const news: News[] = []
  for (let i = 1; i <= 8 * 60; i++) {
    stepWorld(world, null, random)
    news.push(...world.news.splice(0))
    if (!world.player.hook) return { news, seconds: i / 60 }
  }
  throw new Error('The meeting did not end')
}

const countAtoms = ({ player, atoms, molecules }: World): number =>
  player.molecule.atoms.length +
  atoms.list.length +
  molecules.reduce((sum, { molecule }) => sum + molecule.atoms.length, 0)

describe('a meeting with a molecule', () => {
  it('lasts 3 to 7 seconds, gives energy and defence, and no atom is lost', () => {
    const ends = { gave: 0, fellApart: 0, swamOn: 0 }
    for (let seed = 0; seed < 400; seed++) {
      const { world, player, random } = meet('CH₃', seed)
      const { news, seconds } = playMeeting(world, random)
      expect(seconds).toBeGreaterThan(2.9)
      expect(seconds).toBeLessThan(7.1)
      expect(player.defence).toBe(1)
      expect(player.energy).toBeGreaterThan(300 + 3 * seconds)
      expect(player.energy).toBeLessThan(300 + 3.6 * seconds)
      expect(countAtoms(world)).toBe(4 + 3)
      for (const item of news) if (item.type === 'parted') ends[item.how] += 1
    }
    expect(ends.gave / 400).toBeGreaterThan(0.23)
    expect(ends.gave / 400).toBeLessThan(0.37)
    expect(ends.fellApart / 400).toBeGreaterThan(0.14)
    expect(ends.fellApart / 400).toBeLessThan(0.26)
  })

  it('absorbs a weaker molecule once in ten times, and the rest scatter', () => {
    let absorbed = 0
    for (let seed = 0; seed < 600; seed++) {
      const { world, player, random } = meet('CH₃', seed, 'H₂O', 200)
      stepWorld(world, null, random)
      if (player.hook) continue
      absorbed += 1
      expect(world.molecules).toHaveLength(0)
      expect(player.molecule.atoms.length).toBeGreaterThan(4)
      expect(player.energy).toBeGreaterThan(359)
      expect(countAtoms(world)).toBe(4 + 3)
    }
    expect(absorbed / 600).toBeGreaterThan(0.06)
    expect(absorbed / 600).toBeLessThan(0.14)
  })

  it('does not happen to an amino acid', () => {
    const { world, player, random } = meet('NH₂CH₂COOH', 1)
    stepWorld(world, null, random)
    expect(player.hook).toBeNull()
    expect(world.molecules[0]?.vx).toBeGreaterThan(0)
  })

  it('ends at the edge, and the player stays in the water', () => {
    const { world, player, random } = meet('CH₃', 3)
    stepWorld(world, null, random)
    const [one] = world.molecules
    if (one) one.vx = 2000
    playMeeting(world, random)
    expect(player.x).toBeLessThanOrEqual(water.width - player.radius)
    expect(player.defence).toBe(1)
  })

  it('stays in the save as defence only', () => {
    const { world, player } = meet('CH₃', 3)
    player.defence = 4
    const save = readSave(JSON.parse(JSON.stringify(saveOf(world, 9))))
    if (!save) throw new Error('The save cannot be read')
    const next = createWorld(water, createRandom(2))
    restore(next, save, createRandom(3))
    expect(next.player.defence).toBe(4)
    expect(next.player.hook).toBeNull()
  })
})

describe('molecules in the water', () => {
  it('are small, real and stable', () => {
    expect(SMALL_MOLECULES).toContain('H₂O')
    expect(SMALL_MOLECULES).toContain('CO₂')
    for (const formula of SMALL_MOLECULES) expect(moleculeOf(formula).stable).toBe(true)
  })

  it('come after three minutes, at most two', () => {
    const random = createRandom(8)
    const world = createWorld(water, random)
    let first = 0
    let most = 0
    for (let i = 0; i < 3600 * 60; i++) {
      stepWorld(world, null, random)
      world.news.length = 0
      if (first === 0 && world.molecules.length > 0) first = world.time
      most = Math.max(most, world.molecules.length)
    }
    expect(first).toBeGreaterThan(180)
    expect(most).toBeGreaterThan(0)
    expect(most).toBeLessThanOrEqual(2)
  }, 20000)
})

describe('the way to the amino acid', () => {
  // The balance once broke here: amino acids knocked out atoms faster than the player could join them.
  it('is not closed by the life in the water, even for a player who never steps aside', () => {
    const random = createRandom(4)
    const world = createWorld(water, random)
    const { player } = world
    const limit = 5 * 3600 * 60
    let i = 0
    for (; i < limit && stageOf(player.molecule) !== 'aminoAcid'; i++) {
      const canTry = !player.attempt && !player.hook && player.energy >= 0.98 * storeFor(player)
      const far = ({ x, y }: { x: number; y: number }): number => Math.hypot(x - player.x, y - player.y)
      const goal = canTry
        ? world.atoms.list
            .filter((a) => !a.pair && !a.held && !a.tied && reactionOf(player.molecule, a.kind))
            .sort((a, b) => far(a) - far(b))[0]
        : world.sparks.list.find(({ big }) => big)
      stepWorld(world, goal ?? null, random)
      world.news.length = 0
    }
    expect(stageOf(player.molecule)).toBe('aminoAcid')
    expect(nearestGoal(player.molecule.atoms).parts.every(({ have, need }) => have === need)).toBe(true)
  }, 40000)
})
