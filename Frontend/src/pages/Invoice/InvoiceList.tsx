import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/common/Card'
import { Button } from '@/components/ui/button'
import { FileText, Plus } from 'lucide-react'

export function InvoiceList() {
  const navigate = useNavigate()

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Invoices</h1>
          <p className="text-muted-foreground">Generate and manage invoices</p>
        </div>
        <Button onClick={() => navigate('/invoice/new')} className="w-full sm:w-auto">
          <Plus className="mr-2 h-4 w-4" />
          Generate Invoice
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Invoice Management
          </CardTitle>
          <CardDescription>Create and manage invoices</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            Use the form below to generate new invoices. Invoices will be created as DOCX files.
          </p>
          <Button onClick={() => navigate('/invoice/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Create New Invoice
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

