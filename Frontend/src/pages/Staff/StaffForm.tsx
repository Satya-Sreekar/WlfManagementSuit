import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/common/Card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/common/Input'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import api from '@/services/api'
import type { StaffFormData, Staff } from '@/types'
import { API_ENDPOINTS } from '@/utils/constants'

interface Department {
  id: number
  name: string
}

export function StaffForm() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const isEdit = !!id

  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [departments, setDepartments] = useState<Department[]>([])
  const [staffList, setStaffList] = useState<Staff[]>([])
  const [loadingOptions, setLoadingOptions] = useState(true)
  const [formData, setFormData] = useState<StaffFormData>({
    name: '',
    email: '',
    department: null,
    position: '',
    username: '',
    role: 'staff',
    reportee: null,
    phone: null,
  })

  useEffect(() => {
    const loadData = async () => {
      await fetchOptions()
      if (isEdit && id) {
        await fetchStaff()
      }
    }
    loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const fetchOptions = async () => {
    try {
      setLoadingOptions(true)
      const [deptResponse, staffResponse] = await Promise.all([
        api.get(API_ENDPOINTS.DEPARTMENTS.BASE),
        api.get(API_ENDPOINTS.STAFF.BASE),
      ])

      if (deptResponse.data.success) {
        setDepartments(deptResponse.data.data)
      }

      if (staffResponse.data.success) {
        // Filter out the current staff member if editing
        let staff = staffResponse.data.data
        if (isEdit && id) {
          staff = staff.filter((s: Staff) => s.id !== parseInt(id))
        }
        setStaffList(staff)
      }
    } catch (err: any) {
      console.error('Failed to fetch options:', err)
    } finally {
      setLoadingOptions(false)
    }
  }

  const fetchStaff = async () => {
    try {
      setLoading(true)
      const response = await api.get(API_ENDPOINTS.STAFF.BY_ID(id!))
      if (response.data.success) {
        const staff = response.data.data
        setFormData({
          name: staff.name || '',
          email: staff.email || '',
          department: staff.department ? (typeof staff.department === 'string' ? parseInt(staff.department) : Number(staff.department)) : null,
          position: staff.position || '',
          username: staff.username || '',
          role: (staff.role as 'admin' | 'staff') || 'staff',
          reportee: staff.reportee || null,
          phone: staff.phone || null,
        })
      } else {
        setError(response.data.message || 'Failed to fetch staff')
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load staff')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)

    try {
      const payload = {
        ...formData,
        department: formData.department || null,
        reportee: formData.reportee || null,
        phone: formData.phone || null,
      }

      if (isEdit) {
        const response = await api.put(API_ENDPOINTS.STAFF.BY_ID(id!), payload)
        if (response.data.success) {
          navigate('/staff')
        } else {
          setError(response.data.message || 'Failed to update staff')
        }
      } else {
        const response = await api.post(API_ENDPOINTS.STAFF.BASE, payload)
        if (response.data.success) {
          navigate('/staff')
        } else {
          setError(response.data.message || 'Failed to create staff')
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save staff')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner />
      </div>
    )
  }

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-2xl mx-auto animate-fade-in">
      <div className="animate-fade-in-up">
        <h1 className="text-2xl sm:text-3xl font-bold gradient-text mb-2">
          {isEdit ? 'Edit Staff Member' : 'Add New Staff Member'}
        </h1>
        <p className="text-muted-foreground">
          {isEdit ? 'Update staff member information' : 'Create a new staff member'}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Staff Information</CardTitle>
          <CardDescription>Enter the staff member's details</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/50">
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-foreground mb-1">
                  Name *
                </label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1">
                  Email *
                </label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>

              <div>
                <label htmlFor="username" className="block text-sm font-medium text-foreground mb-1">
                  Username *
                </label>
                <Input
                  id="username"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  required
                />
              </div>

              <div>
                <label htmlFor="position" className="block text-sm font-medium text-foreground mb-1">
                  Position *
                </label>
                <Input
                  id="position"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  required
                />
              </div>

              <div>
                <label htmlFor="role" className="block text-sm font-medium text-foreground mb-1">
                  Role *
                </label>
                <Select
                  value={formData.role || 'staff'}
                  onValueChange={(value) =>
                    setFormData({
                      ...formData,
                      role: value as 'admin' | 'staff',
                    })
                  }
                  disabled={loadingOptions}
                >
                  <SelectTrigger id="role" className="w-full">
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="staff">Staff</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label htmlFor="department" className="block text-sm font-medium text-foreground mb-1">
                  Department
                </label>
                <Select
                  value={formData.department ? formData.department.toString() : 'none'}
                  onValueChange={(value) =>
                    setFormData({
                      ...formData,
                      department: value && value !== 'none' ? parseInt(value) : null,
                    })
                  }
                  disabled={loadingOptions}
                >
                  <SelectTrigger id="department" className="w-full">
                    <SelectValue placeholder="Select a department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {departments.map((dept) => (
                      <SelectItem key={dept.id} value={dept.id.toString()}>
                        {dept.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-foreground mb-1">
                  Phone
                </label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone || ''}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value || null })}
                />
              </div>

              <div>
                <label htmlFor="reportee" className="block text-sm font-medium text-foreground mb-1">
                  Reports To
                </label>
                <Select
                  value={formData.reportee ? formData.reportee.toString() : 'none'}
                  onValueChange={(value) =>
                    setFormData({
                      ...formData,
                      reportee: value && value !== 'none' ? parseInt(value) : null,
                    })
                  }
                  disabled={loadingOptions}
                >
                  <SelectTrigger id="reportee" className="w-full">
                    <SelectValue placeholder="Select a manager" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {staffList.map((staff) => (
                      <SelectItem key={staff.id} value={staff.id.toString()}>
                        {staff.name} {staff.position ? `- ${staff.position}` : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => navigate('/staff')} className="w-full sm:w-auto">
                Cancel
              </Button>
              <Button type="submit" disabled={saving} className="w-full sm:w-auto">
                {saving ? 'Saving...' : isEdit ? 'Update' : 'Create'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

