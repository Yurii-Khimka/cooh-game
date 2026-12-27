import { DOCUMENTS, SERVER } from './project'

/** Letters in one text. The same limit is in firestore.rules. */
export const LONGEST_LETTER = 2000

/** What a player thinks about the game. It has no name: nobody knows who wrote it. Only the owner reads it, in the Firebase console. */
export async function sendLetter(text: string, stage: string, minutes: number): Promise<void> {
  const name = `${DOCUMENTS}/letters/${crypto.randomUUID()}`
  const fields = {
    text: { stringValue: text.slice(0, LONGEST_LETTER) },
    stage: { stringValue: stage },
    minutes: { integerValue: String(Math.round(minutes)) },
  }
  const at = { fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }
  const answer = await fetch(`${SERVER + DOCUMENTS}:commit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ writes: [{ update: { name, fields }, updateTransforms: [at] }] }),
    signal: AbortSignal.timeout(15_000),
  })
  if (!answer.ok) throw new Error(`The letter was not taken: ${answer.status}`)
}
