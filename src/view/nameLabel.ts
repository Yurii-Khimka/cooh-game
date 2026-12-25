import { Text, TextStyle } from 'pixi.js'
import { theme } from './theme'

let style: TextStyle | null = null

/** The name under a thing in the water. All names share one style: PixiJS remembers every new style for long. */
export function createName(name: string, y: number): Text {
  style ??= new TextStyle({
    fontFamily: [theme.textFont.name, 'sans-serif'],
    fontWeight: '500',
    fontSize: theme.acid.nameSize,
    fill: theme.acid.nameColour,
  })
  const text = new Text({ text: name, anchor: { x: 0.5, y: 0 }, style })
  text.y = y
  return text
}
