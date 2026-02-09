import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs'
import { Skeleton } from '../../components/ui/skeleton'
import api from '../../services/api'
import type { DashboardStats } from '../../types'
import { 
  DollarSign, 
  CreditCard, 
  Users, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight,
  BarChart3,
  FileText,
  Sparkles,
} from 'lucide-react'
import { formatCurrency } from '../../utils/format'
import { cn } from '../../lib/utils'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    }
  }
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.4, 0, 0.2, 1]
    }
  }
}

interface StatCardProps {
  title: string
  value: string | number
  icon: React.ComponentType<{ className?: string }>
  description: string
  trend: string
  trendUp: boolean
  color: string
  index: number
}

function StatCard({ title, value, icon: Icon, description, trend, trendUp, color, index }: StatCardProps) {
  return (
    <motion.div
      variants={itemVariants}
      className="group relative"
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <div className={cn(
        "relative overflow-hidden rounded-2xl border border-border/50 bg-card p-6",
        "shadow-elevated transition-all duration-300",
        "hover:shadow-elevated-lg hover:border-accent/20"
      )}>
        {/* Gradient accent line at top */}
        <div className={cn(
          "absolute top-0 left-0 right-0 h-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300",
          `bg-gradient-to-r ${color}`
        )} />
        
        {/* Background glow effect */}
        <div className={cn(
          "absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-50 transition-opacity duration-500",
          `bg-gradient-to-br ${color}`
        )} />
        
        <div className="relative">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-muted-foreground">{title}</span>
            <motion.div
              className={cn(
                "flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-300",
                "bg-muted/50 group-hover:scale-110"
              )}
              whileHover={{ rotate: 5 }}
            >
              <Icon className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors" />
            </motion.div>
          </div>
          
          {/* Value */}
          <motion.div 
            className="text-3xl font-display font-bold tracking-tight mb-3"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 * index + 0.3, duration: 0.4 }}
          >
            {value}
          </motion.div>
          
          {/* Trend indicator */}
          <div className="flex items-center gap-2">
            <div className={cn(
              "flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-md",
              trendUp 
                ? "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10" 
                : "text-rose-600 dark:text-rose-400 bg-rose-500/10"
            )}>
              {trendUp ? (
                <ArrowUpRight className="h-3 w-3" />
              ) : (
                <ArrowDownRight className="h-3 w-3" />
              )}
              {trend}
            </div>
            <span className="text-xs text-muted-foreground">vs last month</span>
          </div>
          
          {/* Description */}
          <p className="text-xs text-muted-foreground mt-3">{description}</p>
        </div>
      </div>
    </motion.div>
  )
}

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true)
      setError('')
      try {
        const response = await api.get('/api/dashboard/stats')
        if (response.data.success) {
          const dashboardData = response.data.data
          
          // Ensure trends object exists, provide defaults if missing
          if (!dashboardData.trends) {
            dashboardData.trends = {
              income: { value: 0, up: true },
              expenses: { value: 0, up: false },
              balance: { value: 0, up: true },
              staff: { value: 0, up: true }
            }
          }
          
          setStats(dashboardData)
        } else {
          setError(response.data.message || 'Failed to fetch dashboard statistics')
        }
      } catch (err: any) {
        const errorMessage = err.response?.data?.message || 'Failed to fetch dashboard statistics'
        setError(errorMessage)
        // Ensure stats remain null on error to prevent showing placeholder data
        setStats(null)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="space-y-3">
          <Skeleton className="h-10 w-72" />
          <Skeleton className="h-5 w-96" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="rounded-2xl border border-border/50 bg-card p-6">
              <div className="flex items-center justify-between mb-4">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-10 rounded-xl" />
              </div>
              <Skeleton className="h-9 w-32 mb-3" />
              <Skeleton className="h-6 w-24 mb-3" />
              <Skeleton className="h-3 w-40" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <motion.div 
        className="rounded-2xl border border-border/50 bg-card p-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex flex-col items-center justify-center h-32 text-center">
          <div className="w-12 h-12 rounded-full bg-rose-500/10 flex items-center justify-center mb-3">
            <span className="text-2xl">⚠️</span>
          </div>
          <p className="text-rose-500 font-medium">{error}</p>
          <p className="text-sm text-muted-foreground mt-1">Please try refreshing the page</p>
        </div>
      </motion.div>
    )
  }

  if (!stats) return null

  // Format trend values with safety checks
  const formatTrend = (trend: { value: number; up: boolean } | undefined, isPercentage: boolean = true) => {
    if (!trend) {
      return isPercentage ? '0.0%' : '0'
    }
    const sign = trend.value >= 0 ? '+' : ''
    if (isPercentage) {
      return `${sign}${trend.value.toFixed(1)}%`
    } else {
      return `${sign}${trend.value}`
    }
  }

  // Ensure trends exist with defaults
  const trends = stats.trends || {
    income: { value: 0, up: true },
    expenses: { value: 0, up: false },
    balance: { value: 0, up: true },
    staff: { value: 0, up: true }
  }

  const statCards = [
    {
      title: 'Total Income',
      value: formatCurrency(stats.totalIncome),
      icon: DollarSign,
      description: 'Total revenue this period',
      color: 'from-emerald-400 to-emerald-600',
      trend: formatTrend(trends.income),
      trendUp: trends.income?.up ?? true,
    },
    {
      title: 'Total Expenses',
      value: formatCurrency(stats.totalExpenses),
      icon: CreditCard,
      description: 'Total expenses recorded',
      color: 'from-rose-400 to-rose-600',
      trend: formatTrend(trends.expenses),
      trendUp: trends.expenses?.up ?? false,
    },
    {
      title: 'Net Balance',
      value: formatCurrency(stats.balance),
      icon: TrendingUp,
      description: 'Current net balance',
      color: stats.balance >= 0 ? 'from-amber-400 to-amber-600' : 'from-rose-400 to-rose-600',
      trend: formatTrend(trends.balance),
      trendUp: trends.balance?.up ?? (stats.balance >= 0),
    },
    {
      title: 'Total Staff',
      value: stats.totalStaff.toString(),
      icon: Users,
      description: 'Active team members',
      color: 'from-blue-400 to-blue-600',
      trend: formatTrend(trends.staff, false),
      trendUp: trends.staff?.up ?? true,
    },
  ]

  return (
    <motion.div 
      className="space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="space-y-2">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center border border-accent/20">
                <Sparkles className="w-6 h-6 text-accent" />
              </div>
            </div>
            <div>
              <h1 className="text-3xl font-display font-bold tracking-tight">
                Dashboard
              </h1>
              <p className="text-muted-foreground">
                Welcome back! Here's your business overview.
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <motion.div variants={itemVariants}>
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="inline-flex h-11 items-center justify-center rounded-xl bg-muted/50 p-1.5 text-muted-foreground border border-border/50">
            <TabsTrigger 
              value="overview" 
              className="inline-flex items-center justify-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="analytics"
              className="inline-flex items-center justify-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
            >
              Analytics
            </TabsTrigger>
            <TabsTrigger 
              value="reports"
              className="inline-flex items-center justify-center whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
            >
              Reports
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="space-y-6">
            <motion.div 
              className="grid gap-6 md:grid-cols-2 lg:grid-cols-4"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {statCards.map((stat, index) => (
                <StatCard
                  key={stat.title}
                  {...stat}
                  index={index}
                />
              ))}
            </motion.div>
          </TabsContent>
          
          <TabsContent value="analytics" className="space-y-4">
            <motion.div 
              className="rounded-2xl border border-border/50 bg-card overflow-hidden"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="border-b border-border/50 p-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center">
                    <BarChart3 className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="text-lg font-display font-semibold">Analytics</h3>
                    <p className="text-sm text-muted-foreground">Detailed insights and trends</p>
                  </div>
                </div>
              </div>
              <div className="p-12 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mb-4">
                  <BarChart3 className="w-8 h-8 text-muted-foreground" />
                </div>
                <h4 className="text-lg font-semibold mb-2">Coming Soon</h4>
                <p className="text-sm text-muted-foreground max-w-sm">
                  Advanced analytics and data visualization features are being developed.
                </p>
              </div>
            </motion.div>
          </TabsContent>
          
          <TabsContent value="reports" className="space-y-4">
            <motion.div 
              className="rounded-2xl border border-border/50 bg-card overflow-hidden"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="border-b border-border/50 p-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="text-lg font-display font-semibold">Reports</h3>
                    <p className="text-sm text-muted-foreground">Generate and export reports</p>
                  </div>
                </div>
              </div>
              <div className="p-12 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mb-4">
                  <FileText className="w-8 h-8 text-muted-foreground" />
                </div>
                <h4 className="text-lg font-semibold mb-2">Coming Soon</h4>
                <p className="text-sm text-muted-foreground max-w-sm">
                  Report generation and export functionality is in development.
                </p>
              </div>
            </motion.div>
          </TabsContent>
        </Tabs>
      </motion.div>
    </motion.div>
  )
}
