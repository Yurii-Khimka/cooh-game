import { Container, Sprite, type Texture } from 'pixi.js'
import type { Spark } from '../rules/sparks'
import { createBubble, drawTexture } from './bubble'
import { theme } from './theme'

/** Sparks of energy: glowing bubbles and thin streaks. Sprites are used again, not made anew. */
export class SparksView extends Container {
  private readonly streaks = new Container<Sprite>()
  private readonly bubbles = new Container<Sprite>()
  private readonly streakTexture = drawStreak()

  constructor() {
    super()
    this.addChild(this.streaks, this.bubbles)
  }

  update(sparks: readonly Spark[], between: number): void {
    let big = 0
    let small = 0
    for (const spark of sparks) {
      const x = spark.fromX + (spark.x - spark.fromX) * between
      const y = spark.fromY + (spark.y - spark.fromY) * between
      const sprite = spark.big ? this.bubble(big++, spark.radius) : this.streak(small++)
      sprite.visible = true
      sprite.position.set(x, y)
      sprite.alpha = Math.min(1, spark.life)
      if (!spark.big) {
        const { longest } = theme.sparks.small
        sprite.rotation = Math.atan2(spark.vy, spark.vx)
        sprite.scale.x = Math.min(longest, Math.hypot(spark.vx, spark.vy) * 0.12) / longest
      }
    }
    hideFrom(this.bubbles, big)
    hideFrom(this.streaks, small)
  }

  private bubble(index: number, radius: number): Sprite {
    return (
      this.bubbles.children[index] ?? this.bubbles.addChild(createBubble({ radius, ...theme.sparks.big }))
    )
  }

  private streak(index: number): Sprite {
    const ready = this.streaks.children[index]
    if (ready) return ready
    const sprite = new Sprite(this.streakTexture)
    // The spark is at the front end, the tail is behind it.
    sprite.anchor.set(1, 0.5)
    return this.streaks.addChild(sprite)
  }
}

function hideFrom(container: Container<Sprite>, index: number): void {
  for (let i = index; i < container.children.length; i++) {
    const sprite = container.children[i]
    if (sprite) sprite.visible = false
  }
}

function drawStreak(): Texture {
  const { colour, width, longest } = theme.sparks.small
  return drawTexture(longest, width + 2, 2, (ctx) => {
    ctx.fillStyle = colour
    ctx.fillRect(0, 1, longest, width)
  })
}
