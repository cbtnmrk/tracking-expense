'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, Edit, Trash2 } from 'lucide-react'

interface Category {
    id: string
    name: string
    icon: string | null
    color: string | null
    isRecurring: boolean
    defaultAmount: number | null
    _count?: {
        expenses: number
    }
}

export default function CategoriesPage() {
    const [categories, setCategories] = useState<Category[]>([])
    const [loading, setLoading] = useState(true)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingCategory, setEditingCategory] = useState<Category | null>(null)
    const [formData, setFormData] = useState({
        name: '',
        icon: '',
        color: '#3b82f6',
        isRecurring: false,
        defaultAmount: '',
    })

    useEffect(() => {
        fetchCategories()
    }, [])

    const fetchCategories = async () => {
        try {
            const response = await fetch('/api/categories')
            const data = await response.json()
            setCategories(data)
        } catch (error) {
            console.error('Error fetching categories:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        try {
            const url = editingCategory
                ? `/api/categories/${editingCategory.id}`
                : '/api/categories'

            const response = await fetch(url, {
                method: editingCategory ? 'PATCH' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name,
                    icon: formData.icon || null,
                    color: formData.color,
                    isRecurring: formData.isRecurring,
                    defaultAmount: formData.defaultAmount ? parseFloat(formData.defaultAmount) : null,
                }),
            })

            if (response.ok) {
                await fetchCategories()
                handleCloseDialog()
            }
        } catch (error) {
            console.error('Error saving category:', error)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this category?')) return

        try {
            const response = await fetch(`/api/categories/${id}`, {
                method: 'DELETE',
            })

            if (response.ok) {
                await fetchCategories()
            } else {
                const error = await response.json()
                alert(error.error || 'Failed to delete category')
            }
        } catch (error) {
            console.error('Error deleting category:', error)
        }
    }

    const handleEdit = (category: Category) => {
        setEditingCategory(category)
        setFormData({
            name: category.name,
            icon: category.icon || '',
            color: category.color || '#3b82f6',
            isRecurring: category.isRecurring,
            defaultAmount: category.defaultAmount?.toString() || '',
        })
        setIsDialogOpen(true)
    }

    const handleCloseDialog = () => {
        setIsDialogOpen(false)
        setEditingCategory(null)
        setFormData({
            name: '',
            icon: '',
            color: '#3b82f6',
            isRecurring: false,
            defaultAmount: '',
        })
    }

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-8">
                <p>Loading categories...</p>
            </div>
        )
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold mb-2">Categories</h1>
                    <p className="text-muted-foreground">
                        Manage expense categories
                    </p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <Button onClick={() => {
                        setEditingCategory(null)
                        setIsDialogOpen(true)
                    }}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add Category
                    </Button>
                    <DialogContent>
                        <form onSubmit={handleSubmit}>
                            <DialogHeader>
                                <DialogTitle>
                                    {editingCategory ? 'Edit Category' : 'Add Category'}
                                </DialogTitle>
                                <DialogDescription>
                                    {editingCategory
                                        ? 'Update category details'
                                        : 'Create a new expense category'}
                                </DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="name">Name *</Label>
                                    <Input
                                        id="name"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="icon">Icon (emoji)</Label>
                                    <Input
                                        id="icon"
                                        value={formData.icon}
                                        onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                                        placeholder="🏠"
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="color">Color</Label>
                                    <Input
                                        id="color"
                                        type="color"
                                        value={formData.color}
                                        onChange={(e) => setFormData({ ...formData, color: e.target.value })}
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
                                {formData.isRecurring && (
                                    <div className="grid gap-2">
                                        <Label htmlFor="defaultAmount">Default Amount</Label>
                                        <Input
                                            id="defaultAmount"
                                            type="number"
                                            step="0.01"
                                            value={formData.defaultAmount}
                                            onChange={(e) => setFormData({ ...formData, defaultAmount: e.target.value })}
                                            placeholder="0.00"
                                        />
                                    </div>
                                )}
                            </div>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={handleCloseDialog}>
                                    Cancel
                                </Button>
                                <Button type="submit">
                                    {editingCategory ? 'Update' : 'Create'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {categories.length === 0 ? (
                    <Card className="col-span-full">
                        <CardContent className="flex flex-col items-center justify-center py-12">
                            <p className="text-muted-foreground mb-4">No categories yet</p>
                            <Button onClick={() => setIsDialogOpen(true)}>
                                <Plus className="mr-2 h-4 w-4" />
                                Create your first category
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    categories.map((category) => (
                        <Card key={category.id}>
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-2">
                                        {category.icon && (
                                            <span className="text-2xl">{category.icon}</span>
                                        )}
                                        <div>
                                            <CardTitle className="text-lg">{category.name}</CardTitle>
                                            {category.isRecurring && (
                                                <CardDescription className="text-xs">
                                                    Recurring
                                                    {category.defaultAmount && ` • ₱${category.defaultAmount.toFixed(2)}`}
                                                </CardDescription>
                                            )}
                                        </div>
                                    </div>
                                    <div
                                        className="w-4 h-4 rounded-full"
                                        style={{ backgroundColor: category.color || '#3b82f6' }}
                                    />
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center justify-between">
                                    <p className="text-sm text-muted-foreground">
                                        {category._count?.expenses || 0} expenses
                                    </p>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handleEdit(category)}
                                        >
                                            <Edit className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handleDelete(category.id)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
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
