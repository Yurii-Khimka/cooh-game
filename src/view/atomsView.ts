import { Container, type Sprite } from 'pixi.js'
import type { Atom } from '../rules/atoms'
import { createBond, stretch } from './bond'
import { createBubble } from './bubble'
import { theme } from './theme'

/** All atoms that swim in the water, and the thin bonds of the pairs. */
export class AtomsView extends Container {
  private readonly bonds = new Container<Sprite>()
  private readonly bubbles = new Container()
  private readonly shown = new Map<Atom, Sprite>()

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
      bubble.scale.set(atom.scale ?? 1)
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
    const bond = this.bonds.children[index] ?? this.bonds.addChild(createBond(theme.pairBond))
    bond.visible = true
    stretch(bond, from, to)
  }
}
