import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/common/Card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Clock, LogIn, LogOut } from 'lucide-react'
import api from '@/services/api'
import type { Attendance as AttendanceType, Staff } from '@/types'
import { API_ENDPOINTS } from '@/utils/constants'

export function Attendance() {
  const [attendance, setAttendance] = useState<AttendanceType[]>([])
  const [staff, setStaff] = useState<Staff[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filterStaffId, setFilterStaffId] = useState<string>('all')
  const [filterDate, setFilterDate] = useState<string>('')
  const [checkingIn, setCheckingIn] = useState<number | null>(null)
  const [checkingOut, setCheckingOut] = useState<number | null>(null)

  useEffect(() => {
    fetchStaff()
    fetchAttendance()
  }, [])

  useEffect(() => {
    fetchAttendance()
  }, [filterStaffId, filterDate])

  const fetchStaff = async () => {
    try {
      const response = await api.get(API_ENDPOINTS.STAFF.BASE)
      if (response.data.success) {
        setStaff(response.data.data)
      }
    } catch (err) {
      // Silently fail - staff list is optional
    }
  }

  const fetchAttendance = async () => {
    try {
      setLoading(true)
      const params: any = {}
      if (filterStaffId && filterStaffId !== 'all') params.staff_id = parseInt(filterStaffId)
      if (filterDate) params.date = filterDate

      const response = await api.get(API_ENDPOINTS.ATTENDANCE.BASE, { params })
      if (response.data.success) {
        setAttendance(response.data.data)
      } else {
        setError(response.data.message || 'Failed to fetch attendance')
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load attendance')
    } finally {
      setLoading(false)
    }
  }

  const handleCheckin = async (staffId: number) => {
    try {
      setCheckingIn(staffId)
      const response = await api.post(API_ENDPOINTS.ATTENDANCE.CHECKIN(staffId))
      if (response.data.success) {
        fetchAttendance()
      } else {
        setError(response.data.message || 'Failed to check in')
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to check in')
    } finally {
      setCheckingIn(null)
    }
  }

  const handleCheckout = async (staffId: number) => {
    try {
      setCheckingOut(staffId)
      const response = await api.post(API_ENDPOINTS.ATTENDANCE.CHECKOUT(staffId))
      if (response.data.success) {
        fetchAttendance()
      } else {
        setError(response.data.message || 'Failed to check out')
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to check out')
    } finally {
      setCheckingOut(null)
    }
  }

  const formatDateTime = (dateTime: string | null) => {
    if (!dateTime) return 'N/A'
    return new Date(dateTime).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Clock className="h-8 w-8" />
          Attendance
        </h1>
        <p className="text-muted-foreground">Track and manage staff attendance</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>Filter attendance records</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="staff-filter" className="text-sm font-medium">
                Staff Member
              </label>
              <Select value={filterStaffId} onValueChange={setFilterStaffId}>
                <SelectTrigger id="staff-filter">
                  <SelectValue placeholder="All Staff" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Staff</SelectItem>
                  {staff.map((s) => (
                    <SelectItem key={s.id} value={s.id.toString()}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label htmlFor="date-filter" className="text-sm font-medium">
                Date
              </label>
              <Input
                id="date-filter"
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {error && (
        <Card>
          <CardContent className="pt-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Attendance Records</CardTitle>
          <CardDescription>View and manage attendance entries</CardDescription>
        </CardHeader>
        <CardContent>
          {loading && attendance.length === 0 ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center space-x-4">
                  <Skeleton className="h-12 w-12 rounded-full" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-[250px]" />
                    <Skeleton className="h-4 w-[200px]" />
                  </div>
                </div>
              ))}
            </div>
          ) : attendance.length === 0 ? (
            <div className="flex items-center justify-center h-64 text-muted-foreground">
              No attendance records found
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Staff Member</TableHead>
                  <TableHead>Check-in</TableHead>
                  <TableHead>Check-out</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {attendance.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-medium">{record.staff_name}</TableCell>
                    <TableCell>{formatDateTime(record.checkin_time)}</TableCell>
                    <TableCell>
                      {record.checkout_time ? (
                        formatDateTime(record.checkout_time)
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {record.checkout_time ? (
                        <Badge variant="secondary" className="bg-red-500/10 text-red-600 dark:text-red-400">
                          Offline
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-green-500/10 text-green-600 dark:text-green-400">
                          Online
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {!record.checkout_time && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleCheckout(record.staff_id)}
                          disabled={checkingOut === record.staff_id}
                        >
                          <LogOut className="mr-2 h-4 w-4" />
                          {checkingOut === record.staff_id ? 'Checking out...' : 'Check Out'}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {staff.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LogIn className="h-5 w-5" />
              Quick Check-in
            </CardTitle>
            <CardDescription>Check in staff members</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {staff.map((staffMember) => (
                <Button
                  key={staffMember.id}
                  variant="outline"
                  onClick={() => handleCheckin(staffMember.id)}
                  disabled={checkingIn === staffMember.id}
                  className="justify-start"
                >
                  <LogIn className="mr-2 h-4 w-4" />
                  {checkingIn === staffMember.id ? 'Checking in...' : staffMember.name}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

