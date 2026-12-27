// The account from one end to the other: two computers, one player, the real rules of the database.
// The server is the emulator of Firebase on this machine. It needs Java. After `npm run build`:
// npx firebase-tools emulators:exec --project cooh-97afb --only auth,firestore "node tests/account/check.mjs"
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)('playwright')

const PROJECT = 'cooh-97afb'
const KEY = /API_KEY = '(.+)'/.exec(readFileSync('src/account/project.ts', 'utf8'))[1]
const AUTH = 'http://127.0.0.1:9099'
const BASE = 'http://127.0.0.1:8085'
const shots = process.argv[2]

const problems = []
const expect = (name, isTrue, found = '') => {
  console.log(isTrue ? 'ok ' : 'BAD', name, isTrue ? '' : JSON.stringify(found))
  if (!isTrue) problems.push(name)
}

async function person(email) {
  const token = JSON.stringify({ sub: email, email, email_verified: true })
  const answer = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=${KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      postBody: `id_token=${encodeURIComponent(token)}&providerId=google.com`,
      requestUri: 'http://localhost',
      returnSecureToken: true,
    }),
  })
  return answer.json()
}

const shelf = (id) => `${BASE}/v1/projects/${PROJECT}/databases/(default)/documents/players/${id}`
const ask = async (id, token, options = {}) =>
  (await fetch(shelf(id), { ...options, headers: token ? { Authorization: `Bearer ${token}` } : {} })).status

/** The guard of the database. */
async function checkRules() {
  const [ann, bob] = await Promise.all([person('ann@example.com'), person('bob@example.com')])
  const write = (id, token, fields) => ask(id, token, { method: 'PATCH', body: JSON.stringify({ fields }) })
  const game = { bytesValue: 'AAAA' }
  const format = { integerValue: '1' }
  const found = {
    own: await write(ann.localId, ann.idToken, { format, game }),
    ownRead: await ask(ann.localId, ann.idToken),
    alien: await write(ann.localId, bob.idToken, { format, game }),
    alienRead: await ask(ann.localId, bob.idToken),
    alienDelete: await ask(ann.localId, bob.idToken, { method: 'DELETE' }),
    nobody: await write('x', null, { format, game }),
    nobodyRead: await ask(ann.localId, null),
    list: (await fetch(shelf('').slice(0, -1), { headers: { Authorization: `Bearer ${ann.idToken}` } }))
      .status,
    more: await write(ann.localId, ann.idToken, { format, game, more: format }),
    less: await write(ann.localId, ann.idToken, { format }),
    words: await write(ann.localId, ann.idToken, { format, game: { stringValue: 'x' } }),
    huge: await write(ann.localId, ann.idToken, { format, game: { bytesValue: 'A'.repeat(1_240_000) } }),
    letterRead: (await fetch(shelf('').replace('players/', 'letters'))).status,
    ownDelete: await ask(ann.localId, ann.idToken, { method: 'DELETE' }),
  }
  for (const [name, status] of Object.entries(found)) {
    expect(`rules: ${name}`, status === (name.startsWith('own') ? 200 : 403), status)
  }
}

const server = await preview({ preview: { port: 0 } })
const address = server.resolvedUrls.local[0]
const browser = await chromium.launch()

/** One computer. `net.mode`: 'on', 'off', or 'deaf' when the letters arrive and the answers do not. */
async function computer() {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    serviceWorkers: 'block',
  })
  await context.addInitScript(() => {
    if (!localStorage.getItem('cooh-intro')) localStorage.setItem('cooh-intro', 'seen')
  })
  const net = { mode: 'on' }
  await context.route(
    /^https:\/\/(firestore|identitytoolkit|securetoken)\.googleapis\.com\//,
    async (route) => {
      const request = route.request()
      const { host, pathname, search } = new URL(request.url())
      if (net.mode === 'off') return route.abort()
      const target = host.startsWith('firestore') ? BASE + pathname : `${AUTH}/${host}${pathname}`
      const headers = { 'Content-Type': request.headers()['content-type'] ?? 'application/json' }
      if (request.headers().authorization) headers.Authorization = request.headers().authorization
      const cors = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': '*',
        'Access-Control-Allow-Methods': '*',
      }
      if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors })
      const answer = await fetch(target + search, {
        method: request.method(),
        headers,
        body: request.postData() ?? undefined,
      })
      const body = await answer.text()
      if (net.mode === 'deaf') return route.abort()
      return route.fulfill({
        status: answer.status,
        headers: { ...cors, 'Content-Type': 'application/json' },
        body,
      })
    },
  )
  /** Runs with the storage of the game while no game is open. */
  const inStorage = async (job, data) => {
    const page = await context.newPage()
    await page.goto(address + 'sw.js')
    const answer = await page.evaluate(job, data)
    await page.close()
    return answer
  }
  const open = async () => {
    const page = await context.newPage()
    page.on('pageerror', (error) => expect('no errors on the page', false, error.message))
    page.on(
      'console',
      (words) =>
        words.type() === 'warning' &&
        /account/i.test(words.text()) &&
        console.log('   ', words.text().slice(0, 300)),
    )
    await page.goto(address)
    await page.waitForSelector('#game[data-ready] canvas')
    return page
  }
  return { context, net, inStorage, open }
}

