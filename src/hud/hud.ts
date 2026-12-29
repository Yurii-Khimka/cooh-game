import type { AcidName } from '../rules/acids'
import { CELL, CHAIN, HELP, ORGANELLE } from '../rules/balance'
import { copyNeeds, allOrganelles, strengthOf, type Cell } from '../rules/cell'
import { nearestGoal } from '../rules/goals'
import { lovesOf } from './loves'
import { changesOf } from '../rules/evolution'
import type { Organism } from '../rules/organism'
import type { Stage } from '../rules/molecules'
import { lovedAtom } from '../rules/organism'
import { incomeFor, isAminoAcid, lifeOf, playerStage, storeFor, type Player } from '../rules/player'
import { texts } from '../texts/en'
import { coloursOf } from '../view/creatureColours'
import { theme } from '../view/theme'
import { element, setText } from './dom'
import { Gains } from './gains'
import { icons } from './icons'
import { svgElement } from './svg'

/** How long the hint about steering stays, in seconds of play. The same as in the prototype. */
const HINT_TIME = 40

/** The stages that exist so far, in the order of the ladder. */
const STAGES: readonly Stage[] = ['atom', 'molecule', 'aminoAcid', 'organelle', 'cell', 'organism']

interface Actions {
  onCreatures: () => void
  onSupport: () => void
  /** Null where the game may not talk to a server. */
  onFeedback: (() => void) | null
}

/** Everything around the water: energy, stages, the goal and one button: the player's own creature. */
export class Hud {
  private readonly level = element('div', 'drop-level', element('i'), element('i'))
  private readonly amount = element('b')
  private readonly income = element('em')
  private readonly goalName = element('b')
  private readonly goalNote = element('span')
  private readonly slots = element('div', 'slots')
  private readonly ways = element('div', 'ways')
  private readonly gains = new Gains()
  private readonly hint = element('p', 'hint glass')
  private readonly panel: HTMLElement
  /** The picture of the creature. It opens the screen with all creatures and the settings. */
  private readonly me = element('button', 'me glass')
  /** Said under the button for a moment: the music or the sound changed with a key. */
  private readonly said = element('span', 'said glass')
  /** The time that is left of a secret help. */
  private readonly help = element('small', 'luck')
  private readonly full = element('small', 'luck')
  private readonly steps: HTMLElement[]
  private readonly stageName = element('b')
  private shownPlayer = ''
  private shownLevel = -1

  /** Two quiet buttons at the bottom right. */
  private readonly author = element('div', 'author')

  constructor(parent: HTMLElement, { onCreatures, onFeedback, onSupport }: Actions) {
    const drop = element('div', 'drop', this.level)
    drop.setAttribute('aria-hidden', 'true')
    const energy = element(
      'div',
      'energy',
      drop,
      element('div', '', element('span', '', texts.energy), this.amount, this.income, this.help, this.full),
    )

    const steps = element('ol')
    steps.setAttribute('aria-label', texts.stagesLabel)
    this.steps = texts.stages.map((name) => {
      const step = element('li')
      step.setAttribute('aria-label', name)
      return step
    })
    steps.append(...this.steps)
    const ladder = element('div', 'ladder', steps, this.stageName)

    this.me.type = 'button'
    this.me.dataset.button = 'creatures'
    this.me.addEventListener('click', (event) => {
      // A mouse click does not leave the focus here, so the space bar still means "pause".
      if (event.detail > 0) this.me.blur()
      onCreatures()
    })
    this.said.setAttribute('role', 'status')
    const button = element('div', 'my', this.me, this.said)

    const goal = element(
      'div',
      'goal glass',
      this.goalName,
      this.goalNote,
      this.slots,
      this.gains.root,
      this.ways,
    )
    this.panel = element('div', 'hud', energy, ladder, element('div', 'right', goal, button))
    if (onFeedback) {
      this.author.append(createAuthorButton('feedback', icons.letter, texts.feedback.name, onFeedback))
    }
    this.author.append(createAuthorButton('support', icons.heart, texts.support.name, onSupport))
    parent.append(this.panel, this.hint, this.author)
    this.showPause(false)
    this.showNews(false)
  }

  showPause(paused: boolean): void {
    this.hint.textContent = paused ? texts.paused : texts.steeringHint
    this.hint.classList.toggle('stays', paused)
  }

  /** A new player first sees only the water. */
  hide(isHidden: boolean): void {
    for (const part of [this.panel, this.hint, this.author]) part.classList.toggle('away', isHidden)
  }

