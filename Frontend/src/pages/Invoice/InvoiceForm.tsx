import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/common/Card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/common/Input'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import api from '@/services/api'
import { API_ENDPOINTS } from '@/utils/constants'

interface InvoiceFormData {
  invoice_date: string
  invoice_number: string
  billable_hours: string
  amount_per_hour: string
  start_date: string
  end_date: string
  subtotal: string
  gst: string
  grand_total: string
  grand_total_text: string
  invoice_template: string
}

export function InvoiceForm() {
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState<InvoiceFormData>({
    invoice_date: new Date().toISOString().split('T')[0],
    invoice_number: '',
    billable_hours: '',
    amount_per_hour: '',
    start_date: '',
    end_date: '',
    subtotal: '',
    gst: '',
    grand_total: '',
    grand_total_text: '',
    invoice_template: 'PLANSEE.docx', // Default template
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)

    try {
      // Convert to FormData for multipart/form-data
      const formDataToSend = new FormData()
      Object.keys(formData).forEach((key) => {
        formDataToSend.append(key, formData[key as keyof InvoiceFormData])
      })

      // Note: The /generate endpoint expects form data, not JSON
      const response = await api.post(API_ENDPOINTS.INVOICE.GENERATE, formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        responseType: 'blob', // Expecting a file download
      })

      if (response.status === 200) {
        // Success - invoice generated as PDF
        // Create download link
        const url = window.URL.createObjectURL(new Blob([response.data]))
        const link = document.createElement('a')
        link.href = url
        link.setAttribute('download', `invoice_${formData.invoice_number}.pdf`)
        document.body.appendChild(link)
        link.click()
        link.remove()
        window.URL.revokeObjectURL(url)
        navigate('/invoice')
      } else {
        setError('Failed to generate invoice')
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to generate invoice')
    } finally {
      setSaving(false)
    }
  }

  const calculateSubtotal = () => {
    const hours = parseFloat(formData.billable_hours) || 0
    const rate = parseFloat(formData.amount_per_hour) || 0
    return (hours * rate).toFixed(2)
  }

  const calculateGST = () => {
    const subtotal = parseFloat(formData.subtotal) || 0
    return (subtotal * 0.18).toFixed(2) // 18% GST
  }

  const calculateGrandTotal = () => {
    const subtotal = parseFloat(formData.subtotal) || 0
    const gst = parseFloat(formData.gst) || 0
    return (subtotal + gst).toFixed(2)
  }

  // Update calculated fields when dependencies change
  const updateCalculatedFields = () => {
    const subtotal = calculateSubtotal()
    const gst = calculateGST()
    const grandTotal = calculateGrandTotal()

    setFormData({
      ...formData,
      subtotal,
      gst,
      grand_total: grandTotal,
    })
  }

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-3xl mx-auto animate-fade-in">
      <div className="animate-fade-in-up">
        <h1 className="text-2xl sm:text-3xl font-bold gradient-text mb-2">Generate Invoice</h1>
        <p className="text-muted-foreground">Create a new invoice document</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Invoice Information</CardTitle>
          <CardDescription>Enter invoice details</CardDescription>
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
                <label htmlFor="invoice_date" className="block text-sm font-medium text-foreground mb-1">
                  Invoice Date *
                </label>
                <Input
                  id="invoice_date"
                  type="date"
                  value={formData.invoice_date}
                  onChange={(e) => setFormData({ ...formData, invoice_date: e.target.value })}
                  required
                />
              </div>

              <div>
                <label htmlFor="invoice_number" className="block text-sm font-medium text-foreground mb-1">
                  Invoice Number *
                </label>
                <Input
                  id="invoice_number"
                  value={formData.invoice_number}
                  onChange={(e) => setFormData({ ...formData, invoice_number: e.target.value })}
                  required
                />
              </div>

              <div>
                <label htmlFor="start_date" className="block text-sm font-medium text-foreground mb-1">
                  Start Date *
                </label>
                <Input
                  id="start_date"
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  required
                />
              </div>

              <div>
                <label htmlFor="end_date" className="block text-sm font-medium text-foreground mb-1">
                  End Date *
                </label>
                <Input
                  id="end_date"
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                  required
                />
              </div>

              <div>
                <label htmlFor="billable_hours" className="block text-sm font-medium text-foreground mb-1">
                  Billable Hours *
                </label>
                <Input
                  id="billable_hours"
                  type="number"
                  step="0.01"
                  value={formData.billable_hours}
                  onChange={(e) => {
                    setFormData({ ...formData, billable_hours: e.target.value })
                    setTimeout(updateCalculatedFields, 0)
                  }}
                  required
                />
              </div>

              <div>
                <label htmlFor="amount_per_hour" className="block text-sm font-medium text-foreground mb-1">
                  Amount Per Hour *
                </label>
                <Input
                  id="amount_per_hour"
                  type="number"
                  step="0.01"
                  value={formData.amount_per_hour}
                  onChange={(e) => {
                    setFormData({ ...formData, amount_per_hour: e.target.value })
                    setTimeout(updateCalculatedFields, 0)
                  }}
                  required
                />
              </div>

              <div>
                <label htmlFor="subtotal" className="block text-sm font-medium text-foreground mb-1">
                  Subtotal *
                </label>
                <Input
                  id="subtotal"
                  type="number"
                  step="0.01"
                  value={formData.subtotal}
                  onChange={(e) => {
                    setFormData({ ...formData, subtotal: e.target.value })
                    setTimeout(updateCalculatedFields, 0)
                  }}
                  required
                />
              </div>

              <div>
                <label htmlFor="gst" className="block text-sm font-medium text-foreground mb-1">
                  GST (18%) *
                </label>
                <Input
                  id="gst"
                  type="number"
                  step="0.01"
                  value={formData.gst}
                  onChange={(e) => {
                    setFormData({ ...formData, gst: e.target.value })
                    setTimeout(updateCalculatedFields, 0)
                  }}
                  required
                />
              </div>

              <div>
                <label htmlFor="grand_total" className="block text-sm font-medium text-foreground mb-1">
                  Grand Total *
                </label>
                <Input
                  id="grand_total"
                  type="number"
                  step="0.01"
                  value={formData.grand_total}
                  onChange={(e) => setFormData({ ...formData, grand_total: e.target.value })}
                  required
                />
              </div>

              <div>
                <label htmlFor="grand_total_text" className="block text-sm font-medium text-foreground mb-1">
                  Grand Total (Text) *
                </label>
                <Input
                  id="grand_total_text"
                  value={formData.grand_total_text}
                  onChange={(e) => setFormData({ ...formData, grand_total_text: e.target.value })}
                  placeholder="e.g., One Lakh Twenty Three Thousand Four Hundred Fifty Six"
                  required
                />
              </div>

              <div>
                <label htmlFor="invoice_template" className="block text-sm font-medium text-foreground mb-1">
                  Invoice Template *
                </label>
                <select
                  id="invoice_template"
                  value={formData.invoice_template}
                  onChange={(e) => setFormData({ ...formData, invoice_template: e.target.value })}
                  className="w-full px-3 py-2 rounded-md border border-border/50 bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary-cyan focus:border-primary-cyan/50 transition-all duration-300"
                  required
                >
                  <option value="PLANSEE.docx">PLANSEE</option>
                  <option value="TATA.docx">TATA</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => navigate('/invoice')} className="w-full sm:w-auto">
                Cancel
              </Button>
              <Button type="submit" disabled={saving} className="w-full sm:w-auto">
                {saving ? 'Generating...' : 'Generate Invoice'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

