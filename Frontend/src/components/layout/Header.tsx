import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LogOut, User, Settings, ChevronRight } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { ThemeToggle } from './ThemeToggle'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

interface HeaderProps {
  onMenuClick: () => void
}

const routeNames: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/profile': 'My Profile',
  '/staff': 'Staff Management',
  '/transactions': 'Transactions',
  '/attendance': 'Attendance',
  '/invoice': 'Invoices',
}

export function Header({ }: HeaderProps) {
  const { user, logout } = useAuth()
  const location = useLocation()

  const handleLogout = () => {
    logout()
  }

  const getUserInitials = (username: string) => {
    return username
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const currentRoute = routeNames[location.pathname] || 'Dashboard'

  return (
    <motion.header
      className="fixed top-0 right-0 z-40 border-b border-border/40 bg-background/80 backdrop-blur-xl"
      style={{ left: '17rem' }}
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
    >
      <div className="flex h-[4.5rem] items-center justify-between px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2">
          <nav className="flex items-center gap-1.5 text-sm">
            <span className="text-muted-foreground font-medium">Home</span>
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
            <span className="text-foreground font-semibold">{currentRoute}</span>
          </nav>
        </div>

        {/* Right side actions */}
        <div className="flex items-center gap-3">
          {/* Theme toggle */}
          <ThemeToggle />

          {/* User menu */}
          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-10 gap-3 px-2 hover:bg-muted/80 rounded-xl transition-all duration-300"
                >
                  <Avatar className="h-8 w-8 ring-2 ring-border/50 transition-all duration-300 hover:ring-accent/30">
                    <AvatarFallback className="bg-gradient-to-br from-accent/20 to-accent/5 text-accent text-sm font-semibold">
                      {getUserInitials(user.username)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden sm:flex flex-col items-start">
                    <span className="text-sm font-medium text-foreground">{user.username}</span>
                    <span className="text-xs text-muted-foreground capitalize">{user.role}</span>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-56 p-2 bg-popover/95 backdrop-blur-xl border-border/50 shadow-elevated-lg rounded-xl"
                align="end"
                forceMount
              >
                <DropdownMenuLabel className="font-normal px-2 py-1.5">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-semibold leading-none">{user.username}</p>
                    <p className="text-xs leading-none text-muted-foreground capitalize">
                      {user.role} Account
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="my-2 bg-border/50" />
                <DropdownMenuItem asChild className="cursor-pointer rounded-lg hover:bg-muted/80 transition-colors px-2 py-2">
                  <Link to="/profile" className="flex items-center w-full">
                    <User className="mr-3 h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Profile</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="cursor-pointer rounded-lg hover:bg-muted/80 transition-colors px-2 py-2">
                  <div className="flex items-center w-full">
                    <Settings className="mr-3 h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Settings</span>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="my-2 bg-border/50" />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="cursor-pointer rounded-lg text-rose-500 focus:text-rose-500 hover:bg-rose-500/10 transition-colors px-2 py-2"
                >
                  <LogOut className="mr-3 h-4 w-4" />
                  <span className="font-medium">Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </motion.header>
  )
}
