import { Container } from 'pixi.js'
import type { Acid } from '../rules/waterAcids'
import { texts } from '../texts/en'
import { AcidPicture } from './acidPicture'

/** The amino acids that swim in the water. */
export class AcidsView extends Container {
  private readonly shown = new Map<Acid, AcidPicture>()

  update(acids: readonly Acid[], between: number, time: number): void {
    for (const acid of acids) {
      const picture = this.shown.get(acid) ?? this.add(acid)
      picture.visible = acid.away <= 0
      picture.position.set(
        acid.fromX + (acid.x - acid.fromX) * between,
        acid.fromY + (acid.y - acid.fromY) * between,
      )
      picture.scale.set(acid.scale ?? 1)
      picture.turn(time * 0.2)
    }
    if (this.shown.size > acids.length) this.removeGone(acids)
  }

  private add(acid: Acid): AcidPicture {
    const picture = new AcidPicture(acid.name, acid.radius, texts.aminoAcids[acid.name])
    this.shown.set(acid, picture)
    return this.addChild(picture)
  }

  private removeGone(acids: readonly Acid[]): void {
    for (const [acid, picture] of this.shown) {
      if (acids.includes(acid)) continue
      this.shown.delete(acid)
      picture.destroy({ children: true })
    }
  }
}
