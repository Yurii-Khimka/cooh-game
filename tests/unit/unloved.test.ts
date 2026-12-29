import { describe, expect, it } from 'vitest'
import type { AcidName } from '../../src/rules/acids'
import { createAtom, type AtomKind } from '../../src/rules/atoms'
import { CELL, ORGANISM } from '../../src/rules/balance'
import { forecastFood, rejectedBy, type Food } from '../../src/rules/cell'
import { noEvolution, oddsOf, taste } from '../../src/rules/evolution'
import { createOrganelle } from '../../src/rules/organelles'
import { LOVED_ATOM, thrownOut, UNLOVED_ATOM } from '../../src/rules/organism'
import { become, fit, incomeFor, type News } from '../../src/rules/player'
import { createRandom, type Random } from '../../src/rules/random'
import { createWaterMolecule } from '../../src/rules/waterMolecules'
import { createWorld, stepWorld } from '../../src/rules/world'

const organelleOf = (name: AcidName) =>
  createOrganelle(
    Array.from({ length: 10 }, () => name),
    createRandom(1),
  )
/** Alanine makes a vacuole: it loves hydrogen and does not use nitrogen. */
const vacuole = organelleOf('alanine')
const LUCKY: Random = () => 0

function play(isOrganism: boolean) {
  const world = createWorld({ width: 1280, height: 800 }, createRandom(3))
  const { player } = world
  become(player, 'NH₂CH₂COOH')
  player.organelles = [vacuole, vacuole, vacuole]
  player.cell = { look: 0, layout: 'brick', copy: 0, others: [] }
  if (isOrganism) {
    player.organism = { family: 'bean', seed: 1, version: 1, name: 'Test', evolution: noEvolution() }
  }
  fit(player)
  Object.assign(player, { x: 600, y: 400, vx: 0, vy: 0, hasTried: true, energy: 20_000 })
  world.atoms = { list: [], nextArrival: Number.POSITIVE_INFINITY }
  const eat = (food: Food, led = true): News[] => {
    Object.assign(food, { x: player.x + player.radius, y: player.y, rest: 0 })
    Object.assign(world, { molecules: [], acids: [], visitors: [], strangers: [] })
    if ('kind' in food) world.atoms.list = [food]
    else world.molecules = [food as ReturnType<typeof createWaterMolecule>]
    world.news = []
    const seconds = CELL.clings.to + CELL.swallowSeconds + 0.5
    for (let i = 0; i < seconds * 60; i++) stepWorld(world, led ? { x: player.x, y: player.y } : null, LUCKY)
    return world.news
  }
  const atom = (kind: AtomKind) => createAtom(kind, 0, 0)
  return { world, player, eat, atom }
}

describe('loved and unloved atoms', () => {
  it('are each loved by one colour and not used by another', () => {
    const all = ['C', 'H', 'N', 'O']
    expect(Object.values(LOVED_ATOM).sort()).toEqual(all)
    expect(Object.values(UNLOVED_ATOM).sort()).toEqual(all)
  })

  it('are not thrown out when another organelle loves them', () => {
    expect(thrownOut([vacuole])).toBe('N')
    expect(thrownOut([vacuole, vacuole, organelleOf('serine')])).toBeNull()
  })

  it('a cell takes the others and throws them out of a molecule', () => {
    const { world, player, eat, atom } = play(false)
    const molecule = createWaterMolecule('NH₂OH', 10, 0, 0)
    expect(rejectedBy(player, molecule)).toEqual(['N'])
    expect(forecastFood(player, molecule)?.material).toBe(4)
    expect(forecastFood(player, atom('N'))).toBeNull()

    expect(eat(molecule)).toContainEqual(expect.objectContaining({ type: 'ate', material: 4 }))
    expect(player.cell?.copy).toBe(4)
    expect(world.molecules).not.toContain(molecule)
    expect(world.atoms.list.map(({ kind }) => kind)).toEqual(['N'])
    expect(player.clinging).toHaveLength(0)
  })

  it('an organism throws them out of a molecule too, and gets energy from the rest', () => {
    const { world, player, eat } = play(true)
    const molecule = createWaterMolecule('NH₂OH', 10, 0, 0)
    molecule.luck = 1
    expect(rejectedBy(player, molecule)).toEqual(['N'])

    expect(eat(molecule)).toContainEqual(expect.objectContaining({ type: 'fed', row: 0 }))
    expect(world.atoms.list.map(({ kind }) => kind)).toEqual(['N'])
    expect(player.clinging).toHaveLength(0)
    expect(player.unlovedRow).toBe(0)
    const { tastes } = player.organism?.evolution ?? noEvolution()
    expect(tastes.keep).toBe(0)
    expect(tastes.collect).toBeGreaterThan(0)
  })

  it('give an organism the least energy, but always something', () => {
    const { player, atom } = play(true)
    const energy = (kind: AtomKind) => forecastFood(player, atom(kind))?.energy ?? 0
    expect(energy('H')).toBe(Math.round(incomeFor(player) * 40))
    expect(energy('O')).toBe(Math.round(incomeFor(player) * 20))
    expect(energy('N')).toBe(Math.round(incomeFor(player) * 10))
  })

  it('ten in a row make an organism unwell, and something loved begins the row again', () => {
    const { player, eat, atom } = play(true)
    const isUnwell = (news: News[]) => news.some(({ type }) => type === 'unwell')
    const { after } = ORGANISM.unwell
    for (let i = 1; i < after; i++) expect(isUnwell(eat(atom('N')))).toBe(false)
    expect(player.unlovedRow).toBe(after - 1)
    eat(atom('O'))
    expect(player.unlovedRow).toBe(after - 1)
    eat(atom('H'))
    expect(player.unlovedRow).toBe(0)

    for (let i = 1; i < after; i++) eat(atom('N'))
    const lost = eat(atom('N')).find((news) => news.type === 'unwell')
    expect(lost?.type === 'unwell' && lost.energy).toBeGreaterThan(0)
    expect(player.unlovedRow).toBe(0)
  })

  it('an organism without the player leaves them alone', () => {
    const { player, eat, atom } = play(true)
    eat(atom('N'), false)
    expect(player.unlovedRow).toBe(0)
  })
})

describe('the food', () => {
  it('turns the next mutation slowly: a long time of one atom brings its way near 70%', () => {
    const after = (count: number): number => {
      const evolution = noEvolution()
      for (let i = 0; i < count; i++) taste(evolution, ['O'], 1)
      return oddsOf(evolution).recover
    }
    expect(after(4)).toBeLessThan(0.3)
    expect(after(20)).toBeLessThan(0.4)
    expect(after(80)).toBeGreaterThan(0.5)
    expect(after(80)).toBeLessThan(0.6)
    expect(after(300)).toBeGreaterThan(0.65)
  })
})
