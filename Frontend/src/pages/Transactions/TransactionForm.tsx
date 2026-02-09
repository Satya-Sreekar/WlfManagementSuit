import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/common/Card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/common/Input'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import api from '@/services/api'
import type { TransactionFormData, TransactionType } from '@/types'
import { API_ENDPOINTS } from '@/utils/constants'

export function TransactionForm() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const isEdit = !!id

  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState<TransactionFormData>({
    type: 'Income',
    category: '',
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    description: '',
  })

  useEffect(() => {
    if (isEdit) {
      fetchTransaction()
    }
  }, [id])

  const fetchTransaction = async () => {
    try {
      setLoading(true)
      const response = await api.get(API_ENDPOINTS.TRANSACTIONS.BY_ID(id!))
      if (response.data.success) {
        const transaction = response.data.data
        setFormData({
          type: transaction.type,
          category: transaction.category || '',
          amount: transaction.amount,
          date: transaction.date,
          description: transaction.description || '',
        })
      } else {
        setError(response.data.message || 'Failed to fetch transaction')
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load transaction')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)

    try {
      if (isEdit) {
        const response = await api.put(API_ENDPOINTS.TRANSACTIONS.BY_ID(id!), formData)
        if (response.data.success) {
          navigate('/transactions')
        } else {
          setError(response.data.message || 'Failed to update transaction')
        }
      } else {
        const response = await api.post(API_ENDPOINTS.TRANSACTIONS.BASE, formData)
        if (response.data.success) {
          navigate('/transactions')
        } else {
          setError(response.data.message || 'Failed to create transaction')
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save transaction')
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
          {isEdit ? 'Edit Transaction' : 'Add New Transaction'}
        </h1>
        <p className="text-muted-foreground">
          {isEdit ? 'Update transaction information' : 'Create a new financial transaction'}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Transaction Information</CardTitle>
          <CardDescription>Enter the transaction details</CardDescription>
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
                <label htmlFor="type" className="block text-sm font-medium text-foreground mb-1">
                  Type *
                </label>
                <select
                  id="type"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as TransactionType })}
                  className="w-full px-3 py-2 rounded-md border border-border/50 bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary-cyan focus:border-primary-cyan/50 transition-all duration-300"
                  required
                >
                  <option value="Income">Income</option>
                  <option value="Expense">Expense</option>
                </select>
              </div>

              <div>
                <label htmlFor="category" className="block text-sm font-medium text-foreground mb-1">
                  Category *
                </label>
                <Input
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                />
              </div>

              <div>
                <label htmlFor="amount" className="block text-sm font-medium text-foreground mb-1">
                  Amount *
                </label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                  required
                />
              </div>

              <div>
                <label htmlFor="date" className="block text-sm font-medium text-foreground mb-1">
                  Date *
                </label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-foreground mb-1">
                Description
              </label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
                className="w-full px-3 py-2 rounded-md border border-border/50 bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary-cyan focus:border-primary-cyan/50 focus:shadow-glow-cyan-sm transition-all duration-300 resize-none"
              />
            </div>

            <div className="flex flex-col sm:flex-row justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => navigate('/transactions')} className="w-full sm:w-auto">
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

