import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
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
import { Badge } from '@/components/ui/badge'
import { MoreHorizontal, Pencil, Trash2, Eye, Plus, Users, TableIcon, Network } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import api from '@/services/api'
import type { Staff } from '@/types'
import { API_ENDPOINTS } from '@/utils/constants'
import { cn } from '@/lib/utils'
import { OrganizationChart } from '@/components/common/OrganizationChart'
import { PersonDetailPanel } from '@/components/common/PersonDetailPanel'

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
      ease: [0.4, 0, 0.2, 1]
    }
  }
}

export function StaffList() {
  const navigate = useNavigate()
  const [staff, setStaff] = useState<Staff[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [staffToDelete, setStaffToDelete] = useState<Staff | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [viewMode, setViewMode] = useState<'table' | 'chart'>('table')
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null)

  useEffect(() => {
    fetchStaff()
  }, [])

  const fetchStaff = async () => {
    try {
      setLoading(true)
      const response = await api.get(API_ENDPOINTS.STAFF.BASE)
      if (response.data.success) {
        setStaff(response.data.data)
      } else {
        setError(response.data.message || 'Failed to fetch staff')
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load staff')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = (staffMember: Staff) => {
    setStaffToDelete(staffMember)
    setDeleteModalOpen(true)
  }

  const confirmDelete = async () => {
    if (!staffToDelete) return

    try {
      setDeleting(true)
      const response = await api.delete(API_ENDPOINTS.STAFF.BY_ID(staffToDelete.id))
      if (response.data.success) {
        setStaff(staff.filter((s) => s.id !== staffToDelete.id))
        setDeleteModalOpen(false)
        setStaffToDelete(null)
      } else {
        setError(response.data.message || 'Failed to delete staff')
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete staff')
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
              <Users className="w-6 h-6 text-accent" />
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold tracking-tight">
              Staff Management
            </h1>
            <p className="text-muted-foreground">
              View and manage your team members
            </p>
          </div>
        </div>
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Button
            onClick={() => navigate('/staff/new')}
            variant="accent"
            className="w-full sm:w-auto"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Staff
          </Button>
        </motion.div>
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
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <CardTitle>Staff Members</CardTitle>
                <CardDescription>A comprehensive list of all staff members in your organization.</CardDescription>
              </div>
              {/* View Toggle */}
              <div className="flex items-center gap-1 p-1 bg-muted/30 rounded-xl border border-border/30">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setViewMode('table')}
                  className={cn(
                    'rounded-lg px-3 h-8 gap-2 transition-all',
                    viewMode === 'table'
                      ? 'bg-card shadow-sm text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <TableIcon className="h-4 w-4" />
                  <span className="hidden sm:inline">Table</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setViewMode('chart')}
                  className={cn(
                    'rounded-lg px-3 h-8 gap-2 transition-all',
                    viewMode === 'chart'
                      ? 'bg-card shadow-sm text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Network className="h-4 w-4" />
                  <span className="hidden sm:inline">Org Chart</span>
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex items-center space-x-4 p-4 rounded-xl bg-muted/20">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-[250px]" />
                      <Skeleton className="h-3 w-[200px]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : staff.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mb-4">
                  <Users className="w-8 h-8 text-muted-foreground" />
                </div>
                <h4 className="text-lg font-semibold mb-2">No staff members yet</h4>
                <p className="text-sm text-muted-foreground max-w-sm mb-4">
                  Get started by adding your first team member to the organization.
                </p>
                <Button onClick={() => navigate('/staff/new')} variant="accent" size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Add First Staff
                </Button>
              </div>
            ) : viewMode === 'table' ? (
              <div className="rounded-xl border border-border/50 overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30 hover:bg-muted/30 border-b border-border/50">
                      <TableHead className="font-semibold text-foreground">Name</TableHead>
                      <TableHead className="font-semibold text-foreground">Position</TableHead>
                      <TableHead className="font-semibold text-foreground">Email</TableHead>
                      <TableHead className="font-semibold text-foreground">Department</TableHead>
                      <TableHead className="text-right font-semibold text-foreground">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {staff.map((staffMember, index) => (
                      <motion.tr
                        key={staffMember.id}
                        className="group hover:bg-muted/20 transition-colors cursor-pointer border-b border-border/30 last:border-b-0"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.03, duration: 0.3 }}
                        onClick={() => setSelectedStaff(staffMember)}
                      >
                        <TableCell className="font-medium">{staffMember.name}</TableCell>
                        <TableCell className="text-muted-foreground">{staffMember.position}</TableCell>
                        <TableCell className="text-muted-foreground">{staffMember.email}</TableCell>
                        <TableCell>
                          {staffMember.department ? (
                            <Badge
                              variant="secondary"
                              className="bg-accent/10 text-accent border-accent/20 font-medium"
                            >
                              {staffMember.department}
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="end"
                              className="w-48 bg-popover/95 backdrop-blur-xl border-border/50 rounded-xl shadow-elevated-lg p-1.5"
                            >
                              <DropdownMenuItem
                                onClick={() => navigate(`/staff/${staffMember.id}`)}
                                className="rounded-lg px-3 py-2 cursor-pointer"
                              >
                                <Eye className="mr-2 h-4 w-4 text-muted-foreground" />
                                <span className="font-medium">View</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => navigate(`/staff/${staffMember.id}/edit`)}
                                className="rounded-lg px-3 py-2 cursor-pointer"
                              >
                                <Pencil className="mr-2 h-4 w-4 text-muted-foreground" />
                                <span className="font-medium">Edit</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDelete(staffMember)}
                                className="rounded-lg px-3 py-2 cursor-pointer text-rose-500 focus:text-rose-500 hover:bg-rose-500/10"
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                <span className="font-medium">Delete</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </motion.tr>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              /* Organization Chart View */
              <OrganizationChart
                staff={staff}
                selectedStaffId={selectedStaff?.id}
                onSelectStaff={setSelectedStaff}
              />
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Delete Modal */}
      {deleteModalOpen && (
        <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
          <DialogContent className="bg-card/95 backdrop-blur-xl border-border/50 rounded-2xl shadow-elevated-lg">
            <DialogHeader>
              <DialogTitle className="text-xl font-display">Delete Staff Member</DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Are you sure you want to delete <strong className="text-foreground">{staffToDelete?.name}</strong>? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                variant="outline"
                onClick={() => {
                  setDeleteModalOpen(false)
                  setStaffToDelete(null)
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

      {/* Person Detail Panel */}
      <PersonDetailPanel
        staff={selectedStaff}
        allStaff={staff}
        isOpen={selectedStaff !== null}
        onClose={() => setSelectedStaff(null)}
        onSelectPerson={setSelectedStaff}
      />
    </motion.div>
  )
}
