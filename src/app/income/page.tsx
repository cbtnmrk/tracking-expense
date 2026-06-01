'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, Edit, Trash2 } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'

interface Period {
    id: string
    startDate: string
    endDate: string
}

interface Income {
    id: string
    source: string
    amount: number
    date: string
    period: Period
}

export default function IncomePage() {
    const [income, setIncome] = useState<Income[]>([])
    const [loading, setLoading] = useState(true)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingIncome, setEditingIncome] = useState<Income | null>(null)
    const [formData, setFormData] = useState({
        source: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
    })

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
            const incomeRes = await fetch('/api/income')
            const incomeData = await incomeRes.json()
            setIncome(Array.isArray(incomeData) ? incomeData : [])
        } catch (error) {
            console.error('Error fetching data:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        try {
            const url = editingIncome
                ? `/api/income/${editingIncome.id}`
                : '/api/income'

            const response = await fetch(url, {
                method: editingIncome ? 'PATCH' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    source: formData.source,
                    amount: parseFloat(formData.amount),
                    date: formData.date,
                }),
            })

            if (response.ok) {
                await fetchData()
                handleCloseDialog()
            }
        } catch (error) {
            console.error('Error saving income:', error)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this income entry?')) return

        try {
            const response = await fetch(`/api/income/${id}`, {
                method: 'DELETE',
            })

            if (response.ok) {
                await fetchData()
            }
        } catch (error) {
            console.error('Error deleting income:', error)
        }
    }

    const handleEdit = (income: Income) => {
        setEditingIncome(income)
        setFormData({
            source: income.source,
            amount: income.amount.toString(),
            date: new Date(income.date).toISOString().split('T')[0],
        })
        setIsDialogOpen(true)
    }

    const handleCloseDialog = () => {
        setIsDialogOpen(false)
        setEditingIncome(null)
        setFormData({
            source: '',
            amount: '',
            date: new Date().toISOString().split('T')[0],
        })
    }

    const totalIncome = income.reduce((sum, item) => sum + Number(item.amount), 0)

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-8">
                <p>Loading income...</p>
            </div>
        )
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold mb-2">Income Management</h1>
                    <p className="text-muted-foreground">
                        Track and manage your income sources
                    </p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <Button onClick={() => {
                        setEditingIncome(null)
                        setIsDialogOpen(true)
                    }}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add Income
                    </Button>
                    <DialogContent>
                        <form onSubmit={handleSubmit}>
                            <DialogHeader>
                                <DialogTitle>
                                    {editingIncome ? 'Edit Income' : 'Add Income'}
                                </DialogTitle>
                                <DialogDescription>
                                    {editingIncome
                                        ? 'Update income entry details'
                                        : 'Record a new income entry'}
                                </DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="source">Source *</Label>
                                    <Input
                                        id="source"
                                        value={formData.source}
                                        onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                                        placeholder="e.g., Salary, Freelance, Business"
                                        required
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="amount">Amount *</Label>
                                    <Input
                                        id="amount"
                                        type="number"
                                        step="0.01"
                                        value={formData.amount}
                                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                        placeholder="0.00"
                                        required
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="date">Date *</Label>
                                    <Input
                                        id="date"
                                        type="date"
                                        value={formData.date}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={handleCloseDialog}>
                                    Cancel
                                </Button>
                                <Button type="submit">
                                    {editingIncome ? 'Update' : 'Create'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <Card className="mb-6">
                <CardHeader>
                    <CardTitle>Total Income</CardTitle>
                    <CardDescription>All periods</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-3xl font-bold">{formatCurrency(totalIncome)}</p>
                </CardContent>
            </Card>

            <div className="space-y-4">
                {income.length === 0 ? (
                    <Card>
                        <CardContent className="flex flex-col items-center justify-center py-12">
                            <p className="text-muted-foreground mb-4">No income entries yet</p>
                            <Button onClick={() => setIsDialogOpen(true)}>
                                <Plus className="mr-2 h-4 w-4" />
                                Add your first income
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    income.map((item) => (
                        <Card key={item.id}>
                            <CardContent className="pt-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <h3 className="font-semibold">{item.source}</h3>
                                        <p className="text-sm text-muted-foreground">
                                            {formatDate(new Date(item.date))} •
                                            {formatDate(new Date(item.period.startDate))} - {formatDate(new Date(item.period.endDate))}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <p className="text-lg font-bold text-green-600">
                                            {formatCurrency(Number(item.amount))}
                                        </p>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleEdit(item)}
                                            >
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleDelete(item.id)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    )
}
