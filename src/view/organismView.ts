import { Container } from 'pixi.js'
import { ORGANISM } from '../rules/balance'
import { bodiesOf, type Cell } from '../rules/cell'
import { birthPart, type Organism } from '../rules/organism'
import type { Organelle } from '../rules/organelles'
import type { Player } from '../rules/player'
import { coloursOf } from './creatureColours'
import { createEvolvedPainter, looksOf } from './evolutionMarks'
import { soft, type Spot } from './geometry'
import { LivePicture } from './livePicture'
import type { OrganismColours, OrganismPainter } from './organismPicture'
import { theme } from './theme'

/** Its colour comes from all its organelles. A cell that joined keeps its own colour. */
export function organismColours(cell: Cell, organelles: readonly Organelle[]): OrganismColours {
  const cells = bodiesOf(cell, organelles)
  const [main, deep] = coloursOf(cells.flatMap((one) => one.organelles))
  return { main, deep, mothers: cells.map((one) => (one.isGuest ? coloursOf(one.organelles)[0] : null)) }
}

const PALE = { seconds: 3, alpha: 0.5, size: 0.08 } as const

/** The whole organism: a soft body that is painted again and again. */
export class OrganismView extends Container {
  /** The form and the seed of the picture. */
  private drawn = ''
  private body: { picture: LivePicture; painter: OrganismPainter; colours: OrganismColours } | null = null

  /** Seconds in which it still looks pale. */
  private pale = 0

  /** It ate too much of what it does not use: for a moment it becomes paler and a little smaller. */
  feelUnwell(): void {
    this.pale = PALE.seconds
  }

  update(player: Player, time: number, seconds: number, { x, y }: Spot): void {
    const { rising } = player
    const organism = player.organism ?? rising?.organism ?? null
    const look = organism ? `${organism.family} ${organism.seed} ${looksOf(organism.evolution)}` : ''
    if (look !== this.drawn) this.rebuild(player, organism)
    this.drawn = look
    if (!this.body) return
    const { picture, painter, colours } = this.body
    // It opens in the second half of the birth.
    const grown = rising ? soft((birthPart(rising.time) - 0.45) / 0.55) : 1
    const { sway } = theme.organism
    picture.position.set(x, y)
    this.pale = Math.max(0, this.pale - seconds)
    const pale = Math.sin((this.pale / PALE.seconds) * Math.PI)
    picture.alpha = Math.min(1, grown * 1.6) * (1 - PALE.alpha * pale)
    picture.scale.set((0.3 + 0.7 * grown) * (1 - PALE.size * pale))
    picture.rotation = Math.sin(time * sway.speed) * sway.angle
    if (grown > 0) picture.paint(seconds, ORGANISM.radius, (ctx) => painter(ctx, colours, time))
  }

  private rebuild({ cell, organelles }: Player, organism: Organism | null): void {
    this.body?.picture.remove()
    this.body = null
    if (!organism || !cell) return
    const colours = organismColours(cell, organelles)
    const { paint, reach } = createEvolvedPainter(organism, colours)
    const picture = this.addChild(new LivePicture(Math.ceil(ORGANISM.radius * reach)))
    this.body = { picture, painter: paint, colours }
  }
}