/** As after the window of Google: this browser now belongs to the player. */
const belong = ({ user, key }) => {
  localStorage.setItem(
    `firebase:authUser:${key}:[DEFAULT]`,
    JSON.stringify({
      uid: user.localId,
      email: user.email,
      emailVerified: true,
      isAnonymous: false,
      providerData: [],
      stsTokenManager: {
        refreshToken: user.refreshToken,
        accessToken: user.idToken,
        expirationTime: Date.now() + 3600_000,
      },
      createdAt: '1',
      lastLoginAt: String(Date.now()),
      apiKey: key,
      appName: '[DEFAULT]',
    }),
  )
  localStorage.setItem(
    'cooh-account',
    JSON.stringify({ id: user.localId, edition: null, last: null, sent: null }),
  )
}
/** The creature becomes this molecule, after so many seconds of play. */
const grow = ({ formula, time }) => {
  const save = JSON.parse(localStorage.getItem('cooh-save'))
  Object.assign(save, { formula, time, hasTried: true, savedAt: Date.now() })
  localStorage.setItem('cooh-save', JSON.stringify(save))
}
const look = (page) =>
  page.evaluate(() => ({
    now: JSON.parse(localStorage.getItem('cooh-save'))?.formula,
    asleep: JSON.parse(localStorage.getItem('cooh-collection') ?? '[]').map(({ save }) => save.formula),
    isCovered: Boolean(document.querySelector('.elsewhere')),
    account: JSON.parse(localStorage.getItem('cooh-account')),
  }))
const hide = (page, isHidden) =>
  page.evaluate((hidden) => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden })
    document.dispatchEvent(new Event('visibilitychange'))
  }, isHidden)
/** The page is hidden and its letter has arrived. */
async function sendFrom(page) {
  await hide(page, true)
  await page.waitForTimeout(900)
  await hide(page, false)
  await page.waitForTimeout(900)
}

/** Feedback without a name, and what the guard does not take. */
async function checkFeedback() {
  const { open, inStorage } = await computer()
  let page = await open()
  await page.waitForTimeout(300)
  await page.close()
  await inStorage(grow, { formula: 'H₂O', time: 700 })
  page = await open()
  await page.click('.bubble.offer', { timeout: 8000 })
  await page.fill('.notice textarea', 'Hello, zebra! Fine sea, mmm')
  await page.keyboard.press('h')
  expect('the keys of the game do not disturb writing', !(await page.locator('.help[open]').count()))
  if (shots) await page.screenshot({ path: `${shots}/feedback.png` })
  await page.click('.notice .gold')
  await page.waitForFunction(() => document.querySelector('.notice h2')?.textContent === 'Thank you!')
  const all = await fetch(shelf('').replace('players/', 'letters'), {
    headers: { Authorization: 'Bearer owner' },
  })
  const fields = (await all.json()).documents?.[0]?.fields
  const isWhole =
    fields?.text.stringValue.startsWith('Hello, zebra') && fields.stage.stringValue === 'Molecule'
  expect('the letter arrives', isWhole && fields.minutes.integerValue === '12' && 'at' in fields, fields)
  const write = async (more) => {
    const letter = {
      text: { stringValue: 'x' },
      stage: { stringValue: 'Atom' },
      minutes: { integerValue: '1' },
    }
    const name = `projects/${PROJECT}/databases/(default)/documents/letters/${crypto.randomUUID()}`
    const at = { fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }
    const writes = [{ update: { name, fields: { ...letter, ...more } }, updateTransforms: [at] }]
    const url = `${BASE}/v1/projects/${PROJECT}/databases/(default)/documents:commit`
    return (await fetch(url, { method: 'POST', body: JSON.stringify({ writes }) })).status
  }
  const found = [
    await write({}),
    await write({ text: { stringValue: '' } }),
    await write({ text: { stringValue: 'x'.repeat(2001) } }),
    await write({ more: { stringValue: 'x' } }),
  ]
  expect('the guard takes only good letters', found.join() === '200,403,403,403', found)
  await page.reload()
  await page.waitForTimeout(2500)
  expect('nobody is asked twice', !(await page.locator('.bubble.offer').count()))
}

