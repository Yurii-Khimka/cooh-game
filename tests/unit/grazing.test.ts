import { describe, expect, it } from 'vitest'
import { ACIDS, shapeOfAcid, type AcidName } from '../../src/rules/acids'
import { createAtom, type AtomKind } from '../../src/rules/atoms'
import { CELL, CHAIN, ORGANELLE } from '../../src/rules/balance'
import { forecastFood } from '../../src/rules/cell'
import { forecastGrazing } from '../../src/rules/grazing'
import type { OrganelleKind } from '../../src/rules/organelles'
import { TIE } from '../../src/rules/joining'
import { become, fit } from '../../src/rules/player'
import { createRandom } from '../../src/rules/random'
import { createVisitor } from '../../src/rules/visitors'
import { createAcid } from '../../src/rules/waterAcids'
import { createWaterMolecule } from '../../src/rules/waterMolecules'
import { createWorld, stepWorld } from '../../src/rules/world'

const LUCKY = () => 0.001
const UNLUCKY = () => 0.999
/** Everything circles around the organelle first. */
const { from: SHORTEST, to: LONGEST } = TIE.attempt.lasts

function play(...kinds: OrganelleKind[]) {
  const world = createWorld({ width: 1280, height: 800 }, createRandom(1))
  const { player } = world
  become(player, 'NH₂CH₂COOH')
  player.hasTried = true
  const chain = Array.from({ length: CHAIN.length }, (): AcidName => 'glycine')
  player.organelles = kinds.map((kind) => ({ kind, look: 0, chain }))
  Object.assign(player, { x: 640, y: 400, vx: 0, vy: 0, energy: 1000 })
  fit(player)
  world.atoms = { list: [], nextArrival: Number.POSITIVE_INFINITY }
  const run = (seconds: number, random: () => number) => {
    for (let i = 0; i < seconds * 60; i++) stepWorld(world, null, random)
  }
  const put = (kind: AtomKind) => {
    const atom = createAtom(kind, player.x + player.radius, player.y)
    world.atoms.list.push(atom)
    return atom
  }
  return { world, player, run, put }
}

describe('what an organelle eats', () => {
  it('takes in the atom it loves and gets energy', () => {
    const { world, run, put } = play('mitochondrion')
    const atom = put('O')
    run(SHORTEST + CELL.swallowSeconds + 0.2, LUCKY)
    expect(world.atoms.list).not.toContain(atom)
    const fed = world.news.find((news) => news.type === 'fed')
    expect(fed?.type === 'fed' && fed.energy).toBeGreaterThan(0)
  })

  it('does not always eat a loved atom: then it flies away', () => {
    const { world, player, run, put } = play('mitochondrion')
    const atom = put('O')
    expect(forecastGrazing(player, atom)?.chance).toBe(ORGANELLE.atomChance)
    run(LONGEST - 0.2, UNLUCKY)
    expect(player.clinging).toHaveLength(1)
    run(0.3, UNLUCKY)
    expect(world.atoms.list).toContain(atom)
    expect([atom.tied, atom.rest > 0, player.clinging.length]).toEqual([false, true, 0])
  })

  it('lets other atoms swim by', () => {
    const { world, run, put } = play('mitochondrion')
    const atom = put('C')
    run(3, LUCKY)
    expect(world.atoms.list).toContain(atom)
    expect(world.news.some(({ type }) => type === 'fed')).toBe(false)
  })

  it('has a loved atom for each organelle', () => {
    const { player, put } = play('mitochondrion', 'ribosome')
    expect((['H', 'O', 'C', 'N'] as const).filter((kind) => forecastGrazing(player, put(kind)))).toEqual([
      'O',
      'N',
    ])
  })

  it('sometimes takes a molecule apart: its atoms go in, the rest scatter', () => {
    const { world, player, run } = play('mitochondrion')
    world.molecules = [createWaterMolecule('CO₂', 10, player.x + player.radius, player.y)]
    const { angle } = (run(0.05, LUCKY), player.clinging[0] ?? { angle: 0 })
    run(SHORTEST - 0.2, LUCKY)
    expect(player.clinging[0]?.angle).toBeGreaterThan(angle + 1)
    run(0.2, LUCKY)
    const broken = world.news.find((news) => news.type === 'broken')
    expect(broken?.type === 'broken' && broken.taken).toEqual(['O', 'O'])
    expect(player.clinging).toHaveLength(2)
    run(CELL.swallowSeconds + 0.2, UNLUCKY)
    expect(world.atoms.list.map(({ kind }) => kind)).toEqual(['C'])
    expect(world.news.filter(({ type }) => type === 'fed')).toHaveLength(0)
  })

  it('mostly lets a molecule go', () => {
    const { world, player, run } = play('mitochondrion')
    const one = createWaterMolecule('CO₂', 10, player.x + player.radius, player.y)
    world.molecules = [one]
    run(LONGEST + 0.1, UNLUCKY)
    expect(player.clinging).toHaveLength(0)
    expect(world.molecules).toContain(one)
    expect(world.news.some(({ type }) => type === 'broken')).toBe(false)
  })

  it('takes an amino acid apart only when it cannot join, and another one comes', () => {
    const { world, player, run } = play('vacuole')
    const acid = createAcid('alanine', player.x + player.radius, player.y)
    world.acids = [acid]
    player.energy = 0
    run(SHORTEST + 0.1, LUCKY)
    // Everything but nitrogen, which a vacuole does not use.
    const used = shapeOfAcid('alanine').atoms.filter(({ kind }) => kind !== 'N').length
    const broken = world.news.find((news) => news.type === 'broken')
    expect(broken?.type === 'broken' && broken.taken).toHaveLength(used)
    expect(world.acids).toHaveLength(1)
    expect(world.acids).not.toContain(acid)
  })

  it('takes in a whole protein, very rarely', () => {
    const { world, player, run } = play('mitochondrion')
    const protein = createVisitor(
      { type: 'protein', chain: ['glycine', 'serine'] },
      player.x + player.radius,
      player.y,
    )
    world.visitors = [protein]
    player.energy = 0
    expect(forecastGrazing(player, protein)?.chance).toBe(CELL.tries.protein.chance)
    run(SHORTEST + CELL.swallowSeconds + 0.2, LUCKY)
    expect(world.visitors).not.toContain(protein)
    expect(world.news).toContainEqual(expect.objectContaining({ type: 'fed', isBig: true }))
  })

  it('gives something from every amino acid to every kind', () => {
    for (const kind of ['mitochondrion', 'vacuole', 'ribosome', 'chloroplast'] as const) {
      const { player } = play(kind)
      expect(ACIDS.every((name) => forecastGrazing(player, createAcid(name, 0, 0)))).toBe(true)
    }
  })
})

describe('what a cell loves', () => {
  it('lets in the atoms of its organelles more often', () => {
    const { player, put } = play('mitochondrion', 'vacuole', 'ribosome')
    player.cell = { look: 0, layout: 'brick', copy: 0, others: [] }
    const chance = (kind: AtomKind) => forecastFood(player, put(kind))?.chance
    expect(chance('O')).toBeCloseTo(CELL.tries.atom.chance * (1 + CELL.own))
    expect(chance('H')).toBeCloseTo(CELL.tries.atom.chance * (1 + CELL.own))
    // Its main colour does not use carbon.
    expect(chance('C')).toBeUndefined()
    expect(forecastGrazing(player, put('O'))).toBeNull()
  })
})
