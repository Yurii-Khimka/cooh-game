import { Container, Sprite } from 'pixi.js'
import { CELL, ORGANISM } from '../rules/balance'
import { bodiesOf, type Cell, type CellBody } from '../rules/cell'
import { bodyOf, GROUP_UNIT, groupEdge, GROUPS, type GroupShape } from '../rules/cellShape'
import type { Division } from '../rules/division'
import { birthPart } from '../rules/organism'
import { ORGANELLE_RADIUS, type Organelle } from '../rules/organelles'
import type { Player } from '../rules/player'
import type { Stranger } from '../rules/strangers'
import { CELL_PICTURE_RADIUS, drawCell, placesInCell } from './cellPicture'
import { coloursOf } from './creatureColours'
import { soft, type Site } from './geometry'
import { LivePicture } from './livePicture'
import { drawOrganelle } from './organellePicture'
import { paintTissue, TISSUE_LOOK, type TissueCell } from './tissuePicture'
import { theme } from './theme'

interface Point {
  x: number
  y: number
}

interface Melting {
  picture: CellPicture
  left: number
  from: Point
  /** Where it goes: a cell that joins melts into its new place. */
  to: Point
}

/** Seconds in which a single cell melts away or into the others. */
const MELT = 1.5
/** The picture of two or more cells reaches this many units. */
const TISSUE_REACH = 1.45
/** Two halves of a cell begin so far on their way, so their wall stands in the right place at once. */
const FIRST_STEP = 0.08
/** A cell that joins grows from nothing. */
const NO_ROOM = -0.9

/** The cells of the player. The organelles of the first one have their own view above it. */
export class CellView extends Container {
  /** The first cell, from the middle of the player. `look` says how its organelles stand. */
  readonly first = { x: 0, y: 0, radius: bodyOf(0, 'brick', 1).reach, alpha: 1, look: 0 }
  private single: Sprite | null = null
  private look = -1
  private oldest: Organelle | undefined
  private tissue: LivePicture | null = null
  /** How much of the shared picture is seen; the rest is the single cell. */
  private shared = 0
  private group: Omit<GroupShape, 'places'> = GROUPS.brick[0]
  private sites = new Map<CellBody | null, Site>()
  private others: readonly CellBody[] = []
  private readonly melting: Melting[] = []

  update(player: Player, time: number, seconds: number, { x, y }: Point): void {
    const { cell, birth, division, rising } = player
    const settle = 1 - Math.exp(-seconds / theme.organelle.settleTime)
    const look = player.organism ? -1 : (cell?.look ?? birth?.look ?? -1)
    // Two creatures can have the same look, so the organelles are compared too.
    const isOther = look >= 0 && player.organelles[0] !== this.oldest
    if (look !== this.look || isOther) this.rebuild(look, player.organelles)
    // Without a cell the organelles are the player itself. Only in an organism they are gone.
    this.first.alpha = player.organism ? 0 : 1
    this.meltAll(seconds, x, y)
    if (!this.single || player.organism) return

    const isShared = Boolean(cell && (division ?? cell.others.length > 0))
    const goal = isShared ? 1 : 0
    // A loaded creature is there at once.
    this.shared = seconds === 0 && this.shared === 0 ? goal : this.shared + (goal - this.shared) * settle
    if (Math.abs(goal - this.shared) < 0.01) this.shared = goal

    const grown = cell ? 1 : soft(((birth?.time ?? 0) / CELL.birthSeconds - 0.25) / 0.75)
    const alone = bodyOf(look, 'brick', 1).reach
    this.single.position.set(x, y)
    breathe(this.single, alone * (0.5 + 0.5 * grown), time)
    this.single.alpha = grown * (1 - this.shared)
    Object.assign(this.first, { x: 0, y: 0, radius: alone, look })
    if (this.shared === 0 || !cell) {
      if (cell) this.others = cell.others
      this.sites.clear()
      if (this.tissue) this.tissue.visible = false
      return
    }

    this.watchOthers(cell, division)
    this.moveSites(cell, division, settle)
    this.tissue ??= this.addChildAt(new LivePicture(Math.ceil(GROUP_UNIT * TISSUE_REACH)), 0)
    const part = rising ? birthPart(rising.time) : 0
    const { tissue } = this
    tissue.visible = true
    tissue.position.set(x, y)
    tissue.scale.set(1 - 0.35 * soft(part / 0.6))
    tissue.alpha = this.shared * (1 - soft((part - 0.4) / 0.4))
    tissue.paint(seconds, GROUP_UNIT, (ctx) => {
      const [middle] = this.paintShared(ctx, player, cell, division, time)
      if (middle) this.middle = middle
    })
    // The organelles of the first cell follow it.
    const scale = GROUP_UNIT * tissue.scale.x
    const { middle } = this
    this.first.x = middle.x * scale * this.shared
    this.first.y = middle.y * scale * this.shared
    this.first.radius = alone + (middle.radius * scale - alone) * this.shared
    this.first.alpha = 1 - soft((part - 0.4) / 0.4)
    if (this.shared > 0.5) this.first.look = TISSUE_LOOK
  }

  private middle = { x: 0, y: 0, radius: 0.8 }

