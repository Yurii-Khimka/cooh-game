import { describe, expect, it } from 'vitest'
import type { AcidName } from '../../src/rules/acids'
import { createAtom } from '../../src/rules/atoms'
import { ORGANISM } from '../../src/rules/balance'
import { forecastFood, mainKindOf, wayOfColour } from '../../src/rules/cell'
import { createTraveller } from '../../src/rules/far'
import { forecastGrazing } from '../../src/rules/grazing'
import { noEvolution } from '../../src/rules/evolution'
import { kindOfAcid, type Organelle, type OrganelleKind } from '../../src/rules/organelles'
import { LOVED_ATOM, mainKinds, thrownOut } from '../../src/rules/organism'
import { become, fit, incomeFor } from '../../src/rules/player'
import { chanceToEat, digest, forecastPrey } from '../../src/rules/prey'
import { createRandom } from '../../src/rules/random'
import { readSave, saveOf } from '../../src/rules/save'
import { createStranger } from '../../src/rules/strangers'
import { createWorld } from '../../src/rules/world'
import { theme } from '../../src/view/theme'

const chain: AcidName[] = Array.from({ length: 10 }, () => 'valine')
const of = (kind: OrganelleKind): Organelle => ({ kind, look: 0, chain })

function organismOf(...kinds: OrganelleKind[]) {
  const world = createWorld({ width: 1280, height: 800 }, createRandom(3))
  const { player } = world
  become(player, 'NH₂CH₂COOH')
  player.organelles = kinds.map(of)
  const mate = { look: 0, organelles: player.organelles }
  player.cell = { look: 0, layout: 'brick', copy: 0, others: [mate, mate, mate] }
  player.organism = { family: 'bean', seed: 1, version: 1, name: 'Test', evolution: noEvolution() }
  fit(player)
  player.energy = 5000
  return { world, player }
}

describe('the colours', () => {
  it('are the colours of the atoms that they love', () => {
    const hue = (colour: string): number => {
      const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16) / 255)
      const [most, least] = [Math.max(r, g, b), Math.min(r, g, b)]
      // White has no hue.
      if (most - least < 0.12) return -1
      const part =
        most === r
          ? (g - b) / (most - least)
          : most === g
            ? 2 + (b - r) / (most - least)
            : 4 + (r - g) / (most - least)
      return (part * 60 + 360) % 360
    }
    for (const [kind, atom] of Object.entries(LOVED_ATOM)) {
      const [own, loved] = [hue(theme.organelle.kinds[kind as OrganelleKind]), hue(theme.atoms[atom])]
      if (loved < 0) expect(own).toBe(-1)
      else expect(Math.abs(own - loved)).toBeLessThan(15)
    }
  })

  it('valine leads to a fat droplet, and one green organelle makes a cell green', () => {
    expect(kindOfAcid('valine')).toBe('droplet')
    expect(mainKinds([of('ribosome'), of('ribosome'), of('chloroplast')])[0]).toBe('chloroplast')
    expect(mainKinds([of('ribosome'), of('ribosome'), of('vacuole')])[0]).toBe('ribosome')
  })
})

describe('a green creature', () => {
  const { player } = organismOf('chloroplast', 'droplet', 'droplet')

  it('eats everything, and nothing gives it twice as much', () => {
    expect(mainKindOf(player)).toBe('chloroplast')
    expect(thrownOut(player.organelles)).toBeNull()
    const usual = incomeFor(player) * ORGANISM.food.atom
    for (const kind of ['H', 'O', 'C', 'N'] as const) {
      expect(forecastFood(player, createAtom(kind, 0, 0))?.energy).toBe(Math.round(usual * 1.25))
    }
    expect(wayOfColour(player.organelles)).toBeNull()
  })

  it('as an organelle takes every atom', () => {
    const { player: small } = organismOf('chloroplast')
    Object.assign(small, { cell: null, organism: null })
    for (const kind of ['H', 'O', 'C', 'N'] as const) {
      expect(forecastGrazing(small, createAtom(kind, 0, 0))?.energy).toBeGreaterThan(0)
    }
  })

  it('takes energy from cells of any colour, but less and more rarely', () => {
    const cell = createStranger(0, [of('ribosome')], createRandom(1))
    const green = forecastPrey(player, cell)
    expect(green).toMatchObject({ isGood: true, isOwn: false })
    expect(green?.chance).toBeCloseTo(0.4)
    const news: Parameters<typeof digest>[3] = []
    digest(cell, player, () => 0.5, news)
    expect(news[0]).toMatchObject({ type: 'ateCell', isOwn: true, way: 'keep' })
    const [first] = news
    expect(first?.type === 'ateCell' && first.energy).toBe(
      Math.round(incomeFor(player) * 800 * ORGANISM.prey.green.gives),
    )
  })
})

describe('cells as food', () => {
  it('the more cells, the smaller the chance', () => {
    expect([1, 2, 3, 4].map((cells) => chanceToEat(cells, false))).toEqual([0.6, 0.35, 0.2, 0.1])
    const { player } = organismOf('ribosome')
    const group = createTraveller('cells', createRandom(2), 0)
    if (group.kind.type !== 'cells') throw new Error('not cells')
    const cells = 1 + group.kind.cell.others.length
    expect(forecastPrey(player, group)).toMatchObject({ cells, chance: chanceToEat(cells, false) })
  })
})

describe('a creature from before the new colours', () => {
  const old = (...kinds: OrganelleKind[]) => {
    const { colours, ...save } = saveOf(organismOf(...kinds).world, 0)
    expect(colours).toBe(2)
    return save
  }

  it('stays green when it was green', () => {
    const save = readSave(old('chloroplast', 'chloroplast', 'vacuole'))
    expect(save?.organelles.map(({ kind }) => kind)).toEqual(['chloroplast', 'chloroplast', 'vacuole'])
  })

  it('keeps its own colour when only a part of it was green', () => {
    const save = readSave(old('vacuole', 'vacuole', 'chloroplast'))
    expect(save?.organelles.map(({ kind }) => kind)).toEqual(['vacuole', 'vacuole', 'droplet'])
    expect(save?.cell?.others[0]?.organelles[2]?.kind).toBe('droplet')
    // It happens only once.
    const again = readSave(
      JSON.parse(JSON.stringify({ ...save, organelles: [of('chloroplast'), of('vacuole'), of('vacuole')] })),
    )
    expect(again?.organelles[0]?.kind).toBe('chloroplast')
  })
})
