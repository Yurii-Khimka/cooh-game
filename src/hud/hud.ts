import { incomeOf, storeOf } from '../rules/energy'
import { nearestGoal } from '../rules/goals'
import type { Player } from '../rules/world'
import { texts } from '../texts/en'
import { theme } from '../view/theme'
import { element, setText } from './dom'
import { icons } from './icons'
import { RoundButton } from './roundButton'

/** How long the hint about steering stays, in seconds of play. The same as in the prototype. */
const HINT_TIME = 40

/** Everything around the water: energy, stages, the goal and the buttons. */
export class Hud {
  private readonly level = element('div', 'drop-level', element('i'), element('i'))
  private readonly amount = element('b')
  private readonly income = element('em')
  private readonly goalName = element('b')
  private readonly goalNote = element('span')
  private readonly slots = element('div', 'slots')
  private readonly hint = element('p', 'hint glass')
  private readonly pause: RoundButton
  private shownAtoms = ''
  private shownLevel = -1

  constructor(parent: HTMLElement, onPause: () => void) {
    const drop = element('div', 'drop', this.level)
    drop.setAttribute('aria-hidden', 'true')
    const energy = element(
      'div',
      'energy',
      drop,
      element('div', '', element('span', '', texts.energy), this.amount, this.income),
    )

    const steps = element('ol')
    steps.setAttribute('aria-label', texts.stagesLabel)
    // Only the first stages exist so far, so the ladder always stands on the atom.
    texts.stages.forEach((name, i) => {
      const step = element('li', i === 0 ? 'now' : '')
      step.setAttribute('aria-label', name)
      if (i === 0) step.setAttribute('aria-current', 'step')
      steps.append(step)
    })
    const ladder = element('div', 'ladder', steps, element('b', '', texts.stages[0]))

    this.pause = new RoundButton('pause', onPause)
    const buttons = element('div', 'buttons', this.pause.node)
    const fullScreen = createFullScreenButton()
    if (fullScreen) buttons.append(fullScreen.node)

    const goal = element('div', 'goal glass', this.goalName, this.goalNote, this.slots)
    parent.append(element('div', 'hud', energy, ladder, element('div', 'right', goal, buttons)), this.hint)
    this.showPause(false)
  }

  showPause(paused: boolean): void {
    this.pause.show(paused ? icons.play : icons.pause, paused ? texts.resume : texts.pause)
    this.hint.textContent = paused ? texts.paused : texts.steeringHint
    this.hint.classList.toggle('stays', paused)
  }

  update(player: Player, time: number): void {
    const store = storeOf(player.atoms)
    setText(this.amount, `${Math.floor(player.energy)} / ${store}`)
    const level = Math.round((player.energy / store) * 200) / 2
    if (level !== this.shownLevel) {
      this.shownLevel = level
      this.level.style.transform = `translateY(${100 - level}%)`
    }
    if (time > HINT_TIME) this.hint.classList.add('gone')

    const atoms = player.atoms.join('')
    if (atoms === this.shownAtoms) return
    this.shownAtoms = atoms
    setText(this.income, texts.income(incomeOf(player.atoms)))
    this.showGoal(player)
  }

  private showGoal(player: Player): void {
    const [first = 'O'] = player.atoms
    const goal = nearestGoal(player.atoms)
    setText(this.goalName, texts.atoms[first])
    setText(this.goalNote, texts.nearest(texts.aminoAcids[goal.name]))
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

/** Hides the browser. Some browsers and pages do not allow it; then there is no button. */
function createFullScreenButton(): RoundButton | null {
  if (!document.fullscreenEnabled) return null
  const button = new RoundButton('full-screen', () => {
    const change = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen()
    change.catch((error: unknown) => console.warn('Full screen is not possible', error))
  })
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
