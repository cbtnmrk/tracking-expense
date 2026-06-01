'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, Edit, Trash2, Filter } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'

interface Period {
    id: string
    startDate: string
    endDate: string
}

interface Category {
    id: string
    name: string
    icon: string | null
    color: string | null
}

interface Expense {
    id: string
    description: string
    amount: number
    date: string
    paidBy: string | null
    isRecurring: boolean
    notes: string | null
    category: Category
    period: Period
}

export default function ExpensesPage() {
    const [expenses, setExpenses] = useState<Expense[]>([])
    const [categories, setCategories] = useState<Category[]>([])
    const [periods, setPeriods] = useState<Period[]>([])
    const [loading, setLoading] = useState(true)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
    const [filterCategory, setFilterCategory] = useState<string>('')
    const [filterPeriod, setFilterPeriod] = useState<string>('')
    const [formData, setFormData] = useState({
        categoryId: '',
        description: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        paidBy: '',
        isRecurring: false,
        notes: '',
    })

    useEffect(() => {
        fetchData()
    }, [filterCategory, filterPeriod])

    const fetchData = async () => {
        try {
            const params = new URLSearchParams()
            if (filterCategory) params.append('categoryId', filterCategory)
            if (filterPeriod) params.append('periodId', filterPeriod)

            const [expensesRes, categoriesRes, periodsRes] = await Promise.all([
                fetch(`/api/expenses?${params}`),
                fetch('/api/categories'),
                fetch('/api/periods'),
            ])
            const [expensesData, categoriesData, periodsData] = await Promise.all([
                expensesRes.json(),
                categoriesRes.json(),
                periodsRes.json(),
            ])
            setExpenses(Array.isArray(expensesData) ? expensesData : [])
            setCategories(Array.isArray(categoriesData) ? categoriesData : [])
            setPeriods(Array.isArray(periodsData) ? periodsData : [])

            // Set default category
            if (categoriesData.length > 0 && !formData.categoryId) {
                setFormData(prev => ({ ...prev, categoryId: categoriesData[0].id }))
            }
        } catch (error) {
            console.error('Error fetching data:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        try {
            const url = editingExpense
                ? `/api/expenses/${editingExpense.id}`
                : '/api/expenses'

            const response = await fetch(url, {
                method: editingExpense ? 'PATCH' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    categoryId: formData.categoryId,
                    description: formData.description,
                    amount: parseFloat(formData.amount),
                    date: formData.date,
                    paidBy: formData.paidBy || null,
                    isRecurring: formData.isRecurring,
                    notes: formData.notes || null,
                }),
            })

            if (response.ok) {
                await fetchData()
                handleCloseDialog()
            }
        } catch (error) {
            console.error('Error saving expense:', error)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this expense?')) return

        try {
            const response = await fetch(`/api/expenses/${id}`, {
                method: 'DELETE',
            })

            if (response.ok) {
                await fetchData()
            }
        } catch (error) {
            console.error('Error deleting expense:', error)
        }
    }

    const handleEdit = (expense: Expense) => {
        setEditingExpense(expense)
        setFormData({
            categoryId: expense.category.id,
            description: expense.description,
            amount: expense.amount.toString(),
            date: new Date(expense.date).toISOString().split('T')[0],
            paidBy: expense.paidBy || '',
            isRecurring: expense.isRecurring,
            notes: expense.notes || '',
        })
        setIsDialogOpen(true)
    }

    const handleCloseDialog = () => {
        setIsDialogOpen(false)
        setEditingExpense(null)
        setFormData({
            categoryId: categories.length > 0 ? categories[0].id : '',
            description: '',
            amount: '',
            date: new Date().toISOString().split('T')[0],
            paidBy: '',
            isRecurring: false,
            notes: '',
        })
    }

    const totalExpenses = expenses.reduce((sum, item) => sum + Number(item.amount), 0)

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-8">
                <p>Loading expenses...</p>
            </div>
        )
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold mb-2">Expenses</h1>
                    <p className="text-muted-foreground">
                        View and manage your expenses
                    </p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <Button onClick={() => {
                        setEditingExpense(null)
                        setIsDialogOpen(true)
                    }}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add Expense
                    </Button>
                    <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
                        <form onSubmit={handleSubmit}>
                            <DialogHeader>
                                <DialogTitle>
                                    {editingExpense ? 'Edit Expense' : 'Add Expense'}
                                </DialogTitle>
                                <DialogDescription>
                                    {editingExpense
                                        ? 'Update expense details'
                                        : 'Record a new expense'}
                                </DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="categoryId">Category *</Label>
                                    <select
                                        id="categoryId"
                                        value={formData.categoryId}
                                        onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        required
                                    >
                                        {categories.map((category) => (
                                            <option key={category.id} value={category.id}>
                                                {category.icon && `${category.icon} `}{category.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="description">Description *</Label>
                                    <Input
                                        id="description"
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        placeholder="e.g., Grocery shopping"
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
                                <div className="grid gap-2">
                                    <Label htmlFor="paidBy">Paid By</Label>
                                    <Input
                                        id="paidBy"
                                        value={formData.paidBy}
                                        onChange={(e) => setFormData({ ...formData, paidBy: e.target.value })}
                                        placeholder="e.g., Mark, Shena, Shared"
                                    />
                                </div>
                                <div className="flex items-center gap-2">
                                    <input
                                        id="isRecurring"
                                        type="checkbox"
                                        checked={formData.isRecurring}
                                        onChange={(e) => setFormData({ ...formData, isRecurring: e.target.checked })}
                                    />
                                    <Label htmlFor="isRecurring">Recurring expense</Label>
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="notes">Notes</Label>
                                    <textarea
                                        id="notes"
                                        value={formData.notes}
                                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                        className="flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        placeholder="Additional notes..."
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={handleCloseDialog}>
                                    Cancel
                                </Button>
                                <Button type="submit">
                                    {editingExpense ? 'Update' : 'Create'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid gap-6 mb-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Total Expenses</CardTitle>
                        <CardDescription>
                            {filterCategory || filterPeriod ? 'Filtered' : 'All periods'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold text-red-600">{formatCurrency(totalExpenses)}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Filter className="h-5 w-5" />
                            Filters
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid gap-2">
                            <Label htmlFor="filterCategory">Category</Label>
                            <select
                                id="filterCategory"
                                value={filterCategory}
                                onChange={(e) => setFilterCategory(e.target.value)}
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            >
                                <option value="">All Categories</option>
                                {categories.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.icon && `${category.icon} `}{category.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="filterPeriod">Period</Label>
                            <select
                                id="filterPeriod"
                                value={filterPeriod}
                                onChange={(e) => setFilterPeriod(e.target.value)}
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            >
                                <option value="">All Periods</option>
                                {periods.map((period) => (
                                    <option key={period.id} value={period.id}>
                                        {formatDate(new Date(period.startDate))} - {formatDate(new Date(period.endDate))}
                                    </option>
                                ))}
                            </select>
                        </div>
                        {(filterCategory || filterPeriod) && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    setFilterCategory('')
                                    setFilterPeriod('')
                                }}
                                className="w-full"
                            >
                                Clear Filters
                            </Button>
                        )}
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-4">
                {expenses.length === 0 ? (
                    <Card>
                        <CardContent className="flex flex-col items-center justify-center py-12">
                            <p className="text-muted-foreground mb-4">
                                {filterCategory || filterPeriod ? 'No expenses found with current filters' : 'No expenses yet'}
                            </p>
                            <Button onClick={() => setIsDialogOpen(true)}>
                                <Plus className="mr-2 h-4 w-4" />
                                Add your first expense
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    expenses.map((expense) => (
                        <Card key={expense.id}>
                            <CardContent className="pt-6">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex items-start gap-3 flex-1">
                                        <div
                                            className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                                            style={{ backgroundColor: expense.category.color + '20' }}
                                        >
                                            {expense.category.icon || '💰'}
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="font-semibold">{expense.description}</h3>
                                            <p className="text-sm text-muted-foreground">
                                                {expense.category.name} • {formatDate(new Date(expense.date))}
                                                {expense.paidBy && ` • Paid by ${expense.paidBy}`}
                                                {expense.isRecurring && ' • Recurring'}
                                            </p>
                                            {expense.notes && (
                                                <p className="text-sm text-muted-foreground mt-1">{expense.notes}</p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <p className="text-lg font-bold text-red-600">
                                            {formatCurrency(Number(expense.amount))}
                                        </p>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleEdit(expense)}
                                            >
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleDelete(expense.id)}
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
