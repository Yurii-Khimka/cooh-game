import { Application } from 'pixi.js'
import { toStep } from '../rules/time'
import { theme } from '../view/theme'
import { Water } from '../view/water'

type FrameListener = (elapsedMs: number) => void

/** Puts the game together: the screen, the layers and the main loop. */
export class Game {
  /** Seconds of game time since the start. */
  time = 0
  private readonly pixi = new Application()
  private readonly water = new Water()
  private readonly listeners: FrameListener[] = []

  async start(parent: HTMLElement): Promise<void> {
    await this.pixi.init({
      resizeTo: parent,
      background: theme.water.stops[2][1],
      antialias: true,
      autoDensity: true,
      resolution: Math.min(2, window.devicePixelRatio || 1),
      preference: 'webgl',
    })
    parent.append(this.pixi.canvas)
    this.pixi.stage.addChild(this.water)
    this.layOut()
    this.pixi.renderer.on('resize', () => this.layOut())
    // The browser stops the ticker by itself while the tab is hidden.
    this.pixi.ticker.add((ticker) => this.frame(ticker.elapsedMS))
  }

  onFrame(listener: FrameListener): void {
    this.listeners.push(listener)
  }

  private frame(elapsedMs: number): void {
    this.time += toStep(elapsedMs)
    for (const listener of this.listeners) listener(elapsedMs)
  }

  private layOut(): void {
    const { width, height } = this.pixi.screen
    this.water.resize(width, height)
  }
}
