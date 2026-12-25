import { Container, Text } from 'pixi.js'
import { theme } from './theme'

/** The quietest notification: small words that rise and fade near the place where something happened. */
export class Whispers extends Container {
  private readonly live: { text: Text; life: number }[] = []
  private readonly free: Text[] = []

  say(words: string, x: number, y: number, colour: string): void {
    const text = this.free.pop() ?? this.addChild(createText())
    text.text = words
    text.tint = colour
    text.position.set(x, y)
    text.alpha = 1
    text.visible = true
    this.live.push({ text, life: theme.whispers.life })
  }

  /** Removes all words, for a new start. */
  clear(): void {
    for (const whisper of this.live) whisper.life = 0
    this.update(0)
  }

  update(seconds: number): void {
    for (let i = this.live.length - 1; i >= 0; i--) {
      const whisper = this.live[i]
      if (!whisper) continue
      whisper.life -= seconds
      whisper.text.y -= theme.whispers.rise * seconds
      whisper.text.alpha = Math.min(1, Math.max(0, whisper.life))
      if (whisper.life > 0) continue
      whisper.text.visible = false
      this.free.push(whisper.text)
      this.live.splice(i, 1)
    }
  }
}

function createText(): Text {
  const { name, weight } = theme.textFont
  return new Text({
    text: '',
    anchor: 0.5,
    style: {
      fontFamily: [name, 'sans-serif'],
      fontWeight: `${weight}`,
      fontSize: theme.whispers.size,
      fill: '#ffffff',
    },
  })
}
