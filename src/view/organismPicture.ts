import type { Family } from '../rules/organism'
import { isRare, type RareFamily } from '../rules/path'
import { createRandom, type Random } from '../rules/random'
import { withAlpha } from './bubble'
import {
  FULL,
  middleOf,
  outlineOf,
  place,
  settle,
  soften,
  split,
  type Edge,
  type Point,
  type Site,
  type Spot,
} from './geometry'
import { mix, paintBall, paintGlass, paintGlow, paintLine, paintShine } from './glass'
import * as light from './rareLight'
import * as micro from './rareMicro'

/** The forms are soft and round, made of real cells. No eyes, no spikes. Source: discovering/11_ORGANISMS.md → The look. */
export interface OrganismColours {
  main: string
  deep: string
  /** The colours of the four first cells; null: warm gold. */
  mothers: readonly (string | null)[]
}
/** Paints the organism with a radius of about 1. */
export type OrganismPainter = (ctx: CanvasRenderingContext2D, colours: OrganismColours, time: number) => void

/** The painter reaches this far from the middle. */
export const PAINTER_REACH = 1.5

const WARM = '#FFD39A'
const LIGHT = '#FFE2A8'
const NUCLEUS = '#FFD58F'
const ZERO: Spot = { x: 0, y: 0 }
const spot = ([x, y]: Point): Spot => ({ x, y })

const RARE_PAINTERS: Record<RareFamily, (random: Random) => OrganismPainter> = { ...micro, ...light }

/** The same seed always gives the same body. */
export function createPainter(family: Family, seed: number): OrganismPainter {
  const random = createRandom(seed)
  if (isRare(family)) return RARE_PAINTERS[family](random)
  switch (family) {
    case 'sphere':
    case 'pear':
    case 'pumpkin':
    case 'ringlet':
      return createBall(family, random)
    case 'jellyfish':
    case 'dandelion':
    case 'slipper':
    case 'starlet':
      return createJelly(family, random)
    default:
      return createMosaic(MOSAICS[family], random)
  }
}

type Puff = readonly [x: number, y: number, radius: number]
const around = (count: number, distance: number, radius: number, turn: number): Puff[] =>
  Array.from({ length: count }, (_, i) => [...place((i / count) * FULL + turn, distance), radius])

/** Round balls that melt into one body, seen from the middle. */
const puffs =
  (list: readonly Puff[], melt = 9): Edge =>
  (z) => {
    let sum = 0
    for (const [x, y, radius] of list) {
      const far = Math.hypot(x, y)
      const angle = Math.atan2(y, x)
      const inside = radius ** 2 - (far * Math.sin(z - angle)) ** 2
      const reach = far * Math.cos(z - angle) + Math.sqrt(Math.max(0, inside))
      if (inside > 0 && reach > 0) sum += Math.exp(melt * reach) * Math.min(1, (inside / radius ** 2) * 3)
    }
    return Math.log(sum + 1) / melt
  }

const bump = (z: number, at: number, width: number): number => Math.exp(-(((z - at) / width) ** 2))
const TOP = Math.PI * 1.5

const oval =
  (wide: number, high: number, square: number): Edge =>
  (z) =>
    ((Math.abs(Math.cos(z)) / wide) ** square + (Math.abs(Math.sin(z)) / high) ** square) ** (-1 / square)

interface MosaicForm {
  cells: number
  edge: Edge
}
const MOSAICS: Record<
  'bean' | 'flower' | 'cloud' | 'mushroom' | 'drop' | 'clover' | 'caterpillar' | 'sprout',
  MosaicForm
