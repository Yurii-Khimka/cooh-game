import { Application } from 'pixi.js'
import { AtomCard } from '../hud/atomCard'
import { HelpCard } from '../hud/helpCard'
import { Hud } from '../hud/hud'
import { Notices } from '../hud/notices'
import type { Atom } from '../rules/atoms'
import { priceOf } from '../rules/energy'
import { forecast } from '../rules/joining'
import { stageOf } from '../rules/molecules'
import type { Body } from '../rules/motion'
import { SHELL_EXTRA, type Joined, type News } from '../rules/player'
import { createRandom } from '../rules/random'
import { growWhileAway, restore, saveOf, type Save } from '../rules/save'
import { STEP, StepClock, toSeconds } from '../rules/time'
import { createWorld, resizeWorld, stepWorld, type World } from '../rules/world'
import { texts } from '../texts/en'
import { AimView } from '../view/aimView'
import { AtomsView } from '../view/atomsView'
import { JoyView } from '../view/joyView'
import { PlayerView } from '../view/playerView'
import { SparksView } from '../view/sparksView'
import { theme } from '../view/theme'
import { Water } from '../view/water/water'
import { Whispers } from '../view/whispers'
import { Pointer } from './pointer'
import { storage } from './storage'

/** How many times faster the game runs in a test build after the F key. */
const FAST_PLAY = 10

/** Milliseconds of play between two saves. */
const SAVE_EVERY = 5000

/** The cursor is over an atom when it is this close to its edge. */
const POINT_MARGIN = 12

type FrameListener = (elapsedMs: number) => void

/** Puts the game together: the world, the layers on the screen and the main loop. */
export class Game {
  private readonly clock = new StepClock()
  private readonly listeners: FrameListener[] = []
  /** The player as it is drawn now. */
  private readonly shown: Body
  private readonly sparksView = new SparksView()
  private readonly atomsView = new AtomsView()
  private readonly playerView = new PlayerView()
  private readonly aimView = new AimView()
  private readonly joyView = new JoyView()
  private readonly whispers = new Whispers()
  private readonly hud: Hud
  private readonly notices: Notices
  private readonly help: HelpCard
  private readonly atomCard: AtomCard
  private savedAt = Date.now()
  private sinceSave = 0
  private canSave = true
  /** More than 1 only in a test build. */
  private speed = 1
  private paused = false

  private constructor(
    parent: HTMLElement,
    private readonly pixi: Application,
    private world: World,
    private readonly random: () => number,
    private readonly water: Water,
    private readonly pointer: Pointer,
  ) {
    this.shown = { ...world.player }
    this.hud = new Hud(parent, { onPause: () => this.togglePause(), onHelp: () => this.help.open() })
    this.notices = new Notices(parent)
    this.atomCard = new AtomCard(parent)
    this.help = new HelpCard(parent, () => this.startAgain())
    pixi.stage.addChild(
      water,
      this.sparksView,
      this.atomsView,
      this.playerView,
      this.aimView,
      this.joyView,
      this.whispers,
    )
    water.resize(world.size)
    pixi.renderer.on('resize', () => this.layOut())
    window.addEventListener('keydown', (event) => this.onKey(event))
    // The browser stops the ticker by itself while the tab is hidden.
    pixi.ticker.add((ticker) => this.frame(ticker.elapsedMS))
    document.addEventListener('visibilitychange', () => (document.hidden ? this.save() : this.comeBack()))
    window.addEventListener('pagehide', () => {
      // A hidden page is already saved; a second save would lose the time it was hidden.
      if (!document.hidden) this.save()
    })
    this.comeBack()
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
    return new Game(parent, pixi, world, luck, water, pointer)
  }

  /** Where the player is on the screen now. For development tools. */
  get playerPlace(): Readonly<{ x: number; y: number }> {
    return this.shown
  }

  /** The world itself. For development tools. */
  get state(): Readonly<World> {
    return this.world
  }

  onFrame(listener: FrameListener): void {
    this.listeners.push(listener)
  }

  /** Plays faster, to test the long way of the game. Not for players. */
  toggleFastPlay(): void {
    this.speed = this.speed === 1 ? FAST_PLAY : 1
  }

