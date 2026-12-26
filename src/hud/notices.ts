import { element } from './dom'

/** How long a bubble and a moment stay, in milliseconds. The end of the CSS animations. */
const BUBBLE_TIME = 5200
/** A bubble that one can press. */
const OFFER_TIME = 12_000
const MOMENT_TIME = 5500

export interface Bubble {
  /** A few letters inside the small ball. */
  sign: string
  colour: string
  title: string
  note: string
  /** Then the bubble is a button and stays longer. Nothing happens to who does not press it. */
  onPress?: () => void
}

/** Calm news: a glass bubble at the bottom left, one at a time, and big quiet words for a new stage. */
export class Notices {
  private readonly bubbles = element('div', 'bubbles')
  private readonly moments = element('div', 'moments')
  private readonly waiting: Bubble[] = []
  private busy = false
  private timer = 0

  constructor(parent: HTMLElement) {
    this.bubbles.setAttribute('role', 'status')
    this.moments.setAttribute('role', 'status')
    parent.append(this.bubbles, this.moments)
  }

  bubble(news: Bubble): void {
    this.waiting.push(news)
    if (!this.busy) this.next()
  }

  moment(title: string, note: string): void {
    const node = element('div', 'moment', element('h2', '', title), element('p', '', note))
    this.moments.replaceChildren(node)
    setTimeout(() => node.remove(), MOMENT_TIME)
  }

  /** Forgets all news, for a new start. */
  clear(): void {
    clearTimeout(this.timer)
    this.waiting.length = 0
    this.busy = false
    this.bubbles.replaceChildren()
    this.moments.replaceChildren()
  }

  private next(): void {
    const news = this.waiting.shift()
    this.busy = news !== undefined
    if (!news) return
    const sign = element('u', '', news.sign)
    sign.setAttribute('aria-hidden', 'true')
    const { onPress } = news
    const node = element(
      onPress ? 'button' : 'div',
      onPress ? 'bubble glass offer' : 'bubble glass',
      sign,
      element('div', '', element('b', '', news.title), element('span', '', news.note)),
    )
    node.style.setProperty('--colour', news.colour)
    this.bubbles.replaceChildren(node)
    const end = (): void => {
      clearTimeout(this.timer)
      node.remove()
      this.next()
    }
    if (onPress) {
      node.addEventListener('click', () => {
        end()
        onPress()
      })
    }
    this.timer = window.setTimeout(end, onPress ? OFFER_TIME : BUBBLE_TIME)
  }
}
