'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Download, TrendingUp, TrendingDown } from 'lucide-react'

interface Period {
    id: string
    startDate: string
    endDate: string
}

interface AnalyticsData {
    period: Period
    totalIncome: number
    totalExpenses: number
    balance: number
    categoryBreakdown: {
        id: string
        name: string
        icon: string | null
        color: string | null
        total: number
        count: number
    }[]
}

export default function ReportsPage() {
    const [periods, setPeriods] = useState<Period[]>([])
    const [selectedPeriodId, setSelectedPeriodId] = useState<string>('')
    const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchPeriods()
    }, [])

    useEffect(() => {
        if (selectedPeriodId) {
            fetchAnalytics(selectedPeriodId)
        }
    }, [selectedPeriodId])

    const fetchPeriods = async () => {
        try {
            const response = await fetch('/api/periods')
            if (response.ok) {
                const data = await response.json()
                const periodsArray = Array.isArray(data) ? data : []
                setPeriods(periodsArray)
                // Select the most recent period by default
                if (periodsArray.length > 0) {
                    setSelectedPeriodId(periodsArray[0].id)
                }
            }
        } catch (error) {
            console.error('Error fetching periods:', error)
        } finally {
            setLoading(false)
        }
    }

    const fetchAnalytics = async (periodId: string) => {
        try {
            const response = await fetch(`/api/analytics?periodId=${periodId}`)
            if (response.ok) {
                const data = await response.json()
                setAnalytics(data)
            }
        } catch (error) {
            console.error('Error fetching analytics:', error)
        }
    }

    const exportToCSV = () => {
        if (!analytics) return

        // Create CSV content
        const headers = ['Category', 'Number of Expenses', 'Total Amount', 'Percentage']
        const rows = analytics.categoryBreakdown.map(cat => [
            cat.name,
            cat.count.toString(),
            cat.total.toFixed(2),
            ((cat.total / analytics.totalExpenses) * 100).toFixed(2) + '%'
        ])

        const csvContent = [
            ['Period Report'],
            [`Period: ${formatDate(new Date(analytics.period.startDate))} - ${formatDate(new Date(analytics.period.endDate))}`],
            [],
            [`Total Income: ${analytics.totalIncome.toFixed(2)}`],
            [`Total Expenses: ${analytics.totalExpenses.toFixed(2)}`],
            [`Balance: ${analytics.balance.toFixed(2)}`],
            [],
            headers,
            ...rows
        ].map(row => row.join(',')).join('\n')

        // Download file
        const blob = new Blob([csvContent], { type: 'text/csv' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `expense-report-${analytics.period.startDate}.csv`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)
    }

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-8">
                <p>Loading reports...</p>
            </div>
        )
    }

    if (periods.length === 0) {
        return (
            <div className="container mx-auto px-4 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold mb-2">Reports & Analytics</h1>
                    <p className="text-muted-foreground">
                        Analyze your spending patterns and financial trends
                    </p>
                </div>
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <p className="text-muted-foreground mb-4">
                            No data available yet. Start adding income and expenses to see reports.
                        </p>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">Reports & Analytics</h1>
                <p className="text-muted-foreground">
                    Analyze your spending patterns and financial trends
                </p>
            </div>

            {/* Period Selector */}
            <div className="mb-6 flex items-center gap-4">
                <div className="flex-1 max-w-md">
                    <select
                        value={selectedPeriodId}
                        onChange={(e) => setSelectedPeriodId(e.target.value)}
                        className="flex h-8 w-full items-center justify-between rounded-lg border border-border bg-background px-2.5 py-1.5 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <option value="">Select a period</option>
                        {periods.map((period) => (
                            <option key={period.id} value={period.id}>
                                {formatDate(new Date(period.startDate))} - {formatDate(new Date(period.endDate))}
                            </option>
                        ))}
                    </select>
                </div>
                {analytics && (
                    <Button onClick={exportToCSV} variant="outline">
                        <Download className="w-4 h-4 mr-2" />
                        Export CSV
                    </Button>
                )}
            </div>

            {analytics && (
                <>
                    {/* Summary Cards */}
                    <div className="grid gap-6 md:grid-cols-3 mb-8">
                        <Card>
                            <CardHeader>
                                <CardDescription>Total Income</CardDescription>
                                <CardTitle className="text-3xl text-green-600">
                                    {formatCurrency(analytics.totalIncome)}
                                </CardTitle>
                            </CardHeader>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardDescription>Total Expenses</CardDescription>
                                <CardTitle className="text-3xl text-red-600">
                                    {formatCurrency(analytics.totalExpenses)}
                                </CardTitle>
                            </CardHeader>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardDescription>Balance</CardDescription>
                                <CardTitle className={`text-3xl ${analytics.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {formatCurrency(analytics.balance)}
                                </CardTitle>
                            </CardHeader>
                        </Card>
                    </div>

                    {/* Category Breakdown Table */}
                    <Card className="mb-8">
                        <CardHeader>
                            <CardTitle>Category Breakdown</CardTitle>
                            <CardDescription>
                                Detailed view of expenses by category
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {analytics.categoryBreakdown.length === 0 ? (
                                <p className="text-sm text-muted-foreground text-center py-8">
                                    No expenses recorded for this period
                                </p>
                            ) : (
                                <div className="space-y-4">
                                    {/* Table Header */}
                                    <div className="grid grid-cols-12 gap-4 pb-2 border-b font-medium text-sm text-muted-foreground">
                                        <div className="col-span-4">Category</div>
                                        <div className="col-span-2 text-right">Count</div>
                                        <div className="col-span-3 text-right">Total</div>
                                        <div className="col-span-3 text-right">% of Total</div>
                                    </div>

                                    {/* Table Rows */}
                                    {analytics.categoryBreakdown.map((category) => {
                                        const percentage = analytics.totalExpenses > 0
                                            ? (category.total / analytics.totalExpenses) * 100
                                            : 0

                                        return (
                                            <div key={category.id} className="grid grid-cols-12 gap-4 items-center">
                                                <div className="col-span-4 flex items-center gap-2">
                                                    {category.icon && (
                                                        <span className="text-xl">{category.icon}</span>
                                                    )}
                                                    <span className="font-medium">{category.name}</span>
                                                </div>
                                                <div className="col-span-2 text-right text-muted-foreground">
                                                    {category.count}
                                                </div>
                                                <div className="col-span-3 text-right font-semibold">
                                                    {formatCurrency(category.total)}
                                                </div>
                                                <div className="col-span-3 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden max-w-25">
                                                            <div
                                                                className="h-full transition-all"
                                                                style={{
                                                                    width: `${percentage}%`,
                                                                    backgroundColor: category.color || '#3b82f6',
                                                                }}
                                                            />
                                                        </div>
                                                        <span className="text-sm font-medium w-12">
                                                            {percentage.toFixed(1)}%
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    })}

                                    {/* Total Row */}
                                    <div className="grid grid-cols-12 gap-4 pt-4 border-t font-bold">
                                        <div className="col-span-4">TOTAL</div>
                                        <div className="col-span-2 text-right">
                                            {analytics.categoryBreakdown.reduce((sum, cat) => sum + cat.count, 0)}
                                        </div>
                                        <div className="col-span-3 text-right">
                                            {formatCurrency(analytics.totalExpenses)}
                                        </div>
                                        <div className="col-span-3 text-right">100%</div>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Spending Insights */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Spending Insights</CardTitle>
                            <CardDescription>Key observations for this period</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {analytics.categoryBreakdown.length > 0 && (
                                <>
                                    <div className="flex items-start gap-3">
                                        <TrendingUp className="w-5 h-5 text-blue-600 mt-0.5" />
                                        <div>
                                            <p className="font-medium">Top Spending Category</p>
                                            <p className="text-sm text-muted-foreground">
                                                <span className="font-semibold">{analytics.categoryBreakdown[0].name}</span>
                                                {' '}with{' '}
                                                <span className="font-semibold">{formatCurrency(analytics.categoryBreakdown[0].total)}</span>
                                                {' '}({((analytics.categoryBreakdown[0].total / analytics.totalExpenses) * 100).toFixed(1)}% of total expenses)
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <TrendingDown className="w-5 h-5 text-green-600 mt-0.5" />
                                        <div>
                                            <p className="font-medium">Savings Rate</p>
                                            <p className="text-sm text-muted-foreground">
                                                {analytics.totalIncome > 0
                                                    ? `You saved ${((analytics.balance / analytics.totalIncome) * 100).toFixed(1)}% of your income this period`
                                                    : 'No income recorded for this period'
                                                }
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center mt-0.5">
                                            <span className="text-xs font-bold text-blue-600">📊</span>
                                        </div>
                                        <div>
                                            <p className="font-medium">Average Transaction</p>
                                            <p className="text-sm text-muted-foreground">
                                                Average expense amount is{' '}
                                                <span className="font-semibold">
                                                    {formatCurrency(
                                                        analytics.totalExpenses /
                                                        analytics.categoryBreakdown.reduce((sum, cat) => sum + cat.count, 0)
                                                    )}
                                                </span>
                                            </p>
                                        </div>
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>
                </>
            )}
        </div>
    )
}
