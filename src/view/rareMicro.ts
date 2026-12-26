import type { Random } from '../rules/random'
import { withAlpha } from './bubble'
import { FULL, outlineOf, place, soften, type Edge, type Point } from './geometry'
import { mix, paintBall, paintGlass, paintGlow, paintLine, paintShine, trace } from './glass'
import {
  ZERO,
  fourCells,
  oneCell,
  pearl,
  range,
  sheen,
  smooth,
  spotOf,
  tube,
  turned,
  type Deep,
} from './rareGlass'
import type { OrganismColours, OrganismPainter } from './organismPicture'

/** Very rare organisms after real small life. No eyes, nothing sharp. */

/** Where the legs grow, and how far each one leans. */
const LEGS = [
  { p: 0.27, turn: 0.34 },
  { p: 0.46, turn: 0.12 },
  { p: 0.65, turn: -0.1 },
  { p: 0.85, turn: -0.46 },
]

/** A water bear: a soft plump body of four parts, a first cell in each, and eight little legs that paddle slowly. No eyes. */
export function waterBear(random: Random): OrganismPainter {
  const plump = 0.95 + random() * 0.12,
    mirror = random() < 0.5 ? -1 : 1,
    spots = range(34).map(() => [random(), random(), random()] as const)
  return (ctx, { main, deep, mothers }, time) => {
    paintGlow(ctx, ZERO, 1.4, main, 0.28)
    ctx.save()
    ctx.scale(mirror, 1)
    ctx.translate(-0.02, -0.06)
    const breath = 1 + 0.015 * Math.sin(time * 1.1)
    const spine = (p: number): Point => [
      -0.92 + 1.84 * p,
      0.05 - 0.2 * Math.sin(p * Math.PI * 0.9 + 0.2) + 0.02 * Math.sin(time * 0.8 + p * 3),
    ]
    const half = (p: number): number =>
      plump *
      breath *
      0.39 *
      Math.min(1, Math.sqrt(Math.max(0, 1 - ((p - 0.5) / 0.505) ** 2)) * 1.12) *
      (1 + 0.075 * Math.cos((p - 0.125) * FULL * 4)) *
      (p < 0.22 ? 0.74 + 1.18 * p : 1)
    const legs = (front: boolean): void => {
      LEGS.forEach(({ p, turn }, i) => {
        const [x, y] = spine(p),
          step = time * 1.5 + i * 1.5 + (front ? 0 : Math.PI)
        const from: Point = [x + (front ? 0 : 0.09), y + half(p) * 0.66]
        const lean = turn + 0.17 * Math.sin(step),
          long = 0.4 - 0.035 * Math.max(0, Math.cos(step))
        const leg = smooth(
          tube(
            range(12).map((k): Point => {
              const q = k / 11,
                w = q * long,
                u = 0.05 * Math.sin(q * Math.PI),
                a = lean * (0.5 + q * 0.5)
              return [
                from[0] + u * Math.cos(a) - w * Math.sin(a),
                from[1] + u * Math.sin(a) + w * Math.cos(a),
              ]
            }),
            (q) => 0.125 - 0.055 * q,
          ),
          0.05,
          60,
        )
        const colour = sheen(front ? main : deep, i / 5 + time * 0.03, 0.4),
          end: Point = [from[0] - long * Math.sin(lean), from[1] + long * Math.cos(lean)]
        for (const toe of [-1, 0, 1])
          paintBall(
            ctx,
            { x: end[0] + toe * 0.042, y: end[1] - 0.004 - Math.abs(toe) * 0.012 },
            0.026,
            mix(colour, '#FFFFFF', 0.3),
            front ? 0.95 : 0.35,
          )
        paintGlass(ctx, leg, { x: from[0], y: from[1] + 0.12 }, 0.2, colour, {
          fill: front ? 1.15 : 0.45,
          line: 0.011,
          edge: front ? 0.85 : 0.3,
        })
      })
    }
    legs(false)
    const line = range(41).map((k) => spine(k / 40))
    const body = smooth(tube(line, half), 0.045, 190)
    paintGlass(ctx, body, { x: 0, y: -0.1 }, 0.85, main, { fill: 1.05, line: 0.014, edge: 0.95 })
    // The mouth is only a soft little tube.
    const [mx, my] = spine(0)
    paintGlass(
      ctx,
      outlineOf(() => 0.07, 30).map(([u, v]): Point => [u * 0.8 + mx + 0.015, v + my + 0.015]),
      { x: mx, y: my },
      0.08,
      sheen(main, 0.5, 0.5),
      { fill: 1.2, line: 0.01, edge: 0.8 },
    )
    for (const p of [0.21, 0.385, 0.575, 0.765]) {
      const [x, y] = spine(p),
        h = half(p) * 0.9
      paintLine(
        ctx,
        range(13).map((k): Point => {
          const v = (k / 12) * 2 - 1
          return [x + 0.055 * (1 - v * v), y + v * h]
        }),
        withAlpha(sheen(main, p + time * 0.04, 0.8), 0.45),
        0.016,
        true,
      )
    }
    for (const [a, b, c] of spots) {
      const p = 0.1 + 0.82 * a,
        [x, y] = spine(p)
      paintBall(
        ctx,
        { x, y: y + (b * 2 - 1) * half(p) * 0.76 },
        0.012 + 0.016 * c,
        pearl(a + time * 0.05),
        0.5 + 0.35 * Math.sin(time + c * 9),
      )
    }
    ;[0.3, 0.48, 0.67, 0.85].forEach((p, i) => {
      const [x, y] = spine(p)
      oneCell(
        ctx,
        mothers[i],
        { x, y: y - 0.03 + 0.012 * Math.sin(time * 0.7 + i) },
        i === 3 ? 0.105 : 0.125,
        time + i,
      )
    })
    legs(true)
    paintShine(ctx, body, { x: 0, y: -0.1 }, 0.7, 0.93)
    ctx.restore()
  }
}

