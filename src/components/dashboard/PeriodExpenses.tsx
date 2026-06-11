'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency, formatDate } from '@/lib/utils'
import Link from 'next/link'

interface Expense {
    id: string
    description: string
    amount: number
    date: string
    category: {
        name: string
        icon: string
        color: string
    }
}

interface PeriodExpensesProps {
    periodId: string | null
    periodLabel: string
}

export function PeriodExpenses({ periodId, periodLabel }: PeriodExpensesProps) {
    const [expenses, setExpenses] = useState<Expense[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchExpenses = async () => {
            if (!periodId) {
                setExpenses([])
                setLoading(false)
                return
            }

            try {
                setLoading(true)
                const response = await fetch(`/api/expenses?periodId=${periodId}`)
                if (response.ok) {
                    const data = await response.json()
                    setExpenses(data)
                }
            } catch (error) {
                console.error('Error fetching period expenses:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchExpenses()
    }, [periodId])

    const displayExpenses = expenses.slice(0, 10)
    const hasMore = expenses.length > 10

    return (
        <Card>
            <CardHeader>
                <CardTitle>Expenses</CardTitle>
                <CardDescription>Expenses for the current period</CardDescription>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div className="space-y-3">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="h-12 bg-muted rounded animate-pulse" />
                        ))}
                    </div>
                ) : expenses.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                        <p>No expenses recorded for this period</p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {displayExpenses.map((expense) => (
                            <div
                                key={expense.id}
                                className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                            >
                                <div className="flex items-center gap-3">
                                    <div
                                        className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                                        style={{ backgroundColor: expense.category.color + '20' }}
                                    >
                                        {expense.category.icon}
                                    </div>
                                    <div>
                                        <p className="font-medium">{expense.description}</p>
                                        <p className="text-sm text-muted-foreground">
                                            {formatDate(new Date(expense.date))} • {expense.category.name}
                                        </p>
                                    </div>
                                </div>
                                <span className="font-semibold text-red-600">
                                    {formatCurrency(expense.amount)}
                                </span>
                            </div>
                        ))}
                        {hasMore && (
                            <div className="pt-2">
                                <Link
                                    href="/expenses"
                                    className="text-sm text-primary hover:underline flex items-center justify-center gap-1"
                                >
                                    View all {expenses.length} expenses →
                                </Link>
                            </div>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
