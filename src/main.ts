// Lets PixiJS work on pages that forbid eval.
import 'pixi.js/unsafe-eval'
import { Game } from './app/game'
import { texts } from './texts/en'

async function main(parent: HTMLElement): Promise<void> {
  const game = new Game()
  await game.start(parent)
  parent.dataset.ready = 'true'

  if (import.meta.env.DEV || new URLSearchParams(location.search).has('meter')) {
    const { FrameMeter } = await import('./dev/frameMeter')
    const meter = new FrameMeter(document.body)
    game.onFrame((elapsedMs) => meter.add(elapsedMs))
  }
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