/** A row of soft hairs with a wave that runs along them. */
function hairs(
  ctx: CanvasRenderingContext2D,
  points: readonly (readonly [Point, number])[],
  long: number,
  colour: (k: number) => string,
  time: number,
): void {
  points.forEach(([[x, y], angle], k) => {
    const wave = Math.sin(time * 4 - k * 0.55),
      [dx, dy] = place(angle + 0.4 * wave, long * (0.85 + 0.15 * wave)),
      [bx, by] = place(angle, long * 0.5)
    paintLine(
      ctx,
      [
        [x, y],
        [x + bx, y + by],
        [x + dx, y + dy],
      ],
      withAlpha(colour(k), 0.55 + 0.35 * wave),
      0.014,
      true,
    )
  })
}

/** A wheel animal: a clear vase with a wide crown of moving hairs, and a thin foot. */
export function wheel(random: Random): OrganismPainter {
  const wide = 0.36 + random() * 0.05,
    bend = (random() - 0.5) * 0.3
  return (ctx, colours, time) => {
    const { main, deep } = colours
    paintGlow(ctx, ZERO, 1.35, main, 0.28)
    const lean = (p: number): number => bend * (p - 0.4) + 0.05 * Math.sin(time * 0.7) * p * p
    const foot = range(16).map((k): Point => {
      const p = k / 15
      return [lean(0.5 + p * 0.6) + 0.07 * Math.sin(p * 4 + time * 1.2) * p, 0.42 + p * 0.55]
    })
    paintGlass(
      ctx,
      smooth(
        tube(foot, (p) => 0.13 - 0.085 * p),
        0.03,
        70,
      ),
      { x: 0, y: 0.6 },
      0.3,
      sheen(deep, 0.7, 0.4),
      { fill: 1, line: 0.011, edge: 0.8 },
    )
    const end = foot.at(-1) ?? [0, 1]
    for (const side of [-1, 1])
      paintLine(
        ctx,
        [end, [end[0] + side * 0.035, end[1] + 0.06], [end[0] + side * 0.09, end[1] + 0.13]],
        withAlpha(main, 0.85),
        0.026,
        true,
      )
    const top = -0.56
    const line = range(31).map((k): Point => {
      const p = k / 30
      return [lean(p), top + p * 1.06]
    })
    const body = smooth(
      tube(
        line,
        (p) =>
          (p < 0.22
            ? 0.4 - 0.75 * p + 1.1 * p * p
            : 0.29 + (wide - 0.24) * 1.25 * Math.sin(((p - 0.22) / 0.78) * Math.PI)) *
          (1 - (0.62 * Math.max(0, p - 0.72)) / 0.28),
      ),
      0.05,
      150,
    )
    paintGlass(ctx, body, { x: 0, y: 0 }, 0.75, main, { fill: 0.95, line: 0.014, edge: 0.9 })
    // The crown is one wide wavy ring, so it never looks like two eyes.
    const ring = (a: number): Point => [
      lean(0) + Math.cos(a) * 0.56,
      top - 0.02 + Math.sin(a) * 0.13 + 0.05 * Math.cos(2 * a),
    ]
    const crown = range(80).map((k) => ring((k / 80) * FULL))
    const along = (from: number, to: number, n: number) =>
      range(n).map((k) => {
        const a = from + ((to - from) * k) / (n - 1)
        return [ring(a), Math.atan2(-0.75 + 0.1 * Math.sin(a), Math.cos(a) * 0.9)] as const
      })
    hairs(ctx, along(Math.PI, FULL, 34), 0.19, (k) => pearl(k / 34 + time * 0.1), time)
    paintGlass(ctx, crown, { x: 0, y: top }, 0.55, sheen(main, 0.2 + time * 0.04, 0.6), {
      fill: 1.05,
      line: 0.014,
      edge: 0.95,
    })
    hairs(ctx, along(Math.PI, 0, 34), 0.16, (k) => pearl(0.5 + k / 34 + time * 0.1), time + 2)
    for (const p of [0.34, 0.5, 0.66, 0.82]) {
      const y = top + p * 1.06,
        w = 0.27
      paintLine(
        ctx,
        range(11).map((k): Point => {
          const v = (k / 10) * 2 - 1
          return [lean(p) + v * w * (1.1 - Math.abs(p - 0.5)), y + 0.05 * (1 - v * v)]
        }),
        withAlpha(sheen(main, p, 0.7), 0.28),
        0.011,
        true,
      )
    }
    fourCells(ctx, colours, { x: lean(0.5), y: 0.04 }, 0.25, time, 0.1 * Math.sin(time * 0.4))
    paintShine(ctx, body, ZERO, 0.6, 0.92)
  }
}

