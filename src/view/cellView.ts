import { Container, Graphics, Sprite } from 'pixi.js'
import { CELL } from '../rules/balance'
import type { CellBody } from '../rules/cell'
import { cellEdge, groupShape, type CellPlace } from '../rules/cellShape'
import type { Division } from '../rules/division'
import { birthPart } from '../rules/organism'
import { ORGANELLE_RADIUS, type Organelle } from '../rules/organelles'
import { looksOf, type Player } from '../rules/player'
import type { Stranger } from '../rules/strangers'
import { CELL_PICTURE_RADIUS, drawCell, placesInCell } from './cellPicture'
import { coloursOf } from './creatureColours'
import { drawOrganelle } from './organellePicture'
import { theme } from './theme'

interface Point {
  x: number
  y: number
}

/** Where one cell should be now, from the middle of the player. */
interface Goal extends Point {
  radius: number
  /** How well the membrane and the organelles can be seen. */
  body: number
  inside: number
}

interface Shown extends Point {
  picture: CellPicture
}

/** Seconds in which a cell melts away when another cell keeps it. */
const MELT = 1.5

/** The cells of the player. The organelles of the first one have their own view above it. */
export class CellView extends Container {
  /** The first cell, from the middle of the player. */
  readonly first = { x: 0, y: 0, radius: groupShape([0]).radius, alpha: 1 }
  private readonly pinches = new Container<Graphics>()
  private body: Sprite | null = null
  private look = -1
  private readonly shown = new Map<CellBody, Shown>()
  private readonly melting: { picture: CellPicture; left: number }[] = []

  constructor() {
    super()
    this.addChild(this.pinches)
  }

  update(player: Player, time: number, seconds: number, { x, y }: Point): void {
    const { cell, birth, division, rising } = player
    this.visible = !player.organism
    this.first.alpha = this.visible ? 1 : 0
    if (!this.visible) return
    const look = cell?.look ?? birth?.look ?? -1
    if (look !== this.look) this.rebuild(look, player.organelles)
    const settle = 1 - Math.exp(-seconds / theme.organelle.settleTime)
    const bodies = division ? division.cells.slice(1) : (cell?.others ?? [])
    const looks = cell ? looksOf(cell) : [Math.max(0, look)]
    const [goal, ...goals] = division
      ? goalsIn(division, looks)
      : goalsOf(looks, rising ? birthPart(rising.time) : 0)
    this.meltGone(bodies, seconds)
    this.drawPinches(division, looks, x, y)
    if (!this.body || !goal) return

    // A new creature begins in its place, without a slide.
    const pace = cell ? settle : 1
    this.first.x += (goal.x - this.first.x) * pace
    this.first.y += (goal.y - this.first.y) * pace
    this.first.radius += (goal.radius - this.first.radius) * pace
    this.first.alpha = goal.inside
    const grown = cell ? 1 : soft(((birth?.time ?? 0) / CELL.birthSeconds - 0.25) / 0.75)
    this.body.position.set(x + this.first.x, y + this.first.y)
    breathe(this.body, this.first.radius * (0.5 + 0.5 * grown), time)
    this.body.alpha = grown * goal.body

    bodies.forEach((one, i) => {
      const place = goals[i]
      if (!place) return
      const shown = this.shown.get(one) ?? this.add(one, one.from ?? place)
      shown.x += (place.x - shown.x) * settle
      shown.y += (place.y - shown.y) * settle
      shown.picture.position.set(x + shown.x, y + shown.y)
      shown.picture.update(place.radius, time, seconds)
      shown.picture.show(place.body, place.inside)
    })
  }

  private rebuild(look: number, organelles: readonly Organelle[]): void {
    this.look = look
    this.body?.destroy({ texture: true, textureSource: true })
    this.body = look < 0 ? null : this.addChildAt(createBody({ look, organelles }), 1)
  }

  private add(one: CellBody, { x, y }: Point): Shown {
    const shown = { x, y, picture: this.addChild(new CellPicture(one)) }
    this.shown.set(one, shown)
    return shown
  }

  private meltGone(bodies: readonly CellBody[], seconds: number): void {
    for (const [one, { picture }] of this.shown) {
      if (bodies.includes(one)) continue
      this.shown.delete(one)
      this.melting.push({ picture, left: MELT })
    }
    for (const one of [...this.melting]) {
      one.left -= seconds
      one.picture.alpha = Math.max(0, one.left / MELT)
      if (one.left > 0) continue
      this.melting.splice(this.melting.indexOf(one), 1)
      one.picture.remove()
    }
  }

  /** While a cell divides, its body is one soft shape that gets thin in the middle. */
  private drawPinches(division: Division | null, looks: readonly number[], x: number, y: number): void {
    const pairs = division ? pairsOf(division) : []
    while (this.pinches.children.length < pairs.length) this.pinches.addChild(new Graphics())
    const goals = division ? goalsIn(division, looks) : []
    this.pinches.children.forEach((shape, i) => {
      const [a, b] = pairs[i] ?? []
      const [from, to] = [goals[a ?? -1], goals[b ?? -1]]
      const cell = division?.cells[a ?? 0]
      shape.clear()
      if (!division || !cell || !from || !to) return
      const part = division.time / CELL.divisionSeconds
      shape.position.set(x + (from.x + to.x) / 2, y + (from.y + to.y) / 2)
      shape.alpha = 1 - from.body
      const [colour] = coloursOf(cell.organelles)
      shape.poly(pinched(from, to, cell.look, soft((part - 0.5) / 0.4)))
      shape.fill({ color: colour, alpha: 0.2 }).stroke({ color: colour, alpha: 0.9, width: 1.6 })
    })
  }
}

