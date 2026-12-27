import { createAtom, type Atoms } from './atoms'
import { MEETING, USUAL } from './balance'
import { isElder } from './elders'
import { anyMolecule } from './far'
import { forecast, takeAtom } from './joining'
import { moleculeOf, withoutAtom, type Molecule } from './molecules'
import { isOutside, swimIn, type Body, type Size } from './motion'
import { addEnergy, distanceTo, helped, isAminoAcid, isBusy, isHeld, type News, type Player } from './player'
import { between, type Random } from './random'
import { STEP } from './time'

/** Life of the molecules in the water. Prototype values; source: discovering/03_MECHANICS.md. */
export const MOLECULE_LIFE = {
  /** In the water a molecule is drawn a little smaller than the player. */
  scale: 0.7,
  speed: { from: 18, to: 30 },
  turn: 0.3,
  /** Seconds outside the screen. */
  away: { from: 20, to: 90 },
  hook: { lasts: { from: 3, to: 7 }, partingSpeed: { player: 90, molecule: 40 }, rest: 6 },
  scatter: { speed: 60, rest: 2 },
  bounce: { speed: 40, rest: 2 },
} as const

export interface WaterMolecule extends Body {
  molecule: Molecule
  /** As if it had the usual size: see `energyOf`. */
  energy: number
  /** How far it has turned, in radians. */
  turn: number
  /** Seconds outside the screen; 0 when it is here. */
  away: number
  /** Seconds until it can grow again. */
  growIn: number
  /** Seconds until it can touch the player again. */
  rest: number
}

/** The player and a molecule hold each other for a while. */
export interface Hook {
  partner: WaterMolecule
  /** From the molecule to the player. */
  dx: number
  dy: number
  timeLeft: number
}

export function createWaterMolecule(formula: string, energy: number, x: number, y: number): WaterMolecule {
  const molecule = moleculeOf(formula)
  const radius = molecule.shape.reach * MOLECULE_LIFE.scale
  return {
    molecule,
    energy,
    x,
    y,
    fromX: x,
    fromY: y,
    vx: 0,
    vy: 0,
    radius,
    turn: 0,
    away: 0,
    growIn: 0,
    rest: 0,
  }
}

/** The fewer atoms, the less energy. */
export const energyOf = ({ molecule, energy }: WaterMolecule): number =>
  (energy * molecule.atoms.length) / USUAL.molecule

/** The player's power in a meeting. */
export const powerOf = ({ energy, defence }: Player): number => energy + MEETING.powerPerDefence * defence

/** True when the molecule is weaker and has at least one atom that the player can add. */
export function canAbsorb(player: Player, one: WaterMolecule): boolean {
  return powerOf(player) > energyOf(one) && one.molecule.atoms.some((kind) => canAdd(player, kind))
}

const canAdd = (player: Player, kind: Molecule['atoms'][number]): boolean =>
  forecast(player, kind)?.reaction.out === null

export function stepMolecules(
  molecules: WaterMolecule[],
  player: Player,
  water: Atoms,
  size: Size,
  random: Random,
  news: News[],
): void {
  for (const one of [...molecules]) {
    one.energy += MEETING.growth * STEP
    if (one.away > 0) {
      one.away -= STEP
      if (one.away <= 0) swimIn(one, size, MOLECULE_LIFE.speed, random)
      continue
    }
    one.rest = Math.max(0, one.rest - STEP)
    one.x += one.vx * STEP
    one.y += one.vy * STEP
    one.turn += MOLECULE_LIFE.turn * STEP
    if (player.hook?.partner === one || isHeld(player, one)) continue
    if (isOutside(one, size)) {
      // It swims on for good, and another one is on its way.
      const next = createWaterMolecule(anyMolecule(one.molecule.atoms.length, random), one.energy, 0, 0)
      next.away = between(MOLECULE_LIFE.away, random)
      next.growIn = one.growIn
      molecules[molecules.indexOf(one)] = next
    } else if (one.rest === 0 && distanceTo(player, one) < one.radius) {
      meet(one, molecules, player, water, random, news)
    }
  }
  if (player.hook) stepHook(player.hook, molecules, player, water, size, random, news)
}

