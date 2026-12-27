import type { Creatures } from '../rules/account'
import { PROJECT } from './project'

/** The place of one player in the database: a single document with all creatures, packed. See firestore.rules. */
const SERVER = 'https://firestore.googleapis.com/v1/'
const DOCUMENTS = `projects/${PROJECT}/databases/(default)/documents`
const PLAYERS = `${DOCUMENTS}/players/`
const FORMAT = 1
/** Bytes that a browser agrees to send while the page is closing. */
const LAST_WORDS = 60_000
/** Milliseconds. */
const PATIENCE = 15_000

export interface Kept {
  /** Not checked yet. */
  creatures: unknown
  /** Changes with every write. */
  edition: string
}

/** Someone else has written since this browser looked. */
export class Overtaken extends Error {}

export async function take(id: string, token: string): Promise<Kept | null> {
  const answer = await fetch(SERVER + PLAYERS + id, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    signal: AbortSignal.timeout(PATIENCE),
  })
  if (answer.status === 404) return null
  if (!answer.ok) throw new Error(`The account does not answer: ${answer.status}`)
  const { fields, updateTime } = (await answer.json()) as {
    fields: { format: { integerValue: string }; game: { bytesValue: string } }
    updateTime: string
  }
  if (Number(fields.format.integerValue) !== FORMAT) throw new Error('The account needs a newer game')
  return { creatures: await unpack(fields.game.bytesValue), edition: updateTime }
}

/** `edition`: the one that this browser knows, or null when the place is still empty. Returns the new one. */
export async function put(
  id: string,
  token: string,
  creatures: Creatures,
  edition: string | null,
): Promise<string> {
  const fields = {
    format: { integerValue: String(FORMAT) },
    game: { bytesValue: await pack(creatures) },
  }
  const body = JSON.stringify({
    writes: [
      {
        update: { name: PLAYERS + id, fields },
        currentDocument: edition ? { updateTime: edition } : { exists: false },
      },
    ],
  })
  const answer = await fetch(`${SERVER + DOCUMENTS}:commit`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body,
    keepalive: body.length < LAST_WORDS,
    signal: AbortSignal.timeout(PATIENCE),
  })
  if (answer.ok) {
    const { writeResults, commitTime } = (await answer.json()) as {
      writeResults: { updateTime?: string }[]
      commitTime: string
    }
    return writeResults[0]?.updateTime ?? commitTime
  }
  const { error } = (await answer.json()) as { error?: { status?: string } }
  if (['FAILED_PRECONDITION', 'ALREADY_EXISTS', 'NOT_FOUND', 'ABORTED'].includes(error?.status ?? '')) {
    throw new Overtaken()
  }
  throw new Error(`The account does not keep the creatures: ${answer.status}`)
}

/** Nothing of this player stays in the database. */
export async function clear(id: string, token: string): Promise<void> {
  const answer = await fetch(SERVER + PLAYERS + id, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(PATIENCE),
  })
  if (!answer.ok) throw new Error(`The account does not delete the creatures: ${answer.status}`)
}

export async function pack(data: unknown): Promise<string> {
  const stream = new Blob([JSON.stringify(data)]).stream().pipeThrough(new CompressionStream('gzip'))
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer())
  let text = ''
  for (const byte of bytes) text += String.fromCharCode(byte)
  return btoa(text)
}

export async function unpack(packed: string): Promise<unknown> {
  const bytes = Uint8Array.from(atob(packed), (letter) => letter.charCodeAt(0))
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Response(stream).json()
}