  /** Continues from the save, and adds the energy for the time away. */
  private comeBack(): void {
    const save = storage.read()
    // At the start, or when the game went on in another tab.
    if (save && save.savedAt !== this.savedAt) this.load(save)
    const grown = Math.floor(growWhileAway(this.world, Date.now() - this.savedAt))
    if (grown >= 1) {
      const colour = theme.whispers.spark
      this.notices.bubble({ sign: '+', colour, title: texts.welcomeBack, note: texts.grownAway(grown) })
    }
    this.save()
  }

  private load(save: Save): void {
    this.world = createWorld(this.world.size, this.random)
    restore(this.world, save)
    this.savedAt = save.savedAt
  }

  private save(): void {
    this.savedAt = Date.now()
    this.sinceSave = 0
    const isKept = storage.write(saveOf(this.world, this.savedAt))
    if (!isKept && this.canSave) {
      const colour = theme.whispers.quiet
      this.notices.bubble({ sign: '…', colour, title: texts.notSaved, note: texts.notSavedWhy })
    }
    this.canSave = isKept
  }

  /** A new creature. Nothing of the old one stays, on the screen or in the save. */
  private startAgain(): void {
    this.world = createWorld(this.world.size, this.random)
    this.notices.clear()
    this.whispers.clear()
    if (this.paused) this.togglePause()
    this.save()
  }

  private togglePause(): void {
    this.paused = !this.paused
    this.hud.showPause(this.paused)
  }

  private onKey(event: KeyboardEvent): void {
    // A button with the focus gets the space bar itself.
    if (
      event.code !== 'Space' ||
      event.repeat ||
      event.target instanceof HTMLButtonElement ||
      this.help.isOpen
    )
      return
    event.preventDefault()
    this.togglePause()
  }

  private frame(elapsedMs: number): void {
    // On pause no time passes, but the picture still follows the size of the window.
    const seconds = this.paused || this.help.isOpen ? 0 : toSeconds(elapsedMs)
    const between = this.clock.advance(seconds * this.speed, () =>
      stepWorld(this.world, this.pointer.lead, this.random),
    )
    const { player, atoms, sparks, size, news } = this.world
    const time = this.world.time + (between - 1) * STEP
    Object.assign(this.shown, placeBetween(player, between))

    for (const item of news) this.tell(item)
    news.length = 0

    const ready =
      stageOf(player.molecule) !== 'aminoAcid' && player.energy >= priceOf('H', player.molecule.atoms)
    const tried = player.attempt?.atom ?? null
    const triedPlace = tried && placeBetween(tried, between)
    this.water.update(time, seconds, this.shown, size)
    this.sparksView.update(sparks.list, between)
    this.atomsView.update(atoms.list, between)
    this.playerView.update(player, time, seconds, this.shown, ready, triedPlace)
    this.showAim(between)
    this.aimView.showWaiting(texts.chance(player.attempt?.chance ?? 0), triedPlace)
    this.joyView.update(seconds, size)
    this.whispers.update(seconds)
    this.hud.update(player, time)
    this.showAtomCard()
    this.sinceSave += elapsedMs
    if (this.sinceSave > SAVE_EVERY) this.save()
    for (const listener of this.listeners) listener(elapsedMs)
  }

  private tell(news: News): void {
    const { x, y } = this.shown
    const { radius } = this.world.player
    const { energy, spark, pair, quiet } = theme.whispers
    switch (news.type) {
      case 'joined':
        return this.tellJoined(news)
      case 'spark':
        return this.sayAbove(texts.spark(news.energy), spark)
      case 'latched':
        return this.sayAbove(texts.latched(news.kind), theme.joy.gold)
      case 'pair':
        return this.whispers.say(news.kinds, news.x, news.y - 18, pair)
      case 'left':
        return this.whispers.say(texts.left, news.x, news.y - 26, quiet)
      case 'failed':
        return this.whispers.say(texts.failed(news.returned), news.x, news.y - 26, quiet)
      case 'noPlace': {
        const isFull = stageOf(this.world.player.molecule) === 'aminoAcid'
        return this.whispers.say(isFull ? texts.full : texts.noPlace(news.kind), news.x, news.y - 26, quiet)
      }
      case 'income': {
        // Around the player, each time on another side.
        const angle = this.world.time * 2.4
        const place = [x + Math.cos(angle) * (radius + 40), y + Math.sin(angle) * (radius + 30)] as const
        return this.whispers.say(texts.gained(news.energy), ...place, energy)
      }
    }
  }