/** A trumpet animal. It stretches slowly, and the four first cells lie in it like beads on a string. */
export function trumpet(random: Random): OrganismPainter {
  const bend = (random() < 0.5 ? -1 : 1) * (0.2 + random() * 0.16),
    stripes = 9
  return (ctx, { main, deep, mothers }, time) => {
    paintGlow(ctx, ZERO, 1.35, main, 0.28)
    const long = 1 + 0.045 * Math.sin(time * 0.6)
    const spine = (p: number): Point => [
      bend * (1 - Math.cos(p * 3.4)) * 0.8 + 0.05 * Math.sin(time * 0.7 + p * 2) * (1 - p) - bend * 0.75,
      (-0.72 + p * 1.66) * long,
    ]
    const half = (p: number): number => 0.05 + 0.24 * (1 - p) ** 0.9 + 0.31 * Math.exp(-p * 7.5)
    const line = range(51).map((k) => spine(k / 50))
    const body = smooth(tube(line, half), 0.025, 170)
    const [tx, ty] = spine(0),
      w = half(0),
      lean = 0
    const ring = (a: number, r = 1): Point => {
      const [u, v] = [Math.cos(a) * w * r, Math.sin(a) * 0.17 * r]
      return [tx + u * Math.cos(lean) - v * Math.sin(lean), ty + u * Math.sin(lean) + v * Math.cos(lean)]
    }
    const crown = (from: number, to: number) =>
      range(36).map((k) => {
        const a = from + ((to - from) * k) / 35
        return [ring(a), Math.atan2(-0.6 + 0.25 * Math.sin(a), Math.cos(a))] as const
      })
    hairs(ctx, crown(Math.PI, FULL), 0.17, (k) => pearl(k / 36 + time * 0.1), time)
    paintGlass(ctx, body, { x: tx * 0.5, y: -0.2 }, 0.9, main, { fill: 1, line: 0.013, edge: 0.9 })
    for (const s of range(stripes)) {
      const v = ((s + 0.5) / stripes) * 2 - 1
      const row = range(41).map((k): Point => {
        const p = 0.02 + (k / 40) * 0.95,
          [x, y] = spine(p)
        return [x + v * half(p) * 0.94, y + 0.1 * (1 - v * v) * Math.exp(-p * 8)]
      })
      paintLine(ctx, row, withAlpha(sheen(deep, s / stripes + time * 0.05, 0.75), 0.42), 0.014, true)
    }
    paintGlass(
      ctx,
      range(70).map((k) => ring((k / 70) * FULL)),
      { x: tx, y: ty },
      w,
      sheen(main, 0.6 + time * 0.04, 0.6),
      { fill: 1, line: 0.015, edge: 0.95 },
    )
    paintLine(
      ctx,
      range(40).map((k) => {
        const p = k / 39
        return ring(Math.PI * 0.2 + p * FULL * 1.15, 0.85 - 0.6 * p)
      }),
      withAlpha(pearl(time * 0.06), 0.55),
      0.016,
      true,
    )
    hairs(ctx, crown(Math.PI, 0), 0.14, (k) => pearl(0.5 + k / 36 + time * 0.1), time + 2)
    ;[0.24, 0.39, 0.53, 0.66].forEach((p, i) => {
      const [x, y] = spine(p)
      oneCell(ctx, mothers[i], { x: x + 0.02 * Math.sin(time * 0.6 + i), y }, 0.125 - i * 0.015, time + i)
    })
    paintBall(ctx, { x: spine(1)[0], y: spine(1)[1] }, 0.07, sheen(main, 0.3, 0.5), 0.9)
  }
}