  /** A gold dot says that there is something new in the journal. */
  showNews(isNew: boolean): void {
    const { name, hasNews } = texts.creatures
    this.me.setAttribute('aria-label', isNew ? hasNews : name)
    this.me.title = name
    this.me.classList.toggle('has-news', isNew)
  }

  showMe(picture: Element): void {
    this.me.replaceChildren(element('i', '', picture))
  }

  say(words: string): void {
    this.said.textContent = words
    this.said.classList.remove('seen')
    // The browser has to see the change, so the animation begins again.
    void this.said.offsetWidth
    this.said.classList.add('seen')
  }

  /**
   * `spaceLevel`: what has formed in the space, so the player knows which ways are open.
   * `taken`: the part of the light that a guest takes.
   */
  update(player: Player, time: number, spaceLevel: number, taken = 0): void {
    const store = storeFor(player)
    setText(this.amount, `${Math.floor(player.energy)} / ${store}`)
    const level = Math.min(100, Math.round((player.energy / store) * 200) / 2)
    if (level !== this.shownLevel) {
      this.shownLevel = level
      this.level.style.transform = `translateY(${100 - level}%)`
    }
    this.hint.classList.toggle('gone', time > HINT_TIME)
    this.gains.update(player)
    const left = Math.ceil(player.helpLeft)
    setText(this.help, left > 0 ? texts.door.helpLeft(HELP.times, left) : '')
    const full = Math.ceil(player.fullLeft)
    setText(this.full, full > 0 ? texts.door.fullLeft(full) : '')

    const life = lifeOf(player).toFixed(1)
    const now = `${life} ${player.molecule.formula} ${player.chain.join()} ${player.organelles.length} ${player.defence} ${spaceLevel} ${player.cell?.copy ?? -1} ${player.cell?.others.length ?? 0} ${player.organism?.name ?? ''} ${player.organism ? changesOf(player.organism.evolution) : ''} ${taken}`
    if (now === this.shownPlayer) return
    this.shownPlayer = now
    const income = texts.income(incomeFor(player) * (1 - taken))
    if (taken > 0) setText(this.income, `${income} · ${texts.guest.shared}`)
    else if (player.organism) setText(this.income, `${income} · ${texts.life(life)}`)
    else setText(this.income, player.defence > 0 ? `${income} · ${texts.defence(player.defence)}` : income)
    this.showStage(STAGES.indexOf(playerStage(player)))
    this.slots.hidden = false
    if (player.organism) this.showOrganism(player, player.organism)
    else if (player.cell) this.showCopy(player, player.cell, spaceLevel)
    else if (isAminoAcid(player)) this.showCell(player, spaceLevel)
    else this.showGoal(player)
  }

  private showStage(now: number): void {
    setText(this.stageName, texts.stages[now] ?? '')
    this.steps.forEach((step, i) => {
      step.className = i < now ? 'done' : i === now ? 'now' : ''
      if (i === now) step.setAttribute('aria-current', 'step')
      else step.removeAttribute('aria-current')
    })
  }

  /** The scale of the cell: three capsules, each one is an organelle of ten amino acids. */
  private showCell({ chain, organelles }: Player, spaceLevel: number): void {
    const { length } = chain
    const [first = 'glycine'] = chain
    const last = organelles.at(-1)
    const name =
      length === CHAIN.length ? texts.protein : length > 1 ? texts.peptide(length) : texts.aminoAcids[first]
    setText(this.goalName, last && length === 0 ? texts.organelles[last.kind].name : name)
    const need = ORGANELLE.most * CHAIN.length
    const isReady = organelles.length === ORGANELLE.most
    const have = Math.min(need, organelles.length * CHAIN.length + length)
    setText(this.goalNote, isReady ? texts.cellReady : texts.cellNote(have, need))
    this.slots.setAttribute('role', 'img')
    this.slots.setAttribute('aria-label', texts.cellSlots(have, need, organelles.length))
    this.slots.replaceChildren(
      ...Array.from({ length: ORGANELLE.most }, (_, i) => {
        const organelle = organelles[i]
        if (!organelle) return i === organelles.length ? chainCapsule(chain) : element('span', 'capsule')
        const capsule = element('span', 'capsule full')
        capsule.style.setProperty('--colour', theme.organelle.kinds[organelle.kind])
        return capsule
      }),
    )
    this.ways.hidden = isReady
    const loved = [...new Set(organelles.map(({ kind }) => lovedAtom(kind)))]
    const eats = loved.includes(null)
      ? texts.eatsAll
      : texts.eats(loved.flatMap((kind) => (kind ? [texts.atoms[kind]] : [])))
    // An organelle joins only another organelle.
    const isOpen = [true, spaceLevel >= 3, spaceLevel >= 4 && organelles.length > 0]
    const { acid, protein, organelle } = texts.ways
    if (loved.length === 0) this.showWays([acid, protein, organelle], isOpen)
    else this.showWays([eats, acid, protein, organelle], [true, ...isOpen])
  }

