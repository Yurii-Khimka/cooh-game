// Opens the built game in Chromium. Needs `npm run build` first and Playwright on the machine.
// A folder as an argument saves screenshots there.
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { printOf } from '../../src/app/secretCode.ts'

const { chromium } = createRequire(import.meta.url)('playwright')
const shots = process.argv[2]
const server = await preview({ preview: { port: 0 } })
const url = server.resolvedUrls.local[0]
const browser = await chromium.launch()
const problems = []

const skipIntro = () => localStorage.setItem('cooh-intro', 'seen')

/** `isNew`: a player who has never been here and sees the first minute. */
async function open(name, viewport, path = '?meter', isNew = false) {
  const page = await browser.newPage({ viewport })
  if (!isNew) await page.addInitScript(skipIntro)
  page.on('pageerror', (e) => problems.push(`${name}: ${e.message}`))
  page.on('console', (m) => m.type() === 'error' && problems.push(`${name}: ${m.text()}`))
  await page.goto(url + path)
  await page.waitForSelector('#game[data-ready] canvas')
  return page
}

const shoot = (page, name) => shots && page.screenshot({ path: `${shots}/${name}.png` })

/** The real code is a secret, so the test puts the print of its own code into the game. */
async function checkSecretDoor() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  await page.addInitScript(skipIntro)
  page.on('pageerror', (e) => problems.push(`secret door: ${e.message}`))
  const print = await printOf('onlyforthetest')
  await page.route('**/assets/index-*.js', async (route) => {
    const answer = await route.fetch()
    await route.fulfill({
      response: answer,
      body: (await answer.text()).replace(/(["'`])[0-9a-f]{64}\1/, `"${print}"`),
    })
  })
  await page.goto(url)
  await page.waitForSelector('#game[data-ready] canvas')
  const type = async (words) => {
    await page.keyboard.down('Shift')
    for (const letter of words) await page.keyboard.press(`Key${letter.toUpperCase()}`)
    await page.keyboard.press('Enter')
    await page.keyboard.up('Shift')
  }
  await type('notthecodeatall')
  await page.waitForTimeout(1500)
  if (await page.locator('.door[open]').count()) problems.push('secret door: a wrong code opens it')
  await type('onlyforthetest')
  await page.waitForSelector('.door[open]')
  await page.locator('.door nav button').last().click()
  await shoot(page, 'secret-door')
  await page.click('.door li:nth-child(13) button')
  await page.waitForFunction(() => localStorage.getItem('cooh-save')?.includes('"family":"jellyfish"'))
  const asleep = await page.evaluate(() => JSON.parse(localStorage.getItem('cooh-collection') ?? '[]').length)
  if (asleep !== 0) problems.push('secret door: it makes a new game')
  // The store of an organism is from 45,600 on; a fifth of it is the beginning.
  const energy = await page.evaluate(() => JSON.parse(localStorage.getItem('cooh-save')).energy)
  if (energy < 9000 || energy > 14000) problems.push(`secret door: energy ${energy}`)
  await page.close()
}

/** The first visit is with the internet, the second one without any server. */
async function checkOffline() {
  const own = await preview({ preview: { port: 0 } })
  const address = own.resolvedUrls.local[0]
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  await context.addInitScript(skipIntro)
  const page = await context.newPage()
  page.on('pageerror', (e) => problems.push(`offline: ${e.message}`))
  await page.goto(address)
  await page.waitForSelector('#game[data-ready] canvas')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.keyboard.press('KeyS')
  await page.close()
  await own.close()

  const second = await context.newPage()
  second.on('pageerror', (e) => problems.push(`offline: ${e.message}`))
  try {
    await second.goto(address + '?meter')
    await second.waitForSelector('#game[data-ready] canvas', { timeout: 15000 })
    const fonts = await second.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').length)
    if (fonts < 2) problems.push(`offline: ${fonts} fonts`)
    await second.keyboard.press('KeyZ')
    const sound = await second.locator('[data-button=sound]').textContent()
    if (!sound.startsWith('Sound off')) problems.push(`offline: the settings are not kept (${sound})`)
    await shoot(second, 'offline')
  } catch (error) {
    problems.push(`offline: the game does not open (${error.message.split('\n')[0]})`)
  }
  await context.close()
}

async function checkScreens() {
  for (const [width, height] of [
    [1280, 800],
    [1440, 900],
    [1920, 1080],
  ]) {
    const page = await open(`${width}x${height}`, { width, height })
    await page.waitForFunction(() => document.querySelector('.frame-meter')?.textContent.includes('FPS'))
    await shoot(page, `water-${width}x${height}`)

    await page.setViewportSize({ width: 900, height: 600 })
    await page.waitForFunction(() => document.querySelector('canvas').getBoundingClientRect().width === 900)
    const box = await page.locator('canvas').boundingBox()
    if (box.width !== 900 || box.height !== 600) problems.push(`resize: ${box.width}x${box.height}`)
    console.log(`${width}x${height}:`, await page.locator('.frame-meter').textContent())
    await page.close()
  }
  const plain = await open('no meter', { width: 1280, height: 800 }, '')
  if (await plain.locator('.frame-meter').count()) problems.push('The meter is visible to players')
  await plain.close()
}

async function checkIntro() {
  const page = await open('intro', { width: 1280, height: 800 }, '', true)
  const title = (text) => page.waitForSelector(`.intro h2:text-is("${text}")`, { timeout: 15_000 })
  await title('The universe is empty')
  if (await page.locator('.hud').isVisible()) problems.push('The interface is visible in the first minute')
  await title('Build the most enduring life in the universe')
  if ((await page.locator('.way li').count()) !== 6) problems.push('The way does not have six stages')
  await page.waitForTimeout(1000)
  await page.mouse.click(300, 200)
  await title('Hold the mouse')
  await page.close()
}

async function checkOrganelles() {
  const page = await open('organelles', { width: 1280, height: 800 }, '')
  await page.evaluate(() => {
    const acids = ['glycine', 'alanine', 'serine', 'valine']
    const full = Array.from({ length: 10 }, (_, i) => acids[i % 4])
    const save = { version: 1, savedAt: Date.now(), time: 900, formula: 'NH₂CH₂COOH', energy: 900 }
    const organelles = [
      { kind: 'vacuole', look: 6, chain: full },
      { kind: 'chloroplast', look: 9, chain: full },
    ]
    const space = {
      visitors: [{ type: 'protein', chain: ['serine', 'valine'] }],
      molecules: ['H₂O'],
      spaceLevel: 4,
    }
    const all = { ...save, ...space, hasTried: true, discovered: [], chain: full, organelles, acids: [] }
    sessionStorage.setItem('test-save', JSON.stringify(all))
  })
  await page.addInitScript(() => {
    const save = sessionStorage.getItem('test-save')
    if (save) localStorage.setItem('cooh-save', save)
    sessionStorage.clear()
  })
  await page.reload()
  await page.waitForSelector('#game[data-ready] canvas')
  // The third chain is full, so it folds by itself, and the three organelles become a cell.
  const done = page.locator('.goal', { hasText: 'strength' })
  await done.waitFor({ timeout: 100_000 }).catch(() => problems.push('Organelles: the cell was not born'))
  await shoot(page, 'organelles')
  await page.close()
}

/** An organelle without a cell is the player itself, so it must be seen. A card opens only over one that is seen. */
async function checkOneOrganelle() {
  const page = await open('one organelle', { width: 1280, height: 800 }, '')
  await page.evaluate(() => {
    const chain = Array.from({ length: 10 }, () => 'serine')
    const save = { version: 1, savedAt: Date.now(), time: 900, formula: 'NH₂CH₂COOH', energy: 900 }
    const organelles = [{ kind: 'mitochondrion', look: 5, chain }]
    const all = { ...save, hasTried: true, discovered: [], chain: [], organelles, acids: [] }
    sessionStorage.setItem('test-save', JSON.stringify(all))
  })
  await page.addInitScript(() => {
    const save = sessionStorage.getItem('test-save')
    if (save) localStorage.setItem('cooh-save', save)
    sessionStorage.clear()
  })
  await page.reload()
  await page.waitForSelector('#game[data-ready] canvas')
  await page.keyboard.press('Space')
  await page.mouse.move(585, 400)
  await page
    .waitForFunction(
      () => document.querySelector('.point-card')?.textContent.includes('Mitochondrion'),
      null,
      {
        timeout: 8000,
      },
    )
    .catch(() => problems.push('One organelle: it is not seen'))
  await shoot(page, 'one-organelle')
  await page.close()
}

async function checkDiary() {
  const page = await open('diary', { width: 1280, height: 800 }, '')
  await page.evaluate(() => {
    const save = { version: 1, savedAt: Date.now(), time: 900, formula: 'CH₃OH', energy: 500, hasTried: true }
    sessionStorage.setItem('test-save', JSON.stringify({ ...save, discovered: ['O₂', 'CO₂', 'CH₃OH'] }))
    const news = [{ title: '<i>Discovered</i>', note: 'Hydrogen joined you' }]
    sessionStorage.setItem('test-diary', JSON.stringify({ news, isNew: true }))
  })
  // The page saves when it closes, so the test data goes in before the next one starts.
  await page.addInitScript(() => {
    const [save, diary] = ['test-save', 'test-diary'].map((key) => sessionStorage.getItem(key))
    if (!save || !diary) return
    localStorage.setItem('cooh-save', save)
    localStorage.setItem('cooh-diary', diary)
    sessionStorage.clear()
  })
  await page.reload()
  await page.waitForSelector('#game[data-ready] canvas')
  const button = page.locator('[data-button=creatures]')
  const dot = async () => (await button.getAttribute('aria-label')) === 'Your creatures: something new'
  if (!(await dot())) problems.push('Diary: no sign of something new')
  await button.click()
  const rare = [await page.locator('.rare li').count(), await page.locator('.rare .found').count()]
  if (`${rare}` !== '16,0') problems.push(`Rare organisms: ${rare}, not 16 and none found`)
  await page.locator('.rare li').last().scrollIntoViewIfNeeded()
  await shoot(page, 'rare')
  await page.click('.sea .now button')
  const [pages, news] = [
    await page.locator('.pages li').count(),
    await page.locator('.story li').allTextContents(),
  ]
  if (pages !== 3) problems.push(`Diary: ${pages} pages, not 3`)
  if (!news.at(-1)?.includes('<i>Discovered</i>')) problems.push(`Diary news: ${JSON.stringify(news)}`)
  await shoot(page, 'diary')
  await page.keyboard.press('Escape')
  if (!(await page.locator('.sea').isVisible())) problems.push('Escape does not lead back to the creatures')
  await page.keyboard.press('Escape')
  await page.reload()
  await page.waitForSelector('#game[data-ready] canvas')
  if (await dot()) problems.push('Diary: still new after it was read')
  await button.click()
  await page.click('.sea .now button')
  await page.click('.who .quiet')
  await page.click('.notice .quiet')
  if (await page.locator('.home').isVisible()) problems.push('The creatures stay open after a new start')
  await page.keyboard.press('KeyD')
  if ((await page.locator('.pages li, .story li').count()) > 0)
    problems.push('Diary: not empty after a new start')
  await page.close()
}

/** The same game in two windows: one of them waits and does not write over the other. */
async function checkTwoWindows() {
  const context = await browser.newContext({ viewport: { width: 1000, height: 700 } })
  await context.addInitScript(skipIntro)
  const pages = [await context.newPage(), await context.newPage()]
  for (const page of pages) page.on('pageerror', (e) => problems.push(`two windows: ${e.message}`))
  const [first, second] = pages
  // Playwright tells every page that it has the focus; here only one of them has it.
  await first.addInitScript(() => (document.hasFocus = () => false))
  for (const page of pages) {
    await page.goto(url)
    await page.waitForSelector('#game[data-ready] canvas')
  }
  const isWaiting = (page) => page.locator('.elsewhere').isVisible()
  await first.waitForSelector('.elsewhere', { timeout: 15_000 })
  if (await isWaiting(second)) problems.push('Two windows: both of them wait')
  await shoot(first, 'two-windows')
  await second.evaluate(() => (document.hasFocus = () => false))
  await first.click('.elsewhere')
  await second.waitForSelector('.elsewhere', { timeout: 15_000 })
  if (await isWaiting(first)) problems.push('Two windows: the click does not bring the game here')
  await context.close()
}

/** Without a graphics card the page must say why there is no game. */
async function checkNoGraphics() {
  const page = await browser.newPage()
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      return /webg/.test(type) ? null : original.call(this, type, ...rest)
    }
    delete Navigator.prototype.gpu
  })
  await page.goto(url)
  await page
    .waitForSelector('.message', { timeout: 10_000 })
    .catch(() => problems.push('No graphics: the page does not say it'))
  await page.close()
}

