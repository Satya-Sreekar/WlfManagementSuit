// User types
export interface User {
  id: number
  username: string
  role: 'admin' | 'staff'
}

// Staff types
export interface Staff {
  id: number
  name: string
  email: string
  position: string
  username: string
  department: string | null
  reportee: number | null
  phone?: string | null
}

// Department types
export interface Department {
  id: number
  name: string
}

export interface StaffFormData {
  name: string
  email: string
  department: number | null
  position: string
  username: string
  role?: 'admin' | 'staff'
  reportee?: number | null
  phone?: string | null
}

// Transaction types
export type TransactionType = 'Income' | 'Expense'

export interface Transaction {
  id: number
  type: TransactionType
  category: string
  amount: number
  date: string // ISO date string (YYYY-MM-DD)
  description: string
}

export interface TransactionFormData {
  type: TransactionType
  category: string
  amount: number
  date: string // ISO date string (YYYY-MM-DD)
  description?: string
}

export interface TransactionSummary {
  total_income: number
  total_expense: number
  balance: number
}

export interface TransactionPagination {
  page: number
  per_page: number
  total_entries: number
  total_pages: number
}

export interface TransactionListResponse {
  transactions: Transaction[]
  pagination: TransactionPagination
}

// Attendance types
export interface Attendance {
  id: number
  staff_id: number
  staff_name: string
  checkin_time: string | null // ISO datetime string
  checkout_time: string | null // ISO datetime string
}

// Invoice types (based on the /generate endpoint)
export interface InvoiceFormData {
  // Add invoice fields based on your invoice generation requirements
  [key: string]: any
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean
  data: T | null
  message: string
}

// Pagination types
export interface PaginationParams {
  page?: number
  per_page?: number
  sort_by?: string
  sort_order?: 'asc' | 'desc'
}

// Filter types
export interface AttendanceFilters {
  staff_id?: number
  date?: string // ISO date string (YYYY-MM-DD)
}

// Dashboard types
export interface DashboardTrend {
  value: number
  up: boolean
}

export interface DashboardStats {
  totalIncome: number
  totalExpenses: number
  balance: number
  totalStaff: number
  recentTransactions: Transaction[]
  trends: {
    income: DashboardTrend
    expenses: DashboardTrend
    balance: DashboardTrend
    staff: DashboardTrend
  }
}

