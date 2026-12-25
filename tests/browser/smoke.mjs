// Opens the built game in Chromium. Needs `npm run build` first and Playwright on the machine.
// A folder as an argument saves screenshots there.
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)('playwright')
const shots = process.argv[2]
const server = await preview({ preview: { port: 0 } })
const url = server.resolvedUrls.local[0]
const browser = await chromium.launch()
const problems = []

async function open(name, viewport, path = '?meter') {
  const page = await browser.newPage({ viewport })
  page.on('pageerror', (e) => problems.push(`${name}: ${e.message}`))
  page.on('console', (m) => m.type() === 'error' && problems.push(`${name}: ${m.text()}`))
  await page.goto(url + path)
  await page.waitForSelector('#game[data-ready] canvas')
  return page
}

const save = (page, name) => shots && page.screenshot({ path: `${shots}/${name}.png` })

async function checkScreens() {
  for (const [width, height] of [
    [1280, 800],
    [1440, 900],
    [1920, 1080],
  ]) {
    const page = await open(`${width}x${height}`, { width, height })
    await page.waitForFunction(() => document.querySelector('.frame-meter')?.textContent.includes('FPS'))
    await save(page, `water-${width}x${height}`)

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
  await save(page, 'steering')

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

await Promise.all([checkScreens(), checkControl()])
await browser.close()
await server.close()
console.log(problems.length ? problems.join('\n') : 'Browser check: no problems')
process.exit(problems.length ? 1 : 0)
