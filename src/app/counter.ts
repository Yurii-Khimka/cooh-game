/** The page of the owner with the numbers: https://cooh-space.goatcounter.com. No cookies, no names. */
const COUNTER = 'https://cooh-space.goatcounter.com/count'
const HOME = 'cooh.space'

/**
 * Counts visits: how many people come, from where, and whether they stay.
 * `new`: the first visit in this browser. `back`: again on another day. `joined`: the first atom has joined.
 */
export function count(what: 'new' | 'again' | 'back' | 'joined'): void {
  // Neither tests nor a copy of the game are visits.
  if (location.hostname !== HOME || navigator.webdriver) return
  // Some places hide where the player comes from, so a link can say it: cooh.space/?from=reddit
  const from = new URLSearchParams(location.search).get('from') ?? document.referrer
  const isVisit = what !== 'joined'
  const about = new URLSearchParams({
    p: isVisit ? `/${what}` : what,
    r: from,
    ...(!isVisit && { e: 'true' }),
  })
  fetch(`${COUNTER}?${about.toString()}`, { mode: 'no-cors', keepalive: true }).catch(() => {
    // Without the counter the game is the same.
  })
}

/** What kind of visit it is, by the time of the last save. */
export function visitOf(savedAt: number | undefined, now: number): 'new' | 'again' | 'back' {
  if (savedAt === undefined) return 'new'
  return new Date(savedAt).toDateString() === new Date(now).toDateString() ? 'again' : 'back'
}
