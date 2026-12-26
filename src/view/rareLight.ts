import type { Random } from '../rules/random'
import { withAlpha } from './bubble'
import { FULL, middleOf, outlineOf, place, soften, type Edge, type Point } from './geometry'
import { mix, paintBall, paintGlass, paintGlow, paintLine, paintShine, trace } from './glass'
import {
  GOLDEN,
  LIGHT,
  NUCLEUS,
  WARM,
  ZERO,
  fourCells,
  pearl,
  range,
  sheen,
  spotOf,
  turned,
  type Deep,
} from './rareGlass'
import type { OrganismPainter } from './organismPicture'

/** Very rare organisms that are mostly light. */

/** A clear body with eight rows of tiny combs. Waves of colour run along them, as in a comb jelly. */
export function aurora(random: Random): OrganismPainter {
  const wide = 0.68 + random() * 0.1,
    high = 0.98,
    turn = random(),
    rows = 8
  const edge: Edge = (z) =>
    (1 / Math.hypot(Math.cos(z) / wide, Math.sin(z) / high)) * (1 + 0.05 * Math.sin(z))
  return (ctx, colours, time) => {
    const { main, deep } = colours
    paintGlow(ctx, ZERO, 1.4, main, 0.3)
    for (const side of [-1, 1]) {
      const line = range(34).map((k): Point => {
        const p = k / 33
        return [side * (0.2 + 0.28 * p) + Math.sin(p * 6 - time * 1.1 + side) * 0.1 * p, 0.82 + p * 0.6]
      })
      paintLine(ctx, line, withAlpha(sheen(main, 0.3 + time * 0.05), 0.5), 0.02, true)
      line.forEach((at, k) => {
        if (k >= 6 && k % 2 === 0)
          paintBall(ctx, spotOf(at), 0.022, sheen(main, k / 24 + time * 0.1, 0.8), 0.8)
      })
    }
    const body = outlineOf(
      (z) => edge(z) * (1 + 0.012 * Math.sin(3 * z + time) + 0.012 * Math.sin(2 * z - time * 0.8)),
      140,
    )
    paintGlass(ctx, body, ZERO, 0.95, main, { fill: 0.7, line: 0.014, edge: 0.85 })
    const drawRows = (front: boolean): void => {
      for (const r of range(rows)) {
        const a = ((r + 0.5) / rows) * FULL + time * 0.12 + turn
        const depth = Math.cos(a)
        if (depth > 0 !== front) continue
        range(27).forEach((k) => {
          const v = -0.86 + (k / 26) * 1.7
          const w = wide * Math.sqrt(Math.max(0, 1 - (v / high) ** 2)) * 0.95
          const x = Math.sin(a) * w,
            y = v
          const wave = 0.5 + 0.5 * Math.sin(time * 2.6 - k * 0.5 + r * 0.8)
          const half = 0.052 * (0.35 + 0.65 * Math.abs(depth)) * Math.sqrt(Math.max(0.1, 1 - (v / high) ** 2))
          paintLine(
            ctx,
            [
              [x - half, y],
              [x + half, y],
            ],
            withAlpha(
              pearl(k / 20 - time * 0.22 + r * 0.05),
              (front ? 0.35 : 0.12) + (front ? 0.65 : 0.2) * wave,
            ),
            0.03,
            true,
          )
        })
      }
    }
    drawRows(false)
    fourCells(
      ctx,
      colours,
      { x: 0, y: 0.05 + 0.02 * Math.sin(time * 0.7) },
      0.3,
      time,
      0.1 * Math.sin(time * 0.3),
    )
    drawRows(true)
    paintShine(ctx, body, ZERO, 0.75, 0.95)
    paintGlow(ctx, { x: 0, y: -0.86 }, 0.2, mix(deep, '#FFFFFF', 0.5), 0.5)
  }
}

