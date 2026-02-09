import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/common/Card'
import { Button } from '@/components/ui/button'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { Building2, Plus, Trash2 } from 'lucide-react'
import api from '@/services/api'
import type { Department } from '@/types'
import { API_ENDPOINTS } from '@/utils/constants'

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.05,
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
            duration: 0.4,
            ease: [0.4, 0, 0.2, 1] as const
        }
    }
}

export function Departments() {
    const [departments, setDepartments] = useState<Department[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [newDepartmentName, setNewDepartmentName] = useState('')
    const [creating, setCreating] = useState(false)
    const [deleteModalOpen, setDeleteModalOpen] = useState(false)
    const [departmentToDelete, setDepartmentToDelete] = useState<Department | null>(null)
    const [deleting, setDeleting] = useState(false)

    useEffect(() => {
        fetchDepartments()
    }, [])

    const fetchDepartments = async () => {
        try {
            setLoading(true)
            const response = await api.get(API_ENDPOINTS.DEPARTMENTS.BASE)
            if (response.data.success) {
                setDepartments(response.data.data)
            } else {
                setError(response.data.message || 'Failed to fetch departments')
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to load departments')
        } finally {
            setLoading(false)
        }
    }

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newDepartmentName.trim()) return

        try {
            setCreating(true)
            setError(null)
            const response = await api.post(API_ENDPOINTS.DEPARTMENTS.BASE, {
                name: newDepartmentName.trim()
            })
            if (response.data.success) {
                setDepartments([...departments, response.data.data])
                setNewDepartmentName('')
            } else {
                setError(response.data.message || 'Failed to create department')
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to create department')
        } finally {
            setCreating(false)
        }
    }

    const handleDelete = (department: Department) => {
        setDepartmentToDelete(department)
        setDeleteModalOpen(true)
    }

    const confirmDelete = async () => {
        if (!departmentToDelete) return

        try {
            setDeleting(true)
            const response = await api.delete(API_ENDPOINTS.DEPARTMENTS.BY_ID(departmentToDelete.id))
            if (response.data.success) {
                setDepartments(departments.filter((d) => d.id !== departmentToDelete.id))
                setDeleteModalOpen(false)
                setDepartmentToDelete(null)
            } else {
                setError(response.data.message || 'Failed to delete department')
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to delete department')
        } finally {
            setDeleting(false)
        }
    }

    return (
        <motion.div
            className="space-y-8"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
        >
            {/* Header */}
            <motion.div
                className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                variants={itemVariants}
            >
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center border border-accent/20">
                            <Building2 className="w-6 h-6 text-accent" />
                        </div>
                    </div>
                    <div>
                        <h1 className="text-3xl font-display font-bold tracking-tight">
                            Departments
                        </h1>
                        <p className="text-muted-foreground">
                            Manage your organization's departments
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* Error State */}
            {error && (
                <motion.div variants={itemVariants}>
                    <Card className="border-rose-500/20 bg-rose-500/5">
                        <CardContent className="pt-6">
                            <p className="text-rose-500 font-medium">{error}</p>
                        </CardContent>
                    </Card>
                </motion.div>
            )}

            {/* Main Content */}
            <motion.div variants={itemVariants}>
                <Card>
                    <CardHeader className="border-b border-border/50 pb-5">
                        <CardTitle>All Departments</CardTitle>
                        <CardDescription>View and manage departments in your organization.</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                        {loading ? (
                            <div className="space-y-4">
                                {[1, 2, 3, 4].map((i) => (
                                    <div key={i} className="flex items-center space-x-4 p-4 rounded-xl bg-muted/20">
                                        <div className="space-y-2 flex-1">
                                            <Skeleton className="h-4 w-[200px]" />
                                            <Skeleton className="h-3 w-[100px]" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-xl border border-border/50 overflow-hidden">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-muted/30 hover:bg-muted/30 border-b border-border/50">
                                            <TableHead className="font-semibold text-foreground">Department Name</TableHead>
                                            <TableHead className="font-semibold text-foreground">ID</TableHead>
                                            <TableHead className="text-right font-semibold text-foreground">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {departments.map((department, index) => (
                                            <motion.tr
                                                key={department.id}
                                                className="group hover:bg-muted/20 transition-colors border-b border-border/30 last:border-b-0"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: index * 0.03, duration: 0.3 }}
                                            >
                                                <TableCell className="font-medium">{department.name}</TableCell>
                                                <TableCell className="text-muted-foreground">{department.id}</TableCell>
                                                <TableCell className="text-right">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleDelete(department)}
                                                        className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity text-rose-500 hover:text-rose-600 hover:bg-rose-500/10"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </TableCell>
                                            </motion.tr>
                                        ))}
                                        {/* Add new department row */}
                                        <tr className="border-t border-border/30 bg-muted/10">
                                            <td colSpan={3} className="p-4">
                                                <form onSubmit={handleCreate} className="flex gap-3">
                                                    <input
                                                        type="text"
                                                        placeholder="Enter new department name..."
                                                        value={newDepartmentName}
                                                        onChange={(e) => setNewDepartmentName(e.target.value)}
                                                        className="flex-1 px-4 py-2 rounded-xl bg-background border border-border/50 focus:border-accent/50 focus:ring-2 focus:ring-accent/20 outline-none transition-all text-sm"
                                                    />
                                                    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                                                        <Button
                                                            type="submit"
                                                            variant="accent"
                                                            disabled={creating || !newDepartmentName.trim()}
                                                            className="gap-2"
                                                        >
                                                            <Plus className="h-4 w-4" />
                                                            {creating ? 'Adding...' : 'Add Department'}
                                                        </Button>
                                                    </motion.div>
                                                </form>
                                            </td>
                                        </tr>
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </motion.div>

            {/* Delete Modal */}
            {deleteModalOpen && (
                <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
                    <DialogContent className="bg-card/95 backdrop-blur-xl border-border/50 rounded-2xl shadow-elevated-lg">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-display">Delete Department</DialogTitle>
                            <DialogDescription className="text-muted-foreground">
                                Are you sure you want to delete <strong className="text-foreground">{departmentToDelete?.name}</strong>? This action cannot be undone.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="gap-2 sm:gap-0">
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setDeleteModalOpen(false)
                                    setDepartmentToDelete(null)
                                }}
                                className="rounded-xl"
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="destructive"
                                onClick={confirmDelete}
                                disabled={deleting}
                                className="rounded-xl"
                            >
                                {deleting ? 'Deleting...' : 'Delete'}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}
        </motion.div>
    )
}
