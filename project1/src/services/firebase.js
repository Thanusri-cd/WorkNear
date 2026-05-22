// Basic Firebase setup. Replace config values with your Firebase project values.
import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'YOUR_API_KEY',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'YOUR_AUTH_DOMAIN',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'YOUR_PROJECT_ID',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'YOUR_BUCKET',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || 'SENDER_ID',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || 'APP_ID'
}

// Validate config early so developer gets a clear message if envs are missing
if (!firebaseConfig.apiKey || firebaseConfig.apiKey === 'YOUR_API_KEY') {
  // eslint-disable-next-line no-console
  console.error('Firebase API key missing. Set VITE_FIREBASE_API_KEY in your .env or Vercel environment variables.')
  // Do not throw to allow the app to run in non-auth flows, but Firebase will error on auth attempts.
}

// Validate config early so developer gets a clear message if envs are missing
if (!firebaseConfig.apiKey || firebaseConfig.apiKey === 'YOUR_API_KEY') {
  // eslint-disable-next-line no-console
  console.error('Firebase API key missing. Set VITE_FIREBASE_API_KEY in your .env or Vercel environment variables.')
  // Do not throw to allow the app to run in non-auth flows, but Firebase will error on auth attempts.
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
export const storage = getStorage(app)
export default app
