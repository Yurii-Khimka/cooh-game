import { Container, Graphics } from 'pixi.js'
import { ATOM_RADIUS } from '../rules/atoms'
import type { Player } from '../rules/world'
import { createBubble } from './bubble'
import { theme } from './theme'

interface Orbit {
  ring: Container
  electron: Graphics
}

/** The player while it is one atom: a glass shell, the atom and two electrons around it. */
export class PlayerView extends Container {
  private readonly orbits: Orbit[]
  private readonly orbitWidth: number
  private readonly orbitHeight: number

  constructor(player: Player) {
    super()
    const { shell, core, orbit } = theme.player
    const radius = ATOM_RADIUS[player.atom] + core.extraRadius
    this.orbitWidth = radius * 1.9
    this.orbitHeight = radius * 0.75

    this.addChild(
      createBubble({ radius: player.radius + shell.extraRadius, colour: shell.colour, glow: shell.glow }),
    )
    this.orbits = [0, 1].map(() => {
      const ring = new Container()
      const line = new Graphics()
        .ellipse(0, 0, this.orbitWidth, this.orbitHeight)
        .stroke({ color: orbit.colour, alpha: orbit.alpha, width: orbit.width })
      const electron = new Graphics().circle(0, 0, orbit.electronRadius).fill(orbit.electron)
      ring.addChild(line, electron)
      this.addChild(ring)
      return { ring, electron }
    })
    this.addChild(
      createBubble({ radius, colour: theme.atoms[player.atom], glow: core.glow, letter: player.atom }),
    )
  }

  update(time: number, x: number, y: number): void {
    this.position.set(x, y)
    this.orbits.forEach(({ ring, electron }, k) => {
      ring.rotation = time * 0.64 + k * 1.1
      const angle = time * (2.2 + k * 0.7)
      electron.position.set(Math.cos(angle) * this.orbitWidth, Math.sin(angle) * this.orbitHeight)
    })
  }
}
