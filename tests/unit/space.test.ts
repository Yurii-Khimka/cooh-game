import { describe, expect, it } from 'vitest'
import { SPACE } from '../../src/rules/balance'
import { forecastVisitor, createVisitor, type Brings } from '../../src/rules/visitors'
import { createOrganelle } from '../../src/rules/organelles'
import { become, type News } from '../../src/rules/player'
import { createRandom } from '../../src/rules/random'
import { readSave, restore, saveOf } from '../../src/rules/save'
import { levelOf } from '../../src/rules/space'
import { STEP } from '../../src/rules/time'
import { createAcid } from '../../src/rules/waterAcids'
import { createWaterMolecule } from '../../src/rules/waterMolecules'
import { createWorld, stepWorld, type World } from '../../src/rules/world'

const water = { width: 1280, height: 800 }
type Acids = 'glycine' | 'alanine' | 'serine' | 'valine'
const organelleOf = (acid: Acids) => createOrganelle(new Array<Acids>(10).fill(acid), createRandom(1))

/** A world where the player stays the same, so only the space grows. */
function watch(seed: number, hours: number, prepare: (world: World) => void, look: (world: World) => void) {
  const random = createRandom(seed)
  const world = createWorld(water, random)
  prepare(world)
  for (let i = 0; i < (hours * 3600) / STEP; i++) {
    world.player.energy = 0
    stepWorld(world, null, random)
    look(world)
    world.news.length = 0
  }
  return world
}

describe('the space', () => {
  it('makes amino acids only from molecules, atom by atom', () => {
    let wasBig = 0
    let born = 0
    const first = { molecule: 0, acid: 0 }
    watch(
      3,
      3,
      ({ player }) => become(player, 'CH₃OH'),
      ({ acids, molecules, news, time }) => {
        if (molecules.length > 0) first.molecule ||= time
        if (acids.length > 0) first.acid ||= time
        for (const item of news) {
          if (item.type === 'grewNearby' && 'molecule' in item.one) wasBig = item.one.molecule.atoms.length
        }
        born = Math.max(born, acids.length)
      },
    )
    expect(born).toBeGreaterThan(0)
    expect(wasBig).toBeGreaterThan(1)
    // A glycine has ten atoms: it needs a long time, as the player does.
    expect(first.molecule).toBeLessThan(900)
    expect(first.acid - first.molecule).toBeGreaterThan(1200)
  }, 20000)

  it('is at most one level ahead of the player', () => {
    const news: News[] = []
    const world = watch(
      5,
      3,
      () => undefined,
      (now) => news.push(...now.news.filter(({ type }) => type === 'spaceGrew')),
    )
    expect(levelOf(world.player)).toBeLessThanOrEqual(1)
    expect(world.space.level).toBe(levelOf(world.player) + 1)
    expect(news).toHaveLength(world.space.level)
    expect(world.visitors).toHaveLength(0)
  }, 20000)

  it('always has different things in it', () => {
    let seconds = 0
    let rich = 0
    const most = { molecules: 0, acids: 0, visitors: 0 }
    const world = watch(
      7,
      5,
      ({ player }) => {
        become(player, 'NH₂CH₂COOH')
        player.organelles = [organelleOf('glycine')]
      },
      ({ time, atoms, molecules, acids, visitors }) => {
        most.molecules = Math.max(most.molecules, molecules.length)
        most.acids = Math.max(most.acids, acids.length)
        most.visitors = Math.max(most.visitors, visitors.length)
        if (time < 7200) return
        seconds += 1
        if (atoms.list.length > 0 && molecules.length > 0 && acids.length > 0) rich += 1
      },
    )
    expect(most.molecules).toBeLessThanOrEqual(SPACE.molecule.most)
    expect(most.acids).toBeLessThanOrEqual(SPACE.acid.most)
    expect(most.visitors).toBeLessThanOrEqual(SPACE.protein.most + SPACE.organelle.most)
    expect(rich / seconds).toBeGreaterThan(0.9)
    expect(world.visitors.length).toBeGreaterThan(0)
    // Five hours of play: a slow computer needs more time.
  }, 60000)

  it('lets two molecules join: one takes what it needs, the rest flies away', () => {
    const random = createRandom(2)
    const world = createWorld(water, random)
    world.atoms = { list: [], nextArrival: Number.POSITIVE_INFINITY }
    world.player.x = 100
    world.player.y = 100
    world.molecules = [createWaterMolecule('CH₃', 100, 800, 500), createWaterMolecule('H₂O₂', 100, 830, 500)]
    const count = () =>
      world.atoms.list.length + world.molecules.reduce((sum, { molecule }) => sum + molecule.atoms.length, 0)
    expect(count()).toBe(8)
    stepWorld(world, null, random)
    expect(world.molecules).toHaveLength(1)
    expect(world.molecules[0]?.molecule.atoms.length).toBeGreaterThan(4)
    expect(world.atoms.list.length).toBeGreaterThan(0)
    expect(count()).toBe(8)
  })

  it('stays in the save', () => {
    const world = createWorld(water, createRandom(1))
    world.space.level = 4
    world.acids = [createAcid('valine', 1, 1)]
    world.molecules = [createWaterMolecule('H₂O', 100, 1, 1)]
    world.visitors = [
      createVisitor({ type: 'protein', chain: ['glycine', 'serine'] }, 1, 1),
      createVisitor({ type: 'organelle', organelle: organelleOf('serine') }, 1, 1),
    ]
    const save = readSave(JSON.parse(JSON.stringify(saveOf(world, 9))))
    if (!save) throw new Error('The save cannot be read')
    const next = createWorld(water, createRandom(2))
    restore(next, save, createRandom(3))
    expect(saveOf(next, 9)).toEqual(save)
    expect(next.visitors.every(({ away }) => away > 0)).toBe(true)
    // A save from before the space could grow.
    const old = readSave({ ...save, molecules: undefined, visitors: undefined, spaceLevel: undefined })
    expect(old).toMatchObject({ molecules: [], visitors: [], spaceLevel: 0 })
    // Broken visitors are left out.
    expect(
      readSave({ ...save, visitors: [null, { type: 'cell' }, { type: 'protein', chain: ['x'] }] }),
    ).toMatchObject({ visitors: [] })
  })
})

