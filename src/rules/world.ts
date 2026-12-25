import { createAtoms, stepAtoms, type AtomKind, type Atoms } from './atoms'
import { BALANCE } from './balance'
import { incomeOf, storeOf } from './energy'
import { keepInside, stepPlayer, type Body, type Lead, type Size } from './motion'
import type { Random } from './random'
import { createSparks, stepSparks, type Sparks } from './sparks'
import { STEP } from './time'

/** The first atom is one of these, with equal chances. Source: discovering/10_MOLECULES.md. */
export const FIRST_ATOMS = ['O', 'C', 'H'] as const satisfies readonly AtomKind[]

/** Seconds between two notes about the income, as in the prototype. */
const INCOME_NEWS_EVERY = 1.6

/** Radius of the player while it is one atom. */
export const SINGLE_ATOM_RADIUS = 28

export interface Player extends Body {
  /** The first atom is the core. */
  atoms: AtomKind[]
  energy: number
}

/** Something the player should see. The screen reads the news after every frame and clears them. */
export type News =
  | { type: 'spark'; energy: number }
  | { type: 'income'; energy: number }
  | { type: 'pair'; x: number; y: number; kinds: string }

/** Everything that lives in the water. */
export interface World {
  /** Seconds of play. */
  time: number
  size: Size
  player: Player
  atoms: Atoms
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
    atoms: [FIRST_ATOMS[Math.floor(random() * FIRST_ATOMS.length)] ?? 'O'],
    energy: BALANCE.energyAtStart,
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
    sparks: createSparks(),
    quietIncome: 0,
    sinceIncomeNews: 0,
    news: [],
  }
}

export function stepWorld(world: World, lead: Lead, random: Random): void {
  world.time += STEP
  const { player, atoms, sparks, size, news } = world
  remember(player)
  for (const atom of atoms.list) remember(atom)
  for (const spark of sparks.list) remember(spark)

  stepPlayer(player, lead, size, random)
  for (const { x, y, kinds } of stepAtoms(atoms, player, lead, size, random)) {
    news.push({ type: 'pair', x, y, kinds })
  }
  earn(world)
  const caught = stepSparks(sparks, player, incomeOf(player.atoms), size, random)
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

/** Adds energy, but never more than the store can hold. Returns how much went in. */
export function addEnergy(player: Player, energy: number): number {
  const before = player.energy
  player.energy = Math.min(Math.max(before, storeOf(player.atoms)), before + energy)
  return player.energy - before
}

/** The passive income. Small gains are collected, so the player sees whole numbers from time to time. */
function earn(world: World): void {
  world.quietIncome += addEnergy(world.player, incomeOf(world.player.atoms) * STEP)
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