/** A ball of glass rings, light and open, as in a radiolarian. Inside is a second small ball with the four cells. */
export function lantern(random: Random): OrganismPainter {
  const count = 38 + Math.floor(random() * 14),
    ring = 1.72 / Math.sqrt(count)
  const points = range(count).map((i): Deep => {
    const y = 1 - ((i + 0.5) / count) * 2,
      r = Math.sqrt(1 - y * y)
    return [Math.cos(i * GOLDEN) * r, y, Math.sin(i * GOLDEN) * r]
  })
  return (ctx, colours, time) => {
    const { main, deep } = colours
    const size = 0.93 * (1 + 0.012 * Math.sin(time * 0.8))
    paintGlow(ctx, ZERO, 1.35, main, 0.26)
    const seen = points.map((p) => turned(p, time * 0.2, 0.4))
    const half = (front: boolean): void => {
      seen.forEach(([x, y, z], i) => {
        if (z > 0 !== front) return
        const near = (z + 1) / 2
        const angle = Math.atan2(y, x),
          flat = Math.max(0.12, Math.abs(z))
        const colour = sheen(front ? main : deep, i / count + time * 0.05, 0.6)
        ctx.beginPath()
        ctx.ellipse(x * size, y * size, ring * flat, ring, angle, 0, FULL)
        if (front) {
          ctx.fillStyle = withAlpha(colour, 0.07)
          ctx.fill()
        }
        ctx.strokeStyle = withAlpha(colour, 0.16 + 0.74 * near * near)
        ctx.lineWidth = 0.018 + 0.022 * near
        ctx.stroke()
        if (front) {
          ctx.beginPath()
          ctx.ellipse(x * size, y * size, ring * flat * 0.93, ring * 0.93, angle, 2.6 - angle, 3.8 - angle)
          ctx.strokeStyle = `rgba(255,255,255,${0.55 * near})`
          ctx.lineWidth = 0.013
          ctx.stroke()
        }
      })
    }
    half(false)
    paintGlow(ctx, ZERO, 0.85, LIGHT, 0.3 + 0.08 * Math.sin(time * 1.1))
    fourCells(ctx, colours, ZERO, 0.36, time, time * 0.05)
    half(true)
    paintGlow(ctx, { x: -0.38, y: -0.42 }, 0.6, '#FFFFFF', 0.1)
  }
}

/** Three rows of clear petals that open and close slowly around the four cells. */
export function lotus(random: Random): OrganismPainter {
  const outer = 8 + Math.floor(random() * 3),
    start = random() * FULL
  const rows = [
    { n: outer, long: 1.02, wide: 0.27, from: 0.3 },
    { n: outer, long: 0.78, wide: 0.23, from: 0.24 },
    { n: outer - 2, long: 0.54, wide: 0.17, from: 0.18 },
  ]
  return (ctx, colours, time) => {
    const { main, deep } = colours
    paintGlow(ctx, ZERO, 1.4, main, 0.3)
    rows.forEach(({ n, long, wide, from }, row) => {
      const open = 1 + 0.045 * Math.sin(time * 0.7 - row * 0.7)
      for (const i of range(n)) {
        const angle = start + ((i + row / 2) / n) * FULL + time * 0.03 * (row % 2 ? -1 : 1)
        const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
        const reach = long * open
        const petal = range(36).map((k): Point => {
          const t = (k / 36) * FULL
          const along = (1 - Math.cos(t)) / 2
          const w = wide * Math.sin(t) * (0.45 + 0.75 * along) * (1 + 0.04 * Math.sin(time + i))
          const u = from * 0.5 + (reach - from * 0.5) * along
          return [u * cos - w * sin, u * sin + w * cos]
        })
        const middle = { x: cos * reach * 0.62, y: sin * reach * 0.62 }
        const colour = sheen(
          mix(main, deep, row === 0 ? 0.35 : 0),
          i / n + row * 0.2 + time * 0.03,
          0.42 + row * 0.12,
        )
        paintGlass(ctx, petal, middle, 0.42, colour, { fill: 0.72, line: 0.011, edge: 0.85 })
        for (const side of [-0.35, 0, 0.35]) {
          const vein = range(9).map((k): Point => {
            const p = 0.3 + (k / 8) * 0.55,
              w = side * wide * Math.sin(p * Math.PI) * 1.1
            const u = reach * p
            return [u * cos - w * sin, u * sin + w * cos]
          })
          paintLine(ctx, vein, withAlpha(mix(colour, '#FFFFFF', 0.4), 0.28), 0.008, true)
        }
        paintBall(
          ctx,
          { x: cos * reach * 0.9, y: sin * reach * 0.9 },
          0.024,
          mix(colour, '#FFFFFF', 0.5),
          0.6 + 0.4 * Math.sin(time * 1.3 + i * 1.7) ** 2,
        )
      }
    })
    fourCells(ctx, colours, ZERO, 0.27, time, time * 0.04)
  }
}