> = {
  bean: { cells: 26, edge: (z) => 0.86 * (1 + 0.1 * Math.cos(2 * z) - 0.22 * bump(z, TOP, 0.55)) },
  flower: { cells: 31, edge: puffs([[0, 0, 0.55], ...around(5, 0.56, 0.36, -Math.PI / 2)]) },
  cloud: {
    cells: 28,
    edge: puffs([
      [0, 0.1, 0.6],
      [-0.52, 0.16, 0.4],
      [0.52, 0.18, 0.4],
      [-0.2, -0.36, 0.42],
      [0.32, -0.28, 0.38],
    ]),
  },
  mushroom: {
    cells: 27,
    edge: puffs([
      [0, -0.2, 0.62],
      [-0.42, -0.12, 0.44],
      [0.42, -0.12, 0.44],
      [0, 0.42, 0.34],
      [0, 0.58, 0.3],
    ]),
  },
  drop: { cells: 24, edge: (z) => 0.78 * (1 + 0.36 * bump(z, TOP, 0.42) + 0.05 * Math.sin(z)) },
  clover: { cells: 30, edge: puffs([[0, 0, 0.42], ...around(4, 0.48, 0.42, Math.PI / 4)]) },
  caterpillar: {
    cells: 28,
    edge: puffs(
      [
        [0, -0.05, 0.46],
        [-0.42, 0.03, 0.43],
        [0.42, 0.03, 0.43],
        [-0.8, 0.08, 0.36],
        [0.8, 0.08, 0.36],
      ],
      14,
    ),
  },
  sprout: { cells: 26, edge: (z) => oval(1.16, 0.48, 2.6)(z) * (1 + 0.08 * Math.sin(2 * z + 0.5)) },
}

/** A clear skin, and under it cells that press against each other. Four big ones are the first cells. */
function createMosaic({ cells, edge }: MosaicForm, random: Random): OrganismPainter {
  // Every body is a little different, and so are the cells in it.
  const [size, turn, second, other] = [0.05 * random(), random() * FULL, 0.035 * random(), random() * FULL]
  const own: Edge = (z) => edge(z) * (1 + size * Math.sin(2 * z + turn) + second * Math.sin(3 * z + other))
  const count = cells - 3 + Math.floor(random() * 7)
  const sites = settle(outlineOf(own, 140), count, random).map((site) => ({
    ...site,
    tint: random() * 0.8,
    phase: random() * FULL,
  }))
  return (ctx, { main, deep, mothers }, time) => {
    const live: Edge = (z) =>
      own(z) * (1 + 0.014 * Math.sin(3 * z + time * 0.8) + 0.012 * Math.sin(2 * z - time * 0.6))
    paintGlow(ctx, ZERO, 1.3, main, 0.26)
    const skin = outlineOf((z) => live(z) + 0.085, 120)
    paintGlass(ctx, skin, ZERO, 1, main, { fill: 0.5, line: 0.011, edge: 0.75 })
    const moved = sites.map((site): Site & { tint: number; phase: number } => ({
      ...site,
      x: site.x + 0.012 * Math.sin(time * 0.7 + site.phase),
      y: site.y + 0.012 * Math.cos(time * 0.6 + site.phase),
    }))
    split(outlineOf(live, 140), moved, 0.016).forEach((part, i) => {
      const site = moved[i]
      const isMother = i < mothers.length
      const points = soften(part, isMother ? 0.06 : 0.04, 56)
      if (!site || points.length === 0) return
      const middle = middleOf(points)
      const { radius } = middle
      const colour = isMother ? (mothers[i] ?? mix(WARM, main, 0.12)) : mix(main, deep, site.tint)
      paintGlass(ctx, points, middle, radius * 1.2, colour, { fill: 1.45, line: 0.009, edge: 0.85 })
      const shine = 0.85 + 0.15 * Math.sin(time * 0.9 + site.phase)
      if (isMother) paintGlow(ctx, middle, radius * 1.3, LIGHT, 0.4 * shine)
      const nucleus = isMother ? NUCLEUS : mix(colour, '#FFFFFF', 0.3)
      paintBall(ctx, middle, radius * (isMother ? 0.36 : 0.27) * shine, nucleus, isMother ? 1 : 0.7)
    })
    paintShine(ctx, skin, ZERO, 0.7, 0.965)
  }
}

type Deep = readonly [x: number, y: number, z: number]
const GOLDEN = Math.PI * (3 - Math.sqrt(5))

/** Points that lie evenly on a ball. */
const onBall = (count: number, form: (point: Deep) => Deep): Deep[] =>
  Array.from({ length: count }, (_, i) => {
    const y = 1 - ((i + 0.5) / count) * 2
    const r = Math.sqrt(1 - y * y)
    return form([Math.cos(i * GOLDEN) * r, y, Math.sin(i * GOLDEN) * r])
  })