/** Four bells on thin springs that grow from one place. From time to time a spring pulls its bell back. */
export function bells(random: Random): OrganismPainter {
  const set = (
    [
      [-0.72, -0.05],
      [-0.3, -0.58],
      [0.32, -0.5],
      [0.76, 0.08],
    ] as const
  ).map(([x, y]) => ({
    x: x + (random() - 0.5) * 0.1,
    y: y + (random() - 0.5) * 0.12,
    phase: random() * 9,
    period: 7 + random() * 4,
  }))
  return (ctx, { main, deep, mothers }, time) => {
    paintGlow(ctx, ZERO, 1.4, main, 0.28)
    const root: Point = [0.02, 0.95]
    set.forEach(({ x, y, phase, period }, i) => {
      const t = ((time + phase) % period) / period
      const pull = t > 0.86 ? Math.sin(((t - 0.86) / 0.14) * Math.PI) ** 0.6 : 0
      const at = {
        x: x + 0.03 * Math.sin(time * 0.6 + phase) - (x - root[0]) * 0.34 * pull,
        y: y + 0.025 * Math.cos(time * 0.5 + phase) + (root[1] - y) * 0.34 * pull,
      }
      const line = range(61).map((k): Point => {
        const p = k / 60,
          coil = Math.sin(p * FULL * 7) * (0.012 + 0.05 * pull) * Math.sin(p * Math.PI)
        return [root[0] + (at.x - root[0]) * p ** 1.5 + coil, root[1] + (at.y + 0.2 - root[1]) * p]
      })
      paintLine(ctx, line, withAlpha(main, 0.25), 0.04, true)
      paintLine(ctx, line, withAlpha(sheen(main, i / 4 + time * 0.05, 0.7), 0.9), 0.015, true)
      const tilt = (at.x - root[0]) * 0.55 + 0.05 * Math.sin(time * 0.8 + phase)
      ctx.save()
      ctx.translate(at.x, at.y)
      ctx.rotate(tilt)
      ctx.scale(1, 1 - 0.15 * pull)
      const rim = 0.29 * (1 - 0.45 * pull)
      const cup = range(31).map((k): Point => [0, -0.23 + (k / 30) * 0.47])
      const colour = sheen(mix(main, deep, i * 0.12), i / 4 + time * 0.03, 0.45)
      const crown = (from: number, to: number) =>
        range(20).map((k) => {
          const a = from + ((to - from) * k) / 19
          return [
            [Math.cos(a) * rim, -0.23 + Math.sin(a) * 0.075] as Point,
            Math.atan2(-0.8, Math.cos(a) * 0.9),
          ] as const
        })
      hairs(ctx, crown(Math.PI, FULL), 0.12 * (1 - pull), (k) => pearl(k / 20 + time * 0.1), time + i)
      const body = smooth(
        tube(cup, (p) => (rim - 0.05 * Math.sin(p * 5)) * Math.sqrt(Math.max(0, 1 - p ** 2.6)) + 0.012),
        0.03,
        90,
      )
      paintGlass(ctx, body, ZERO, 0.32, colour, { fill: 1.15, line: 0.012, edge: 0.92 })
      paintGlass(
        ctx,
        range(40).map((k): Point => [
          Math.cos((k / 40) * FULL) * rim,
          -0.23 + Math.sin((k / 40) * FULL) * 0.075,
        ]),
        { x: 0, y: -0.23 },
        rim,
        sheen(main, 0.5 + i / 4, 0.6),
        { fill: 1, line: 0.012, edge: 0.95 },
      )
      hairs(ctx, crown(Math.PI, 0), 0.1 * (1 - pull), (k) => pearl(0.5 + k / 20 + time * 0.1), time + 2 + i)
      oneCell(ctx, mothers[i], { x: 0, y: 0.015 }, 0.105, time + i)
      ctx.restore()
    })
    paintBall(ctx, { x: root[0], y: root[1] }, 0.075, sheen(main, 0.4, 0.5))
  }
}

