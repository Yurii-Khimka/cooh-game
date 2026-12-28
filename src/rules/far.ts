import { acidFrom, anyAcid, anyFamily, type AcidName } from './acids'
import { CHAIN, FAR, GUEST, ORGANELLE, ORGANISM, STRANGER } from './balance'
import { randomLayout, randomLook, type Cell, type CellBody } from './cell'
import { bodyOf, GROUP_UNIT, MOST_CELLS } from './cellShape'
import { change } from './evolution'
import { chainShape } from './chain'
import { MOLECULE_TABLE } from './moleculeTable'
import { moleculeOf, stageOf } from './molecules'
import { isOutside, swimIn, type Body, type Lead, type Size } from './motion'
import { createOrganelle, ORGANELLE_RADIUS, type Organelle } from './organelles'
import { bodyFor, createOrganism, FAMILIES, isBall, mainKinds, type Organism } from './organism'
import { bounceBoth, bounceOff } from './crowd'
import { stepDuels, type Duel } from './duels'
import { isElderTraveller, knockBack } from './elders'
import { digest, stepEaten, tryToEat, type Eaten } from './prey'
import { distanceTo, isBusy, type News, type Player } from './player'
import { between, type Random } from './random'
import { STEP } from './time'

/**
 * The big world behind the edge of the screen: almost nobody is met twice, and far travellers show what is ahead.
 * Source: discovering/03_MECHANICS.md → The big world.
 */

const pick = <T>(all: readonly T[], random: Random): T | undefined => all[Math.floor(random() * all.length)]
const times = <T>(count: number, make: (i: number) => T): T[] =>
  Array.from({ length: count }, (_, i) => make(i))

/** Any protein that is not full yet. */
export const anyProtein = (random: Random): AcidName[] =>
  times(Math.floor(between({ from: 2, to: CHAIN.length }, random)), () => anyAcid(random))

/** One amino acid is more common in it, so all four kinds of organelles come equally often. */
export function anyOrganelle(random: Random): Organelle {
  const main = anyFamily(random)
  return createOrganelle(
    times(CHAIN.length, () => (random() < 0.6 ? acidFrom(main, random) : anyAcid(random))),
    random,
  )
}

const threeOrganelles = (random: Random): Organelle[] => times(ORGANELLE.most, () => anyOrganelle(random))

const formulas: string[] = []
/** Another real molecule that is about as big: it grew somewhere else. */
export function anyMolecule(size: number, random: Random): string {
  if (formulas.length === 0) {
    formulas.push(
      ...Object.keys(MOLECULE_TABLE).filter((formula) => {
        const molecule = moleculeOf(formula)
        return molecule.stable && stageOf(molecule) === 'molecule'
      }),
    )
  }
  const near = formulas.filter((formula) => Math.abs(moleculeOf(formula).atoms.length - size) <= 1)
  return pick(near, random) ?? 'H₂O'
}

/** What a traveller is. */
export type Kind =
  | { type: 'acid'; name: AcidName }
  | { type: 'protein'; chain: readonly AcidName[] }
  | { type: 'organelle'; organelle: Organelle }
  | { type: 'cells'; cell: Cell; organelles: readonly Organelle[] }
  | { type: 'organism'; organism: Organism; cell: Cell; organelles: readonly Organelle[] }

/** Someone on a long way: it gives nothing, takes nothing and never comes back. */
export interface Traveller extends Body {
  kind: Kind
  /** Everybody is a little bigger or smaller than usual. */
  size: number
  /** An organism takes a cell in at most once in a visit: above 0 when its luck was tried. */
  rest: number
  /** How strong it is for its age, by luck. It matters only when an organism goes to it. */
  force: number
  /** An organism takes it in. */
  eaten?: Eaten
  /** It holds another organism from far away, or has done it already. */
  duel?: Duel
  hasFought?: boolean
  /** The winner stays for so many seconds more. */
  stays?: number
}

export interface FarWorld {
  travellers: Traveller[]
  /** Seconds until the next one. */
  next: number
}

/** The level of each kind, as in the space; an organism is above all. */
const LEVELS = { acid: 2, protein: 3, organelle: 4, cells: 5, organism: 6 } as const satisfies Record<
  Kind['type'],
  number
>
const TYPES = Object.keys(LEVELS) as Kind['type'][]

/** How often a kind comes to a player of this level. Smaller things live in the space itself. */
export function shareOf(type: Kind['type'], level: number): number {
  const ahead = LEVELS[type] - level
  if (ahead > 0) return FAR.ahead[Math.min(ahead, FAR.ahead.length) - 1] ?? 0
  return LEVELS[type] >= LEVELS.cells ? FAR.equal : 0
}

function pickType(level: number, random: Random): Kind['type'] {
  let roll = random() * TYPES.reduce((sum, type) => sum + shareOf(type, level), 0)
  for (const type of TYPES) {
    roll -= shareOf(type, level)
    if (roll < 0) return type
  }
  return 'organism'
}

function cellsOf(count: number, random: Random): { cell: Cell; organelles: Organelle[] } {
  const organelles = threeOrganelles(random)
  const look = randomLook(random)
  const others = times(count - 1, (): CellBody => ({ look, organelles }))
  return { cell: { look, layout: randomLayout(random), copy: 0, others }, organelles }
}

