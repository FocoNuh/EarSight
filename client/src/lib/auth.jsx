import { useEffect, useMemo, useState } from 'react'
import { authRequest } from './auth-api'
import { AuthContext } from './auth-context'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    let active = true
    authRequest('/api/auth/me')
      .then(({ user: currentUser }) => {
        if (active) setUser(currentUser)
      })
      .catch((error) => {
        if (!active) return
        if (error.message !== 'Please log in to continue') setAuthError(error.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const userId = user?.id

  useEffect(() => {
    if (!userId) return undefined
    const intervalId = window.setInterval(() => {
      authRequest('/api/auth/me')
        .then(({ user: currentUser }) => setUser(currentUser))
        .catch((error) => {
          if (error.message === 'Please log in to continue') setUser(null)
          else setAuthError(error.message)
        })
    }, 60_000)
    return () => window.clearInterval(intervalId)
  }, [userId])

  const value = useMemo(() => ({
    user,
    loading,
    authError,
    async login(email, password) {
      setAuthError('')
      const { user: signedInUser } = await authRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      setUser(signedInUser)
    },
    async register(email, password) {
      setAuthError('')
      const { user: registeredUser } = await authRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      setUser(registeredUser)
    },
    async logout() {
      await authRequest('/api/auth/logout', { method: 'POST' })
      setUser(null)
    },
  }), [user, loading, authError])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
