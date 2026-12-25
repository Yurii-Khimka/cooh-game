// Records how the prototype moves, so that a test can compare the game with it.
// Run by hand; the result is in tests/unit/fixtures. The prototype file itself is never changed.
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)('playwright')
const hook = `window.probe={P,clear(){wild=[];mols=[];aas=[];spawnT=1e9},update,point(on,x,y){steer=on;ptr.x=x;ptr.y=y}};`
const html = readFileSync('prototype/v0-concept/index.html', 'utf8')
  .replace('let last=performance.now();', hook + 'let last=performance.now();')
  .replace(/<link[^>]*>/g, '')

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
await page.addInitScript(() => (window.requestAnimationFrame = () => 0))
await page.setContent(html)
const frames = await page.evaluate(() => {
  const { P, clear, update, point } = window.probe
  // The same luck for every call: then the order of the calls does not matter.
  Math.random = () => 0.75
  Object.assign(P, { x: 576, y: 400, vx: 30, vy: -20 })
  const out = []
  for (let i = 0; i < 1800; i++) {
    // 5 s of steering, 5 s of drift, 5 s steering into the corner, then drift
    const steering = i < 300 || (i >= 600 && i < 900)
    if (i < 300) point(steering, 1000, 250)
    else point(steering, 20, 790)
    clear()
    update(1 / 60)
    if (i % 60 === 59) out.push([P.x, P.y, P.vx, P.vy].map((v) => Number(v.toFixed(6))))
  }
  return out
})
await browser.close()
writeFileSync('tests/unit/fixtures/prototype-motion.json', JSON.stringify(frames))
console.log(frames.length, 'points', frames[4], frames.at(-1))