/** Hundreds of tiny cells turn around the four first ones. */
export function galaxy(random: Random): OrganismPainter {
  const arms = 2 + Math.floor(random() * 2),
    wind = 2.5 + random() * 0.8,
    mirror = random() < 0.5 ? -1 : 1
  const cells = range(260).map((i) => {
    const far = 0.24 + 0.78 * Math.sqrt((i + 0.5) / 260)
    const loose = (random() + random() + random() - 1.5) * 0.62
    return {
      far,
      angle: ((i % arms) / arms) * FULL + far * wind * 1.5 + loose * (0.6 + 0.4 * far),
      size: 0.014 + 0.03 * random() ** 2,
      phase: random() * FULL,
      lift: (random() - 0.5) * 0.1,
      tint: random(),
    }
  })
  return (ctx, colours, time) => {
    const { main, deep } = colours
    ctx.save()
    ctx.rotate(-0.32)
    ctx.scale(mirror, 1)
    ctx.save()
    ctx.scale(1, 0.68)
    paintGlow(ctx, ZERO, 1.35, main, 0.3)
    paintGlow(ctx, ZERO, 0.75, LIGHT, 0.32)
    for (const arm of range(arms)) {
      const line = range(40).map((k): Point => {
        const far = 0.2 + 0.78 * (k / 39)
        return place((arm / arms) * FULL + far * wind * 1.5 + time * 0.16, far)
      })
      for (const [w, a] of [
        [0.3, 0.07],
        [0.18, 0.09],
        [0.08, 0.12],
      ] as const)
        paintLine(ctx, line, withAlpha(sheen(main, arm / arms + 0.4 + time * 0.03, 0.6), a), w, true)
    }
    ctx.restore()
    for (const { far, angle, size, phase, lift, tint } of cells) {
      const [x, y] = place(angle + time * 0.16, far)
      const near = 0.75 + 0.35 * (y / 1)
      const light = 0.55 + 0.45 * Math.sin(time * 0.9 + phase)
      const colour =
        far < 0.42
          ? mix(LIGHT, main, tint * 0.6)
          : sheen(mix(main, deep, tint * 0.5), far * 0.9 + tint * 0.25 + time * 0.03, 0.55)
      paintBall(
        ctx,
        { x, y: y * 0.68 + lift * Math.sin(time * 0.5 + phase) },
        size * near * 1.2,
        colour,
        0.45 + 0.5 * light,
      )
    }
    ctx.restore()
    fourCells(ctx, colours, ZERO, 0.23, time, time * 0.16)
  }
}

/** One endless thread of cells, tied in a knot. The four first cells travel along it. */
export function knot(random: Random): OrganismPainter {
  const count = 132,
    shift = random(),
    tilt = 0.25 + random() * 0.3
  const at = (part: number): Deep => {
    const t = part * FULL
    return [
      (Math.sin(t) + 2 * Math.sin(2 * t)) * 0.31,
      (Math.cos(t) - 2 * Math.cos(2 * t)) * 0.31,
      -Math.sin(3 * t) * 0.34,
    ]
  }
  return (ctx, { main, deep, mothers }, time) => {
    paintGlow(ctx, ZERO, 1.35, main, 0.28)
    const go = time * 0.012
    const firsts = range(4).map((i) => (((i / 4 + go + shift) % 1) + 1) % 1)
    const beads = range(count).map((i) => {
      const part = i / count
      const [x, y, z] = turned(at(part), Math.sin(time * 0.17) * 0.55, tilt)
      const close = Math.min(...firsts.map((f) => Math.min(Math.abs(f - part), 1 - Math.abs(f - part))))
      return { x, y, z, part, close, swell: 1 + 0.16 * Math.sin(part * FULL * 6 - time * 1.4) }
    })
    const gold = firsts.map((part, i) => {
      const [x, y, z] = turned(at(part), Math.sin(time * 0.17) * 0.55, tilt)
      return { x, y, z: z + 0.03, gold: i }
    })
    for (const one of [...beads, ...gold].sort((a, b) => a.z - b.z)) {
      const near = Math.min(1, Math.max(0, one.z + 0.5))
      if ('gold' in one) {
        paintGlow(ctx, one, 0.34, LIGHT, 0.45)
        const round = outlineOf((a) => 0.165 * (1 + 0.03 * Math.sin(3 * a + time)), 40).map(
          ([u, v]): Point => [u + one.x, v + one.y],
        )
        paintGlass(ctx, round, one, 0.17, mothers[one.gold] ?? WARM, { fill: 1.7, line: 0.011, edge: 0.95 })
        paintBall(ctx, one, 0.065, NUCLEUS)
        continue
      }
      const colour = sheen(mix(deep, main, near), one.part * 2 + time * 0.04, 0.8)
      const r = (0.088 + 0.03 * near) * one.swell
      ctx.beginPath()
      ctx.arc(one.x, one.y, r, 0, FULL)
      ctx.fillStyle = withAlpha(mix(colour, '#0A2C40', 0.55), 0.35)
      ctx.fill()
      paintBall(ctx, one, r, colour, 0.5 + 0.5 * near)
    }
  }
}

