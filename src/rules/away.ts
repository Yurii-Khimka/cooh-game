import { anyAcid, type AcidName } from './acids'
import { WATER_LIFE, type AtomKind } from './atoms'
import { feedAlone } from './cell'
import { BALANCE, JOINING } from './balance'
import { fitsCalmly } from './calm'
import { chanceOf, priceOf } from './energy'
import { mutates } from './evolution'
import { reactionOf, type Molecule } from './molecules'
import {
  addEnergy,
  become,
  extendChain,
  incomeFor,
  isAminoAcid,
  lifeOf,
  storeFor,
  type Player,
} from './player'
import { between, type Random } from './random'
import { forecastAcid } from './waterAcids'

/** What happened to the creature while the game was closed. */
export interface AwayStory {
  energy: number
  /** Atoms that came, in order. */
  atoms: AtomKind[]
  acids: AcidName[]
  /** New material of a cell, in atoms. */
  material: number
  from: Molecule
}

const KINDS = Object.keys(BALANCE.atomPrice) as AtomKind[]

/**
 * First the energy grows, as long as a night. After that the creature lives on slowly without the player.
 * It stops at a full chain: the birth of an organelle waits until the player can see it.
 * The player must be free: no try and no bond. Source: discovering/03_MECHANICS.md → While the game is closed.
 */
export function liveAway(player: Player, awayMs: number, random: Random): AwayStory {
  const { share, most, least, pace } = BALANCE.away
  const story: AwayStory = { energy: 0, atoms: [], acids: [], material: 0, from: player.molecule }
  const seconds = awayMs / 1000
  if (!(seconds >= least)) return story
  player.helpLeft = player.fullLeft = 0
  const night = share * Math.min(most, seconds)
  story.energy = player.organism
    ? liveOn(player, night, random)
    : addEnergy(player, incomeFor(player) * night)
  // The first join waits for the player. A molecule that grew by itself lives on, even if nobody ever steered it.
  if (player.hasTried || player.molecule.atoms.length > 1)
    growAlone(player, (seconds - most) / pace, story, random)
  return story
}

/** An organism also mutates by itself, and its life takes energy. Returns how much more energy it has, without the mutations. `time`: seconds of play. */
function liveOn(player: Player, time: number, random: Random): number {
  const step = 60
  const before = player.energy
  let spent = 0
  for (let left = time; left > 0; left -= step) {
    const seconds = Math.min(step, left)
    addEnergy(player, (incomeFor(player) - lifeOf(player)) * seconds)
    const taken = mutates(player, seconds, random)
    spent += taken
    if (player.organism && taken > 0) player.organism.evolution.waiting += 1
  }
  return Math.max(0, player.energy + spent - before)
}

/** `time`: seconds of play that this absence is worth. */
function growAlone(player: Player, time: number, story: AwayStory, random: Random): void {
  const { sparks, findAtom, findAcid } = BALANCE.away
  if (player.cell) {
    // A cell eats what its income can pay, as slowly as on the calm way.
    story.material = feedAlone(player, Math.max(0, time) * incomeFor(player))
    return
  }
  let left = time
  while (left > 0) {
    const isAcid = isAminoAcid(player)
    if (isAcid && !forecastAcid(player)) return
    const income = incomeFor(player) + sparks
    const wait = Math.max(0, storeFor(player) - player.energy) / income + (isAcid ? findAcid : findAtom)
    addEnergy(player, income * Math.min(left, wait))
    left -= wait
    if (left < 0) return
    if (isAcid) tryAcid(player, story, random)
    else tryAtom(player, story, random)
  }
}

function tryAtom(player: Player, story: AwayStory, random: Random): void {
  const kind = pickKind(player, random)
  const reaction = reactionOf(player.molecule, kind)
  if (!reaction) return
  const { atoms } = player.molecule
  const price = priceOf(kind, atoms)
  if (!holds(player, price, chanceOf(player.energy, price, atoms), random)) return
  become(player, reaction.result)
  if (player.molecule.stable) player.discovered.add(player.molecule.formula)
  story.atoms.push(kind)
}

function tryAcid(player: Player, story: AwayStory, random: Random): void {
  const plan = forecastAcid(player)
  if (!plan || !holds(player, plan.price, plan.chance, random)) return
  const name = anyAcid(random)
  extendChain(player, name)
  story.acids.push(name)
}

/** The same try as in play: half of the energy comes back when it fails. */
function holds(player: Player, price: number, chance: number, random: Random): boolean {
  const spent = Math.min(player.energy, price)
  const isJoined = random() < chance
  player.energy -= isJoined ? spent : spent * (1 - between(JOINING.returned, random))
  return isJoined
}

/** Atoms come as often as in the water. */
function pickKind(player: Player, random: Random): AtomKind {
  const fitting = KINDS.filter((kind) => fitsCalmly(player, kind))
  let roll = random() * fitting.reduce((sum, kind) => sum + WATER_LIFE.weights[kind], 0)
  for (const kind of fitting) {
    roll -= WATER_LIFE.weights[kind]
    if (roll < 0) return kind
  }
  return fitting[0] ?? 'H'
}

/** Whether the absence was long enough for more than energy. */
export const isLongAway = (awayMs: number): boolean => awayMs / 1000 > BALANCE.away.most