function meet(
  one: WaterMolecule,
  all: WaterMolecule[],
  player: Player,
  water: Atoms,
  random: Random,
  news: News[],
): void {
  // One thing at a time: the answer of a try comes first.
  if (isBusy(player) || player.cell) return
  if (isAminoAcid(player) || player.meetRest > 0) {
    one.rest = MOLECULE_LIFE.bounce.rest
    if (isElder(player, one)) return
    // An amino acid takes only other amino acids, and nobody meets molecules all the time.
    const angle = Math.atan2(one.y - player.y, one.x - player.x)
    one.vx = Math.cos(angle) * MOLECULE_LIFE.bounce.speed
    one.vy = Math.sin(angle) * MOLECULE_LIFE.bounce.speed
    return
  }
  player.meetRest = between(MEETING.rest, random)
  if (canAbsorb(player, one) && random() < helped(player, MEETING.absorb.chance))
    return absorb(one, all, player, water, news)
  player.hook = {
    partner: one,
    dx: player.x - one.x,
    dy: player.y - one.y,
    timeLeft: between(MOLECULE_LIFE.hook.lasts, random),
  }
  news.push({ type: 'hooked', x: one.x, y: one.y, molecule: one.molecule })
}

/** The player takes the atoms that have a place; the rest scatter. */
function absorb(one: WaterMolecule, all: WaterMolecule[], player: Player, water: Atoms, news: News[]): void {
  all.splice(all.indexOf(one), 1)
  const energy = Math.round(addEnergy(player, energyOf(one) * MEETING.absorb.energy))
  const angle = Math.atan2(one.y - player.y, one.x - player.x)
  const rest = one.molecule.atoms.filter(
    (kind) => !(canAdd(player, kind) && takeAtom(player, water, kind, angle, news)),
  )
  scatter(one, rest, water)
  const taken = one.molecule.atoms.length - rest.length
  news.push({ type: 'absorbed', molecule: one.molecule, atoms: taken, energy })
}

/** Atoms fly to all sides from the place of the molecule. */
export function scatter(
  one: Pick<WaterMolecule, 'x' | 'y' | 'turn' | 'radius'>,
  kinds: Molecule['atoms'],
  water: Atoms,
): void {
  const { speed, rest } = MOLECULE_LIFE.scatter
  kinds.forEach((kind, i) => {
    const angle = one.turn + (i / kinds.length) * Math.PI * 2
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
    const atom = createAtom(kind, one.x + cos * one.radius * 0.7, one.y + sin * one.radius * 0.7)
    atom.vx = cos * speed
    atom.vy = sin * speed
    atom.rest = rest
    water.list.push(atom)
  })
}

function stepHook(
  hook: Hook,
  molecules: WaterMolecule[],
  player: Player,
  water: Atoms,
  size: Size,
  random: Random,
  news: News[],
): void {
  const { partner } = hook
  hook.timeLeft -= STEP
  addEnergy(player, MEETING.hookIncome * STEP)
  player.x = partner.x + hook.dx
  player.y = partner.y + hook.dy
  const { x, y, radius } = player
  const isAtEdge = x < radius || x > size.width - radius || y < radius || y > size.height - radius
  if (hook.timeLeft <= 0 || isAtEdge) part(partner, molecules, player, water, random, news)
}

/** A molecule never just disappears: it gives an atom, falls apart or swims on. */
function part(
  one: WaterMolecule,
  all: WaterMolecule[],
  player: Player,
  water: Atoms,
  random: Random,
  news: News[],
): void {
  const { partingSpeed, rest } = MOLECULE_LIFE.hook
  player.hook = null
  player.defence += 1
  const angle = Math.atan2(player.y - one.y, player.x - one.x)
  player.vx = Math.cos(angle) * partingSpeed.player
  player.vy = Math.sin(angle) * partingSpeed.player
  one.vx = -Math.cos(angle) * partingSpeed.molecule
  one.vy = -Math.sin(angle) * partingSpeed.molecule
  one.rest = rest

  const { molecule } = one
  const roll = random()
  const gift = roll < MEETING.gift ? giftOf(molecule, player) : null
  if (gift && takeAtom(player, water, gift.kind, angle + Math.PI, news)) {
    one.molecule = moleculeOf(gift.rest)
    one.radius = one.molecule.shape.reach * MOLECULE_LIFE.scale
    news.push({ type: 'parted', molecule, how: 'gave', kind: gift.kind })
  } else if (roll >= MEETING.gift && roll < MEETING.gift + MEETING.fallApart) {
    all.splice(all.indexOf(one), 1)
    scatter(one, molecule.atoms, water)
    news.push({ type: 'parted', molecule, how: 'fellApart', kind: null })
  } else news.push({ type: 'parted', molecule, how: 'swamOn', kind: null })
}

/** An atom that the player can add, when the rest is still a real molecule or a fragment. */
function giftOf(
  { atoms }: Molecule,
  player: Player,
): { kind: Molecule['atoms'][number]; rest: string } | null {
  for (const [i, kind] of atoms.entries()) {
    const rest = withoutAtom(atoms, i)
    if (rest && canAdd(player, kind)) return { kind, rest }
  }
  return null
}