  /** The scale of the copy: how much of the second cell is ready. */
  private showCopy(player: Player, cell: Cell, spaceLevel: number): void {
    const { copy, others } = cell
    const needs = copyNeeds(cell)
    const isReady = copy >= needs
    const [have, need] = [asAcids(copy), needs / CELL.atomsPerAcid]
    setText(
      this.goalName,
      `${texts.cellCount(1 + others.length)} · ${texts.strength(strengthOf(allOrganelles(player)))}`,
    )
    setText(
      this.goalNote,
      needs === 0 ? texts.allCellsNote : isReady ? texts.copyDone : texts.copyNote(have, need),
    )
    this.slots.setAttribute('role', 'img')
    this.slots.setAttribute('aria-label', texts.copyNote(have, need))
    const third = needs / ORGANELLE.most
    this.slots.replaceChildren(
      ...Array.from({ length: ORGANELLE.most }, (_, i) => {
        const capsule = element('span', 'capsule part')
        capsule.style.setProperty('--colour', coloursOf(player.organelles)[0])
        capsule.style.setProperty(
          '--part',
          `${Math.min(1, needs === 0 ? 1 : Math.max(0, copy / third - i)) * 100}%`,
        )
        return capsule
      }),
    )
    this.ways.hidden = isReady
    const { atom, acid, protein, organelle } = texts.ways
    this.showWays([atom, acid, protein, organelle], [true, true, spaceLevel >= 3, spaceLevel >= 4])
  }

  /** The finished organism: its name and what it loves. Its mutations are shown by `gains`. */
  private showOrganism(player: Player, { name }: Organism): void {
    setText(this.goalName, name)
    setText(this.goalNote, lovesOf(player))
    this.slots.replaceChildren()
    this.slots.hidden = true
    this.ways.hidden = true
  }

  private showWays(ways: readonly string[], isOpen: readonly boolean[]): void {
    this.ways.replaceChildren(...ways.map((words, i) => element('span', isOpen[i] ? 'open' : '', words)))
  }

  private showGoal({ molecule }: Player): void {
    this.ways.hidden = true
    const goal = nearestGoal(molecule.atoms)
    const [first = 'O'] = molecule.atoms
    const alone = molecule.atoms.length === 1
    const name = alone ? texts.atoms[first].toLowerCase() : molecule.name
    setText(this.goalName, molecule.formula)
    setText(this.goalNote, texts.nearest(name, texts.aminoAcids[goal.name]))
    this.slots.setAttribute('role', 'img')
    this.slots.setAttribute(
      'aria-label',
      goal.parts.map(({ kind, have, need }) => texts.collected(texts.atoms[kind], have, need)).join(', '),
    )
    this.slots.replaceChildren(
      ...goal.parts.map(({ kind, have, need }) => {
        const group = element('span')
        group.style.setProperty('--colour', theme.atoms[kind])
        for (let i = 0; i < need; i++) group.append(element('i', i < have ? 'full' : ''))
        return group
      }),
    )
  }
}

function createAuthorButton(
  name: string,
  icon: string,
  word: string,
  onPress: () => void,
): HTMLButtonElement {
  const drawing = svgElement(
    'svg',
    { viewBox: '0 0 24 24', 'aria-hidden': 'true' },
    svgElement('path', { d: icon }),
  )
  const button = element('button', 'glass', drawing, word)
  button.type = 'button'
  button.dataset.button = name
  button.addEventListener('click', (event) => {
    // A mouse click does not leave the focus here, so the space bar still means "pause".
    if (event.detail > 0) button.blur()
    onPress()
  })
  return button
}

/** Material is counted in atoms; the player sees amino acids. */
export const asAcids = (atoms: number): string => `${Number((atoms / CELL.atomsPerAcid).toFixed(1))}`

/** The organelle that grows now: a place for each of its ten amino acids. */
function chainCapsule(chain: readonly AcidName[]): HTMLElement {
  const capsule = element('span', 'capsule now')
  for (let i = 0; i < CHAIN.length; i++) {
    const acid = chain[i]
    const slot = element('i', acid ? 'full' : '')
    slot.style.setProperty('--colour', theme.acids[acid ?? 'glycine'])
    capsule.append(slot)
  }
  return capsule
}
