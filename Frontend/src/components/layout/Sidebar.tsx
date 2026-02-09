import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  Users,
  Receipt,
  Calendar,
  FileText,
  Sparkles,
  Building2,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface NavItem {
  name: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

const navigation: NavItem[] = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Staff', href: '/staff', icon: Users },
  { name: 'Departments', href: '/departments', icon: Building2 },
  { name: 'Transactions', href: '/transactions', icon: Receipt },
  { name: 'Attendance', href: '/attendance', icon: Calendar },
  { name: 'Invoice', href: '/invoice', icon: FileText },
]

interface SidebarProps {
  isOpen?: boolean
  onClose?: () => void
  onOpenChange?: (open: boolean) => void
}

export function Sidebar({ }: SidebarProps) {
  const location = useLocation()

  const sidebarVariants = {
    hidden: { x: -20, opacity: 0 },
    visible: {
      x: 0,
      opacity: 1,
      transition: {
        duration: 0.4,
        ease: "easeInOut" as const,
        staggerChildren: 0.05,
      }
    }
  }

  const itemVariants = {
    hidden: { x: -10, opacity: 0 },
    visible: {
      x: 0,
      opacity: 1,
      transition: { duration: 0.3 }
    }
  }

  return (
    <motion.aside
      className="fixed inset-y-0 left-0 z-50 flex flex-col"
      style={{ width: '17rem' }}
      initial="hidden"
      animate="visible"
      variants={sidebarVariants}
    >
      {/* Sidebar background with glass effect */}
      <div className="absolute inset-0 bg-card/90 backdrop-blur-xl border-r border-border/50" />

      {/* Decorative accent line */}
      <div className="absolute top-0 right-0 bottom-0 w-px bg-gradient-to-b from-transparent via-accent/20 to-transparent" />

      <div className="relative flex flex-col h-full">
        {/* Logo/Header */}
        <motion.div
          className="p-6 pb-4"
          variants={itemVariants}
        >
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent to-amber-600 flex items-center justify-center shadow-glow">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div className="absolute -inset-1 rounded-xl bg-accent/20 blur-md -z-10" />
            </div>
            <div>
              <h1 className="text-lg font-display font-bold tracking-tight text-foreground">
                WLF ERP
              </h1>
              <p className="text-xs text-muted-foreground font-medium">Management Suite</p>
            </div>
          </div>
        </motion.div>

        {/* Divider */}
        <div className="mx-4 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

        {/* Navigation */}
        <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto scrollbar-thin">
          {navigation.map((item, index) => {
            const isActive = location.pathname === item.href || location.pathname.startsWith(item.href + '/')
            const Icon = item.icon

            return (
              <motion.div
                key={item.name}
                variants={itemVariants}
                custom={index}
              >
                <Link
                  to={item.href}
                  className={cn(
                    "group relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300",
                    "hover:bg-muted/80",
                    isActive
                      ? "bg-accent/10 text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {/* Active indicator */}
                  {isActive && (
                    <motion.div
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-accent rounded-r-full"
                      layoutId="activeIndicator"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}

                  {/* Icon container */}
                  <div className={cn(
                    "flex items-center justify-center w-9 h-9 rounded-lg transition-all duration-300",
                    isActive
                      ? "bg-accent/15 text-accent"
                      : "bg-muted/50 group-hover:bg-muted text-muted-foreground group-hover:text-foreground"
                  )}>
                    <Icon className="h-[18px] w-[18px]" />
                  </div>

                  {/* Label */}
                  <span className={cn(
                    "font-medium text-sm transition-colors duration-300",
                    isActive ? "text-foreground" : ""
                  )}>
                    {item.name}
                  </span>

                  {/* Active dot */}
                  {isActive && (
                    <motion.div
                      className="ml-auto w-1.5 h-1.5 rounded-full bg-accent"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.1 }}
                    />
                  )}
                </Link>
              </motion.div>
            )
          })}
        </nav>

        {/* Footer */}
        <motion.div
          className="p-4 border-t border-border/50"
          variants={itemVariants}
        >
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/30">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse-soft" />
            <span className="text-xs text-muted-foreground font-medium">System Online</span>
          </div>
        </motion.div>
      </div>
    </motion.aside>
  )
}
