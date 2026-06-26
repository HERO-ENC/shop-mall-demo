import { useState, useCallback, useEffect, useMemo } from 'react'
import { AuthContext } from './AuthContext'
import {
  login as apiLogin,
  logout as apiLogout,
  getMe,
  getStoredUser,
  saveUser,
} from '../api/auth'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser())
  const [loading, setLoading] = useState(() => !!localStorage.getItem('token'))

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      setLoading(false)
      return
    }

    const controller = new AbortController()

    getMe()
      .then((data) => {
        if (controller.signal.aborted) return
        setUser(data)
        saveUser(data)
      })
      .catch(() => {
        if (controller.signal.aborted) return
        apiLogout()
        setUser(null)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [])

  const login = useCallback(async (credentials) => {
    const data = await apiLogin(credentials)
    setUser(data.data)
    return data
  }, [])

  const logout = useCallback(() => {
    apiLogout()
    setUser(null)
  }, [])

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      setUser(null)
      return null
    }

    try {
      const data = await getMe()
      setUser(data)
      saveUser(data)
      return data
    } catch {
      apiLogout()
      setUser(null)
      return null
    }
  }, [])

  const value = useMemo(
    () => ({ user, login, logout, refreshUser, loading }),
    [user, login, logout, refreshUser, loading]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
