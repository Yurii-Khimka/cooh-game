import type { Account } from '../account/account'
import { LONGEST_LETTER, sendLetter } from '../account/letters'
import { SupportCard } from '../hud/supportCard'
import { FeedbackCard } from '../hud/feedbackCard'
import { count } from './counter'
import { AccountCard } from '../hud/accountCard'
import { Application } from 'pixi.js'
import { SecretCode, secretOf } from './secretCode'
import { SecretDoor } from '../hud/secretDoor'
import { choicesOf } from '../rules/choices'
import { fillWater } from '../rules/fullWater'
import { AwayCard } from '../hud/awayCard'
import { Elsewhere } from '../hud/elsewhere'
import { HomeScreen, nameOf as nameOfCreature, pictureOf, levelOf, toggleFullScreen } from '../hud/homeScreen'
import { HelpCard } from '../hud/helpCard'
import { lovesOf } from '../hud/loves'
import { asAcids, Hud } from '../hud/hud'
import { Intro } from '../hud/intro'
import { Notices, type Bubble } from '../hud/notices'
import { countAtoms, PointCard, preyTitle, visitorNeeds, visitorPlan, guestNote } from '../hud/pointCard'
import { emptyDiary, writeDown } from '../rules/diary'
import { ACID_FAMILIES, anyAcid, type AcidName } from '../rules/acids'
import type { Atom } from '../rules/atoms'
import { CHAIN, DOOR, GUEST, HELP, ORGANELLE, ORGANISM } from '../rules/balance'
import { priceOf } from '../rules/energy'
import { isLongAway, liveAway, type AwayStory } from '../rules/away'
import { forecastGrazing } from '../rules/grazing'
import { forecast } from '../rules/joining'
import { reactionOf, stageOf } from '../rules/molecules'
import type { Body, Lead } from '../rules/motion'
import {
  become,
  distanceTo,
  extendChain,
  fit,
  isAminoAcid,
  isBusy,
  isHeld,
  SHELL_EXTRA,
  storeFor,
  type Attempt,
  type Bonding,
  type Joined,
  type News,
  priceOfWill,
} from '../rules/player'
import { MOST_CELLS } from '../rules/cellShape'
import { createPrey, createStranger, joinPlayer, type Stranger } from '../rules/strangers'
import {
  allOrganelles,
  copyNeeds,
  forecastFood,
  mainKindOf,
  randomLook,
  strengthOf,
  type Food,
} from '../rules/cell'
import { coloursOf } from '../view/creatureColours'
import { atomOfWay, type Way } from '../rules/evolution'
import { looksOf } from '../view/evolutionMarks'
import { OrganismView } from '../view/organismView'
import { FAMILIES, isGreen, unlovedAtom } from '../rules/organism'
import { cellsIn, forecastPrey } from '../rules/prey'
import { createOrganelle, type Organelle, ORGANELLE_OF, familyOfKind } from '../rules/organelles'
import { isRare } from '../rules/path'
import { createRandom } from '../rules/random'
import { restore, saveOf, type Save } from '../rules/save'
import { chainOf, wake, type Sleeper } from '../rules/sleep'
import { STEP, StepClock, toSeconds } from '../rules/time'
import { createTraveller, type Traveller } from '../rules/far'
import { chanceAgainst, createGuest, lightTaken, rivalPower, type Guest } from '../rules/guests'
import { createVisitor, forecastVisitor, type Visitor } from '../rules/visitors'
import { createAcid, enoughFor, forecastAcid, type Acid } from '../rules/waterAcids'
import { createWaterMolecule, type WaterMolecule } from '../rules/waterMolecules'
import {
  createWorld,
  bringFirstAtom,
  emptyWater,
  openWater,
  resizeWorld,
  stepWorld,
  type World,
} from '../rules/world'
import { melodyFor } from '../sound/melodies'
import { Sound } from '../sound/sound'
import { texts } from '../texts/en'
import { FarView } from '../view/farView'
import { GuestView } from '../view/guestView'
import { AcidsView } from '../view/acidsView'
import { AimView, type Aim } from '../view/aimView'
import { AtomsView } from '../view/atomsView'
import { CellView, StrangersView } from '../view/cellView'
import { ChainView } from '../view/chainView'
import { Darkness } from '../view/darkness'
import { JoyView } from '../view/joyView'
import { MoleculesView } from '../view/moleculesView'
import { OrganellesView } from '../view/organellesView'
import { PlayerView } from '../view/playerView'
import { SparksView } from '../view/sparksView'
import { SleepView } from '../view/sleepView'
import { theme } from '../view/theme'
import { VisitorsView } from '../view/visitorsView'
import { Water } from '../view/water/water'
import { Whispers } from '../view/whispers'
import { Pointer } from './pointer'
import { Replay, type Step } from './replay'
import { SAVE_KEY, storage } from './storage'

/** How many times faster the game runs in a test build after the F key. */
const FAST_PLAY = 10

/** Milliseconds of play between two saves. */
const SAVE_EVERY = 5000

/** Seconds of play before the player is asked, one time, what they think. */
const ASK_AFTER = 600

/** Milliseconds of play between two letters to the account: often enough, and the free server is enough. */
const SEND_EVERY = 300_000

/** The cursor is over an atom when it is this close to its edge. */
const POINT_MARGIN = 12

/** News that is saved at once. */
const DEAR: ReadonlySet<News['type']> = new Set([
  'joined',
  'acidJoined',
  'proteinJoined',
  'organelleBorn',
  'organelleJoined',
  'cellBorn',
  'divided',
  'cellJoined',
  'organismBorn',
  'changed',
  'guestGave',
  'guestTook',
  'copyReady',
  'released',
  'parted',
])

/** Something the player can try to join. */
interface Target {
  target: Body
  /** In place of the chance. */
  title?: string
  chance: number
  note: string
}

type FrameListener = (elapsedMs: number) => void

/** Puts the game together: the world, the layers on the screen and the main loop. */
export class Game {
  private readonly clock = new StepClock()
  private readonly listeners: FrameListener[] = []
  /** The player as it is drawn now. */
  private readonly shown: Body
  private readonly sparksView = new SparksView()
  private readonly atomsView = new AtomsView()
  private readonly farView = new FarView()
  private readonly guestView = new GuestView()
  private readonly acidsView = new AcidsView()
  private readonly moleculesView = new MoleculesView()
  private readonly visitorsView = new VisitorsView()
  private readonly playerView = new PlayerView()
  private readonly cellView = new CellView()
  private readonly organismView = new OrganismView()
  private readonly strangersView = new StrangersView()
  private readonly organellesView = new OrganellesView()
  private readonly chainView = new ChainView()
  private readonly aimView = new AimView()
  /** Everything that the creature of the player is made of. */
  private readonly creatureViews = [
    this.cellView,
    this.playerView,
    this.organellesView,
    this.chainView,
    this.organismView,
    this.guestView.whiskers,
  ]
  private readonly joyView = new JoyView()
  private readonly whispers = new Whispers()
  /** Everything that lives in the water. Behind an open screen only the water itself is seen. */
  private readonly lifeViews = [
    ...this.creatureViews,
    this.farView,
    this.guestView,
    this.sparksView,
    this.atomsView,
    this.moleculesView,
    this.acidsView,
    this.visitorsView,
    this.strangersView,
    this.aimView,
    this.whispers,
  ]
  private readonly darkness = new Darkness()
  private readonly sound = new Sound(storage.readSound(), storage.readMusic(), Math.random)
  private readonly hud: Hud
  private readonly notices: Notices
  private readonly help: HelpCard
  private readonly secretCode = new SecretCode()
  /** Made only for those who know the code. */
  private door: SecretDoor | null = null
  private readonly home: HomeScreen
  private readonly feedback: FeedbackCard
  private hasAsked = false
  private readonly awayCard: AwayCard
  private readonly elsewhere: Elsewhere
  private readonly replay = new Replay()
  /** What the small picture of the creature shows. */
  private drawnMe = ''
  private readonly sleepView = new SleepView()
  private diary = storage.readDiary()
  private readonly card: PointCard
  /** Only for a new player, until the first join. */
  private intro: Intro | null = null
  /** The try whose first sound was played. */
  private heardTrial: Attempt | Bonding | null = null
  private savedAt = Date.now()
  private sinceSave = 0
  private sinceSent = 0
  private canSave = true
  private calledTravellers = 0
  private calledGuests = 0
  /** More than 1 only in a test build. */
  private speed = 1
  private paused = false

