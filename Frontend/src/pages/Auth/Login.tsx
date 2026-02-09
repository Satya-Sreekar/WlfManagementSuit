import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '@/hooks/useAuth'
import { LoginForm } from '@/components/auth/LoginForm'
import { Sparkles, Shield, Zap, Lock } from 'lucide-react'

const features = [
  { icon: Shield, label: 'Secure Access' },
  { icon: Zap, label: 'Fast Performance' },
  { icon: Lock, label: 'Data Protected' },
]

export function Login() {
  const { isAuthenticated, isLoading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate('/dashboard', { replace: true })
    }
  }, [isAuthenticated, isLoading, navigate])

  const handleLoginSuccess = () => {
    navigate('/dashboard', { replace: true })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center animate-pulse">
            <Sparkles className="w-6 h-6 text-accent" />
          </div>
          <p className="text-muted-foreground font-medium">Loading...</p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex bg-background overflow-hidden">
      {/* Left Panel - Branding */}
      <motion.div
        className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-foreground/[0.03] to-transparent"
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
      >
        {/* Background effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-grid-pattern opacity-30" />
          <motion.div
            className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full blur-3xl"
            style={{ background: 'radial-gradient(circle, hsl(var(--accent) / 0.15) 0%, transparent 70%)' }}
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] rounded-full blur-3xl"
            style={{ background: 'radial-gradient(circle, hsl(var(--accent) / 0.1) 0%, transparent 70%)' }}
            animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          />
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center px-12 xl:px-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            {/* Logo */}
            <div className="flex items-center gap-3 mb-12">
              <div className="relative">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent to-amber-600 flex items-center justify-center shadow-glow">
                  <Sparkles className="w-7 h-7 text-white" />
                </div>
                <div className="absolute -inset-2 rounded-2xl bg-accent/20 blur-xl -z-10" />
              </div>
              <div>
                <h1 className="text-2xl font-display font-bold tracking-tight">WLF ERP</h1>
                <p className="text-sm text-muted-foreground">Management Suite</p>
              </div>
            </div>

            {/* Headline */}
            <h2 className="text-4xl xl:text-5xl font-display font-bold tracking-tight leading-tight mb-6">
              Streamline your
              <br />
              <span className="gradient-text-amber">business operations</span>
            </h2>

            <p className="text-lg text-muted-foreground max-w-md mb-10 leading-relaxed">
              Powerful tools to manage your team, track transactions, and grow your enterprise with confidence.
            </p>

            {/* Features */}
            <div className="flex flex-wrap gap-4">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + index * 0.1, duration: 0.4 }}
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted/50 border border-border/50"
                >
                  <feature.icon className="w-4 h-4 text-accent" />
                  <span className="text-sm font-medium text-muted-foreground">{feature.label}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Bottom decoration */}
        <div className="absolute bottom-8 left-12 xl:left-20">
          <p className="text-xs text-muted-foreground/60">
            © 2025 <a href="https://1WLF.com" target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">1WLF</a>. All rights reserved.
          </p>
        </div>
      </motion.div>

      {/* Right Panel - Login Form */}
      <motion.div
        className="flex-1 flex items-center justify-center p-6 sm:p-12"
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
      >
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <motion.div
            className="lg:hidden text-center mb-10"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.4 }}
          >
            <div className="inline-flex items-center gap-3 mb-2">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent to-amber-600 flex items-center justify-center shadow-glow">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
            </div>
            <h1 className="text-2xl font-display font-bold tracking-tight">WLF ERP</h1>
          </motion.div>

          {/* Form Card */}
          <motion.div
            className="relative"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            {/* Card glow effect */}
            <div className="absolute -inset-1 bg-gradient-to-r from-accent/20 via-transparent to-accent/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            <div className="relative bg-card border border-border/50 rounded-2xl p-8 sm:p-10 shadow-elevated">
              {/* Header */}
              <div className="text-center mb-8">
                <h2 className="text-2xl font-display font-bold tracking-tight mb-2">
                  Welcome back
                </h2>
                <p className="text-muted-foreground">
                  Sign in to continue to your account
                </p>
              </div>

              {/* Login Form */}
              <LoginForm onSuccess={handleLoginSuccess} />

              {/* Footer */}
              <div className="mt-8 pt-6 border-t border-border/50 text-center">
                <p className="text-xs text-muted-foreground">
                  Protected by enterprise-grade security
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  )
}