async function checkSound() {
  const page = await open('sound', { width: 1280, height: 800 })
  const label = () => page.getAttribute('[data-button=sound]', 'aria-label')
  await page.click('[data-button=creatures]')
  if ((await label()) !== 'Sound on') problems.push(`sound at the start: ${await label()}`)
  await page.click('[data-button=sound]')
  await page.reload()
  await page.waitForSelector('#game[data-ready] canvas')
  if ((await label()) !== 'Sound off') problems.push(`sound after reload: ${await label()}`)
  await page.close()
}

async function checkControl() {
  const page = await open('control', { width: 1280, height: 800 })
  await page.waitForSelector('#game[data-player]')
  const place = () =>
    page.evaluate(() => document.getElementById('game').dataset.player.split(' ').map(Number))
  const distance = async (x, y) => {
    const [px, py] = await place()
    return Math.hypot(px - x, py - y)
  }
  const mustReach = async (x, y, text) => {
    const end = Date.now() + 20_000
    while ((await distance(x, y)) > 45) {
      if (Date.now() > end) return problems.push(`control: ${text}, it is at ${await place()}`)
      await page.waitForTimeout(100)
    }
  }

  await page.mouse.move(980, 250)
  await page.waitForTimeout(500)
  if ((await distance(576, 400)) > 60)
    problems.push('control: it follows the cursor without a pressed button')

  await page.mouse.down()
  await mustReach(980, 250, 'it did not come to the cursor')
  await shoot(page, 'steering')

  await page.mouse.move(1500, 1200)
  await mustReach(1252, 772, 'it did not come to the corner')
  const [x, y] = await place()
  if (x > 1252 || y > 772) problems.push(`control: it left the screen: ${x} ${y}`)

  await page.mouse.up()
  await page.mouse.move(200, 200)
  await page.waitForTimeout(3000)
  if ((await distance(x, y)) < 20) problems.push('control: it stopped after the button was released')
  if ((await distance(200, 200)) < 700)
    problems.push('control: it still follows after a release outside the window')
  await page.close()
}

