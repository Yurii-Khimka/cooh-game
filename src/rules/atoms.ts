import { drawCloser, type Body, type Size } from './motion'
import { between, type Random } from './random'
import { STEP } from './time'

export type AtomKind = 'H' | 'O' | 'C' | 'N'

/** Life of the atoms in the water. Prototype values; source: discovering/03_MECHANICS.md → The living water. */
export const WATER_LIFE = {
  most: 6,
  atStart: 5,
  /** How often each atom appears. */
  weights: { H: 40, O: 30, C: 18, N: 12 },
  /** Seconds until the next atom swims in, when there is room. */
  arrival: { from: 2, to: 5 },
  speed: { from: 25, to: 60 },
  /** Atoms swim in from here and are gone after this distance outside the screen. */
  entryMargin: 30,
  exitMargin: 50,
  calmDistanceAtStart: 120,
  /** Atoms swim away from the player: slower when it hunts them, so that it can catch them. */
  fear: { distance: 260, whenLed: 14, whenDrifting: 26 },
  tooFast: 70,
  slowDown: 0.98,
  pairs: {
    pullDistance: 110,
    pull: 5,
    chance: 0.6,
    lasts: { from: 4, to: 12 },
    spin: 2.5,
    gap: 2,
    partingPush: 40,
  },
} as const

/** The size of an atom matters for the rules too: it decides when two atoms touch. */
export const ATOM_RADIUS: Readonly<Record<AtomKind, number>> = { H: 16, O: 18, C: 19, N: 18 }

/** Two atoms that hold each other. The first one swims, the second one turns around it. */
export interface Pair {
  partner: Atom
  angle: number
  timeLeft: number
}

export interface Atom extends Body {
  kind: AtomKind
  /** Set for the first atom of a pair. */
  pair: Pair | null
  /** True for the second atom of a pair. */
  held: boolean
  /** True while the atom spins around the player: during a try or a temporary bond. */
  tied: boolean
  /** Seconds until the atom can touch the player again. */
  rest: number
  /** True for the atom of the first join: it stays in its place until the player swims to it. */
  waits: boolean
}

/** How a free atom takes the player: it is hunted, comes closer, does not care or keeps away. */
export type Mood = 'hunted' | 'drawn' | 'calm' | 'afraid'

export interface Atoms {
  list: Atom[]
  nextArrival: number
  /** The most atoms now; fewer when the water has grown up. */
  most?: number
}

export function createAtoms(size: Size, player: Body, random: Random): Atoms {
  const list = Array.from({ length: WATER_LIFE.atStart }, () => {
    const atom = arrive(size, random)
    atom.x = random() * size.width
    atom.y = random() * size.height
    if (Math.hypot(atom.x - player.x, atom.y - player.y) < WATER_LIFE.calmDistanceAtStart) {
      atom.x = (atom.x + size.width / 2) % size.width
    }
    atom.fromX = atom.x
    atom.fromY = atom.y
    return atom
  })
  return { list, nextArrival: between(WATER_LIFE.arrival, random) }
}

/** A new pair: where it was made and of which atoms. */
export interface NewPair {
  x: number
  y: number
  kinds: string
}

const NO_PAIRS: readonly NewPair[] = []

/** Moves all atoms of the water by one step. Returns the pairs that were just made. */
export function stepAtoms(
  atoms: Atoms,
  player: Body,
  moodOf: (kind: AtomKind) => Mood,
  size: Size,
  random: Random,
): readonly NewPair[] {
  atoms.nextArrival -= STEP
  if (atoms.nextArrival <= 0 && atoms.list.length < (atoms.most ?? WATER_LIFE.most)) {
    atoms.list.push(arrive(size, random))
    atoms.nextArrival = between(WATER_LIFE.arrival, random)
  }

  for (const atom of atoms.list) {
    atom.rest = Math.max(0, atom.rest - STEP)
    if (atom.held || atom.tied) continue
    if (atom.pair) turnTogether(atom, atom.pair, random)
    else if (!atom.waits) {
      const mood = moodOf(atom.kind)
      if (mood === 'drawn') drawCloser(atom, player)
      else if (mood === 'hunted') swimAway(atom, player, WATER_LIFE.fear.whenLed)
      else if (mood === 'afraid') swimAway(atom, player, WATER_LIFE.fear.whenDrifting)
    }
    atom.x += atom.vx * STEP
    atom.y += atom.vy * STEP
    if (atom.pair) placePartner(atom, atom.pair)
  }
  let made: NewPair[] | null = null
  for (let i = 0; i < atoms.list.length; i++) {
    for (let j = i + 1; j < atoms.list.length; j++) {
      const a = atoms.list[i]
      const b = atoms.list[j]
      if (!a || !b || !meet(a, b, random)) continue
      made ??= []
      made.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, kinds: a.kind + b.kind })
    }
  }
  removeGone(atoms, size)
  return made ?? NO_PAIRS
}

