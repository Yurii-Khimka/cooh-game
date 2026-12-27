import { texts } from '../texts/en'
import { createButton } from './dialog'
import { element } from './dom'
import type { HomeScreen } from './homeScreen'
import { svgElement } from './svg'

/** The wallet of the owner: USDT in the network TRON (TRC-20). A wrong letter means lost money: never type it by hand. */
const ADDRESS = 'TJVjEr4VEjrxXeJKbZW9LHooqV9Cme3iYQ'
/** The same address as a QR code: the number of squares on a side and the dark ones. */
const QR_SIZE = 29
const QR =
  'M0 0h7v1h-7zM12 0h2v1h-2zM16 0h4v1h-4zM22 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h1v1h-1zM11 1h1v1h-1zM14 1h3v1h-3zM18 1h2v1h-2zM22 1h1v1h-1zM28 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM10 2h1v1h-1zM12 2h3v1h-3zM16 2h1v1h-1zM20 2h1v1h-1zM22 2h1v1h-1zM24 2h3v1h-3zM28 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM9 3h1v1h-1zM13 3h3v1h-3zM18 3h1v1h-1zM22 3h1v1h-1zM24 3h3v1h-3zM28 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM8 4h2v1h-2zM14 4h1v1h-1zM17 4h2v1h-2zM22 4h1v1h-1zM24 4h3v1h-3zM28 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM10 5h4v1h-4zM18 5h2v1h-2zM22 5h1v1h-1zM28 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h7v1h-7zM9 7h2v1h-2zM12 7h3v1h-3zM16 7h5v1h-5zM0 8h1v1h-1zM2 8h1v1h-1zM4 8h1v1h-1zM6 8h1v1h-1zM12 8h1v1h-1zM14 8h4v1h-4zM19 8h2v1h-2zM24 8h1v1h-1zM27 8h1v1h-1zM0 9h1v1h-1zM2 9h3v1h-3zM7 9h2v1h-2zM10 9h3v1h-3zM14 9h2v1h-2zM17 9h4v1h-4zM25 9h4v1h-4zM0 10h1v1h-1zM3 10h5v1h-5zM9 10h1v1h-1zM12 10h2v1h-2zM18 10h1v1h-1zM24 10h1v1h-1zM27 10h2v1h-2zM0 11h4v1h-4zM8 11h1v1h-1zM11 11h1v1h-1zM15 11h1v1h-1zM17 11h3v1h-3zM21 11h1v1h-1zM23 11h2v1h-2zM27 11h2v1h-2zM0 12h2v1h-2zM3 12h1v1h-1zM5 12h2v1h-2zM8 12h1v1h-1zM11 12h1v1h-1zM19 12h1v1h-1zM21 12h3v1h-3zM26 12h3v1h-3zM2 13h1v1h-1zM4 13h2v1h-2zM7 13h1v1h-1zM9 13h2v1h-2zM12 13h2v1h-2zM15 13h4v1h-4zM21 13h2v1h-2zM1 14h1v1h-1zM3 14h4v1h-4zM8 14h1v1h-1zM14 14h1v1h-1zM17 14h1v1h-1zM21 14h2v1h-2zM25 14h4v1h-4zM0 15h1v1h-1zM3 15h2v1h-2zM11 15h5v1h-5zM17 15h1v1h-1zM20 15h1v1h-1zM23 15h1v1h-1zM27 15h2v1h-2zM0 16h1v1h-1zM3 16h5v1h-5zM11 16h1v1h-1zM14 16h2v1h-2zM17 16h2v1h-2zM21 16h3v1h-3zM25 16h1v1h-1zM2 17h1v1h-1zM9 17h1v1h-1zM11 17h1v1h-1zM14 17h3v1h-3zM18 17h4v1h-4zM25 17h1v1h-1zM27 17h1v1h-1zM0 18h1v1h-1zM2 18h5v1h-5zM10 18h4v1h-4zM18 18h1v1h-1zM20 18h1v1h-1zM27 18h2v1h-2zM1 19h2v1h-2zM7 19h2v1h-2zM11 19h1v1h-1zM15 19h1v1h-1zM17 19h2v1h-2zM21 19h5v1h-5zM27 19h1v1h-1zM0 20h1v1h-1zM2 20h1v1h-1zM4 20h1v1h-1zM6 20h1v1h-1zM8 20h1v1h-1zM10 20h3v1h-3zM15 20h2v1h-2zM19 20h7v1h-7zM27 20h2v1h-2zM8 21h1v1h-1zM10 21h1v1h-1zM12 21h2v1h-2zM16 21h2v1h-2zM20 21h1v1h-1zM24 21h1v1h-1zM0 22h7v1h-7zM12 22h1v1h-1zM14 22h1v1h-1zM17 22h2v1h-2zM20 22h1v1h-1zM22 22h1v1h-1zM24 22h1v1h-1zM26 22h3v1h-3zM0 23h1v1h-1zM6 23h1v1h-1zM10 23h2v1h-2zM13 23h2v1h-2zM17 23h2v1h-2zM20 23h1v1h-1zM24 23h1v1h-1zM27 23h2v1h-2zM0 24h1v1h-1zM2 24h3v1h-3zM6 24h1v1h-1zM8 24h1v1h-1zM10 24h3v1h-3zM14 24h1v1h-1zM17 24h1v1h-1zM20 24h7v1h-7zM28 24h1v1h-1zM0 25h1v1h-1zM2 25h3v1h-3zM6 25h1v1h-1zM9 25h2v1h-2zM12 25h1v1h-1zM14 25h1v1h-1zM19 25h2v1h-2zM23 25h2v1h-2zM27 25h2v1h-2zM0 26h1v1h-1zM2 26h3v1h-3zM6 26h1v1h-1zM8 26h2v1h-2zM13 26h2v1h-2zM20 26h1v1h-1zM22 26h3v1h-3zM28 26h1v1h-1zM0 27h1v1h-1zM6 27h1v1h-1zM12 27h11v1h-11zM27 27h1v1h-1zM0 28h7v1h-7zM8 28h2v1h-2zM13 28h1v1h-1zM16 28h2v1h-2zM19 28h3v1h-3zM23 28h2v1h-2zM26 28h3v1h-3z'

/** A way to thank the author. It gives nothing in the game and never opens by itself. */
export class SupportCard {
  constructor(private readonly home: HomeScreen) {}

  open(): void {
    const { title, note, network, copy, close } = texts.support
    const margin = 3
    const side = QR_SIZE + 2 * margin
    const code = svgElement(
      'svg',
      { viewBox: `${-margin} ${-margin} ${side} ${side}`, role: 'img', 'aria-label': texts.support.code },
      svgElement('path', { d: QR }),
    )
    const address = element('code', '', ADDRESS)
    const take = createButton('gold', copy, () => void this.copy(take, address))
    this.home.showNotice(
      title,
      element('div', 'support', element('p', '', note), code, address, element('p', '', network)),
      [take, createButton('quiet', close, () => this.home.closeNotice())],
    )
  }

  /** Where the browser does not allow it, the address is marked, ready to be copied by hand. */
  private async copy(button: HTMLButtonElement, address: HTMLElement): Promise<void> {
    try {
      await navigator.clipboard.writeText(ADDRESS)
      button.textContent = texts.support.copied
    } catch {
      getSelection()?.selectAllChildren(address)
      button.textContent = texts.support.marked
    }
  }
}
