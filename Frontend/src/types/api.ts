// Re-export all types from index.ts
export * from './index'

// Additional API-specific types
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

export interface ApiError {
  success: false
  data: null
  message: string
}



