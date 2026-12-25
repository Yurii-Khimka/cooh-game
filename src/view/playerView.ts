import { Container, Graphics, type Sprite } from 'pixi.js'
import { ATOM_RADIUS } from '../rules/atoms'
import type { Molecule } from '../rules/molecules'
import { SHELL_EXTRA, type Player } from '../rules/player'
import type { Shape } from '../rules/shape'
import { createBond, stretch } from './bond'
import { createBubble } from './bubble'
import { theme } from './theme'

interface Point {
  x: number
  y: number
}

interface Part extends Point {
  kind: string
  bubble: Sprite
}

/** The shell is drawn in a few sizes only and then scaled a little. */
const SHELL_SIZES = [44, 66, 96, 140] as const

/** The player: a glass shell with one atom and its electrons, or with a molecule in its real shape. */
export class PlayerView extends Container {
  private readonly shells = new Container()
  private readonly bonds = new Container()
  private readonly halos = new Container()
  private readonly atoms = new Container()
  private readonly tie = createBond(theme.player.bonds[1])
  private shellRadius = 0
  private shellSize = 0
  private readiness = 0
  private molecule: Molecule | null = null
  private parts: Part[] = []
  private lines: { sprite: Sprite; from: Part; to: Part; offset: number }[] = []
  private freeEnds: { sprite: Sprite; part: Part }[] = []
  private electrons: Electrons | null = null

  constructor() {
    super()
    this.tie.visible = false
    this.addChild(this.shells, this.tie, this.bonds, this.halos, this.atoms)
  }

  /**
   * `ready`: there is enough energy for a try, so the shell turns gold.
   * `x`, `y` and `partner` (the atom of a try) are places on the screen.
   */
  update(
    player: Player,
    time: number,
    seconds: number,
    { x, y }: Point,
    ready: boolean,
    partner: Point | null,
  ): void {
    this.position.set(x, y)
    // A chain and organelles have their own pictures.
    this.visible = player.chain.length < 2 && player.organelles.length === 0
    if (!this.visible) return
    if (player.molecule !== this.molecule) {
      this.rebuild(player.molecule, partner ? { x: partner.x - x, y: partner.y - y } : null)
    }
    const settle = 1 - Math.exp(-seconds / theme.player.molecule.settleTime)
    this.updateShell(player.radius + SHELL_EXTRA, seconds, settle, ready)
    this.updateParts(player.molecule.shape, time, settle)
    this.updateTie(partner && { x: partner.x - x, y: partner.y - y })
    this.electrons?.update(time)
  }

  /** The place of an atom of the player that is nearest to a point, both from the middle of the player. */
  private nearestPart(point: Point): Point {
    let best: Point = { x: 0, y: 0 }
    let least = Number.POSITIVE_INFINITY
    for (const part of this.parts) {
      const distance = Math.hypot(part.x - point.x, part.y - point.y)
      if (distance < least) [least, best] = [distance, part]
    }
    return best
  }

  private updateShell(radius: number, seconds: number, settle: number, ready: boolean): void {
    this.shellRadius =
      this.shellRadius === 0 ? radius : this.shellRadius + (radius - this.shellRadius) * settle
    const size = SHELL_SIZES.find((candidate) => candidate >= radius * 0.85) ?? 140
    if (size !== this.shellSize) {
      this.shellSize = size
      const { colour, readyColour, glow } = theme.player.shell
      for (const old of this.shells.removeChildren()) old.destroy()
      this.shells.addChild(
        createBubble({ radius: size, colour, glow }),
        createBubble({ radius: size, colour: readyColour, glow }),
      )
    }
    const change = seconds / theme.player.shell.changeTime
    this.readiness = Math.min(1, Math.max(0, this.readiness + (ready ? change : -change)))
    this.shells.scale.set(this.shellRadius / size)
    this.shells.getChildAt(0).alpha = 1 - this.readiness
    this.shells.getChildAt(1).alpha = this.readiness
  }

