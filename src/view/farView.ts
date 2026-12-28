import { Container } from 'pixi.js'
import { FAR, ORGANISM } from '../rules/balance'
import { farEdge } from '../rules/crowd'
import type { Kind, Traveller } from '../rules/far'
import { partLeft } from '../rules/prey'
import { chainShape } from '../rules/chain'
import { texts } from '../texts/en'
import { AcidPicture } from './acidPicture'
import { LightBridge } from './lightBridge'
import { LivePicture } from './livePicture'
import { createEvolvedPainter } from './evolutionMarks'
import { PAINTER_REACH } from './organismPicture'
import { organismColours } from './organismView'
import { paintCells } from './portrait'
import { theme } from './theme'
import { OrganellePicture, ProteinPicture } from './visitorsView'

/** One picture of someone who only swims by. */
interface Picture {
  body: Container
  update: (time: number, seconds: number) => void
  remove: () => void
}

/** Travellers are painted less often than the player: they are slow, and the frame stays free. */
const FRAME = 1 / 20
/** An organism is so many times bigger while it holds the player. */
const HOLDING = 1.5

/** Travellers from the big world. They swim behind the player. */
export class FarView extends Container {
  private readonly shown = new Map<Traveller, Picture>()
  /** Over the bodies of two organisms that hold each other. */
  private readonly whiskers = new LightBridge()
  private hold = 0

  update(
    travellers: readonly Traveller[],
    between: number,
    time: number,
    seconds: number,
    holds?: object,
  ): void {
    for (const one of travellers) {
      const picture = this.shown.get(one) ?? this.add(one)
      picture.body.position.set(
        one.fromX + (one.x - one.fromX) * between,
        one.fromY + (one.y - one.fromY) * between,
      )
      picture.update(time, seconds)
      if (one.eaten) {
        picture.body.scale.set(partLeft(one.eaten))
        picture.body.alpha = partLeft(one.eaten)
      }
      // It opens around the player that it holds.
      if (one.kind.type === 'organism') {
        const { scale } = picture.body
        scale.set(scale.x + ((one === holds ? HOLDING : 1) - scale.x) * Math.min(1, seconds * 3))
      }
    }
    for (const [one, picture] of this.shown) {
      if (travellers.includes(one)) continue
      this.shown.delete(one)
      picture.remove()
    }
    this.showDuel(travellers, time, seconds)
  }

  private showDuel(travellers: readonly Traveller[], time: number, seconds: number): void {
    const one = travellers.find(({ duel }) => duel)
    const other = one?.duel?.partner
    if (!one || !other) {
      this.hold = 0
      this.whiskers.visible = false
      return
    }
    this.hold += (1 - this.hold) * (1 - Math.exp(-seconds / 0.6))
    const [a, b] = [this.shown.get(one)?.body, this.shown.get(other)?.body]
    if (!a || !b) return
    this.addChild(this.whiskers)
    const angle = Math.atan2(b.y - a.y, b.x - a.x)
    const distance = Math.hypot(b.x - a.x, b.y - a.y) || 1
    const edges = [farEdge(one)(angle) / distance, 1 - farEdge(other)(angle + Math.PI) / distance] as const
    this.whiskers.update(a.position, b.position, edges, this.hold, time)
  }

  private add(one: Traveller): Picture {
    const picture = createPicture(one.kind, one.size)
    this.shown.set(one, picture)
    this.addChild(picture.body)
    return picture
  }
}

function createPicture(kind: Kind, size: number): Picture {
  switch (kind.type) {
    case 'acid': {
      const body = new AcidPicture(kind.name, FAR.acidRadius, texts.aminoAcids[kind.name])
      body.scale.set(size)
      return { body, update: (time) => body.turn(time * 0.2), remove: () => body.destroy({ children: true }) }
    }
    case 'protein':
      return swaying(
        new ProteinPicture(kind.chain, chainShape(kind.chain.length).reach * FAR.proteinScale),
        size,
      )
    case 'organelle':
      return swaying(new OrganellePicture(kind.organelle), size)
    case 'cells':
      return alive(FAR.cellUnit * size, (ctx, time) => paintCells(ctx, kind.cell, kind.organelles, time))
    case 'organism': {
      const colours = organismColours(kind.cell, kind.organelles)
      const { paint, reach } = createEvolvedPainter(kind.organism, colours)
      return alive(ORGANISM.radius * size, (ctx, time) => paint(ctx, colours, time), reach)
    }
  }
}

function swaying(body: ProteinPicture | OrganellePicture, size: number): Picture {
  body.scale.set(size)
  return { body, update: (time) => body.sway(time), remove: () => body.remove() }
}

/** A soft body that moves. `unit`: its radius in pixels. */
function alive(
  unit: number,
  paint: (ctx: CanvasRenderingContext2D, time: number) => void,
  reach = PAINTER_REACH,
): Picture {
  const body = new LivePicture(Math.ceil(unit * reach), FRAME)
  const { angle, speed } = theme.organism.sway
  return {
    body,
    update: (time, seconds) => {
      body.rotation = Math.sin(time * speed) * angle
      body.paint(seconds, unit, (ctx) => paint(ctx, time))
    },
    remove: () => body.remove(),
  }
}
