// Dynamically determine API base URL based on current hostname
// This allows the app to work on other devices on the network
function getApiBaseUrl(): string {
  // If explicitly set via environment variable, use that
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL
  }

  // Otherwise, use the local backend URL
  return 'http://localhost:5000'
}

export const API_BASE_URL = getApiBaseUrl()

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/login',
    LOGOUT: '/api/logout',
  },
  STAFF: {
    BASE: '/api/staff',
    BY_ID: (id: number | string) => `/api/staff/${id}`,
  },
  DEPARTMENTS: {
    BASE: '/api/departments',
    BY_ID: (id: number | string) => `/api/departments/${id}`,
  },
  TRANSACTIONS: {
    BASE: '/api/transactions',
    BY_ID: (id: number | string) => `/api/transactions/${id}`,
    SUMMARY: '/api/transactions/summary',
  },
  ATTENDANCE: {
    BASE: '/api/attendance',
    CHECKIN: (staffId: number | string) => `/api/attendance/checkin/${staffId}`,
    CHECKOUT: (staffId: number | string) => `/api/attendance/checkout/${staffId}`,
  },
  INVOICE: {
    GENERATE: '/generate',
    RECEIPT: '/reciept',
  },
} as const