function ballForm(
  family: 'sphere' | 'pear' | 'pumpkin' | 'ringlet',
  random: Random,
): { points: Deep[]; inside: Puff[]; tilt: number } {
  const many = (from: number): number => from - 12 + Math.floor(random() * 25)
  const turn = random() * FULL
  switch (family) {
    case 'sphere':
      return {
        points: onBall(many(110), ([x, y, z]) => [x * 0.9, y * 0.9, z * 0.9]),
        inside: around(4, 0.36, 0.2, turn),
        tilt: 0.35,
      }
    case 'pear':
      return {
        points: onBall(many(110), ([x, y, z]) => {
          const wide = (0.66 + 0.2 * y - 0.05 * y * y) * 1.05
          return [x * wide, y * 0.98, z * wide]
        }),
        inside: [
          [0, -0.42, 0.15],
          [-0.27, 0.16, 0.2],
          [0.27, 0.2, 0.2],
          [0, 0.56, 0.2],
        ],
        tilt: 0.35,
      }
    case 'pumpkin': {
      const lobes = 5 + Math.floor(random() * 4)
      return {
        points: onBall(many(130), ([x, y, z]) => {
          const wide = 0.95 * (1 + 0.09 * Math.cos(lobes * Math.atan2(z, x)))
          return [x * wide, y * 0.74, z * wide]
        }),
        inside: around(4, 0.38, 0.19, turn).map(([x, y, r]) => [x * 1.15, y * 0.75, r]),
        tilt: 0.35,
      }
    }
    case 'ringlet': {
      const count = many(150)
      return {
        points: Array.from({ length: count }, (_, i) => {
          const r = 0.62 + 0.3 * Math.cos(i * GOLDEN)
          const along = (i / count) * FULL
          return [Math.cos(along) * r, 0.3 * Math.sin(i * GOLDEN), Math.sin(along) * r]
        }),
        inside: [],
        tilt: 0.95,
      }
    }
  }
}

/** A clear ball of small cells that hold each other by thin threads. The four first cells are inside. */
function createBall(family: 'sphere' | 'pear' | 'pumpkin' | 'ringlet', random: Random): OrganismPainter {
  const { points, inside, tilt } = ballForm(family, random)
  const links = points.flatMap((from, i) =>
    points
      .map((to, j) => ({ far: Math.hypot(from[0] - to[0], from[1] - to[1], from[2] - to[2]), j }))
      .sort((a, b) => a.far - b.far)
      .slice(1, 6)
      .filter(({ j }) => j > i)
      .map(({ j }): [number, number] => [i, j]),
  )
  // In a ring the four first cells are a part of the ring itself.
  const quarter = Math.floor(points.length / 4)
  const motherOf = (i: number): number =>
    inside.length === 0 && i % quarter === 1 ? Math.floor(i / quarter) : -1
  const [cosTilt, sinTilt] = [Math.cos(tilt), Math.sin(tilt)]

  return (ctx, { main, deep, mothers }, time) => {
    const [cos, sin] = [Math.cos(time * 0.22), Math.sin(time * 0.22)]
    const breath = 1 + 0.015 * Math.sin(time * 0.9)
    const seen = points.map(([x, y, z]): Deep => {
      const turned = -x * sin + z * cos
      return [
        (x * cos + z * sin) * breath,
        (y * cosTilt - turned * sinTilt) * breath,
        (y * sinTilt + turned * cosTilt) * breath,
      ]
    })
    const paintHalf = (isFront: boolean): void => {
      for (const [i, j] of links) {
        const [from, to] = [seen[i], seen[j]]
        if (!from || !to) continue
        const z = (from[2] + to[2]) / 2
        if (z > 0 !== isFront) continue
        const line: Point[] = [
          [from[0], from[1]],
          [to[0], to[1]],
        ]
        paintLine(ctx, line, withAlpha(main, 0.08 + 0.2 * Math.max(0, z + 0.4)), 0.008, true)
      }
      seen.forEach(([x, y, z], i) => {
        if (z > 0 !== isFront) return
        const near = (z + 1) / 2
        const mother = motherOf(i)
        if (mother >= 0 && mother < mothers.length) {
          paintGlow(ctx, { x, y }, 0.26, LIGHT, 0.4 * near)
          paintBall(ctx, { x, y }, 0.085 + 0.03 * near, mothers[mother] ?? WARM, 0.4 + 0.6 * near)
        } else paintBall(ctx, { x, y }, 0.034 + 0.04 * near, mix(deep, main, near), 0.25 + 0.75 * near)
      })
    }

    paintGlow(ctx, ZERO, 1.3, main, 0.26)
    paintHalf(false)
    inside.forEach(([homeX, homeY, r], i) => {
      const x = homeX + 0.03 * Math.sin(time * 0.5 + i * 2)
      const y = homeY + 0.03 * Math.cos(time * 0.45 + i)
      paintGlow(ctx, { x, y }, r * 2, LIGHT, 0.28)
      const edge = outlineOf((z) => r * (1 + 0.03 * Math.sin(3 * z + time + i)), 50)
      const round = edge.map(([u, v]): Point => [u + x, v + y])
      const colour = mothers[i] ?? mix(WARM, main, 0.15)
      paintGlass(ctx, round, { x, y }, r, colour, { fill: 1.3, line: 0.01, edge: 0.9 })
      for (let k = 0; k < 9; k++) {
        const [u, v] =
          k < 6 ? place((k / 6) * FULL + time * 0.2 + i, r * 0.62) : place((k / 3) * FULL + i, r * 0.24)
        paintBall(ctx, { x: x + u, y: y + v }, r * 0.17, mix(colour, '#FFD9A0', 0.6), 0.8)
      }
    })
    paintGlow(ctx, { x: -0.36, y: -0.4 }, 0.72, '#FFFFFF', inside.length ? 0.13 : 0.05)
    paintHalf(true)
  }
}