/** The player touches one visitor. */
function meet(brings: Brings, seed: number, { chain = 1, kinds = [] as Acids[], energy = 100000 } = {}) {
  const random = createRandom(seed)
  const world = createWorld(water, random)
  const { player } = world
  become(player, 'NH₂CH₂COOH')
  player.organelles = kinds.map(organelleOf)
  player.chain = new Array<Acids>(chain).fill('glycine')
  Object.assign(player, { x: 640, y: 400, vx: 0, vy: 0, energy, hasTried: true })
  world.atoms = { list: [], nextArrival: Number.POSITIVE_INFINITY }
  world.visitors = [createVisitor(brings, 680, 400)]
  const news: News[] = []
  for (let i = 0; i < 5 / STEP; i++) {
    stepWorld(world, { x: 660, y: 400 }, random)
    news.push(...world.news.splice(0))
  }
  return { player, visitors: world.visitors, news }
}

const protein: Brings = { type: 'protein', chain: ['alanine', 'serine', 'valine'] }
const share = (count: number, happens: (seed: number) => boolean) =>
  Array.from({ length: count }, (_, seed) => happens(seed)).filter(Boolean).length / count

describe('a protein in the space', () => {
  it('sometimes joins with all its amino acids', () => {
    const joined = share(200, (seed) => meet(protein, seed).player.chain.length === 4)
    expect(joined).toBeGreaterThan(0.2)
    expect(joined).toBeLessThan(0.6)
  }, 20000)

  it('never makes the chain longer than ten', () => {
    for (let seed = 0; seed < 40; seed++) {
      expect(meet(protein, seed, { chain: 9 }).player.chain.length).toBeLessThanOrEqual(10)
    }
  })
})

describe('an organelle in the space', () => {
  const brings: Brings = { type: 'organelle', organelle: organelleOf('serine') }

  it('rarely joins the organelle of the player', () => {
    const joined = share(
      400,
      (seed) => meet(brings, seed, { chain: 0, kinds: ['glycine'] }).player.organelles.length === 2,
    )
    expect(joined).toBeGreaterThan(0.03)
    expect(joined).toBeLessThan(0.15)
  }, 20000)

  it('never joins one of the same kind, or a player without organelles', () => {
    const { player, news, visitors } = meet(brings, 1, { chain: 0, kinds: ['serine'] })
    expect(player.energy).toBeGreaterThanOrEqual(100000)
    expect(visitors).toHaveLength(1)
    expect(news).toContainEqual(expect.objectContaining({ type: 'visitorPassed', plan: 'sameKind' }))
    const alone = createWorld(water, createRandom(1)).player
    expect(forecastVisitor(alone, createVisitor(brings, 0, 0))).toBe('notYet')
  })
})
