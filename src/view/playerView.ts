import { Container, Graphics, type Sprite } from 'pixi.js'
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
  private readonly calmShell: Sprite
  private readonly readyShell: Sprite
  private readonly orbits: Orbit[]
  private readonly orbitWidth: number
  private readonly orbitHeight: number

  constructor(player: Player) {
    super()
    const { shell, core, orbit } = theme.player
    const kind = player.atoms[0] ?? 'O'
    const radius = ATOM_RADIUS[kind] + core.extraRadius
    this.orbitWidth = radius * 1.9
    this.orbitHeight = radius * 0.75

    const shellRadius = player.radius + shell.extraRadius
    this.calmShell = createBubble({ radius: shellRadius, colour: shell.colour, glow: shell.glow })
    this.readyShell = createBubble({ radius: shellRadius, colour: shell.readyColour, glow: shell.glow })
    this.readyShell.alpha = 0
    this.addChild(this.calmShell, this.readyShell)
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
    this.addChild(createBubble({ radius, colour: theme.atoms[kind], glow: core.glow, letter: kind }))
  }

  /** `ready`: there is enough energy for a try, so the shell turns gold. */
  update(time: number, seconds: number, x: number, y: number, ready: boolean): void {
    this.position.set(x, y)
    const change = seconds / theme.player.shell.changeTime
    this.readyShell.alpha = Math.min(1, Math.max(0, this.readyShell.alpha + (ready ? change : -change)))
    this.calmShell.alpha = 1 - this.readyShell.alpha
    this.orbits.forEach(({ ring, electron }, k) => {
      ring.rotation = time * 0.64 + k * 1.1
      const angle = time * (2.2 + k * 0.7)
      electron.position.set(Math.cos(angle) * this.orbitWidth, Math.sin(angle) * this.orbitHeight)
    })
  }
}
