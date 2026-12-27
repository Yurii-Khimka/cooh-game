// Lets PixiJS work on pages that forbid eval.
import 'pixi.js/unsafe-eval'
import { Account } from './account/account'
import { count, visitOf } from './app/counter'
import { storage } from './app/storage'
import { Game } from './app/game'
import { texts } from './texts/en'
import { theme } from './view/theme'

/** Milliseconds. */
const ACCOUNT_PATIENCE = 4000

/** After the first visit the game opens without the internet too. Without this it simply needs the internet. */
function keepForOffline(): void {
  if (!import.meta.env.PROD || import.meta.env.VITE_PLAY_TEST || !('serviceWorker' in navigator)) return
  navigator.serviceWorker
    .register('sw.js')
    // The browser looks for a new version late; a short visit must be enough.
    .then(async (kept) => {
      if (navigator.onLine && kept.active) await kept.update()
    })
    .catch((error: unknown) => console.warn('The game is not kept for the time without the internet', error))
}

/** The newest creatures of the account come before the game starts. A slow network must not hold the player long. */
async function openAccount(): Promise<Account | null> {
  // The private test page may not talk to a server.
  if (import.meta.env.VITE_PLAY_TEST) return null
  const account = new Account()
  await Promise.race([account.refresh(), new Promise((done) => setTimeout(done, ACCOUNT_PATIENCE))])
  return account
}

async function main(parent: HTMLElement): Promise<void> {
  // Letters are drawn into textures once, so the fonts must be ready. Without them, the system font is fine.
  const fonts = [theme.font, theme.textFont]
  await Promise.allSettled(fonts.map(({ name, weight }) => document.fonts.load(`${weight} 20px ${name}`)))

  const seed = crypto.getRandomValues(new Uint32Array(1))[0] ?? 1
  count(visitOf(storage.read()?.savedAt, Date.now()))
  const game = await Game.start(parent, seed, await openAccount())
  parent.dataset.ready = 'true'
  keepForOffline()

  // A test build for the owner: T plays ten times faster, G jumps ahead, L calls molecules, O makes an organelle, W is a week away, Y calls a traveller, E changes the organism, N calls another organism,
  // I starts a new game from the first minute, K changes the form of the organism.
  if (import.meta.env.DEV || import.meta.env.VITE_PLAY_TEST) {
    window.addEventListener('keydown', ({ code, repeat, shiftKey, target }) => {
      // With Shift the letters are only for the secret code.
      if (shiftKey || target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return
      if (code === 'KeyT' && !repeat) game.toggleFastPlay()
      if (code === 'KeyG' && !repeat) game.skipAhead()
      if (code === 'KeyL' && !repeat) game.callMolecules()
      if (code === 'KeyO' && !repeat) game.fillChain()
      if (code === 'KeyP' && !repeat) game.callVisitors()
      if (code === 'KeyY' && !repeat) game.callTraveller()
      if (code === 'KeyE' && !repeat) game.evolve()
      if (code === 'KeyN' && !repeat) game.callGuest()
      if (code === 'KeyC' && !repeat) game.makeCell()
      if (code === 'KeyJ' && !repeat) game.joinStranger()
      if (code === 'KeyK' && !repeat) game.nextForm()
      if (code === 'KeyB' && !repeat) game.callStranger()
      if (code === 'KeyW' && !repeat) game.skipWeek()
      if (code === 'KeyV' && !repeat) game.openDoor()
      if (code === 'KeyI' && !repeat) game.replayIntro()
    })
    Object.assign(window, { cooh: game })
  }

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

const parent = document.getElementById('game')
if (!parent) throw new Error('No #game element on the page')

main(parent).catch((error: unknown) => {
  console.error(error)
  const message = document.createElement('p')
  message.className = 'message'
  message.textContent = texts.cannotStart
  parent.replaceChildren(message)
})