/** The water is bigger than the screen: one of the atoms outside swims in. */
function arrive(size: Size, random: Random): Atom {
  const { entryMargin, speed } = WATER_LIFE
  const side = Math.floor(random() * 4)
  const along = random()
  const x = side === 0 ? -entryMargin : side === 1 ? size.width + entryMargin : along * size.width
  const y = side === 2 ? -entryMargin : side === 3 ? size.height + entryMargin : along * size.height
  // It heads for the middle, but not exactly.
  const angle = Math.atan2(
    size.height / 2 - y + (random() - 0.5) * size.height * 0.6,
    size.width / 2 - x + (random() - 0.5) * size.width * 0.6,
  )
  const pace = between(speed, random)
  const kind = pickKind(random)
  const atom = createAtom(kind, x, y)
  atom.vx = Math.cos(angle) * pace
  atom.vy = Math.sin(angle) * pace
  return atom
}

/** An atom that stands still. */
export function createAtom(kind: AtomKind, x: number, y: number): Atom {
  return {
    kind,
    x,
    y,
    fromX: x,
    fromY: y,
    vx: 0,
    vy: 0,
    radius: ATOM_RADIUS[kind],
    pair: null,
    held: false,
    tied: false,
    rest: 0,
    waits: false,
  }
}

function pickKind(random: Random): AtomKind {
  const { H, O, C, N } = WATER_LIFE.weights
  const roll = random() * (H + O + C + N)
  if (roll < H) return 'H'
  if (roll < H + O) return 'O'
  return roll < H + O + C ? 'C' : 'N'
}

function swimAway(atom: Atom, player: Body, fearPush: number): void {
  const { fear, tooFast, slowDown } = WATER_LIFE
  const dx = atom.x - player.x
  const dy = atom.y - player.y
  const distance = Math.hypot(dx, dy) || 1
  if (distance < fear.distance) {
    const push = fearPush * STEP
    atom.vx += (dx / distance) * push
    atom.vy += (dy / distance) * push
  }
  if (Math.hypot(atom.vx, atom.vy) > tooFast) {
    atom.vx *= slowDown
    atom.vy *= slowDown
  }
}

function turnTogether(atom: Atom, pair: Pair, random: Random): void {
  pair.timeLeft -= STEP
  pair.angle += WATER_LIFE.pairs.spin * STEP
  if (pair.timeLeft > 0) return
  atom.pair = null
  pair.partner.held = false
  atom.vx = -atom.vx + (random() - 0.5) * WATER_LIFE.pairs.partingPush
  atom.vy = -atom.vy
}

function placePartner(atom: Atom, { partner, angle }: Pair): void {
  const distance = atom.radius + partner.radius + WATER_LIFE.pairs.gap
  partner.x = atom.x + Math.cos(angle) * distance
  partner.y = atom.y + Math.sin(angle) * distance
}

const isPaired = (atom: Atom): boolean => atom.held || atom.pair !== null

/** Two atoms near each other: a light pull, then a pair or a soft bounce. Returns true for a new pair. */
function meet(a: Atom, b: Atom, random: Random): boolean {
  const { pullDistance, pull, chance, lasts } = WATER_LIFE.pairs
  if (a.tied || b.tied) return false
  if (a.pair?.partner === b || b.pair?.partner === a) return false
  const dx = b.x - a.x
  const dy = b.y - a.y
  const distance = Math.hypot(dx, dy)
  if (distance === 0 || distance >= pullDistance) return false
  const nx = dx / distance
  const ny = dy / distance
  const free = !isPaired(a) && !isPaired(b)
  if (free) {
    a.vx += nx * pull * STEP
    a.vy += ny * pull * STEP
    b.vx -= nx * pull * STEP
    b.vy -= ny * pull * STEP
  }
  if (distance >= a.radius + b.radius) return false

  if (free && random() < chance) {
    a.pair = { partner: b, angle: Math.atan2(dy, dx), timeLeft: between(lasts, random) }
    b.held = true
    return true
  }
  const closing = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny
  if (closing <= 0) return false
  a.vx -= closing * nx
  a.vy -= closing * ny
  b.vx += closing * nx
  b.vy += closing * ny
  return false
}

function removeGone(atoms: Atoms, size: Size): void {
  const margin = WATER_LIFE.exitMargin
  const isOut = ({ x, y }: Atom): boolean =>
    x < -margin || x > size.width + margin || y < -margin || y > size.height + margin
  const gone = new Set<Atom>()
  for (const atom of atoms.list) {
    if (atom.held || atom.tied || !isOut(atom)) continue
    gone.add(atom)
    if (atom.pair) gone.add(atom.pair.partner)
  }
  if (gone.size > 0) atoms.list = atoms.list.filter((atom) => !gone.has(atom))
}