  private tellJoined({ kind, out, from, to, isDiscovery }: Joined): void {
    const { x, y } = this.shown
    const stage = stageOf(to)
    const isNewStage = stage !== stageOf(from)
    this.joyView.celebrate(x, y, theme.atoms[kind], isNewStage)
    this.sayAbove(texts.held(to.formula), theme.whispers.good)
    if (isNewStage) {
      const [title, note] = texts.newStage[stage]
      this.notices.moment(title, note)
    }

    const placeTaken = out && texts.placeTaken(texts.atoms[kind], texts.atoms[out])
    const colour = theme.atoms[kind]
    if (isDiscovery) {
      const title = texts.discovered(to.name)
      this.notices.bubble({
        sign: to.formula,
        colour,
        title,
        note: placeTaken ?? texts.joinedYou(texts.atoms[kind]),
      })
    } else if (placeTaken) {
      const note = texts.nowYouAre(to.name, to.formula)
      this.notices.bubble({ sign: kind, colour, title: placeTaken, note })
    }
  }

  private sayAbove(words: string, colour: string): void {
    const { x, y } = this.shown
    this.whispers.say(words, x, y - this.world.player.radius - 30, colour)
  }

  /** The dotted line to the nearest atom that has a place, while the player steers. */
  private showAim(between: number): void {
    const { player, atoms, size } = this.world
    const target = this.pointer.lead && !player.attempt ? this.nearestAtom(atoms.list) : null
    const plan = target && forecast(player, target.kind)
    if (!target || !plan) return this.aimView.show(null, size.width)
    const { chance, price, reaction } = plan
    const note = reaction.out
      ? texts.placePlan(target.kind, reaction.out, price)
      : texts.joinPlan(player.molecule.formula, reaction.result, price)
    const to = placeBetween(target, between)
    // The line starts at the shell, so it does not cross the atoms inside.
    const distance = Math.hypot(to.x - this.shown.x, to.y - this.shown.y) || 1
    const part = Math.min(1, (player.radius + SHELL_EXTRA) / distance)
    const from = {
      x: this.shown.x + (to.x - this.shown.x) * part,
      y: this.shown.y + (to.y - this.shown.y) * part,
    }
    this.aimView.show({ from, to, chance, title: texts.chance(chance), note }, size.width)
  }

  /** The card of the atom under the free cursor. */
  private showAtomCard(): void {
    const { hover } = this.pointer
    const { atoms, player, size } = this.world
    const near = ({ x, y, radius }: Atom): boolean =>
      hover !== null && Math.hypot(x - hover.x, y - hover.y) < radius + POINT_MARGIN
    const atom = this.help.isOpen
      ? undefined
      : atoms.list.find((candidate) => !candidate.tied && near(candidate))
    if (hover && atom) this.atomCard.show(atom, player, hover, size)
    else this.atomCard.hide()
  }

  private nearestAtom(list: readonly Atom[]): Atom | null {
    const { player } = this.world
    let best: Atom | null = null
    let least = player.radius + theme.aim.reach
    for (const atom of list) {
      if (atom.tied || atom.held || atom.pair || !forecast(player, atom.kind)) continue
      const distance = Math.hypot(atom.x - player.x, atom.y - player.y) - atom.radius
      if (distance < least) [least, best] = [distance, atom]
    }
    return best
  }

  private layOut(): void {
    const { width, height } = this.pixi.screen
    resizeWorld(this.world, { width, height })
    this.water.resize(this.world.size)
  }
}

function placeBetween({ x, y, fromX, fromY }: Body, between: number): { x: number; y: number } {
  return { x: fromX + (x - fromX) * between, y: fromY + (y - fromY) * between }
}
