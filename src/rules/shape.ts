import { ATOM_RADIUS, type AtomKind } from './atoms'

export interface ShapeAtom {
  kind: AtomKind
  x: number
  y: number
  radius: number
  /** Bonds that are still free. */
  free: number
}

export interface ShapeBond {
  from: number
  to: number
  /** 1, 2 or 3 lines. */
  order: number
}

/** A flat picture of a molecule: its middle is at 0, 0. */
export interface Shape {
  atoms: readonly ShapeAtom[]
  bonds: readonly ShapeBond[]
  /** From the middle to the outer edge of the farthest atom. */
  reach: number
}

const BOND_LENGTH = 43
const BOND_MARKS: Readonly<Record<string, number>> = { '-': 1, '=': 2, '≡': 3 }
const VALENCE: Readonly<Record<AtomKind, number>> = { H: 1, O: 2, N: 3, C: 4 }
/** In a molecule hydrogen is a little smaller than in the water, the others a little bigger. */
const SIZE_IN_MOLECULE = { hydrogen: 0.9, other: 1.1 }
/** How far an atom with two neighbours turns the chain away from a straight line, in degrees. */
const BEND: Readonly<Record<AtomKind, number>> = { H: 0, C: 0, O: 75, N: 60 }

interface Graph {
  kinds: AtomKind[]
  bonds: ShapeBond[]
}

/**
 * Reads a bond formula such as `H₃C-C(=O)-O-H`.
 * A group has one heavy atom and the hydrogens that are written next to it.
 */
export function readBonds(text: string): Graph {
  const kinds: AtomKind[] = []
  const bonds: ShapeBond[] = []
  const branches: (number | null)[] = []
  let previous: number | null = null
  let order = 1
  for (const [token] of text.matchAll(/[-=≡()]|(?:[CHNO][₂₃]?)+/g)) {
    if (token === '(') branches.push(previous)
    else if (token === ')') previous = branches.pop() ?? null
    else if (token in BOND_MARKS) order = BOND_MARKS[token] ?? 1
    else {
      const main = addGroup(token, kinds, bonds)
      if (previous !== null) bonds.push({ from: previous, to: main, order })
      previous = main
      order = 1
    }
  }
  return { kinds, bonds }
}

function addGroup(token: string, kinds: AtomKind[], bonds: ShapeBond[]): number {
  const group = [...token.matchAll(/([CHNO])([₂₃]?)/g)].flatMap(([, kind, amount]) =>
    Array.from({ length: amount === '₃' ? 3 : amount === '₂' ? 2 : 1 }, () => kind as AtomKind),
  )
  const heavy = group.findIndex((kind) => kind !== 'H')
  const main = kinds.length
  kinds.push(group.splice(Math.max(0, heavy), 1)[0] ?? 'H')
  for (const kind of group) {
    bonds.push({ from: main, to: kinds.length, order: 1 })
    kinds.push(kind)
  }
  return main
}

export function buildShape(text: string): Shape {
  const { kinds, bonds } = readBonds(text)
  const neighbours = kinds.map((_, i) =>
    bonds.flatMap(({ from, to }) => (from === i ? [to] : to === i ? [from] : [])),
  )
  const atoms: ShapeAtom[] = kinds.map((kind, i) => ({
    kind,
    x: 0,
    y: 0,
    radius: ATOM_RADIUS[kind] * (kind === 'H' ? SIZE_IN_MOLECULE.hydrogen : SIZE_IN_MOLECULE.other),
    free: VALENCE[kind] - bonds.reduce((sum, b) => sum + (b.from === i || b.to === i ? b.order : 0), 0),
  }))
  place(atoms, neighbours)
  relax(atoms, bonds)
  return { atoms, bonds, reach: moveToMiddle(atoms) }
}

