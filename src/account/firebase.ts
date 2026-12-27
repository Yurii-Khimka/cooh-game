import { initializeApp } from 'firebase/app'
import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  GoogleAuthProvider,
  initializeAuth,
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
    const { code } = error as { code?: string }
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return null
    throw error
  }
  return whoIsHere()
}

export const forget = (): Promise<void> => signOut(auth)
