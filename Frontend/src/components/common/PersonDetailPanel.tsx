import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Staff } from '@/types'
import { cn } from '@/lib/utils'
import { X, Mail, Phone, User, ChevronUp, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface PersonDetailPanelProps {
    staff: Staff | null
    allStaff: Staff[]
    isOpen: boolean
    onClose: () => void
    onSelectPerson: (staff: Staff) => void
}

export function PersonDetailPanel({
    staff,
    allStaff,
    isOpen,
    onClose,
    onSelectPerson
}: PersonDetailPanelProps) {
    const panelRef = useRef<HTMLDivElement>(null)

    // Find manager (person this staff reports to)
    const manager = staff?.reportee
        ? allStaff.find(s => s.id === staff.reportee)
        : null

    // Find direct reports (people who report to this staff)
    const directReports = staff
        ? allStaff.filter(s => s.reportee === staff.id)
        : []

    // Generate initials from name
    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2)
    }

    // Generate a consistent color based on name
    const getAvatarColor = (name: string) => {
        const colors = [
            'from-amber-400 to-orange-500',
            'from-emerald-400 to-teal-500',
            'from-blue-400 to-indigo-500',
            'from-purple-400 to-pink-500',
            'from-rose-400 to-red-500',
            'from-cyan-400 to-blue-500',
        ]
        const index = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
        return colors[index % colors.length]
    }

    // Handle click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
                onClose()
            }
        }

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside)
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [isOpen, onClose])

    // Handle escape key
    useEffect(() => {
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose()
            }
        }

        if (isOpen) {
            document.addEventListener('keydown', handleEscape)
        }

        return () => {
            document.removeEventListener('keydown', handleEscape)
        }
    }, [isOpen, onClose])

    return (
        <AnimatePresence>
            {isOpen && staff && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        className="fixed inset-0 bg-background/60 backdrop-blur-sm z-40"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                    />

                    {/* Panel */}
                    <motion.div
                        ref={panelRef}
                        className={cn(
                            'fixed right-0 top-0 h-full w-full max-w-md z-50',
                            'bg-card/95 backdrop-blur-xl border-l border-border/50',
                            'shadow-elevated-lg overflow-hidden flex flex-col'
                        )}
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-6 border-b border-border/50">
                            <h2 className="text-lg font-display font-semibold">Staff Details</h2>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={onClose}
                                className="rounded-xl hover:bg-muted/50"
                            >
                                <X className="h-5 w-5" />
                            </Button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
                            {/* Profile Header */}
                            <div className="flex flex-col items-center text-center">
                                <div
                                    className={cn(
                                        'w-24 h-24 rounded-2xl flex items-center justify-center mb-4',
                                        'bg-gradient-to-br text-white font-bold text-2xl shadow-lg',
                                        getAvatarColor(staff.name)
                                    )}
                                >
                                    {getInitials(staff.name)}
                                </div>
                                <h3 className="text-xl font-display font-bold text-foreground">
                                    {staff.name}
                                </h3>
                                <p className="text-muted-foreground">{staff.position}</p>
                                {staff.department && (
                                    <span className="inline-block px-3 py-1 mt-2 text-sm font-medium rounded-full bg-accent/10 text-accent border border-accent/20">
                                        {staff.department}
                                    </span>
                                )}
                            </div>

                            {/* Contact Info */}
                            <div className="space-y-3">
                                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                                    Contact Information
                                </h4>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-border/30">
                                        <Mail className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm">{staff.email}</span>
                                    </div>
                                    {staff.phone && (
                                        <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-border/30">
                                            <Phone className="h-4 w-4 text-muted-foreground" />
                                            <span className="text-sm">{staff.phone}</span>
                                        </div>
                                    )}
                                    <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-border/30">
                                        <User className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm">@{staff.username}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Manager (Reports To) */}
                            {manager && (
                                <div className="space-y-3">
                                    <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                                        <ChevronUp className="h-4 w-4" />
                                        Reports To
                                    </h4>
                                    <motion.button
                                        onClick={() => onSelectPerson(manager)}
                                        className={cn(
                                            'w-full flex items-center gap-3 p-3 rounded-xl',
                                            'bg-muted/30 border border-border/30',
                                            'hover:bg-accent/10 hover:border-accent/30 transition-all',
                                            'text-left'
                                        )}
                                        whileHover={{ scale: 1.01 }}
                                        whileTap={{ scale: 0.99 }}
                                    >
                                        <div
                                            className={cn(
                                                'w-10 h-10 rounded-full flex items-center justify-center',
                                                'bg-gradient-to-br text-white font-semibold text-sm',
                                                getAvatarColor(manager.name)
                                            )}
                                        >
                                            {getInitials(manager.name)}
                                        </div>
                                        <div>
                                            <p className="font-medium text-sm">{manager.name}</p>
                                            <p className="text-xs text-muted-foreground">{manager.position}</p>
                                        </div>
                                    </motion.button>
                                </div>
                            )}

                            {/* Direct Reports */}
                            {directReports.length > 0 && (
                                <div className="space-y-3">
                                    <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                                        <ChevronDown className="h-4 w-4" />
                                        Direct Reports ({directReports.length})
                                    </h4>
                                    <div className="space-y-2">
                                        {directReports.map(report => (
                                            <motion.button
                                                key={report.id}
                                                onClick={() => onSelectPerson(report)}
                                                className={cn(
                                                    'w-full flex items-center gap-3 p-3 rounded-xl',
                                                    'bg-muted/30 border border-border/30',
                                                    'hover:bg-accent/10 hover:border-accent/30 transition-all',
                                                    'text-left'
                                                )}
                                                whileHover={{ scale: 1.01 }}
                                                whileTap={{ scale: 0.99 }}
                                            >
                                                <div
                                                    className={cn(
                                                        'w-10 h-10 rounded-full flex items-center justify-center',
                                                        'bg-gradient-to-br text-white font-semibold text-sm',
                                                        getAvatarColor(report.name)
                                                    )}
                                                >
                                                    {getInitials(report.name)}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-sm">{report.name}</p>
                                                    <p className="text-xs text-muted-foreground">{report.position}</p>
                                                </div>
                                            </motion.button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    )
}
