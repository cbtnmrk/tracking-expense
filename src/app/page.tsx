'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { PeriodSelector } from "@/components/dashboard/PeriodSelector";
import { CategoryBreakdown } from "@/components/dashboard/CategoryBreakdown";
import { PeriodComparison } from "@/components/dashboard/PeriodComparison";
import { PeriodExpenses } from "@/components/dashboard/PeriodExpenses";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import { getPeriodForDate, type PeriodDates } from "@/lib/periodUtils";

interface Period {
    id: string
    startDate: string
    endDate: string
    income: { id: string; source: string; amount: number; date: string }[]
    expenses: {
        id: string
        description: string
        amount: number
        date: string
        category: { id: string; name: string; icon: string | null; color: string | null }
    }[]
}

export default function Home() {
    const router = useRouter()
    const [selectedPeriodId, setSelectedPeriodId] = useState<string | null>(null)
    const [selectedPeriodDates, setSelectedPeriodDates] = useState<PeriodDates | null>(null)
    const [currentPeriod, setCurrentPeriod] = useState<Period | null>(null)
    const [loading, setLoading] = useState(true)
    const [analytics, setAnalytics] = useState<any>(null)
    const [comparison, setComparison] = useState<any>(null)

    // Initial load - fetch current period
    useEffect(() => {
        fetchCurrentPeriod()
    }, [])

    // When period changes, fetch all related data
    useEffect(() => {
        if (selectedPeriodId) {
            fetchPeriodData(selectedPeriodId)
            fetchAnalytics(selectedPeriodId)
            fetchComparison(selectedPeriodId)
        }
    }, [selectedPeriodId])

    const fetchCurrentPeriod = async () => {
        try {
            const response = await fetch('/api/periods/current')
            if (response.ok) {
                const data = await response.json()
                setCurrentPeriod(data)
                // Set as selected period with dates
                if (data?.id) {
                    setSelectedPeriodId(data.id)
                    // Use getPeriodForDate to get the proper period dates and label
                    const periodDates = getPeriodForDate(new Date(data.startDate))
                    setSelectedPeriodDates(periodDates)
                }
            } else {
                // If no current period exists, user might need to create one
                setCurrentPeriod(null)
            }
        } catch (error) {
            console.error('Error fetching current period:', error)
        } finally {
            setLoading(false)
        }
    }

    const fetchPeriodData = async (periodId: string) => {
        try {
            const response = await fetch(`/api/periods/${periodId}`)
            if (response.ok) {
                const data = await response.json()
                setCurrentPeriod(data)
            }
        } catch (error) {
            console.error('Error fetching period data:', error)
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

    const fetchComparison = async (periodId: string) => {
        try {
            const response = await fetch(`/api/analytics/comparison?periodId=${periodId}`)
            if (response.ok) {
                const data = await response.json()
                setComparison(data)
            }
        } catch (error) {
            console.error('Error fetching comparison:', error)
        }
    }

    const handlePeriodChange = useCallback((periodId: string | null, periodDates: PeriodDates) => {
        if (periodId) {
            setSelectedPeriodId(periodId)
            setSelectedPeriodDates(periodDates)
        } else {
            // Period not found in database, but still update the label
            setSelectedPeriodId(null)
            setSelectedPeriodDates(periodDates)
            setCurrentPeriod(null)
            setAnalytics(null)
            setComparison(null)
        }
    }, [])

    const totalIncome = currentPeriod
        ? currentPeriod.income.reduce((sum, item) => sum + Number(item.amount), 0)
        : 0

    const totalExpenses = currentPeriod
        ? currentPeriod.expenses.reduce((sum, item) => sum + Number(item.amount), 0)
        : 0

    const balance = totalIncome - totalExpenses

    const periodLabel = selectedPeriodDates?.label || 'Select a period'

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-8">
                <p>Loading dashboard...</p>
            </div>
        )
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
                <p className="text-muted-foreground">
                    Welcome back! Here's your financial overview.
                </p>
            </div>

            {!currentPeriod ? (
                <Card className="mb-8">
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <p className="text-muted-foreground mb-4">
                            No active period found. Create a period to start tracking your finances.
                        </p>
                        <p className="text-sm text-muted-foreground">
                            The app will automatically create periods based on your bi-monthly cycle (5th-19th and 20th-4th).
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <>
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
                        <div className="lg:col-span-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Period Balance</CardTitle>
                                    <CardDescription>{periodLabel}</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">Total Income</span>
                                        <span className="text-lg font-semibold text-green-600">
                                            {formatCurrency(totalIncome)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">Total Expenses</span>
                                        <span className="text-lg font-semibold text-red-600">
                                            {formatCurrency(totalExpenses)}
                                        </span>
                                    </div>
                                    <div className="pt-4 border-t">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm font-medium">Remaining Balance</span>
                                            <span className={`text-2xl font-bold ${balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                {formatCurrency(balance)}
                                            </span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                        <div>
                            <PeriodSelector onPeriodChange={handlePeriodChange} />
                        </div>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2 mb-8">
                        <Card>
                            <CardHeader>
                                <CardTitle>Quick Actions</CardTitle>
                                <CardDescription>Common tasks you can perform</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <Button
                                    className="w-full"
                                    variant="default"
                                    onClick={() => router.push('/expenses')}
                                >
                                    + Add Expense
                                </Button>
                                <Button
                                    className="w-full"
                                    variant="outline"
                                    onClick={() => router.push('/income')}
                                >
                                    + Add Income
                                </Button>
                                <Button
                                    className="w-full"
                                    variant="outline"
                                    onClick={() => router.push('/categories')}
                                >
                                    + Add Category
                                </Button>
                            </CardContent>
                        </Card>

                        <PeriodExpenses
                            periodId={selectedPeriodId}
                            periodLabel={periodLabel}
                        />
                    </div>

                    {/* Analytics Section */}
                    <div className="grid gap-6 md:grid-cols-2">
                        {/* Category Breakdown */}
                        {analytics && (
                            <CategoryBreakdown
                                categories={analytics.categoryBreakdown}
                                totalExpenses={analytics.totalExpenses}
                            />
                        )}

                        {/* Period Comparison */}
                        {comparison && (
                            <PeriodComparison
                                current={comparison.current}
                                previous={comparison.previous}
                                changes={comparison.changes}
                            />
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
