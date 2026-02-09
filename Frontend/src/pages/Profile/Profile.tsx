
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/hooks/useAuth'
import api from '@/services/api'
import { API_ENDPOINTS } from '@/utils/constants'
import type { Staff } from '@/types'
import {
    Mail,
    Briefcase,
    Building2,
    Phone,
    Hash,
    Calendar,
    Clock,
    ShieldAlert
} from 'lucide-react'

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
}

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.5
        }
    }
}

export function Profile() {
    const { user } = useAuth()
    const [staffDetails, setStaffDetails] = useState<Staff | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const fetchStaffDetails = async () => {
            if (!user) return

            try {
                setLoading(true)
                // Fetch all staff and filter by username since there's no "me" endpoint yet
                const response = await api.get(API_ENDPOINTS.STAFF.BASE)

                if (response.data.success) {
                    const allStaff: Staff[] = response.data.data
                    const currentStaff = allStaff.find(s => s.username === user.username)

                    if (currentStaff) {
                        setStaffDetails(currentStaff)
                    } else {
                        // This might happen for admin users who are not in the staff table
                        console.log('User not found in staff list')
                    }
                }
            } catch (err) {
                console.error('Failed to fetch profile details', err)
                setError('Could not load detailed profile information')
            } finally {
                setLoading(false)
            }
        }

        fetchStaffDetails()
    }, [user])

    if (!user) return null

    const getUserInitials = (name: string) => {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2)
    }

    // Use staff details if available, otherwise fallback to basic auth user info
    const displayName = staffDetails?.name || user.username
    const displayRole = staffDetails?.position || user.role
    const displayEmail = staffDetails?.email || 'No email associated'

    return (
        <motion.div
            className="max-w-4xl mx-auto space-y-8"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
        >
            <motion.div variants={itemVariants}>
                <h1 className="text-3xl font-display font-bold tracking-tight mb-2">My Profile</h1>
                <p className="text-muted-foreground">Manage your personal information and account settings</p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Main Profile Card */}
                <motion.div variants={itemVariants} className="md:col-span-2">
                    <Card className="h-full border-border/50 shadow-sm overflow-hidden">
                        <div className="h-32 bg-gradient-to-r from-accent/20 via-accent/10 to-background border-b border-border/50" />
                        <CardContent className="relative pt-0">
                            <div className="absolute -top-16 left-6">
                                <motion.div
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ delay: 0.2 }}
                                    className="p-1.5 bg-background rounded-full"
                                >
                                    <Avatar className="h-32 w-32 ring-4 ring-background shadow-xl">
                                        <AvatarFallback className="text-3xl font-bold bg-gradient-to-br from-accent/20 to-accent/5 text-accent">
                                            {getUserInitials(displayName)}
                                        </AvatarFallback>
                                    </Avatar>
                                </motion.div>
                            </div>

                            <div className="pt-20 space-y-6">
                                <div>
                                    <h2 className="text-2xl font-bold">{displayName}</h2>
                                    <div className="flex items-center gap-2 mt-1 text-muted-foreground">
                                        <Briefcase className="w-4 h-4" />
                                        <span>{displayRole}</span>
                                        <span>•</span>
                                        <Badge variant="secondary" className="capitalize">
                                            {user.role} Account
                                        </Badge>
                                    </div>
                                </div>

                                {loading ? (
                                    <div className="space-y-4">
                                        <Skeleton className="h-4 w-3/4" />
                                        <Skeleton className="h-4 w-1/2" />
                                    </div>
                                ) : (
                                    <div className="grid gap-6">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="space-y-1">
                                                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Email</label>
                                                <div className="flex items-center gap-2 text-foreground font-medium p-2 rounded-md hover:bg-muted/30 transition-colors">
                                                    <Mail className="w-4 h-4 text-accent" />
                                                    {displayEmail}
                                                </div>
                                            </div>

                                            <div className="space-y-1">
                                                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Department</label>
                                                <div className="flex items-center gap-2 text-foreground font-medium p-2 rounded-md hover:bg-muted/30 transition-colors">
                                                    <Building2 className="w-4 h-4 text-accent" />
                                                    {staffDetails?.department || 'Unassigned'}
                                                </div>
                                            </div>

                                            <div className="space-y-1">
                                                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Username</label>
                                                <div className="flex items-center gap-2 text-foreground font-medium p-2 rounded-md hover:bg-muted/30 transition-colors">
                                                    <Hash className="w-4 h-4 text-accent" />
                                                    {user.username}
                                                </div>
                                            </div>

                                            <div className="space-y-1">
                                                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Phone</label>
                                                <div className="flex items-center gap-2 text-foreground font-medium p-2 rounded-md hover:bg-muted/30 transition-colors">
                                                    <Phone className="w-4 h-4 text-accent" />
                                                    {staffDetails?.phone || 'Not provided'}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Sidebar / Stats Card */}
                <motion.div variants={itemVariants} className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Account Status</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between p-3 rounded-xl bg-green-500/10 border border-green-500/20 text-green-600">
                                <div className="flex items-center gap-3">
                                    <ShieldAlert className="w-5 h-5" />
                                    <span className="font-medium">Active</span>
                                </div>
                                <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Calendar className="w-4 h-4" />
                                    Joined: {new Date().toLocaleDateString()}
                                </div>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Clock className="w-4 h-4" />
                                    Last Login: Today
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {!staffDetails && !loading && (
                        <Card className="bg-amber-500/5 border-amber-500/20">
                            <CardContent className="pt-6">
                                <p className="text-sm text-amber-600/90 leading-relaxed">
                                    <strong>Note:</strong> Your account is not linked to a staff profile. Some details may be missing. Contact an administrator to link your account.
                                </p>
                            </CardContent>
                        </Card>
                    )}
                </motion.div>
            </div>
        </motion.div>
    )
}
