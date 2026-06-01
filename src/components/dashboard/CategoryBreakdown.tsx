'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'

interface CategoryBreakdownProps {
    categories: {
        id: string
        name: string
        icon: string | null
        color: string | null
        total: number
        count: number
    }[]
    totalExpenses: number
}

export function CategoryBreakdown({ categories, totalExpenses }: CategoryBreakdownProps) {
    if (categories.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Category Breakdown</CardTitle>
                    <CardDescription>No expenses recorded for this period</CardDescription>
                </CardHeader>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Category Breakdown</CardTitle>
                <CardDescription>Expense distribution by category</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {categories.map((category) => {
                        const percentage = totalExpenses > 0
                            ? (category.total / totalExpenses) * 100
                            : 0

                        return (
                            <div key={category.id} className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        {category.icon && (
                                            <span className="text-xl">{category.icon}</span>
                                        )}
                                        <div>
                                            <p className="text-sm font-medium">{category.name}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {category.count} {category.count === 1 ? 'expense' : 'expenses'}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-semibold">
                                            {formatCurrency(category.total)}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {percentage.toFixed(1)}%
                                        </p>
                                    </div>
                                </div>
                                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                                    <div
                                        className="h-full transition-all"
                                        style={{
                                            width: `${percentage}%`,
                                            backgroundColor: category.color || '#3b82f6',
                                        }}
                                    />
                                </div>
                            </div>
                        )
                    })}
                </div>
            </CardContent>
        </Card>
    )
}
