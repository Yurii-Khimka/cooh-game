import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

/** Signing in needs the internet anyway, so only a player with an account loads it. */
export const isForAccount = (name) => /(^|\/)firebase-[^/]+\.js$/.test(name)

/** Adds sw.js to the build: it keeps all files of the game for the time without the internet. */
export function offline() {
  return {
    name: 'cooh-offline',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const files = Object.keys(bundle)
        .filter((name) => name !== 'index.html' && !isForAccount(name))
        .sort()
      const worker = readFileSync(new URL('./offlineWorker.js', import.meta.url), 'utf8')
      const page = String(bundle['index.html']?.source ?? '')
      const version = createHash('sha256').update(worker).update(page).update(files.join()).digest('hex')
      const source = worker
        .replace('__VERSION__', version.slice(0, 10))
        .replace('__FILES__', JSON.stringify(files))
      this.emitFile({ type: 'asset', fileName: 'sw.js', source })
    },
  }
}
