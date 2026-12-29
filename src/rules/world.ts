import { stepCollisions } from './collisions'
import { stepCrowd } from './crowd'
import { stepElders } from './elders'
import { createAtom, createAtoms, stepAtoms, type AtomKind, type Atoms } from './atoms'
import { BALANCE, CALM, FAR, GUEST, LUCK, MEETING, RARE } from './balance'
import { stepBonding } from './bonding'
import { moodOf } from './calm'
import { stepCellBirth, stepFeeding } from './cell'
import { stepDivision } from './division'
import { stepEvolution } from './evolution'
import { isBall, stepOrganism } from './organism'
import { newPath } from './path'
import { stepFar, type FarWorld } from './far'
import { lightTaken, stepGuests, stepRivals, type Guests } from './guests'
import { stepFolding } from './folding'
import { stepGrazing } from './grazing'
import { stepJoining } from './joining'
import { moleculeOf, reactionOf } from './molecules'
import { keepInside, stepPlayer, type Body, type Lead, type Size } from './motion'
import {
  addEnergy,
  incomeFor,
  lifeOf,
  SINGLE_ATOM_RADIUS,
  sparkFor,
  storeFor,
  type News,
  type Player,
} from './player'
import { between, type Random } from './random'
import { createSparks, stepSparks, type Sparks } from './sparks'
import { STEP } from './time'
import { stepStrangers, type Stranger } from './strangers'
import { stepVisitors, type Visitor } from './visitors'
import { stepAcids, type Acid } from './waterAcids'
import { levelOf, stepArrivals, stepSpace, type Space } from './space'
import { stepMolecules, type WaterMolecule } from './waterMolecules'

/** The first atom is one of these, with equal chances. Source: discovering/10_MOLECULES.md. */
export const FIRST_ATOMS = ['O', 'C', 'H'] as const satisfies readonly AtomKind[]

/** Seconds between two notes about the income, as in the prototype. */
const INCOME_NEWS_EVERY = 1.6

/** Where the first other atom waits: from the player, and at least this far from the edge. */
const FIRST_ATOM = { distance: 230, margin: 48 }

/** Everything that lives in the water. */
export interface World {
  /** Seconds of play. */
  time: number
  size: Size
  player: Player
  atoms: Atoms
  acids: Acid[]
  molecules: WaterMolecule[]
  visitors: Visitor[]
  strangers: Stranger[]
  space: Space
  far: FarWorld
  guests: Guests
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
    organelles: [],
    folding: null,
    calmRest: 0,
    meetRest: MEETING.rest.first,
    bonding: null,
    birth: null,
    cell: null,
    clinging: [],
    side: -1,
    division: null,
    rising: null,
    organism: null,
    changeRest: 6,
    caught: null,
    helpLeft: 0,
    unlovedRow: 0,
    fullLeft: 0,
    hook: null,
    defence: 0,
    energy: BALANCE.energyAtStart,
    attempt: null,
    latched: [],
    hasTried: false,
    discovered: new Set(),
    path: newPath(),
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
    visitors: [],
    strangers: [],
    space: { level: 0 },
    far: { travellers: [], next: FAR.first },
    guests: { now: null, next: GUEST.every },
    sparks: createSparks(),
    quietIncome: 0,
    sinceIncomeNews: 0,
    news: [],
  }
}