  /** Atoms slide to their new places, while the whole molecule sways slowly. */
  private updateParts({ atoms }: Shape, time: number, settle: number): void {
    const { angle, speed } = theme.player.molecule.sway
    const turn = Math.sin(time * speed) * angle
    const cos = Math.cos(turn)
    const sin = Math.sin(turn)
    this.parts.forEach((part, i) => {
      const goal = atoms[i]
      if (!goal) return
      part.x += (goal.x * cos - goal.y * sin - part.x) * settle
      part.y += (goal.x * sin + goal.y * cos - part.y) * settle
      part.bubble.position.set(part.x, part.y)
    })
    for (const { sprite, from, to, offset } of this.lines) stretch(sprite, from, to, offset)
    for (const { sprite, part } of this.freeEnds) {
      sprite.position.set(part.x, part.y)
      sprite.alpha = 0.6 + 0.4 * Math.sin(time * 2.5)
    }
  }

  private updateTie(partner: Point | null): void {
    this.tie.visible = partner !== null
    if (partner) stretch(this.tie, this.nearestPart(partner), partner)
  }

  /** Atoms that stay keep their places on the screen and slide from there; the new one comes from the water. */
  private rebuild(molecule: Molecule, newcomer: Point | null): void {
    const { shape } = molecule
    const isFirst = this.molecule === null
    this.molecule = molecule
    const old = [...this.parts]
    for (const child of [...this.atoms.removeChildren(), ...this.bonds.removeChildren()])
      child.destroy({ children: true })
    for (const child of this.halos.removeChildren()) child.destroy()
    this.electrons = null

    const alone = shape.atoms.length === 1
    this.parts = shape.atoms.map((goal) => {
      const same = old.filter(({ kind }) => kind === goal.kind)
      const far = (part: Point): number => Math.hypot(part.x - goal.x, part.y - goal.y)
      const nearest = same.sort((a, b) => far(a) - far(b))[0]
      if (nearest) old.splice(old.indexOf(nearest), 1)
      const { x, y } = nearest ?? (isFirst ? goal : (newcomer ?? goal))
      const { core, molecule: look } = theme.player
      const bubble = createBubble({
        radius: alone ? ATOM_RADIUS[goal.kind] + core.extraRadius : goal.radius,
        colour: theme.atoms[goal.kind],
        glow: alone ? core.glow : look.glow,
        letter: goal.kind,
      })
      return { kind: goal.kind, x, y, bubble }
    })
    if (alone && shape.atoms[0]) {
      this.electrons = new Electrons(ATOM_RADIUS[shape.atoms[0].kind] + theme.player.core.extraRadius)
      this.atoms.addChild(this.electrons)
    }
    this.atoms.addChild(...this.parts.map(({ bubble }) => bubble))

    this.lines = shape.bonds.flatMap(({ from, to, order }) => {
      const a = this.parts[from]
      const b = this.parts[to]
      if (!a || !b) return []
      const { offsets, ...look } = theme.player.bonds[order as 1 | 2 | 3]
      return offsets.map((offset) => ({ sprite: createBond(look), from: a, to: b, offset }))
    })
    if (this.lines.length > 0) this.bonds.addChild(...this.lines.map(({ sprite }) => sprite))

    this.freeEnds = []
    if (molecule.stable || alone) return
    shape.atoms.forEach(({ free, radius }, i) => {
      const part = this.parts[i]
      if (free <= 0 || !part) return
      const { colour, glow } = theme.player.freeBond
      const sprite = createBubble({ radius, colour, glow })
      this.halos.addChild(sprite)
      this.freeEnds.push({ sprite, part })
    })
  }
}

/** Two electrons on their rings around a single atom. */
class Electrons extends Container {
  private readonly orbits: { ring: Container; electron: Graphics }[]
  private readonly wide: number
  private readonly high: number

  constructor(radius: number) {
    super()
    const { orbit } = theme.player
    this.wide = radius * 1.9
    this.high = radius * 0.75
    this.orbits = [0, 1].map(() => {
      const ring = new Container()
      const line = new Graphics()
        .ellipse(0, 0, this.wide, this.high)
        .stroke({ color: orbit.colour, alpha: orbit.alpha, width: orbit.width })
      const electron = new Graphics().circle(0, 0, orbit.electronRadius).fill(orbit.electron)
      ring.addChild(line, electron)
      this.addChild(ring)
      return { ring, electron }
    })
  }

  update(time: number): void {
    this.orbits.forEach(({ ring, electron }, k) => {
      ring.rotation = time * 0.64 + k * 1.1
      const angle = time * (2.2 + k * 0.7)
      electron.position.set(Math.cos(angle) * this.wide, Math.sin(angle) * this.high)
    })
  }
}