  private constructor(
    private readonly parent: HTMLElement,
    private readonly pixi: Application,
    private world: World,
    private readonly random: () => number,
    private readonly water: Water,
    private readonly pointer: Pointer,
    private readonly account: Account | null,
  ) {
    this.shown = { ...world.player }
    this.hud = new Hud(parent, {
      onCreatures: () => this.openHome(),
      onSupport: () => this.openCard(support),
      onFeedback: account && (() => this.openCard(this.feedback)),
    })
    this.hud.showNews(this.diary.isNew)
    this.notices = new Notices(parent)
    this.card = new PointCard(parent)
    this.awayCard = new AwayCard(parent, () => this.replay.skip())
    this.elsewhere = new Elsewhere(parent, () => this.playHere())
    this.home = new HomeScreen(parent, {
      onNew: () => this.beginNew(),
      onStartAgain: () => this.startAgain(),
      onWake: (sleeper) => this.wakeUp(sleeper),
      onName: (name) => this.nameOrganism(name),
      onRead: () => this.readJournal(),
      onSound: () => this.toggleSound(),
      onMusic: () => this.changeMusic(),
      onHelp: () => this.openHelp(),
      onAccount: account && (() => accountCard?.open()),
    })
    const support = new SupportCard(this.home)
    this.feedback = new FeedbackCard(this.home, LONGEST_LETTER, (text) => {
      const { time } = this.world
      return sendLetter(text, texts.stages[levelOf(saveOf(this.world, 0))] ?? '', time / 60)
    })
    const accountCard =
      account &&
      new AccountCard(
        this.home,
        account,
        () => this.onSignedIn(),
        () => this.signOut(account),
        () => this.onAccountGone(),
      )
    this.home.showAccount(account?.isOpen ?? false)
    if (account) {
      account.onNews = () => this.takeNews()
      account.onGone = () => this.onAccountGone()
    }
    this.home.showSound(this.sound.on)
    this.home.showMusic(this.sound.track)
    this.help = new HelpCard(parent)
    pixi.stage.addChild(
      water,
      this.farView,
      this.guestView,
      this.sparksView,
      this.atomsView,
      this.moleculesView,
      this.acidsView,
      this.visitorsView,
      this.cellView,
      this.playerView,
      this.organellesView,
      this.chainView,
      this.organismView,
      this.guestView.whiskers,
      this.sleepView,
      this.replay,
      this.strangersView,
      this.aimView,
      this.joyView,
      this.whispers,
      this.darkness,
    )
    water.resize(world.size)
    pixi.renderer.on('resize', () => this.layOut())
    window.addEventListener('keydown', (event) => this.onKey(event))
    // The browser stops the ticker by itself while the tab is hidden.
    pixi.ticker.add((ticker) => this.frame(ticker.elapsedMS))
    document.addEventListener('visibilitychange', () =>
      document.hidden ? this.leave() : this.comeBackHere(),
    )
    window.addEventListener('storage', ({ key }) => {
      if (key === SAVE_KEY) this.onOtherWindow()
    })
    window.addEventListener('focus', () => this.playHere())
    window.addEventListener('pagehide', () => {
      // A hidden page is already saved; a second save would lose the time it was hidden.
      if (!document.hidden) this.save()
    })
    this.comeBack()
    // The player of many creatures first chooses one of them.
    if (!this.replay.isPlaying && storage.readSleepers().length > 0) this.openHome()
    if (!this.world.player.hasTried && !storage.hasSeenIntro()) this.meetNewPlayer()
  }