export function stepWorld(world: World, lead: Lead, random: Random): void {
  world.time += STEP
  const { player, atoms, acids, molecules, visitors, strangers, sparks, far, guests, size, news } = world
  player.meetRest = Math.max(0, player.meetRest - STEP)
  player.helpLeft = Math.max(0, player.helpLeft - STEP)
  if (player.fullLeft > 0) {
    player.fullLeft = Math.max(0, player.fullLeft - STEP)
    player.energy = Math.max(player.energy, storeFor(player))
  }
  // While the player steers, the calm way is closed.
  player.calmRest = Math.max(lead ? CALM.afterSteering : 0, player.calmRest - STEP)
  if (player.cell && !player.organism) {
    player.path.lived += STEP
    if (lead) player.path.steered += STEP
    if (player.energy >= storeFor(player) * RARE.ways.fullFrom) player.path.full += STEP
  }
  remember(player)
  for (const atom of atoms.list) meetAgain(atom, random)
  for (const acid of acids) meetAgain(acid, random)
  for (const molecule of molecules) meetAgain(molecule, random)
  for (const visitor of visitors) meetAgain(visitor, random)
  for (const stranger of strangers) meetAgain(stranger, random)
  for (const spark of sparks.list) remember(spark)
  for (const one of far.travellers) remember(one)
  if (guests.now) meetAgain(guests.now, random)

  // Inside another cell, or in the arms of another organism, nobody can steer.
  if (!player.caught && guests.now?.mood !== 'holds') stepPlayer(player, lead, size, random)
  stepStrangers(strangers, player, size, random, news, lead)
  for (const { x, y, kinds } of stepAtoms(atoms, player, moodOf(player, lead), size, random)) {
    news.push({ type: 'pair', x, y, kinds })
  }
  // Pairs of atoms are looked at before the next step parts them.
  stepSpace(world, random, news)
  stepArrivals(world, random)
  // Before the far world: there the two only bounce.
  stepRivals(far, guests, player, lead, random, news)
  stepFar(far, player, levelOf(player), size, random, news, lead)
  stepGuests(guests, player, lead, size, random, news)
  // Before the others: what an organelle eats does not bounce off.
  stepGrazing(world, lead, random)
  stepJoining(player, atoms, lead, random, news)
  stepAcids(acids, player, atoms, lead, size, random, news)
  stepVisitors(visitors, player, lead, size, random, news)
  stepBonding(player, world, random, news)
  stepFolding(player, random, news)
  stepCellBirth(player, random, news)
  stepFeeding(world, lead, random)
  stepDivision(player, news)
  stepOrganism(player, world.time, random, news)
  stepEvolution(player, isBall(player.organism?.family), random, news)
  stepMolecules(molecules, player, atoms, size, random, news)
  stepCrowd(world, random)
  stepCollisions(world)
  stepElders(world)
  // The player may have grown right at the edge.
  keepInside(player, size)
  earn(world)
  const caught = stepSparks(sparks, player, incomeFor(player), size, random)
  player.path.sparks += caught
  for (let i = 0; i < caught; i++) {
    const energy = sparkFor(player, random)
    news.push({ type: 'spark', energy })
    addEnergy(player, energy)
  }
}

/** Every new thing gets its own luck. */
function meetAgain(one: Body, random: Random): void {
  one.luck ??= between(LUCK, random)
  remember(one)
}

/** Before the first minute: the player is alone. */
export function emptyWater(world: World): void {
  world.atoms = { list: [], nextArrival: Number.POSITIVE_INFINITY }
  world.sparks = { ...createSparks(), nextBig: Number.POSITIVE_INFINITY }
}

/** The first other atom waits near the player. The first join makes a real molecule of the two. */
export function bringFirstAtom({ player, size, atoms }: World): void {
  const kind = (['H', 'O', 'C', 'N'] as const).find((candidate) => {
    const reaction = reactionOf(player.molecule, candidate)
    return reaction && !reaction.out && moleculeOf(reaction.result).stable
  })
  if (!kind) return
  const side = player.x < size.width / 2 ? 1 : -1
  const x = player.x + side * FIRST_ATOM.distance
  const { margin } = FIRST_ATOM
  const atom = createAtom(kind, Math.max(margin, Math.min(size.width - margin, x)), player.y)
  atom.waits = true
  atoms.list.push(atom)
}

/** Life swims in from all sides. */
export function openWater(world: World): void {
  world.atoms.nextArrival = 0
  world.sparks.nextBig = BALANCE.spark.first
}

export function resizeWorld(world: World, size: Size): void {
  world.size = size
  keepInside(world.player, size)
  remember(world.player)
}

/** The passive income. Small gains are collected, so the player sees whole numbers from time to time. */
function earn(world: World): void {
  const { player, guests } = world
  world.quietIncome += addEnergy(player, incomeFor(player) * (1 - lightTaken(guests, player)) * STEP)
  player.energy -= lifeOf(player) * STEP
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
