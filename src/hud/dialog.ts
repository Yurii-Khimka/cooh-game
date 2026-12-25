import { element } from './dom'

/** A glass card over the water. A click next to it closes it. */
export function createDialog(parent: HTMLElement, name: string, label: string): HTMLDialogElement {
  const dialog = element('dialog', `sheet ${name} glass`)
  dialog.setAttribute('aria-label', label)
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close()
  })
  parent.append(dialog)
  return dialog
}

export function createButton(look: 'gold' | 'quiet', label: string, onPress: () => void): HTMLButtonElement {
  const node = element('button', `wide ${look}`, label)
  node.type = 'button'
  node.addEventListener('click', onPress)
  return node
}
