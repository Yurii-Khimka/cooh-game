import { element } from './dom'

const SVG = 'http://www.w3.org/2000/svg'

/** A round glass button with an icon. The label is for screen readers and for the hint of the browser. */
export class RoundButton {
  readonly node = element('button', 'round glass')
  private readonly path = document.createElementNS(SVG, 'path')

  constructor(name: string, onPress: () => void) {
    this.node.type = 'button'
    this.node.dataset.button = name
    const svg = document.createElementNS(SVG, 'svg')
    svg.setAttribute('viewBox', '0 0 24 24')
    svg.setAttribute('aria-hidden', 'true')
    svg.append(this.path)
    this.node.append(svg)
    this.node.addEventListener('click', (event) => {
      // A mouse click does not leave the focus here, so the space bar still means "pause".
      // It goes first: a card that opens now would bring the focus back when it closes.
      if (event.detail > 0) this.node.blur()
      onPress()
    })
  }

  show(icon: string, label: string): void {
    this.path.setAttribute('d', icon)
    this.node.setAttribute('aria-label', label)
    this.node.title = label
  }
}
