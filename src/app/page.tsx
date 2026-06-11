'use client'

import { useState, useEffect, useCallback } from 'react'
import { PeriodSelector } from "@/components/dashboard/PeriodSelector";
import { CategoryBreakdown } from "@/components/dashboard/CategoryBreakdown";
import { PeriodExpenses } from "@/components/dashboard/PeriodExpenses";
import {
    Card,
    CardHeader,
    CardTitle,
    CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import { getPeriodForDate, type PeriodDates } from "@/lib/periodUtils";
import { Plus, TrendingUp, TrendingDown } from "lucide-react";
import Link from 'next/link'

interface Comparison {
    current: {
        period: PeriodDates
        income: number
        expenses: number
        balance: number
    }
    previous: {
        period: PeriodDates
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

interface Analytics {
    totalExpenses: number
    categoryBreakdown: {
        id: string
        name: string
        icon: string | null
        color: string | null
        total: number
        count: number
    }[]
}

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

interface PeriodListItem {
    id: string
    startDate: string
    endDate: string
    _count: {
        income: number
        expenses: number
    }
}

function hasPeriodData(period: Period) {
    return period.income.length > 0 || period.expenses.length > 0
}

function getPeriodDatesFromRange(period: { startDate: string }) {
    return getPeriodForDate(new Date(period.startDate))
}

export default function Home() {
    const [selectedPeriodId, setSelectedPeriodId] = useState<string | null>(null)
    const [selectedPeriodDates, setSelectedPeriodDates] = useState<PeriodDates | null>(null)
    const [currentPeriod, setCurrentPeriod] = useState<Period | null>(null)
    const [loading, setLoading] = useState(true)
    const [analytics, setAnalytics] = useState<Analytics | null>(null)
    const [comparison, setComparison] = useState<Comparison | null>(null)

    const fetchLatestPeriodWithData = useCallback(async () => {
        const response = await fetch('/api/periods')

        if (!response.ok) {
            return null
        }

        const periods: PeriodListItem[] = await response.json()
        return periods.find((period) => period._count.income > 0 || period._count.expenses > 0) ?? null
    }, [])

    const fetchCurrentPeriod = useCallback(async () => {
        try {
            const response = await fetch('/api/periods/current')
            if (response.ok) {
                const data = await response.json()
                if (data?.id && hasPeriodData(data)) {
                    setCurrentPeriod(data)
                    setSelectedPeriodId(data.id)
                    setSelectedPeriodDates(getPeriodDatesFromRange(data))
                    return
                }
            }

            const latestPeriod = await fetchLatestPeriodWithData()
            if (latestPeriod) {
                const periodResponse = await fetch(`/api/periods/${latestPeriod.id}`)
                if (periodResponse.ok) {
                    const periodData = await periodResponse.json()
                    setCurrentPeriod(periodData)
                }

                setSelectedPeriodId(latestPeriod.id)
                setSelectedPeriodDates(getPeriodDatesFromRange(latestPeriod))
            } else {
                setSelectedPeriodId(null)
                setSelectedPeriodDates(getPeriodForDate(new Date()))
                setCurrentPeriod(null)
            }
        } catch (error) {
            console.error('Error fetching current period:', error)
        } finally {
            setLoading(false)
        }
    }, [fetchLatestPeriodWithData])

    const fetchPeriodData = useCallback(async (periodId: string) => {
        try {
            const response = await fetch(`/api/periods/${periodId}`)
            if (response.ok) {
                const data = await response.json()
                setCurrentPeriod(data)
            }
        } catch (error) {
            console.error('Error fetching period data:', error)
        }
    }, [])

    const fetchAnalytics = useCallback(async (periodId: string) => {
        try {
            const response = await fetch(`/api/analytics?periodId=${periodId}`)
            if (response.ok) {
                const data = await response.json()
                setAnalytics(data)
            }
        } catch (error) {
            console.error('Error fetching analytics:', error)
        }
    }, [])

    const fetchComparison = useCallback(async (periodId: string) => {
        try {
            const response = await fetch(`/api/analytics/comparison?periodId=${periodId}`)
            if (response.ok) {
                const data = await response.json()
                setComparison(data)
            }
        } catch (error) {
            console.error('Error fetching comparison:', error)
        }
    }, [])

    // Initial load - fetch current period
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchCurrentPeriod()
    }, [fetchCurrentPeriod])

    // When period changes, fetch all related data
    useEffect(() => {
        if (selectedPeriodId) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            fetchPeriodData(selectedPeriodId)
            fetchAnalytics(selectedPeriodId)
            fetchComparison(selectedPeriodId)
        }
    }, [fetchAnalytics, fetchComparison, fetchPeriodData, selectedPeriodId])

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

    const incomeChange = comparison?.changes.income ?? 0
    const expenseChange = comparison?.changes.expenses ?? 0
    const incomePercent = comparison?.changes.incomePercent ?? 0
    const expensePercent = comparison?.changes.expensesPercent ?? 0
    const incomeTrendPositive = incomeChange >= 0
    const expenseTrendPositive = expenseChange <= 0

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
            <div className="mb-8 flex justify-center">
                <PeriodSelector
                    periodDates={selectedPeriodDates}
                    onPeriodChange={handlePeriodChange}
                />
            </div>

            {!currentPeriod ? (
                <div className="mb-8">
                    <Card>
                        <CardContent className="flex flex-col items-center justify-center py-12">
                            <p className="text-muted-foreground mb-4">
                                No data found on current period.
                            </p>
                            <p className="text-muted-foreground mb-4">
                                Add income/expenses or go to a previous period.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : (
                <>
                    <div className="grid gap-6 lg:grid-cols-4 mb-8">
                        {/* Balance */}
                        <Card className="lg:col-span-2 h-full">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">
                                    Balance
                                </CardTitle>
                            </CardHeader>

                            <CardContent>
                                <div>
                                    <p className="text-3xl font-bold">
                                        {formatCurrency(totalIncome - totalExpenses)}
                                    </p>
                                </div>

                                <div className="mt-4 flex items-center gap-2 text-sm">
                                    <span className="text-muted-foreground">
                                        Remaining from
                                    </span>
                                    <span className="font-medium">
                                        {formatCurrency(totalIncome)}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Income */}
                        <Card className="h-full">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">
                                    Income
                                </CardTitle>

                                <Link href="/income">
                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                        <Plus className="h-4 w-4" />
                                    </Button>
                                </Link>
                            </CardHeader>

                            <CardContent>
                                <div>
                                    <p className="text-3xl font-bold">
                                        {formatCurrency(totalIncome)}
                                    </p>
                                </div>

                                <div className="mt-4 flex items-center gap-1 text-sm">
                                    <span className="text-muted-foreground">
                                        {incomeChange >= 0 ? "+" : "-"}
                                        {formatCurrency(Math.abs(incomeChange))} from previous period
                                    </span>

                                    {incomeTrendPositive ? (
                                        <TrendingUp className="h-3 w-3 text-green-600 ml-auto" />
                                    ) : (
                                        <TrendingDown className="h-3 w-3 text-red-600 ml-auto" />
                                    )}

                                    <span
                                        className={`font-medium ${incomeTrendPositive ? "text-green-600" : "text-red-600"
                                            }`}
                                    >
                                        {Math.abs(incomePercent).toFixed(1)}%
                                    </span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Expenses */}
                        <Card className="h-full">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">
                                    Expenses
                                </CardTitle>

                                <Link href="/expenses">
                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                        <Plus className="h-4 w-4" />
                                    </Button>
                                </Link>
                            </CardHeader>

                            <CardContent>
                                <div>
                                    <p className="text-3xl font-bold">
                                        {formatCurrency(totalExpenses)}
                                    </p>
                                </div>

                                <div className="mt-4 flex items-center gap-1 text-sm">
                                    <span className="text-muted-foreground">
                                        {expenseChange >= 0 ? "+" : "-"}
                                        {formatCurrency(Math.abs(expenseChange))} from previous period
                                    </span>

                                    {expenseTrendPositive ? (
                                        <TrendingDown className="h-3 w-3 text-green-600 ml-auto" />
                                    ) : (
                                        <TrendingUp className="h-3 w-3 text-red-600 ml-auto" />
                                    )}

                                    <span
                                        className={`font-medium ${expenseTrendPositive ? "text-green-600" : "text-red-600"
                                            }`}
                                    >
                                        {Math.abs(expensePercent).toFixed(1)}%
                                    </span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-2">
                        {analytics && (
                            <CategoryBreakdown
                                categories={analytics.categoryBreakdown}
                                totalExpenses={analytics.totalExpenses}
                            />
                        )}

                        <PeriodExpenses
                            periodId={selectedPeriodId}
                            periodLabel={periodLabel}
                        />
                    </div>
                </>
            )}
        </div>
    );
}
