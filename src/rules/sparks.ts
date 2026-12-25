import { BALANCE } from './balance'
import type { Body, Size } from './motion'
import type { Random } from './random'
import { STEP } from './time'

/** How sparks move. Prototype values. */
export const SPARKS = {
  entry: -10,
  touch: 6,
  big: { speed: 50, sway: 30, life: 20, zone: 0.5, radius: 7 },
  small: {
    speed: { from: 60, to: 100 },
    sway: 40,
    life: 12,
    zone: 0.35,
    /** Seconds between two small sparks when the income is 1 a second. */
    every: 0.5,
    pull: { distance: 260, near: 140, far: 30 },
    drag: 0.99,
  },
} as const

/** Light from the energy source. A big one gives energy; the small ones only show that energy flows. */
export interface Spark extends Body {
  big: boolean
  life: number
}

export interface Sparks {
  list: Spark[]
  nextBig: number
  nextSmall: number
}

export function createSparks(): Sparks {
  return { list: [], nextBig: BALANCE.spark.first, nextSmall: 0 }
}

/** Moves all sparks by one step. Returns how many big sparks the player has touched. */
export function stepSparks(sparks: Sparks, player: Body, income: number, size: Size, random: Random): number {
  sparks.nextSmall -= STEP
  if (sparks.nextSmall <= 0) {
    sparks.nextSmall = SPARKS.small.every / Math.sqrt(income)
    sparks.list.push(createSpark(false, size, random))
  }
  sparks.nextBig -= STEP
  if (sparks.nextBig <= 0) {
    const { from, to } = BALANCE.spark.every
    sparks.nextBig = from + random() * (to - from)
    sparks.list.push(createSpark(true, size, random))
  }

  let caught = 0
  let gone = false
  for (const spark of sparks.list) {
    const dx = player.x - spark.x
    const dy = player.y - spark.y
    const distance = Math.hypot(dx, dy) || 1
    if (!spark.big) flowTo(spark, dx / distance, dy / distance, distance)
    spark.x += spark.vx * STEP
    spark.y += spark.vy * STEP
    spark.life -= STEP
    if (distance < player.radius + SPARKS.touch) {
      spark.life = 0
      if (spark.big) caught += 1
    }
    if (spark.x > size.width + 20) spark.life = 0
    gone ||= spark.life <= 0
  }
  if (gone) sparks.list = sparks.list.filter((spark) => spark.life > 0)
  return caught
}

function flowTo(spark: Spark, nx: number, ny: number, distance: number): void {
  const { pull, drag } = SPARKS.small
  const force = (distance < pull.distance ? pull.near : pull.far) * STEP
  spark.vx = (spark.vx + nx * force) * drag
  spark.vy = (spark.vy + ny * force) * drag
}

function createSpark(big: boolean, size: Size, random: Random): Spark {
  const kind = big ? SPARKS.big : SPARKS.small
  const y = size.height * (0.5 + (random() - 0.5) * kind.zone)
  const { from, to } = SPARKS.small.speed
  return {
    big,
    x: SPARKS.entry,
    y,
    fromX: SPARKS.entry,
    fromY: y,
    vx: big ? SPARKS.big.speed : from + random() * (to - from),
    vy: (random() - 0.5) * kind.sway,
    life: kind.life,
    radius: SPARKS.big.radius,
  }
}