type JellyName = 'jellyfish' | 'dandelion' | 'slipper' | 'starlet'
/** The body, and where the four cells are in it. */
const JELLIES: Record<JellyName, { edge: Edge; cells: Puff }> = {
  jellyfish: {
    cells: [0, -0.24, 0.44],
    edge: puffs([
      [0, -0.2, 0.68],
      [-0.32, -0.02, 0.5],
      [0.32, -0.02, 0.5],
    ]),
  },
  dandelion: { cells: [0, 0, 0.42], edge: () => 0.6 },
  slipper: {
    cells: [0, 0, 0.42],
    edge: (z) => oval(0.98, 0.56, 2.3)(z) * (1 + 0.05 * Math.sin(2 * z + 0.6)),
  },
  starlet: { cells: [0, 0, 0.4], edge: puffs([[0, 0, 0.6], ...around(5, 0.6, 0.31, -Math.PI / 2)], 7) },
}
const FOUR: readonly Point[] = [
  [-0.42, -0.32],
  [-0.32, 0.42],
  [0.32, -0.42],
  [0.42, 0.32],
]

/** A soft clear body, and in it the four cells of the player. */
function createJelly(name: JellyName, random: Random): OrganismPainter {
  const { edge, cells } = JELLIES[name]
  const [size, turn] = [0.05 * random(), random() * FULL]
  const parts = random()
  const long = 0.85 + random() * 0.3
  const lights = 20 + Math.floor(random() * 12)
  return (ctx, colours, time) => {
    const { main, deep, mothers } = colours
    const live: Edge = (z) =>
      edge(z) *
      (1 +
        size * Math.sin(2 * z + turn) +
        0.015 * Math.sin(3 * z + time * 0.8) +
        0.02 * Math.sin(2 * z + time * 1.1))
    const body = outlineOf(live, 150)
    paintGlow(ctx, ZERO, 1.3, main, 0.26)
    if (name === 'jellyfish') paintRibbons(ctx, colours, 5 + Math.floor(parts * 3), long, time)
    if (name === 'dandelion') paintCrown(ctx, colours, 22 + Math.floor(parts * 12), long, time)
    if (name === 'slipper') paintCilia(ctx, body, main, time)
    paintGlass(ctx, body, ZERO, 0.95, main, { fill: 0.95, line: 0.014, edge: 0.9 })
    for (let i = 0; i < lights; i++) {
      const angle = (i / lights) * FULL
      const point = spot(place(angle, live(angle) - 0.085))
      paintBall(ctx, point, 0.026 + 0.012 * Math.sin(i * 2.1), mix(main, '#FFFFFF', 0.35), 0.75)
    }

    const [x, y, r] = cells
    paintGlow(ctx, { x, y }, r * 1.9, LIGHT, 0.35)
    const round = outlineOf((z) => r * (1 + 0.02 * Math.sin(2 * z + time)), 90)
    const sites = FOUR.map(([u, v], i): Site => ({
      x: u * r + 0.008 * Math.sin(time + i),
      y: v * r,
      weight: 0,
    }))
    split(round, sites, 0.016).forEach((part, i) => {
      const points = soften(part, 0.05, 60).map(([u, v]): Point => [u + x, v + y])
      const middle = middleOf(points)
      const { radius } = middle
      const plain = i % 3 ? mix(main, '#FFFFFF', 0.15) : mix(WARM, main, 0.15)
      const colour = mothers[i] ?? plain
      paintGlass(ctx, points, middle, radius * 1.2, colour, { fill: 1.5, line: 0.011, edge: 0.9 })
      paintBall(ctx, middle, radius * 0.38, NUCLEUS)
      for (let k = 0; k < 3; k++) {
        const [u, v] = place((k / 3) * FULL + i + time * 0.15, radius * 0.64)
        const bead = mix(colour, deep, 0.15)
        paintBall(ctx, { x: middle.x + u, y: middle.y + v }, radius * 0.13, mix(bead, '#FFFFFF', 0.4), 0.85)
      }
    })
    paintShine(ctx, body, ZERO, 0.7, 0.95)
  }
}

