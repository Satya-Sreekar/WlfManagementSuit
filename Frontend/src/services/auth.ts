import api from './api'
import { API_ENDPOINTS } from '@/utils/constants'

export interface LoginCredentials {
  username: string
  password: string
  role: 'admin' | 'staff'
}

export interface LoginResponse {
  success: boolean
  data: {
    token: string
    user: {
      id: number
      username: string
      role: string
    }
  }
  message: string
}

export interface User {
  id: number
  username: string
  role: string
}

/**
 * Login user with credentials
 */
export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  const response = await api.post<LoginResponse>(API_ENDPOINTS.AUTH.LOGIN, credentials)

  if (response.data.success && response.data.data.token) {
    // Store token and user info
    localStorage.setItem('token', response.data.data.token)
    localStorage.setItem('user', JSON.stringify(response.data.data.user))
  }

  return response.data
}

/**
 * Logout user - Clear stored auth data and notify backend
 */
export async function logout(): Promise<void> {
  try {
    await api.post(API_ENDPOINTS.AUTH.LOGOUT)
  } catch (error) {
    console.error('Logout failed:', error)
  } finally {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }
}

/**
 * Get stored user from localStorage
 */
export function getStoredUser(): User | null {
  const userStr = localStorage.getItem('user')
  if (!userStr) return null

  try {
    return JSON.parse(userStr) as User
  } catch {
    return null
  }
}

/**
 * Get stored token from localStorage
 */
export function getStoredToken(): string | null {
  return localStorage.getItem('token')
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  return !!getStoredToken()
}



