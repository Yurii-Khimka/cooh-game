import { element } from './dom'
import { svgElement } from './svg'

/** A round glass button with an icon. The label is for screen readers and for the hint of the browser. */
export class RoundButton {
  readonly node = element('button', 'round glass')
  private readonly path = svgElement('path', {})

  constructor(name: string, onPress: () => void) {
    this.node.type = 'button'
    this.node.dataset.button = name
    this.node.append(svgElement('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, this.path))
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
