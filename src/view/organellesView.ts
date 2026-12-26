import { Container, Sprite } from 'pixi.js'
import { ORGANELLE } from '../rules/balance'
import type { Size } from '../rules/motion'
import { BESIDE, clusterShape, ORGANELLE_RADIUS, type Organelle } from '../rules/organelles'
import type { Player } from '../rules/player'
import { placesInCell } from './cellPicture'
import { drawOrganelle } from './organellePicture'
import { theme } from './theme'

interface Point {
  x: number
  y: number
}

interface Shown extends Point {
  sprite: Sprite
}

/** The organelles of the player: they are the player itself, or swim next to the new chain. */
export class OrganellesView extends Container {
  private readonly shown = new Map<Organelle, Shown>()
  /** The side of the chain where the organelles swim: they go away from the edge of the screen. */
  private side = -1
  /** Inside a cell the organelles are smaller. */
  private size = 1
  /** Where the last thing of a try was, from the middle of the player: an organelle that joined slides in from there. */
  private lastPartner: Point | null = null

  /** `x` and `y`: the middle of the player on the screen. `first`: its first cell, from there. */
  update(
    player: Player,
    time: number,
    seconds: number,
    { x, y }: Point,
    screen: Size,
    partner: Point | null,
    first: Point & { radius: number; alpha: number; look: number },
  ): void {
    const { organelles, folding, chain, cell, birth } = player
    const all = folding ? [...organelles, folding.organelle] : organelles
    this.removeGone(all)
    this.alpha = first.alpha
    // A creature that wakes up changes the alpha of all its views; what is hidden stays hidden.
    this.visible = first.alpha > 0
    if (x < screen.width * 0.35) this.side = 1
    else if (x > screen.width * 0.65) this.side = -1

    // In a cell they keep close to it, so they never swim through its wall.
    const { settleTime, settleInCell } = theme.organelle
    const settle = 1 - Math.exp(-seconds / (player.cell ? settleInCell : settleTime))
    const inCell = cell ?? birth
    const cellRadius = first.radius
    const inside = inCell && placesInCell(first.look, time)
    const isBeside = chain.length > 0
    const cluster = clusterShape(organelles.length)
    const size = inside ? (inside.size * cellRadius) / ORGANELLE_RADIUS : isBeside ? BESIDE : cluster.scale
    this.size += (size - this.size) * settle
    const places = inside
      ? inside.places.map((place) => ({
          x: first.x + place.x * cellRadius,
          y: first.y + place.y * cellRadius,
        }))
      : isBeside
        ? this.placesBeside(organelles.length, player.radius)
        : cluster.places
    all.forEach((organelle, i) => {
      const isNew = organelle === folding?.organelle
      const goal = (isNew ? null : places[i]) ?? { x: 0, y: 0 }
      const one = this.shown.get(organelle) ?? this.add(organelle, isNew ? goal : (this.lastPartner ?? goal))
      one.x += (goal.x - one.x) * settle
      one.y += (goal.y - one.y) * settle
      const { sprite } = one
      sprite.position.set(
        keepIn(x + one.x, ORGANELLE_RADIUS * this.size, screen.width),
        keepIn(y + one.y, ORGANELLE_RADIUS * this.size, screen.height),
      )
      // It breathes and sways a little.
      const { sway, breath } = theme.organelle
      sprite.rotation = Math.sin(time * sway.speed + i * 2) * sway.angle
      const swell = Math.sin(time * breath.speed + i) * breath.size
      const grown = isNew ? growth(folding?.time ?? 0) : 1
      const scale = (0.35 + 0.65 * grown) * this.size
      sprite.scale.set(scale * (1 + swell), scale * (1 - swell))
      sprite.alpha = grown
    })
    this.lastPartner = partner && { x: partner.x - x, y: partner.y - y }
  }

  /** The finished organelle under a point of the screen. */
  at({ x, y }: Point): Organelle | null {
    if (this.alpha < 1) return null
    for (const [organelle, { sprite }] of this.shown) {
      const isHere = Math.hypot(sprite.x - x, sprite.y - y) < ORGANELLE_RADIUS * this.size
      if (isHere && sprite.alpha === 1) return organelle
    }
    return null
  }

  private placesBeside(count: number, chainRadius: number): Point[] {
    const radius = ORGANELLE_RADIUS * BESIDE
    const distance = chainRadius + radius + theme.organelle.gap
    // Two neighbours never lie on each other.
    const step = 2 * Math.asin(Math.min(1, (radius + 6) / distance))
    return Array.from({ length: count }, (_, i) => {
      const angle = (i - (count - 1) / 2) * step
      return { x: this.side * Math.cos(angle) * distance, y: Math.sin(angle) * distance }
    })
  }

  private add(organelle: Organelle, { x, y }: Point): Shown {
    const sprite = new Sprite(drawOrganelle(organelle))
    sprite.anchor.set(0.5)
    const one = { sprite: this.addChild(sprite), x, y }
    this.shown.set(organelle, one)
    return one
  }

  private removeGone(all: readonly Organelle[]): void {
    for (const [organelle, { sprite }] of this.shown) {
      if (all.includes(organelle)) continue
      this.shown.delete(organelle)
      sprite.destroy({ texture: true, textureSource: true })
    }
  }
}

/** The new organelle comes in the second half of the folding, softly. */
function growth(time: number): number {
  const part = Math.min(1, Math.max(0, (time / ORGANELLE.foldSeconds - 0.4) / 0.6))
  return part * part * (3 - 2 * part)
}

function keepIn(value: number, margin: number, size: number): number {
  return Math.max(margin, Math.min(size - margin, value))
}
