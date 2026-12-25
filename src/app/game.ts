import { Application } from 'pixi.js'
import { Hud } from '../hud/hud'
import { priceOf } from '../rules/energy'
import type { Body } from '../rules/motion'
import { createRandom } from '../rules/random'
import { STEP, StepClock, toSeconds } from '../rules/time'
import { createWorld, resizeWorld, stepWorld, type News, type World } from '../rules/world'
import { texts } from '../texts/en'
import { AtomsView } from '../view/atomsView'
import { PlayerView } from '../view/playerView'
import { SparksView } from '../view/sparksView'
import { theme } from '../view/theme'
import { Water } from '../view/water/water'
import { Whispers } from '../view/whispers'
import { Pointer } from './pointer'

type FrameListener = (elapsedMs: number) => void

/** Puts the game together: the world, the layers on the screen and the main loop. */
export class Game {
  private readonly clock = new StepClock()
  private readonly listeners: FrameListener[] = []
  /** The player as it is drawn now. */
  private readonly shown: Body
  private readonly sparksView = new SparksView()
  private readonly atomsView = new AtomsView()
  private readonly whispers = new Whispers()
  private readonly hud: Hud
  private paused = false

  private constructor(
    parent: HTMLElement,
    private readonly pixi: Application,
    private readonly world: World,
    private readonly random: () => number,
    private readonly water: Water,
    private readonly playerView: PlayerView,
    private readonly pointer: Pointer,
  ) {
    this.shown = { ...world.player }
    this.hud = new Hud(parent, () => this.togglePause())
    pixi.stage.addChild(water, this.sparksView, this.atomsView, playerView, this.whispers)
    water.resize(world.size)
    pixi.renderer.on('resize', () => this.layOut())
    window.addEventListener('keydown', (event) => this.onKey(event))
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
    const pointer = new Pointer(pixi.canvas)
    return new Game(parent, pixi, world, luck, water, new PlayerView(world.player), pointer)
  }

  /** Where the player is on the screen now. For development tools. */
  get playerPlace(): Readonly<{ x: number; y: number }> {
    return this.shown
  }

  onFrame(listener: FrameListener): void {
    this.listeners.push(listener)
  }

  private togglePause(): void {
    this.paused = !this.paused
    this.hud.showPause(this.paused)
  }

  private onKey(event: KeyboardEvent): void {
    // A button with the focus gets the space bar itself.
    if (event.code !== 'Space' || event.repeat || event.target instanceof HTMLButtonElement) return
    event.preventDefault()
    this.togglePause()
  }

  private frame(elapsedMs: number): void {
    // On pause no time passes, but the picture still follows the size of the window.
    const seconds = this.paused ? 0 : toSeconds(elapsedMs)
    const between = this.clock.advance(seconds, () => stepWorld(this.world, this.pointer.lead, this.random))
    const { player, atoms, sparks, size, news } = this.world
    const time = this.world.time + (between - 1) * STEP
    this.shown.x = player.fromX + (player.x - player.fromX) * between
    this.shown.y = player.fromY + (player.y - player.fromY) * between

    for (const item of news) this.tell(item)
    news.length = 0

    const ready = player.energy >= priceOf('H', player.atoms)
    this.water.update(time, seconds, this.shown, size)
    this.sparksView.update(sparks.list, between)
    this.atomsView.update(atoms.list, between)
    this.playerView.update(time, seconds, this.shown.x, this.shown.y, ready)
    this.whispers.update(seconds)
    this.hud.update(player, time)
    for (const listener of this.listeners) listener(elapsedMs)
  }

  private tell(news: News): void {
    const { x, y, radius } = this.shown
    const { energy, spark, pair } = theme.whispers
    if (news.type === 'pair') this.whispers.say(news.kinds, news.x, news.y - 18, pair)
    if (news.type === 'spark') this.whispers.say(texts.spark(news.energy), x, y - radius - 14, spark)
    if (news.type === 'income') {
      // Around the player, each time on another side.
      const angle = this.world.time * 2.4
      const place = [x + Math.cos(angle) * (radius + 40), y + Math.sin(angle) * (radius + 30)] as const
      this.whispers.say(texts.gained(news.energy), ...place, energy)
    }
  }

  private layOut(): void {
    const { width, height } = this.pixi.screen
    resizeWorld(this.world, { width, height })
    this.water.resize(this.world.size)
  }
}
