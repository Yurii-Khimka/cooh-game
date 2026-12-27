import { CHAIN } from '../rules/balance'
import type { Diary } from '../rules/diary'
import { allOrganelles, strengthOf } from '../rules/cell'
import { moleculeOf } from '../rules/molecules'
import { cleanName, LONGEST_NAME, mainKinds } from '../rules/organism'
import { isRare, RARE_FAMILIES, type RareFamily } from '../rules/path'
import type { Save } from '../rules/save'
import { chainOf, isAlive, isStill, leftAfter, sleptFor, type Sleeper } from '../rules/sleep'
import type { MusicChoice } from '../sound/tracks'
import { texts } from '../texts/en'
import { drawPortrait, drawSilhouette } from '../view/portrait'
import { createButton } from './dialog'
import { element, setText } from './dom'
import { icons } from './icons'
import { lovesOf } from './loves'
import { drawMolecule } from './moleculeDrawing'
import { Pictures } from './pictures'
import { svgElement } from './svg'

interface Actions {
  /** The present creature falls asleep, and a new one begins. */
  onNew: () => void
  /** The present creature is gone for good, and a new one begins. */
  onStartAgain: () => void
  onWake: (sleeper: Sleeper) => void
  onName: (name: string) => void
  /** The player reads the journal of the present creature. */
  onRead: () => void
  onSound: () => void
  onMusic: () => void
  onHelp: () => void
  onSupport: () => void
  /** Null where the game may not talk to a server, like the next one. */
  onFeedback: (() => void) | null
  onAccount: (() => void) | null
}

/** Everything the screen shows. The one in the water is first. */
export interface Creatures {
  awake: Sleeper
  sleepers: readonly Sleeper[]
  hasNews: boolean
  now: number
}

const PICTURE = { sea: 132, now: 230, journal: 260, notice: 120, rare: 112 } as const

/**
 * The one screen for everything outside the water: all creatures, a new game, their journals and the settings.
 * While it is open, the world waits. Source: discovering/07_UI_UX.md → Your creatures.
 */
export class HomeScreen {
  private readonly dialog = element('dialog', 'home')
  private readonly sea = element('ul', 'sea')
  private readonly list: HTMLElement
  private readonly journal = element('section', 'journal')
  private readonly notice = element('div', 'notice')
  private readonly back = createButton('quiet', texts.help.back, () => this.dialog.close())
  private readonly sound: Setting
  private readonly music: Setting
  private readonly account: Setting | null
  private all: Creatures | null = null
  private readonly pictures = new Pictures(this.sea)

