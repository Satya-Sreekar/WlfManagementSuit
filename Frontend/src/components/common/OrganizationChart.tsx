import { useMemo } from 'react'
import { motion } from 'framer-motion'
import type { Staff } from '@/types'
import { StaffNode } from './StaffNode'
import { cn } from '@/lib/utils'

interface OrganizationChartProps {
    staff: Staff[]
    selectedStaffId?: number | null
    onSelectStaff: (staff: Staff) => void
}

interface TreeNode {
    staff: Staff
    children: TreeNode[]
}

export function OrganizationChart({
    staff,
    selectedStaffId,
    onSelectStaff
}: OrganizationChartProps) {
    // Build tree structure from flat staff list
    const tree = useMemo(() => {
        const staffMap = new Map<number, Staff>()
        const childrenMap = new Map<number, Staff[]>()
        const rootStaff: Staff[] = []

        // Index staff by id and group by reportee
        // NOTE: reportee = 0 or null means this person is a root node (no manager)
        staff.forEach(s => {
            staffMap.set(s.id, s)
            const reporteeId = s.reportee

            // If reportee is 0, null, or undefined, this is a root node
            if (!reporteeId || reporteeId === 0) {
                rootStaff.push(s)
            } else {
                if (!childrenMap.has(reporteeId)) {
                    childrenMap.set(reporteeId, [])
                }
                childrenMap.get(reporteeId)!.push(s)
            }
        })

        // Build tree recursively
        const buildTree = (parentId: number): TreeNode[] => {
            const children = childrenMap.get(parentId) || []
            return children.map(child => ({
                staff: child,
                children: buildTree(child.id)
            }))
        }

        // Build tree starting from root nodes
        return rootStaff.map(rootPerson => ({
            staff: rootPerson,
            children: buildTree(rootPerson.id)
        }))
    }, [staff])

    // Render a tree node and its children
    const renderNode = (node: TreeNode, depth: number = 0) => {
        const hasChildren = node.children.length > 0

        return (
            <div key={node.staff.id} className="org-chart-branch flex flex-col items-center">
                {/* Node */}
                <div className="relative">
                    <StaffNode
                        staff={node.staff}
                        isSelected={selectedStaffId === node.staff.id}
                        onClick={onSelectStaff}
                        hasChildren={hasChildren}
                    />
                </div>

                {/* Children */}
                {hasChildren && (
                    <div className="org-chart-children flex flex-col items-center mt-6">
                        {/* Vertical line down */}
                        <div className="org-chart-line-vertical w-0.5 h-6 bg-border/60" />

                        {/* Horizontal line connecting children */}
                        {node.children.length > 1 && (
                            <div className="org-chart-line-horizontal h-0.5 bg-border/60 self-stretch mx-auto"
                                style={{
                                    width: `calc(100% - 180px)`,
                                    marginLeft: '90px',
                                    marginRight: '90px'
                                }}
                            />
                        )}

                        {/* Children nodes */}
                        <div className="flex gap-8 justify-center">
                            {node.children.map((child) => (
                                <div key={child.staff.id} className="flex flex-col items-center">
                                    {/* Vertical line to child */}
                                    <div className="org-chart-line-vertical w-0.5 h-6 bg-border/60" />
                                    {renderNode(child, depth + 1)}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        )
    }

    // Handle empty state
    if (staff.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-center">
                <p className="text-muted-foreground">No staff members to display</p>
            </div>
        )
    }

    // Handle case where everyone has a reportee (circular or no root)
    if (tree.length === 0 && staff.length > 0) {
        // Fall back to showing all staff in a flat layout
        return (
            <motion.div
                className="org-chart-container overflow-x-auto p-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
            >
                <div className="flex flex-wrap gap-6 justify-center min-w-max">
                    {staff.map(s => (
                        <StaffNode
                            key={s.id}
                            staff={s}
                            isSelected={selectedStaffId === s.id}
                            onClick={onSelectStaff}
                            hasChildren={staff.some(other => other.reportee === s.id)}
                        />
                    ))}
                </div>
            </motion.div>
        )
    }

    return (
        <motion.div
            className={cn(
                'org-chart-container overflow-x-auto pb-8',
                'scrollbar-thin'
            )}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
        >
            <div className="flex flex-col items-center min-w-max px-8 py-6">
                {/* Multiple root nodes side by side */}
                {tree.length > 1 ? (
                    <div className="flex gap-12 justify-center">
                        {tree.map(node => renderNode(node))}
                    </div>
                ) : (
                    // Single root node
                    tree.map(node => renderNode(node))
                )}
            </div>
        </motion.div>
    )
}