/** A clear thread of four long cells, and in it ribbons that wind around like a screw. */
export function spiral(random: Random): OrganismPainter {
  const turns = 1.25 + random() * 0.5,
    lean = -0.3 + random() * 0.6
  return (ctx, { main, deep, mothers }, time) => {
    paintGlow(ctx, ZERO, 1.4, main, 0.28)
    ctx.save()
    ctx.rotate(lean)
    const long = 0.585,
      thick = 0.33
    const lift = (x: number): number => 0.09 * Math.sin(x * 2.2 + time * 0.6)
    for (const i of range(4)) {
      const x0 = (i - 2) * long
      const wall = smooth(
        [
          ...range(13).map((k): Point => {
            const x = x0 + 0.012 + (k / 12) * (long - 0.024)
            return [x, lift(x) - thick]
          }),
          ...range(13).map((k): Point => {
            const x = x0 + long - 0.012 - (k / 12) * (long - 0.024)
            return [x, lift(x) + thick]
          }),
        ],
        0.085,
        100,
      )
      const middle = { x: x0 + long / 2, y: lift(x0 + long / 2) }
      paintGlass(ctx, wall, middle, 0.42, main, { fill: 0.8, line: 0.013, edge: 0.9 })
      const half = (front: boolean): void => {
        for (const band of [0, 0.5])
          for (const k of range(46)) {
            const [p, q] = [k / 46, (k + 1.15) / 46],
              turn = (u: number): number => (u * turns + band + i * 0.2) * FULL + time * 0.35
            if (Math.cos(turn((p + q) / 2)) > 0 !== front) continue
            const spot = (u: number, side: number): Point => {
              const x = x0 + 0.05 + u * (long - 0.1)
              return [x + side * 0.032, lift(x) + Math.sin(turn(u)) * thick * 0.8]
            }
            const near = Math.abs(Math.cos(turn(p)))
            trace(ctx, [spot(p, -1), spot(q, -1), spot(q, 1), spot(p, 1)])
            ctx.fillStyle = withAlpha(
              sheen(front ? main : deep, (i + p) / 4 + band + time * 0.05, 0.72),
              front ? 0.55 + 0.4 * near : 0.3,
            )
            ctx.fill()
            if (front && k % 5 === 2) {
              const [x, y] = spot(p, 0)
              paintBall(ctx, { x, y }, 0.022, '#FFFFFF', 0.75)
            }
          }
      }
      half(false)
      oneCell(ctx, mothers[i], { x: middle.x, y: middle.y + 0.012 * Math.sin(time + i) }, 0.105, time + i)
      half(true)
      paintLine(
        ctx,
        range(8).map((k): Point => {
          const x = x0 + 0.09 + (k / 7) * long * 0.45
          return [x, lift(x) - thick * 0.84]
        }),
        'rgba(255,255,255,0.6)',
        0.016,
        true,
      )
    }
    ctx.restore()
  }
}

