import { createAtoms, stepAtoms, type AtomKind, type Atoms } from './atoms'
import { BALANCE } from './balance'
import { stepJoining } from './joining'
import { moleculeOf } from './molecules'
import { keepInside, stepPlayer, type Body, type Lead, type Size } from './motion'
import { addEnergy, incomeFor, SINGLE_ATOM_RADIUS, type News, type Player } from './player'
import type { Random } from './random'
import { createSparks, stepSparks, type Sparks } from './sparks'
import { STEP } from './time'
import { stepAcids, type Acid } from './waterAcids'
import { stepMolecules, type WaterMolecule } from './waterMolecules'

/** The first atom is one of these, with equal chances. Source: discovering/10_MOLECULES.md. */
export const FIRST_ATOMS = ['O', 'C', 'H'] as const satisfies readonly AtomKind[]

/** Seconds between two notes about the income, as in the prototype. */
const INCOME_NEWS_EVERY = 1.6

/** Everything that lives in the water. */
export interface World {
  /** Seconds of play. */
  time: number
  size: Size
  player: Player
  atoms: Atoms
  acids: Acid[]
  molecules: WaterMolecule[]
  sparks: Sparks
  /** Income that is not shown to the player yet. */
  quietIncome: number
  sinceIncomeNews: number
  news: News[]
}

export function createWorld(size: Size, random: Random): World {
  const x = size.width * 0.45
  const y = size.height * 0.5
  const player: Player = {
    molecule: moleculeOf(FIRST_ATOMS[Math.floor(random() * FIRST_ATOMS.length)] ?? 'O'),
    chain: [],
    bonding: null,
    hook: null,
    defence: 0,
    energy: BALANCE.energyAtStart,
    attempt: null,
    latched: [],
    hasTried: false,
    discovered: new Set(),
    x,
    y,
    fromX: x,
    fromY: y,
    vx: 30,
    vy: -20,
    radius: SINGLE_ATOM_RADIUS,
  }
  return {
    time: 0,
    size,
    player,
    atoms: createAtoms(size, player, random),
    acids: [],
    molecules: [],
    sparks: createSparks(),
    quietIncome: 0,
    sinceIncomeNews: 0,
    news: [],
  }
}

export function stepWorld(world: World, lead: Lead, random: Random): void {
  world.time += STEP
  const { player, atoms, acids, molecules, sparks, size, news } = world
  remember(player)
  for (const atom of atoms.list) remember(atom)
  for (const acid of acids) remember(acid)
  for (const molecule of molecules) remember(molecule)
  for (const spark of sparks.list) remember(spark)

  stepPlayer(player, lead, size, random)
  for (const { x, y, kinds } of stepAtoms(atoms, player, lead, size, random)) {
    news.push({ type: 'pair', x, y, kinds })
  }
  stepJoining(player, atoms, lead, random, news)
  stepAcids(acids, player, atoms, lead, size, random, news)
  stepMolecules(molecules, player, atoms, world.time, size, random, news)
  // The player may have grown right at the edge.
  keepInside(player, size)
  earn(world)
  const caught = stepSparks(sparks, player, incomeFor(player), size, random)
  for (let i = 0; i < caught; i++) {
    news.push({ type: 'spark', energy: BALANCE.spark.energy })
    addEnergy(player, BALANCE.spark.energy)
  }
}

export function resizeWorld(world: World, size: Size): void {
  world.size = size
  keepInside(world.player, size)
  remember(world.player)
}

/** The passive income. Small gains are collected, so the player sees whole numbers from time to time. */
function earn(world: World): void {
  world.quietIncome += addEnergy(world.player, incomeFor(world.player) * STEP)
  world.sinceIncomeNews += STEP
  const whole = Math.floor(world.quietIncome + 1e-9)
  if (whole < 1 || world.sinceIncomeNews < INCOME_NEWS_EVERY) return
  world.news.push({ type: 'income', energy: whole })
  world.quietIncome -= whole
  world.sinceIncomeNews = 0
}

function remember(body: Body): void {
  body.fromX = body.x
  body.fromY = body.y
}
