import { Container, Sprite } from 'pixi.js'
import { CELL } from '../rules/balance'
import { ORGANELLE_RADIUS } from '../rules/organelles'
import type { Player } from '../rules/player'
import type { Stranger } from '../rules/strangers'
import { CELL_PICTURE_RADIUS, drawCell, placesInCell } from './cellPicture'
import { drawOrganelle } from './organellePicture'
import { theme } from './theme'

interface Point {
  x: number
  y: number
}

/** The membrane of the player. Its organelles have their own view above it. */
export class CellView extends Container {
  private body: Sprite | null = null
  private look = -1

  update({ cell, birth, radius }: Player, time: number, { x, y }: Point): void {
    const look = cell?.look ?? birth?.look ?? -1
    if (look !== this.look) this.rebuild(look)
    if (!this.body) return
    this.position.set(x, y)
    const grown = cell ? 1 : soft(((birth?.time ?? 0) / CELL.birthSeconds - 0.25) / 0.75)
    breathe(this.body, (cell ? radius : CELL.radius) * (0.5 + 0.5 * grown), time)
    this.alpha = grown
  }

  private rebuild(look: number): void {
    this.look = look
    this.body?.destroy({ texture: true, textureSource: true })
    this.body = look < 0 ? null : this.addChild(createBody(look))
  }
}

/** Other cells in the space. They are drawn above the player, so the player can be seen inside them. */
export class StrangersView extends Container {
  private readonly shown = new Map<Stranger, StrangerPicture>()

  /** `held`: the cell that holds the player now, and how big the player is. */
  update(
    strangers: readonly Stranger[],
    between: number,
    time: number,
    seconds: number,
    { caught, radius }: Player,
  ): void {
    for (const one of strangers) {
      const picture = this.shown.get(one) ?? this.add(one)
      picture.visible = one.away <= 0
      if (!picture.visible) continue
      picture.position.set(
        one.fromX + (one.x - one.fromX) * between,
        one.fromY + (one.y - one.fromY) * between,
      )
      const isHolding = caught?.stranger === one
      picture.update(isHolding ? Math.max(one.radius, radius * 1.25) : one.radius, time, seconds)
    }
    for (const [one, picture] of this.shown) {
      if (strangers.includes(one)) continue
      this.shown.delete(one)
      picture.remove()
    }
  }

  private add(one: Stranger): StrangerPicture {
    const picture = this.addChild(new StrangerPicture(one))
    this.shown.set(one, picture)
    return picture
  }
}

class StrangerPicture extends Container {
  private readonly body: Sprite
  private readonly inside: Sprite[]
  private size = 0

  constructor(private readonly stranger: Stranger) {
    super()
    this.body = createBody(stranger.look)
    this.inside = stranger.organelles.map((organelle) => {
      const sprite = new Sprite(drawOrganelle(organelle))
      sprite.anchor.set(0.5)
      return sprite
    })
    this.addChild(this.body, ...this.inside)
  }

  update(radius: number, time: number, seconds: number): void {
    const settle = 1 - Math.exp(-seconds / theme.organelle.settleTime)
    this.size = this.size === 0 ? radius : this.size + (radius - this.size) * settle
    breathe(this.body, this.size, time)
    const { places, size } = placesInCell(this.stranger.look, time)
    this.inside.forEach((sprite, i) => {
      const { x = 0, y = 0 } = places[i] ?? {}
      sprite.position.set(x * this.size, y * this.size)
      sprite.scale.set((size * this.size) / ORGANELLE_RADIUS)
      sprite.rotation = Math.sin(time * theme.organelle.sway.speed + i * 2) * 0.3
    })
  }

  /** The pictures belong only to this cell. */
  remove(): void {
    for (const sprite of [this.body, ...this.inside]) sprite.destroy({ texture: true, textureSource: true })
    this.destroy({ children: true })
  }
}

function createBody(look: number): Sprite {
  const sprite = new Sprite(drawCell(look))
  sprite.anchor.set(0.5)
  return sprite
}

/** A cell is soft: it stretches a little to one side, then to the other. */
function breathe(body: Sprite, radius: number, time: number): void {
  const { speed, size, sway } = theme.cell
  const swell = Math.sin(time * speed) * size
  const scale = radius / CELL_PICTURE_RADIUS
  body.scale.set(scale * (1 + swell), scale * (1 - swell))
  body.skew.x = Math.sin(time * speed * 0.6) * size
  body.rotation = Math.sin(time * sway.speed) * sway.angle
}

const soft = (value: number): number => {
  const part = Math.min(1, Math.max(0, value))
  return part * part * (3 - 2 * part)
}
