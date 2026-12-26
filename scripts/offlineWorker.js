// Keeps the game in the browser, so it opens without the internet. scripts/offline.mjs fills in the names.
// Source: discovering/08_TECH.md → Without the internet.
const CACHE = 'cooh-__VERSION__'
const PAGE = './'
const FILES = __FILES__
/** Seconds. A slow network must not hold the player longer. */
const PATIENCE = 4

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll([PAGE, ...FILES].map((file) => new Request(file, { cache: 'reload' })))),
  )
})

// A new version waits until the old game is closed, so an open game never loses its files.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => names.filter((name) => /^cooh-/.test(name) && name !== CACHE))
      .then((old) => Promise.all(old.map((name) => caches.delete(name)))),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return
  event.respondWith(request.mode === 'navigate' ? newestPage(request) : file(request))
})

/** The page comes from the network, so everybody gets the newest game. Without it, the kept one opens. */
async function newestPage(request) {
  const cache = await caches.open(CACHE)
  const kept = await cache.match(PAGE, { ignoreVary: true })
  if (!kept) return fetch(request)
  try {
    // The browser may keep the page for some minutes; ask the server every time.
    const answer = await fetch(request.url, {
      cache: 'no-cache',
      signal: AbortSignal.timeout(PATIENCE * 1000),
    })
    return answer.ok ? answer : kept
  } catch {
    return kept
  }
}

/** The name of a file changes with its content, so a kept file is never old. */
async function file(request) {
  const cache = await caches.open(CACHE)
  return (await cache.match(request, { ignoreVary: true })) ?? fetch(request)
}
