/**
 * The code itself is not in the project: the project is public. Here is only its print, made in a slow way,
 * so nobody can read the code back or guess it quickly. Source: discovering/03_MECHANICS.md → The secret door.
 */
const PRINT = 'd69e548fab48cef44c3fe88956f2cb5155c0a4c292e9020aabdd415fe52ace9c'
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

export const isSecretCode = async (typed: string): Promise<boolean> => (await printOf(typed)) === PRINT