  constructor(
    parent: HTMLElement,
    private readonly actions: Actions,
  ) {
    const { name, title } = texts.creatures
    this.dialog.setAttribute('aria-label', name)
    this.sound = new Setting('sound', 'S', actions.onSound)
    this.music = new Setting('music', 'M', actions.onMusic)
    const help = new Setting('help', 'H', actions.onHelp)
    help.show(icons.help, texts.help.name)
    const settings = element('div', 'settings', this.sound.node, this.music.node)
    const fullScreen = createFullScreen()
    if (fullScreen) settings.append(fullScreen.node)
    settings.append(help.node)
    const support = new Setting('support', null, actions.onSupport)
    support.show(icons.heart, texts.support.name)
    settings.append(support.node)
    if (actions.onFeedback) {
      const feedback = new Setting('feedback', null, actions.onFeedback)
      feedback.show(icons.letter, texts.feedback.name)
      settings.append(feedback.node)
    }
    this.account = actions.onAccount && new Setting('account', null, actions.onAccount)
    if (this.account) settings.append(this.account.node)
    this.list = element(
      'section',
      'creatures',
      element('header', '', element('h2', '', title), this.back),
      this.sea,
      settings,
    )
    this.sea.tabIndex = -1
    this.dialog.append(this.list, this.journal, this.notice)
    // The browser lets a page stop only the first "cancel", so the key itself is caught.
    this.dialog.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || (!this.list.hidden && this.notice.hidden)) return
      event.preventDefault()
      this.goBack()
    })
    parent.append(this.dialog)
  }

  get isOpen(): boolean {
    return this.dialog.open
  }

  close(): void {
    this.dialog.close()
  }

  open(all: Creatures): void {
    this.all = all
    if (!this.dialog.open) this.dialog.showModal()
    this.showList()
  }

  /** The journal of the creature in the water. `isNaming`: the player came to give it a name. */
  openJournal(all: Creatures, isNaming = false): void {
    this.open(all)
    this.showJournal(all.awake)
    if (isNaming) this.journal.querySelector('input')?.select()
  }

  showSound(on: boolean): void {
    this.sound.show(on ? icons.soundOn : icons.soundOff, on ? texts.soundIs.on : texts.soundIs.off)
  }

  showMusic(choice: MusicChoice): void {
    const name = texts.music.names[choice ?? 'off']
    this.music.show(choice ? icons.musicOn : icons.musicOff, name, texts.music.button(name))
  }

  showAccount(isOpen: boolean): void {
    this.account?.show(icons.person, isOpen ? texts.account.open : texts.account.closed)
  }

  private goBack(): void {
    if (!this.notice.hidden) return this.closeNotice()
    this.showList()
  }

  private showList(): void {
    if (!this.all) return
    const { awake, sleepers, now, hasNews } = this.all
    this.journal.hidden = true
    this.closeNotice()
    this.list.hidden = false
    this.pictures.clear()
    const present = this.createTile(awake, PICTURE.now, texts.creatures.inWater)
    present.classList.add('now')
    present.classList.toggle('has-news', hasNews)
    const fresh = element(
      'button',
      '',
      element('span', 'plus', '+'),
      element('b', '', texts.creatures.newGame),
      element('span', '', texts.creatures.newGameNote),
    )
    fresh.type = 'button'
    fresh.addEventListener('click', () => this.ask(null))
    this.sea.replaceChildren(
      present,
      element('li', 'new', fresh),
      // The newest sleeper first.
      ...[...sleepers].reverse().map((one) => this.createTile(one, PICTURE.sea, sleepOf(one.save, now))),
      this.createRare([awake, ...sleepers]),
    )
    this.sea.scrollTop = 0
    this.back.focus()
  }

  /** All very rare forms: a dark shape and a clue, or the organism that the player has. */
  private createRare(all: readonly Sleeper[]): HTMLElement {
    const { title, note, found, unknown, clues } = texts.rare
    const owned = new Map(all.map(({ save }) => [save.organism?.family, save]))
    const forms = RARE_FAMILIES.map((family) => {
      const save = owned.get(family)
      const place = element('span', 'place')
      this.pictures.add(place, () =>
        save ? pictureOf(save, false, PICTURE.rare) : drawnShape(family, PICTURE.rare),
      )
      const name = element('b', '', save ? texts.families[family] : clues[family])
      if (!save) place.setAttribute('aria-label', unknown)
      return element('li', save ? 'found' : '', place, name)
    })
    const count = RARE_FAMILIES.filter((family) => owned.has(family)).length
    return element(
      'li',
      'rare',
      element('h3', '', `${title} · ${found(count, RARE_FAMILIES.length)}`),
      element('p', '', note),
      element('ul', '', ...forms),
    )
  }

  private createTile(one: Sleeper, size: number, note: string): HTMLElement {
    const isAsleep = one !== this.all?.awake
    const place = element('span', 'place')
    this.pictures.add(place, () => pictureOf(one.save, isAsleep, size))
    const button = element('button', '', place, element('b', '', nameOf(one.save)), element('span', '', note))
    button.type = 'button'
    button.addEventListener('click', () => this.showJournal(one))
    return element('li', '', button)
  }

  private showJournal(one: Sleeper): void {
    if (!this.all) return
    const { awake, now } = this.all
    const isAwake = one === awake
    const { save, diary } = one
    const { energy, wake, all, inWater } = texts.creatures
    if (isAwake) {
      this.all.hasNews = false
      this.actions.onRead()
    }
    const go = isAwake
      ? createButton('gold', texts.creatures.goOn, () => this.dialog.close())
      : createButton('gold', wake, () => this.ask(one))
    const left = Math.floor(save.energy * leftAfter(save, now))
    const facts = [
      whatIs(save),
      `${isAwake ? inWater : sleepOf(save, now)} · ${energy(left)}`,
      save.organism ? lovesOf(save) : '',
      isAwake || !isAlive(save) ? '' : texts.creatures.asleep,
    ]
    const title = element('h2', '', nameOf(save))
    this.journal.replaceChildren(
      element(
        'header',
        '',
        title,
        createButton('quiet', all, () => this.showList()),
      ),
      element(
        'div',
        'columns',
        element(
          'div',
          'who',
          pictureOf(save, !isAwake, PICTURE.journal),
          ...facts.filter(Boolean).map((fact) => element('p', '', fact)),
          ...(isAwake && save.organism ? [this.createNameField(save.organism.name, title)] : []),
          go,
          // An organism is never deleted: a new game lets it sleep.
          ...(isAwake && !save.organism
            ? [createButton('quiet', texts.startAgain.name, () => this.askStartAgain())]
            : []),
        ),
        createStory(diary, save.discovered, now),
      ),
    )
    this.list.hidden = true
    this.journal.hidden = false
    go.focus()
  }

  private createNameField(name: string, title: HTMLElement): HTMLElement {
    const field = element('input')
    field.type = 'text'
    field.value = name
    field.maxLength = LONGEST_NAME
    field.autocomplete = 'off'
    field.spellcheck = false
    field.addEventListener('input', () => {
      const good = cleanName(field.value)
      if (!good) return
      setText(title, good)
      const organism = this.all?.awake.save.organism
      if (organism) organism.name = good
      this.actions.onName(good)
    })
    return element('label', '', element('span', '', texts.creatures.rename), field)
  }

  /** Who falls asleep and who comes instead. `next`: null for a new game. */
  private ask(next: Sleeper | null): void {
    if (!this.all) return
    const { save } = this.all.awake
    const { sleeps, waits, sleepsNote, waitsNote, begin, play, stay } = texts.creatures
    const name = nameOf(save)
    const yes = createButton('gold', next ? play(nameOf(next.save)) : begin, () => {
      this.dialog.close()
      if (next) this.actions.onWake(next)
      else this.actions.onNew()
    })
    const arrow = svgElement(
      'svg',
      { viewBox: '0 0 24 24', 'aria-hidden': 'true' },
      svgElement('path', { d: icons.arrow }),
    )
    this.showNotice(
      isAlive(save) ? sleeps(name) : waits(name),
      isAlive(save) ? sleepsNote : waitsNote,
      [yes, createButton('quiet', stay(name), () => this.closeNotice())],
      element(
        'div',
        'change',
        pictureOf(save, true, PICTURE.notice),
        arrow,
        next ? pictureOf(next.save, false, PICTURE.notice) : element('span', 'plus', '+'),
      ),
    )
  }

  private askStartAgain(): void {
    const { question, warning, keep, name } = texts.startAgain
    this.showNotice(question, warning, [
      createButton('gold', keep, () => this.closeNotice()),
      createButton('quiet', name, () => {
        this.dialog.close()
        this.actions.onStartAgain()
      }),
    ])
  }

  /** The first button has the focus. */
  showNotice(
    title: string,
    note: string | HTMLElement,
    choice: readonly HTMLButtonElement[],
    picture?: Element,
    end?: Element,
  ): void {
    const card = element(
      'div',
      'glass',
      picture ?? '',
      element('h2', '', title),
      typeof note === 'string' ? element('p', '', note) : note,
      element('div', 'choice', ...choice),
      end ?? '',
    )
    card.setAttribute('role', 'alertdialog')
    card.setAttribute('aria-label', title)
    this.notice.replaceChildren(card)
    this.notice.hidden = false
    this.list.inert = this.journal.inert = true
    choice[0]?.focus()
  }

  closeNotice(): void {
    this.notice.hidden = true
    this.list.inert = this.journal.inert = false
  }
}