  /** While the cells divide, the old walls give way to the new ones. */
  private paintShared(
    ctx: CanvasRenderingContext2D,
    { organelles }: Player,
    cell: Cell,
    division: Division | null,
    time: number,
  ): { x: number; y: number; radius: number }[] {
    const edge = groupEdge(this.group)
    const { layout, look } = cell
    const cells = division?.cells ?? bodiesOf(cell, organelles)
    const paint = (list: readonly CellBody[], keyOf: (one: CellBody, i: number) => CellBody | null) =>
      paintTissue(
        ctx,
        {
          layout,
          look,
          edge,
          cells: list.map((one, i): TissueCell => {
            const site = this.sites.get(keyOf(one, i)) ?? { x: 0, y: 0, weight: 0 }
            const [colour] = coloursOf(one.organelles)
            return { ...site, colour, organelles: i === 0 ? null : one.organelles }
          }),
        },
        time,
      )
    const key = (one: CellBody, i: number): CellBody | null => (i === 0 ? null : one)
    const isNew = division ? soft(division.time / CELL.divisionSeconds / 0.2) : 1
    if (!division || isNew === 1) return paint(cells, key)
    const { origins } = division
    const old = cells.filter((_, i) => origins.indexOf(origins[i] ?? 0) === i)
    ctx.globalAlpha = 1 - isNew
    const before = paint(old, key)
    ctx.globalAlpha = isNew
    const after = paint(cells, key)
    ctx.globalAlpha = 1
    const mix = (a = 0, b = 0): number => a + (b - a) * isNew
    return [
      {
        x: mix(before[0]?.x, after[0]?.x),
        y: mix(before[0]?.y, after[0]?.y),
        radius: mix(before[0]?.radius, after[0]?.radius),
      },
    ]
  }

  /** Moves the common outline and the middles of the cells to where they should be. */
  private moveSites(cell: Cell, division: Division | null, settle: number): void {
    const shapes = GROUPS[cell.layout]
    const now = shapes[cell.others.length] ?? shapes[0]
    const all: (CellBody | null)[] = [null, ...(division?.cells.slice(1) ?? cell.others)]
    const isFirst = this.sites.size === 0
    const next = new Map<CellBody | null, Site>()
    if (division) {
      const after = shapes[division.cells.length - 1] ?? now
      const part = soft(division.time / CELL.divisionSeconds)
      const mix = (a: number, b: number, share = part): number => a + (b - a) * share
      this.group = {
        wide: mix(now.wide, after.wide),
        high: mix(now.high, after.high),
        square: mix(now.square, after.square),
      }
      all.forEach((one, i) => {
        const from = now.places[division.origins[i] ?? 0] ?? { x: 0, y: 0 }
        const to = after.places[i] ?? from
        const share = Math.max(part, FIRST_STEP)
        next.set(one, { x: mix(from.x, to.x, share), y: mix(from.y, to.y, share), weight: 0 })
      })
    } else {
      const pace = isFirst ? 1 : settle
      const mix = (a: number, b: number): number => a + (b - a) * pace
      this.group = {
        wide: mix(this.group.wide, now.wide),
        high: mix(this.group.high, now.high),
        square: mix(this.group.square, now.square),
      }
      all.forEach((one, i) => {
        const goal = now.places[i] ?? { x: 0, y: 0 }
        const old = this.sites.get(one) ?? { ...goal, weight: isFirst ? 0 : NO_ROOM }
        next.set(one, { x: mix(old.x, goal.x), y: mix(old.y, goal.y), weight: mix(old.weight, 0) })
      })
    }
    this.sites = next
  }

  /** A cell that joins swims to its place; a cell that is gone melts away. */
  private watchOthers({ layout, others }: Cell, division: Division | null): void {
    if (division) {
      this.others = division.cells.slice(1)
      return
    }
    const place = (i: number, count: number): Point => {
      const { x, y } = GROUPS[layout][count - 1]?.places[i] ?? { x: 0, y: 0 }
      return { x: x * GROUP_UNIT, y: y * GROUP_UNIT }
    }
    others.forEach((one, i) => {
      if (this.others.includes(one) || !one.from) return
      this.melt(one, one.from, place(i + 1, others.length + 1))
      one.from = undefined
    })
    this.others.forEach((one, i) => {
      if (others.includes(one)) return
      const here = place(i + 1, this.others.length + 1)
      this.melt(one, here, { x: here.x * 1.6, y: here.y * 1.6 })
    })
    this.others = others.slice()
  }

  private melt(one: CellBody, from: Point, to: Point): void {
    this.melting.push({ picture: this.addChild(new CellPicture(one)), left: MELT, from, to })
  }

  private meltAll(seconds: number, x: number, y: number): void {
    for (const one of [...this.melting]) {
      one.left -= seconds
      const part = soft(1 - one.left / MELT)
      const { picture, from, to } = one
      picture.position.set(x + from.x + (to.x - from.x) * part, y + from.y + (to.y - from.y) * part)
      picture.update(MELTING_RADIUS, one.left, seconds)
      picture.alpha = Math.max(0, 1 - part)
      if (one.left > 0) continue
      this.melting.splice(this.melting.indexOf(one), 1)
      picture.remove()
    }
  }

  private rebuild(look: number, organelles: readonly Organelle[]): void {
    this.look = look
    this.oldest = organelles[0]
    this.single?.destroy({ texture: true, textureSource: true })
    this.single = look < 0 ? null : this.addChild(createBody({ look, organelles }))
    this.tissue?.remove()
    this.tissue = null
    this.shared = 0
    this.sites.clear()
    this.others = []
  }
}

const MELTING_RADIUS = 73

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
      // A cell that an organism takes in melts away.
      picture.alpha =
        one.eaten === undefined ? 1 : Math.min(1, one.eaten / ORGANISM.prey.swallowSeconds + 0.1)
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
