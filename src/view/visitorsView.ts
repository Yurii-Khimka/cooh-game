import { Container, Sprite } from 'pixi.js'
import { BEAD_RADIUS, chainShape } from '../rules/chain'
import { ORGANELLE_RADIUS, type Organelle } from '../rules/organelles'
import type { AcidName } from '../rules/acids'
import { PROTEIN_SCALE, type Visitor } from '../rules/visitors'
import { texts } from '../texts/en'
import { AcidPicture } from './acidPicture'
import { createBond } from './bond'
import { stretchBetweenEdges } from './chainView'
import { createName } from './nameLabel'
import { drawOrganelle } from './organellePicture'
import { theme } from './theme'

/** The proteins and organelles that swim in the space around the player, with their names. */
export class VisitorsView extends Container {
  private readonly shown = new Map<Visitor, ProteinPicture | OrganellePicture>()

  update(visitors: readonly Visitor[], between: number, time: number): void {
    for (const visitor of visitors) {
      const picture = this.shown.get(visitor) ?? this.add(visitor)
      picture.visible = visitor.away <= 0
      picture.position.set(
        visitor.fromX + (visitor.x - visitor.fromX) * between,
        visitor.fromY + (visitor.y - visitor.fromY) * between,
      )
      picture.scale.set(visitor.scale ?? 1)
      picture.sway(time)
    }
    for (const [visitor, picture] of this.shown) {
      if (visitors.includes(visitor)) continue
      this.shown.delete(visitor)
      picture.remove()
    }
  }

  private add(visitor: Visitor): ProteinPicture | OrganellePicture {
    const { brings } = visitor
    const picture =
      brings.type === 'organelle'
        ? new OrganellePicture(brings.organelle)
        : new ProteinPicture(brings.chain, visitor.radius)
    this.shown.set(visitor, picture)
    return this.addChild(picture)
  }
}

export class ProteinPicture extends Container {
  private readonly coil = new Container()

  constructor(chain: readonly AcidName[], radius: number) {
    super()
    const { places } = chainShape(chain.length)
    places.forEach((place, i) => {
      const previous = places[i - 1]
      if (!previous) return
      const bond = createBond(theme.chain.bond)
      stretchBetweenEdges(bond, previous, place, BEAD_RADIUS)
      this.coil.addChild(bond)
    })
    chain.forEach((name, i) => {
      const ball = new AcidPicture(name, BEAD_RADIUS)
      const { x, y } = places[i] ?? { x: 0, y: 0 }
      ball.position.set(x, y)
      this.coil.addChild(ball)
    })
    this.coil.scale.set(PROTEIN_SCALE)
    this.addChild(this.coil, createName(texts.proteinOf(chain.length), radius + theme.acid.nameGap))
  }

  sway(time: number): void {
    const { angle, speed } = theme.chain.sway
    this.coil.rotation = Math.sin(time * speed) * angle
  }

  remove(): void {
    this.destroy({ children: true })
  }
}

export class OrganellePicture extends Container {
  private readonly sprite: Sprite

  constructor(organelle: Organelle) {
    super()
    this.sprite = new Sprite(drawOrganelle(organelle))
    this.sprite.anchor.set(0.5)
    const name = texts.organelles[organelle.kind].name.toLowerCase()
    this.addChild(this.sprite, createName(name, ORGANELLE_RADIUS + theme.acid.nameGap))
  }

  sway(time: number): void {
    const { angle, speed } = theme.organelle.sway
    this.sprite.rotation = Math.sin(time * speed) * angle
  }

  /** The picture of an organelle belongs only to it. */
  remove(): void {
    this.sprite.destroy({ texture: true, textureSource: true })
    this.destroy({ children: true })
  }
}