/** A small button with an icon, a word and its key. */
class Setting {
  readonly node = element('button')
  private readonly path = svgElement('path', {})
  private readonly word = element('span')

  constructor(name: string, key: string | null, onPress: () => void) {
    this.node.type = 'button'
    this.node.dataset.button = name
    this.node.append(svgElement('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, this.path), this.word)
    if (key) {
      this.node.append(element('kbd', '', key))
      this.node.setAttribute('aria-keyshortcuts', key)
    }
    this.node.addEventListener('click', onPress)
  }

  show(icon: string, word: string, label = word): void {
    this.path.setAttribute('d', icon)
    setText(this.word, word)
    this.node.setAttribute('aria-label', label)
  }
}

/** Hides the browser, or shows it again. Some browsers and pages do not allow it. */
export function toggleFullScreen(): void {
  if (!document.fullscreenEnabled) return
  const change = document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen()
  change.catch((error: unknown) => console.warn('Full screen is not possible', error))
}

/** Where full screen is not allowed, there is no button. */
function createFullScreen(): Setting | null {
  if (!document.fullscreenEnabled) return null
  const button = new Setting('full-screen', 'F', toggleFullScreen)
  const show = (): void => {
    const on = document.fullscreenElement !== null
    button.show(
      on ? icons.leaveFullScreen : icons.enterFullScreen,
      on ? texts.leaveFullScreen : texts.fullScreen,
    )
  }
  document.addEventListener('fullscreenchange', show)
  show()
  return button
}

/** What happened to the creature, and the molecules it discovered. */
function createStory({ news }: Diary, discovered: readonly string[], now: number): HTMLElement {
  const { name, empty, molecules } = texts.journal
  const story = element('div', 'scroll', element('h3', '', name))
  story.tabIndex = 0
  if (news.length + discovered.length === 0) story.append(element('p', '', empty))
  const entries = news.map(({ title, note, at }) =>
    element(
      'li',
      '',
      element('time', '', at === undefined ? '' : texts.journal.day(at, now)),
      element('div', '', element('b', '', title), element('span', '', note)),
    ),
  )
  if (entries.length > 0) story.append(element('ol', 'story', ...entries))
  if (discovered.length === 0) return story
  const pages = [...discovered].reverse().map((formula) => {
    const molecule = moleculeOf(formula)
    return element(
      'li',
      '',
      drawMolecule(molecule),
      element('b', '', molecule.name),
      element('span', '', formula),
    )
  })
  story.append(element('h3', '', molecules(discovered.length)), element('ul', 'pages', ...pages))
  return story
}

/** A molecule is seen with all its atoms, everything bigger is painted like in the water. */
export function pictureOf(save: Save, isAsleep: boolean, size: number): Element {
  const isMolecule = save.organelles.length === 0 && chainOf(save).length < 2
  const picture = isMolecule ? drawMolecule(moleculeOf(save.formula)) : drawPortrait(save, isAsleep, size)
  picture.classList.add('portrait')
  picture.style.setProperty('--size', `${size}px`)
  return picture
}

function drawnShape(family: RareFamily, size: number): Element {
  const picture = drawSilhouette(family, size)
  picture.classList.add('portrait')
  picture.style.setProperty('--size', `${size}px`)
  return picture
}

/** The name of an organism, or what the creature is. */
export function nameOf(save: Save): string {
  const { organism, cell, organelles } = save
  if (organism) return organism.name
  if (cell) return texts.cellCount(1 + cell.others.length)
  const [kind] = mainKinds(organelles)
  if (kind)
    return organelles.length > 1 ? texts.creatures.organelles(organelles.length) : texts.organelles[kind].name
  const { length } = chainOf(save)
  if (length === CHAIN.length) return texts.protein
  return length > 1 ? texts.peptide(length) : moleculeOf(save.formula).name
}

/** The place on the ladder of stages, from 0. */
export function levelOf(save: Save): number {
  const { organism, cell, organelles, formula } = save
  if (organism) return 5
  if (cell) return 4
  if (organelles.length > 0) return 3
  if (chainOf(save).length > 0) return 2
  return moleculeOf(formula).shape.atoms.length > 1 ? 1 : 0
}

/** The kind of the creature, in small words. */
function whatIs(save: Save): string {
  const { organism, cell, organelles, formula } = save
  if (organism) {
    const { family } = organism
    const kind = `${texts.stages[5]} · ${texts.families[family].toLowerCase()}`
    return isRare(family) ? `${kind} · ${texts.rare.word}` : kind
  }
  if (cell) return `${texts.stages[4]} · ${texts.strength(strengthOf(allOrganelles(save)))}`
  if (organelles.length > 0) return `${texts.stages[3]}`
  return chainOf(save).length > 0 ? `${texts.stages[2]}` : formula
}

function sleepOf(save: Save, now: number): string {
  const { still, since, waited } = texts.creatures
  const hours = sleptFor(save, now) / 3_600_000
  if (!isAlive(save)) return waited(hours)
  return isStill(save, now) ? still : since(hours)
}