/** Chambers that grow along a spiral, as in the shells of the smallest sea creatures. The four first ones are in the middle. */
export function shell(random: Random): OrganismPainter {
  const perTurn = 9 + Math.floor(random() * 3),
    grow = 0.125 + random() * 0.02,
    mirror = random() < 0.5 ? -1 : 1
  const count = Math.round(perTurn * 2.6)
  const radius = (a: number): number => 1.02 * Math.exp(-grow * a)
  return (ctx, { main, deep, mothers }, time) => {
    paintGlow(ctx, ZERO, 1.35, main, 0.28)
    ctx.save()
    ctx.scale(mirror, 1)
    ctx.translate(-0.1, 0.14)
    ctx.rotate(-0.5)
    const step = FULL / perTurn
    for (const i of range(count).reverse()) {
      const [from, to] = [i * step, (i + 1) * step]
      const breath = 1 + 0.012 * Math.sin(time * 0.9 - i * 0.35)
      const line = (k: (a: number) => number): Point[] =>
        range(9).map((n) => {
          const a = from + ((to - from) * n) / 8
          return place(-a, k(a) * breath)
        })
      const bulge = (a: number): number =>
        radius(a) * (1 + 0.1 * Math.sin(((a - from) / (to - from)) * Math.PI))
      const isFirst = i >= count - 4
      const inner = isFirst && i === count - 1 ? () => 0.02 : (a: number) => radius(a + FULL) * 1.05
      const points = soften([...line(bulge), ...line(inner).reverse()], 0.085 * radius(from) + 0.008, 60)
      const middle = middleOf(points)
      const wave = 0.5 + 0.5 * Math.sin(time * 1.1 - i * 0.42)
      const k = count - 1 - i
      const colour = isFirst
        ? (mothers[k] ?? WARM)
        : sheen(mix(main, deep, (i % 3) * 0.16), i / 14 + time * 0.03, 0.5)
      paintGlass(ctx, points, middle, middle.radius * 1.5, colour, {
        fill: 1.15 + 0.5 * wave,
        line: 0.012,
        edge: 0.95,
      })
      paintBall(
        ctx,
        middle,
        middle.radius * (isFirst ? 0.42 : 0.24),
        isFirst ? NUCLEUS : mix(colour, '#FFFFFF', 0.4),
        0.65 + 0.35 * wave,
      )
      if (isFirst) paintGlow(ctx, middle, 0.22, LIGHT, 0.35)
    }
    ctx.restore()
  }
}

/** A thin living veil. Waves run along its soft edge, and its light changes with every fold. */
export function veil(random: Random): OrganismPainter {
  const phase = random() * FULL,
    folds = 15 + random() * 5,
    lean = random() < 0.5 ? -1 : 1
  return (ctx, { main, deep, mothers }, time) => {
    paintGlow(ctx, ZERO, 1.4, main, 0.28)
    const n = 60,
      lanes = 8
    const spineY = (s: number): number => lean * 0.17 * Math.sin(s * 2.3 + time * 0.5 + phase)
    const fold = (s: number, v: number): number =>
      Math.sin(s * folds * 0.5 + Math.sign(v) * 0.9 - time * 1.5 + phase)
    const point = (k: number, lane: number): Point => {
      const s = (k / n) * 2 - 1,
        v = (lane / lanes) * 2 - 1
      const wide = 0.62 * Math.sqrt(Math.max(0, 1 - Math.abs(s) ** 3))
      const ruffle = Math.abs(v) ** 2.2 * fold(s, v)
      return [
        s * 1.12 + ruffle * 0.035 * Math.min(1, wide * 2),
        spineY(s) + v * wide * (1 + 0.17 * ruffle * Math.min(1, wide * 2.4)),
      ]
    }
    for (const lane of range(lanes))
      for (const k of range(n)) {
        const s = (k / n) * 2 - 1,
          v = ((lane + 0.5) / lanes) * 2 - 1,
          far = Math.abs(v)
        const light = 0.5 + 0.5 * Math.cos(s * folds * 0.5 + Math.sign(v) * 0.9 - time * 1.5 + phase) * far
        const colour = sheen(mix(main, deep, 1 - light), far * 0.55 + s * 0.35 + time * 0.04, 0.3 + 0.5 * far)
        trace(ctx, [point(k, lane), point(k + 1.05, lane), point(k + 1.05, lane + 1), point(k, lane + 1)])
        ctx.fillStyle = withAlpha(mix(colour, '#FFFFFF', 0.5 * light ** 4), 0.16 + 0.3 * light)
        ctx.fill()
      }
    for (const lane of [0, 1, lanes - 1, lanes]) {
      const isEdge = lane === 0 || lane === lanes
      const line = range(n + 1).map((k) => point(k, lane))
      for (const k of range(n / 6))
        paintLine(
          ctx,
          line.slice(k * 6, k * 6 + 7),
          withAlpha(mix(pearl(k / 10 + time * 0.08), '#FFFFFF', 0.2), isEdge ? 0.95 : 0.3),
          isEdge ? 0.022 : 0.009,
          true,
        )
    }
    for (const side of [-1, 1])
      range(16).forEach((k) => {
        const s = -0.84 + (k / 15) * 1.68,
          wide = 0.62 * Math.sqrt(Math.max(0, 1 - Math.abs(s) ** 3))
        paintBall(
          ctx,
          { x: s * 1.12, y: spineY(s) + side * wide * 0.5 },
          0.017 + 0.008 * Math.sin(k * 2 + time),
          pearl(k / 16 + time * 0.05),
          0.75,
        )
      })
    range(4).forEach((i) => {
      const s = -0.5 + i * 0.333,
        spot = { x: s * 1.12, y: spineY(s) }
      paintGlow(ctx, spot, 0.32, LIGHT, 0.45)
      const round = outlineOf((a) => 0.13 * (1 + 0.03 * Math.sin(3 * a + time + i)), 40).map(
        ([u, v]): Point => [u + spot.x, v + spot.y],
      )
      paintGlass(ctx, round, spot, 0.13, mothers[i] ?? WARM, { fill: 1.7, line: 0.01, edge: 0.95 })
      paintBall(ctx, spot, 0.052, NUCLEUS)
    })
  }
}