async function checkSaving() {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  const visit = async (name, stored) => {
    const page = await context.newPage()
    await page.addInitScript(skipIntro)
    page.on('pageerror', (e) => problems.push(`${name}: ${e.message}`))
    if (stored !== undefined)
      await page.addInitScript((data) => localStorage.setItem('cooh-save', data), stored)
    await page.goto(url)
    await page.waitForSelector('#game[data-ready] canvas')
    // The card gets its words with the first picture.
    await page.waitForSelector('.goal > b:not(:empty)', { state: 'attached' })
    return page
  }
  const read = async (page) => ({
    formula: await page.locator('.goal > b').textContent(),
    energy: Number.parseInt(await page.locator('.energy b').textContent()),
  })
  // Energy grows a little while a slow machine loads the page.
  const isNew = ({ formula, energy }) => 'OCH'.includes(formula) && energy >= 120 && energy < 130
  const expect = (what, isTrue, found) => isTrue || problems.push(`${what}: ${JSON.stringify(found)}`)

  const hour = 3600_000
  const save = { version: 1, time: 900, formula: 'CH₃OH', energy: 500, hasTried: true, discovered: ['CH₃OH'] }
  const first = await visit('save', JSON.stringify({ ...save, savedAt: Date.now() - hour }))
  let found = await read(first)
  // Half of 0.4 a second for one hour.
  expect('away for an hour', found.formula === 'CH₃OH' && Math.abs(found.energy - 1220) < 5, found)
  await first.waitForSelector('.bubble')
  await shoot(first, 'welcome-back')
  await first.close({ runBeforeUnload: true })
  await new Promise((resolve) => setTimeout(resolve, 300))

  const second = await visit('second visit')
  found = await read(second)
  expect('second visit', found.formula === 'CH₃OH' && Math.abs(found.energy - 1220) < 10, found)
  await second.keyboard.press('KeyH')
  await shoot(second, 'help')
  const before = await read(second)
  await second.waitForTimeout(3000)
  expect('help stops the world', (await read(second)).energy === before.energy, before)
  await second.keyboard.press('Escape')
  await second.keyboard.press('Space')
  const label = await second.locator('.hint').textContent()
  expect(
    'space after help',
    label.startsWith('Paused') && !(await second.locator('.help').isVisible()),
    label,
  )
  await second.keyboard.press('KeyH')
  const stage = await second.locator('.help .now').textContent()
  const isShown = await second.locator('.help .now[aria-pressed=true]').isVisible()
  expect('help opens at the stage of the player', isShown && stage === 'Molecule', stage)
  for (const button of await second.locator('.help nav button').all()) {
    await button.click()
    expect(
      'help has three pictures',
      (await second.locator('.scene').count()) === 3,
      await button.textContent(),
    )
  }
  await second.keyboard.press('Escape')
  await second.keyboard.press('KeyD')
  await second.click('.who .quiet')
  await shoot(second, 'start-again')
  await second.click('.notice .quiet')
  await second.waitForTimeout(300)
  found = await read(second)
  expect('start again', isNew(found), found)
  await second.reload()
  await second.waitForSelector('#game[data-ready] canvas')
  const after = await read(second)
  expect('after start again', after.formula === found.formula && after.energy < 130, after)

  // Two open games share one save, and this one would write over the next.
  await second.close()

  const week = await visit('a week away', JSON.stringify({ ...save, savedAt: Date.now() - 168 * hour }))
  // First the creature as it was, then every part one after another.
  const words = week.locator('.away-story .words b')
  expect('a week away begins', (await words.textContent()) === 'methanol', await words.textContent())
  expect(
    'the week is safe at once',
    /"organelles"/.test(await week.evaluate(() => localStorage.getItem('cooh-save'))),
  )
  await week.waitForTimeout(4000)
  await shoot(week, 'week-away')
  await week.click('.away-story .wide')
  await week.waitForTimeout(300)
  const isBack = !(await week.locator('.away-story').isVisible()) && (await week.locator('.hud').isVisible())
  const grown = await week.locator('.ladder b').textContent()
  expect('after the story', isBack && grown === 'Amino acid', grown)
  await week.close()

  for (const broken of ['{', '{"version":1}', JSON.stringify({ ...save, savedAt: 1, formula: 'XX' })]) {
    const page = await visit('broken save', broken)
    found = await read(page)
    expect(`broken save ${broken}`, isNew(found), found)
    await page.close()
  }
  await context.close()
}

await Promise.all([checkScreens(), checkControl(), checkSaving()])
await Promise.all([checkSound(), checkOffline()])
await Promise.all([checkTwoWindows(), checkNoGraphics()])
await checkIntro()
await Promise.all([checkDiary(), checkSecretDoor()])
await Promise.all([checkOrganelles(), checkOneOrganelle()])
await browser.close()
await server.close()
console.log(problems.length ? problems.join('\n') : 'Browser check: no problems')
process.exit(problems.length ? 1 : 0)
