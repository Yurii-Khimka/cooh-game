import { initializeApp } from 'firebase/app'
import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  deleteUser,
  GoogleAuthProvider,
  initializeAuth,
  reauthenticateWithPopup,
  signInWithPopup,
  signOut,
} from 'firebase/auth'
import { API_KEY, PROJECT } from './project'

// Loaded only for a player who signs in, so the first visit stays light.
const app = initializeApp({ apiKey: API_KEY, projectId: PROJECT, authDomain: `${PROJECT}.firebaseapp.com` })
const auth = initializeAuth(app, { persistence: browserLocalPersistence })

export interface Person {
  id: string
  email: string
  /** The key for the database. It is renewed by itself. */
  token: () => Promise<string>
}

/** The one who is signed in in this browser. */
export async function whoIsHere(): Promise<Person | null> {
  await auth.authStateReady()
  const user = auth.currentUser
  return user && { id: user.uid, email: user.email ?? '', token: () => user.getIdToken() }
}

/** Opens the window of Google. Returns null when the player closed it. */
export async function askGoogle(): Promise<Person | null> {
  const google = new GoogleAuthProvider()
  google.setCustomParameters({ prompt: 'select_account' })
  try {
    await signInWithPopup(auth, google, browserPopupRedirectResolver)
  } catch (error) {
    if (isClosed(error)) return null
    throw error
  }
  return whoIsHere()
}

/** Milliseconds. Google deletes a person only soon after they signed in. */
const FRESH = 4 * 60_000

/** Asks once more who it is, before something that cannot be undone. Returns false when the player closed the window. */
export async function askAgain(): Promise<boolean> {
  const user = auth.currentUser
  if (!user) throw new Error('Nobody is signed in')
  if (Date.now() - Date.parse(user.metadata.lastSignInTime ?? '') < FRESH) return true
  const google = new GoogleAuthProvider()
  google.setCustomParameters({ login_hint: user.email ?? '' })
  try {
    await reauthenticateWithPopup(user, google, browserPopupRedirectResolver)
    return true
  } catch (error) {
    if (isClosed(error)) return false
    throw error
  }
}

/** The person is gone from the server and from this browser. */
export async function erase(): Promise<void> {
  if (auth.currentUser) await deleteUser(auth.currentUser)
}

function isClosed(error: unknown): boolean {
  const { code } = error as { code?: string }
  return code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request'
}

export const forget = (): Promise<void> => signOut(auth)