/** A diatom: a glass box with soft corners and a lace of tiny pearls. Light runs through it in circles. */
export function diatom(random: Random): OrganismPainter {
  const corners = 3 + Math.floor(random() * 3),
    start = random() * FULL
  const deepness = corners === 3 ? 0.17 : corners === 4 ? 0.12 : 0.09
  const edge: Edge = (z) => 0.88 * (1 + deepness * Math.cos(corners * z) + 0.02 * Math.cos(2 * corners * z))
  return (ctx, colours, time) => {
    const { main, deep } = colours
    paintGlow(ctx, ZERO, 1.35, main, 0.28)
    ctx.save()
    ctx.rotate(start + time * 0.05)
    const rim = outlineOf(edge, 160)
    paintGlass(ctx, rim, ZERO, 1, main, { fill: 0.75, line: 0.02, edge: 0.95 })
    paintLine(
      ctx,
      outlineOf((z) => edge(z) * 0.93, 160),
      withAlpha(sheen(main, time * 0.04, 0.7), 0.55),
      0.011,
    )
    for (const ring of range(8)) {
      const part = 0.43 + ring * 0.066,
        n = corners * (5 + ring)
      for (const k of range(n)) {
        const z = ((k + (ring % 2) / 2) / n) * FULL,
          [x, y] = place(z, edge(z) * part)
        const wave = 0.5 + 0.5 * Math.sin(time * 1.3 - ring * 0.7)
        paintBall(
          ctx,
          { x, y },
          0.021 + ring * 0.0022 + 0.005 * wave,
          sheen(mix(main, deep, 0.3), ring / 9 + k / n + time * 0.04, 0.75),
          0.5 + 0.5 * wave,
        )
      }
    }
    for (const k of range(corners)) {
      const z = (k / corners) * FULL
      for (const side of [-0.5, 0.5])
        paintLine(
          ctx,
          [
            place(z + (side * FULL) / corners, 0.32),
            place(z + (side * FULL) / corners, edge(z + (side * FULL) / corners) * 0.92),
          ],
          withAlpha(mix(main, '#FFFFFF', 0.4), 0.3),
          0.012,
          true,
        )
      const [x, y] = place(z, edge(z) * 0.985)
      paintGlow(ctx, { x, y }, 0.18, pearl(k / corners + time * 0.06), 0.5)
      paintBall(ctx, { x, y }, 0.055, pearl(k / corners + time * 0.06))
    }
    fourCells(ctx, colours, ZERO, 0.29, time, 0)
    ctx.restore()
    paintGlow(ctx, { x: -0.35, y: -0.4 }, 0.55, '#FFFFFF', 0.12)
  }
}

const PHI = (1 + Math.sqrt(5)) / 2
const CORNERS = [-1, 1]
  .flatMap((a) =>
    [-PHI, PHI].flatMap((b): Deep[] => [
      [0, a, b],
      [a, b, 0],
      [b, 0, a],
    ]),
  )
  .map(([x, y, z]): Deep => {
    const l = Math.hypot(x, y, z)
    return [x / l, y / l, z / l]
  })
const isNear = (a: Deep, b: Deep): boolean => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1.1
const FACES = CORNERS.flatMap((a, i) =>
  CORNERS.flatMap((b, j) =>
    CORNERS.flatMap((c, k) =>
      i < j && j < k && isNear(a, b) && isNear(b, c) && isNear(a, c) ? [[a, b, c]] : [],
    ),
  ),
)

/** A glass capsule of twenty soft sides, as in the smallest things of life. */
function capsule(
  ctx: CanvasRenderingContext2D,
  colours: OrganismColours,
  time: number,
  {
    x,
    y,
    size,
    high,
    spin,
    tilt,
    cells,
  }: { x: number; y: number; size: number; high: number; spin: number; tilt: number; cells: number },
): void {
  const { main, deep } = colours
  const seen = (corner: Deep): Deep => {
    const [u, v, w] = turned(corner, spin, tilt)
    return [x + u * size, y + v * size * high, w]
  }
  const corners = CORNERS.map(seen)
  const half = (front: boolean): void => {
    FACES.forEach((face, i) => {
      const points = face.map(seen)
      const z = points.reduce((sum, p) => sum + p[2], 0) / 3
      if (z > 0 !== front) return
      const middle = {
        x: points.reduce((sum, p) => sum + p[0], 0) / 3,
        y: points.reduce((sum, p) => sum + p[1], 0) / 3,
      }
      const colour = sheen(front ? main : deep, i / 20 + time * 0.05 + z * 0.2, 0.62)
      const inner = points.map((p): Point => [
        middle.x + (p[0] - middle.x) * 0.93,
        middle.y + (p[1] - middle.y) * 0.93,
      ])
      const plate = soften(inner, size * 0.13, 45)
      if (!plate.length) return
      const light = Math.max(0, (-middle.x + x - middle.y + y) / size)
      trace(ctx, plate)
      ctx.fillStyle = withAlpha(mix(colour, '#FFFFFF', 0.35 * light), front ? 0.13 + 0.16 * light : 0.1)
      ctx.fill()
      ctx.strokeStyle = withAlpha(colour, front ? 0.45 + 0.5 * z : 0.22)
      ctx.lineWidth = 0.014
      ctx.stroke()
    })
    for (const [u, v, w] of corners)
      if (w > 0 === front)
        paintBall(
          ctx,
          { x: x + (u - x) * 0.91, y: y + (v - y) * 0.91 },
          size * (0.055 + 0.02 * w),
          sheen(main, u + time * 0.05, 0.7),
          front ? 0.95 : 0.4,
        )
  }
  half(false)
  fourCells(ctx, colours, { x, y }, cells, time, time * 0.05)
  half(true)
}

