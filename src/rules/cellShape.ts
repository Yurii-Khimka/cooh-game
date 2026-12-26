import { ORGANISM } from './balance'

/** How far the edge of a cell of radius 1 is at an angle. */
export type Edge = (angle: number) => number

const wave: Edge = (z) => 0.02 * Math.sin(2 * z) + 0.016 * Math.sin(3 * z) + 0.01 * Math.sin(5 * z)

const oval =
  (wide: number, high: number, square: number): Edge =>
  (z) =>
    ((Math.abs(Math.cos(z)) / wide) ** square + (Math.abs(Math.sin(z)) / high) ** square) ** (-1 / square)

function honeycomb(z: number): number {
  const sixth = (Math.PI * 2) / 6
  return Math.cos(Math.PI / 6) / Math.cos((((z % sixth) + sixth) % sixth) - Math.PI / 6)
}

/** The ten outlines. Things cling to the membrane itself, so the rules know them too. */
const EDGES: readonly Edge[] = [
  (z) => 1 + wave(z) * 1.4,
  (z) => 0.86 * oval(1.1, 0.9, 2)(z) + wave(z),
  (z) => 0.82 + 0.12 * Math.sin(3 * z) + 0.08 * Math.sin(5 * z + 1) + wave(z),
  (z) => oval(1.3, 0.62, 4)(z) * 0.98 + wave(z) * 0.6,
  (z) => 0.837 * honeycomb(z) + 0.08 + wave(z) * 0.6,
  (z) => 0.95 + wave(z) * 0.5,
  (z) => 0.74 + wave(z),
  (z) => 0.88 + 0.045 * Math.cos(18 * z) + wave(z),
  (z) => oval(1.12, 0.86, 2)(z) * 0.96 + wave(z) * 0.3,
  (z) => 0.8 + 0.1 * Math.sin(z + Math.PI) + wave(z),
]

export const cellEdge = (look: number, angle: number): number => EDGES[look]?.(angle) ?? 1

export interface CellPlace {
  x: number
  y: number
}

/** How divided cells stand: like bricks, like a young embryo in a clear shell, or in a row. */
export const LAYOUTS = ['brick', 'embryo', 'thread'] as const
export type Layout = (typeof LAYOUTS)[number]

/** The common outline of all cells: half width, half height, and how square it is. The middles of the cells share it between them. */
export interface GroupShape {
  wide: number
  high: number
  square: number
  places: readonly CellPlace[]
}

const group = (
  wide: number,
  high: number,
  square: number,
  ...places: (readonly [number, number])[]
): GroupShape => ({
  wide,
  high,
  square,
  places: places.map(([x, y]) => ({ x, y })),
})

/** One unit of the shapes below, in pixels: cells are as big as an organism (D-72). */
export const GROUP_UNIT = ORGANISM.radius
/** The clear shell of an embryo stands so far from its cells. */
export const SHELL = 0.1

/** For one, two, three and four cells. The two halves of a cell always have numbers next to each other. */
export const GROUPS: Record<Layout, readonly [GroupShape, GroupShape, GroupShape, GroupShape]> = {
  brick: [
    group(0.86, 0.82, 2.2, [0, 0]),
    group(1.02, 0.66, 3.6, [-0.5, 0], [0.5, 0.02]),
    group(1.02, 0.84, 4, [-0.5, 0.02], [0.44, -0.4], [0.52, 0.44]),
    group(1.02, 0.88, 4.2, [-0.44, -0.43], [-0.58, 0.45], [0.58, -0.45], [0.44, 0.43]),
  ],
  embryo: [
    group(0.82, 0.82, 2, [0, 0]),
    group(0.86, 0.82, 2.1, [-0.4, 0], [0.4, 0]),
    group(0.88, 0.86, 2.1, [-0.42, 0.02], [0.32, -0.42], [0.4, 0.4]),
    group(0.88, 0.88, 2.2, [-0.42, -0.32], [-0.32, 0.42], [0.32, -0.42], [0.42, 0.32]),
  ],
  thread: [
    group(0.84, 0.8, 2.2, [0, 0]),
    group(0.88, 0.52, 3.6, [-0.44, 0], [0.44, 0]),
    group(1.05, 0.47, 5, [-0.7, 0], [0, 0], [0.7, 0]),
    group(1.15, 0.42, 6, [-0.865, 0], [-0.288, 0], [0.288, 0], [0.865, 0]),
  ],
}
export const MOST_CELLS = GROUPS.brick.length
const ONE_RADIUS = ORGANISM.radius

/** The outline of a group, for its unit of 1. */
export const groupEdge =
  ({ wide, high, square }: Omit<GroupShape, 'places'>): Edge =>
  (angle) =>
    ((Math.abs(Math.cos(angle)) / wide) ** square + (Math.abs(Math.sin(angle)) / high) ** square) **
    (-1 / square)

/** The body of one creature in pixels: its edge, the middles of its cells, and how far it reaches. */
export interface CreatureBody {
  edge: Edge
  places: readonly CellPlace[]
  reach: number
}

const single = EDGES.map((edge): CreatureBody => ({
  edge: (angle) => ONE_RADIUS * edge(angle),
  places: [{ x: 0, y: 0 }],
  reach: ONE_RADIUS,
}))

const bodies = Object.fromEntries(
  LAYOUTS.map((layout) => [
    layout,
    GROUPS[layout].map((shape): CreatureBody => {
      const edge = groupEdge(shape)
      const extra = layout === 'embryo' ? SHELL : 0
      return {
        edge: (angle) => GROUP_UNIT * (edge(angle) + extra),
        places: shape.places.map(({ x, y }) => ({ x: x * GROUP_UNIT, y: y * GROUP_UNIT })),
        reach: GROUP_UNIT * (Math.max(shape.wide, shape.high) + extra),
      }
    }),
  ]),
) as Record<Layout, CreatureBody[]>

const ROUND: CreatureBody = { edge: () => ONE_RADIUS, places: [{ x: 0, y: 0 }], reach: ONE_RADIUS }

/** One cell has its own outline; two or more share one. */
export function bodyOf(look: number, layout: Layout, count: number): CreatureBody {
  return (count > 1 ? bodies[layout][Math.min(count, MOST_CELLS) - 1] : single[look]) ?? ROUND
}
