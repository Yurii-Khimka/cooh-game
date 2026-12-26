import { Container, type Sprite } from 'pixi.js'
import type { AcidName } from '../rules/acids'
import { ORGANELLE } from '../rules/balance'
import { BEAD_RADIUS, playerChain } from '../rules/chain'
import type { Player } from '../rules/player'
import { AcidPicture } from './acidPicture'
import { createBond, stretch } from './bond'
import { theme } from './theme'

interface Point {
  x: number
  y: number
}

/** The player as a chain: amino acids in a soft coil, tied with golden peptide bonds. */
export class ChainView extends Container {
  private readonly bonds = new Container<Sprite>()
  private readonly balls = new Container<AcidPicture>()
  private readonly tie = createBond(theme.player.bonds[1])
  private shown = ''
  /** The balls of a long chain are smaller. */
  private size = 1
  /** Where the last amino acid of a try was, from the middle of the player: it slides in from there. */
  private lastPartner: Point | null = null

  constructor() {
    super()
    this.visible = false
    this.addChild(this.tie, this.bonds, this.balls)
  }

  /** `partner` is the place of the amino acid of a try, on the screen. */
  update(
    { chain, organelles, folding, birth }: Player,
    time: number,
    seconds: number,
    { x, y }: Point,
    partner: Point | null,
  ): void {
    this.visible = chain.length > 1 || (chain.length === 1 && organelles.length > 0)
    if (!this.visible) {
      this.shown = ''
      this.lastPartner = partner ? { x: partner.x - x, y: partner.y - y } : this.lastPartner
      return
    }
    const last = partner ? { x: partner.x - x, y: partner.y - y } : null
    if (chain.join() !== this.shown) this.rebuild(chain, this.lastPartner)
    this.lastPartner = last ?? this.lastPartner
    this.position.set(x, y)
    // An unfinished chain melts into the new cell.
    this.alpha = birth ? Math.max(0, 1 - birth.time / 3) : 1
    // A full chain pulls itself together and melts into the organelle.
    const folded = folding ? Math.min(1, folding.time / ORGANELLE.foldSeconds) : 0
    const tight = 1 - 0.85 * folded * folded
    this.balls.alpha = this.bonds.alpha = Math.min(1, (1 - folded) * 2.5)

    const { angle, speed } = theme.chain.sway
    const sway = Math.sin(time * speed) * angle
    const settle = 1 - Math.exp(-seconds / theme.player.molecule.settleTime)
    const { places, scale } = playerChain(chain.length)
    this.size += (scale - this.size) * settle
    places.forEach((place, i) => {
      const ball = this.balls.children[i]
      if (!ball) return
      const turn = sway + folded * folded * 1.5
      const goalX = (place.x * Math.cos(turn) - place.y * Math.sin(turn)) * tight
      const goalY = (place.x * Math.sin(turn) + place.y * Math.cos(turn)) * tight
      ball.scale.set(this.size * (1 - 0.6 * folded * folded))
      ball.x += (goalX - ball.x) * settle
      ball.y += (goalY - ball.y) * settle
      ball.turn(Math.sin(time * 0.7 + i) * 0.15)
      const previous = this.balls.children[i - 1]
      const bond = this.bonds.children[i - 1]
      if (previous && bond) stretchBetweenEdges(bond, previous, ball, BEAD_RADIUS * this.size)
    })
    const end = this.balls.children.at(-1)
    this.tie.visible = last !== null
    if (last && end) stretch(this.tie, end, last)
  }

  /** The balls that were here keep their places and slide to the new ones. */
  private rebuild(chain: readonly AcidName[], from: Point | null): void {
    const isLonger = this.shown !== '' && chain.join().startsWith(this.shown)
    if (!isLonger) {
      for (const child of [...this.balls.removeChildren(), ...this.bonds.removeChildren()]) {
        child.destroy({ children: true })
      }
    }
    this.shown = chain.join()
    for (const name of chain.slice(this.balls.children.length)) {
      const ball = new AcidPicture(name, BEAD_RADIUS)
      const end = this.balls.children.at(-1)
      const start = this.balls.children.length > 0 || chain.length === 1 ? (from ?? end) : null
      if (start) ball.position.copyFrom(start)
      if (end) {
        this.bonds.addChild(createBond(theme.chain.bond))
      }
      this.balls.addChild(ball)
    }
  }
}

/** The line shows only between the balls, not over them. */
export function stretchBetweenEdges(bond: Sprite, from: Point, to: Point, radius: number): void {
  const distance = Math.hypot(to.x - from.x, to.y - from.y)
  bond.visible = distance > radius * 2
  if (!bond.visible) return
  const part = radius / distance
  const [x, y] = [(to.x - from.x) * part, (to.y - from.y) * part]
  stretch(bond, { x: from.x + x, y: from.y + y }, { x: to.x - x, y: to.y - y })
}
