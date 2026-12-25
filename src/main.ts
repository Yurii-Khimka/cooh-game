import '@fontsource/unbounded/latin-600.css'
// Lets PixiJS work on pages that forbid eval.
import 'pixi.js/unsafe-eval'
import { Game } from './app/game'
import { texts } from './texts/en'
import { theme } from './view/theme'

/** How long the hint about steering stays, in milliseconds. The same as in the prototype. */
const HINT_TIME = 40_000

async function main(parent: HTMLElement): Promise<void> {
  // The letters are drawn into the atoms once, so the font must be ready. Without it, the system font is fine.
  await document.fonts.load(`${theme.font.weight} 20px ${theme.font.name}`).catch(() => [])

  const seed = crypto.getRandomValues(new Uint32Array(1))[0] ?? 1
  const game = await Game.start(parent, seed)
  showHint(parent)
  parent.dataset.ready = 'true'

  if (import.meta.env.DEV || new URLSearchParams(location.search).has('meter')) {
    const { FrameMeter } = await import('./dev/frameMeter')
    const meter = new FrameMeter(document.body)
    game.onFrame((elapsedMs) => {
      meter.add(elapsedMs)
      // The browser test reads it.
      parent.dataset.player = `${game.playerPlace.x.toFixed(1)} ${game.playerPlace.y.toFixed(1)}`
    })
  }
}

function showHint(parent: HTMLElement): void {
  const hint = document.createElement('p')
  hint.className = 'hint'
  hint.textContent = texts.steeringHint
  hint.addEventListener('transitionend', () => hint.remove())
  parent.append(hint)
  setTimeout(() => hint.classList.add('gone'), HINT_TIME)
}

const parent = document.getElementById('game')
if (!parent) throw new Error('No #game element on the page')

main(parent).catch((error: unknown) => {
  console.error(error)
  const message = document.createElement('p')
  message.className = 'message'
  message.textContent = texts.cannotStart
  parent.replaceChildren(message)
})
