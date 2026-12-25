import { Container, Sprite, Text, type Texture } from 'pixi.js'
import { shapeOfAcid, type AcidName } from '../rules/acids'
import { createBubble, drawTexture, paintBubble } from './bubble'
import { theme } from './theme'

const pictures = new Map<string, Texture>()

/** An amino acid as a small glass ball with its real molecule inside and its name below. */
export class AcidPicture extends Container {
  private readonly molecule: Sprite

  /** Without a label it is a part of a chain, with a calmer picture inside. */
  constructor(name: AcidName, radius: number, label?: string) {
    super()
    this.molecule = new Sprite(pictureOf(name, radius, label === undefined))
    this.molecule.anchor.set(0.5)
    this.addChild(createBubble({ radius, colour: theme.acids[name], glow: theme.acid.glow }), this.molecule)
    if (label === undefined) return
    const { nameSize, nameColour, nameGap } = theme.acid
    const { name: fontFamily } = theme.textFont
    const words = new Text({
      text: label,
      anchor: { x: 0.5, y: 0 },
      style: {
        fontFamily: [fontFamily, 'sans-serif'],
        fontWeight: '500',
        fontSize: nameSize,
        fill: nameColour,
      },
    })
    words.y = radius + nameGap
    this.addChild(words)
  }

  /** Only the molecule turns: the light on the glass and the name stay in place. */
  turn(angle: number): void {
    this.molecule.rotation = angle
  }
}

/** The molecule is small here, so it has no letters. Each picture is drawn once. */
function pictureOf(name: AcidName, radius: number, inChain: boolean): Texture {
  const key = `${name} ${radius} ${inChain}`
  let picture = pictures.get(key)
  if (picture) return picture
  const { atoms, bonds, reach } = shapeOfAcid(name)
  const scale = (radius * 0.9) / reach
  const half = radius * 1.2
  const { atomSize, lineSize } = inChain ? theme.chain : { atomSize: 1, lineSize: 1 }
  picture = drawTexture(half * 2, half * 2, 2, (ctx) => {
    ctx.translate(half, half)
    ctx.scale(scale, scale)
    ctx.strokeStyle = theme.acid.bond
    ctx.lineCap = 'round'
    for (const { from, to, order } of bonds) {
      const [a, b] = [atoms[from], atoms[to]]
      if (!a || !b) continue
      const length = Math.hypot(b.x - a.x, b.y - a.y) || 1
      const [nx, ny] = [-(b.y - a.y) / length, (b.x - a.x) / length]
      ctx.lineWidth = (order > 1 ? 3.5 : 5) * lineSize
      for (const side of order > 1 ? [-5, 5] : [0]) {
        ctx.beginPath()
        ctx.moveTo(a.x + nx * side, a.y + ny * side)
        ctx.lineTo(b.x + nx * side, b.y + ny * side)
        ctx.stroke()
      }
    }
    for (const { kind, x, y, radius: size } of atoms) {
      ctx.save()
      ctx.translate(x, y)
      paintBubble(ctx, { radius: size * atomSize, colour: theme.atoms[kind], glow: theme.atomGlow })
      ctx.restore()
    }
  })
  pictures.set(key, picture)
  return picture
}
