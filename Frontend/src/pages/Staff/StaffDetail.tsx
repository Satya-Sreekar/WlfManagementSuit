import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/common/Card'
import { Button } from '@/components/ui/button'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import api from '@/services/api'
import type { Staff } from '@/types'
import { API_ENDPOINTS } from '@/utils/constants'

export function StaffDetail() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [staff, setStaff] = useState<Staff | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (id) {
      fetchStaff()
    }
  }, [id])

  const fetchStaff = async () => {
    try {
      setLoading(true)
      const response = await api.get(API_ENDPOINTS.STAFF.BY_ID(id!))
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner />
      </div>
    )
  }

  if (error || !staff) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="pt-6">
            <p className="text-destructive">{error || 'Staff member not found'}</p>
            <Button variant="outline" onClick={() => navigate('/staff')} className="mt-4">
              Back to Staff List
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-2xl mx-auto animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 animate-fade-in-up">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold gradient-text mb-2 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary-cyan shadow-glow-cyan-sm"></span>
            {staff.name}
          </h1>
          <p className="text-muted-foreground">Staff member details</p>
        </div>
        <Button variant="outline" onClick={() => navigate('/staff')} className="w-full sm:w-auto">
          Back to List
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
          <CardDescription>Staff member details</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Name</label>
              <p className="text-foreground">{staff.name}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Email</label>
              <p className="text-foreground">{staff.email}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Username</label>
              <p className="text-foreground">{staff.username}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Position</label>
              <p className="text-foreground">{staff.position}</p>
            </div>
            {staff.department && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">Department</label>
                <p className="text-foreground">{staff.department}</p>
              </div>
            )}
            {staff.phone && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">Phone</label>
                <p className="text-foreground">{staff.phone}</p>
              </div>
            )}
            {staff.reportee && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">Reportee ID</label>
                <p className="text-foreground">{staff.reportee}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col sm:flex-row justify-end gap-2">
        <Button variant="outline" onClick={() => navigate(`/staff/${id}/edit`)} className="w-full sm:w-auto">
          Edit Staff Member
        </Button>
      </div>
    </div>
  )
}

