import { Container, Graphics, Sprite, type Texture } from 'pixi.js'
import type { Size } from '../rules/motion'
import { drawTexture, withAlpha } from './bubble'
import { theme } from './theme'

const FLASH_SIZE = 128

interface Ring {
  shape: Graphics
  colour: string
  delay: number
  life: number
  radius: number
}

/** The joy of a new bond: rings that grow and a warm light over the water. */
export class JoyView extends Container {
  private readonly flash = new Sprite(drawFlash())
  private rings: Ring[] = []
  private flashLeft = 0

  constructor() {
    super()
    this.flash.anchor.set(0.5)
    this.flash.visible = false
    this.addChild(this.flash)
  }

  celebrate(x: number, y: number, colour: string, isNewStage: boolean): void {
    const { rings, gold, flash } = theme.joy
    this.flashLeft = isNewStage ? flash.secondsForStage : flash.seconds
    this.flash.position.set(x, y)
    const add = (ringColour: string, count: number): void => {
      for (let i = 0; i < count; i++) {
        const shape = this.addChild(new Graphics())
        shape.position.set(x, y)
        this.rings.push({ shape, colour: ringColour, delay: i * rings.delay, life: 1, radius: 6 })
      }
    }
    add(colour, rings.count)
    add(gold, rings.goldCount)
  }

  update(seconds: number, { width, height }: Size): void {
    this.flashLeft = Math.max(0, this.flashLeft - seconds)
    this.flash.visible = this.flashLeft > 0
    this.flash.alpha = theme.joy.flash.strength * this.flashLeft
    this.flash.scale.set((Math.max(width, height) * 1.2) / FLASH_SIZE)
    if (this.rings.length === 0 || seconds === 0) return

    const { speed, fade, width: line } = theme.joy.rings
    for (const ring of this.rings) {
      if (ring.delay > 0) {
        ring.delay -= seconds
        continue
      }
      ring.life -= seconds * fade
      ring.radius += seconds * speed
      ring.shape
        .clear()
        .circle(0, 0, ring.radius)
        .stroke({ color: ring.colour, alpha: Math.max(0, ring.life), width: line })
      if (ring.life <= 0) ring.shape.destroy()
    }
    this.rings = this.rings.filter(({ life }) => life > 0)
  }
}

function drawFlash(): Texture {
  return drawTexture(FLASH_SIZE, FLASH_SIZE, 1, (ctx) => {
    const half = FLASH_SIZE / 2
    const light = ctx.createRadialGradient(half, half, 0, half, half, half)
    light.addColorStop(0, withAlpha(theme.joy.gold, 1))
    light.addColorStop(1, withAlpha(theme.joy.gold, 0))
    ctx.fillStyle = light
    ctx.fillRect(0, 0, FLASH_SIZE, FLASH_SIZE)
  })
}
