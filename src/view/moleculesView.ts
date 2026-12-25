import { Container, Text, type Sprite } from 'pixi.js'
import { MOLECULE_LIFE, type WaterMolecule } from '../rules/waterMolecules'
import type { Molecule } from '../rules/molecules'
import { createBond, stretch } from './bond'
import { createBubble } from './bubble'
import { theme } from './theme'

/** The molecules that swim in the water, with their names. */
export class MoleculesView extends Container {
  private readonly shown = new Map<WaterMolecule, MoleculePicture>()

  update(molecules: readonly WaterMolecule[], between: number): void {
    for (const one of molecules) {
      let picture = this.shown.get(one)
      // It can lose an atom, then it is another molecule.
      if (picture && picture.molecule !== one.molecule) {
        picture.destroy({ children: true })
        picture = undefined
      }
      if (!picture) {
        picture = this.addChild(new MoleculePicture(one.molecule))
        this.shown.set(one, picture)
      }
      picture.position.set(
        one.fromX + (one.x - one.fromX) * between,
        one.fromY + (one.y - one.fromY) * between,
      )
      picture.turn(one.turn)
    }
    if (this.shown.size > molecules.length) this.removeGone(molecules)
  }

  private removeGone(molecules: readonly WaterMolecule[]): void {
    for (const [one, picture] of this.shown) {
      if (molecules.includes(one)) continue
      this.shown.delete(one)
      picture.destroy({ children: true })
    }
  }
}

/** The atoms go around the middle, but their letters stay upright. */
class MoleculePicture extends Container {
  private readonly bubbles: Sprite[]
  private readonly lines: { sprite: Sprite; from: Sprite; to: Sprite; offset: number }[]

  constructor(readonly molecule: Molecule) {
    super()
    const { shape } = molecule
    const { scale } = MOLECULE_LIFE
    this.bubbles = shape.atoms.map(({ kind, radius }) =>
      createBubble({ radius: radius * scale, colour: theme.atoms[kind], glow: theme.atomGlow, letter: kind }),
    )
    this.lines = shape.bonds.flatMap(({ from, to, order }) => {
      const [a, b] = [this.bubbles[from], this.bubbles[to]]
      if (!a || !b) return []
      const { offsets, width } = theme.player.bonds[order as 1 | 2 | 3]
      const look = { colour: theme.meeting.colour, width: width * scale, from: 0.8, to: 0.8 }
      return offsets.map((offset) => ({
        sprite: createBond(look),
        from: a,
        to: b,
        offset: offset * scale,
      }))
    })
    const { nameSize, nameColour, nameGap } = theme.acid
    const name = new Text({
      text: molecule.name,
      anchor: { x: 0.5, y: 0 },
      style: {
        fontFamily: [theme.textFont.name, 'sans-serif'],
        fontWeight: '500',
        fontSize: nameSize,
        fill: nameColour,
      },
    })
    name.y = shape.reach * scale + nameGap
    this.addChild(...this.lines.map(({ sprite }) => sprite), ...this.bubbles, name)
  }

  turn(angle: number): void {
    const { scale } = MOLECULE_LIFE
    const [cos, sin] = [Math.cos(angle) * scale, Math.sin(angle) * scale]
    this.molecule.shape.atoms.forEach(({ x, y }, i) => {
      this.bubbles[i]?.position.set(x * cos - y * sin, x * sin + y * cos)
    })
    for (const { sprite, from, to, offset } of this.lines) stretch(sprite, from, to, offset)
  }
}
