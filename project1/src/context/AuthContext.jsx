import React, { createContext, useContext, useState, useEffect } from 'react'
import { auth, db } from '../services/firebase'
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth'
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth'
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [userProfile, setUserProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u)
      if (u) {
        const ref = doc(db, 'users', u.uid)
        const snap = await getDoc(ref)
        setUserProfile(snap.exists() ? snap.data() : null)
      } else {
        setUserProfile(null)
      }
      setLoading(false)
    })
    return () => unsub()
  }, [])

  const createUserProfile = async (uid, data) => {
    const ref = doc(db, 'users', uid)
    await setDoc(ref, { ...data, uid, updatedAt: serverTimestamp() }, { merge: true })
    setUserProfile({ ...data, uid })
  }

  const signup = async (email, password, role = 'customer', profile = {}) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    await createUserProfile(cred.user.uid, { email, role, ...profile, createdAt: serverTimestamp() })
    return cred
  }

  const login = async (email, password) => {
    const cred = await signInWithEmailAndPassword(auth, email, password)
    const ref = doc(db, 'users', cred.user.uid)
    const snap = await getDoc(ref)
    const profile = snap.exists() ? snap.data() : null
    setUserProfile(profile)
    return { ...cred, profile }
  }
  const logout = () => signOut(auth)

  const signInWithGoogle = async (role = 'customer') => {
    const provider = new GoogleAuthProvider()
    const result = await signInWithPopup(auth, provider)
    const u = result.user
    const ref = doc(db, 'users', u.uid)
    const snap = await getDoc(ref)
    const isNew = !snap.exists()
    const profileData = {
      uid: u.uid,
      email: u.email || '',
      name: u.displayName || '',
      profilePhoto: u.photoURL || '',
      role: isNew ? role : snap.data()?.role || role,
      updatedAt: serverTimestamp()
    }

    if (isNew) {
      await setDoc(ref, { ...profileData, createdAt: serverTimestamp() })
      setUserProfile(profileData)
    } else {
      await setDoc(ref, profileData, { merge: true })
      setUserProfile({ ...profileData, role: snap.data()?.role || role })
    }

    return { user: u, isNew, profile: profileData }
  }

  const updateUserProfile = async (uid, data) => {
    const ref = doc(db, 'users', uid)
    await setDoc(ref, { ...data, updatedAt: serverTimestamp() }, { merge: true })
    const snap = await getDoc(ref)
    setUserProfile(snap.exists() ? snap.data() : null)
  }

  return (
    <AuthContext.Provider value={{ user, userProfile, loading, signup, login, logout, signInWithGoogle, createUserProfile, updateUserProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
