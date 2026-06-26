import { createContext, useContext, useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail,
} from 'firebase/auth'
import { auth } from '../firebase/config'
import { getUserProfile, upsertUserProfile } from '../firebase/firestore'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser)
      if (firebaseUser) {
        const p = await getUserProfile(firebaseUser.uid)
        setProfile(p)
      } else {
        setProfile(null)
      }
      setLoading(false)
    })
    return unsub
  }, [])

  const signup = async (email, password, displayName) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    await updateProfile(cred.user, { displayName })
    await upsertUserProfile(cred.user.uid, {
      displayName,
      email,
      currency: 'PHP',
      currencySymbol: '₱',
      monthStartDay: 1,
      notifications: { monthly: true, goalNearCompletion: true },
      createdAt: new Date().toISOString(),
    })
    const p = await getUserProfile(cred.user.uid)
    setProfile(p)
    return cred
  }

  const login = async (email, password) => {
  try {
    const cred = await signInWithEmailAndPassword(auth, email, password)
    const p = await getUserProfile(cred.user.uid)
    setProfile(p)
    return cred
  } catch (error) {
    console.error("LOGIN ERROR:", error.code, error.message)
    throw error
  }
}

  const logout = () => signOut(auth)

  const resetPassword = (email) => sendPasswordResetEmail(auth, email)

  const refreshProfile = async () => {
    if (user) {
      const p = await getUserProfile(user.uid)
      setProfile(p)
    }
  }

  const updateUserProfile = async (data) => {
    if (user) {
      await upsertUserProfile(user.uid, data)
      await refreshProfile()
    }
  }

  return (
    <AuthContext.Provider value={{
      user, profile, loading,
      signup, login, logout, resetPassword,
      refreshProfile, updateUserProfile,
    }}>
      {!loading && children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
