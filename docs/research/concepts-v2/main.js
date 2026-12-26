import { drawOrganelle } from '../../../src/view/organellePicture.ts'
import { KINDS } from './paint.js'
import { drawTissue } from './tissue.js'
import { BALLS, drawBall, drawJelly, drawMosaic, JELLY, makeMosaic, MOSAIC } from './organisms.js'

const ACIDS = { mitochondrion: 'glycine', vacuole: 'alanine', ribosome: 'serine', chloroplast: 'valine' }
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
let kind = 0

const pictures = []
/** One picture with its number. `draw` gets a brush where the body has the radius 1. */
function add(id, label, name, draw, { zoom = 0.3, wide = false } = {}) {
  const box = document.createElement('figure')
  if (wide) box.className = 'wide'
  const canvas = document.createElement('canvas')
  const caption = document.createElement('figcaption')
  const number = document.createElement('b')
  number.textContent = label
  caption.append(number, ` ${name}`)
  box.append(canvas, caption)
  document.getElementById(id).append(box)
  const one = { canvas, draw, zoom, seen: true, delay: pictures.length * 1.7 }
  pictures.push(one)
  watcher.observe(canvas)
  return one
}
const watcher = new IntersectionObserver((list) => {
  for (const { target, isIntersecting } of list) pictures.find(({ canvas }) => canvas === target).seen = isIntersecting
}, { rootMargin: '80px' })

function paint(one, t) {
  const { canvas, draw, zoom } = one
  const [w, h] = [canvas.clientWidth, canvas.clientHeight]
  const d = Math.min(2, devicePixelRatio || 1)
  if (canvas.width !== Math.round(w * d)) canvas.width = Math.round(w * d)
  if (canvas.height !== Math.round(h * d)) canvas.height = Math.round(h * d)
  const c = canvas.getContext('2d')
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.clearRect(0, 0, canvas.width, canvas.height)
  const s = Math.min(w, h) * zoom * d
  c.setTransform(s, 0, 0, s, canvas.width / 2, canvas.height / 2)
  draw(c, t + one.delay, KINDS[kind])
}

// 1. Divided cells.
let acids = {}
const organelles = () => (acids[kind] ??= KINDS.map((k, i) => ({ k, look: [0, 5, 7, 3][i] }))
  .sort((a, b) => (b.k === KINDS[kind]) - (a.k === KINDS[kind])).slice(0, 3)
  .map(({ k, look }) => drawOrganelle({ kind: k.id, look, chain: new Array(10).fill(ACIDS[k.id]) }).source.resource))
/** One cell → two → four, a rest at every step. */
const stages = (t) => {
  const p = t % 15
  if (p < 2) return 0
  if (p < 4.5) return (p - 2) / 2.5
  if (p < 6.5) return 1
  if (p < 9) return 1 + (p - 6.5) / 2.5
  return 2
}
const choice = document.getElementById('stage')
const stageAt = (t) => (choice.value === 'all' ? (still ? 2 : stages(t)) : Number(choice.value))
const tissue = (label, name, layout, look, zoom, guest) =>
  add('cells', label, name, (c, t, k) => drawTissue(c, layout, look, stageAt(t), k.main, organelles(), t, guest && KINDS[(kind + 1) % 4].main), { zoom }).delay = 0
tissue('К1', 'Цеглинки', 'brick', 'skin', 0.36)
tissue('К2', 'Цеглинки з війками', 'brick', 'cilia', 0.35)
tissue('К3', 'Цеглинки-перлини', 'brick', 'layers', 0.36)
tissue('К4', 'Зародок у прозорій оболонці', 'embryo', 'skin', 0.4)
tissue('К5', 'Ниточка', 'thread', 'skin', 0.33)
tissue('К6', 'Одна клітина приєдналася', 'brick', 'skin', 0.36, true)

// 2. New organisms.
MOSAIC.forEach(({ name }, i) => {
  const body = makeMosaic(i, 11 + i)
  add('mosaic', `А${i + 1}`, name, (c, t, k) => drawMosaic(c, body, k, t), { zoom: 0.36 })
})
BALLS.forEach((shape, i) => add('balls', `Б${i + 1}`, shape.name, (c, t, k) => drawBall(c, shape, k, t), { zoom: 0.39 }))
JELLY.forEach(({ name }, i) => add('jelly', `В${i + 1}`, name, (c, t, k) => drawJelly(c, i, k, t), { zoom: 0.37 }))

const palette = document.getElementById('kinds')
KINDS.forEach((k, i) => {
  const button = document.createElement('button')
  button.type = 'button'
  button.style.setProperty('--c', k.main)
  button.textContent = k.name
  button.setAttribute('aria-pressed', String(i === 0))
  button.onclick = () => {
    kind = i
    palette.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)))
    if (still) draw()
  }
  palette.append(button)
})

let last = 0
function draw(now = performance.now()) {
  for (const one of pictures) if (one.seen) paint(one, now / 1000)
}
if (still) {
  draw()
  addEventListener('resize', () => draw())
  document.addEventListener('click', () => requestAnimationFrame(() => draw()))
  choice.addEventListener('change', () => draw())
} else {
  requestAnimationFrame(function loop(now) {
    requestAnimationFrame(loop)
    // Thirty pictures a second are enough for slow life.
    if (now - last < 30) return
    last = now
    draw(now)
  })
}
