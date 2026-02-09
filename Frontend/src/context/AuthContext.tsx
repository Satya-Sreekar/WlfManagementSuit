import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import type { ReactNode } from 'react'
import type { User } from '@/types'
import { login as loginApi, logout as logoutApi, getStoredUser, getStoredToken, isAuthenticated as checkAuth } from '@/services/auth'

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (username: string, password: string, role: 'admin' | 'staff') => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Initialize auth state from localStorage
  useEffect(() => {
    const storedUser = getStoredUser()
    const hasToken = checkAuth()

    if (storedUser && hasToken) {
      setUser(storedUser as User)
    }
    setIsLoading(false)
  }, [])

  const login = useCallback(async (username: string, password: string, role: 'admin' | 'staff') => {
    setIsLoading(true)
    try {
      const response = await loginApi({ username, password, role })

      if (response.success && response.data) {
        // Set user state and ensure it's updated before resolving
        setUser(response.data.user as User)
        // Wait a tick to ensure state is updated
        await new Promise(resolve => setTimeout(resolve, 0))
      } else {
        throw new Error(response.message || 'Login failed')
      }
    } catch (error) {
      setIsLoading(false)
      throw error
    } finally {
      setIsLoading(false)
    }
  }, [])

  const logout = useCallback(async () => {
    await logoutApi()
    setUser(null)
  }, [])

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user && checkAuth(),
    isLoading,
    login,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}