function paintRibbons(
  ctx: CanvasRenderingContext2D,
  { main, deep }: OrganismColours,
  count: number,
  long: number,
  time: number,
): void {
  for (let i = 0; i < count; i++) {
    const x = ((i + 0.5) / count - 0.5) * 1.26
    const reach = (i % 2 ? 0.62 : 0.8) * long
    const points = Array.from({ length: 22 }, (_, k): Point => {
      const part = k / 21
      return [x * (1 + part * 0.25) + Math.sin(part * 5 - time * 1.3 + i) * 0.07 * part, 0.32 + part * reach]
    })
    paintLine(ctx, points, withAlpha(i % 2 ? deep : main, 0.3), 0.1, true)
    paintLine(ctx, points, withAlpha(main, 0.65), 0.02, true)
    paintBall(ctx, spot(points.at(-1) ?? [0, 0]), 0.045, i % 2 ? '#FFD9A0' : main)
  }
}

function paintCrown(
  ctx: CanvasRenderingContext2D,
  { main, deep }: OrganismColours,
  count: number,
  long: number,
  time: number,
): void {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * FULL + Math.sin(time * 0.8 + i * 0.7) * 0.05
    const far = 0.58 + (0.32 + 0.07 * Math.sin(i * 2.3)) * long + 0.015 * Math.sin(time + i)
    const end = place(angle + 0.03 * Math.sin(time + i), far)
    paintLine(ctx, [place(angle, 0.58), end], withAlpha(main, 0.5), 0.014, true)
    paintBall(ctx, spot(end), 0.052 + 0.012 * Math.sin(i * 1.7), i % 3 ? mix(main, deep, 0.3) : '#FFD9A0')
  }
}

function paintCilia(
  ctx: CanvasRenderingContext2D,
  body: readonly Point[],
  colour: string,
  time: number,
): void {
  body.forEach(([x, y], i) => {
    if (i % 3 !== 0) return
    const [dx, dy] = place(Math.atan2(y, x) + 0.35 * Math.sin(time * 2.2 - i * 0.25), 0.12)
    paintLine(
      ctx,
      [
        [x, y],
        [x + dx, y + dy],
      ],
      withAlpha(colour, 0.6),
      0.013,
      true,
    )
  })
}
