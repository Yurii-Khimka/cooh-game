import { Container, Sprite } from 'pixi.js'
import { ORGANISM } from '../rules/balance'
import { glowOf, type Guest } from '../rules/guests'
import type { Player } from '../rules/player'
import { createBubble, drawTexture, withAlpha } from './bubble'
import { FarView } from './farView'
import type { Spot } from './geometry'
import { theme } from './theme'

/** Another organism that wants the light. Its glow shows how much energy it has. */
export class GuestView extends Container {
  private readonly body = new FarView()
  private readonly glow = createGlow()
  /** They go from one to the other while the two hold each other. */
  private readonly sparks = Array.from({ length: theme.guest.sparks }, () =>
    createBubble({ radius: 4, colour: theme.guest.glow, glow: 0.8 }),
  )
  private strength = 0
  private hold = 0

  constructor() {
    super()
    this.addChild(this.glow, this.body, ...this.sparks)
  }

  /** `shown`: where the player is drawn now. Returns where the guest is drawn. */
  update(
    guest: Guest | null,
    player: Player,
    shown: Spot,
    between: number,
    time: number,
    seconds: number,
  ): Spot | null {
    this.body.update(guest ? [guest] : [], between, time, seconds)
    this.visible = guest !== null
    if (!guest) {
      this.strength = this.hold = 0
      return null
    }
    const x = guest.fromX + (guest.x - guest.fromX) * between
    const y = guest.fromY + (guest.y - guest.fromY) * between
    const { alpha } = theme.guest
    const soft = 1 - Math.exp(-seconds / 0.6)
    const wanted = alpha.from + (alpha.to - alpha.from) * glowOf(guest, player)
    this.strength += (wanted - this.strength) * soft
    this.hold += ((guest.mood === 'holds' ? 1 : 0) - this.hold) * soft
    this.glow.position.set(x, y)
    this.glow.alpha = this.strength * (1 + 0.08 * Math.sin(time * 1.2))
    this.glow.scale.set(guest.size * (1 + 0.03 * Math.sin(time * 0.9)))
    this.sparks.forEach((spark, i) => {
      spark.visible = this.hold > 0.02
      const part = (time * 0.35 + i / this.sparks.length) % 1
      // Half of them go there, half come back: nobody knows yet who is stronger.
      const way = i % 2 ? part : 1 - part
      const [dx, dy] = [x - shown.x, y - shown.y]
      const side = Math.sin(part * Math.PI) * 0.22 * Math.sin(i * 2.4)
      spark.position.set(shown.x + dx * way - dy * side, shown.y + dy * way + dx * side)
      spark.alpha = this.hold * Math.sin(part * Math.PI)
    })
    return { x, y }
  }
}

function createGlow(): Sprite {
  const { glow, reach } = theme.guest
  const half = Math.ceil(ORGANISM.radius * reach)
  const texture = drawTexture(half * 2, half * 2, 1, (ctx) => {
    const light = ctx.createRadialGradient(half, half, ORGANISM.radius * 0.3, half, half, half)
    light.addColorStop(0, withAlpha(glow, 0.8))
    light.addColorStop(0.45, withAlpha(glow, 0.38))
    light.addColorStop(1, withAlpha(glow, 0))
    ctx.fillStyle = light
    ctx.fillRect(0, 0, half * 2, half * 2)
  })
  const sprite = new Sprite(texture)
  sprite.anchor.set(0.5)
  return sprite
}
