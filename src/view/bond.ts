import { Sprite, type Texture } from 'pixi.js'
import { drawTexture, withAlpha } from './bubble'

const LENGTH = 32

interface Point {
  x: number
  y: number
}

interface BondLook {
  colour: string
  width: number
  /** How strong the line is at its start and at its end. */
  from: number
  to: number
}

const textures = new Map<string, Texture>()

/** A thin line between two atoms. Each look is drawn once; `stretch` puts a line in its place. */
export function createBond(look: BondLook): Sprite {
  const key = JSON.stringify(look)
  let texture = textures.get(key)
  if (!texture) {
    texture = drawBond(look)
    textures.set(key, texture)
  }
  const sprite = new Sprite(texture)
  sprite.anchor.set(0, 0.5)
  return sprite
}

/** `offset` moves the line to the side, for double and triple bonds. */
export function stretch(bond: Sprite, from: Point, to: Point, offset = 0): void {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const length = Math.hypot(dx, dy) || 1
  bond.position.set(from.x - (dy / length) * offset, from.y + (dx / length) * offset)
  bond.rotation = Math.atan2(dy, dx)
  bond.scale.x = length / LENGTH
}

function drawBond({ colour, width, from, to }: BondLook): Texture {
  return drawTexture(LENGTH, width + 2, 2, (ctx) => {
    const fade = ctx.createLinearGradient(0, 0, LENGTH, 0)
    fade.addColorStop(0, withAlpha(colour, from))
    fade.addColorStop(1, withAlpha(colour, to))
    ctx.fillStyle = fade
    ctx.fillRect(0, 1, LENGTH, width)
  })
}
