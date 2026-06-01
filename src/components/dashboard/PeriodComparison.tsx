'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowUp, ArrowDown, Minus } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

interface PeriodComparisonProps {
    current: {
        period: { label: string }
        income: number
        expenses: number
        balance: number
    }
    previous: {
        period: { label: string }
        income: number
        expenses: number
        balance: number
    }
    changes: {
        income: number
        expenses: number
        balance: number
        incomePercent: number
        expensesPercent: number
    }
}

export function PeriodComparison({ current, previous, changes }: PeriodComparisonProps) {
    const ChangeIndicator = ({ value, percent }: { value: number; percent: number }) => {
        if (value === 0) {
            return (
                <div className="flex items-center gap-1 text-muted-foreground">
                    <Minus className="w-4 h-4" />
                    <span className="text-sm">No change</span>
                </div>
            )
        }

        const isPositive = value > 0
        const Icon = isPositive ? ArrowUp : ArrowDown
        const colorClass = isPositive ? 'text-green-600' : 'text-red-600'

        // Don't show percentage if it's 0% or invalid (division by zero)
        const showPercent = percent !== 0 && isFinite(percent)

        return (
            <div className={`flex items-center gap-1 ${colorClass}`}>
                <Icon className="w-4 h-4" />
                <span className="text-sm font-medium">
                    {formatCurrency(Math.abs(value))}{showPercent && ` (${Math.abs(percent).toFixed(1)}%)`}
                </span>
            </div>
        )
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Period Comparison</CardTitle>
                <CardDescription>
                    Current period vs previous period
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Income Comparison */}
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Income</span>
                        <ChangeIndicator value={changes.income} percent={changes.incomePercent} />
                    </div>
                    <div className="flex justify-between text-sm text-muted-foreground">
                        <span>Current: {formatCurrency(current.income)}</span>
                        <span>Previous: {formatCurrency(previous.income)}</span>
                    </div>
                </div>

                {/* Expenses Comparison */}
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Expenses</span>
                        <ChangeIndicator value={changes.expenses} percent={changes.expensesPercent} />
                    </div>
                    <div className="flex justify-between text-sm text-muted-foreground">
                        <span>Current: {formatCurrency(current.expenses)}</span>
                        <span>Previous: {formatCurrency(previous.expenses)}</span>
                    </div>
                </div>

                {/* Balance Comparison */}
                <div className="pt-4 border-t">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Balance</span>
                        <div className={`flex items-center gap-1 ${changes.balance > 0 ? 'text-green-600' :
                            changes.balance < 0 ? 'text-red-600' :
                                'text-muted-foreground'
                            }`}>
                            {changes.balance > 0 ? (
                                <ArrowUp className="w-4 h-4" />
                            ) : changes.balance < 0 ? (
                                <ArrowDown className="w-4 h-4" />
                            ) : (
                                <Minus className="w-4 h-4" />
                            )}
                            <span className="text-sm font-medium">
                                {formatCurrency(Math.abs(changes.balance))}
                            </span>
                        </div>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className={current.balance >= 0 ? 'text-green-600' : 'text-red-600'}>
                            Current: {formatCurrency(current.balance)}
                        </span>
                        <span className={previous.balance >= 0 ? 'text-green-600' : 'text-red-600'}>
                            Previous: {formatCurrency(previous.balance)}
                        </span>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
