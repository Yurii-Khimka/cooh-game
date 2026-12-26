import { moleculeOf } from '../rules/molecules'
import { mainKinds } from '../rules/organism'
import type { Save } from '../rules/save'
import { chainOf, isAlive, isStill, leftAfter, sleptFor, type Sleeper } from '../rules/sleep'
import { texts } from '../texts/en'
import { drawPortrait } from '../view/portrait'
import { createButton, createDialog } from './dialog'
import { element } from './dom'
import { drawMolecule } from './moleculeDrawing'

interface Actions {
  onSleep: () => void
  onWake: (sleeper: Sleeper) => void
}

/** All creatures of the player: the one in the water and the sleeping ones. While it is open, the world waits. */
export class CreaturesCard {
  private readonly dialog: HTMLDialogElement
  private readonly now = element('div', 'awake')
  private readonly sleepers = element('ul', 'sleepers')
  private readonly note = element('p')
  private readonly scroll = element('div', 'scroll')
  private readonly back: HTMLButtonElement

  constructor(
    parent: HTMLElement,
    private readonly actions: Actions,
  ) {
    const { name, title } = texts.creatures
    this.dialog = createDialog(parent, 'creatures', name)
    this.back = createButton('gold', texts.help.back, () => this.dialog.close())
    this.scroll.tabIndex = 0
    this.scroll.append(this.now, this.note, this.sleepers)
    this.dialog.append(element('h2', '', title), this.scroll, element('div', 'choice', this.back))
  }

  get isOpen(): boolean {
    return this.dialog.open
  }

  /** `canSleep`: false for an atom that has not joined anything yet, there is nothing to keep. */
  open(awake: Save, canSleep: boolean, sleepers: readonly Sleeper[], now: number): void {
    const { inWater, energy, sleep, asleep, nobody } = texts.creatures
    this.now.replaceChildren(
      pictureOf(awake, false, 132),
      element(
        'div',
        '',
        element('b', '', nameOf(awake)),
        element('span', '', `${inWater} · ${energy(Math.floor(awake.energy))}`),
        ...(canSleep
          ? [
              createButton('quiet', sleep, () => {
                this.dialog.close()
                this.actions.onSleep()
              }),
            ]
          : []),
      ),
    )
    this.note.textContent = sleepers.length > 0 ? asleep : nobody
    // The newest sleeper first.
    this.sleepers.replaceChildren(...[...sleepers].reverse().map((one) => this.createTile(one, now)))
    this.dialog.showModal()
    this.back.focus()
    this.scroll.scrollTop = 0
  }

  private createTile(sleeper: Sleeper, now: number): HTMLElement {
    const { save } = sleeper
    const { energy, wake, wakeWho, since, still } = texts.creatures
    const name = nameOf(save)
    const button = createButton('quiet', wake, () => {
      this.dialog.close()
      this.actions.onWake(sleeper)
    })
    button.setAttribute('aria-label', wakeWho(name))
    const hours = sleptFor(save, now) / 3_600_000
    return element(
      'li',
      '',
      pictureOf(save, true, 116),
      element('b', '', name),
      element('span', '', isAlive(save) && isStill(save, now) ? still : since(hours)),
      element('span', '', energy(Math.floor(save.energy * leftAfter(save, now)))),
      button,
    )
  }
}

/** A molecule is seen with all its atoms, everything bigger is painted like in the water. */
function pictureOf(save: Save, isAsleep: boolean, size: number): Element {
  const isMolecule = save.organelles.length === 0 && chainOf(save).length < 2
  const picture = isMolecule ? drawMolecule(moleculeOf(save.formula)) : drawPortrait(save, isAsleep, size)
  picture.classList.add('portrait')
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
  return length > 1 ? texts.peptide(length) : moleculeOf(save.formula).name
}
