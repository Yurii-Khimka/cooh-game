import { texts } from '../texts/en'
import { element } from './dom'

type Step = 'alone' | 'way' | 'swim'

/** How long a step stays when the player does nothing, in seconds. The last one waits for the first join. */
const STAY: Readonly<Record<Step, number>> = { alone: 6, way: 8, swim: Number.POSITIVE_INFINITY }
/** A click right after a new step does not skip it. */
const LEAST = 0.8

const SVG = 'http://www.w3.org/2000/svg'
/** The six stages as small drawings on a 48 × 48 field: circles as x, y, radius, and lines. */
const FORMS: readonly { circles: readonly (readonly [number, number, number])[]; lines?: string }[] = [
  { circles: [[24, 24, 7]] },
  {
    circles: [
      [24, 20, 7],
      [13, 30, 5],
      [35, 30, 5],
    ],
    lines: 'M24 20 13 30M24 20 35 30',
  },
  {
    circles: [
      [9, 28, 4],
      [18, 20, 5],
      [29, 26, 5],
      [39, 18, 4],
      [31, 37, 4],
    ],
    lines: 'M9 28 18 20 29 26 39 18M29 26 31 37',
  },
  { circles: [[24, 24, 16]], lines: 'M13 20c5-6 5 8 11 2s6 8 12 1M14 29c5-5 5 6 10 1s6 5 10 0' },
  {
    circles: [
      [24, 24, 20],
      [28, 21, 7],
      [14, 26, 3],
      [21, 35, 3],
      [34, 34, 2],
    ],
  },
  {
    circles: [
      [24, 24, 8],
      [24, 7, 4],
      [39, 16, 4],
      [39, 33, 4],
      [24, 41, 4],
      [9, 33, 4],
      [9, 16, 4],
    ],
    lines: 'M24 16V11M31 20l5-2M31 28l5 3M24 32v5M17 28l-5 3M17 20l-5-2',
  },
]

/** The first minute of a new player: one atom in the dark, the long way ahead, and the first join. */
export class Intro {
  private readonly node = element('div', 'intro')
  private step: Step | null = 'alone'
  private seconds = 0

  /** `onLight`: the dark goes away. */
  constructor(
    parent: HTMLElement,
    private readonly onLight: () => void,
  ) {
    this.node.setAttribute('role', 'status')
    parent.append(this.node)
    this.show('alone')
    window.addEventListener('pointerdown', this.skip)
    window.addEventListener('keydown', this.skip)
  }

  get isOver(): boolean {
    return this.step === null
  }

  /** True until the player may swim. */
  get isDark(): boolean {
    return this.step === 'alone' || this.step === 'way'
  }

  update(seconds: number): void {
    if (!this.step) return
    this.seconds += seconds
    if (this.seconds > STAY[this.step]) this.next()
  }

  finish(): void {
    if (this.isDark) this.onLight()
    this.step = null
    window.removeEventListener('pointerdown', this.skip)
    window.removeEventListener('keydown', this.skip)
    this.node.classList.add('gone')
    setTimeout(() => this.node.remove(), 1000)
  }

  private readonly skip = (): void => {
    if (this.seconds > LEAST) this.next()
  }

  private next(): void {
    if (this.step === 'alone') this.show('way')
    else if (this.step === 'way') {
      this.show('swim')
      this.onLight()
    }
  }

  private show(step: Step): void {
    this.step = step
    this.seconds = 0
    const [title, note] = texts.intro[step]
    const words = element('div', 'intro-words', element('h2', '', title), element('p', '', note))
    this.node.replaceChildren(words)
    if (step === 'way') this.node.append(createWay())
  }
}

/** Six forms from the atom to the organism. Only the first one glows. */
function createWay(): HTMLElement {
  const way = element('ol', 'way')
  texts.stages.forEach((name, i) => {
    const svg = document.createElementNS(SVG, 'svg')
    svg.setAttribute('viewBox', '0 0 48 48')
    svg.setAttribute('aria-hidden', 'true')
    const { circles, lines } = FORMS[i] ?? { circles: [] }
    if (lines) svg.append(createPart('path', { d: lines }))
    for (const [cx, cy, r] of circles) svg.append(createPart('circle', { cx, cy, r }))
    const item = element('li', i === 0 ? 'now' : '', svg, element('span', '', name))
    item.style.setProperty('--delay', `${0.5 + i * 0.35}s`)
    way.append(item)
  })
  return way
}

function createPart(tag: 'path' | 'circle', attributes: Record<string, string | number>): SVGElement {
  const node = document.createElementNS(SVG, tag)
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, `${value}`)
  return node
}