async function checkTwoComputers() {
  const user = await person('carol@example.com')
  const [home, work] = await Promise.all([computer(), computer()])
  const start = async ({ open, inStorage }, creature) => {
    const page = await open()
    await page.waitForTimeout(300)
    await page.close()
    await inStorage(grow, creature)
  }
  await Promise.all([start(home, { formula: 'H₂O', time: 4000 }), start(work, { formula: 'CH₄', time: 90 })])

  await home.inStorage(belong, { user, key: KEY })
  const first = await home.open()
  await first.waitForTimeout(900)
  let found = await look(first)
  expect(
    'the creatures go to the empty account',
    found.now === 'H₂O' && found.account.edition !== null,
    found,
  )

  await work.inStorage(belong, { user, key: KEY })
  const second = await work.open()
  await second.waitForTimeout(900)
  found = await look(second)
  expect(
    'another computer gets them, its own one sleeps',
    found.now === 'H₂O' && found.asleep.join() === 'CH₄',
    found,
  )

  await sendFrom(second)
  await sendFrom(first)
  found = await look(first)
  expect('the first computer gets the sleeper', found.asleep.join() === 'CH₄' && !found.isCovered, found)

  // Both are open. The second one plays on, then the first one wants to send.
  await sendFrom(second)
  await hide(first, true)
  await first.waitForTimeout(900)
  found = await look(first)
  expect('only one computer plays at a time', found.isCovered, found)
  if (shots) await first.screenshot({ path: `${shots}/elsewhere.png` })
  await first.evaluate(() =>
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }),
  )
  await first.click('.elsewhere')
  await first.waitForTimeout(900)
  found = await look(first)
  expect('a click brings the game here', !found.isCovered && found.asleep.length === 1, found)

  home.net.mode = 'deaf'
  await hide(first, true)
  await first.waitForTimeout(900)
  home.net.mode = 'on'
  await hide(first, true)
  await first.waitForTimeout(900)
  found = await look(first)
  expect('a lost answer is not another computer', !found.isCovered && found.account.sent === null, found)
  await hide(first, false)
  await first.waitForTimeout(600)

  home.net.mode = 'off'
  await first.close()
  const began = Date.now()
  const offline = await home.open()
  found = await look(offline)
  expect(
    'without the server the game opens',
    found.now === 'H₂O' && Date.now() - began < 9000,
    Date.now() - began,
  )
  await offline.keyboard.press('KeyZ')
  await offline.click('[data-button=account]')
  if (shots) await offline.screenshot({ path: `${shots}/account-lost.png` })
  await offline.close()

  home.net.mode = 'on'
  const last = await home.open()
  await last.waitForTimeout(900)
  await last.keyboard.press('KeyZ')
  if (shots) await last.screenshot({ path: `${shots}/creatures.png` })
  await last.click('[data-button=account]')
  if (shots) await last.screenshot({ path: `${shots}/account-open.png` })
  await last.click('.notice .quiet:last-child')
  await last.waitForFunction(() => localStorage.getItem('cooh-account') === null)
  await last.waitForTimeout(300)
  found = await look(last)
  expect('after signing out the browser is empty', found.now.length === 1 && found.asleep.length === 0, found)
  await sendFrom(second)
  found = await look(second)
  expect('and the account is not', found.now === 'H₂O' && found.asleep.length === 1, found)

  // The second computer deletes the account; a third one learns about it later.
  const third = await computer()
  await third.inStorage(belong, { user, key: KEY })
  const far = await third.open()
  await far.waitForTimeout(900)
  await second.keyboard.press('KeyZ')
  await second.click('[data-button=account]')
  await second.click('.notice .end button')
  if (shots) await second.screenshot({ path: `${shots}/account-delete.png` })
  await second.click('.notice .quiet')
  await second.waitForFunction(() => localStorage.getItem('cooh-account') === null)
  found = await look(second)
  const left = await second.evaluate(() =>
    Object.keys(localStorage).filter((key) => key.startsWith('firebase')),
  )
  expect(
    'a deleted account leaves the creatures here',
    found.now === 'H₂O' && found.asleep.length === 1,
    found,
  )
  expect('and no trace of the person', left.length === 0, left)
  const status = (await fetch(shelf(user.localId), { headers: { Authorization: 'Bearer owner' } })).status
  const again = await fetch(`${AUTH}/securetoken.googleapis.com/v1/token?key=${KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ grant_type: 'refresh_token', refresh_token: user.refreshToken }),
  })
  expect('nothing stays on the server', status === 404 && !again.ok, [status, again.status])
  await sendFrom(far)
  await sendFrom(far)
  found = await look(far)
  expect(
    'another computer goes on without the account',
    found.account === null && found.now === 'H₂O' && !found.isCovered,
    found,
  )

  await last.keyboard.press('KeyZ')
  await last.click('[data-button=account]')
  await last.waitForFunction(() => document.querySelector('.notice .gold')?.disabled === false)
  if (shots) await last.screenshot({ path: `${shots}/account-closed.png` })
}

try {
  await Promise.all([checkRules(), checkTwoComputers(), checkFeedback()])
} catch (error) {
  expect('the check goes to its end', false, error.message.slice(0, 300))
}
await browser.close()
await server.close()
console.log(problems.length ? `${problems.length} problems` : 'Account check: no problems')
process.exit(problems.length ? 1 : 0)
