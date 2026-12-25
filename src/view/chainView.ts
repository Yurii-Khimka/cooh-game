import { Container, type Sprite } from 'pixi.js'
import type { AcidName } from '../rules/acids'
import { BEAD_RADIUS, chainShape } from '../rules/chain'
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

  constructor() {
    super()
    this.visible = false
    this.addChild(this.tie, this.bonds, this.balls)
  }

  /** `partner` is the place of the amino acid of a try, on the screen. */
  update(
    chain: readonly AcidName[],
    time: number,
    seconds: number,
    { x, y }: Point,
    partner: Point | null,
  ): void {
    this.visible = chain.length > 1
    if (!this.visible) {
      this.shown = ''
      return
    }
    const last = partner ? { x: partner.x - x, y: partner.y - y } : null
    if (chain.join() !== this.shown) this.rebuild(chain)
    this.position.set(x, y)

    const { angle, speed } = theme.chain.sway
    const sway = Math.sin(time * speed) * angle
    const settle = 1 - Math.exp(-seconds / theme.player.molecule.settleTime)
    chainShape(chain.length).places.forEach((place, i) => {
      const ball = this.balls.children[i]
      if (!ball) return
      const goalX = place.x * Math.cos(sway) - place.y * Math.sin(sway)
      const goalY = place.x * Math.sin(sway) + place.y * Math.cos(sway)
      ball.x += (goalX - ball.x) * settle
      ball.y += (goalY - ball.y) * settle
      ball.turn(Math.sin(time * 0.7 + i) * 0.15)
      const previous = this.balls.children[i - 1]
      const bond = this.bonds.children[i - 1]
      if (previous && bond) stretchBetweenEdges(bond, previous, ball)
    })
    const end = this.balls.children.at(-1)
    this.tie.visible = last !== null
    if (last && end) stretch(this.tie, end, last)
  }

  /** The balls that were here keep their places and slide to the new ones. */
  private rebuild(chain: readonly AcidName[]): void {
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
      if (end) {
        ball.position.copyFrom(end.position)
        this.bonds.addChild(createBond(theme.chain.bond))
      }
      this.balls.addChild(ball)
    }
  }
}

/** The line shows only between the balls, not over them. */
function stretchBetweenEdges(bond: Sprite, from: Point, to: Point): void {
  const distance = Math.hypot(to.x - from.x, to.y - from.y)
  bond.visible = distance > BEAD_RADIUS * 2
  if (!bond.visible) return
  const part = BEAD_RADIUS / distance
  const [x, y] = [(to.x - from.x) * part, (to.y - from.y) * part]
  stretch(bond, { x: from.x + x, y: from.y + y }, { x: to.x - x, y: to.y - y })
}
