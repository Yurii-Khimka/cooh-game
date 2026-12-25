import { Container, Graphics, Text, TilingSprite, type Texture } from 'pixi.js'
import { drawTexture } from './bubble'
import { theme } from './theme'

interface Point {
  x: number
  y: number
}

/** What the player sees before a try. */
export interface Aim {
  from: Point
  to: Point
  /** Radius of the thing at the end of the line. */
  size: number
  chance: number
  title: string
  note: string
}

const TEXT_GAP = 12
const EDGE = 8

/** The dotted line to the nearest atom with the chance and the price, and the chance during a try. */
export class AimView extends Container {
  private readonly line = new TilingSprite({
    texture: drawDash(),
    width: 11,
    height: 3,
    anchor: { x: 0, y: 0.5 },
  })
  private readonly mark = new Graphics().circle(0, 0, 9).stroke({ color: '#FFE6AA', alpha: 0.8, width: 1.5 })
  private readonly title = createText(14, `${theme.textFont.weight}`)
  private readonly note = createText(12, '400')
  private readonly waiting = createText(13, `${theme.textFont.weight}`)

  constructor() {
    super()
    this.note.tint = theme.aim.note
    this.waiting.anchor.set(0.5)
    this.addChild(this.line, this.mark, this.title, this.note, this.waiting)
  }

  show(aim: Aim | null, screenWidth: number): void {
    for (const part of [this.line, this.mark, this.title, this.note]) part.visible = aim !== null
    if (!aim) return
    const { from, to, size, chance, title, note } = aim
    const gap = size + TEXT_GAP
    this.line.position.copyFrom(from)
    this.line.width = Math.hypot(to.x - from.x, to.y - from.y)
    this.line.rotation = Math.atan2(to.y - from.y, to.x - from.x)

    const x = (from.x + to.x) / 2
    const y = (from.y + to.y) / 2
    this.mark.position.set(x, y)
    setText(this.title, title)
    setText(this.note, note)
    this.title.tint = colourOf(chance)
    // The words stand behind the atom, so they never cover the player.
    const width = Math.max(this.title.width, this.note.width)
    const isLeft = to.x < from.x
    const left = isLeft ? to.x - gap - width : to.x + gap
    if (left > EDGE && left + width < screenWidth - EDGE) {
      this.title.position.set(left, to.y - 17)
      this.note.position.set(left, to.y + 2)
      return
    }
    // No room on that side: above or below the atom.
    const middle = Math.min(screenWidth - EDGE - width, Math.max(EDGE, to.x - width / 2))
    const top = to.y < from.y && to.y > size + 74 ? to.y - size - 44 : to.y + size + 8
    this.title.position.set(middle, top)
    this.note.position.set(middle, top + 19)
  }

  showWaiting(words: string, place: Point | null, size: number): void {
    this.waiting.visible = place !== null
    if (!place) return
    setText(this.waiting, words)
    this.waiting.position.set(place.x, place.y - size - 14)
  }
}

function colourOf(chance: number): string {
  const { good, fair, low } = theme.aim
  if (chance > good.from) return good.colour
  return chance > fair.from ? fair.colour : low
}

/** A new text is a new picture, so it changes only when the words change. */
function setText(text: Text, words: string): void {
  if (text.text !== words) text.text = words
}

function createText(fontSize: number, fontWeight: string): Text {
  return new Text({
    text: '',
    style: {
      fontFamily: [theme.textFont.name, 'sans-serif'],
      fontWeight: fontWeight as '400',
      fontSize,
      fill: '#ffffff',
    },
  })
}

function drawDash(): Texture {
  return drawTexture(11, 3, 2, (ctx) => {
    ctx.fillStyle = theme.aim.line
    ctx.fillRect(0, 0.75, 5, 1.5)
  })
}
