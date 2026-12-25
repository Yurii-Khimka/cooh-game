// Opens the built game in Chromium. Needs `npm run build` first and Playwright on the machine.
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)('playwright')
const shots = process.argv[2]
const server = await preview({ preview: { port: 0 } })
const url = server.resolvedUrls.local[0]
const browser = await chromium.launch()
const problems = []

async function open(name, viewport, path = '', setUp = async () => {}) {
  const page = await browser.newPage({ viewport })
  page.on('pageerror', (e) => problems.push(`${name}: ${e.message}`))
  page.on('console', (m) => m.type() === 'error' && problems.push(`${name}: ${m.text()}`))
  await setUp(page)
  await page.goto(url + path)
  return page
}

for (const [width, height] of [
  [1280, 800],
  [1440, 900],
]) {
  const page = await open(`${width}x${height}`, { width, height }, '?meter')
  await page.waitForSelector('#game[data-ready] canvas')
  await page.waitForFunction(() => document.querySelector('.frame-meter')?.textContent.includes('FPS'))
  if (shots) await page.screenshot({ path: `${shots}/water-${width}x${height}.png` })

  await page.setViewportSize({ width: 900, height: 600 })
  await page.waitForFunction(() => document.querySelector('canvas').getBoundingClientRect().width === 900)
  const box = await page.locator('canvas').boundingBox()
  if (box.width !== 900 || box.height !== 600) problems.push(`resize: ${box.width}x${box.height}`)
  console.log(`${width}x${height}:`, await page.locator('.frame-meter').textContent())
}

const plain = await open('no meter', { width: 1280, height: 800 })
await plain.waitForSelector('#game[data-ready]')
if (await plain.locator('.frame-meter').count()) problems.push('The meter is visible to players')

await browser.close()
await server.close()
console.log(problems.length ? problems.join('\n') : 'Browser check: no problems')
process.exit(problems.length ? 1 : 0)
