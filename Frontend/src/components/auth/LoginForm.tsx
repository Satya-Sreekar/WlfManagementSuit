import { useState, FormEvent } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '@/hooks/useAuth'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { AlertCircle, User, Lock, ChevronDown, ArrowRight } from 'lucide-react'

interface LoginFormProps {
  onSuccess?: () => void
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const { login, isLoading } = useAuth()
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    role: 'admin' as 'admin' | 'staff',
  })
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)

    if (!formData.username || !formData.password) {
      setError('Please fill in all fields')
      return
    }

    try {
      await login(formData.username, formData.password, formData.role)
      // Wait a moment to ensure auth state is fully updated before redirecting
      setTimeout(() => {
        onSuccess?.()
      }, 100)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Please check your credentials.')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <label htmlFor="username" className="block text-sm font-medium text-foreground">
          Username
        </label>
        <div className="relative">
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground">
            <User className="h-[18px] w-[18px]" />
          </div>
          <Input
            id="username"
            type="text"
            value={formData.username}
            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
            className="h-12 pl-11 bg-muted/30 border-border/50 rounded-xl focus:border-accent focus:ring-accent/20 transition-all duration-300"
            placeholder="Enter your username"
            disabled={isLoading}
            autoComplete="username"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="password" className="block text-sm font-medium text-foreground">
          Password
        </label>
        <div className="relative">
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground">
            <Lock className="h-[18px] w-[18px]" />
          </div>
          <Input
            id="password"
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            className="h-12 pl-11 bg-muted/30 border-border/50 rounded-xl focus:border-accent focus:ring-accent/20 transition-all duration-300"
            placeholder="Enter your password"
            disabled={isLoading}
            autoComplete="current-password"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="role" className="block text-sm font-medium text-foreground">
          Role
        </label>
        <Select
          value={formData.role}
          onValueChange={(value) => setFormData({ ...formData, role: value as 'admin' | 'staff' })}
          disabled={isLoading}
        >
          <SelectTrigger className="h-12 bg-muted/30 border-border/50 rounded-xl focus:border-accent focus:ring-accent/20">
            <SelectValue placeholder="Select role" />
          </SelectTrigger>
          <SelectContent className="bg-popover/95 backdrop-blur-xl border-border/50 rounded-xl shadow-elevated-lg">
            <SelectItem value="admin" className="rounded-lg">Admin</SelectItem>
            <SelectItem value="staff" className="rounded-lg">Staff</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {error && (
        <motion.div 
          className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-500 text-sm flex items-center gap-3"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="w-8 h-8 rounded-lg bg-rose-500/10 flex items-center justify-center flex-shrink-0">
            <AlertCircle className="h-4 w-4" />
          </div>
          <span className="font-medium">{error}</span>
        </motion.div>
      )}

      <motion.div
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
      >
        <Button
          type="submit"
          disabled={isLoading}
          className="w-full h-12 bg-gradient-to-r from-accent to-amber-600 hover:from-accent/90 hover:to-amber-600/90 text-accent-foreground font-semibold rounded-xl shadow-glow hover:shadow-glow-lg transition-all duration-300"
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
              Signing in...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              Sign In
              <ArrowRight className="w-4 h-4" />
            </span>
          )}
        </Button>
      </motion.div>
    </form>
  )
}
