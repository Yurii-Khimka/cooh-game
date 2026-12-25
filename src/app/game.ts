import { Application } from 'pixi.js'
import type { Body } from '../rules/motion'
import { createRandom } from '../rules/random'
import { STEP, StepClock, toSeconds } from '../rules/time'
import { createWorld, resizeWorld, stepWorld, type World } from '../rules/world'
import { AtomsView } from '../view/atomsView'
import { PlayerView } from '../view/playerView'
import { theme } from '../view/theme'
import { Water } from '../view/water/water'
import { Pointer } from './pointer'

type FrameListener = (elapsedMs: number) => void

/** Puts the game together: the world, the layers on the screen and the main loop. */
export class Game {
  private readonly clock = new StepClock()
  private readonly listeners: FrameListener[] = []
  /** The player as it is drawn now. */
  private readonly shown: Body
  private readonly atomsView = new AtomsView()

  private constructor(
    private readonly pixi: Application,
    private readonly world: World,
    private readonly random: () => number,
    private readonly water: Water,
    private readonly playerView: PlayerView,
    private readonly pointer: Pointer,
  ) {
    this.shown = { ...world.player }
    pixi.stage.addChild(water, this.atomsView, playerView)
    water.resize(world.size)
    pixi.renderer.on('resize', () => this.layOut())
    // The browser stops the ticker by itself while the tab is hidden.
    pixi.ticker.add((ticker) => this.frame(ticker.elapsedMS))
  }

  static async start(parent: HTMLElement, seed: number): Promise<Game> {
    const pixi = new Application()
    await pixi.init({
      resizeTo: parent,
      background: theme.water.stops[2][1],
      antialias: true,
      autoDensity: true,
      resolution: Math.min(2, window.devicePixelRatio || 1),
      preference: 'webgl',
    })
    parent.append(pixi.canvas)
    const { width, height } = pixi.screen
    const luck = createRandom(seed)
    const world = createWorld({ width, height }, luck)
    // The water has its own luck: decoration must not change what happens in the game.
    const water = new Water(createRandom(seed + 1))
    return new Game(pixi, world, luck, water, new PlayerView(world.player), new Pointer(pixi.canvas))
  }

  /** Where the player is on the screen now. For development tools. */
  get playerPlace(): Readonly<{ x: number; y: number }> {
    return this.shown
  }

  onFrame(listener: FrameListener): void {
    this.listeners.push(listener)
  }

  private frame(elapsedMs: number): void {
    const seconds = toSeconds(elapsedMs)
    const between = this.clock.advance(seconds, () => {
      stepWorld(this.world, this.pointer.lead, this.random)
    })
    const { player, atoms, size } = this.world
    const time = this.world.time + (between - 1) * STEP
    this.shown.x = player.fromX + (player.x - player.fromX) * between
    this.shown.y = player.fromY + (player.y - player.fromY) * between
    this.water.update(time, seconds, this.shown, size)
    this.atomsView.update(atoms.list, between)
    this.playerView.update(time, this.shown.x, this.shown.y)
    for (const listener of this.listeners) listener(elapsedMs)
  }

  private layOut(): void {
    const { width, height } = this.pixi.screen
    resizeWorld(this.world, { width, height })
    this.water.resize(this.world.size)
  }
}