/** `rising`: from 0 to 1 while four cells come together and melt into one body. */
const goalsOf = (looks: readonly number[], rising: number): Goal[] => {
  const { places, radius } = groupShape(looks)
  const apart = 1 - 0.7 * soft(rising / 0.6)
  const seen = 1 - soft((rising - 0.4) / 0.4)
  return places.map(({ x, y }) => ({ x: x * apart, y: y * apart, radius, body: seen, inside: seen }))
}

/** The cells move apart from the places of the old ones to their own. */
function goalsIn({ time, cells, origins }: Division, looks: readonly number[]): Goal[] {
  const part = time / CELL.divisionSeconds
  const before = groupShape(looks)
  const after = groupShape(cells.map(({ look }) => look))
  const moved = soft((part - 0.12) / 0.7)
  const mix = (a: number, b: number): number => a + (b - a) * moved
  return origins.map((origin, i) => {
    const from: CellPlace = before.places[origin] ?? { x: 0, y: 0 }
    const to = after.places[i] ?? from
    const isAlone = origins.indexOf(origin) === origins.lastIndexOf(origin)
    const isCopy = origins.indexOf(origin) !== i
    // The membranes give way to the soft shape and come back at the end.
    const old = isCopy ? 0 : 1 - soft((part - 0.04) / 0.14)
    return {
      x: mix(from.x, to.x),
      y: mix(from.y, to.y),
      radius: mix(before.radius, after.radius),
      body: isAlone ? 1 : Math.max(old, soft((part - 0.84) / 0.15)),
      inside: isCopy ? soft((part - 0.08) / 0.25) : 1,
    }
  })
}

/** Which new cells come from the same old one. */
const pairsOf = ({ origins }: Division): [number, number][] =>
  origins.flatMap((origin, i): [number, number][] => {
    const last = origins.lastIndexOf(origin)
    return origins.indexOf(origin) === i && last !== i ? [[i, last]] : []
  })

/** The outline of two round cells that are still one: `waist` goes from 0 to 1 when they part. */
function pinched(from: Goal, to: Goal, look: number, waist: number): Point[] {
  const { radius } = from
  const [wide, high] = [radius * cellEdge(look, 0), radius * cellEdge(look, Math.PI / 2)]
  const [dx, dy] = [(to.x - from.x) / 2 / wide, (to.y - from.y) / 2 / high]
  const apart = Math.hypot(dx, dy)
  const turn = apart > 0.001 ? Math.atan2(dy, dx) : 0
  return Array.from({ length: 96 }, (_, i) => {
    const angle = (i / 96) * Math.PI * 2
    const along = Math.sqrt(Math.cos(angle) ** 2 + 0.01)
    const far = apart * along + Math.sqrt(Math.max(0, 1 - (apart * Math.sin(angle)) ** 2))
    const reach = far * (1 - 0.85 * waist * Math.exp(-((Math.cos(angle) / 0.3) ** 2)))
    return { x: Math.cos(angle + turn) * reach * wide, y: Math.sin(angle + turn) * reach * high }
  })
}

/** Other cells in the space. They are drawn above the player, so the player can be seen inside them. */
export class StrangersView extends Container {
  private readonly shown = new Map<Stranger, CellPicture>()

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

  private add(one: Stranger): CellPicture {
    const picture = this.addChild(new CellPicture(one))
    this.shown.set(one, picture)
    return picture
  }
}

/** A whole cell: the membrane and three organelles. */
class CellPicture extends Container {
  private readonly body: Sprite
  private readonly inside: Sprite[]
  private size = 0

  constructor(private readonly cell: CellBody) {
    super()
    this.body = createBody(cell)
    this.inside = cell.organelles.map((organelle) => {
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
    const { places, size } = placesInCell(this.cell.look, time)
    this.inside.forEach((sprite, i) => {
      const { x = 0, y = 0 } = places[i] ?? {}
      sprite.position.set(x * this.size, y * this.size)
      sprite.scale.set((size * this.size) / ORGANELLE_RADIUS)
      sprite.rotation = Math.sin(time * theme.organelle.sway.speed + i * 2) * theme.organelle.sway.angle
    })
  }

  show(body: number, inside: number): void {
    this.body.alpha = body
    for (const sprite of this.inside) sprite.alpha = inside
  }

  /** The pictures belong only to this cell. */
  remove(): void {
    for (const sprite of [this.body, ...this.inside]) sprite.destroy({ texture: true, textureSource: true })
    this.destroy({ children: true })
  }
}

function createBody({ look, organelles }: CellBody): Sprite {
  const sprite = new Sprite(drawCell(look, coloursOf(organelles)))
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
