/** How far the edge of a cell of radius 1 is at an angle. */
type Edge = (angle: number) => number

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

/** How big each cell is and how far it stands from the middle, for one, two, three and four cells. */
const GROUPS = [
  { radius: 140, distance: 0, angles: [0] },
  { radius: 96, distance: 0.9, angles: [Math.PI, 0] },
  { radius: 86, distance: 1.07, angles: [-Math.PI / 2, Math.PI / 6, (Math.PI * 5) / 6] },
  { radius: 80, distance: 1.29, angles: [-3, -1, 3, 1].map((part) => (part * Math.PI) / 4) },
] as const
export const MOST_CELLS = GROUPS.length

/** Two long cells lie one under the other. */
export const isPairUpright = (looks: readonly number[]): boolean =>
  looks.length === 2 && cellEdge(looks[0] ?? 0, 0) > 1.15

/** Where the cells of one creature stand around its middle. Wide cells stand further to the sides. */
export function groupShape(looks: readonly number[]): { places: CellPlace[]; radius: number; reach: number } {
  const group = GROUPS[Math.min(MOST_CELLS, Math.max(1, looks.length)) - 1] ?? GROUPS[0]
  const { radius, distance, angles } = group
  const turn = isPairUpright(looks) ? Math.PI / 2 : 0
  const places = angles.map((angle, i) => {
    const look = looks[i] ?? 0
    return {
      x: Math.cos(angle + turn) * radius * distance * cellEdge(look, 0),
      y: Math.sin(angle + turn) * radius * distance * cellEdge(look, Math.PI / 2),
    }
  })
  return { places, radius, reach: radius * (1 + distance) }
}