function kindOf(type: Kind['type'], random: Random, changes: number): Kind {
  switch (type) {
    case 'acid':
      return { type, name: anyAcid(random) }
    case 'protein':
      return { type, chain: anyProtein(random) }
    case 'organelle':
      return { type, organelle: anyOrganelle(random) }
    case 'cells':
      return { type, ...cellsOf(1 + Math.floor(random() * MOST_CELLS), random) }
    case 'organism': {
      // A very rare form stays a secret.
      const forms = [...FAMILIES.mosaic, ...FAMILIES.long, ...FAMILIES.ball, ...FAMILIES.jelly]
      const family = pick(forms, random) ?? 'bean'
      const { cell, organelles } = cellsOf(MOST_CELLS, random)
      const { look, layout } = bodyFor(family, random)
      const organism = createOrganism(family, random)
      // It has lived for a while already.
      for (let i = 0; i < changes; i++) change(organism.evolution, isBall(family), random)
      return { type, organism, cell: { ...cell, look, layout }, organelles }
    }
  }
}

function radiusOf(kind: Kind): number {
  switch (kind.type) {
    case 'acid':
      return FAR.acidRadius
    case 'protein':
      return chainShape(kind.chain.length).reach * FAR.proteinScale
    case 'organelle':
      return ORGANELLE_RADIUS
    case 'cells': {
      const { look, layout, others } = kind.cell
      return FAR.cellUnit * (bodyOf(look, layout, 1 + others.length).reach / GROUP_UNIT)
    }
    case 'organism':
      return ORGANISM.radius
  }
}

export function createTraveller(
  type: Kind['type'],
  random: Random,
  changes = Math.floor(random() * FAR.changes),
): Traveller {
  const kind = kindOf(type, random, changes)
  const size = between(FAR.size, random)
  const force = between(GUEST.power, random)
  const place = { x: 0, y: 0, fromX: 0, fromY: 0, vx: 0, vy: 0 }
  return { kind, size, rest: 0, force, radius: radiusOf(kind) * size, ...place }
}

/** Another organism of another colour. */
export function rivalOf({ kind }: Traveller, random: Random): Traveller {
  const colourOf = (one: Kind) => (one.type === 'organism' ? mainKinds(one.organelles)[0] : null)
  for (;;) {
    const rival = createTraveller('organism', random)
    if (colourOf(rival.kind) !== colourOf(kind)) return rival
  }
}

/** An organism rarely takes a cell in for a few seconds. Source: discovering/03_MECHANICS.md → Other cells. */
function takesIn(one: Traveller, player: Player, random: Random, news: News[]): boolean {
  if (one.kind.type !== 'organism' || !player.cell || one.rest > 0) return false
  one.rest = STRANGER.rest
  if (random() >= FAR.swallows) return false
  player.caught = { stranger: one, timeLeft: between(STRANGER.holds, random) }
  news.push({ type: 'caught' })
  return true
}

export function stepFar(
  far: FarWorld,
  player: Player,
  level: number,
  size: Size,
  random: Random,
  news: News[],
  lead: Lead = null,
): void {
  const { travellers } = far
  far.next -= STEP
  if (far.next <= 0) {
    far.next = between(FAR.every, random)
    if (travellers.length < FAR.most) {
      const one = createTraveller(pickType(player.organism ? LEVELS.organism : level, random), random)
      swimIn(one, size, FAR.speed, random)
      travellers.push(one)
      if (player.organism && one.kind.type === 'organism' && random() < FAR.duel.chance) {
        const rival = rivalOf(one, random)
        swimIn(rival, size, FAR.speed, random)
        travellers.push(rival)
      }
    }
  }
  stepDuels(far, size, random)
  for (const one of [...travellers]) {
    if (player.caught?.stranger === one) continue
    if (one.eaten) {
      if (!stepEaten(one, one.eaten)) continue
      travellers.splice(travellers.indexOf(one), 1)
      if (one.eaten.by === player) digest(one, player, random, news)
      continue
    }
    const isTouching = distanceTo(player, one) < one.radius
    if (one.duel) {
      // Nobody parts these two.
      if (isTouching) bounceOff(player, one)
      continue
    }
    if (player.organism) one.rest = Math.max(0, one.rest - STEP)
    if (isTouching && !isBusy(player) && tryToEat(one, player, lead, random, news)) continue
    if (isTouching && isElderTraveller(player, one)) {
      if (isBusy(player) || !takesIn(one, player, random, news)) knockBack(player, one)
    } else if (isTouching) {
      // Two groups of cells, or two organisms: both bounce.
      if (one.kind.type === (player.organism ? 'organism' : 'cells')) bounceBoth(player, one)
      else bounceOff(one, player)
    }
    // After a push it slowly calms down.
    if (Math.hypot(one.vx, one.vy) > FAR.topSpeed) {
      one.vx *= FAR.slowDown
      one.vy *= FAR.slowDown
    }
    one.x += one.vx * STEP
    one.y += one.vy * STEP
    if (isOutside(one, size)) travellers.splice(travellers.indexOf(one), 1)
  }
}

/** True about once in so many seconds, while there is room for one more. */
export const comes = (count: number, most: number, every: number, random: Random): boolean =>
  count < most && random() < STEP / every
