import { Container, Sprite } from 'pixi.js'
import type { Atom } from '../rules/atoms'
import { createBubble, drawTexture, withAlpha } from './bubble'
import { theme } from './theme'

const BOND_LENGTH = 32

/** All atoms that swim in the water, and the thin bonds of the pairs. */
export class AtomsView extends Container {
  private readonly bonds = new Container()
  private readonly bubbles = new Container()
  private readonly shown = new Map<Atom, Sprite>()
  private readonly bondTexture = drawBond()

  constructor() {
    super()
    this.addChild(this.bonds, this.bubbles)
  }

  /** `between` says how far we are from the last step to the next one, from 0 to 1. */
  update(atoms: readonly Atom[], between: number): void {
    let pairs = 0
    for (const atom of atoms) {
      const bubble = this.shown.get(atom) ?? this.add(atom)
      bubble.position.set(
        atom.fromX + (atom.x - atom.fromX) * between,
        atom.fromY + (atom.y - atom.fromY) * between,
      )
    }
    for (const atom of atoms) {
      const from = this.shown.get(atom)
      const to = atom.pair && this.shown.get(atom.pair.partner)
      if (from && to) this.stretchBond(pairs++, from, to)
    }
    for (let i = pairs; i < this.bonds.children.length; i++) this.bonds.getChildAt(i).visible = false
    if (this.shown.size > atoms.length) this.removeGone(atoms)
  }

  private add(atom: Atom): Sprite {
    const bubble = createBubble({
      radius: atom.radius,
      colour: theme.atoms[atom.kind],
      glow: theme.atomGlow,
      letter: atom.kind,
    })
    this.shown.set(atom, bubble)
    return this.bubbles.addChild(bubble)
  }

  private removeGone(atoms: readonly Atom[]): void {
    for (const [atom, bubble] of this.shown) {
      if (atoms.includes(atom)) continue
      this.shown.delete(atom)
      bubble.destroy()
    }
  }

  private stretchBond(index: number, from: Sprite, to: Sprite): void {
    let bond = this.bonds.children[index]
    if (!bond) {
      const sprite = new Sprite(this.bondTexture)
      sprite.anchor.set(0, 0.5)
      bond = this.bonds.addChild(sprite)
    }
    const dx = to.x - from.x
    const dy = to.y - from.y
    bond.visible = true
    bond.position.copyFrom(from.position)
    bond.rotation = Math.atan2(dy, dx)
    bond.scale.x = Math.hypot(dx, dy) / BOND_LENGTH
  }
}

function drawBond() {
  const { colour, width } = theme.pairBond
  const height = width + 2
  return drawTexture(BOND_LENGTH, height, 2, (ctx) => {
    const fade = ctx.createLinearGradient(0, 0, BOND_LENGTH, 0)
    fade.addColorStop(0, withAlpha(colour, 0.9))
    fade.addColorStop(1, withAlpha(colour, 0.35))
    ctx.fillStyle = fade
    ctx.fillRect(0, 1, BOND_LENGTH, width)
  })
}
