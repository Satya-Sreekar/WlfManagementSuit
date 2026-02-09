import { motion } from 'framer-motion'
import type { Staff } from '@/types'
import { cn } from '@/lib/utils'

interface StaffNodeProps {
    staff: Staff
    isSelected?: boolean
    onClick: (staff: Staff) => void
    hasChildren?: boolean
}

export function StaffNode({ staff, isSelected, onClick, hasChildren }: StaffNodeProps) {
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

    return (
        <motion.div
            className={cn(
                'org-chart-node cursor-pointer',
                'bg-card/90 backdrop-blur-sm border border-border/50 rounded-xl',
                'p-4 min-w-[180px] max-w-[220px]',
                'shadow-elevated transition-all duration-300',
                'hover:shadow-elevated-lg hover:border-accent/30 hover:-translate-y-1',
                isSelected && 'ring-2 ring-accent border-accent/50 shadow-glow'
            )}
            onClick={() => onClick(staff)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
        >
            <div className="flex flex-col items-center text-center gap-3">
                {/* Avatar */}
                <div
                    className={cn(
                        'w-14 h-14 rounded-full flex items-center justify-center',
                        'bg-gradient-to-br text-white font-semibold text-lg shadow-md',
                        getAvatarColor(staff.name)
                    )}
                >
                    {getInitials(staff.name)}
                </div>

                {/* Info */}
                <div className="space-y-1">
                    <h4 className="font-semibold text-foreground text-sm leading-tight">
                        {staff.name}
                    </h4>
                    <p className="text-xs text-muted-foreground leading-tight">
                        {staff.position}
                    </p>
                    {staff.department && (
                        <span className="inline-block px-2 py-0.5 mt-1 text-[10px] font-medium rounded-full bg-accent/10 text-accent border border-accent/20">
                            {staff.department}
                        </span>
                    )}
                </div>

                {/* Children indicator */}
                {hasChildren && (
                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-accent shadow-glow-sm" />
                )}
            </div>
        </motion.div>
    )
}