/** Every one of the four cells grows its own branches. The tips light up one after another. */
export function coral(random: Random): OrganismPainter {
  interface Twig {
    angle: number
    long: number
    twigs: Twig[]
    phase: number
  }
  const grow = (level: number, angle: number, long: number): Twig => ({
    angle,
    long,
    phase: random() * FULL,
    twigs:
      level === 0
        ? []
        : range(level === 3 ? 3 : 2).map((i, _, { length }) =>
            grow(
              level - 1,
              (i - (length - 1) / 2) * (level === 3 ? 0.78 : 0.72) + (random() - 0.5) * 0.24,
              long * (0.74 + random() * 0.14),
            ),
          ),
  })
  const trunks = range(4).map((i) => grow(3, (i / 4) * FULL + 0.65, 0.27))
  return (ctx, colours, time) => {
    const { main, deep } = colours
    paintGlow(ctx, ZERO, 1.4, main, 0.28)
    const tips: [Point, number, number][] = []
    const paint = (twig: Twig, from: Point, before: number, level: number): void => {
      const angle = before + twig.angle + 0.05 * Math.sin(time * 0.8 + twig.phase) * (4 - level)
      const [dx, dy] = place(angle, twig.long)
      const to: Point = [from[0] + dx, from[1] + dy]
      const far = Math.hypot(...to)
      const colour = sheen(mix(deep, main, far), far * 0.8 + twig.phase * 0.03 - time * 0.05, 0.3 + 0.4 * far)
      const wide = [0.036, 0.054, 0.078][level] ?? 0.11
      const line = [from, [from[0] + dx * 0.5 - dy * 0.06, from[1] + dy * 0.5 + dx * 0.06] as Point, to]
      paintLine(ctx, line, withAlpha(colour, 0.34), wide, true)
      paintLine(ctx, line, withAlpha(mix(colour, '#FFFFFF', 0.45), 0.75), wide * 0.24, true)
      paintBall(ctx, { x: to[0], y: to[1] }, wide * 0.62, colour, 0.75)
      for (const next of twig.twigs) paint(next, to, angle, level - 1)
      if (level === 0) tips.push([to, twig.phase, far])
    }
    for (const trunk of trunks) paint(trunk, place(trunk.angle, 0.12), 0, 3)
    for (const [[x, y], phase, far] of tips) {
      const light = Math.max(0, Math.sin(time * 1.2 - far * 3 + phase * 0.35)) ** 2
      const colour = sheen(main, far + phase * 0.05, 0.75)
      paintGlow(ctx, { x, y }, 0.15, colour, 0.2 + 0.5 * light)
      paintBall(ctx, { x, y }, 0.044 + 0.012 * light, mix(colour, '#FFFFFF', 0.4 * light))
    }
    fourCells(ctx, colours, ZERO, 0.27, time, 0)
  }
}
