import { CALM } from './balance'
import type { Swallowed } from './crowd'
import { between, type Random } from './random'
import { STEP } from './time'

/** Feel values from the prototype, for one step of 1/60 s. Source: discovering/03_MECHANICS.md → Control. */
export const MOTION = {
  pull: 3,
  maxPull: 260,
  steeringDrag: 0.96,
  drift: { push: 20, slowest: 22, fastest: 60, speedUp: 1.02, slowDown: 0.99 },
} as const

export interface Size {
  width: number
  height: number
}

export interface Body {
  x: number
  y: number
  /** The place one step ago, to draw smoothly between two steps. */
  fromX: number
  fromY: number
  vx: number
  vy: number
  radius: number
  /** Its price and its energy are so many times the usual ones. */
  luck?: number
  /** Drawn smaller while a cell takes it in. */
  scale?: number
  /** Another cell or organism takes it in. */
  swallowed?: Swallowed
}

/** Where the player leads the entity, or null when the player lets it drift. */
export type Lead = { readonly x: number; readonly y: number } | null

/** Moves the player's entity by one step. */
export function stepPlayer(body: Body, lead: Lead, water: Size, random: Random): void {
  if (lead) swimTo(body, lead)
  else drift(body, random)

  body.x += body.vx * STEP
  body.y += body.vy * STEP
  keepInside(body, water)
}

/** Puts a body back on the screen; its speed turns away from the edge. Only the player is held like this. */
export function keepInside(body: Body, water: Size): void {
  const right = Math.max(body.radius, water.width - body.radius)
  const bottom = Math.max(body.radius, water.height - body.radius)
  if (body.x < body.radius) {
    body.x = body.radius
    body.vx = Math.abs(body.vx)
  } else if (body.x > right) {
    body.x = right
    body.vx = -Math.abs(body.vx)
  }
  if (body.y < body.radius) {
    body.y = body.radius
    body.vy = Math.abs(body.vy)
  } else if (body.y > bottom) {
    body.y = bottom
    body.vy = -Math.abs(body.vy)
  }
}

function swimTo(body: Body, lead: { x: number; y: number }): void {
  const dx = lead.x - body.x
  const dy = lead.y - body.y
  const distance = Math.hypot(dx, dy) || 1
  const pull = Math.min(MOTION.maxPull, distance * MOTION.pull)
  body.vx = (body.vx + (dx / distance) * pull * STEP) * MOTION.steeringDrag
  body.vy = (body.vy + (dy / distance) * pull * STEP) * MOTION.steeringDrag
}

function drift(body: Body, random: Random): void {
  const { push, slowest, fastest, speedUp, slowDown } = MOTION.drift
  body.vx += (random() - 0.5) * push * STEP
  body.vy += (random() - 0.5) * push * STEP
  const speed = Math.hypot(body.vx, body.vy)
  const change = speed < slowest ? speedUp : speed > fastest ? slowDown : 1
  body.vx *= change
  body.vy *= change
}

/** Something slowly comes closer to a drifting player. */
export function drawCloser(body: Body, player: Body): void {
  const dx = player.x - body.x
  const dy = player.y - body.y
  const distance = Math.hypot(dx, dy) || 1
  if (distance > CALM.reach) return
  body.vx += (dx / distance) * CALM.pull * STEP
  body.vy += (dy / distance) * CALM.pull * STEP
  const speed = Math.hypot(body.vx, body.vy)
  if (speed <= CALM.topSpeed) return
  body.vx *= CALM.topSpeed / speed
  body.vy *= CALM.topSpeed / speed
}

/** Puts a body just outside the screen. It heads for the middle, but not exactly. */
export function swimIn(body: Body, size: Size, speed: { from: number; to: number }, random: Random): void {
  const { width, height } = size
  const { radius } = body
  const side = Math.floor(random() * 4)
  const along = 0.15 + random() * 0.7
  body.x = side === 0 ? -radius : side === 1 ? width + radius : along * width
  body.y = side === 2 ? -radius : side === 3 ? height + radius : along * height
  body.fromX = body.x
  body.fromY = body.y
  const angle = Math.atan2(
    height / 2 - body.y + (random() - 0.5) * height * 0.6,
    width / 2 - body.x + (random() - 0.5) * width * 0.6,
  )
  const pace = between(speed, random)
  body.vx = Math.cos(angle) * pace
  body.vy = Math.sin(angle) * pace
}

export function isOutside({ x, y, radius }: Body, { width, height }: Size): boolean {
  const margin = radius + 20
  return x < -margin || x > width + margin || y < -margin || y > height + margin
}
