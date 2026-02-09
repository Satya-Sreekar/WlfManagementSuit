import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { Layout } from './components/layout/Layout'
import { Login } from './pages/Auth/Login'
import { Dashboard } from './pages/Dashboard/Dashboard'
import { StaffList } from './pages/Staff/StaffList'
import { StaffDetail } from './pages/Staff/StaffDetail'
import { StaffForm } from './pages/Staff/StaffForm'
import { TransactionList } from './pages/Transactions/TransactionList'
import { TransactionForm } from './pages/Transactions/TransactionForm'
import { ArrowLeft } from 'lucide-react'
import { Profile } from './pages/Profile/Profile'
import { Attendance } from './pages/Attendance/Attendance'
import { Departments } from './pages/Departments/Departments'

function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-grid-pattern opacity-30" />
        <motion.div
          className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full blur-3xl"
          style={{ background: 'radial-gradient(circle, hsl(var(--accent) / 0.1) 0%, transparent 70%)' }}
          animate={{ scale: [1, 1.1, 1], opacity: [0.4, 0.6, 0.4] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <motion.div
        className="text-center relative z-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
        >
          <h1 className="text-8xl sm:text-9xl font-display font-bold gradient-text-amber mb-4">
            404
          </h1>
        </motion.div>
        <h2 className="text-2xl font-display font-semibold mb-2">Page Not Found</h2>
        <p className="text-muted-foreground mb-8 max-w-md mx-auto">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-accent to-amber-600 text-accent-foreground font-semibold shadow-glow hover:shadow-glow-lg transition-all duration-300"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </motion.div>
      </motion.div>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Staff Routes */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Layout>
                <Profile />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff"
          element={
            <ProtectedRoute>
              <Layout>
                <StaffList />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff/new"
          element={
            <ProtectedRoute>
              <Layout>
                <StaffForm />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff/:id"
          element={
            <ProtectedRoute>
              <Layout>
                <StaffDetail />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff/:id/edit"
          element={
            <ProtectedRoute>
              <Layout>
                <StaffForm />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Transaction Routes */}
        <Route
          path="/transactions"
          element={
            <ProtectedRoute>
              <Layout>
                <TransactionList />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/transactions/new"
          element={
            <ProtectedRoute>
              <Layout>
                <TransactionForm />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/transactions/:id/edit"
          element={
            <ProtectedRoute>
              <Layout>
                <TransactionForm />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Attendance Route */}
        {/* Attendance Route */}
        <Route
          path="/attendance"
          element={
            <ProtectedRoute>
              <Layout>
                <Attendance />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Departments Route */}
        <Route
          path="/departments"
          element={
            <ProtectedRoute>
              <Layout>
                <Departments />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Invoice Routes */}
        {/* <Route
          path="/invoice"
          element={
            <ProtectedRoute>
              <Layout>
                <InvoiceList />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/invoice/new"
          element={
            <ProtectedRoute>
              <Layout>
                <InvoiceForm />
              </Layout>
            </ProtectedRoute>
          }
        /> */}

        {/* Default Route */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* 404 Route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