/** A clear capsule that turns slowly, with warm light inside. */
export function crystal(random: Random): OrganismPainter {
  const tilt = 0.2 + random() * 0.6,
    start = random() * FULL
  return (ctx, colours, time) => {
    paintGlow(ctx, ZERO, 1.4, colours.main, 0.3)
    capsule(ctx, colours, time, {
      x: 0,
      y: 0,
      size: 0.96 * (1 + 0.012 * Math.sin(time * 0.8)),
      high: 1,
      spin: start + time * 0.22,
      tilt,
      cells: 0.36,
    })
  }
}

/** A capsule on six thin legs. It walks through the water softly, like a small lander. */
export function wanderer(random: Random): OrganismPainter {
  const start = random() * FULL,
    high = 1.12 + random() * 0.14
  return (ctx, colours, time) => {
    const { main, deep } = colours
    paintGlow(ctx, ZERO, 1.4, main, 0.28)
    const bob = 0.02 * Math.sin(time * 0.9),
      base = 0.5 + bob
    const legs = (front: boolean): void => {
      for (const i of range(6)) {
        const a = ((i + 0.5) / 6) * FULL + 0.12 * Math.sin(time * 0.2)
        if (Math.sin(a) > 0 !== front) continue
        const side = Math.cos(a),
          low = Math.sin(a) * 0.08,
          lift = 0.06 * Math.max(0, Math.sin(time * 1.1 + i * 2.1))
        const knee: Point = [side * 0.52, base - 0.3 + low - lift * 0.6],
          foot: Point = [side * 0.86, 0.93 + low - lift]
        const line = range(19).map((k): Point => {
          const p = k / 18,
            q = 1 - p
          return [
            2 * p * q * knee[0] * 1.35 + p * p * foot[0],
            q * q * base + 2 * p * q * (knee[1] - 0.18) + p * p * foot[1],
          ]
        })
        const colour = sheen(front ? main : deep, i / 6 + time * 0.05, 0.6)
        paintLine(ctx, line, withAlpha(colour, front ? 0.4 : 0.2), 0.06, true)
        paintLine(ctx, line, withAlpha(mix(colour, '#FFFFFF', 0.35), front ? 0.9 : 0.4), 0.017, true)
        paintBall(ctx, spotOf(foot), 0.055, colour, front ? 1 : 0.5)
      }
    }
    legs(false)
    for (const k of range(9)) {
      const y = 0.06 + bob + k * 0.052,
        wave = 0.5 + 0.5 * Math.sin(time * 1.6 - k * 0.6)
      const ring = range(40).map((n): Point => [
        Math.cos((n / 40) * FULL) * (0.115 + 0.012 * wave),
        y + Math.sin((n / 40) * FULL) * 0.045,
      ])
      paintGlass(ctx, ring, { x: 0, y }, 0.13, sheen(main, k / 9 + time * 0.06, 0.65), {
        fill: 1.15 + 0.4 * wave,
        line: 0.011,
        edge: 0.9,
      })
    }
    paintGlass(
      ctx,
      range(40).map((n): Point => [
        Math.cos((n / 40) * FULL) * 0.2,
        base + 0.02 + Math.sin((n / 40) * FULL) * 0.075,
      ]),
      { x: 0, y: base },
      0.2,
      sheen(main, 0.5, 0.5),
      { fill: 1.3, line: 0.013, edge: 0.95 },
    )
    legs(true)
    capsule(ctx, colours, time, {
      x: 0,
      y: -0.42 + bob,
      size: 0.5,
      high,
      spin: start + time * 0.18,
      tilt: 0.12,
      cells: 0.225,
    })
  }
}
