import { describe, expect, it } from 'vitest'
import type { AcidName } from '../../src/rules/acids'
import { ORGANELLE } from '../../src/rules/balance'
import {
  clusterShape,
  createOrganelle,
  ORGANELLE_LOOKS,
  ORGANELLE_RADIUS,
  type OrganelleKind,
} from '../../src/rules/organelles'
import {
  acidPrice,
  become,
  extendChain,
  fit,
  incomeFor,
  playerStage,
  sparkFor,
  storeFor,
} from '../../src/rules/player'
import { createRandom } from '../../src/rules/random'
import { readSave, restore, saveOf } from '../../src/rules/save'
import { createAcid, forecastAcid } from '../../src/rules/waterAcids'
import { createWorld, stepWorld } from '../../src/rules/world'

const repeat = (name: AcidName, times: number): AcidName[] => Array.from({ length: times }, () => name)

function play(seed = 1) {
  const random = createRandom(seed)
  const world = createWorld({ width: 1280, height: 800 }, random)
  become(world.player, 'NH₂CH₂COOH')
  world.player.hasTried = true
  world.atoms = { list: [], nextArrival: Number.POSITIVE_INFINITY }
  const run = (seconds: number) => {
    for (let i = 0; i < seconds * 60; i++) stepWorld(world, null, random)
  }
  return { world, player: world.player, random, run }
}

function withOrganelles(...kinds: OrganelleKind[]) {
  const game = play()
  game.player.organelles = kinds.map((kind) => ({ kind, look: 0, chain: repeat('glycine', 10) }))
  game.player.chain = []
  fit(game.player)
  return game
}

describe('what an organelle becomes', () => {
  const random = createRandom(3)

  it.each([
    ['glycine', 'mitochondrion'],
    ['alanine', 'vacuole'],
    ['serine', 'ribosome'],
    ['valine', 'chloroplast'],
  ] as const)('most %s gives a %s', (name, kind) => {
    const chain = [
      ...repeat(name, 4),
      ...repeat(name === 'valine' ? 'serine' : 'valine', 3),
      ...repeat('glycine', 3),
    ]
    expect(createOrganelle(chain, random).kind).toBe(kind)
  })

  it('lets luck decide between equal numbers, and gives all ten looks', () => {
    const chain = [...repeat('glycine', 5), ...repeat('serine', 5)]
    const all = Array.from({ length: 400 }, () => createOrganelle(chain, random))
    expect(new Set(all.map(({ kind }) => kind))).toEqual(new Set(['mitochondrion', 'ribosome']))
    expect(new Set(all.map(({ look }) => look)).size).toBe(ORGANELLE_LOOKS)
  })
})

describe('the folding', () => {
  it('turns ten amino acids into one organelle and starts a new chain', () => {
    const { world, player, run } = play()
    for (let i = 0; i < 9; i++) extendChain(player, 'serine')
    run(ORGANELLE.foldSeconds - 0.5)
    expect(player.folding?.organelle.kind).toBe('ribosome')
    expect(player.chain).toHaveLength(10)
    run(1)
    expect(player.organelles.map(({ kind }) => kind)).toEqual(['ribosome'])
    expect([player.chain, player.folding, player.radius]).toEqual([[], null, ORGANELLE_RADIUS])
    expect(playerStage(player)).toBe('organelle')
    expect(world.news).toContainEqual(expect.objectContaining({ type: 'organelleBorn', count: 1 }))
  })

  it('needs ten joins for the next one, the first for the base price', () => {
    const { world, player, random } = withOrganelles('vacuole')
    expect(acidPrice(player)).toBe(1800)
    Object.assign(player, { x: 640, y: 400, energy: 2500 })
    world.acids = [createAcid('valine', 640 + player.radius + 40, 400)]
    stepWorld(world, { x: 700, y: 400 }, random)
    expect(player.bonding?.spent).toBe(1800)
    extendChain(player, 'valine')
    expect(player.chain).toEqual(['valine'])
  })

  it('stops after three', () => {
    const { player, run } = withOrganelles('vacuole', 'vacuole', 'ribosome')
    player.energy = 9999
    expect(forecastAcid(player)).toBeNull()
    run(10)
    expect(player.organelles).toHaveLength(3)
  })
})

describe('what an organelle gives', () => {
  it('adds energy per second', () => {
    // 0.55 from the amino acid's oxygens and the base.
    expect(incomeFor(withOrganelles('vacuole').player)).toBeCloseTo(1.05)
    expect(incomeFor(withOrganelles('mitochondrion', 'mitochondrion').player)).toBeCloseTo(1.95)
  })

  it('gives each kind its own help', () => {
    expect(storeFor(withOrganelles('ribosome').player)).toBe(2520)
    expect(storeFor(withOrganelles('vacuole', 'vacuole').player)).toBe(3024)
    expect(sparkFor(withOrganelles('vacuole').player)).toBe(40)
    expect(sparkFor(withOrganelles('chloroplast').player)).toBe(48)
    const chance = (kind: OrganelleKind): number => {
      const { player } = withOrganelles(kind)
      player.energy = 1800
      return forecastAcid(player)?.chance ?? 0
    }
    expect(chance('ribosome') - chance('vacuole')).toBeCloseTo(0.04)
  })
})

describe('the place of the organelles', () => {
  it('keeps them apart', () => {
    for (const count of [2, 3]) {
      const { places } = clusterShape(count)
      const [a, b] = places
      if (!a || !b) throw new Error('No places')
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(ORGANELLE_RADIUS * 2)
    }
  })
})

describe('a save with organelles', () => {
  it('brings back the organelles and the new chain', () => {
    const { world, player } = withOrganelles('chloroplast', 'vacuole')
    for (const name of ['valine', 'serine'] as const) extendChain(player, name)
    const save = readSave(JSON.parse(JSON.stringify(saveOf(world, 9))))
    if (!save) throw new Error('The save cannot be read')
    const next = play(2)
    restore(next.world, save, createRandom(3))
    expect(next.player.chain).toEqual(['valine', 'serine'])
    expect(next.player.organelles).toEqual(player.organelles)
    expect(next.player.radius).toBe(player.radius)
    expect(readSave({ ...save, organelles: undefined })?.organelles).toEqual([])
    const bad = [{ kind: 'nose', look: 1, chain: ['valine'] }, 5, { ...player.organelles[0], look: 10 }]
    expect(readSave({ ...save, organelles: bad })?.organelles).toEqual([])
  })

  it('folds again if the game was closed during the folding', () => {
    const { world, player, run } = play()
    for (let i = 0; i < 9; i++) extendChain(player, 'alanine')
    run(2)
    const save = readSave(JSON.parse(JSON.stringify(saveOf(world, 9))))
    if (!save) throw new Error('The save cannot be read')
    const next = play(2)
    restore(next.world, save, createRandom(3))
    next.run(6)
    expect(next.player.organelles.map(({ kind }) => kind)).toEqual(['vacuole'])
  })
})
