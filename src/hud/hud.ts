import type { AcidName } from '../rules/acids'
import { CELL, CHAIN, ORGANELLE } from '../rules/balance'
import { copyNeeds, allOrganelles, strengthOf, type Cell } from '../rules/cell'
import { nearestGoal } from '../rules/goals'
import { lovesOf } from './loves'
import { chanceInHour, changesOf, WAYS } from '../rules/evolution'
import type { Organism } from '../rules/organism'
import type { Stage } from '../rules/molecules'
import { incomeFor, isAminoAcid, playerStage, storeFor, type Player } from '../rules/player'
import { texts } from '../texts/en'
import { coloursOf } from '../view/creatureColours'
import { theme } from '../view/theme'
import { createButton } from './dialog'
import { element, setText } from './dom'

/** How long the hint about steering stays, in seconds of play. The same as in the prototype. */
const HINT_TIME = 40

/** The stages that exist so far, in the order of the ladder. */
const STAGES: readonly Stage[] = ['atom', 'molecule', 'aminoAcid', 'organelle', 'cell', 'organism']

interface Actions {
  onCreatures: () => void
  onJournal: () => void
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
  /** What the mutations gave, and the chance of the next one. */
  private readonly gains = element('small', 'gains')
  private readonly chance = element('small')
  private readonly openCard: HTMLButtonElement
  private readonly hint = element('p', 'hint glass')
  private readonly panel: HTMLElement
  /** The picture of the creature. It opens the screen with all creatures and the settings. */
  private readonly me = element('button', 'me glass')
  /** Said under the button for a moment: the music or the sound changed with a key. */
  private readonly said = element('span', 'said glass')
  private readonly steps: HTMLElement[]
  private readonly stageName = element('b')
  private shownPlayer = ''
  private shownLevel = -1

  constructor(parent: HTMLElement, { onCreatures, onJournal }: Actions) {
    const drop = element('div', 'drop', this.level)
    drop.setAttribute('aria-hidden', 'true')
    const energy = element(
      'div',
      'energy',
      drop,
      element(
        'div',
        '',
        element('span', '', texts.energy),
        this.amount,
        this.income,
        this.gains,
        this.chance,
      ),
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

    this.openCard = createButton('gold', texts.openJournal, onJournal)
    this.openCard.hidden = true
    const goal = element(
      'div',
      'goal glass',
      this.goalName,
      this.goalNote,
      this.slots,
      this.ways,
      this.openCard,
    )
    this.panel = element('div', 'hud', energy, ladder, element('div', 'right', goal, button))
    parent.append(this.panel, this.hint)
    this.showPause(false)
    this.showNews(false)
  }

  showPause(paused: boolean): void {
    this.hint.textContent = paused ? texts.paused : texts.steeringHint
    this.hint.classList.toggle('stays', paused)
  }

  /** A new player first sees only the water. */
  hide(isHidden: boolean): void {
    for (const part of [this.panel, this.hint]) part.classList.toggle('away', isHidden)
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
    this.showMutations(player)

    const now = `${player.molecule.formula} ${player.chain.join()} ${player.organelles.length} ${player.defence} ${spaceLevel} ${player.cell?.copy ?? -1} ${player.cell?.others.length ?? 0} ${player.organism?.name ?? ''} ${player.organism ? changesOf(player.organism.evolution) : ''} ${taken}`
    if (now === this.shownPlayer) return
    this.shownPlayer = now
    const income = texts.income(incomeFor(player) * (1 - taken))
    if (taken > 0) setText(this.income, `${income} · ${texts.guest.shared}`)
    else setText(this.income, player.defence > 0 ? `${income} · ${texts.defence(player.defence)}` : income)
    this.showStage(STAGES.indexOf(playerStage(player)))
    this.openCard.hidden = !player.organism
    if (player.organism) this.showOrganism(player, player.organism)
    else if (player.cell) this.showCopy(player, player.cell, spaceLevel)
    else if (isAminoAcid(player)) this.showCell(player, spaceLevel)
    else this.showGoal(player)
  }

  /** Two quiet lines under the energy, only for an organism. */
  private showMutations(player: Player): void {
    const { gains, chance } = texts.evolution
    const all = WAYS.map((way) => ({ way, gain: player.organism?.evolution.ways[way].gain ?? 0 }))
    const words = all.filter(({ gain }) => gain > 0).map(({ way, gain }) => gains[way](gain))
    setText(this.gains, words.join(' · '))
    const part = chanceInHour(player)
    setText(this.chance, part > 0 ? chance(Math.max(1, Math.round(part * 100))) : '')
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
    // An organelle joins only another organelle.
    const isOpen = [true, spaceLevel >= 3, spaceLevel >= 4 && organelles.length > 0]
    const { acid, protein, organelle } = texts.ways
    this.showWays([acid, protein, organelle], isOpen)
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

  /** The finished organism: its name and the colours of its four cells. */
  private showOrganism(player: Player, { name }: Organism): void {
    const all = [player.organelles, ...(player.cell?.others ?? []).map(({ organelles }) => organelles)]
    setText(this.goalName, name)
    setText(this.goalNote, lovesOf(player))
    this.slots.setAttribute('role', 'img')
    this.slots.setAttribute('aria-label', texts.cellCount(all.length))
    this.slots.replaceChildren(
      ...all.map((organelles) => {
        const capsule = element('span', 'capsule full')
        capsule.style.setProperty('--colour', coloursOf(organelles)[0])
        return capsule
      }),
    )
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
