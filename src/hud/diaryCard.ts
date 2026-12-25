import type { Diary } from '../rules/diary'
import { moleculeOf } from '../rules/molecules'
import { texts } from '../texts/en'
import { createButton, createDialog } from './dialog'
import { element, setText } from './dom'
import { drawMolecule } from './moleculeDrawing'

/** Everything the player has discovered, and the latest news. While it is open, the world waits. */
export class DiaryCard {
  private readonly dialog: HTMLDialogElement
  private readonly scroll = element('div', 'scroll')
  private readonly count = element('p')
  private readonly pages = element('ul', 'pages')
  private readonly story = element('ol', 'story')
  private readonly storyTitle = element('h3', '', texts.diary.news)

  constructor(parent: HTMLElement) {
    this.dialog = createDialog(parent, 'diary', texts.diary.name)
    const back = createButton('gold', texts.help.back, () => this.dialog.close())
    // The long part scrolls; the title and the button always stay on the screen.
    this.scroll.tabIndex = 0
    this.scroll.append(this.pages, this.storyTitle, this.story)
    this.dialog.append(
      element('h2', '', texts.diary.title),
      this.count,
      this.scroll,
      element('div', 'choice', back),
    )
  }

  get isOpen(): boolean {
    return this.dialog.open
  }

  open(discovered: ReadonlySet<string>, { news }: Diary): void {
    setText(this.count, discovered.size > 0 ? texts.diary.count(discovered.size) : texts.diary.empty)
    // The newest first.
    this.pages.replaceChildren(...[...discovered].reverse().map(createPage))
    this.storyTitle.hidden = news.length === 0
    this.story.replaceChildren(
      ...news.map(({ title, note }) => element('li', '', element('b', '', title), element('span', '', note))),
    )
    this.dialog.showModal()
    this.dialog.querySelector('button')?.focus()
    this.scroll.scrollTop = 0
  }
}

function createPage(formula: string): HTMLElement {
  const molecule = moleculeOf(formula)
  return element(
    'li',
    '',
    drawMolecule(molecule),
    element('b', '', molecule.name),
    element('span', '', formula),
  )
}
