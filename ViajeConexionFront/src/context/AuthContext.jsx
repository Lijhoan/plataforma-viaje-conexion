import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import api from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('viaje_token') || '')
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('viaje_user')
    return stored ? JSON.parse(stored) : null
  })
  const [loading, setLoading] = useState(Boolean(token))

  useEffect(() => {
    if (token) {
      localStorage.setItem('viaje_token', token)
    } else {
      localStorage.removeItem('viaje_token')
    }
  }, [token])

  useEffect(() => {
    if (user) {
      localStorage.setItem('viaje_user', JSON.stringify(user))
    } else {
      localStorage.removeItem('viaje_user')
    }
  }, [user])

  useEffect(() => {
    let isMounted = true

    const loadSession = async () => {
      if (!token) {
        setLoading(false)
        return
      }

      try {
        const { data } = await api.get('/api/auth/perfil')
        if (isMounted) {
          setUser(data)
        }
      } catch {
        if (isMounted) {
          setToken('')
          setUser(null)
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadSession()

    return () => {
      isMounted = false
    }
  }, [token])

  const login = async (email, password) => {
    const { data } = await api.post('/api/auth/login', { email, password })
    setToken(data.token)
    setUser(data.user)
    return data.user
  }

  const register = async (payload) => {
    const { data } = await api.post('/api/auth/register', payload)
    setToken(data.token)
    setUser(data.user)
    return data.user
  }

  const logout = () => {
    setToken('')
    setUser(null)
  }

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      logout,
      refreshSession: async () => {
        const { data } = await api.get('/api/auth/perfil')
        setUser(data)
        return data
      },
    }),
    [token, user, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider')
  }
  return context
}