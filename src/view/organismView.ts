import { Container, MeshPlane, type Sprite } from 'pixi.js'
import { ORGANISM } from '../rules/balance'
import { birthPart, type Organism } from '../rules/organism'
import { allOrganelles } from '../rules/cell'
import { formOf } from '../rules/organismForm'
import type { Player } from '../rules/player'
import { createBubble } from './bubble'
import { coloursOf, type Colours } from './creatureColours'
import { drawOrganism, ORGANISM_PICTURE_RADIUS, ORGANISM_REACH } from './organismPicture'
import { theme } from './theme'

interface Point {
  x: number
  y: number
}

/** The picture is a soft net with so many points on a side. */
const NET = 22

/** The whole organism. One picture on a soft net: the net moves, so the body and its threads live. */
export class OrganismView extends Container {
  private body: OrganismBody | null = null
  private drawn: Organism | null = null

  update(player: Player, time: number, { x, y }: Point): void {
    const { rising, cell } = player
    const organism = player.organism ?? rising?.organism ?? null
    if (organism?.seed !== this.drawn?.seed) {
      this.body?.remove()
      const cores = [player.organelles, ...(cell?.others ?? []).map(({ organelles }) => organelles)]
      this.body =
        organism &&
        this.addChild(
          new OrganismBody(
            organism.seed,
            coloursOf(allOrganelles(player)),
            cores.map((one) => coloursOf(one)[0]),
          ),
        )
    }
    this.drawn = organism
    if (!this.body) return
    // It opens in the second half of the birth.
    const grown = rising ? soft((birthPart(rising.time) - 0.45) / 0.55) : 1
    this.body.position.set(x, y)
    this.body.alpha = Math.min(1, grown * 1.6)
    this.body.scale.set(((0.3 + 0.7 * grown) * ORGANISM.radius) / ORGANISM_PICTURE_RADIUS)
    this.body.update(time)
  }
}

class OrganismBody extends Container {
  private readonly net: MeshPlane
  private readonly rest: Float32Array
  private readonly cores: { sprite: Sprite; x: number; y: number }[]

  constructor(seed: number, colours: Colours, coreColours: readonly string[]) {
    super()
    const { texture, cores } = drawOrganism(formOf(seed), colours)
    this.net = this.addChild(new MeshPlane({ texture, verticesX: NET, verticesY: NET }))
    const half = ORGANISM_PICTURE_RADIUS * ORGANISM_REACH
    this.rest = Float32Array.from(this.net.geometry.positions, (value) => value - half)
    this.cores = cores.map(([x, y], i) => ({
      sprite: this.addChild(createBubble({ radius: 14, colour: coreColours[i] ?? colours[0], glow: 0.75 })),
      x: x * ORGANISM_PICTURE_RADIUS,
      y: y * ORGANISM_PICTURE_RADIUS,
    }))
  }

  update(time: number): void {
    const { positions } = this.net.geometry
    for (let i = 0; i < positions.length; i += 2) {
      const { x, y } = moved(this.rest[i] ?? 0, this.rest[i + 1] ?? 0, time)
      positions[i] = x
      positions[i + 1] = y
    }
    this.net.geometry.getBuffer('aPosition').update()
    const { sway, light } = theme.organism
    this.rotation = Math.sin(time * sway.speed) * sway.angle
    this.cores.forEach(({ sprite, x, y }, i) => {
      const place = moved(x, y, time)
      sprite.position.set(place.x, place.y)
      sprite.scale.set(1 + Math.sin(time * light.speed + i * 1.6) * light.size)
    })
  }

  /** The picture belongs only to this organism; the cores share theirs. */
  remove(): void {
    this.net.texture.destroy(true)
    this.destroy({ children: true })
  }
}

/** Where a point of the body is now. The middle is calm; the further out, the more it swings. */
function moved(x: number, y: number, time: number): Point {
  const { breath, swing } = theme.organism
  const far = Math.hypot(x, y) / ORGANISM_PICTURE_RADIUS
  const angle = Math.atan2(y, x)
  const out = 1 + breath.size * Math.sin(time * breath.speed + 2 * Math.cos(angle) + far * 2)
  const turn = swing.size * far * far * Math.sin(far * 4 - time * swing.speed + 1.5 * Math.sin(angle * 2))
  const [cos, sin] = [Math.cos(turn) * out, Math.sin(turn) * out]
  return { x: x * cos - y * sin, y: x * sin + y * cos }
}

const soft = (value: number): number => {
  const part = Math.min(1, Math.max(0, value))
  return part * part * (3 - 2 * part)
}
