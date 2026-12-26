import { element } from './dom'

export function createButton(look: 'gold' | 'quiet', label: string, onPress: () => void): HTMLButtonElement {
  const node = element('button', `wide ${look}`, label)
  node.type = 'button'
  node.addEventListener('click', onPress)
  return node
}