/** Reads atoms as `C 0 1, N 1 1` and bonds as `0-1 1=2`, and adds the hydrogens in the free places. */
export function buildDrawn(atomText: string, bondText: string): Shape {
  const heavy = atomText.split(', ').map((one) => {
    const [kind = 'C', x = '0', y = '0'] = one.split(' ')
    return { kind: kind as AtomKind, x: Number(x) * BOND_LENGTH, y: Number(y) * BOND_LENGTH }
  })
  const bonds: ShapeBond[] = bondText.split(' ').map((one) => {
    const [from = '0', to = '0'] = one.split(/[-=]/)
    return { from: Number(from), to: Number(to), order: one.includes('=') ? 2 : 1 }
  })
  const atoms: ShapeAtom[] = heavy.map(({ kind, x, y }) => ({
    kind,
    x,
    y,
    radius: ATOM_RADIUS[kind] * SIZE_IN_MOLECULE.other,
    free: 0,
  }))
  heavy.forEach(({ kind, x, y }, i) => {
    const mine = bonds.filter(({ from, to }) => from === i || to === i)
    const missing = VALENCE[kind] - mine.reduce((sum, { order }) => sum + order, 0)
    const taken = mine
      .map(({ from, to }) => atoms[from === i ? to : from])
      .map((other) => Math.atan2((other?.y ?? 0) - y, (other?.x ?? 0) - x))
      .sort((a, b) => a - b)
    // They share the widest gap between the neighbours.
    let [start, gap] = [0, 0]
    taken.forEach((angle, k) => {
      const wide = (taken[k + 1] ?? (taken[0] ?? 0) + Math.PI * 2) - angle
      if (wide > gap) [start, gap] = [angle, wide]
    })
    for (let k = 1; k <= missing; k++) {
      const angle = start + (gap * k) / (missing + 1)
      bonds.push({ from: i, to: atoms.length, order: 1 })
      atoms.push({
        kind: 'H',
        x: x + Math.cos(angle) * BOND_LENGTH,
        y: y + Math.sin(angle) * BOND_LENGTH,
        radius: ATOM_RADIUS.H * SIZE_IN_MOLECULE.hydrogen,
        free: 0,
      })
    }
  })
  relax(atoms, bonds)
  return { atoms, bonds, reach: moveToMiddle(atoms) }
}

/** Puts the atoms one after another, with the usual angles between the bonds. */
function place(atoms: ShapeAtom[], neighbours: readonly number[][]): void {
  const heavyNeighbours = (i: number): number =>
    (neighbours[i] ?? []).filter((n) => atoms[n]?.kind !== 'H').length
  // Start from an end of the heavy chain, so that the chain goes from left to right.
  const start = atoms.findIndex(({ kind }, i) => kind !== 'H' && heavyNeighbours(i) <= 1)

  const visit = (index: number, parent: number, incoming: number, side: number): void => {
    const atom = atoms[index]
    if (!atom) return
    const all = neighbours[index] ?? []
    // The heaviest branch continues the chain.
    const next = all.filter((n) => n !== parent).sort((a, b) => heavyNeighbours(b) - heavyNeighbours(a))
    const angles = anglesFor(atom.kind, all.length, parent < 0, side)
    next.forEach((n, k) => {
      const child = atoms[n]
      if (!child) return
      const angle = incoming + ((angles[k] ?? 0) * Math.PI) / 180
      child.x = atom.x + Math.cos(angle) * BOND_LENGTH
      child.y = atom.y + Math.sin(angle) * BOND_LENGTH
      visit(n, index, angle, -side)
    })
  }
  visit(Math.max(0, start), -1, 0, 1)
}

function anglesFor(kind: AtomKind, degree: number, isFirst: boolean, side: number): number[] {
  if (degree === 4) return isFirst ? [0, 180, 90, -90] : [0, 90, -90]
  if (degree === 3) return isFirst ? [0, 120, -120] : [60 * side, -60 * side]
  if (degree === 2) return isFirst ? [0, 180 - BEND[kind]] : [BEND[kind] * side]
  return [0]
}

/** Moves atoms that came too close apart, and keeps the bonds equal. */
function relax(atoms: ShapeAtom[], bonds: readonly ShapeBond[]): void {
  const push = (a: ShapeAtom, b: ShapeAtom, wanted: number, isBond: boolean): void => {
    const dx = b.x - a.x
    const dy = b.y - a.y
    const distance = Math.hypot(dx, dy) || 0.01
    if (!isBond && distance >= wanted) return
    const move = ((wanted - distance) / distance) * 0.25
    a.x -= dx * move
    a.y -= dy * move
    b.x += dx * move
    b.y += dy * move
  }
  const bonded = new Set(bonds.map(({ from, to }) => `${Math.min(from, to)} ${Math.max(from, to)}`))
  for (let round = 0; round < 200; round++) {
    atoms.forEach((a, i) => {
      atoms.slice(i + 1).forEach((b, k) => {
        const isBond = bonded.has(`${i} ${i + 1 + k}`)
        push(a, b, isBond ? BOND_LENGTH : a.radius + b.radius + 6, isBond)
      })
    })
  }
}

/** Moves the picture so that the smallest circle around it has its middle at 0, 0. */
function moveToMiddle(atoms: ShapeAtom[]): number {
  let x = 0
  let y = 0
  const farthest = (): ShapeAtom | undefined => {
    let best: ShapeAtom | undefined
    let most = -1
    for (const atom of atoms) {
      const distance = Math.hypot(atom.x - x, atom.y - y) + atom.radius
      if (distance > most) [most, best] = [distance, atom]
    }
    return best
  }
  for (let round = 1; round <= 500; round++) {
    const far = farthest()
    if (!far) break
    x += (far.x - x) / (round + 1)
    y += (far.y - y) / (round + 1)
  }
  for (const atom of atoms) {
    atom.x -= x
    atom.y -= y
  }
  return Math.max(...atoms.map((atom) => Math.hypot(atom.x, atom.y) + atom.radius))
}
