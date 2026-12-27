/**
 * The codes themselves are not in the project: the project is public. Here are only their prints, made in a slow way,
 * so nobody can read a code back or guess it quickly. Source: discovering/03_MECHANICS.md → The secret door.
 */
const PRINTS = {
  /** Opens the page with all creatures. */
  door: 'd69e548fab48cef44c3fe88956f2cb5155c0a4c292e9020aabdd415fe52ace9c',
  /** Keeps the store of energy full for a few minutes. */
  energy: '238d612e2d845105183ae19d06e917bc74d8d7b9f34e4026e642a608746e5d70',
  /** Everything joins and goes in more easily for a few minutes. */
  help: '0ef8dcff7b4f10a06b37178df335a1d3fdb14938266ea471656246543539a182',
}
export type Secret = keyof typeof PRINTS
const SALT = 'cooh: secret code'
const ROUNDS = 600_000
const SHORTEST = 12
const LONGEST = 60

/** Letters typed with Shift held down, then Enter. Other keys mean nothing. */
export class SecretCode {
  private typed = ''

  /** Takes a key pressed with Shift. Returns the letters when they may be a code. */
  press(code: string): string | null {
    const letter = /^Key([A-Z])$/.exec(code)?.[1]
    if (letter) this.typed = (this.typed + letter.toLowerCase()).slice(-LONGEST)
    if (!code.endsWith('Enter')) return null
    const { typed } = this
    this.typed = ''
    return typed.length >= SHORTEST ? typed : null
  }

  /** A key without Shift: it was not a code. */
  forget(): void {
    this.typed = ''
  }
}

export async function printOf(typed: string): Promise<string> {
  const bytes = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', bytes.encode(typed), 'PBKDF2', false, ['deriveBits'])
  const how = { name: 'PBKDF2', hash: 'SHA-256', salt: bytes.encode(SALT), iterations: ROUNDS }
  const bits = await crypto.subtle.deriveBits(how, key, 256)
  return [...new Uint8Array(bits)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

/** What the typed letters do. Null after a wrong code. */
export async function secretOf(typed: string): Promise<Secret | null> {
  const print = await printOf(typed)
  return (Object.keys(PRINTS) as Secret[]).find((name) => PRINTS[name] === print) ?? null
}