  static async start(parent: HTMLElement, seed: number, account: Account | null): Promise<Game> {
    const pixi = new Application()
    await pixi.init({
      resizeTo: parent,
      background: theme.water.stops[2][1],
      antialias: true,
      autoDensity: true,
      resolution: Math.min(2, window.devicePixelRatio || 1),
      // Without a graphics card the page says so: the plain canvas of PixiJS cannot draw this water.
      preference: ['webgl', 'webgpu'],
    })
    parent.append(pixi.canvas)
    const { width, height } = pixi.screen
    const luck = createRandom(seed)
    const world = createWorld({ width, height }, luck)
    // The water has its own luck: decoration must not change what happens in the game.
    const water = new Water(createRandom(seed + 1))
    const pointer = new Pointer(pixi.canvas)
    return new Game(parent, pixi, world, luck, water, pointer, account)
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

  /** Makes the long way short: first the amino acid, then full energy and amino acids near. Not for players. */
  skipAhead(): void {
    this.endIntro()
    const { player, acids, size } = this.world
    if (!isAminoAcid(player)) become(player, 'NH₂CH₂COOH')
    player.energy = storeFor(player)
    for (const [i, name] of (['alanine', 'serine', 'valine'] as const).entries()) {
      if (acids.length < 3) acids.push(createAcid(name, size.width * (0.2 + 0.3 * i), size.height * 0.75))
    }
  }

  /** Fills the chain, so it folds into an organelle. Not for players. */
  fillChain(): void {
    this.skipAhead()
    const { player } = this.world
    if (player.organelles.length >= ORGANELLE.most) return
    while (player.chain.length < CHAIN.length) {
      extendChain(player, anyAcid(this.random))
    }
  }

  /** Three organelles at once, so the cell is born; then everything for the next division. Not for players. */
  makeCell(): void {
    this.skipAhead()
    const { player } = this.world
    if (player.cell) player.cell.copy = copyNeeds(player.cell)
    if (player.folding || player.cell) return
    while (player.organelles.length < ORGANELLE.most) {
      const acid = ACID_FAMILIES[player.organelles.length] ?? 'glycine'
      player.organelles.push(createOrganelle(new Array<AcidName>(CHAIN.length).fill(acid), this.random))
    }
    player.chain = []
    fit(player)
  }

  /** Another cell comes. Not for players. */
  callStranger(): void {
    this.endIntro()
    const { strangers, player } = this.world
    if (strangers.length === 0 && player.organism) strangers.push(createPrey(player, this.random))
    if (strangers.length === 0) {
      const inside = (['valine', 'serine', 'glycine'] as const).map((acid) =>
        createOrganelle(new Array<AcidName>(CHAIN.length).fill(acid), this.random),
      )
      strangers.push(createStranger(randomLook(this.random), inside, this.random))
    }
    const [one] = strangers
    if (one && one.away > 0 && !player.caught) one.away = 0.01
  }

  /** Another cell joins at once. Not for players. */
  joinStranger(): void {
    const { strangers, player, news } = this.world
    if (!player.cell || player.division || player.caught) return
    this.callStranger()
    const [one] = strangers
    if (!one) return
    if (one.x < 0) Object.assign(one, { x: player.x + 300, y: player.y })
    joinPlayer(one, strangers, player, news)
  }

  /** The next change comes at once. Not for players. */
  evolve(): void {
    const { player } = this.world
    if (!player.organism) return
    player.organism.evolution.waiting += 1
    player.changeRest = 0
  }

  /** The organism takes the next form. Not for players. */
  nextForm(): void {
    const { organism } = this.world.player
    if (!organism) return
    const all = Object.values(FAMILIES).flat()
    organism.family = all[(all.indexOf(organism.family) + 1) % all.length] ?? 'sphere'
    organism.seed += 1
  }

  /** As if the player comes back after a week. Not for players. */
  skipWeek(): void {
    this.endIntro()
    storage.write(saveOf(this.world, Date.now() - 7 * 24 * 3600_000))
    this.comeBack()
  }

  /** A new game from the first minute. Not for players. */
  replayIntro(): void {
    if (this.intro) return
    this.startAgain()
    this.meetNewPlayer()
  }

  /** A protein and an organelle in the water. Not for players. */
  callVisitors(): void {
    this.endIntro()
    const { player, visitors, space, size } = this.world
    if (visitors.length > 0) return
    space.level = 4
    // Another kind than the player has, so it can fit.
    const acid =
      ACID_FAMILIES.find((family) => !player.organelles.some(({ kind }) => kind === ORGANELLE_OF[family])) ??
      'glycine'
    const organelle = createOrganelle(new Array<AcidName>(CHAIN.length).fill(acid), this.random)
    visitors.push(
      createVisitor(
        { type: 'protein', chain: ['alanine', 'serine', 'glycine'] },
        size.width * 0.75,
        size.height * 0.3,
      ),
      createVisitor({ type: 'organelle', organelle }, size.width * 0.75, size.height * 0.7),
    )
  }

  /** Someone from the big world, each time another kind. Not for players. */
  callTraveller(): void {
    this.endIntro()
    const { far, size } = this.world
    const kinds = ['organism', 'cells', 'organelle', 'protein', 'acid'] as const
    const one = createTraveller(kinds[this.calledTravellers % kinds.length] ?? 'cells', this.random)
    this.calledTravellers += 1
    Object.assign(one, { x: size.width * 0.72, y: size.height * 0.35, vx: -24, vy: 8 })
    far.travellers = [Object.assign(one, { fromX: one.x, fromY: one.y })]
  }

  /** Another organism, in turns of another colour and of the player's. Not for players. */
  callGuest(): void {
    const { player, guests, size } = this.world
    if (!player.organism) return
    this.calledGuests += 1
    const isOwn = this.calledGuests % 2 === 0
    let one = createGuest(player, this.random)
    for (let i = 0; i < 200 && one.isOwn !== isOwn; i++) one = createGuest(player, this.random)
    const x = player.x < size.width / 2 ? size.width * 0.8 : size.width * 0.2
    const y = size.height * 0.4
    guests.now = Object.assign(one, { x, y, fromX: x, fromY: y })
  }

  /** Two molecules near the player. Not for players. */
  callMolecules(): void {
    this.endIntro()
    const { player, molecules, size } = this.world
    molecules.push(
      createWaterMolecule('H₂O', 200, player.x + (player.x < size.width / 2 ? 260 : -260), player.y),
      createWaterMolecule('CO₂', 900, size.width / 2, size.height * 0.8),
    )
  }

  private meetNewPlayer(): void {
    emptyWater(this.world)
    this.hud.hide(true)
    this.darkness.start(this.world.size)
    this.intro = new Intro(this.parent, () => bringFirstAtom(this.world))
    // Words about saving would be lost in the dark: they come after the intro.
    this.notices.clear()
  }

  /** After the first join: the whole interface and three short tips. */
  private endIntro(): void {
    if (!this.intro) return
    this.intro.finish()
    this.intro = null
    storage.rememberIntro()
    count('joined')
    openWater(this.world)
    this.hud.hide(false)
    for (const [title, note] of texts.firstTips) {
      this.notices.bubble({ sign: '?', colour: theme.joy.gold, title, note })
    }
    if (!this.canSave) this.tellNotSaved()
  }

  /** Continues from the save, and lives through the time away. */
  private comeBack(): void {
    // The story of the last absence goes on; what happened since then comes after it.
    if (this.replay.isPlaying) return
    this.elsewhere.hide()
    const save = storage.read()
    const away = Date.now() - (save?.savedAt ?? this.savedAt)
    // At the start, or when the game went on in another tab.
    if (save && save.savedAt !== this.savedAt) this.load(save)
    // After a long time the water is new, and no try is in the middle.
    else if (isLongAway(away)) this.renew(saveOf(this.world, this.savedAt))
    const before = saveOf(this.world, this.savedAt)
    const story = liveAway(this.world.player, away, this.random)
    if (story.atoms.length + story.acids.length > 0) this.playAway(before, story, away / 3600_000)
    else {
      this.tellAway(story)
      this.save()
    }
  }

  /** The page is hidden: it may never be shown again. */
  private leave(): void {
    this.save()
    this.send()
  }

  private comeBackHere(): void {
    this.comeBack()
    void this.account?.refresh()
  }

  /** Creatures came from another computer. They are in the storage of the browser already. */
  private takeNews(): void {
    // The one that falls asleep now would be written over the new ones.
    this.sleepView.stop()
    this.home.close()
    this.endIntro()
    this.clearWater()
    this.comeBack()
  }

  /** The creatures go to the account. Without one nothing happens. */
  private send(): void {
    if (!this.account || this.replay.isPlaying || this.elsewhere.isShown) return
    this.sinceSent = 0
    void this.account.send().then((answer) => {
      if (answer === 'elsewhere') this.elsewhere.show()
    })
  }

  /** A small card right over the water. */
  private openCard(card: { open: () => void }): void {
    if (this.intro || this.isReading) return
    this.home.openForCard()
    card.open()
  }

  /** One time, in a bubble that goes away by itself. */
  private askFeedback(): void {
    if (this.hasAsked || !this.account || this.isReading) return
    this.hasAsked = true
    if (!storage.mayAsk()) return
    const { ask, askNote } = texts.feedback
    const onPress = (): void => this.openCard(this.feedback)
    this.notices.bubble({ sign: '✎', colour: theme.joy.gold, title: ask, note: askNote, onPress })
  }

  private onSignedIn(): void {
    this.home.close()
    this.home.showAccount(true)
    const { welcome, welcomeNote } = texts.account
    this.notices.bubble({ sign: '✓', colour: theme.joy.gold, title: welcome, note: welcomeNote })
  }

  /** The account was deleted, here or on another computer. The game goes on in this browser. */
  private onAccountGone(): void {
    this.home.close()
    this.home.showAccount(false)
    const { erased, erasedNote } = texts.account
    this.notices.bubble({ sign: '✓', colour: theme.joy.gold, title: erased, note: erasedNote })
  }

  private async signOut(account: Account): Promise<boolean> {
    this.save()
    if (!(await account.signOut())) return false
    this.home.close()
    this.home.showAccount(false)
    this.startAgain()
    const { out, outNote } = texts.account
    this.notices.bubble({ sign: '✓', colour: theme.joy.gold, title: out, note: outNote })
    return true
  }

  /** First the creature as the player left it, then everything that joined it, one after another. */
  private playAway(before: Save, { atoms, acids, from }: AwayStory, hours: number): void {
    const grown = this.world.player
    const wasChain = chainOf(before).length
    const note = texts.joinedAway(atoms.length, acids.length, nameOfCreature(saveOf(this.world, 0)))
    writeDown(this.diary, { title: texts.welcomeBack, note, at: Date.now() }, true)
    this.keepDiary()
    // It is safe before anybody sees it: the page may close in the middle of the story.
    this.save()

    const stage = createWorld(this.world.size, this.random)
    restore(stage, before, this.random)
    const { player } = stage
    this.world.player = player
    const { width, height } = this.world.size
    for (const one of [player, grown]) {
      Object.assign(one, {
        x: width / 2,
        fromX: width / 2,
        y: height * 0.42,
        fromY: height * 0.42,
        vx: 0,
        vy: 0,
      })
    }
    this.hud.hide(true)
    this.awayCard.open(hours, nameOfCreature(before), [
      ...atoms.map((kind) => ({ sign: kind, colour: theme.atoms[kind] })),
      ...acids.map((name) => ({ sign: '', colour: theme.acids[name] })),
    ])
    const steps: Step[] = [
      ...atoms.map((kind) => ({ type: 'atom' as const, kind })),
      ...acids.map((name) => ({ type: 'acid' as const, name })),
    ]
    let last = stageOf(from)
    const onJoin = (step: Step, count: number): void => {
      const isAtom = step.type === 'atom'
      if (isAtom) {
        const reaction = reactionOf(player.molecule, step.kind)
        if (reaction) become(player, reaction.result)
      } else extendChain(player, step.name)
      const colour = isAtom ? theme.atoms[step.kind] : theme.acids[step.name]
      const now = stageOf(player.molecule)
      const isEnd = count === steps.length
      this.joyView.celebrate(player.x, player.y, colour, now !== last || isEnd)
      this.sound.play(isEnd ? 'newStage' : 'joined')
      last = now
      const name = isAtom
        ? player.molecule.name
        : texts.chainPart(wasChain + count - atoms.length, CHAIN.length)
      const who = isAtom ? texts.atoms[step.kind] : texts.aminoAcids[step.name]
      this.awayCard.join(count, name, texts.away.joined(who))
      if (!isEnd) return
      const isNew = now !== stageOf(from)
      this.awayCard.end(isNew ? texts.newStage[now][0] : capital(nameOfCreature(saveOf(this.world, 0))), note)
    }
    this.replay.play(steps, onJoin, () => {
      this.world.player = grown
      this.awayCard.close()
      this.hud.hide(false)
      this.comeBack()
    })
  }

  private tellAway({ energy, material }: AwayStory): void {
    const title = texts.welcomeBack
    if (material > 0) {
      const note = texts.ateAway(asAcids(material))
      return this.report({ sign: '+', colour: theme.whispers.good, title, note })
    }
    const grown = Math.floor(energy)
    if (grown < 1) return
    this.notices.bubble({ sign: '+', colour: theme.whispers.spark, title, note: texts.grownAway(grown) })
  }

  private load(save: Save): void {
    this.renew(save)
    this.savedAt = save.savedAt
    this.diary = storage.readDiary()
    this.hud.showNews(this.diary.isNew)
  }

  private renew(save: Save): void {
    this.world = createWorld(this.world.size, this.random)
    restore(this.world, save, this.random)
  }

  private save(): void {
    // The story shows the past; the present is saved already.
    if (this.replay.isPlaying || this.elsewhere.isShown) return
    this.savedAt = Date.now()
    this.sinceSave = 0
    const isKept = storage.write(saveOf(this.world, this.savedAt))
    if (!isKept && this.canSave) this.tellNotSaved()
    this.canSave = isKept
  }

  /** The game was saved in another window. Only one of them may play, or they would write over each other. */
  private onOtherWindow(): void {
    const save = storage.read()
    if (!save || save.savedAt === this.savedAt || document.hidden || this.replay.isPlaying) return
    if (!document.hasFocus()) this.elsewhere.show()
    else if (!this.sleepView.isPlaying) this.load(save)
  }

  /** The player came to this window again: the game goes on here, from the last save. */
  private playHere(): void {
    if (this.elsewhere.isShown) this.comeBackHere()
  }

  /** A new creature. Nothing of the old one stays, on the screen or in the save. */
  private startAgain(): void {
    this.world = createWorld(this.world.size, this.random)
    this.diary = emptyDiary()
    this.keepDiary()
    this.clearWater()
    this.save()
    this.send()
  }

  private clearWater(): void {
    this.notices.clear()
    this.whispers.clear()
    if (this.paused) this.togglePause()
  }

  /** The creature falls asleep, and the player is one atom again. */
  private beginNew(): void {
    this.fallAsleep(() => this.startAgain())
  }

  /** First everybody sees how it falls asleep. Nothing changes in the saves before the end of it. */
  private fallAsleep(then: () => void): void {
    if (this.sleepView.isPlaying) return
    this.sound.play('fellAsleep')
    this.sleepView.play('sleep', this.colour, () => {
      const save = saveOf(this.world, Date.now())
      if (!storage.putToSleep({ save, diary: this.diary })) return this.tellNotSaved()
      then()
      const { fellAsleep, fellAsleepNote } = texts.creatures
      this.notices.bubble({
        sign: 'z',
        colour: theme.joy.gold,
        title: fellAsleep(nameOfCreature(save)),
        note: fellAsleepNote,
      })
    })
  }

  /** The creature in the water falls asleep, and another one wakes up. */
  private wakeUp(sleeper: Sleeper): void {
    this.fallAsleep(() => this.replaceWith(sleeper))
  }

  private replaceWith(sleeper: Sleeper): void {
    const now = Date.now()
    const awake = wake(sleeper.save, now)
    // It leaves the sleeping ones only when it is safe here: at the worst it is there twice, but never lost.
    if (!storage.write(awake)) return this.tellNotSaved()
    storage.writeDiary(sleeper.diary)
    storage.forgetSleeper(sleeper)
    this.clearWater()
    this.load(awake)
    this.save()
    this.send()
    this.sound.play('wokeUp')
    this.sleepView.play('wake', this.colour, () => undefined)
    const { wokeUp, spent, asBefore } = texts.creatures
    const lost = Math.round(sleeper.save.energy - awake.energy)
    const note = lost > 0 ? spent(lost) : asBefore
    this.report({ sign: '○', colour: this.colour, title: wokeUp(nameOfCreature(awake)), note })
  }

  private tellNotSaved(): void {
    const colour = theme.whispers.quiet
    this.notices.bubble({ sign: '…', colour, title: texts.notSaved, note: texts.notSavedWhy })
  }

  /** `isJournal`: goes right to the journal of the present creature. `isNaming`: to the field with its name. */
  private openHome(isJournal = false, isNaming = false): void {
    if (this.intro || this.isReading) return
    const now = Date.now()
    const awake = { save: saveOf(this.world, now), diary: this.diary }
    const all = { awake, sleepers: storage.readSleepers(), hasNews: this.diary.isNew, now }
    if (isJournal) this.home.openJournal(all, isNaming)
    else this.home.open(all)
  }

  private readJournal(): void {
    this.diary.isNew = false
    this.keepDiary()
  }

  /** The small picture on the button follows the creature. */
  private showMe(): void {
    const { molecule, chain, organelles, cell, organism } = this.world.player
    const now = [
      molecule.formula,
      chain.length,
      organelles.length,
      organelles[0]?.look,
      cell?.look,
      cell?.others.length,
      organism?.family,
      organism?.seed,
      organism && looksOf(organism.evolution),
    ].join()
    if (now === this.drawnMe) return
    this.drawnMe = now
    this.hud.showMe(pictureOf(saveOf(this.world, 0), false, 84))
  }

  private nameOrganism(name: string): void {
    const { organism } = this.world.player
    if (!organism || organism.name === name) return
    organism.name = name
    this.save()
  }

  /** The player reads, or a creature falls asleep; the world waits. */
  private get isReading(): boolean {
    return (
      this.door?.isOpen ||
      this.help.isOpen ||
      this.home.isOpen ||
      this.elsewhere.isShown ||
      this.sleepView.isPlaying ||
      this.replay.isPlaying
    )
  }

  private keepDiary(): void {
    storage.writeDiary(this.diary)
    this.hud.showNews(this.diary.isNew)
  }

  /** News that the player can read again in the diary. */
  private report(news: Bubble, isNew = false): void {
    this.notices.bubble(news)
    writeDown(this.diary, { ...news, at: Date.now() }, isNew)
    this.keepDiary()
  }

  private announce(title: string, note: string): void {
    this.notices.moment(title, note)
    writeDown(this.diary, { title, note, at: Date.now() }, true)
    this.keepDiary()
  }

  private toggleSound(): void {
    this.sound.toggle()
    storage.writeSound(this.sound.on)
    this.home.showSound(this.sound.on)
    this.hud.say(this.sound.on ? texts.soundIs.on : texts.soundIs.off)
  }

  private openHelp(): void {
    const { creatures, help } = texts
    const level = levelOf(saveOf(this.world, Date.now()))
    this.help.open(level, this.home.isOpen ? creatures.all : help.back)
  }

  private changeMusic(): void {
    this.sound.changeMusic()
    storage.writeMusic(this.sound.track)
    this.home.showMusic(this.sound.track)
    this.hud.say(texts.music.names[this.sound.track ?? 'off'])
  }

  private togglePause(): void {
    if (this.sleepView.isPlaying || this.replay.isPlaying) return
    this.paused = !this.paused
    this.hud.showPause(this.paused)
  }

  private tryCode(event: KeyboardEvent): void {
    const typed = this.secretCode.press(event.code)
    if (!typed) return
    event.preventDefault()
    secretOf(typed)
      .then((secret) => {
        if (secret === 'door') this.openDoor()
        if (secret === 'energy') this.fillEnergy()
        if (secret === 'help') this.giveHelp()
      })
      .catch((error: unknown) => console.warn('The code cannot be checked here', error))
  }

  /** For five minutes the store of energy stays full. It is not a part of the life of the creature, so the journal is silent. */
  private fillEnergy(): void {
    if (this.intro || this.isReading) return
    const { player } = this.world
    player.energy = Math.max(player.energy, storeFor(player))
    player.fullLeft = HELP.seconds
    this.save()
    const { full, fullNote } = texts.door
    this.notices.bubble({ sign: '○', colour: this.colour, title: full, note: fullNote })
  }

  /** For five minutes everything joins the player more easily. The same code again starts the time anew. */
  private giveHelp(): void {
    if (this.intro || this.isReading) return
    this.world.player.helpLeft = HELP.seconds
    const { help, fullNote } = texts.door
    this.notices.bubble({ sign: '○', colour: this.colour, title: help, note: fullNote })
  }

  /** The player may take any creature. */
  openDoor(): void {
    if (this.intro || this.isReading) return
    this.door ??= new SecretDoor(this.parent, {
      choices: (level) => choicesOf(level, this.random, Date.now()),
      onChoose: (save) => this.turnInto(save),
    })
    this.door.open(levelOf(saveOf(this.world, 0)))
  }

  /** The same game goes on with another creature: the journal, the discoveries and the experience stay. */
  private turnInto(save: Save): void {
    const { time, player: old } = this.world
    this.clearWater()
    this.renew({
      ...save,
      time,
      defence: old.defence,
      discovered: [...new Set([...old.discovered, ...save.discovered])],
      path: old.path,
    })
    const { player } = this.world
    player.energy = Math.round(storeFor(player) * DOOR.energy)
    fillWater(this.world, this.random)
    this.save()
    this.sound.play('wokeUp')
    this.sleepView.play('wake', this.colour, () => undefined)
    const { born, bornNote } = texts.door
    this.report({ sign: '○', colour: this.colour, title: born(nameOfCreature(save)), note: bornNote })
  }

  /** Keys go by their place on the keyboard, so they work with every language. */
  private onKey(event: KeyboardEvent): void {
    const { code, target } = event
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return
    // With Shift the keys are only for the secret code.
    if (event.shiftKey) return this.tryCode(event)
    if (code !== 'ShiftLeft' && code !== 'ShiftRight') this.secretCode.forget()
    if (code === 'KeyS') return this.toggleSound()
    if (code === 'KeyM') return this.changeMusic()
    if (code === 'KeyF') return toggleFullScreen()
    // The help also opens over the screen of creatures: its button is there.
    if (code === 'KeyH' && this.home.isOpen && !this.help.isOpen) return this.openHelp()
    if (this.replay.isPlaying && (code === 'Space' || code === 'Escape')) {
      event.preventDefault()
      return this.replay.skip()
    }
    if (this.intro || this.isReading) return
    if (code === 'KeyD') return this.openHome(true)
    if (code === 'KeyH') return this.openHelp()
    if (code === 'KeyZ') return this.openHome()
    // A button with the focus gets the space bar itself.
    if (code !== 'Space' || target instanceof HTMLButtonElement) return
    event.preventDefault()
    this.togglePause()
  }

  /** In the dark the player stays in the middle, away from the words. */
  private get lead(): Lead {
    const { width, height } = this.world.size
    return this.intro?.isDark ? { x: width / 2, y: height / 2 } : this.pointer.lead
  }

  private frame(elapsedMs: number): void {
    // On pause no time passes, but the picture still follows the size of the window.
    const seconds = this.paused || this.isReading ? 0 : toSeconds(elapsedMs)
    // The story of the time away and a creature that wakes up move, but the world around them waits.
    const isShow = this.replay.isPlaying || this.sleepView.isPlaying
    const shownSeconds = isShow ? toSeconds(elapsedMs) : seconds
    this.replay.update(shownSeconds, this.world.player)
    if (this.replay.isPlaying) this.world.time += shownSeconds
    const between = this.clock.advance(seconds * this.speed, () =>
      stepWorld(this.world, this.lead, this.random),
    )
    const { player, atoms, acids, molecules, visitors, strangers, space, sparks, far, guests, size, news } =
      this.world
    const time = this.world.time + (between - 1) * STEP
    Object.assign(this.shown, placeBetween(player, between))

    for (const item of news) this.tell(item)
    this.playSounds(news)
    if (news.some(({ type }) => type === 'joined')) this.endIntro()
    this.intro?.update(seconds)
    this.darkness.update(this.intro?.isDark ?? false, seconds, this.shown.x, this.shown.y)
    // A new part is dear: it is saved at once, not only when the page closes.
    if (news.some(({ type }) => DEAR.has(type))) this.save()
    if (news.some(({ type }) => type === 'organismBorn')) this.send()
    news.length = 0

    const isReady = isAminoAcid(player)
      ? (forecastAcid(player)?.isEnough ?? false)
      : player.energy >= priceOf('H', player.molecule.atoms)
    const trial = player.attempt ?? player.bonding
    const tried = player.attempt?.atom ?? player.bonding?.partner ?? null
    const triedPlace = tried && placeBetween(tried, between)
    const guest = guests.now
    const guestPlace = this.guestView.update(guest, player, this.shown, between, time, shownSeconds)
    this.water.update(time, shownSeconds, this.shown, size, guest?.mood === 'stays' ? guestPlace : null)
    this.farView.update(far.travellers, between, time, shownSeconds, this.world.player.caught?.stranger)
    this.sparksView.update(sparks.list, between)
    this.atomsView.update(atoms.list, between)
    this.moleculesView.update(molecules, between)
    const partner = triedPlace ?? (player.hook && placeBetween(player.hook.partner, between))
    this.playerView.update(player, time, shownSeconds, this.shown, isReady, partner)
    this.acidsView.update(acids, between, time)
    this.visitorsView.update(visitors, between, time)
    this.cellView.update(player, time, shownSeconds, this.shown)
    this.organismView.update(player, time, shownSeconds, this.shown)
    this.strangersView.update(strangers, between, time, shownSeconds, player)
    this.organellesView.update(player, time, shownSeconds, this.shown, size, triedPlace, this.cellView.first)
    this.chainView.update(player, time, shownSeconds, this.shown, triedPlace)
    this.sleepView.update(toSeconds(elapsedMs), this.shown, player.radius, this.creatureViews)
    this.showAim(between)
    this.aimView.showWaiting(texts.chance(trial?.chance ?? 0), triedPlace, tried?.radius ?? 0)
    this.joyView.update(shownSeconds, size)
    this.whispers.update(shownSeconds)
    this.hud.update(player, time, space.level, lightTaken(guests, player))
    this.showMe()
    const isCovered = this.home.isOpen || this.help.isOpen || (this.door?.isOpen ?? false)
    for (const view of this.lifeViews) view.renderable = !isCovered
    this.showCard()
    if (time > ASK_AFTER) this.askFeedback()
    this.sinceSave += elapsedMs
    if (this.sinceSave > SAVE_EVERY) this.save()
    this.sinceSent += elapsedMs
    if (this.sinceSent > SEND_EVERY) this.send()
    for (const listener of this.listeners) listener(elapsedMs)
  }

  private playSounds(news: readonly News[]): void {
    const { attempt, bonding } = this.world.player
    const trial = attempt ?? bonding
    const melody = melodyFor(news)
    if (melody) this.sound.play(melody)
    else if (trial && trial !== this.heardTrial) this.sound.play('attempt')
    if (news.some((item) => item.type === 'joined' && item.isDiscovery)) this.sound.play('discovery')
    this.heardTrial = trial
    this.sound.calm(this.paused || (this.isReading && !this.replay.isPlaying))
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
        const isEater = this.world.player.organelles.length > 0
        const words = isEater ? texts.notEaten : isFull ? texts.full : texts.noPlace(news.kind)
        return this.whispers.say(words, news.x, news.y - 26, quiet)
      }
      case 'grewNearby':
        return this.whispers.say(nameOf(news.one), news.one.x, news.one.y - news.one.radius - 20, pair)
      case 'spaceGrew': {
        // The words about another cell are for those whom it can take in.
        if (news.level === 5 && this.world.player.organism) return
        const [title = '', note = ''] = texts.spaceGrew[news.level] ?? []
        return this.report({ sign: '…', colour: theme.whispers.spark, title, note })
      }
      case 'visitorPassed': {
        const { visitor, plan } = news
        const words =
          typeof plan === 'object' ? texts.acidPoor(visitorNeeds(visitor, plan.price)) : texts.noFit[plan]
        return this.whispers.say(words, visitor.x, visitor.y - visitor.radius - 14, quiet)
      }
      case 'proteinJoined':
        return this.tellProteinJoined(news.count, news.length)
      case 'organelleJoined':
        return this.tellOrganelleJoined(news.organelle, news.count)
      case 'acidTooDear':
        return this.whispers.say(texts.acidPoor(news.energy), news.x, news.y - 72, quiet)
      case 'pushed': {
        const name = texts.aminoAcids[news.name]
        const words = news.out ? texts.knockedOut(name, news.out) : texts.pushed(name)
        return this.whispers.say(words, news.x, news.y - 72, quiet)
      }
      case 'acidJoined':
        return this.tellAcidJoined(news.name, news.length)
      case 'organelleBorn':
        return this.tellOrganelle(news.organelle)
      case 'cellBorn': {
        this.joyView.celebrate(x, y, this.colour, true)
        const [title, note] = texts.newStage.cell
        return this.announce(
          title,
          `${note} · ${texts.strength(strengthOf(allOrganelles(this.world.player)))}`,
        )
      }
      case 'divided': {
        this.joyView.celebrate(x, y, this.colour, true)
        return this.announce(
          texts.cellCount(news.count),
          news.count < MOST_CELLS ? texts.divided : texts.allCells,
        )
      }
      case 'cellJoined': {
        this.joyView.celebrate(x, y, coloursOf(news.organelles)[0], true)
        return this.announce(texts.cellJoined, texts.cellCount(news.count))
      }
      case 'organismBorn': {
        this.joyView.celebrate(x, y, this.colour, true)
        this.report({
          sign: '♡',
          colour: this.colour,
          title: `${news.name} ${lovesOf(this.world.player)}`,
          note: isGreen(mainKindOf(this.world.player)) ? texts.lovesAllNote : texts.lovesNote,
        })
        this.notices.bubble({
          sign: 'Aa',
          colour: theme.joy.gold,
          title: texts.nameIt(news.name),
          note: texts.nameItNote,
          onPress: () => this.openHome(true, true),
        })
        const family = this.world.player.organism?.family ?? ''
        const note = isRare(family) ? texts.rare.born(texts.families[family]) : texts.newStage.organism[1]
        return this.announce(news.name, note)
      }
      case 'ate':
        return this.sayAbove(texts.ate(asAcids(news.material)), theme.whispers.good)
      case 'broken':
        return this.sayAbove(texts.took(news.energy, countAtoms(news.taken)), theme.whispers.good)
      case 'fed': {
        // Then only the loss is said.
        if (news.row >= ORGANISM.unwell.after) return
        if (news.row > 0 && news.energy > 0) {
          const words = texts.fedUnloved(news.energy, this.unlovedName(), news.row, ORGANISM.unwell.after)
          return this.sayAbove(words, theme.whispers.quiet)
        }
        const colour = news.isLoved ? theme.whispers.spark : theme.whispers.good
        return this.sayAbove(texts.fed(news.energy, news.isLoved), colour)
      }
      case 'unwell':
        this.organismView.feelUnwell()
        return this.sayAbove(texts.unwell(texts.atoms[news.kind], news.energy), theme.meeting.colour)
      case 'changed':
        return this.tellChange(news)
      case 'guestHolds':
        return this.whispers.say(texts.guest.holds, x, y - radius - 30, theme.meeting.colour)
      case 'guestStays':
        return this.whispers.say(texts.guest.peace, x, y - radius - 30, theme.joy.gold)
      case 'guestGave':
      case 'guestTook':
      case 'guestLeft':
        return this.tellGuest(news)
      case 'ateCell':
        if (news.way) this.tellPull(news.way)
        return this.tellAteCell(news.energy, news.isOwn)
      case 'escaped':
        return this.whispers.say(texts.prey.escaped, news.x, news.y - 60, quiet)
      case 'pulled':
        return this.tellPull(news.way)
      case 'refused':
        return news.isBig ? this.whispers.say(texts.refused, news.x, news.y - 40, quiet) : undefined
      case 'foodTooDear':
        return this.whispers.say(texts.foodPoor(news.energy), news.x, news.y - 40, quiet)
      case 'copyReady':
        this.joyView.celebrate(x, y, theme.joy.gold, true)
        return this.announce(...texts.copyReady)
      case 'caught':
        return this.whispers.say(texts.caught(this.isInOrganism()), x, y - radius - 30, theme.meeting.colour)
      case 'released': {
        const note = texts.releasedNote(news.energy, news.lost)
        return this.report({
          sign: '○',
          colour: theme.meeting.colour,
          title: texts.released(news.isOrganism),
          note,
        })
      }
      case 'hooked': {
        const { name, shape } = news.molecule
        const up = shape.reach + 14
        return this.whispers.say(texts.hooked(name), news.x, news.y - up, theme.meeting.colour)
      }
      case 'absorbed': {
        const { name, formula } = news.molecule
        const note = texts.absorbedNote(news.atoms, news.energy)
        return this.report({
          sign: formula,
          colour: theme.meeting.colour,
          title: texts.absorbed(name),
          note,
        })
      }
      case 'parted':
        return this.tellParted(news)
      case 'income': {
        if (this.intro) return
        // Around the player, each time on another side.
        const angle = this.world.time * 2.4
        const place = [x + Math.cos(angle) * (radius + 40), y + Math.sin(angle) * (radius + 30)] as const
        return this.whispers.say(texts.gained(news.energy), ...place, energy)
      }
    }
  }

  /** The colour of the player's cells and of its organism. */
  private get colour(): string {
    return coloursOf(allOrganelles(this.world.player))[0]
  }

  private tellJoined({ kind, out, from, to, isDiscovery }: Joined): void {
    const { x, y } = this.shown
    const stage = stageOf(to)
    const isNewStage = stage !== stageOf(from)
    this.joyView.celebrate(x, y, theme.atoms[kind], isNewStage)
    this.sayAbove(texts.held(to.formula), theme.whispers.good)
    if (isNewStage) {
      const [title, note] = texts.newStage[stage]
      this.announce(title, note)
    }

    const placeTaken = out && texts.placeTaken(texts.atoms[kind], texts.atoms[out])
    const colour = theme.atoms[kind]
    if (isDiscovery) {
      const title = texts.discovered(to.name)
      this.report(
        {
          sign: to.formula,
          colour,
          title,
          note: placeTaken ?? texts.joinedYou(texts.atoms[kind]),
        },
        true,
      )
    } else if (placeTaken) {
      const note = texts.nowYouAre(to.name, to.formula)
      this.report({ sign: kind, colour, title: placeTaken, note })
    }
  }

  private tellParted({ molecule, how, kind }: Extract<News, { type: 'parted' }>): void {
    const { name, formula } = molecule
    const title =
      how === 'gave' && kind
        ? texts.parted.gave(name, texts.atoms[kind].toLowerCase())
        : texts.parted[how === 'fellApart' ? how : 'swamOn'](name)
    const note = texts.moreDefence(this.world.player.defence)
    this.report({ sign: formula, colour: theme.meeting.colour, title, note })
  }

  private tellAcidJoined(acid: AcidName, length: number): void {
    const { x, y } = this.shown
    const isWhole = length === CHAIN.length
    this.joyView.celebrate(x, y, theme.acids[acid], isWhole)
    this.report({
      sign: `${length}`,
      colour: theme.acids[acid],
      title: texts.peptideBond,
      note: texts.acidJoined(texts.aminoAcids[acid], length, CHAIN.length),
    })
    if (isWhole) this.announce(...texts.proteinReady)
  }

  private tellProteinJoined(count: number, length: number): void {
    const { x, y } = this.shown
    const isWhole = length === CHAIN.length
    const colour = theme.joy.gold
    this.joyView.celebrate(x, y, colour, isWhole)
    const note = texts.proteinJoined(count, length, CHAIN.length)
    this.report({ sign: `${length}`, colour, title: texts.proteinTitle, note })
    if (isWhole) this.announce(...texts.proteinReady)
  }

  private tellOrganelleJoined({ kind }: Organelle, count: number): void {
    const { x, y } = this.shown
    const colour = theme.organelle.kinds[kind]
    this.joyView.celebrate(x, y, colour, true)
    const { name, gives } = texts.organelles[kind]
    const note = texts.organelleCount(gives, count, ORGANELLE.most)
    this.announce(texts.organelleJoined(name), note)
  }

  private tellOrganelle({ kind }: Organelle): void {
    const { x, y } = this.shown
    const colour = theme.organelle.kinds[kind]
    this.joyView.celebrate(x, y, colour, true)
    const [title, note] = texts.newStage.organelle
    this.announce(title, note)
    const { name, gives } = texts.organelles[kind]
    const family = familyOfKind(kind)
    this.report({
      sign: name.charAt(0),
      colour,
      title: name,
      note: texts.organelleBorn(gives, family && texts.aminoAcids[family]),
    })
  }

  private tellChange({ energy, way, gain, mark, isFirst }: News & { type: 'changed' }): void {
    const { marks, first, more, gives, spent } = texts.evolution
    const { x, y } = this.shown
    this.joyView.celebrate(x, y, isFirst ? theme.joy.gold : this.colour, isFirst)
    this.sound.play(isFirst ? 'newStage' : 'joined')
    const title = isFirst ? first(marks[mark]) : more(marks[mark])
    const note = gives[way](`${(gain * 100).toFixed(1)}%`) + (energy > 0 ? spent(energy) : '')
    if (isFirst) this.announce(title, note)
    this.report({ sign: '✦', colour: theme.joy.gold, title, note })
  }

  private tellGuest(news: News & { type: 'guestGave' | 'guestTook' | 'guestLeft' }): void {
    const words = texts.guest
    const say = (title: string, note: string, colour: string): void =>
      this.report({ sign: '○', colour, title, note })
    if (news.type === 'guestGave') {
      this.joyView.celebrate(this.shown.x, this.shown.y, this.colour, false)
      return say(words.gave, words.gaveNote(news.energy), theme.joy.gold)
    }
    if (news.type === 'guestLeft') {
      return say(news.isPushed ? words.pushed : words.left, words.leftNote, theme.joy.gold)
    }
    if (news.energy > 0) return say(words.took, words.tookNote(news.energy), theme.meeting.colour)
    return say(words.still, words.stillNote, theme.meeting.colour)
  }

  private tellAteCell(energy: number, isOwn: boolean): void {
    const { ate, ateOther, full } = texts.prey
    const colour = isOwn ? theme.joy.gold : theme.meeting.colour
    if (isOwn) this.joyView.celebrate(this.shown.x, this.shown.y, this.colour, false)
    const note = energy > 0 ? texts.grownAway(energy) : isOwn ? full : `−${-energy} energy`
    this.report({ sign: '○', colour, title: isOwn ? ate : ateOther, note })
  }

  private tellPull(way: Way): void {
    const { names, pullsTo } = texts.evolution
    this.sayAbove(pullsTo(names[way]), theme.atoms[atomOfWay(way)])
  }

  private unlovedName(): string {
    const atom = unlovedAtom(mainKindOf(this.world.player))
    return atom ? texts.atoms[atom] : ''
  }

  private sayAbove(words: string, colour: string): void {
    const { x, y } = this.shown
    this.whispers.say(words, x, y - this.world.player.radius - 30, colour)
  }

  /** The dotted line to the nearest thing that can join, while the player steers. */
  private showAim(between: number): void {
    const { player, atoms, size } = this.world
    if (!this.pointer.lead || isBusy(player)) return this.aimView.show(null, size.width)
    const aim = player.cell
      ? this.aimAtFood()
      : isAminoAcid(player)
        ? this.aimAtBig()
        : this.aimAtAtom(atoms.list)
    if (!aim) return this.aimView.show(null, size.width)
    const { target, chance, note, title = texts.chance(chance) } = aim
    const to = placeBetween(target, between)
    // The line starts at the edge, so it does not cross the player.
    const distance = Math.hypot(to.x - this.shown.x, to.y - this.shown.y) || 1
    const edge =
      player.chain.length > 1 || player.organelles.length > 0 ? player.radius : player.radius + SHELL_EXTRA
    const part = Math.min(1, edge / distance)
    const from = {
      x: this.shown.x + (to.x - this.shown.x) * part,
      y: this.shown.y + (to.y - this.shown.y) * part,
    }
    const line: Aim = { from, to, size: target.radius, chance, title, note }
    this.aimView.show(line, size.width)
  }

  private aimAtAtom(list: readonly Atom[]): Target | null {
    const { player } = this.world
    const isFree = (atom: Atom): boolean => !atom.tied && !atom.held && !atom.pair
    const target = this.nearest(list.filter((atom) => isFree(atom) && forecast(player, atom.kind)))
    const plan = target && forecast(player, target.kind, target.luck)
    if (!target || !plan) return null
    const { chance, price, reaction } = plan
    const note = reaction.out
      ? texts.placePlan(target.kind, reaction.out, price)
      : texts.joinPlan(player.molecule.formula, reaction.result, price)
    return { target, chance, note }
  }

  /** What the cursor chooses for the cell. */
  private aimAtFood(): Target | null {
    const { player, guests, far } = this.world
    const { lead } = this.pointer
    const guest = lead && this.guestAt(lead)
    if (guest && guest.mood !== 'leaves' && guest.mood !== 'holds') {
      const { own, strength } = texts.guest
      const chance = guest.isOwn ? 1 : chanceAgainst(guest, player)
      return {
        target: guest,
        chance,
        title: guest.isOwn ? own : strength(chance),
        note: guestNote(guest) + this.costOf(GUEST.costs, guest),
      }
    }
    const rival =
      lead &&
      !guests.now &&
      far.travellers.find((one) => Math.hypot(one.x - lead.x, one.y - lead.y) < one.radius)
    const power = rival ? rivalPower(rival, player) : null
    if (rival && power !== null) {
      const { strength, rival: note } = texts.guest
      const chance = chanceAgainst({ power }, player)
      return { target: rival, chance, title: strength(chance), note: note + this.costOf(GUEST.costs, rival) }
    }
    const prey = lead && player.organism ? this.preyAt(lead) : undefined
    const hunt = prey && forecastPrey(player, prey)
    if (prey && hunt) {
      const { gives, takes } = texts.prey
      const note = (hunt.isGood ? gives : takes)(hunt.cells) + this.costOf(ORGANISM.prey.costs, prey)
      return { target: prey, chance: hunt.chance, title: preyTitle(hunt), note }
    }
    const target = lead && this.foodAt(lead)
    const plan = target && forecastFood(player, target)
    if (!target || !plan) return null
    const { material, energy, chance, price, isEnough } = plan
    if (player.organism) return { target, chance, note: texts.fedPlan(energy) }
    const note = isEnough ? texts.foodPlan(asAcids(material), price) : texts.foodPoor(price)
    return { target, chance, note }
  }

  private costOf(seconds: number, one: Body): string {
    return texts.guest.costs(priceOfWill(this.world.player, seconds, one))
  }

  private isInOrganism(): boolean {
    const { caught } = this.world.player
    return caught !== null && 'kind' in caught.stranger
  }

  private guestAt({ x, y }: { x: number; y: number }): Guest | null {
    const { now } = this.world.guests
    return now && Math.hypot(now.x - x, now.y - y) < now.radius ? now : null
  }

  private strangerAt({ x, y }: { x: number; y: number }): Stranger | undefined {
    return this.world.strangers.find(
      (one) => one.away <= 0 && !one.eaten && Math.hypot(one.x - x, one.y - y) < one.radius + POINT_MARGIN,
    )
  }

  /** A cell, or some cells together, that the organism can take in. */
  private preyAt(place: { x: number; y: number }): Stranger | Traveller | undefined {
    const isNear = ({ x, y, radius }: Body): boolean => Math.hypot(x - place.x, y - place.y) < radius
    return (
      this.strangerAt(place) ??
      this.world.far.travellers.find((one) => cellsIn(one) > 0 && !one.eaten && isNear(one))
    )
  }

  private foodAt({ x, y }: { x: number; y: number }): Food | null {
    const { atoms, acids, molecules, visitors, player } = this.world
    const here = [...visitors, ...acids, ...molecules].filter(({ away }) => away <= 0)
    const all: Food[] = [...atoms.list.filter(({ tied, held, pair }) => !tied && !held && !pair), ...here]
    const isNear = (food: Food): boolean =>
      !isHeld(player, food) && Math.hypot(food.x - x, food.y - y) < food.radius + POINT_MARGIN
    return all.find(isNear) ?? null
  }

  /** An amino acid, a protein or an organelle; or the food of an organelle. */
  private aimAtBig(): Target | null {
    const { player, acids, visitors, atoms, molecules } = this.world
    const isHere = ({ away }: { away: number }): boolean => away <= 0
    const food = [
      ...atoms.list.filter((atom) => !atom.tied && !atom.held && !atom.pair),
      ...molecules.filter(isHere),
    ].filter((one) => forecastGrazing(player, one))
    const target = this.nearest([...acids.filter(isHere), ...visitors.filter(isHere), ...food])
    if (!target) return null
    if ('kind' in target || 'molecule' in target) {
      const plan = forecastGrazing(player, target)
      return plan && { target, chance: plan.chance, note: texts.took(plan.energy, countAtoms(plan.taken)) }
    }
    const isAcid = 'name' in target
    const plan = isAcid ? forecastAcid(player, target.luck) : forecastVisitor(player, target)
    if (typeof plan === 'string') return { target, chance: 0, note: texts.noFit[plan] }
    if (!plan) return null
    const { chance, price, isEnough } = plan
    if (isEnough) {
      return { target, chance, note: isAcid ? texts.acidPlan(price) : visitorPlan(target, player, price) }
    }
    const needs = isAcid ? enoughFor(price) : visitorNeeds(target, price)
    return { target, chance: 0, note: texts.acidPoor(needs) }
  }

  private nearest<T extends Body>(list: readonly T[]): T | null {
    let best: T | null = null
    let least: number = theme.aim.reach
    for (const body of list) {
      const distance = distanceTo(this.world.player, body) - body.radius
      if (distance < least) [least, best] = [distance, body]
    }
    return best
  }

  /** The card of the thing under the free cursor. */
  private showCard(): void {
    const { hover } = this.pointer
    const { atoms, acids, molecules, visitors, player, size } = this.world
    if (!hover || this.isReading) return this.card.hide()
    const isNear = ({ x, y, radius }: Body): boolean =>
      Math.hypot(x - hover.x, y - hover.y) < radius + POINT_MARGIN
    const guest = this.guestAt(hover)
    if (guest) return this.card.showGuest(guest, player, hover, size)
    const stranger = this.strangerAt(hover)
    const prey = player.organism && this.preyAt(hover)
    if (prey) return this.card.showPrey(prey, player, hover, size)
    if (stranger) return this.card.showStranger(hover, size)
    const food = player.cell && this.foodAt(hover)
    if (food) return this.card.showFood(food, titleOf(food), player, hover, size)
    const atom = atoms.list.find((candidate) => !candidate.tied && isNear(candidate))
    if (atom) return this.card.showAtom(atom, player, hover, size)
    const acid = acids.find(
      (candidate) => candidate.away <= 0 && !isHeld(player, candidate) && isNear(candidate),
    )
    if (acid) return this.card.showAcid(acid, player, hover, size)
    const visitor = visitors.find((one) => one.away <= 0 && !isHeld(player, one) && isNear(one))
    if (visitor) return this.card.showVisitor(visitor, player, hover, size)
    const molecule = molecules.find((one) => one.away <= 0 && one !== player.hook?.partner && isNear(one))
    if (molecule) return this.card.showMolecule(molecule, player, hover, size)
    const organelle = this.organellesView.at(hover)
    if (organelle) return this.card.showOrganelle(organelle, hover, size)
    const traveller = this.world.far.travellers.find(isNear)
    if (traveller) this.card.showTraveller(traveller, player, hover, size)
    else this.card.hide()
  }

  private layOut(): void {
    const { width, height } = this.pixi.screen
    resizeWorld(this.world, { width, height })
    this.water.resize(this.world.size)
  }
}

const capital = (name: string): string => name.charAt(0).toUpperCase() + name.slice(1)

function placeBetween({ x, y, fromX, fromY }: Body, between: number): { x: number; y: number } {
  return { x: fromX + (x - fromX) * between, y: fromY + (y - fromY) * between }
}

function nameOf(one: WaterMolecule | Acid | Visitor): string {
  if ('molecule' in one) return one.molecule.formula
  if ('name' in one) return texts.formed(texts.aminoAcids[one.name])
  const { brings } = one
  if (brings.type === 'protein') return texts.proteinOf(brings.chain.length)
  return texts.formed(texts.organelles[brings.organelle.kind].name.toLowerCase())
}

/** The name of food on its card. */
function titleOf(food: Food): string {
  if ('molecule' in food) return food.molecule.name
  if ('name' in food) return texts.aminoAcids[food.name]
  if ('kind' in food) return texts.atoms[food.kind]
  const { brings } = food
  return brings.type === 'protein'
    ? texts.proteinOf(brings.chain.length)
    : texts.organelles[brings.organelle.kind].name
}
